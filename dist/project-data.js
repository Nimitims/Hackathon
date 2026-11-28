const projectDb = () => new Promise((resolve,reject)=>{
 const req=indexedDB.open('syw-project-files',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('projects',{keyPath:'id'});
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
});
async function projectOperation(method,value){
 const db=await projectDb();
 return new Promise((resolve,reject)=>{const tx=db.transaction('projects',method==='put'?'readwrite':'readonly'),store=tx.objectStore('projects');
 const req=value===undefined?store[method]():store[method](value);
 tx.oncomplete=()=>{db.close();resolve(req.result)};tx.onabort=()=>{db.close();reject(tx.error)};});
}
async function listSavedProjects(){
 const base=document.querySelector('.card');if(!base)return;
 for(const item of (await projectOperation('getAll')).sort((a,b)=>a.created-b.created)){
 const card=base.cloneNode(true);card.href='./?project='+item.id;card.querySelector('img').src=URL.createObjectURL((item.screens[item.coverIndex]||item.screens[0]).file);card.querySelector('b').textContent=item.name;card.querySelector('p').textContent=item.question;card.querySelector('small').textContent=item.exchange ? (item.exchange.kind==='feedback'?'Feedback from ':'Review for ')+item.exchange.reviewer : 'On this device';base.parentNode.insertBefore(card,base.parentNode.querySelector('.card'));}const count=base.parentNode.querySelector('summary small');if(count)count.textContent=base.parentNode.querySelectorAll('.card').length;
}
async function loadProjectCanvas(){
 const id=new URLSearchParams(location.search).get('project');if(!id)return;
 const item=await projectOperation('get',id);if(!item)throw Error();window.savedProjectId=id;
 if(item.exchange?.kind==='invitation')window.reviewDisplayName=item.exchange.reviewer;
 if(item.exchange?.kind!=='feedback'){
 const action=document.createElement('button');action.textContent=item.exchange?'Return feedback':'Invite a reviewer';
 action.onclick=()=>location.assign('review-exchange.html?project='+encodeURIComponent(id));
 document.querySelector('.menu').append(action);
 }
 const canvas=document.querySelector('.canvas');canvas.replaceChildren();canvas.style.gridTemplateColumns='repeat('+item.screens.length+',var(--board))';
 for(const screen of item.screens){const figure=document.createElement('figure');figure.className='artboard';figure.id='screen-'+screen.id;figure.style.height='auto';figure.style.alignSelf='start';const caption=document.createElement('figcaption');caption.textContent=screen.file.name;const img=document.createElement('img');img.src=URL.createObjectURL(screen.file);img.alt=screen.file.name;img.style.cssText='display:block;width:100%;height:auto';figure.append(caption,img);if(screen.video){const v=document.createElement('video');v.controls=true;v.playsInline=true;v.src=URL.createObjectURL(screen.video);v.style.width='100%';img.replaceWith(v);caption.textContent=screen.video.name}if(screen.link){const a=document.createElement('a');a.href=screen.link;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open website or prototype ↗';a.style.color='white';caption.replaceChildren(a)}canvas.append(figure)}
 for(const sel of ['.project','#current','#back'])document.querySelector(sel).textContent=item.name;
 const brief=document.querySelector('.activity-brief');brief.removeAttribute('role');brief.removeAttribute('aria-label');brief.textContent=item.question;brief.style.cssText='aspect-ratio:auto;padding:14px;background:#242424;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere';document.querySelector('.activity').hidden=false;document.querySelector('.app').classList.add('open');document.querySelector('.activity-toggle').setAttribute('aria-expanded','true');
}
