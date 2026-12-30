// Archive a confirmed published commit, never the live DOM or the working copy.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const index = 'history/index.json';
const git = (...args) => execFileSync('git',args,{encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true});
const read = path => readFileSync(path,'utf8').replaceAll('\r\n','\n');
const blocked = () => JSON.parse(read('tools/blocked-versions.json'));

// Hosted historical pages can save their original blank HTML too. Files remain offline.
function enableDownload() {
  if (!/^https?:$/.test(location.protocol)) return;
  const link = document.createElement('a');
  link.href = location.pathname;
  link.download = 'vn-metro-pass-' + RELEASE + '.html';
  link.dataset.text = 'download';
  link.textContent = messages[document.documentElement.lang].download;
  document.querySelector('dialog footer')?.prepend(link);
  document.addEventListener('keydown',event=>{
    if (event.defaultPrevented || !event.cancelable || event.altKey || event.shiftKey ||
        event.ctrlKey===event.metaKey || event.key.toLowerCase()!=='s') return;
    event.preventDefault();
    if (!event.repeat) link.click();
  });
}

const APPROVED_HOME_URL = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
const APPROVED_FEEDBACK_URL = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;

function scanTemplate(code, start, mode, onIdent) {
  let out = '';
  let i = start;
  let braceDepth = 0;
  let lastNonWs = '';
  let lastWord = '';
  while (i < code.length) {
    const ch = code[i];
    if (mode === 'expr') {
      if (ch === '{') { braceDepth++; out += ch; i++; lastNonWs = '{'; lastWord = ''; continue; }
      if (ch === '}') {
        if (braceDepth === 0) return { out, next: i + 1 };
        braceDepth--;
        out += ch;
        i++;
        lastNonWs = '}';
        lastWord = '';
        continue;
      }
    }
    if (ch === '/' && code[i + 1] === '/') {
      const s = i;
      while (i < code.length && code[i] !== '\n') i++;
      out += onIdent ? code.slice(s, i) : ' ';
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      const s = i;
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) {
        if (!onIdent && code[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      out += onIdent ? code.slice(s, i) : ' ';
      continue;
    }
    if (ch === '/' && (!lastNonWs || /[=(:,;\[!&|?{}\n~^+\-*%<>]/.test(lastNonWs) ||
        /^(?:return|throw|case|typeof|void|delete|in|of|else|do|new)$/.test(lastWord))) {
      const s = i++;
      let inClass = false;
      while (i < code.length) {
        const c = code[i++];
        if (c === '\\') { i++; continue; }
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) break;
        else if (c === '\n') break;
      }
      while (i < code.length && /[gimsuyvd]/.test(code[i])) i++;
      out += onIdent ? code.slice(s, i) : ' / / ';
      lastNonWs = '/';
      lastWord = '';
      continue;
    }
    if (ch === '\'' || ch === '"') {
      const s = i;
      const q = ch;
      i++;
      while (i < code.length) {
        if (code[i] === '\\') { i += 2; continue; }
        if (code[i] === q) { i++; break; }
        if (!onIdent && code[i] === '\n') out += '\n';
        i++;
      }
      out += onIdent ? code.slice(s, i) : ' "" ';
      lastNonWs = q;
      lastWord = '';
      continue;
    }
    if (ch === '`') {
      if (onIdent) out += ch;
      i++;
      while (i < code.length) {
        if (code[i] === '\\') {
          if (onIdent) out += code.slice(i, i + 2);
          i += 2;
          continue;
        }
        if (code[i] === '`') {
          if (onIdent) out += '`';
          i++;
          break;
        }
        if (code[i] === '$' && code[i + 1] === '{') {
          const inner = scanTemplate(code, i + 2, 'expr', onIdent);
          out += onIdent ? '${' + inner.out + '}' : ' (' + inner.out + ') ';
          i = inner.next;
          continue;
        }
        if (onIdent || code[i] === '\n') out += code[i];
        i++;
      }
      if (!onIdent) out += ' "" ';
      lastNonWs = '`';
      lastWord = '';
      continue;
    }
    if (onIdent) {
      const hit = onIdent(code, i);
      if (hit) {
        out += hit.text;
        i = hit.next;
        lastNonWs = hit.lastNonWs;
        lastWord = '';
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const s = i++;
      while (i < code.length && /[A-Za-z0-9_$]/.test(code[i])) i++;
      const w = code.slice(s, i);
      out += w;
      lastNonWs = w[w.length - 1];
      lastWord = w;
      continue;
    }
    if (!/\s/.test(ch)) { lastNonWs = ch; lastWord = ''; }
    out += ch;
    i++;
  }
  return { out, next: i };
}

function stripJsCommentsAndStrings(code) {
  return scanTemplate(code, 0, 'top', null).out;
}

function findDisallowedHtmlUrls(html) {
  const withoutComments = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => {
      const openEnd = m.indexOf('>');
      return openEnd === -1 ? '' : m.slice(0, openEnd + 1);
    })
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const hits = [];
  for (const m of withoutComments.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    for (const am of attrs.matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' &&
          (APPROVED_HOME_URL.test(val) || APPROVED_FEEDBACK_URL.test(val))) continue;
      hits.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  return hits;
}

function extractInlineScripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(m => !/\btype\s*=\s*["'](?:application\/(?:json|ld\+json|octet-stream))["']/i.test(m[1]))
    .map(m => m[2])
    .join('\n');
}

function isolateScriptStorage(script, key) {
  return scanTemplate(script, 0, 'top', (code, i) => {
    if (i > 0 && /[A-Za-z0-9_$.]/.test(code[i - 1])) return null;
    const lsMatch = /^localStorage\.(getItem|setItem|removeItem)\(/.exec(code.slice(i));
    if (lsMatch) {
      return { text: "localStorage." + lsMatch[1] + "('" + key + "' + ", next: i + lsMatch[0].length, lastNonWs: '(' };
    }
    const idbMatch = /^indexedDB\.open\(/.exec(code.slice(i));
    if (idbMatch) {
      return { text: "indexedDB.open('" + key + "' + ", next: i + idbMatch[0].length, lastNonWs: '(' };
    }
    return null;
  }).out;
}

export function fixedHTML(html, version, license) {
  const rawHtml = String(html || '');
  const urlHits = findDisallowedHtmlUrls(rawHtml);
  const inlineJsCode = stripJsCommentsAndStrings(extractInlineScripts(rawHtml));
  const hasBadNetwork = /\b(?:serviceWorker|goatcounter|XMLHttpRequest|sendBeacon|WebSocket)\b/i.test(inlineJsCode) ||
    /\bfetch\s*\(/.test(inlineJsCode);
  if (!/^v\d{3,}$/.test(version) || !rawHtml.includes("const RELEASE = '"+version+"';") ||
      !rawHtml.includes('<head>') || !rawHtml.includes('</body>') ||
      !license.trim() || !rawHtml.includes(license.trim().replaceAll('&','&amp;').replaceAll('<','&lt;')) ||
      urlHits.length > 0 || hasBadNetwork)
    throw Error('Review offline content and license before archiving '+version);

  // Support starter localStorage methods and optional indexedDB.open() prefix isolation (R136/R147).
  const key = 'archive:vn-metro-pass:'+version+':';
  const isolated = rawHtml.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (full, open, body, close) => {
    if (/\btype\s*=\s*["'](?:application\/(?:json|ld\+json|octet-stream))["']/i.test(open)) return full;
    return open + isolateScriptStorage(body, key) + close;
  });
  const checkJs = stripJsCommentsAndStrings(extractInlineScripts(isolated))
    .replace(/\blocalStorage\.(?:getItem|setItem|removeItem)\(/g, '')
    .replace(/\bindexedDB\.open\(/g, '');
  if (/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|document\.cookie|\bcaches\.|navigator\.storage/.test(checkJs))
    throw Error('Review storage isolation for '+version);

  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; base-uri 'none'; form-action 'none'";
  // R088: Strip any pre-existing robots meta before inserting single noindex to prevent conflicting directives.
  const withoutRobots = isolated.replace(/<meta\b[^>]*\bname\s*=\s*(?:"robots"|'robots'|robots\b)[^>]*>\s*/gi, '');
  return withoutRobots.replace('<head>', '<head>\n  <meta name="robots" content="noindex">\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    .replace('</body>',()=>'<script>\n('+enableDownload.toString().replaceAll('\r\n','\n')+')();\n</script>\n</body>');
}

export function archiveRelease(commit) {
  if (!/^[0-9a-f]{40}$/.test(commit)) throw Error('Expected full published commit ID');
  const source = file => git('show',commit+':'+file).replaceAll('\r\n','\n');
  const version = source('version.js').trim().match(/^const RELEASE = '(v\d{3,})';$/)?.[1];
  if (!version) throw Error('Unrecognized release at '+commit);
  if (blocked().includes(version)) return [];
  const rows = JSON.parse(read(index));
  const file = 'history/'+version+'.html';
  const prior = rows.find(row=>row.version===version);
  const date = git('show','-s','--format=%cs',commit).trim();
  const html = fixedHTML(source('offline.html'),version,source('LICENSE'));
  if (prior) {
    if (prior.commit!==commit || prior.date!==date || !existsSync(file) || read(file)!==html)
      throw Error('Conflicting or missing archive '+version);
    return [];
  }
  if (existsSync(file) && read(file)!==html) throw Error('Refusing to overwrite '+file);
  rows.push({version,date,commit});
  rows.sort((a,b)=>Number(b.version.slice(1))-Number(a.version.slice(1)));
  writeFileSync(file,html);
  writeFileSync(index,JSON.stringify(rows,null,2)+'\n');
  return [index,file];
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  for (const commit of process.argv.slice(2)) {
    if (!/^[0-9a-f]{40}$/.test(commit)) throw Error('Expected full published commit ID');
    git('merge-base','--is-ancestor',commit,'origin/main');
    console.log(commit,archiveRelease(commit));
  }
}
