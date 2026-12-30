// R219. Data only. Never import a product's scripts into a reviewer.
import {lstatSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {Script} from 'node:vm';

const check=(ok,msg)=>{if(!ok)throw Error('test-profile: '+msg)};
const text=x=>typeof x==='string' && x.trim().length>0 && !/[\r\n\0]/.test(x);
const list=x=>Array.isArray(x)&&x.every(text)&&new Set(x).size===x.length;
const id=x=>text(x)&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(x);
function records(rows,label) {
  check(Array.isArray(rows)&&rows.length && rows.every(r=>id(r?.id)) &&
    new Set(rows.map(r=>r.id)).size===rows.length,label+' needs unique ids');
}
function fields(obj,names){
  const allowed=names.split(' ');
  for(const k of Object.keys(obj))check(allowed.includes(k),'unexpected field '+k);
}
export function validateProfile(p){
  check(p?.schemaVersion===1,'schemaVersion must be 1');
  fields(p,'schemaVersion status device checkedVersion sources tasks');
  check(['draft','confirmed'].includes(p.status)&&['general','mobile','keyboard'].includes(p.device)
    && /^v(?:\d{3}|[1-9]\d{3,})$/.test(p.checkedVersion),'status, device or checkedVersion');
  records(p.sources,'sources');
  for(const s of p.sources){
    fields(s,'id kind source section scope reason version');
    check(['approved','proposal','limitation'].includes(s.kind) &&
      [s.source,s.section,s.scope,s.reason,s.version].every(text),'invalid source '+s.id);
  }
  records(p.tasks,'tasks');
  for(const t of p.tasks){
    fields(t,'id name sources environments');
    check(text(t.name)&&list(t.sources)&&t.sources.length&&t.sources.every(ref=>p.sources.some(s=>s.id===ref)),
      'task needs traceable sources: '+t.id);
    if(p.status==='confirmed')check(p.sources.some(s=>t.sources.includes(s.id)&&s.kind==='approved'),
      'no approved basis for '+t.id);
    records(t.environments,t.id);
    check(t.environments.some(e=>e.level==='primary'||e.level==='unknown'),'no primary or unresolved scope: '+t.id);
    for(const e of t.environments){
      fields(e,'id level mobile inputs hardware orientation css dpr minimum fallback reason variant');
      const key=t.id+'/'+e.id;
      check(['primary','secondary','na','unknown'].includes(e.level)&&typeof e.mobile==='boolean'&&
        ['portrait','landscape','any'].includes(e.orientation)&&list(e.inputs)&&list(e.hardware)&&
        [e.reason,e.minimum,e.fallback].every(text)&&(e.variant===undefined||text(e.variant)),key+' incomplete');
      if(['na','unknown'].includes(e.level))continue;
      check(e.inputs.length&&Array.isArray(e.dpr)&&e.dpr.length&&e.dpr.every(x=>Number.isFinite(x)&&x>0),key+' inputs or dpr');
      const {min,sample,max}=e.css||{};
      check([min,sample,max].every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isSafeInteger(n)&&n>0)&&
        (e.orientation==='any'||(e.orientation==='portrait'?v[1]>=v[0]:v[0]>=v[1])))&&
        sample.every((n,i)=>min[i]<=n&&n<=max[i]),key+' invalid CSS bounds or orientation');
    }
  }
  return p;
}

