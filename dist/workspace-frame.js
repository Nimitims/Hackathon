const page=document.body.dataset.page;
const frame=document.body.firstElementChild;
const nodes=(name,root=frame)=>Array.from(root.querySelectorAll('[data-name]')).filter(el=>el.dataset.name===name);
const routes={Home:'workspace-pages.html#home',Projects:'projects.html',Inbox:'workspace-pages.html#inbox'};
function action(el,label,handler,role='button'){
  if(!el)return;
  el.tabIndex=0;el.setAttribute('role',role);el.setAttribute('aria-label',label);
  el.onclick=e=>{e.stopPropagation();handler()};
  el.onkeydown=e=>{if(e.target===el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click()}};
}
const go=url=>location.assign(url);
for(const row of nodes('Primary Navigation')[0].children){
  const name=row.textContent.trim();action(row,name,()=>go(routes[name]),'link');
  if(name.toLowerCase()===page)row.setAttribute('aria-current','page');
}
frame.querySelectorAll('a').forEach(a=>{if(a.textContent.includes('Create a project'))a.href='new-project.html'});
function dialog(label){
  const d=document.createElement('dialog');d.className='frame-dialog';d.setAttribute('aria-label',label);
  document.body.append(d);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d)d.close()};d.showModal();return d;
}
function choice(d,label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{d.close();fn()};d.append(b);
}
async function search(){
  const d=dialog('Search workspace'),input=document.createElement('input'),results=document.createElement('div');
  input.type='search';input.placeholder='Search workspace';input.setAttribute('aria-label','Search workspace');d.append(input,results);input.focus();
  let entries=[...Object.entries(routes),['Bloom Review Prototype','./?demo=bloom']];
  function render(){results.replaceChildren();for(const [name,url] of entries.filter(([name])=>name.toLowerCase().includes(input.value.toLowerCase()))){const a=document.createElement('a');a.textContent=name;a.href=url;a.style.display='block';results.append(a)}if(!results.children.length)results.textContent='No matches'}
  input.oninput=render;render();try{entries.push(...(await projectOperation('getAll')).map(p=>[p.name,'./?project='+encodeURIComponent(p.id)]));render()}catch{}
}
action(nodes('Search')[0],'Search workspace',search);
action(nodes('Workspace Selector')[0],'Workspace navigation',()=>{const d=dialog('Workspace');for(const [n,url] of Object.entries(routes))choice(d,n,()=>go(url));choice(d,'Open review file',()=>go('review-exchange.html'))});
const cards=nodes('Project Card');
if(cards.length){
  const grid=document.createElement('section');grid.className='project-grid';grid.setAttribute('aria-label','Projects');
  grid.style.setProperty('--start',cards[0].style.left);grid.style.setProperty('--top',cards[0].style.top);cards[0].before(grid);
  cards.sort((a,b)=>parseFloat(a.style.top)-parseFloat(b.style.top)||parseFloat(a.style.left)-parseFloat(b.style.left));
  for(const card of cards){grid.append(card);action(card,'Open Bloom Review Prototype',()=>go(page==='home'?'workspace-pages.html#work-bloom':'./?demo=bloom'),'link')}
  const filters=nodes('Category Tabs')[0];const topics=filters?Array.from(filters.children):[];
  function filter(topic){for(const card of cards)card.hidden=topic!=='All'&&!card.textContent.includes(topic);for(const t of topics){const bg=t.querySelector('[aria-hidden]');if(bg)bg.style.background=t.textContent.trim()===topic?'#3d28ba':'#212121'}}
  for(const tab of topics)action(tab,tab.textContent.trim(),()=>filter(tab.textContent.trim()));
  for(const icon of nodes('li:list-filter'))action(icon.parentElement,'Filter projects',()=>{const d=dialog('Filter projects');if(topics.length)for(const t of topics)choice(d,t.textContent.trim(),()=>filter(t.textContent.trim()));else choice(d,'Filter by review state',()=>go('projects.html?manage'))});
  for(const p of frame.querySelectorAll('p'))if(p.textContent.trim()==='List view')action(p.parentElement,'Switch project view',()=>{p.textContent=grid.classList.toggle('list')?'Grid view':'List view'});
  if(page==='projects')projectOperation('getAll').then(items=>{for(const item of items){const card=cards[0].cloneNode(true);card.querySelector('[data-name="Project Info"] p').textContent=item.name;const image=card.querySelector('[data-name="Project Cover"] img');const file=item.screens?.[item.coverIndex||0]?.file;if(file)image.src=URL.createObjectURL(file);grid.prepend(card);action(card,'Open '+item.name,()=>go('./?project='+encodeURIComponent(item.id)),'link')}}).catch(()=>{});
}
if(page==='inbox'){
  const activity=nodes('Inbox activity')[0],rows=Array.from(activity.children).filter(e=>e.dataset.name?.includes(' · '));
  const seen=new Set(JSON.parse(localStorage.getItem('syw-frame-read')||'[]'));
  const removed=new Set(JSON.parse(localStorage.getItem('syw-frame-resolved')||'[]'));
  const targets=['bloom','bloom','radio','archive','bloom','radio','bloom','folio'];
  let unread=false;
  function refresh(){rows.forEach(row=>{const key=row.dataset.name;const read=seen.has(key)||!key.includes('Unread');row.hidden=removed.has(key)||(unread&&read);if(read)row.querySelector('img[src$="imgEllipse.svg"]')?.parentElement.setAttribute('hidden','')})}
  function mark(row){seen.add(row.dataset.name);localStorage.setItem('syw-frame-read',JSON.stringify([...seen]));refresh()}
  rows.forEach((row,i)=>{const open=()=>{mark(row);go('workspace-pages.html#work-'+targets[i])};action(row,row.querySelector('[data-name="Notification content"]')?.textContent.trim()||'Open project',open,'link');
    for(const p of row.querySelectorAll('p')){const value=p.textContent.trim();if(value==='✓')action(p.parentElement,'Resolve',()=>{removed.add(row.dataset.name);localStorage.setItem('syw-frame-resolved',JSON.stringify([...removed]));refresh()});if(value==='↗')action(p.parentElement,'Open project',open);if(value==='Review request')action(p.parentElement,value,()=>{const d=dialog(value);for(const decision of ['Approve request','Decline request'])choice(d,decision,()=>{p.textContent=decision.startsWith('Approve')?'Approved':'Declined';localStorage.setItem('syw-frame-request',p.textContent);mark(row)});});if(value==='Review request'&&localStorage.getItem('syw-frame-request'))p.textContent=localStorage.getItem('syw-frame-request')}
  });
  const tabs=Array.from(frame.querySelectorAll('p')).filter(p=>['All','Unread'].includes(p.textContent.trim()));for(const p of tabs)action(p.parentElement,p.textContent.trim(),()=>{unread=p.textContent.trim()==='Unread';for(const t of tabs){const b=t.parentElement.querySelector('[aria-hidden]');if(b)b.style.background=t===p?'#3d28ba':'transparent';else t.parentElement.style.background=t===p?'#3d28ba':'transparent'}refresh()});refresh();
}
