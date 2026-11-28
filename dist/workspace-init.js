
const get = (selector) => document.querySelector(selector);
const panel = get('.activity');
const toggle = get('.activity-toggle');
const project = get('.project');
const menu = get('.menu');
const home = get('dialog');
const stage = get('.stage');
const artboards = Array.from(document.querySelectorAll('.artboard'));
const origin = artboards[0];
function jump(id, animate = true) {
  const board = document.getElementById(id);
  stage.scrollTo({left: board.offsetLeft - origin.offsetLeft, top: board.offsetTop - origin.offsetTop,
    behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant'});
}
let activeBoard = origin;
stage.addEventListener('scroll', () => {
  const distance = (board) => Math.hypot(board.offsetLeft - origin.offsetLeft - stage.scrollLeft, board.offsetTop - origin.offsetTop - stage.scrollTop);
  activeBoard = artboards.reduce((nearest, board) => distance(board) < distance(nearest) ? board : nearest);
}, {passive: true});
document.querySelectorAll('[data-jump]').forEach((button) => {
  button.onclick = () => jump(button.dataset.jump);
});
function activity(open) {
  const current = activeBoard.id;
  panel.hidden = !open;
  get('.app').classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  jump(current, false);
}
function showMenu(open) {
  menu.hidden = !open;
  project.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => activity(panel.hidden);
get('.close').onclick = () => { activity(false); toggle.focus(); };
project.onclick = () => showMenu(menu.hidden);
get('#current').onclick = () => { showMenu(false); project.focus(); };
get('#home').onclick = () => { location.href='./projects.html'; };
get('#back').onclick = () => { home.close(); activity(false); project.focus(); };
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || home.open) return;
  if (!menu.hidden) { showMenu(false); project.focus(); }
  else if (!panel.hidden) { activity(false); toggle.focus(); }
});
if(window.savedProjectId){const seen=JSON.parse(localStorage.getItem('syw-mail-seen')||'[]');const key='exchange-'+window.savedProjectId;if(!seen.includes(key))localStorage.setItem('syw-mail-seen',JSON.stringify([...seen,key]));}
