// R241: leave reason empty unless this product stores state in a fragment.
export function offlineMatch(expected,actual,reason=''){
  if(!expected.startsWith('file://')||!actual.startsWith('file://'))return false;
  const comparable=s=>reason.trim()?s.split('#',1)[0]:s;
  return comparable(expected)===comparable(actual);
}

// R242: isolated browser pages only. No OS share or clipboard operations.
export async function isolateShare(page,branch,mode='success',captureClipboard=false){
  let last='load';
  const mark=action=>{last=action};
  page.on('crash',()=>console.error('FAIL crash',branch,mode,'last action:',last));
  await page.addInitScript(({mode,captureClipboard})=>{
    const calls={share:[],copies:[]};
    Object.defineProperty(window,'__shareProbe',{value:calls});
    Object.defineProperty(navigator,'share',{value:mode==='unsupported'?undefined:async payload=>{
      calls.share.push({title:payload.title,text:payload.text,url:payload.url,
        files:Array.from(payload.files||[],f=>({name:f.name,type:f.type,size:f.size}))});
      if(mode==='cancel')throw new DOMException('User cancelled','AbortError');
      if(mode==='reject')throw new DOMException('Unavailable','NotAllowedError');
    }});
    if(captureClipboard)Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{calls.copies.push(text)}}});
  },{mode,captureClipboard});
  return mark;
}
