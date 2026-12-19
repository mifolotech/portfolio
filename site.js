/* Shared script for every page: theme, navigation, resume download, reveal, contact form. */
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROOT=new URL('.',document.currentScript.src).href;
const root=document.documentElement;
const isDark=()=>root.dataset.theme==='dark';

/* Old links such as /#about still work: they open the matching page */
(()=>{const to={'#about':'/about','#projects':'/projects','#impact':'/leadership','#contact':'/lets-talk'}[location.hash];
if(to&&$('#home')&&location.protocol!=='file:')location.replace(to)})();

/* Opened from the disk (file://): turn "/about" into "about/index.html" */
if(location.protocol==='file:')$$('a[href^="/"]').forEach(a=>{const p=a.getAttribute('href').slice(1);a.href=ROOT+(p?p+'/':'')+'index.html'});

/* LIGHT / DARK: the choice is remembered (it is applied early, in the <head> of each page) */
const themeBtn=$('#theme');
const paintTheme=()=>{const d=isDark();themeBtn.innerHTML=`<i class="fa-solid ${d?'fa-sun':'fa-moon'}"></i>`;
const label=d?'Switch to light mode':'Switch to dark mode';themeBtn.setAttribute('aria-label',label);themeBtn.title=label;
$('meta[name="theme-color"]').content=d?'#101012':'#f4f2ec'};
themeBtn.onclick=()=>{const t=isDark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}paintTheme()};
paintTheme();

/* MENU (small screens): a card that drops under the bar */
const nav=$('#nav'),burger=$('#burger'),menu=$('#menu');
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu');$('i',burger).className='fa-solid '+(o?'fa-xmark':'fa-bars')};
burger.onclick=()=>setMenu(!menu.classList.contains('open'));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('click',e=>{if(menu.classList.contains('open')&&!menu.contains(e.target)&&!burger.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});

/* NAV BAR: slides away when scrolling down, comes back when scrolling up */
let lastY=scrollY;
addEventListener('scroll',()=>{const y=Math.max(0,scrollY);
$('#progress').style.width=y/Math.max(1,root.scrollHeight-innerHeight)*100+'%';
nav.classList.toggle('solid',y>40);
if(Math.abs(y-lastY)<6&&y>90)return;
nav.classList.toggle('hide',y>lastY&&y>90&&!menu.classList.contains('open'));lastY=y},{passive:true});
nav.addEventListener('focusin',()=>nav.classList.remove('hide'));

/* "All projects" on a case study: go back to the card we came from */
$$('a[data-card]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('card',a.dataset.card)}catch(e){}}));
if($('.work-grid'))try{const id=sessionStorage.getItem('card');sessionStorage.removeItem('card');const el=id&&document.getElementById(id);
if(el)addEventListener('load',()=>{el.scrollIntoView({behavior:'instant',block:'center'})})}catch(e){}

/* RESUME: a click saves the PDF straight into the visitor's Downloads folder,
   online (fetch) and also when the site is opened as a local file (embedded copy) */
const saveBlob=(blob,name)=>{const url=URL.createObjectURL(blob),t=document.createElement('a');t.href=url;t.download=name;document.body.appendChild(t);t.click();t.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)};
const localResume=()=>new Promise((ok,ko)=>{if(window.RESUME_PDF_B64)return ok();const sc=document.createElement('script');sc.src=ROOT+'images/resume-data.js';sc.onload=ok;sc.onerror=ko;document.head.appendChild(sc)});
$$('a[download]').forEach(a=>a.addEventListener('click',async e=>{
e.preventDefault();const name=a.getAttribute('download')||'Mifolo_Yeo_Resume.pdf';
try{
if(location.protocol==='file:'){await localResume();const bin=atob(window.RESUME_PDF_B64),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);saveBlob(new Blob([buf],{type:'application/pdf'}),name)}
else{const r=await fetch(a.href);if(!r.ok)throw new Error(r.status);saveBlob(await r.blob(),name)}
}catch(err){window.open(a.href,'_blank')}}));

/* REVEAL + KEY FIGURES */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
$$('[data-count]',e.target).forEach(n=>{const to=+n.dataset.count,dec=+n.dataset.dec||0,pad=+n.dataset.pad||0,t0=performance.now();(function u(t){const p=rm?1:Math.max(0,Math.min(1,(t-t0)/1600));n.textContent=(to*(1-Math.pow(1-p,3))).toFixed(dec).padStart(pad,'0');if(p<1)requestAnimationFrame(u)})(t0)});io.unobserve(e.target)}),{threshold:.08});
$$('.rv').forEach(e=>io.observe(e));

