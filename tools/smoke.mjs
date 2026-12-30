import {checkVisibilityAndReachability,checkVisibleButtonsLiveness} from './control-check.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAllowedPreviewFile } from './preview.mjs';
import { loadProfile } from './test-profile.mjs';
import { offlineMatch, isolateShare } from './offline-check.mjs';
const offlineStateReason = ''; // R241: per-product approved basis only. Strict by default.

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.data': 'application/octet-stream'
};

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function attachListenerTracker(page) {
  await page.addInitScript(() => {
    window.__smokeWired = new WeakSet();
    const orig = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type, listener, options) {
      if (this instanceof Element && (type === 'click' || type === 'pointerdown' || type === 'pointerup' || type === 'change' || type === 'input')) {
        window.__smokeWired.add(this);
      }
      return orig.call(this, type, listener, options);
    };
  });
}

async function checkExtremeLocales(page, failures) {
  const select = page.locator('#language');
  if (!(await select.count())) return 0;
  let openedDialog = false;
  if (!(await select.isVisible().catch(() => false))) {
    const helpBtn = page.locator('#help');
    if (await helpBtn.count() && await helpBtn.isVisible().catch(() => false)) {
      await helpBtn.click();
      openedDialog = true;
    } else {
      await page.evaluate(() => {
        const dlg = document.querySelector('#language')?.closest('dialog');
        if (dlg && !dlg.open) dlg.showModal();
      });
      openedDialog = true;
    }
  }
  let tested = 0;
  for (const lang of ['de', 'ar']) {
    const hasOpt = await select.evaluate((el, code) => [...el.options].some(o => o.value === code), lang);
    if (!hasOpt) continue;
    await select.selectOption(lang);
    const { overflow, dir } = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      dir: document.documentElement.dir
    }));
    if (overflow) failures.push(`[locale:${lang}] horizontal overflow detected`);
    if (lang === 'ar' && dir !== 'rtl') failures.push(`[locale:ar] expected dir="rtl", got "${dir}"`);
    tested++;
  }
  if (openedDialog) {
    await page.evaluate(() => {
      for (const d of document.querySelectorAll('dialog[open]')) d.close();
    });
  }
  return tested;
}

async function checkCorruptStorageResilience(page, failures) {
  await page.evaluate(() => {
    try {
      const keys = Object.keys(localStorage);
      for (const k of keys) localStorage.setItem(k, '{corrupt');
      localStorage.setItem('__smoke_corrupt__', '{corrupt');
    } catch { /* ignore restricted storage */ }
  });
  await page.reload({ waitUntil: 'networkidle' });
  const hasVisibleBody = await page.evaluate(() => document.body && document.body.innerText.trim().length > 0);
  if (!hasVisibleBody) failures.push('[storage] blank screen after corrupt localStorage reload');
  await page.evaluate(() => { try { localStorage.clear(); } catch {} });
}

async function runBrowserSmoke() {
  const plan=loadProfile(fileURLToPath(new URL('../',import.meta.url)));
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (isAllowedPreviewFile(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const chromium = playwright.chromium;
  const useChrome = process.platform === 'win32' && !existsSync(chromium.executablePath());
  const browser = await chromium.launch(useChrome ? { channel: 'chrome' } : {});
  const failures = [];
  let checkedButtons = 0;
  let checkedLocales = 0;
  let checkedOffline = false;
  let offlineButtons = 0;
  const viewports = plan.viewports.length ? plan.viewports : [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  const pageOptions=vp=>({viewport:{width:vp.width,height:vp.height},deviceScaleFactor:vp.dpr??1,
    isMobile:vp.mobile??false,hasTouch:vp.mobile??false,acceptDownloads:false});
  const localeView=viewports.find(v=>v.mobile || v.name==='mobile')||viewports[0];
  try {
    for (const vp of viewports) {
      const page = await browser.newPage(pageOptions(vp));
      const mark=await isolateShare(page,vp.name);
      await attachListenerTracker(page);
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      await checkVisibilityAndReachability(page, failures, vp.mobile?'mobile':vp.name);
      if (vp===viewports[0]) {
        checkedButtons = await checkVisibleButtonsLiveness(page, failures, 'liveness',mark);
        await checkCorruptStorageResilience(page, failures);
      }
      if (vp===localeView) {
        checkedLocales = await checkExtremeLocales(page, failures);
      }
      await page.close();
    }

    const offlinePath = new URL('../offline.html', import.meta.url);
    if (existsSync(offlinePath)) {
      const page = await browser.newPage(pageOptions(viewports[0]));
      const mark=await isolateShare(page,'file://');
      await attachListenerTracker(page);
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[offline] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[offline] pageerror: ${err.message}`));
      await page.goto(offlinePath.href, { waitUntil: 'load' });
      if (!offlineMatch(offlinePath.href,page.url(),offlineStateReason)) failures.push('[offline] unexpected document URL');
      if (!await page.evaluate(() => document.body?.innerText.trim() || document.querySelector('canvas,svg,img')))
        failures.push('[offline] blank document');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) failures.push('[offline] horizontal overflow detected');
      await checkVisibilityAndReachability(page,failures,viewports[0].mobile?'mobile':'offline');
      offlineButtons = await checkVisibleButtonsLiveness(page, failures, 'offline-liveness',mark);
      if (offlineStateReason.trim() && !offlineButtons) failures.push('[offline] no controls exercised for state fragment');
      if (!offlineMatch(offlinePath.href,page.url(),offlineStateReason)) failures.push('[offline] changed document URL');
      await page.close();
      checkedOffline = true;
    } else failures.push('[offline] missing offline.html');
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log(`PASS smoke: ${viewports.length} viewports (R219 ${plan.status}, simulation only), ${checkedButtons} live buttons, corrupt-storage ok, ${checkedLocales} extreme locales(de/ar), file://offline=${checkedOffline}, ${offlineButtons} offline buttons, 0 errors/overflow, share=stub native=unverified`);
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
