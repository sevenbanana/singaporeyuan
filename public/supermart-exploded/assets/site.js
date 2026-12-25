(()=>{
const $=s=>document.querySelector(s),D=window.SM,F=window.SM_FILM,root=document.documentElement;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(x,a,b)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,narrow=matchMedia('(max-width:860px)'),tall=matchMedia('(max-aspect-ratio:4/5)').matches;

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
  $('#catv').setAttribute('aria-labelledby','t-'+p.k);
  if(focus)tb[i].focus({preventScroll:true});
  if(narrow.matches)tabs.scrollTo({left:tb[i].offsetLeft-innerWidth/2+tb[i].offsetWidth/2,behavior:calm?'auto':'smooth'});
}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');b&&pick(+b.dataset.i)});
let hov;tabs.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('button');clearTimeout(hov);if(b)hov=setTimeout(()=>pick(+b.dataset.i),110)});
tabs.addEventListener('pointerleave',()=>clearTimeout(hov));
tabs.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick((cur+d+9)%9,true)}});
pick(0);

/* ---- 片源:压缩数据全部常驻,解码后的画面只留当前位置附近,滚动时不解码、不占满显存 ---- */
if(tall&&F.up)F.u=F.up;
const N=F.u.length,IX=F.u.map((_,i)=>i),dir=`assets/film/${tall&&F.p?'p':'l'}/`,blob=Array(N),bmp=new Map,busy=new Set,KEY=12;
const url=i=>dir+String(i).padStart(3,'0')+'.webp?v='+F.v;
const decode=b=>window.createImageBitmap?createImageBitmap(b):new Promise((r,x)=>{const m=new Image;m.onload=()=>r(m);m.onerror=x;m.src=URL.createObjectURL(b)});
let pos=0,vel=0,dirty=true;
const want=i=>i%KEY===0||i===N-1||(i>=pos-(vel<0?16:7)&&i<=pos+(vel<0?7:16));
function fill(){
  for(const[i,m]of bmp)if(!want(i)){m.close&&m.close();bmp.delete(i)}
  const c=Math.round(pos);for(let d=0;d<=16&&busy.size<4;d++)for(const i of vel<0?[c-d,c+d]:[c+d,c-d])get(i);
  for(let i=0;i<N&&busy.size<2;i+=KEY)get(i);
}
function get(i){if(i<0||i>=N||!blob[i]||bmp.has(i)||busy.has(i)||busy.size>=4||!want(i))return;busy.add(i);decode(blob[i]).then(m=>{bmp.set(i,m);if(Math.abs(i-pos)<KEY)dirty=true},()=>{}).finally(()=>{busy.delete(i);fill()})}
async function load(){
  const g=(a,b)=>{while(b)[a,b]=[b,a%b];return a},q=[...Array(N).keys()].sort((a,b)=>g(b,16)*(b?1:99)-g(a,16)*(a?1:99)||a-b);
  await Promise.all(Array.from({length:6},async()=>{while(q.length){const i=q.shift();for(let k=0;k<3&&!blob[i];k++)try{const r=await fetch(url(i));if(r.ok)blob[i]=await r.blob()}catch{}fill()}}));
}

/* ---- 画面:相邻两帧按小数位置融合,慢速滚动也连续 ---- */
const cv=$('#cv'),cx=cv.getContext('2d',{alpha:false});let shown=-1,rest=0;                                      // rest:停下来时收敛到最近的一帧,不留重影
function draw(){
  const i=Math.floor(pos),t=pos-i,a=bmp.get(i),b=bmp.get(i+1);let m=a,k=0;
  if(a&&b){k=seg(t,.2,.8);k=mix(k,k<.5?0:1,rest)}else if(!a){let d=1;for(;d<N&&!m;d++)m=bmp.get(i-d)||bmp.get(i+d)}
  if(!m)return;const id=(a?i:-9)+k;if(id===shown&&!dirty)return;shown=id;
  if(cv.width!==m.width){cv.width=m.width;cv.height=m.height}
  cx.globalAlpha=1;cx.drawImage(m,0,0);if(k>.02){cx.globalAlpha=k;cx.drawImage(b,0,0)}
  root.classList.add('ready');
}

if(tall&&!F.p)cv.style.objectPosition='64% 50%';