export function planProfile(profile,{version,audit={},hardware=[],unresolved=[]}={}){
  // A saved baseline must not follow edits to the caller's working copy.
  const p=profile&&structuredClone(validateProfile(profile));
  const reasons=[];
  if(!p)reasons.push('missing');
  else {
    if(p.status!=='confirmed')reasons.push('draft');
    if(version && version!==p.checkedVersion)reasons.push('version-mismatch');
    if(audit.device && audit.device!==p.device)reasons.push('audit-device-conflict');
  }
  const rows=[],checks=new Map(),views=new Map();
  for(const t of p?.tasks||[])for(const e of t.environments){
    const key=t.id+'/'+e.id;
    const level=reasons.length||t.sources.some(id=>unresolved.includes(id))?'unknown':e.level;
    const missing=e.hardware.filter(h=>!hardware.includes(h));
    const status=level==='na'?'na':level==='unknown'?'unknown':missing.length?'pending-device':'planned';
    rows.push({key,task:t.name,sources:t.sources,...e,level,status,missing});
    if(level==='na'||level==='unknown')continue;
    const sizes=level==='primary'?['sample','min','max']:['sample'];
    for(const size of sizes)for(const dpr of e.dpr){
      const [width,height]=e.css[size];
      const variant=e.variant||'default';
      const signature=JSON.stringify([t.id,e.mobile,[...e.inputs].sort(),[...e.hardware].sort(),width,height,dpr,variant]);
      const old=checks.get(signature);
      if(old){
        if(!old.rows.includes(key))old.rows.push(key);
        if(level==='primary')old.level=level;
        continue;
      }
      const name=key+'@'+width+'x'+height+'x'+dpr;
      const vp={name,width,height,dpr,mobile:e.mobile,variant};
      checks.set(signature,{...vp,rows:[key],level,status,requiresDevice:e.hardware.length>0});
      // Layout can be sampled once across tasks. Operation checks remain task-specific.
      const layout=JSON.stringify([e.mobile,width,height,dpr,variant]);
      if(!views.has(layout)||level==='primary'&&views.get(layout).level==='secondary')
        views.set(layout,{...vp,level});
    }
  }
  const tests=[...checks.values()];
  const primary=tests.filter(c=>c.level==='primary').length;
  const unknown=rows.filter(r=>r.status==='unknown').length;
  for(const id of unresolved) reasons.push('unresolved-source:'+id);
  return {schemaVersion:1,status:reasons.length||unknown?'unknown':'planned',reasons,
    device:p?.device??audit.device??null,checkedVersion:p?.checkedVersion??null,
    sources:p?.sources??[],rows,tests,viewports:[...views.values()].sort((a,b)=>Number(a.level==='secondary')-Number(b.level==='secondary')),
    counts:{denominator:tests.length,primary,secondary:tests.length-primary,
      pendingDevice:tests.filter(c=>c.status==='pending-device').length,
      na:rows.filter(r=>r.status==='na').length,unknown:unknown||Number(!p)}};
}

