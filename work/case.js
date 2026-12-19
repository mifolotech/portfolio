/* Shared script for the case study pages (work/*.html) */
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* NAV, PROGRESS, MENU */
const burger=$('#burger'),menu=$('#menu');
burger.onclick=()=>{const o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
$$('#menu a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');burger.setAttribute('aria-expanded',false)}));
addEventListener('scroll',()=>{$('#progress').style.width=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100+'%'},{passive:true});

/* RESUME: a click saves the PDF straight into the visitor's Downloads folder,
   online (fetch) and also when the site is opened as a local file (embedded copy) */
const saveBlob=(blob,name)=>{const url=URL.createObjectURL(blob),t=document.createElement('a');t.href=url;t.download=name;document.body.appendChild(t);t.click();t.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)};
const localResume=()=>new Promise((ok,ko)=>{if(window.RESUME_PDF_B64)return ok();const sc=document.createElement('script');sc.src='../images/resume-data.js';sc.onload=ok;sc.onerror=ko;document.head.appendChild(sc)});
$$('a[download]').forEach(a=>a.addEventListener('click',async e=>{
e.preventDefault();const name=a.getAttribute('download')||'Mifolo_Yeo_Resume.pdf';
try{
if(location.protocol==='file:'){await localResume();const bin=atob(window.RESUME_PDF_B64),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);saveBlob(new Blob([buf],{type:'application/pdf'}),name)}
else{const r=await fetch(a.href);if(!r.ok)throw new Error(r.status);saveBlob(await r.blob(),name)}
}catch(err){window.open(a.href,'_blank')}}));

/* REVEAL */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target)}),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));