/* ---- 时间线 ---- */
const film=$('#film'),stage=$('#stage'),hero=$('#hero'),beats=[...$('#beats').children],names=[...$('#names').children],scale=$('#scale'),sl=[...scale.querySelectorAll('a')],fov=$('#fov'),shade=$('#shade'),dawn=$('#dawn'),glow=$('#glow'),fins=$('#fins');
const P=[0,.06,.44,.56,.88,.945,1],U=[0,.03,.45,.60,.90,1,1];                      // 滚动 → 镜头进度:机房段给更多行程
const map=(x,A,B)=>{let i=1;while(i<A.length-1&&x>A[i])i++;return mix(B[i-1],B[i],clamp((x-A[i-1])/(A[i]-A[i-1])))};
const B=[[.09,.20],[.27,.43],[.47,.56]],Q=[.59,.885],ST=[0,.14,.41,.545,.70];
const vis=(e,o,y=0,s=1)=>{const v=o>.004;if(e._v!==v){e.style.visibility=v?'visible':'hidden';e._v=v}if(v){e.style.opacity=o.toFixed(3);e.style.transform=`translate3d(0,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`}};
let p=0,tp=0,intro=0,H=1,top=0,len=1,fs=0,live=!calm,on=-1;
function size(){H=innerHeight;top=film.offsetTop;len=film.offsetHeight-stage.offsetHeight;fs=fins.parentElement.offsetTop;ringSize();read();dirty=true}
function read(){root.classList.toggle('past',scrollY>top+len-H*.62);tp=clamp((scrollY-top)/len);wake()}
function paint(){
  const u=map(p,P,U),q=(p<.03?intro*.05*(1-p/.03):0);pos=map(clamp(u+q),F.u,IX);fill();draw();
  const h=1-seg(p,.035,.085);vis(hero,h,-(1-h)*60);
  beats.forEach((e,i)=>{const[a,b]=B[i],x=(p-a)/(b-a);vis(e,seg(x,0,.2)*(1-seg(x,.8,1)),mix(46,-46,clamp(x)))});
  shade.style.opacity=(p<.57?1:1-seg(p,.57,.62)).toFixed(3);dawn.style.opacity=seg(p,.922,.945).toFixed(3);
  vis(scale,1-seg(p,.88,.91));const f=map(u,F.x,F.w)*100;fov.textContent=f<1000?`${f<200?Math.round(f):Math.round(f/10)*10} mm`:`${(f/1000).toFixed(1)} m`;
  root.classList.toggle('lit',!!lit&&p<.08);
  let k=0;ST.forEach((s,i)=>{if(p>=s-.03)k=i});if(k!==on){on=k;sl.forEach((a,i)=>i===k?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'))}
  scale.style.setProperty('--p',map(p,ST.concat(1),[0,.25,.5,.75,1,1]).toFixed(4));
  dirty=false;
}
/* ---- 方案圆环:216 根刻度在四种结构之间重组;滚动决定形态,时间让它一直转 ---- */
const sol=$('#sol'),rg=$('#ring'),rx=rg.getContext('2d'),M=216,TAU=Math.PI*2;let RW=0,RH=0,RC=[0,0],RR=0,NX=0;
const SHAPE=[
  (i,t)=>{const o=i<144,n=o?i/144:(i-144)/72,a=n*TAU+(o?t*.05:-t*.09),w=Math.pow(.5+.5*Math.cos(a*2-t*1.1),3);return o?[.955-w*.04,a,a,.05+w*.10,.35+w*.65]:[.60+w*.03,a,a,.035+w*.05,.25+w*.5]},   // 算力:负载沿刻度环流动
  (i,t)=>{const k=i%6,n=(i/6|0)/36,a=n*TAU+t*(k%2?-.10:.08)*(1.3-k*.12),r=.38+k*.116,g=Math.sin(n*TAU*(2+k%3)+k*1.7)>-.35;return[r,a,a+Math.PI/2,r*TAU/36*(g?.86:.12),g?.35+.55*(k%3===0):.3]},      // 数据中心:分层同心存储
  (i,t)=>{const c=i/18|0,s=(i%18+.5)/18,r0=t*.035,a=c/12*TAU+r0,b=(c+5)/12*TAU+r0,x=mix(Math.cos(a),Math.cos(b),s)*.98,y=mix(Math.sin(a),Math.sin(b),s)*.98,f=((s-t*.16+c*.31)%1+1)%1;return[Math.hypot(x,y),Math.atan2(y,x),Math.atan2(Math.sin(b)-Math.sin(a),Math.cos(b)-Math.cos(a)),.07,.28+.72*Math.pow(f,8)]},  // 信息化:节点互联
  (i,t)=>{let x,y,d,l=.045,o=.6;if(i<36){const a=i/36*TAU-t*.12;x=Math.cos(a)*.24;y=Math.sin(a)*.24;d=a+Math.PI/2;o=.9}else{const j=(i-36)%9,k=(i-36)/9|0,c=j/9*TAU+t*.03,q=.80+(j%3)*.07-.07;if(k<14){const a=k/14*TAU+t*.3,z=.085+(j%3)*.03;x=Math.cos(c)*q+Math.cos(a)*z;y=Math.sin(c)*q+Math.sin(a)*z;d=a+Math.PI/2;l=z*.3}else{const s=mix(.30,q-.17,(k-14)/5);x=Math.cos(c)*s;y=Math.sin(c)*s;d=c;l=.03;o=.25+.7*Math.pow((((k-14)/6-t*.35+j*.2)%1+1)%1,4)}}return[Math.hypot(x,y),Math.atan2(y,x),d,l,o]}   // 边缘:中心连着多个小节点
];
const near=(a,b,P)=>a+((((b-a)%P)+P*1.5)%P-P/2);
function ringSize(){const r=Math.min(devicePixelRatio||1,2);RW=stage.clientWidth;RH=stage.clientHeight;rg.width=RW*r;rg.height=RH*r;rx.setTransform(r,0,0,r,0,0);
  if(narrow.matches){const g=names[0].parentElement.offsetLeft;RR=Math.min(RW*.27,RH*.15);RC=[g+RR*1.14,RH*.47]}else{const g=document.querySelector('.brand').getBoundingClientRect().left;RR=Math.min(RH*.172,RW*.125);RC=[g+RR*1.14+1,RH*.5]}NX=RC[0]+RR*1.14+Math.max(44,RR*.42);sol.style.setProperty('--nx',NX+'px')}
const inRing=()=>p>Q[0]-.04&&p<Q[1]+.02;
function ring(now){
  const e=seg(p,Q[0]-.035,Q[0]+.012),z=seg(p,Q[1]-.02,Q[1]+.015),o=e*(1-z);vis(sol,inRing()?o:0);if(!inRing()||o<.004)return;
  const x=clamp((p-Q[0])/(Q[1]-Q[0]))*4,k=Math.min(3,x|0),m=k<3?seg(x-k,.62,1):0,t=now/1000,A=SHAPE[k],Z=SHAPE[Math.min(3,k+1)],cur=m>.5?k+1:k,R=RR*(1.5-.5*e+z*1.6),[cX,cY]=RC;
  names.forEach((n,i)=>n.classList.toggle('on',i===cur));
  rx.clearRect(0,0,RW,RH);rx.lineCap='round';
  rx.strokeStyle='rgba(190,220,240,.20)';rx.lineWidth=1;rx.beginPath();rx.arc(cX,cY,R*1.14,0,TAU);rx.stroke();
  rx.strokeStyle='#9fd8f5';rx.lineWidth=1.3;rx.beginPath();rx.arc(cX,cY,R*1.14,-TAU/4,-TAU/4+TAU*clamp(x/4,.004,1));rx.stroke();
  rx.lineWidth=RR>170?1.5:1.25;rx.strokeStyle='#cfeaf8';
  for(let i=0;i<M;i++){let[r,a,d,l,b]=A(i,t);
    if(m>0){const q=Z(i,t),s=clamp(m*1.22-i/M*.22),g=s*s*(3-2*s);a=near(q[1],a,TAU);d=near(q[2],d,Math.PI);r=mix(r,q[0],g)+Math.sin(g*Math.PI)*.05*((i%4)/3-.5);a=mix(a,q[1],g);d=mix(d,q[2],g);l=mix(l,q[3],g);b=mix(b,q[4],g)}
    const X=cX+Math.cos(a)*r*R,Y=cY+Math.sin(a)*r*R,u=Math.cos(d)*l*R/2,v=Math.sin(d)*l*R/2;rx.globalAlpha=b;rx.beginPath();rx.moveTo(X-u,Y-v);rx.lineTo(X+u,Y+v);rx.stroke()}
  rx.globalAlpha=1;
  if(!narrow.matches){const y=cY+(cur-1.5)*46,h=NX-14;ly=ly==null?y:ly+(y-ly)*.14;const q=ly-cY,x0=cX+Math.sqrt(Math.max(0,(R*1.14)**2-q*q));rx.strokeStyle='rgba(159,216,245,.7)';rx.lineWidth=1;rx.beginPath();rx.moveTo(x0,ly);rx.lineTo(h,ly);rx.stroke();rx.fillStyle='#cfeaf8';rx.beginPath();rx.arc(x0,ly,2.4,0,TAU);rx.fill()}
}
let ly=null;

let raf=0,last=0;const wake=()=>{if(live&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
let t0=0,mx=0,my=0,gx=0,gy=0,lit=0;
function loop(now){
  const dt=Math.min(64,now-last);last=now;raf=0;const d=tp-p,o=p;p=Math.abs(d)<.00004?tp:p+d*(1-Math.exp(-dt/110));vel=p-o||vel;
  if(intro>0&&t0){const x=clamp((now-t0)/2600);intro=1-(1-Math.pow(1-x,4))}
  if(p<.08&&lit){gx+=(mx-gx)*.09;gy+=(my-gy)*.09;glow.style.transform=`translate3d(${gx}px,${gy}px,0)`}
  const r0=rest;rest=clamp(rest+(Math.abs(p-o)*len<1.2&&!(intro>0)?dt/260:-dt/90));
  if(p!==o||dirty||intro>0||rest!==r0)paint();ring(now);root.classList.toggle('still',p<.0015&&!(intro>0)&&rest===1);
  const y=scrollY+H-fs;if(y>0&&y<H*2.2)fins.style.transform=`translate3d(0,${Math.min(0,(y-H)*.45)}px,0)`;
  if(p!==tp||dirty||rest<1||inRing()||(intro>0&&t0)||(p<.08&&lit&&Math.abs(mx-gx)+Math.abs(my-gy)>.5))raf=requestAnimationFrame(loop);else if(busy.size)setTimeout(wake,60);
}
if(live){
  root.classList.add('live');size();p=tp;
  if(p<.01){intro=1;const go=()=>{if(!t0&&bmp.has(0)&&[2,4,6,8].every(i=>bmp.has(i))){t0=performance.now();wake()}else if(!t0)setTimeout(go,50)};go();setTimeout(()=>{if(!t0){t0=performance.now();wake()}},2500)}
  load();addEventListener('scroll',()=>{read();wake()},{passive:true});addEventListener('resize',size);addEventListener('load',size);
  stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;if(!lit){lit=1;gx=mx;gy=my}wake()},{passive:true});
}

/* ---- 站内跳转 ---- */
const at=id=>{const s=/^s(\d)$/.exec(id);if(s||id==='solutions')return calm?(id==='solutions'?$('#sol').getBoundingClientRect().top+scrollY-90:0):top+len*(s?ST[+s[1]]:Q[0]+.035);const t=document.getElementById(id);return t&&(id==='top'?0:t.getBoundingClientRect().top+scrollY)};
/* 长距离跳转自己控制时长,避免一闪而过 */
let jr=0;const stop=()=>{cancelAnimationFrame(jr)};['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,stop,{passive:true}));
function go(y){if(calm)return scrollTo(0,y);stop();const a=scrollY,d=y-a,T=clamp(Math.abs(d)/H*620,500,2600),s=performance.now();const f=n=>{const x=clamp((n-s)/T);scrollTo(0,a+d*(x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2));if(x<1)jr=requestAnimationFrame(f)};jr=requestAnimationFrame(f)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1),y=at(id);if(y==null)return;e.preventDefault();if(!/^s\d$/.test(id))history.replaceState(null,'','#'+id);go(y)});
if(location.hash.length>1)requestAnimationFrame(()=>{const y=at(location.hash.slice(1));if(y!=null){intro=0;scrollTo(0,y);if(live){read();p=tp;dirty=true;wake()}}});
})();
