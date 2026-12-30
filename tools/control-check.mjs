// R243: closed descendants can have a nonzero rect in Chrome.
function rendered(el){
  if(el.closest('dialog:not([open])'))return false;
  for(let d=el.parentElement?.closest('details');d;d=d.parentElement?.closest('details')){
    if(!d.open&&!d.querySelector(':scope > summary')?.contains(el))return false;
  }
  return true;
}

async function checkFiles(page,failures,label){
  for(const button of await page.$$('[data-smoke-file]')){
    if(await button.evaluate(rendered)&&await button.isVisible()&&
       !await button.evaluate(e=>document.getElementById(e.dataset.smokeFile)?.type==='file'))
      failures.push('['+label+'] UNKNOWN FILE TRIGGER');
  }
  for(const file of await page.$$('input[type=file]:not(:disabled)')){
    if(!await file.evaluate(rendered))continue;
    const hidden=await file.evaluate(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return el.hidden||!r.width||!r.height||s.opacity==='0'||s.visibility==='hidden'||r.width<=1||r.height<=1;
    });
    if(!hidden)continue;
    const id=await file.getAttribute('id');
    const triggers=await page.$$('label,[data-smoke-file]');
    let count=0;
    for(const trigger of triggers){
      if(!await trigger.evaluate((e,f)=>e.control===f||!!f.id&&e.dataset.smokeFile===f.id,file)||
        !await trigger.evaluate(rendered)||!await trigger.isVisible())continue;
      count++;
      if(await trigger.evaluate(e=>window.__testedFileTriggers?.has(e)))continue;
      try{
        const [chooser]=await Promise.all([page.waitForEvent('filechooser',{timeout:2500}),trigger.click({timeout:2000})]);
        if(!await chooser.element().evaluate((e,f)=>e===f,file))throw Error('wrong file input');
        await chooser.setFiles([]);
        await trigger.evaluate(e=>{window.__testedFileTriggers.add(e)});
      }catch(e){failures.push('['+label+'] FILE TRIGGER #'+id+': '+e.message.split('\n')[0])}
    }
    if(!count)failures.push('['+label+'] MISSING FILE TRIGGER #'+id);
  }
}

export async function checkVisibilityAndReachability(page,failures,vpName){
  await page.evaluate(()=>{window.__testedFileTriggers=new WeakSet()});
  const original=await page.evaluate(()=>[scrollX,scrollY]);
  const details=await page.$$('details');
  const initial=await Promise.all(details.map(d=>d.evaluate(e=>e.open)));
  const check=async()=>{
    await checkState(page,failures,vpName);
    await checkFiles(page,failures,vpName);
  };
  const toggle=async(d,want)=>{
    if(await d.evaluate(e=>e.open)===want)return;
    const summary=await d.$(':scope > summary');
    if(!summary)throw Error('missing summary');
    await summary.click({timeout:2000});
    if(await d.evaluate(e=>e.open)!==want)throw Error('summary did not toggle open');
  };
  const visit=async d=>{
    if(!await d.evaluate(rendered)||!await d.isVisible())return;
    const opened=await d.evaluate(e=>e.open);
    try{
      if(opened){await toggle(d,false);await check()}
      await toggle(d,true);
      await check();
      for(const child of await d.$$('details')){
        if(await child.evaluate((e,parent)=>e.parentElement.closest('details')===parent,d))await visit(child);
      }
    }finally{await toggle(d,opened)}
  };
  try{
    await check();
    for(const d of details)if(await d.evaluate(e=>!e.parentElement.closest('details')))await visit(d);
  }catch(e){failures.push('['+vpName+'] DETAILS '+e.message.split('\n')[0])}
  finally{
    for(const [i,d] of details.entries()){
      try{await toggle(d,initial[i])}catch{failures.push('['+vpName+'] DETAILS restore '+i)}
    }
    await page.evaluate(([left,top])=>window.scrollTo({left,top,behavior:'instant'}),original);
  }
}