/* FALL DETECTION DEMO (fall-detection page only) */
(()=>{const c=$('#fall');if(!c)return;const x=c.getContext('2d'),W=c.width,H=c.height,rng=$('#ang'),aO=$('#aOut'),fO=$('#fOut'),sO=$('#sOut');
const S={head:[0,-172],neck:[0,-150],lS:[-24,-146],rS:[24,-146],lE:[-34,-110],rE:[34,-110],lW:[-36,-74],rW:[36,-74],lH:[-15,-86],rH:[15,-86],lK:[-16,-44],rK:[16,-44],lA:[-16,0],rA:[16,0]};
const E=[['neck','lS'],['neck','rS'],['lS','lE'],['lE','lW'],['rS','rE'],['rE','rW'],['lS','lH'],['rS','rH'],['lH','rH'],['lH','lK'],['lK','lA'],['rH','rK'],['rK','rA']];
const sc=1.45,px=170,py=H-52;let conf=0,acc=0,last=performance.now(),th=0,busy=false;
function pose(a){const r=a*Math.PI/180,co=Math.cos(r),si=Math.sin(r),o={};for(const k in S){const[u,v]=S[k];o[k]=[px+(u*co-v*si)*sc,py+(u*si+v*co)*sc]}return o}
function torso(o){const sx=(o.lS[0]+o.rS[0])/2,sy=(o.lS[1]+o.rS[1])/2,hx=(o.lH[0]+o.rH[0])/2,hy=(o.lH[1]+o.rH[1])/2;return{sx,sy,hx,hy,ang:Math.min(90,Math.atan2(Math.abs(sx-hx),hy-sy)*180/Math.PI)}}
function draw(){const o=pose(th),t=torso(o),fall=conf>=15;
x.clearRect(0,0,W,H);x.strokeStyle='#1c1c1f';x.lineWidth=1;for(let i=0;i<W;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}for(let j=0;j<H;j+=40){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
x.strokeStyle='#333';x.beginPath();x.moveTo(0,py);x.lineTo(W,py);x.stroke();
x.setLineDash([6,6]);x.strokeStyle='#555';x.beginPath();x.moveTo(t.hx,t.hy);x.lineTo(t.hx,t.hy-130);x.stroke();x.setLineDash([]);
x.lineCap='round';x.strokeStyle=fall?'#ff4d63':'#e3173f';x.lineWidth=3;E.forEach(([a,b])=>{x.beginPath();x.moveTo(...o[a]);x.lineTo(...o[b]);x.stroke()});
x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.moveTo(t.sx,t.sy);x.lineTo(t.hx,t.hy);x.stroke();
x.fillStyle='#fff';for(const k in o){x.beginPath();x.arc(...o[k],k==='head'?11:4.5,0,7);k==='head'?(x.strokeStyle='#fff',x.lineWidth=2,x.stroke()):x.fill()}
if(fall){x.fillStyle='rgba(227,23,63,.16)';x.fillRect(0,0,W,H);x.fillStyle='#ff4d63';x.font='700 32px "Inter Tight", sans-serif';x.textAlign='right';x.fillText('FALL DETECTED',W-28,56)}
return t.ang}
function step(a){if(a>=60)conf=Math.min(conf+1,15);else conf=0}
function loop(now){acc+=now-last;last=now;let a=0;while(acc>=33){acc-=33;a=torso(pose(th)).ang;step(a)}
const ang=draw();aO.textContent=Math.round(ang)+'°';fO.textContent=conf+' / 15';sO.textContent=conf>=15?'Fall detected':ang>=60?'Confirming…':'Monitoring';sO.className=conf>=15?'bad':'';requestAnimationFrame(loop)}
rng.oninput=()=>{th=+rng.value};
$('#sim').onclick=()=>{if(busy)return;busy=true;const t0=performance.now(),from=th;(function a(t){const p=Math.min(1,(t-t0)/(rm?1:900)),e=p*p;th=from+(90-from)*e;rng.value=th;if(p<1)requestAnimationFrame(a);else busy=false})(t0)};
$('#rst').onclick=()=>{busy=false;th=0;rng.value=0;conf=0};
requestAnimationFrame(loop)})();

/* FALL DEMO OVERLAY: detection box, sweep line and live angle trace */
(()=>{const base=$('#fall'),rng=$('#ang'),sO=$('#sOut');if(!base)return;
const demo=base.parentElement;demo.style.position='relative';
const ov=document.createElement('canvas');ov.id='fallfx';ov.width=640;ov.height=360;ov.setAttribute('aria-hidden','true');demo.appendChild(ov);
const g=ov.getContext('2d'),S=[[0,-172],[-24,-146],[24,-146],[-34,-110],[34,-110],[-36,-74],[36,-74],[-15,-86],[15,-86],[-16,-44],[16,-44],[-16,0],[16,0]],sc=1.45,px=170,py=308,H=[];
let vis=false,sy=0;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(demo);
(function loop(){requestAnimationFrame(loop);if(!vis)return;
ov.style.left=base.offsetLeft+'px';ov.style.top=base.offsetTop+'px';ov.style.width=base.offsetWidth+'px';ov.style.height=base.offsetHeight+'px';
const th=+rng.value,r=th*Math.PI/180,co=Math.cos(r),si=Math.sin(r),alert=sO.className==='bad',col=alert?'#ff4d63':'#e3173f';
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;S.forEach(([u,v])=>{const X=px+(u*co-v*si)*sc,Y=py+(u*si+v*co)*sc;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)});
x0=Math.max(4,x0-22);y0=Math.max(30,y0-24);x1=Math.min(636,x1+22);y1=Math.min(356,y1+14);
g.clearRect(0,0,640,360);
if(!rm){sy=(sy+1.4)%360;const gr=g.createLinearGradient(0,sy-24,0,sy);gr.addColorStop(0,'rgba(227,23,63,0)');gr.addColorStop(1,'rgba(227,23,63,.18)');g.fillStyle=gr;g.fillRect(0,sy-24,640,24)}
g.strokeStyle=col;g.lineWidth=1;g.globalAlpha=.35;g.strokeRect(x0,y0,x1-x0,y1-y0);g.globalAlpha=1;g.lineWidth=3;const L=20;
[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(([x,y,a,b])=>{g.beginPath();g.moveTo(x,y+b*L);g.lineTo(x,y);g.lineTo(x+a*L,y);g.stroke()});
g.font='600 12px "JetBrains Mono",monospace';const lw=g.measureText('person').width+18;g.fillStyle=col;g.fillRect(x0,y0-24,lw,22);g.fillStyle='#fff';g.fillText('person',x0+9,y0-8);
H.push(th);if(H.length>180)H.shift();const bx=444,by=236,bw=180,bh=58;
g.fillStyle='rgba(0,0,0,.62)';g.fillRect(bx,by,bw,bh);g.strokeStyle='#2a2a2e';g.lineWidth=1;g.strokeRect(bx,by,bw,bh);
const yy=v=>by+bh-6-(v/90)*(bh-12);g.setLineDash([4,4]);g.strokeStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(bx+4,yy(60));g.lineTo(bx+bw-4,yy(60));g.stroke();g.setLineDash([]);
g.strokeStyle=col;g.lineWidth=2;g.beginPath();H.forEach((v,i)=>{const X=bx+4+i*((bw-8)/180);i?g.lineTo(X,yy(v)):g.moveTo(X,yy(v))});g.stroke()})()})();
