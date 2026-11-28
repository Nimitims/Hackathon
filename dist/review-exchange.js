async function reviewMediaStore() {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('bloom-review-media', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('attachments');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return db;
}

async function transferMedia(db, mode, callback) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('attachments', mode);
    const request = callback(tx.objectStore('attachments'));
    tx.oncomplete = () => resolve(request?.result);
    tx.onabort = () => reject(tx.error);
  });
}

const maxBytes = 48 * 1024 * 1024;
const imageTypes = ['image/png', 'image/jpeg', 'image/webp'];
const mediaTypes = [...imageTypes, 'video/webm', 'video/mp4'];
const fail = message => { throw new Error(message); };

async function encodeBlob(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function decodeBlob(value, allowed) {
  if (!value || !allowed.includes(value.type) || typeof value.data !== 'string') fail('This file contains an unsupported attachment.');
  const bytes = Uint8Array.from(atob(value.data), character => character.charCodeAt(0));
  return new Blob([bytes], {type:value.type});
}

async function makePackage(project, reviewer) {
  const returning = project.exchange?.kind === 'invitation';
  const payload = {format:'show-your-work/1', kind:returning?'feedback':'invitation', reviewer,
    title:project.name, question:project.question, screens:[], threads:[], media:[]};
  let size = 0;
  async function encode(file) {
    size += file.size;
    if (size > maxBytes * .72) fail('These files exceed the review file limit. Use smaller screen exports or shorter recordings.');
    return {type:file.type.split(';')[0], data:await encodeBlob(file)};
  }
  for (const screen of project.screens) {
    payload.screens.push({id:screen.id,name:screen.file.name,link:screen.link,video:screen.video?{name:screen.video.name,...await encode(screen.video)}:undefined,...await encode(screen.file)});
  }
  if (returning) {
    payload.threads = JSON.parse(localStorage.getItem('review-project-comments-'+project.id) || '[]');
    if (!payload.threads.length) fail('Add a comment to the workspace before returning feedback.');
    const db = await reviewMediaStore();
    try {
      for (const thread of payload.threads) {
        for (const message of thread.messages) {
          if (!message.media || payload.media.some(item => item.id === message.media.id)) continue;
          const blob = await transferMedia(db, 'readonly', store => store.get(message.media.id));
          if (!blob) fail('An attachment is missing. Remove it in the workspace and try again.');
          payload.media.push({id:message.media.id,...await encode(blob)});
        }
      }
    } finally { db.close(); }
  }
  payload.origin = returning ? project.exchange.origin : project.id;
  payload.invite = returning ? project.exchange.invite : crypto.randomUUID();
  return payload;
}

async function openPackage(file) {
  if (!file || file.size > maxBytes) fail('Choose a .syw file smaller than 48 MB.');
  const data = JSON.parse(await file.text());
  if (data?.format !== 'show-your-work/1' || !['feedback','invitation'].includes(data.kind)
      || !Array.isArray(data.screens) || !data.screens.length || data.screens.length > 200
      || ![data.title,data.question,data.reviewer].every(s => typeof s === 'string' && s.trim())) fail('Choose a valid Show Your Work review file.');
  const id = crypto.randomUUID(), screens = [], boardIds = new Map();
  for (const screen of data.screens) {
    if (typeof screen.id !== 'string' || boardIds.has('screen-'+screen.id) || typeof screen.name !== 'string') fail('This screen is incomplete.');
    const blob = decodeBlob(screen,imageTypes);
    const preview = await createImageBitmap(blob); preview.close();
    const screenId = crypto.randomUUID();
    boardIds.set('screen-'+screen.id,'screen-'+screenId);
    let link,video;if(screen.link){const u=new URL(screen.link);if(!['https:','http:'].includes(u.protocol))fail('Invalid project link.');link=u.href}if(screen.video){const v=decodeBlob(screen.video,['video/mp4','video/webm']);video=new File([v],String(screen.video.name),{type:v.type})}screens.push({id:screenId,link,video,file:new File([blob],screen.name,{type:blob.type})});
  }
  const name = data.title.slice(0,100), reviewer = data.reviewer.trim().slice(0,80);
  const attachments = [], mediaIds = new Map(), threads = [];
  if (data.kind === 'feedback') {
    if (!Array.isArray(data.threads) || !data.threads.length || !Array.isArray(data.media)) fail('This feedback file has no threads.');
    for (const media of data.media) {
      const mediaId = crypto.randomUUID(), blob = decodeBlob(media,mediaTypes);
      mediaIds.set(media.id,{id:mediaId,kind:blob.type.startsWith('video/')?'video':'image'});
      attachments.push([mediaId,blob]);
    }
    for (const source of data.threads) {
      if (!Array.isArray(source.messages) || !source.messages.length) fail('This feedback thread is incomplete.');
      const thread = {id:threads.length+1,unread:true,resolved:!!source.resolved,messages:[]};
      if (source.board) {
        if (!boardIds.has(source.board) || ![source.x,source.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100)) fail('A comment points to an unavailable screen.');
        Object.assign(thread,{board:boardIds.get(source.board),x:source.x,y:source.y});
      }
      for (const msg of source.messages) {
        if (typeof msg.text !== 'string' || (msg.media && !mediaIds.has(msg.media.id))) fail('A feedback attachment is incomplete.');
        thread.messages.push({name:reviewer, time:'Reviewer', own:false, text:msg.text, media:msg.media?mediaIds.get(msg.media.id):undefined});
      }
      threads.push(thread);
    }
  }
  const key = 'review-project-comments-'+id;
  let db;
  try {
    if (attachments.length) {
      db = await reviewMediaStore();
      await transferMedia(db,'readwrite',store=>{for(const [key,blob] of attachments) store.put(blob,key)});
    }
    if (threads.length) localStorage.setItem(key,JSON.stringify(threads));
    await projectOperation('put',{id,name,question:data.question,screens,created:Date.now(),exchange:{kind:data.kind,reviewer,origin:typeof data.origin==="string"?data.origin:null,invite:typeof data.invite==="string"?data.invite:null}});
  } catch (error) {
    localStorage.removeItem(key);
    if(db) await transferMedia(db,'readwrite',store=>{for(const [key] of attachments)store.delete(key)});
    throw error;
  } finally { db?.close(); }
  return id;
}

const form = document.querySelector('#exchange'), submit = document.querySelector('#submitExchange');
const output = document.querySelector('#exchangeStatus'), id = new URLSearchParams(location.search).get('project');
let project;
async function configure() {
  if (!id) return;
  submit.disabled = true;
  try {
    project = await projectOperation('get',id);
    if (!project || project.exchange?.kind === 'feedback') fail('This workspace cannot create an invitation.');
    const returning = project.exchange?.kind === 'invitation';
    document.querySelector('#back').href='./?project='+encodeURIComponent(id);
    document.querySelector('#back').textContent='Back to workspace';
    document.querySelector('#heading').textContent=returning?'Return feedback':'Invite a reviewer';
    document.querySelector('#context').textContent=project.name;
    document.querySelector('#intro').textContent=returning?'Download your comments and attachments, then send the file back to the project owner. They can open it from Projects.':'Download a copy for one reviewer. Send them the file and the link below. Their workspace starts with your screens and question.';
    if (!returning) {
      const link=document.createElement('a');link.href='review-exchange.html';link.textContent=link.href;
      document.querySelector('#intro').append(' ',link);
    }
    document.querySelector('#fileLabel').hidden=true;
    document.querySelector('#packageFile').required=false;
    document.querySelector('#nameLabel').hidden=returning;
    document.querySelector('#reviewerName').required=!returning;
    submit.textContent=returning?'Download feedback':'Download review file';
    submit.disabled=false;
  } catch(error) { output.textContent=error.message;output.className='error'; }
}
form.onsubmit=async event=>{
  event.preventDefault();submit.disabled=true;output.className='';output.textContent=project?'Preparing file…':'Opening screens…';
  try {
    if (!project) {const imported=await openPackage(document.querySelector('#packageFile').files[0]);location.href='./?project='+encodeURIComponent(imported);return;}
    const reviewer=project.exchange?.reviewer || document.querySelector('#reviewerName').value.trim();
    if (!reviewer) fail('Enter the name of the reviewer.');
    const data=await makePackage(project,reviewer);
    const file=new Blob([JSON.stringify(data)],{type:'application/octet-stream'});
    if(file.size>maxBytes) fail('This file exceeds 48 MB. Use smaller exports.');
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=(project.name+'-'+reviewer+'-'+data.kind).replace(/[^a-z0-9 _-]/gi,'_')+'.syw';if(data.kind==='invitation')localStorage.setItem('syw-invite-'+data.invite,JSON.stringify({origin:project.id,reviewer,created:Date.now()}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    output.textContent='File ready. Send it to '+(data.kind==='invitation'?reviewer:'the project owner')+'.';
  } catch(error) {output.className='error';output.textContent=error instanceof SyntaxError?'This file could not be read. Choose a .syw review file.':error.message || 'Could not open the file. Check available storage and try again.';}
  finally {submit.disabled=false;}
};
configure();