/* ABOUT: tabs, and the number of months of the current position */
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(t=>{t.classList.toggle('on',t===b);t.setAttribute('aria-selected',t===b)});$$('.panel').forEach(p=>p.classList.toggle('on',p.id===b.dataset.t))});
$$('[data-since]').forEach(n=>{const [y,m]=n.dataset.since.split('-').map(Number),d=new Date(),k=(d.getFullYear()-y)*12+d.getMonth()+2-m;if(k<1)return;
const yr=Math.floor(k/12),mo=k%12;n.textContent=[yr&&yr+(yr>1?' yrs':' yr'),mo&&mo+(mo>1?' mos':' mo')].filter(Boolean).join(' ')});

/* HOME: headline, typing, ticker, network */
if($('#home')){
setTimeout(()=>{void document.body.offsetWidth;document.body.classList.add('ready')},60);
$$('.hero h1 .line').forEach((l,k)=>{let i=0;const walk=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();[...c.textContent].forEach(ch=>{const e=document.createElement('span');e.className='ch';e.setAttribute('aria-hidden','true');e.textContent=ch===' '?'\u00a0':ch;e.style.setProperty('--i',i++ +k*7);f.appendChild(e)});n.replaceChild(f,c)}else walk(c)});walk(l)});
(()=>{const R=['machine learning','deep learning','computer vision','trustworthy AI','AI agents','privacy-preserving AI','edge AI'],el=$('#typed');let r=0,c=0,d=false;
(function tick(){const w=R[r];el.textContent=w.slice(0,c);if(!d&&c===w.length){d=true;return setTimeout(tick,1600)}if(d&&c===0){d=false;r=(r+1)%R.length}c+=d?-1:1;setTimeout(tick,d?30:65)})()})();
const tr=$('.ticker .track');tr.innerHTML+=tr.innerHTML;
/* quiet landmarks that drift and make room for the mouse */
(()=>{const cv=$('#net'),g=cv.getContext('2d');let w,h,T=0,m={x:-999,y:-999};
const size=()=>{w=cv.width=cv.offsetWidth;h=cv.height=cv.offsetHeight};size();addEventListener('resize',size);
const hero=$('#home');hero.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});hero.addEventListener('mouseleave',()=>m.x=-999);
const N=innerWidth<700?26:56,P=[];
for(let i=0;i<N;i++){const e=i%4;P.push({hx:Math.random()*w,hy:Math.random()*h,x:e<2?(e?-60:w+60):Math.random()*w,y:e>1?(e>2?-60:h+60):Math.random()*h,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,r:Math.random()*1.4+.9,d:Math.random()*70})}
function draw(){g.clearRect(0,0,w,h);const f=document.body.classList.contains('ready')?++T:0,dk=isDark(),ln=dk?'241,239,232':'20,20,22',dot=dk?'rgba(255,107,130,.6)':'rgba(188,0,45,.55)';
P.forEach(p=>{p.hx+=p.vx;p.hy+=p.vy;if(p.hx<0||p.hx>w)p.vx*=-1;if(p.hy<0||p.hy>h)p.vy*=-1;
if(rm){p.x=p.hx;p.y=p.hy;return}
if(f>p.d){let tx=p.hx,ty=p.hy;const dx=tx-m.x,dy=ty-m.y,ds=Math.hypot(dx,dy)||1;if(ds<150){tx+=dx/ds*(150-ds)*.5;ty+=dy/ds*(150-ds)*.5}p.x+=(tx-p.x)*.045;p.y+=(ty-p.y)*.045}});
for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=P[i],b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){g.strokeStyle=`rgba(${ln},${(1-d/130)*.13})`;g.lineWidth=1;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
P.forEach(p=>{g.fillStyle=dot;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()});
if(rm)return;
if(scrollY<innerHeight*1.2)requestAnimationFrame(draw);else setTimeout(()=>requestAnimationFrame(draw),250)}
draw();if(rm)themeBtn.addEventListener('click',draw)})();
}

/* CONTACT FORM: sends the message directly (no email app opens) via Web3Forms */
const WEB3FORMS_KEY='0c52c6f8-96b8-4ff5-8b54-77c380fa0985'; /* free key from https://web3forms.com */
if($('#form'))$('#form').addEventListener('submit',async e=>{e.preventDefault();
const f=e.target,btn=$('button[type=submit]',f),msg=$('#formMsg'),d=Object.fromEntries(new FormData(f));
btn.disabled=true;msg.className='';msg.textContent='Sending…';
const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),10000);
try{
const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','Accept':'application/json'},
body:JSON.stringify({access_key:WEB3FORMS_KEY,subject:'Portfolio message from '+d.name,from_name:'Portfolio',name:d.name,email:d.email,message:d.message,botcheck:d.botcheck||''})});
const j=await r.json();
if(j.success){f.reset();msg.className='ok';msg.textContent="Message sent to Mifolo. You'll receive the reply at the email address you entered."}
else throw new Error(j.message||'send failed');
}catch(err){console.error('Contact form:',err);msg.className='err';msg.textContent='Something went wrong. Please try again in a moment, or write to mifolo.tech@gmail.com.'}
clearTimeout(to);btn.disabled=false});
