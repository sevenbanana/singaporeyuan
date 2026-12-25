(()=>{
const $=s=>document.querySelector(s),D=window.SM,root=document.documentElement;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),seg=(p,a,b)=>ease(clamp((p-a)/(b-a))),mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,narrow=matchMedia('(max-width:860px)');

/* ---- 产品目录 ---- */
const tabs=$('#catl'),shots=$('#shots');
D.products.forEach((p,i)=>{
  tabs.insertAdjacentHTML('beforeend',`<button role="tab" id="t-${p.k}" aria-controls="catv" aria-selected="false" tabindex="-1" data-i="${i}"><b>${String(i+1).padStart(2,'0')}</b>${p.n}</button>`);
  shots.insertAdjacentHTML('beforeend',`<img alt="${p.n}" width="1400" height="1120" ${i?'loading="lazy"':''} decoding="async" src="assets/products/${p.k}.webp">`);
});
const tb=[...tabs.children],im=[...shots.children];let cur=-1;
function pick(i,focus){
  if(i===cur)return;cur=i;const p=D.products[i];
  tb.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});im.forEach((m,j)=>{m.classList.toggle('on',j===i);m.setAttribute('aria-hidden',j!==i)});
  $('#cn').textContent=p.n;$('#cd').textContent=p.d;$('#ct').innerHTML=p.t.map(x=>`<li>${x}</li>`).join('');
  $('#cq').dataset.p=p.n;$('#cm').href=D.site+'/products';$('#catv').setAttribute('aria-labelledby','t-'+p.k);
  if(focus)tb[i].focus({preventScroll:true});
  if(narrow.matches)tabs.scrollTo({left:tb[i].offsetLeft-innerWidth/2+tb[i].offsetWidth/2,behavior:calm?'auto':'smooth'});
}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');b&&pick(+b.dataset.i)});
let hov;tabs.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('button');clearTimeout(hov);if(b)hov=setTimeout(()=>pick(+b.dataset.i),110)});
tabs.addEventListener('pointerleave',()=>clearTimeout(hov));
tabs.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick((cur+d+9)%9,true)}});
pick(0);

/* ---- 核心业务 ---- */
$('#capl').innerHTML=D.services.map((s,i)=>`<article class="row" id="${s.id}">${s.anchor?`<span id="${s.anchor}"></span>`:''}<button aria-expanded="false" aria-controls="b${i}"><b>${String(i+1).padStart(2,'0')}</b><strong><small>${s.c}</small>${s.n}</strong><i></i></button><div class="row-b" id="b${i}"><div><dl><div><dt>常见问题</dt><dd>${s.a}</dd></div><div><dt>卓迅可以做的</dt><dd>${s.b}</dd></div>${s.x?`<div><dt>适用场景</dt><dd class="scn">${s.x.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</dd></div>`:''}<div><dt>合作流程</dt><dd><ol>${s.s.map(x=>`<li>${x}</li>`).join('')}</ol></dd></div><div><a class="lnk" href="#contact" data-w="${s.w}">${s.l} <i>→</i></a></div></dl></div></div></article>`).join('');
const rows=[...document.querySelectorAll('.row')];let capT=0,capN=0;
function open(i){rows.forEach((r,j)=>{r.classList.toggle('on',j===i);r.firstElementChild.tagName==='BUTTON'||0;r.querySelector('button').setAttribute('aria-expanded',j===i)});capT=D.services[i].f;$('#capt').textContent=['Complete system','Fully exploded','Component audit','Teardown'][i];tickCap()}
$('#capl').addEventListener('click',e=>{const b=e.target.closest('.row>button');b&&open(rows.indexOf(b.parentElement))});

/* ---- 需求表单:按需求类型换问题 ---- */
const fm=$('#fm'),wb=$('#ways');let way=0;
wb.innerHTML=D.ways.map((w,i)=>`<button type="button" role="radio" aria-checked="false" data-i="${i}">${w.n}</button>`).join('');
function setWay(i,pre){way=i;[...wb.children].forEach((b,k)=>{b.setAttribute('aria-checked',k===i);b.tabIndex=k===i?0:-1});$('#extra').innerHTML=D.ways[i].f.map((f,k)=>`<label>${f[0]}<input name="x${k}" placeholder="${f[1]}"></label>`).join('');if(pre)fm.x0.value=pre;$('#hint').textContent=D.form.endpoint?'':`会打开您的邮件程序，收件人为 ${D.form[D.ways[i].to]}。清单可作为附件添加。`}
wb.addEventListener('click',e=>{const b=e.target.closest('button');b&&setWay(+b.dataset.i)});
wb.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();setWay((way+d+5)%5);wb.children[way].focus()}});setWay(0);
fm.addEventListener('input',e=>e.target.classList.remove('bad'));
fm.addEventListener('submit',async e=>{e.preventDefault();const bad=[...fm.elements].filter(x=>x.willValidate&&!x.checkValidity()),msg=$('#msg');bad.forEach(x=>{x.classList.add('bad');x.setAttribute('aria-invalid','true')});
  if(bad.length){msg.textContent=bad[0].type==='email'&&bad[0].value?'请检查邮箱格式。':'请填写标出的必填项。';bad[0].focus();return}
  const w=D.ways[way],v=n=>fm[n].value.trim(),rows=[['需求类型',w.n],...w.f.map((f,k)=>[f[0],v('x'+k)]),['姓名',v('name')],['公司名称',v('company')],['联系邮箱',v('email')],['联系电话',v('phone')],['联系主体',v('entity')],['需求描述',v('message')]].filter(r=>r[1]);
  if(!D.form.endpoint){location.href=`mailto:${D.form[w.to]}?subject=${encodeURIComponent(`[官网需求] ${w.n} · ${v('company')}`)}&body=${encodeURIComponent(rows.map(r=>r.join('：')).join('\r\n'))}`;msg.textContent=`邮件已生成，请在邮件程序中点发送。没有弹出邮件程序时，请直接写信到 ${D.form[w.to]}。`;return}
  const b=$('#send');b.disabled=true;msg.textContent='正在提交…';try{const r=await fetch(D.form.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.fromEntries(rows))});if(!r.ok)throw r;msg.textContent='已收到您的需求。';fm.reset()}catch{msg.textContent=`没有提交成功，内容仍保留在表单里。您可以重试，或写信到 ${D.form[w.to]}。`}b.disabled=false});

