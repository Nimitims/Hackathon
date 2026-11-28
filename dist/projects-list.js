const cards=document.querySelector('#cards'),query=document.querySelector('#query'),source=document.querySelector('#source'),statusLine=document.querySelector('output');
const name=sessionStorage.getItem('reviewer-display-name')||'Nimi';
document.querySelector('#spaceName').textContent=name+'’s space';
document.querySelector('#userName').textContent=name;
const avatar=sessionStorage.getItem('reviewer-avatar');if(avatar)document.querySelector('.user img').src=avatar;
let projects=[];
function el(tag,text){const node=document.createElement(tag);if(text)node.textContent=text;return node}
function link(text,url){const a=el('a',text);a.href=url;return a}
function render(){
 cards.replaceChildren();
 for(const p of projects.filter(p=>p.name.toLowerCase().includes(query.value.trim().toLowerCase())&&(!source.selectedIndex||p.states.includes(source.selectedIndex)))){
 const card=el('article');card.className='card';const cover=link('',p.url),img=new Image();img.src=p.cover;img.alt=p.name;cover.append(img);
 const m=el('div');m.className='meta';const title=el('b');title.append(link(p.name,p.url));m.append(title,el('p',p.activity),el('small',p.progress));
 for(const action of p.actions)m.append(link(action.label,action.url));card.append(cover,m);cards.append(card)}
 statusLine.textContent=cards.children.length?'':'No matching projects. Try another name or review state.';
}
const view=document.querySelector('#view');view.onclick=()=>{const list=cards.classList.toggle('rows');view.setAttribute('aria-pressed',list);view.textContent=list?'Grid view':'List view'};
query.oninput=source.onchange=render;
async function load(){
 statusLine.textContent='Loading projects…';
 try{
 const all=await projectOperation('getAll'),invites=new Map();
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith('syw-invite-'))){try{invites.set(k.slice(11),JSON.parse(localStorage.getItem(k)))}catch{}}
 const owners=new Set(all.filter(p=>!p.exchange).map(p=>p.id)),groups=new Map(),seen=JSON.parse(localStorage.getItem('syw-mail-seen')||'[]');
 for(const r of all.filter(p=>p.exchange?.kind==='feedback')){const e=r.exchange;if(!owners.has(e.origin)||invites.get(e.invite)?.origin!==e.origin)continue;const g=groups.get(e.origin)||new Map();if((g.get(e.invite)?.created||0)<r.created)g.set(e.invite,r);groups.set(e.origin,g)}
 projects=all.filter(p=>!(p.exchange?.kind==='feedback'&&groups.get(p.exchange.origin)?.has(p.exchange.invite))).map(p=>{
 const sent=[...invites.values()].filter(i=>i.origin===p.id),returns=[...(groups.get(p.id)?.values()||[])].sort((a,b)=>b.created-a.created),latest=returns[0],unread=returns.some(r=>!seen.includes('exchange-'+r.id)),url='./?project='+encodeURIComponent(p.id);
 const actions=returns.map(r=>({label:'Open '+r.exchange.reviewer+'’s review',url:'./?project='+encodeURIComponent(r.id)}));
 if(!p.exchange)actions.push({label:'Invite a reviewer',url:'review-exchange.html?project='+encodeURIComponent(p.id)});
 return {name:p.name,url,cover:URL.createObjectURL((p.screens[p.coverIndex]||p.screens[0]).file),activity:latest?'Feedback imported from '+latest.exchange.reviewer:p.exchange?'Review workspace · '+p.exchange.reviewer:sent.length?'Review file prepared for '+sent.at(-1).reviewer:'No reviewers invited',progress:sent.length?returns.length+' of '+sent.length+' review files returned':p.screens.length+' screen'+(p.screens.length===1?'':'s'),states:[!sent.length&&!p.exchange?1:0,sent.length>returns.length?2:0,unread?3:0],time:Math.max(p.created,...sent.map(i=>i.created),latest?.created||0),actions}
 }).sort((a,b)=>b.time-a.time);
 projects.push({name:'Bloom Review Prototype',cover:'dash-cover.png',url:'./?demo=bloom',activity:'Bloom checkout walkthrough',progress:'Sample project · 4 screens',states:[],actions:[]});render()
 }catch{statusLine.textContent='Could not load projects. ';const retry=el('button','Try again');retry.onclick=load;statusLine.append(retry)}
}
load();