async function checkState(page, failures, vpName) {
  const issues = await page.evaluate(isMobile => {
    const out = [];
    if(Math.max(document.documentElement.scrollWidth,document.scrollingElement?.scrollWidth||0)>innerWidth+1)out.push('horizontal overflow');
    const controls = [...document.querySelectorAll('summary, button, select, input:not([type="hidden"]), a[href]')];
    for (const el of controls) {
      if (el.disabled || el.hasAttribute('data-smoke-skip')) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
      if (el.closest('dialog:not([open])')) continue;
      let closed=false;
      for(let d=el.parentElement.closest('details');d;d=d.parentElement.closest('details')){
        if(!d.open&&!d.querySelector(':scope > summary')?.contains(el)){closed=true;break}
      }
      if(closed)continue;
      const initialRect = el.getBoundingClientRect();
      if(el.type==='file'&&(initialRect.width<=1||initialRect.height<=1))continue;
      if (initialRect.width === 0 && initialRect.height === 0) continue;

      const label = `#${el.id || '(no-id)'} ("${(el.textContent || el.getAttribute('aria-label') || el.value || '').trim().slice(0, 24)}")`;

      // Scroll into view to verify reachability
      el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      const rect = el.getBoundingClientRect();

      if (rect.left < -1 || rect.right > window.innerWidth + 1 || rect.top < -1 || rect.bottom > window.innerHeight + 1) {
        out.push(`OFFSCREEN CONTROL ${label}: rect(${Math.round(rect.left)},${Math.round(rect.top)},${Math.round(rect.right)},${Math.round(rect.bottom)}) vs viewport(${window.innerWidth}x${window.innerHeight})`);
        continue;
      }

      // Check clipping by overflow:hidden/clip ancestors
      let cur = el.parentElement;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const cs = getComputedStyle(cur);
        const clipX = cs.overflowX === 'hidden' || cs.overflowX === 'clip';
        const clipY = cs.overflowY === 'hidden' || cs.overflowY === 'clip';
        if (clipX || clipY) {
          const cr = cur.getBoundingClientRect();
          const visW = Math.max(0, Math.min(rect.right, cr.right) - Math.max(rect.left, cr.left));
          const visH = Math.max(0, Math.min(rect.bottom, cr.bottom) - Math.max(rect.top, cr.top));
          if ((clipX && visW < rect.width * 0.9) || (clipY && visH < rect.height * 0.9)) {
            out.push(`CLIPPED CONTROL ${label}: clipped by <${cur.tagName.toLowerCase()}${cur.id ? '#' + cur.id : ''}>`);
            break;
          }
        }
        cur = cur.parentElement;
      }

      // Hit-test center point
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      if (!hit || !el.contains(hit)) {
        const blocker = hit ? `<${hit.tagName.toLowerCase()}${hit.id ? '#' + hit.id : ''}>` : 'null';
        out.push(`OCCLUDED CONTROL ${label}: center blocked by ${blocker}`);
      }

      if (isMobile && el.tagName === 'BUTTON' && (rect.width < 44 || rect.height < 44)) {
        const misses=[[0,-21.5],[0,21.5],[-21.5,0],[21.5,0]].filter(([x,y])=>
          !el.contains(document.elementFromPoint(cx+x,cy+y)));
        if(misses.length)out.push('TINY CONTROL '+label+': missed '+JSON.stringify(misses));
      }
    }
    if (document.querySelector('dialog')) {
      for (const id of ['toast', 'appToast']) {
        const toastEl = document.getElementById(id);
        if (toastEl && !toastEl.closest('dialog') && toastEl.getAttribute('popover') !== 'manual') {
          out.push(`TOAST NOT TOP-LAYER #${id}: missing popover="manual" while <dialog> is present (R098)`);
        }
      }
    }
    window.scrollTo(0, 0);
    return out;
  }, vpName === 'mobile');

  for (const msg of issues) if(!failures.includes(`[${vpName}] ${msg}`)) failures.push(`[${vpName}] ${msg}`);
}

// R244: wait only for the known transient blocker at the target point.
async function clickControl(page,button,toastMs){
  if(Number.isFinite(toastMs)&&toastMs>0&&toastMs<=10000){
    const handle=await button.elementHandle({timeout:2000});
    try{
      await page.waitForFunction(el=>{
        const r=el.getBoundingClientRect();
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return !hit?.closest('#toast,#appToast');
      },handle,{timeout:toastMs+250});
    }finally{await handle.dispose()}
  }
  await button.click({timeout:2000});
}

