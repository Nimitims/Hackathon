const mode=new URLSearchParams(location.search).get('type');
const form=document.querySelector('form'),heading=document.querySelector('h1');
const types={web:'Website or prototype',image:'Images',video:'Videos'};
if(!types[mode]){
 form.hidden=true;heading.textContent='What would you like reviewed?';
 Object.entries(types).forEach(([key,label])=>{const a=document.createElement('a');a.className='choice';a.href='?type='+key;a.textContent=label;form.before(a)});
}else{
 const back=document.querySelector('main>a');back.href='new-project.html';back.textContent='Change project type';
 let sourceUrl='';
 const input=document.querySelector('#files'),picker=document.querySelector('.drop').parentElement,grid=document.querySelector('.grid');
 const details=document.createElement('section'),next=document.createElement('button');
 for(const el of [...form.children])if(![picker,input,grid,statusLine].includes(el))details.append(el);
 form.append(details);details.hidden=true;next.type='button';next.className='primary';next.textContent='Continue';details.before(next);
 heading.textContent=mode==='web'?'Add a website or prototype':mode==='video'?'Upload videos':'Upload images';
 const sourceHeading=heading.textContent;let address;
 if(mode==='web'){picker.hidden=true;address=document.createElement('input');address.placeholder='https://example.com';address.setAttribute('aria-label','Website or prototype URL');form.prepend(address)}
 if(mode==='video'){picker.firstChild.textContent='Video files';input.accept='video/mp4,video/webm';drop.textContent='Choose videos or drop MP4 or WebM files here'}
 next.onclick=async()=>{
 if(importing)return;
 if(address){try{const raw=address.value.trim();if(!raw)throw Error();const u=new URL(raw.includes('://')?raw:'https://'+raw);if(!['http:','https:'].includes(u.protocol)||!u.hostname.includes('.'))throw Error();sourceUrl=u.href;screens.splice(0);const file=await poster(u.hostname);screens.push({id:crypto.randomUUID(),file,link:sourceUrl});covers();if(!titleInput.value)titleInput.value=u.hostname}catch{statusLine.textContent='Enter a valid website or prototype URL.';address.focus();return}}
 if(!screens.length){statusLine.textContent='Add a file to continue.';return}
 picker.hidden=grid.hidden=next.hidden=true;if(address)address.hidden=true;details.hidden=false;heading.textContent='Project details';statusLine.textContent='';titleInput.focus();
 back.textContent='Back';back.onclick=e=>{e.preventDefault();details.hidden=true;grid.hidden=next.hidden=false;picker.hidden=mode==='web';if(address)address.hidden=false;heading.textContent=sourceHeading;back.textContent='Change project type';back.onclick=null;statusLine.textContent=''}
 };
 form.addEventListener('submit',e=>{if(details.hidden){e.preventDefault();e.stopImmediatePropagation();next.click()}},true);
}
async function poster(label,video){
 const c=document.createElement('canvas');c.width=640;c.height=360;const ctx=c.getContext('2d');ctx.fillStyle='#242424';ctx.fillRect(0,0,640,360);
 if(video)ctx.drawImage(video,0,0,640,360);else{ctx.fillStyle='#eee';ctx.font='26px system-ui';ctx.fillText(label,28,184,584)}
 return new File([await new Promise(r=>c.toBlob(r))],label+'.png',{type:'image/png'});
}
