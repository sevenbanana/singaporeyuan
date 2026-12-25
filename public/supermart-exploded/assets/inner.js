(()=>{
const $=s=>document.querySelector(s),D=window.SM,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,narrow=matchMedia('(max-width:860px)').matches;

if($('#capl')){
/* ---- 核心业务 ---- */
$('#capl').innerHTML=D.services.map((s,i)=>`<article class="row" id="${s.id}">${s.anchor?`<span id="${s.anchor}"></span>`:''}<button aria-expanded="false" aria-controls="b${i}"><b>${String(i+1).padStart(2,'0')}</b><strong><small>${s.c}</small>${s.n}</strong><i></i></button><div class="row-b" id="b${i}"><div><dl><div><dt>常见问题</dt><dd>${s.a}</dd></div><div><dt>卓迅可以做的</dt><dd>${s.b}</dd></div>${s.x?`<div><dt>适用场景</dt><dd class="scn">${s.x.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</dd></div>`:''}<div><dt>合作流程</dt><dd><ol>${s.s.map(x=>`<li>${x}</li>`).join('')}</ol></dd></div><div><a class="lnk" href="contact.html?w=${s.w}">${s.l} <i>→</i></a></div></dl></div></div></article>`).join('');
const rows=[...document.querySelectorAll('.row')];let capT=0,capN=0;
function open(i){rows.forEach((r,j)=>{r.classList.toggle('on',j===i);r.querySelector('button').setAttribute('aria-expanded',j===i)});capT=D.services[i].f;$('#capt').textContent=['Complete system','Fully exploded','Component audit','Teardown'][i];tickCap()}
$('#capl').addEventListener('click',e=>{const b=e.target.closest('.row>button');b&&open(rows.indexOf(b.parentElement))});

/* 右侧拆解图:只取偶数帧 */
const N=window.SM_SEQ.n,fr=[],cap=$('#cap'),cc=cap.getContext('2d');if(narrow)cap.width=cap.height=900;
const near=i=>{for(let d=0;d<N;d++){if(fr[i-d])return fr[i-d];if(fr[i+d])return fr[i+d]}};
function draw(t){const m=near(Math.round(clamp(t)*(N-1)));if(!m)return;const w=cap.width;cc.clearRect(0,0,w,w);cc.drawImage(m,0,0,w,w)}
let raf;function tickCap(){cancelAnimationFrame(raf);const go=()=>{capN=calm||Math.abs(capT-capN)<.004?capT:capN+(capT-capN)*.09;draw(capN);if(capN!==capT)raf=requestAnimationFrame(go)};go()}
for(let i=0;i<N;i+=2){const m=new Image;m.onload=()=>{fr[i]=m;tickCap()};m.src=`assets/seq/${narrow?'s':'l'}/${String(i).padStart(3,'0')}.webp`}
const h=location.hash.slice(1),k=h?rows.findIndex(r=>r.id===h||r.querySelector('#'+CSS.escape(h))):-1;open(Math.max(k,0));
if(k>0){$('#capl').classList.add('snap');requestAnimationFrame(()=>{scrollTo(0,rows[k].getBoundingClientRect().top+scrollY-$('#hd').offsetHeight);$('#capl').classList.remove('snap')})}
}

if($('#fm')){
/* ---- 需求表单:按需求类型换问题 ---- */
const fm=$('#fm'),wb=$('#ways');let way=0;
wb.innerHTML=D.ways.map((w,i)=>`<button type="button" role="radio" aria-checked="false" data-i="${i}">${w.n}</button>`).join('');
function setWay(i,pre){way=i;[...wb.children].forEach((b,k)=>{b.setAttribute('aria-checked',k===i);b.tabIndex=k===i?0:-1});$('#extra').innerHTML=D.ways[i].f.map((f,k)=>`<label>${f[0]}<input name="x${k}" placeholder="${f[1]}"></label>`).join('');if(pre)fm.x0.value=pre;$('#hint').textContent=D.form.endpoint?'':`会打开您的邮件程序，收件人为 ${D.form[D.ways[i].to]}。清单可作为附件添加。`}
wb.addEventListener('click',e=>{const b=e.target.closest('button');b&&setWay(+b.dataset.i)});
wb.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();setWay((way+d+5)%5);wb.children[way].focus()}});const q=new URLSearchParams(location.search);setWay(clamp(+q.get('w')||0,0,D.ways.length-1));
fm.addEventListener('input',e=>e.target.classList.remove('bad'));
fm.addEventListener('submit',async e=>{e.preventDefault();const bad=[...fm.elements].filter(x=>x.willValidate&&!x.checkValidity()),msg=$('#msg');bad.forEach(x=>{x.classList.add('bad');x.setAttribute('aria-invalid','true')});
  if(bad.length){msg.textContent=bad[0].type==='email'&&bad[0].value?'请检查邮箱格式。':'请填写标出的必填项。';bad[0].focus();return}
  const w=D.ways[way],v=n=>fm[n].value.trim(),rows=[['需求类型',w.n],...w.f.map((f,k)=>[f[0],v('x'+k)]),['姓名',v('name')],['公司名称',v('company')],['联系邮箱',v('email')],['联系电话',v('phone')],['联系主体',v('entity')],['需求描述',v('message')]].filter(r=>r[1]);
  if(!D.form.endpoint){location.href=`mailto:${D.form[w.to]}?subject=${encodeURIComponent(`[官网需求] ${w.n} · ${v('company')}`)}&body=${encodeURIComponent(rows.map(r=>r.join('：')).join('\r\n'))}`;msg.textContent=`邮件已生成，请在邮件程序中点发送。没有弹出邮件程序时，请直接写信到 ${D.form[w.to]}。`;return}
  const b=$('#send');b.disabled=true;msg.textContent='正在提交…';try{const r=await fetch(D.form.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.fromEntries(rows))});if(!r.ok)throw r;msg.textContent='已收到您的需求。';fm.reset()}catch{msg.textContent=`没有提交成功，内容仍保留在表单里。您可以重试，或写信到 ${D.form[w.to]}。`}b.disabled=false});
}
})();