async function checkOptions(page,btn,toastMs,mark){
  const attribute=await btn.evaluate(el=>el.hasAttribute('aria-checked')?'aria-checked':'aria-pressed');
  const parent=btn.locator('xpath=..');
  const options=parent.locator(':scope > button['+attribute+']:visible:not(:disabled)');
  if(await options.count()<2)return false;
  const active=parent.locator(':scope > button['+attribute+'="true"]:visible');
  const exclusive=await parent.evaluate(el=>el.matches('[role=radiogroup],[data-smoke-exclusive]')||
    !!el.querySelector(':scope > button[role=radio]'));
  if(!exclusive)return false;
  if(await active.count()!==1)throw Error('expected one selected option');
  const original=await active.evaluate(el=>Array.from(el.parentElement.children).indexOf(el));
  const previous=parent.locator(':scope > :nth-child('+(original+1)+')');
  const choose=async target=>{
    mark((await target.getAttribute('id'))||attribute);
    await clickControl(page,target,toastMs);
    if(await active.count()!==1||await target.getAttribute(attribute)!=='true')
      throw Error('selection mismatch '+attribute);
  };
  try{
    if(await btn.getAttribute(attribute)==='true'){
      const other=await options.evaluateAll((els,key)=>els.findIndex(e=>e.getAttribute(key)==='false'),attribute);
      if(other<0)throw Error('no selectable alternative');
      await choose(options.nth(other));
    }
    await choose(btn);
  }finally{
    if(await previous.getAttribute(attribute)!=='true')await choose(previous);
  }
  return true;
}

export async function checkVisibleButtonsLiveness(page, failures, label = 'liveness',mark=()=>{},toastMs=1800) {
  const count = await page.locator('button:visible:not([disabled]):not([data-smoke-skip])').count();
  let checked = 0;
  for (let i = 0; i < count; i++) {
    const btn = page.locator('button:visible:not([disabled]):not([data-smoke-skip])').nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    if(!await btn.evaluate(rendered)||await btn.evaluate(el=>window.__testedFileTriggers?.has(el)))continue;
    const info = await btn.evaluate(el => ({
      id: el.id || '',
      text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30),
      hasHandler: Boolean(
        el.onclick ||
        el.getAttribute('onclick') ||
        el.closest('form[method="dialog"]') ||
        (window.__smokeWired && window.__smokeWired.has(el))
      )
    }));
    const before = await page.evaluate(() => ({
      htmlLen: document.body.innerHTML.length,
      text: document.body.innerText,
      dialogs: [...document.querySelectorAll('dialog')].map(d => d.open).join(','),
      storage: (() => { try { return JSON.stringify(localStorage); } catch { return ''; } })()
    }));
    let option=false;
    const fullBefore=await page.evaluate(()=>!!document.fullscreenElement);
    try {
      mark(info.id||'button-'+i);
      if(await btn.evaluate(el=>el.hasAttribute('aria-pressed')||el.hasAttribute('aria-checked')))
        option=await checkOptions(page,btn,toastMs,mark);
      if(!option)await clickControl(page,btn,toastMs);
      if(!fullBefore&&await page.evaluate(()=>!!document.fullscreenElement)){
        await page.evaluate(()=>document.exitFullscreen());
        if(await page.evaluate(()=>!!document.fullscreenElement))throw Error('fullscreen not restored');
        option=true;
      }
    } catch (err) {
      failures.push(`[${label}] UNCLICKABLE button #${info.id} ("${info.text}"): ${err.message.split('\n')[0]}`);
      continue;
    }
    const after = await page.evaluate(() => ({
      htmlLen: document.body.innerHTML.length,
      text: document.body.innerText,
      dialogs: [...document.querySelectorAll('dialog')].map(d => d.open).join(','),
      storage: (() => { try { return JSON.stringify(localStorage); } catch { return ''; } })()
    }));
    const changed =
      before.htmlLen !== after.htmlLen ||
      before.text !== after.text ||
      before.dialogs !== after.dialogs ||
      before.storage !== after.storage;
    if (!option && !info.hasHandler && !changed) {
      failures.push(`[${label}] DEAD CONTROL: #${info.id || '(no-id)'} ("${info.text}") has no listener and produced no observable change`);
    }
    await page.evaluate(() => {
      for (const d of document.querySelectorAll('dialog[open]')) d.close();
    });
    checked++;
  }
  return checked;
}