// R237: resolve local Markdown only. No URL fetch, parent traversal or symlink following.
export function sourceSection(root,s,kitRoot){
  const shared=s.source.startsWith('webapp-kit/');
  const path=shared?(kitRoot?s.source.slice(11):'docs/WEBAPP-RULES.md'):s.source;
  const parts=path.split('/');
  if(!/\.md$/i.test(path)||parts.some(p=>!p||p==='.'||p==='..'||/[\\:]/.test(p)))return null;
  let file=shared&&kitRoot?kitRoot:root;
  try {
    for(const part of parts){
      file=join(file,part);
      const stat=lstatSync(file);
      if(stat.isSymbolicLink()||stat.size>4*1024*1024)return null;
    }
    if(!lstatSync(file).isFile())return null;
    const lines=readFileSync(file,'utf8').replace(/^\uFEFF/,'').split(/\r?\n/);
    const positions=lines.flatMap((l,i)=>l.replace(/^#{1,6}\s+/,'').trim()===s.section?[i]:[]);
    if(positions.length!==1)return null;
    const start=positions[0],level=lines[start].match(/^#+/)?.[0].length??6;
    let end=start+1;
    while(end<lines.length&&!new RegExp('^#{1,'+level+'}\\s').test(lines[end]))end++;
    const value=lines.slice(start,end).join('\n').trim();
    return value===lines[start].trim()&&lines[start].startsWith('#')?null:value;
  } catch {return null}
}

// R247. Recognize a narrow release header, never run product code. Unclear
// syntax cannot supply a version. Keep the existing version.js entry point.
function releaseHeader(js,inline){
  const candidates=js.match(/\b(?:APP_VERSION|RELEASE)\s*=\s*['"]v\d+['"]/g)??[];
  if(!candidates.length)return;
  const skip=s=>s.replace(/^(?:\s|\/\/[^\r\n\u2028\u2029]*|\/\*[\s\S]*?\*\/)*/,'');
  let body=skip(js);
  body=skip(body.replace(/^(['"])use strict\1\s*;/,''));
  const wrapper=/^\(\s*\(\s*\)\s*=>\s*\{/;
  if(wrapper.test(body)){
    if(!/\}\s*\)\s*\(\s*\)\s*;?\s*$/.test(body))return null;
    body=skip(body.replace(wrapper,''));
  }
  const match=body.match(/^(?:(?:const|let|var)\s+|(?:window|globalThis)\.)(APP_VERSION|RELEASE)\s*=\s*(['"])(v\d+)\2\s*(?:;|$)/);
  if(!match || candidates.length!==1 || (inline && (match[1]!=='APP_VERSION' || !body.startsWith('const'))))return null;
  try { new Script(js); } catch { return null; } // syntax check only
  return match[3];
}

function projectVersion(root,stat){
  const file=join(root,'version.js'), entry=join(root,'index.html');
  const external=stat(file);
  const values=[];
  if(external){
    if(!external.isFile())return;
    const v=releaseHeader(readFileSync(file,'utf8'),false);
    if(!v)return;
    values.push(v);
  }
  if(stat(entry)?.isFile()){
    const html=readFileSync(entry,'utf8');
    // Consume quoted attributes, comments and inert containers before scripts.
    const tags=/<!--[\s\S]*?(?:-->|$)|<(script|style|textarea|title|noscript|xmp)\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)(?:<\/\1\s*>|$)|<(\/?template)\b[^>]*>|<[a-z!\/](?:"[^"]*"|'[^']*'|[^'">])*>/gi;
    let depth=0;
    for(const [raw,tag,attrs,js,container] of html.matchAll(tags)){
      if(container){depth+=container.startsWith('/')?-1:1;continue}
      if(depth || tag?.toLowerCase()!=='script' || !/<\/script\s*>$/i.test(raw))continue;
      if(!/\bAPP_VERSION\s*=/.test(js))continue;
      if(/\s(?:src\s*=|type\s*=\s*["']?(?:application\/(?:ld\+)?json|text\/plain)\b)/i.test(attrs))continue;
      if(!/^(?:\s+(?:(?:id|nonce|class|data-[\w-]+)\s*=\s*(?:"[^"]*"|'[^']*')|type\s*=\s*(?:"text\/javascript"|'text\/javascript'|text\/javascript)))*\s*$/i.test(attrs))return;
      const v=releaseHeader(js,true);
      if(v===null)return;
      if(v)values.push(v);
    }
  }
  return values.length===1?values[0]:undefined;
}

export function loadProfile(root,options={}){
  const dir=join(root,'tools'),file=join(dir,'test-profile.json');
  const stat=p=>lstatSync(p,{throwIfNoEntry:false});
  const folder=stat(dir);
  if(folder)check(folder.isDirectory(),'unsafe tools directory');
  const entry=stat(file);
  if(!entry)return planProfile(null,options);
  check(entry.isFile()&&entry.size<=1024*1024,'unsafe or oversized profile');
  const detected=projectVersion(root,stat);
  const version=detected && (!options.version || options.version===detected)?detected:'unverified';
  const profile=validateProfile(JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,'')));
  const unresolved=profile.sources.filter(s=>s.kind==='approved' &&
    profile.tasks.some(t=>t.sources.includes(s.id)) && !sourceSection(root,s,options.kitRoot)).map(s=>s.id);
  return planProfile(profile,{...options,version,unresolved});
}

export function summary(plan){
  const c=plan.counts;
  return ['R219 '+plan.status+' '+(plan.checkedVersion||'—')+' '+(plan.device||'—')+' '+plan.reasons.join(','),
    '適用 '+c.denominator+'，主力 '+c.primary+'，次要 '+c.secondary+'，待實機 '+c.pendingDevice+'，N/A '+c.na+'，待判定 '+c.unknown,
    ...plan.rows.map(r=>r.key+' '+r.task+' '+r.level+' '+r.status+' '+r.reason+' · '+r.fallback)].join('\n');
}
