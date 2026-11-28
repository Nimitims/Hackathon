const projects = [
  {id:'bloom', name:'Bloom Review Prototype', owner:'Nimi', question:'Is the next step clear after adding a delivery address?', type:'Interaction flow'},
  {id:'folio', name:'Portfolio Index', owner:'Ada', question:'Which project would you open first, and why?', type:'Visual hierarchy', paper:'#e9dbcb', ink:'#482b1d', heading:'Selected works', items:['01   Identity for Osa','02   Lagos in print','03   Objects in clay']},
  {id:'archive', name:'Reading Archive', owner:'Chidi', question:'Where would you look for a passage you saved yesterday?', type:'Clarity', paper:'#d8e0ce', ink:'#263c2b', heading:'Your reading shelf', items:['Continue reading','Saved passages','Notes by chapter']},
  {id:'radio', name:'Studio Radio', owner:'Tobi', question:'Can you tell which session is playing?', type:'Visual hierarchy', paper:'#dbbcf1', ink:'#362443', heading:'Studio 04', items:['On air   ·   Night Shift','Up next   ·   Palm Wine','Previous   ·   After Hours']}
];
const notices = [
  {id:'radio-comment',project:'radio',label:'Tobi commented on Studio Radio',time:'1h',section:'thread',message:'The next session looks like the one currently playing.'},
  {id:'folio-invite', project:'folio', label:'Ada invited you to review Portfolio Index', time:'2h', section:'brief'},
  {id:'archive-question', project:'archive', label:'Chidi replied on Reading Archive', time:'1d', section:'thread', message:'Would “Saved passages” or “Highlights” be easier to recognise here?'},
  {id:'radio-invite', project:'radio', label:'Tobi requested feedback on the player', time:'2d', section:'brief'}
];
const nav=document.querySelector('nav'), main=document.querySelector('main');
let type='', unreadOnly=false;
function stored(key) {
  try { const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]; }
  catch { return []; }
}
function save(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value));return true;}
  catch {return false;}
}
function art(p) {
  if(p.id==='bloom') return '<img src="dash-cover.png" alt="Bloom project preview">';
  return '<div class="art" style="--paper:'+p.paper+';--ink:'+p.ink+'"><strong>'+p.heading+'</strong>'+p.items.map(x=>'<span>'+x+'</span>').join('')+'</div>';
}
const focusOptions=['Visual hierarchy','Typography','Navigation & flow','Accessibility','Responsive layout'];
const browse={query:'',topics:new Set(),first:false,oldest:false};
function home(){
 const name=sessionStorage.getItem('reviewer-display-name')||'Nimi';
 main.innerHTML='<div class="discover"><header><h1></h1><div class="tools"><input type="search" aria-label="Search projects" placeholder="Search projects"><button class="filterswitch" aria-label="Filters" aria-expanded="false">☷</button></div></header><div class="choices"></div><fieldset hidden><legend>Filters</legend><div class="topics"></div><label><input type="checkbox" id="first"> Needs first review</label><label>Sort by <select><option>Newest</option><option>Oldest first</option></select></label></fieldset><div class="grid"></div><p class="empty" hidden>No matching projects. <button>Clear filters</button></p></div>';
 const find=s=>main.querySelector(s),grid=find('.grid'),input=find('[type=search]'),box=find('fieldset'),toggle=find('.filterswitch');
 find('h1').textContent='Welcome, '+name;input.value=browse.query;
 const extra=[],tags=[['Navigation & flow'],['Visual hierarchy','Typography'],['Navigation & flow','Accessibility'],['Visual hierarchy','Responsive layout']];
 const urls=[];
 function draw(){
 if(!grid.isConnected){urls.splice(0).forEach(URL.revokeObjectURL);return}
 const rows=projects.map((p,i)=>({...p,topics:tags[i],count:i?1:4,created:4-i,reviewed:stored(i?'syw-review-'+p.id:'bloom-review-comments-v2').length>0})).concat(extra);
 grid.replaceChildren();
 for(const p of rows.filter(p=>(!browse.first||!p.reviewed)&&(!browse.topics.size||p.topics.some(t=>browse.topics.has(t)))&&[p.name,p.question,p.owner].join(' ').toLowerCase().includes(browse.query.trim().toLowerCase())).sort((a,b)=>browse.oldest?a.created-b.created:b.created-a.created)){
 const a=document.createElement('a');a.className='card';a.href=p.url|| (p.id==='bloom'?'./?demo=bloom':'#work-'+p.id);
 if(p.cover){const im=new Image();im.src=p.cover;im.alt='';a.append(im)}else a.innerHTML=art(p);
 const m=document.createElement('div');m.className='meta';for(const [tag,v] of [['b',p.name],['p',p.question],['small',p.owner+' · '+p.count+' screen'+(p.count===1?'':'s')],...(!p.reviewed?[['small','Awaiting first review']]:[])]){const el=document.createElement(tag);el.textContent=v;m.append(el)}a.append(m);grid.append(a)}
 find('.empty').hidden=!!grid.children.length;
 main.querySelectorAll('[data-topic]').forEach(el=>{const on=el.dataset.topic?browse.topics.has(el.dataset.topic):!browse.topics.size;if(el.type==='checkbox')el.checked=on;else el.setAttribute('aria-pressed',on)});
 find('#first').checked=browse.first;find('select').selectedIndex=Number(browse.oldest);
 }
 function topic(t){if(!t)browse.topics.clear();else if(browse.topics.has(t))browse.topics.delete(t);else browse.topics.add(t);draw()}
 for(const t of ['',...focusOptions]){const b=document.createElement('button');b.textContent=t||'All';b.dataset.topic=t;b.onclick=()=>topic(t);find('.choices').append(b);if(t){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.dataset.topic=t;c.onchange=()=>topic(t);l.append(c,' '+t);find('.topics').append(l)}}
 toggle.onclick=()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',!box.hidden)};
 input.oninput=()=>{browse.query=input.value;draw()};find('#first').onchange=e=>{browse.first=e.target.checked;draw()};find('select').onchange=e=>{browse.oldest=!!e.target.selectedIndex;draw()};find('.empty button').onclick=()=>{browse.topics.clear();browse.query=input.value='';browse.first=browse.oldest=false;draw();input.focus()};
 draw();projectOperation('getAll').then(items=>{if(!grid.isConnected)return;for(const p of items.filter(p=>p.discoverable)){const cover=URL.createObjectURL((p.screens[p.coverIndex]||p.screens[0]).file);urls.push(cover);extra.push({...p,topics:p.topics||[],cover,count:p.screens.length,url:'./?project='+encodeURIComponent(p.id),reviewed:stored('review-project-comments-'+p.id).length>0})}draw();window.addEventListener('hashchange',()=>urls.forEach(URL.revokeObjectURL),{once:true})}).catch(()=>{});
}
async function inbox(){
  main.innerHTML='<div class="mail"><h1>Inbox</h1><div class="bar"><button id="all">All</button><button id="unread">Unread</button></div><div class="messages"></div><p role="status"></p></div>';
  const mail=main.firstElementChild,list=mail.querySelector('.messages'),status=mail.querySelector('[role=status]');
  const rows=notices.map(n=>{const p=projects.find(x=>x.id===n.project);return {id:n.id,actor:p.owner,title:n.label,preview:n.message||p.question,time:n.time,url:'#work-'+p.id+'/'+n.id}});
  function paint(){
    const seen=stored('syw-mail-seen'),open=rows.filter(r=>!stored('syw-mail-resolved').includes(r.id)),remaining=open.filter(r=>!seen.includes(r.id));
    list.replaceChildren();mail.querySelector('#unread').textContent='Unread '+remaining.length;
    for(const [id,v] of [['all',false],['unread',true]]){
      const b=mail.querySelector('#'+id);b.setAttribute('aria-pressed',String(unreadOnly===v));b.onclick=()=>{unreadOnly=v;paint()};
    }
    for(const r of unreadOnly?remaining:open){
      const a=document.createElement('a');a.className='notice';a.href=r.url;
      const avatar=document.createElement('span');avatar.className='mail-avatar';avatar.textContent=r.actor[0];avatar.setAttribute('aria-hidden','true');
      const body=document.createElement('div'),preview=document.createElement('small');body.textContent=r.title;preview.textContent=r.preview;body.append(preview);
      const time=document.createElement('time');time.textContent=r.time;
      a.append(avatar,body);if(!seen.includes(r.id)){const dot=document.createElement('i');dot.className='dot';dot.setAttribute('aria-label','Unread');a.append(dot)}a.append(time);
      const row=document.createElement('div');row.className='inbox-row';
      const actions=document.createElement('div');actions.className='inbox-actions';
      const resolve=document.createElement('button'),project=document.createElement('a');
      resolve.type='button';project.href=r.projectUrl||r.url.split('/'+r.id)[0];
      for(const [control,label,path] of [[resolve,'Resolve inbox item','M5 12l4 4L19 6'],[project,'Open project','M6 18L18 6M7 6h11v11']]){
        control.title=label;control.setAttribute('aria-label',label);
        control.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';actions.append(control);
      }
      project.onclick=()=>save('syw-mail-seen',[...new Set([...stored('syw-mail-seen'),r.id])]);
      resolve.onclick=()=>{if(save('syw-mail-resolved',[...stored('syw-mail-resolved'),r.id])){paint();(list.querySelector('.notice')||mail.querySelector('#all')).focus()}else status.textContent='Could not resolve this item. Try again.'};
      row.append(a,actions);list.append(row);
      a.onclick=()=>save('syw-mail-seen',[...new Set([...stored('syw-mail-seen'),r.id])]);
    }
    status.textContent=list.children.length?'':unreadOnly?'You’re all caught up. Choose All to revisit earlier activity.':'Your review invitations and feedback will appear here.';
  }
  paint();
  try{
    const saved=await projectOperation('getAll');if(!mail.isConnected)return;
    const imported=saved.filter(p=>p.exchange).sort((a,b)=>b.created-a.created).map(p=>{
      const returned=p.exchange.kind==='feedback',threads=stored('review-project-comments-'+p.id),count=threads.length;
      const videos=threads.flatMap(t=>t.messages||[]).filter(m=>m.media?.kind==='video').length;
      return {projectUrl:'./?project='+encodeURIComponent(saved.some(x=>x.id===p.exchange.origin)?p.exchange.origin:p.id),id:'exchange-'+p.id,actor:returned?p.exchange.reviewer:p.name,title:returned?p.exchange.reviewer+' returned a review of '+p.name:'Invitation to review '+p.name,preview:returned?count+' thread'+(count===1?'':'s')+(videos?' · '+videos+' video'+(videos===1?'':'s'):''):p.question,time:new Date(p.created).toLocaleDateString(undefined,{month:'short',day:'numeric'}),url:'./?project='+encodeURIComponent(p.id)};
    });
    rows.unshift(...imported);paint();
  }catch{status.textContent='Saved review activity could not be loaded. Reopen Inbox to retry.'}
}
function review(p,notice){
  const inThread=notice?.section==='thread';
  const storage='syw-review-'+p.id+(inThread?'-'+notice.id:'');
  main.innerHTML='<div class="review"><a class="return" href="#'+(notice?'inbox':'home')+'">← '+(notice?'Inbox':'Home')+'</a><h1>'+p.name+'</h1>'+art(p)+'<p class="brief">'+p.question+'</p>'+(inThread?'<div class="thread"><b>'+p.owner+'</b><p>'+notice.message+'</p></div>':'')+'<section aria-label="Your feedback"></section><form><textarea aria-label="'+(inThread?'Reply':'Feedback')+'" required placeholder="'+(inThread?'Write a reply':'Write a comment')+'"></textarea><button type="submit">'+(inThread?'Post reply':'Post comment')+'</button><output aria-live="polite"></output></form></div>';
  const section=main.querySelector('section'),field=main.querySelector('textarea'),form=main.querySelector('form'),status=main.querySelector('output');
  function append(text){const row=document.createElement('div');row.className='thread';const name=document.createElement('b');name.textContent='You';const body=document.createElement('p');body.textContent=text;row.append(name,body);section.append(row);}
  stored(storage).filter(v=>typeof v==='string').forEach(append);
  form.onsubmit=e=>{
    e.preventDefault();const value=field.value.trim();
    if(!value){status.textContent='Write a message first.';field.focus();return;}
    if(!save(storage,[...stored(storage),value])){status.textContent='Could not save your feedback. Your draft is still here.';return;}
    append(value);field.value='';status.textContent=inThread?'Reply saved in this browser.':'Comment saved in this browser.';field.focus();
  };
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit();}};
}
function render(){
  const [key,noticeId]=location.hash.slice(1).split('/');
  if(!key||key==='projects'){location.replace('projects.html');return;}
  const p=projects.find(item=>'work-'+item.id===key);
  const notice=notices.find(n=>n.id===noticeId&&n.project===p?.id);
  const page=key==='inbox'||notice?'inbox':'home';
  nav.innerHTML=['home','inbox','projects'].map(v=>'<a href="'+(v==='projects'?'projects.html':'#'+v)+'" aria-label="'+v+'" '+(v===page?'class="active" aria-current="page"':'')+'><img src="dash-'+v+'.png" alt="">'+v[0].toUpperCase()+v.slice(1)+'</a>').join('');
  document.title=(p?.name||(page==='inbox'?'Inbox':'Home'))+' · Show Your Work';
  if(p)review(p,notice);else if(key==='inbox')inbox();else if(key==='home')home();else main.innerHTML='<h1>Project unavailable</h1><a class="return" href="#home">Browse projects</a>';
}
window.onhashchange=()=>{render();main.focus();};
render();
const identity = sessionStorage.getItem('reviewer-display-name');
const avatar = sessionStorage.getItem('reviewer-avatar');
const space = document.querySelector('.space');
if (identity) {
  const label = document.createElement('span');
  label.textContent = identity + '’s space';
  space.replaceChildren(space.querySelector('img'), label);
  document.querySelector('.user div').textContent = identity;
}
if (avatar) document.querySelector('.user img').src = avatar;