/* ---- 菜单 ---- */
const nav=$('#nav'),bg=$('#burger');function menu(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'关闭菜单':'打开菜单');document.body.style.overflow=o?'hidden':''}
bg.onclick=()=>menu(!nav.classList.contains('open'));nav.addEventListener('click',()=>menu(false));addEventListener('keydown',e=>e.key==='Escape'&&menu(false));

/* ---- 站内跳转:业务入口顺带展开对应项 ---- */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1),t=document.getElementById(id);if(!t)return;e.preventDefault();
  if(a.dataset.w)setWay(+a.dataset.w);if(a.dataset.p)setWay(0,a.dataset.p+' ');
  if(a.dataset.go)pick(D.products.findIndex(p=>p.k===a.dataset.go));
  const r=rows.findIndex(r=>r.id===id||r.contains(t));if(r>=0){const l=$('#capl');l.classList.add('snap');open(r);l.offsetHeight;requestAnimationFrame(()=>requestAnimationFrame(()=>l.classList.remove('snap')))}
  history.replaceState(null,'','#'+id);
  const off=r>=0?hd.offsetHeight:0;scrollTo({top:id==='top'?0:(r>=0?rows[r]:t).getBoundingClientRect().top+scrollY-off,behavior:calm?'auto':'smooth'})});

/* ---- 序列帧 ---- */
const M=window.SM_SEQ,N=M.n,H=M.hero,dir=narrow.matches?'assets/seq/s/':'assets/seq/l/',fr=Array(N);
const src=i=>(window.SM_FILES||{})[i]||dir+String(i).padStart(3,'0')+'.webp';
const order=[...Array(N).keys()].sort((a,b)=>Math.abs(a-H)-Math.abs(b-H));
const load=i=>fr[i]?fr[i].p:(fr[i]={},fr[i].p=new Promise(r=>{const m=new Image;m.onload=()=>{(m.decode?m.decode():Promise.resolve()).catch(()=>{}).then(()=>{fr[i].m=m;r()})};m.onerror=r;m.src=src(i)}));
async function loadAll(){let q=order.slice();if(!narrow.matches){HD.src='assets/seq/full.webp';HD.decode().then(()=>{dirty=true}).catch(()=>{})}await Promise.all(Array.from({length:4},async()=>{while(q.length)await load(q.shift())}));dirty=true;tickCap()}
const near=i=>{for(let d=0;d<N;d++){if(fr[i-d]?.m)return fr[i-d].m;if(fr[i+d]?.m)return fr[i+d].m}};
const stage=$('#stage'),cv=$('#cv'),cx=cv.getContext('2d'),cap=$('#cap'),cc=cap.getContext('2d');if(narrow.matches)cv.width=cv.height=cap.width=cap.height=900;else if(devicePixelRatio>1.2)cv.width=cv.height=2200;
const HD=new Image;
let drawn=null;
function draw(c,x,t){const m=near(Math.round(clamp(t)*(N-1)));if(!m)return;const w=c.width;x.clearRect(0,0,w,w);x.drawImage(m,0,0,w,w)}
function tickCap(){if(calm){draw(cap,cc,capT);return}cancelAnimationFrame(tickCap.r);const go=()=>{capN+=(capT-capN)*.09;draw(cap,cc,capN);if(Math.abs(capT-capN)>.004)tickCap.r=requestAnimationFrame(go);else{capN=capT;draw(cap,cc,capT)}};go()}

