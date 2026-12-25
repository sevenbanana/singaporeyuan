(()=>{
const $=s=>document.querySelector(s);
/* ---- 菜单 ---- */
const nav=$('#nav'),bg=$('#burger');function menu(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'关闭菜单':'打开菜单');document.body.style.overflow=o?'hidden':''}
bg.onclick=()=>menu(!nav.classList.contains('open'));nav.addEventListener('click',()=>menu(false));addEventListener('keydown',e=>e.key==='Escape'&&menu(false));

const hd=$('#hd'),top=()=>hd.classList.toggle('on',scrollY>24);addEventListener('scroll',top,{passive:true});top();
})();