/* 标注:锚点由三维相机投影导出,与画面逐帧对应 */
const ns=$('#notes'),names=[['lid','Top cover'],['gpu','GPU accelerators ×8'],['cpu','CPU heatsinks ×2'],['fan','Cooling fans ×10']];
function notes(f){const A=M.f[f].p;const L=names.map(([k,t])=>({k,t,x:A[k][0]*1000,y:A[k][1]*1000}));
  const W=innerWidth,Q=Math.min(W*.61,stage.clientHeight,1200),gut=Math.max((W-1440)/2,Math.min(64,Math.max(20,W*.044)));if(narrow.matches){ns.innerHTML='';return}const X=(W-Math.min(gut,64)-(W*.685-Q/2))/Q*1000;let y0=-99;ns.innerHTML=L.sort((a,b)=>a.y-b.y).map((n,i)=>{const y=Math.max(n.y-46,y0+44);y0=y;return `<g style="--i:${i}"><path d="M${n.x} ${n.y}L${n.x+Math.abs(n.y-y)} ${y}H${X}"/><circle cx="${n.x}" cy="${n.y}" r="3.4"/><text x="${X}" y="${y-8}" text-anchor="end">${n.t}</text></g>`}).join('')}

/* ---- 主时间线 ---- */
const track=$('#track'),rig=$('#rig'),rin=$('#rigIn'),hero=$('#hero'),cat=$('#cat'),arts=[...document.querySelectorAll('.beats article')],hd=$('#hd'),space=$('.space'),relit=$('#relit');
const masks={};['gpu','mem','ssd'].forEach(k=>{const m=new Image;m.src=`assets/seq/mask-${k}.webp`;masks[k]=m});
let dirty=true,p=0,tp=0,mx=0,my=0,cxm=0,cym=0,live=false;
const vis=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
function paint(){
  const W=innerWidth,Hh=stage.clientHeight,nr=narrow.matches,S=nr?Math.min(W*1.12,Hh*.56):Math.min(W*.61,Hh*1.0,1200);
  rig.style.setProperty('--s',S+'px');
  // 0–.10 首屏停留 → .24 完全拆开 → .24–.72 三段特写 → .88 合拢并落到目录第一项
  const t=p<.5?mix(M.f[H].t,1,seg(p,.06,.24)):mix(1,0,seg(p,.70,.86));
  const F=[['gpu',.25,.39],['mem',.41,.55],['ssd',.57,.70]];
  const hx=nr?W*.53:W*.685,hy=nr?Hh*.285:Hh*.49;let x=hx,y=hy,s=1;
  const z=nr?1.5:1.62,tx=nr?W*.5:W*.69,ty=nr?Hh*.32:Hh*.5;let fx=0,fy=0,w=0;
  // 特写:把部件锚点平移到画面焦点
  const C=F.map(([k])=>M.focus[k]),q1=seg(p,.18,.28),q2=seg(p,.39,.43),q3=seg(p,.55,.59),q4=seg(p,.69,.78);
  fx=mix(mix(C[0][0],C[1][0],q2),C[2][0],q3);fy=mix(mix(C[0][1],C[1][1],q2),C[2][1],q3);w=q1*(1-q4);
  s=mix(1,z,w);x=mix(hx,tx-(fx-.5)*S*s,w);y=mix(hy,ty-(fy-.5)*S*s,w);
  // 落位:与目录第一张产品图重合
  if(p>.68){const r=im[0].getBoundingClientRect(),c=cat.getBoundingClientRect(),q=seg(p,.72,.88),k=Math.min(im[0].offsetWidth/5,im[0].offsetHeight/4),iw=5*k,ih=4*k,bx=im[0].offsetLeft,by=im[0].offsetTop;let o=im[0],ox=0,oy=0;while(o&&o!==cat){ox+=o.offsetLeft;oy+=o.offsetTop;o=o.offsetParent}
    const ix=ox+(im[0].offsetWidth-iw)/2,iy=oy+(im[0].offsetHeight-ih)/2,a=M.land.seq,b=M.land.img,S2=(b[2]-b[0])*iw/(a[2]-a[0]);
    const X2=ix+(b[0]+b[2])/2*iw-((a[0]+a[2])/2-.5)*S2,Y2=iy+(b[1]+b[3])/2*ih-((a[1]+a[3])/2-.5)*S2;s=mix(s,S2/S,q);x=mix(x,X2,q);y=mix(y,Y2,q)}
  rig.style.transform=`translate3d(${x-S*s/2}px,${y-S*s/2}px,0) scale(${s})`;
  const hw=1-seg(p,.04,.12);vis(hero,hw);hero.style.transform=`translateY(${-(1-hw)*40}px)`;ns.style.opacity=1-seg(p,.02,.06);
  const fi=Math.round(t*(N-1)),fo=F.map(([k,a,b])=>[k,seg(p,a,a+.035)*(1-seg(p,b-.025,b))]);
  arts.forEach((e,i)=>vis(e,fo[i][1]));
  // 画面 + 聚焦(未选中的部件压暗)
  const key=fi+fo.map(f=>f[1].toFixed(2)).join();
  if(key!==drawn||dirty){drawn=key;const m=fi===N-1&&HD.naturalWidth&&HD.complete?HD:near(fi),w=cv.width;if(m){cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,w,w);cx.drawImage(m,0,0,w,w);
    const a=fo.find(f=>f[1]>.01);if(a&&fi===N-1&&masks[a[0]].naturalWidth){cx.globalCompositeOperation='source-atop';cx.globalAlpha=a[1]*.66;cx.fillStyle='#060C17';cx.fillRect(0,0,w,w);
      const o=paint.o||(paint.o=document.createElement('canvas'));o.width=o.height=w;const y=o.getContext('2d');y.drawImage(masks[a[0]],0,0,w,w);y.globalCompositeOperation='source-in';y.filter=a[0]==='mem'?'brightness(1.7)':'brightness(1.22)';y.drawImage(m,0,0,w,w);cx.globalCompositeOperation='source-over';cx.globalAlpha=a[1];cx.drawImage(o,0,0)}
    root.classList.add('ready')}}
  const c=seg(p,.82,.885);vis(cat,c);cat.style.pointerEvents=c>.9?'':'none';im[0].style.visibility=c>.98||cur?'':'hidden';
  // 合拢后的服务器浮在浅色目录之上,落位后交给产品图
  const g=seg(p,.90,.94);rig.style.zIndex=c>0?5:1;rig.style.opacity=c>0?(cur?1-seg(p,.8,.86):1-g):1;rig.style.pointerEvents='none';if(c>.9&&!cur)im[0].style.visibility='';if(!cur)im[0].style.opacity=c>0?seg(p,.86,.91):'';else im[0].style.opacity='';
  const idle=p<.03&&!nr;relit.style.opacity=idle&&hover?1:0;const v=hw;rin.style.transform=`rotateX(${-cym*3*v}deg) rotateY(${cxm*4*v}deg)`;ns.style.transform=`translate3d(${cxm*7*v}px,${cym*5*v}px,40px)`;space.style.transform=`translate(${-cxm*14*v}px,${-cym*10*v}px)`;
  if(idle&&hover){relit.style.setProperty('--mx',((mx+1)/2*W-(x-S*s/2))/(S*s)*100+'%');relit.style.setProperty('--my',((my+1)/2*Hh-(y-S*s/2))/(S*s)*100+'%')}
  dirty=false}
let hover=false;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;hover=true;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});document.addEventListener('mouseleave',()=>{hover=false;mx=my=0});
function measure(){tp=clamp(-track.getBoundingClientRect().top/(track.offsetHeight-stage.offsetHeight));hd.classList.toggle('on',scrollY>24)}
let lt=0;function loop(now){const k=1-Math.exp(-Math.min(100,now-lt||16)/105),km=1-Math.exp(-Math.min(100,now-lt||16)/260);lt=now;const dp=tp-p,a=mx-cxm,b=my-cym;const mv=Math.abs(dp)>.0002||Math.abs(a)>.002||Math.abs(b)>.002;if(mv||dirty){p=Math.abs(dp)>.0002?p+dp*k:tp;cxm+=a*km;cym+=b*km;paint()}requestAnimationFrame(loop)}
addEventListener('scroll',measure,{passive:true});
if(calm){measure();open(0);load(H).then(()=>loadAll())}
else{root.classList.add('live');measure();p=tp;notes(H);open(0);load(H).then(()=>{dirty=true;loadAll()});addEventListener('resize',()=>{dirty=true;notes(H);measure()});new ResizeObserver(()=>{dirty=true}).observe(shots);requestAnimationFrame(loop)}
if(location.hash.length>1){const t=document.getElementById(location.hash.slice(1));if(t)requestAnimationFrame(()=>{const r=rows.findIndex(r=>r.contains(t));if(r>=0)open(r);$('#capl').classList.add('snap');scrollTo(0,(r>=0?rows[r]:t).getBoundingClientRect().top+scrollY-(r>=0?hd.offsetHeight:0));$('#capl').offsetHeight;measure();p=tp;dirty=true})}
})();
