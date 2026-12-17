// Pustaka gambar 16:9: karakter, halaman, hujan, cahaya, latar, dan pergantian bab.
const NC=require('@napi-rs/canvas'),{GlobalFonts}=NC;
// Mode CATAT: kanvas tiruan tanpa gambar, hanya mencatat gerak halaman dan burung untuk suara.js
const CT={on:!!process.env.CATAT,pages:new Map(),birds:0};
function tiruan(w,h){let m=[1,0,0,1,0,0],st=[];const mul=(a,b,c,d,e,f)=>{const [A,B,C,D,E,F]=m;m=[A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F]};
  const q={save(){st.push([m,X.globalAlpha])},restore(){if(st.length){const z=st.pop();m=z[0];X.globalAlpha=z[1]}},setTransform(...a){m=a.length===6?a:[1,0,0,1,0,0]},translate(x,y){mul(1,0,0,1,x,y)},scale(x,y){mul(x,0,0,y,0,0)},rotate(a){mul(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0)},transform(...a){mul(...a)},measureText:()=>({width:40}),mat:()=>m,globalAlpha:1};
  const no=()=>({addColorStop(){}}),X=new Proxy(q,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});return{width:w,height:h,getContext:()=>X}}
const createCanvas=CT.on?tiruan:NC.createCanvas;
function catat(g,id,x,y,h,fl,a){if(!CT.on||!id)return;const m=g.mat(),X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5],s=Math.hypot(m[0],m[1]);CT.pages.set(id,{x:X,y:Y,h:h*s,fl,a:a*g.globalAlpha})}
const W=1920,H=1080,FPS=30,TAU=Math.PI*2;
GlobalFonts.registerFromPath('C:/Windows/Fonts/Quicksand-Bold.ttf','QB');GlobalFonts.registerFromPath('C:/Windows/Fonts/Quicksand-Medium.ttf','QM');
const rng=s=>{let a=s>>>0;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,s)=>a+(b-a)*s;
const ease=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)},out=x=>1-Math.pow(1-cl(x),3),sine=x=>.5-.5*Math.cos(Math.PI*cl(x));
const bump=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
const mix=(a,b,s)=>a.map((v,i)=>lerp(v,b[i],s)),rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const ROSE=[255,120,170],ICE=[170,196,255],CREAM=[255,226,190],LILAC=[176,150,255],GOLD=[255,205,130],NIGHT=[8,12,38];
const pool=[];const layer=(w=W,h=H)=>{const c=createCanvas(w,h);return{c,g:c.getContext('2d'),w,h}};
const wipe=L=>{const g=L.g;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.clearRect(0,0,L.w,L.h);return g};
// glow memakai sprite agar cepat
const spr=new Map();function glow(g,x,y,rx,c,a,ry=rx){if(a<=.003||rx<1)return;const k=c.map(v=>v|0).join();let s=spr.get(k);
  if(!s){s=createCanvas(256,256);const q=s.getContext('2d'),r=q.createRadialGradient(128,128,0,128,128,128);for(const [p,v] of [[0,1],[.12,.78],[.25,.5],[.4,.28],[.6,.11],[.8,.03],[1,0]])r.addColorStop(p,rgb(c,v));q.fillStyle=r;q.fillRect(0,0,256,256);spr.set(k,s)}
  const o=g.globalCompositeOperation,ga=g.globalAlpha;g.globalCompositeOperation='lighter';
  for(let n=a;n>0;n-=1){g.globalAlpha=ga*Math.min(1,n);g.drawImage(s,x-rx,y-ry,2*rx,2*ry)}g.globalAlpha=ga;g.globalCompositeOperation=o}
function grad(g,x0,y0,x1,y1,...st){const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([p,c])=>q.addColorStop(p,c));return q}
const rect=(g,x,y,w,h,f,r=0)=>{g.fillStyle=f;if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)};
const path=(g,p,f)=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.fillStyle=f;g.fill()};

// ---------- karakter: rig yang sama dengan versi pendek, sekarang bisa diberi pose ----------
// satuan rig: kaki di y=0, tinggi 611. pose: hip, chest, head, tilt, HL/HR (tangan), FL/FR (kaki), tekuk siku/lutut
const STAND=require('./characters.js').RIG;
const mixPose=(a,b,s)=>{const o={};for(const k in STAND){const u=a[k]??STAND[k],v=b[k]??STAND[k];o[k]=Array.isArray(u)?mix(u,v,s):lerp(u,v,s)}return o};
function ik(a,b,l1,l2,s){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;const D=Math.min(d,l1+l2-.5),m=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-m*m))*s;dx/=d;dy/=d;return [a[0]+dx*m-dy*h,a[1]+dy*m+dx*h]}
function heartPath(g){g.beginPath();g.moveTo(0,27);g.bezierCurveTo(-42,-2,-27,-33,-3,-17);g.quadraticCurveTo(0,-14,3,-17);g.bezierCurveTo(27,-33,42,-2,0,27)}
function heart(g,x,y,s,a=1,lit=1){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha*=a;const d=1-lit;g.fillStyle=grad(g,0,-24,0,28,[0,rgb(mix([255,156,194],[122,92,138],d))],[1,rgb(mix([244,99,155],[86,62,112],d))]);heartPath(g);g.fill();
  g.fillStyle=`rgba(255,235,243,${.75*lit+.12})`;g.beginPath();g.ellipse(-11,-10,5,3.4,-.6,0,TAU);g.fill();g.restore()}
// karakter: semua dari characters.js (kode asli versi vertikal)
const CH=require('./characters.js'),hero=CH.hero;

// ---------- halaman ----------
function page(g,x,y,h,o={}){const {rot=0,fl=1,sk=0,a=1,sd=3,dark=0,hot=0,lines=1}=o;if(a<=.01||h<2)return;catat(g,o.id,x,y,h,fl,a);const w=h/1.36;g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(rot);g.transform(Math.sign(fl||1)*Math.max(.16,Math.abs(fl)),sk,0,1,0,0);
  const c1=mix(mix([255,255,255],[255,228,180],hot),[70,76,130],dark),c2=mix(mix([243,217,234],[255,190,130],hot),[40,46,96],dark);
  g.fillStyle=h>14?grad(g,-w/2,-h/2,w/2,h/2,[0,rgb(c1)],[.6,rgb(mix(c1,c2,.35))],[1,rgb(c2)]):rgb(mix(c1,c2,.3));
  g.beginPath();g.moveTo(-w/2,-h/2);g.quadraticCurveTo(0,-h/2-h*.045,w/2,-h/2);g.quadraticCurveTo(w/2+w*.05,0,w/2,h/2);g.quadraticCurveTo(0,h/2-h*.05,-w/2,h/2);for(let i=1;i<9;i++)g.lineTo(-w/2+w*(((i*sd*7)%10)/10-.4)*.11,h/2-i*h/9);g.closePath();g.fill();
  if(h>18&&lines){g.strokeStyle=dark>.5?'rgba(150,160,220,.35)':hot>.4?'rgba(190,110,70,.5)':'rgba(138,126,190,.5)';g.lineWidth=Math.max(.8,h*.013);g.lineCap='round';const n=h>60?8:5;g.beginPath();for(let i=0;i<n;i++){const yy=-h*.36+i*h*.74/(n-1),e=(i===n-1?.05:.36)-((i*sd)%5)*.02,x1=w*e;g.moveTo(-w*.34,yy);if(h>70){for(let k=1;k<=14;k++){const u=k/14,X=lerp(-w*.34,x1,u);(k*3+i*5+sd)%7===0?g.moveTo(X,yy):g.lineTo(X,yy+Math.sin(k*2.4+i*sd)*h*.012)}}else g.lineTo(x1,yy)}g.stroke()}
  g.restore()}
// sekumpulan halaman melayang 2,5D; z kecil = dekat
function drift(seed,n,o={}){const R=rng(seed),L=[];for(let i=0;i<n;i++)L.push({x:R(),y:R(),z:lerp(o.z0??.5,o.z1??2.2,Math.pow(R(),o.pw??.8)),v:lerp(.6,1.3,R()),ph:R()*TAU,p2:R()*TAU,r:lerp(-.9,.9,R()),w:lerp(.6,1.5,R())*(R()<.5?-1:1),sd:i*13+5});return L.sort((a,b)=>b.z-a.z)}
function drawDrift(g,L,t,o={}){const {vy=40,vx=-14,size=46,camx=0,camy=0,a=1,avoid=null,sel=()=>true,glowA=.22,hot=0,dark=0}=o;for(const p of L){if(!sel(p))continue;const k=1/p.z,XX=W*1.5,YY=H*1.5;let x=(((p.x*XX+(vx*p.v*t-camx)*k+40*k*Math.sin(t*.8+p.ph))%XX)+XX)%XX-W*.25,y=(((p.y*YY+(vy*p.v*t-camy)*k+18*k*Math.cos(t*.7+p.p2))%YY)+YY)%YY-H*.25;
  let al=a*cl((x+W*.22)/90)*cl((W*1.22-x)/90)*cl((y+H*.22)/60)*cl((H*1.22-y)/60)*cl((p.z-.28)/.2);if(avoid){const d=Math.hypot(x-avoid[0],y-avoid[1]);al*=ease((d-avoid[2]*.75-size*k*.4)/(avoid[2]*.5))}if(al<=.01||x<-200||x>W+200)continue;
  const h=size*k;if(glowA)glow(g,x,y,h*1.5,hot?GOLD:[255,196,224],glowA*al);page(g,x,y,h,{rot:p.r+.4*Math.sin(t*.9+p.p2),fl:Math.cos(t*p.w+p.ph),sk:.22*Math.sin(t*p.w+p.ph),a:al*(p.z>1.6?.8:1),sd:p.sd,hot,dark,id:p})}}
// titik cahaya: debu, kunang-kunang, bokeh
const dust=(seed,n)=>{const R=rng(seed);return Array.from({length:n},()=>({x:R(),y:R(),z:lerp(.5,2,R()),ph:R()*TAU,p2:R()*TAU,v:lerp(.5,1.5,R())}))};
function drawDust(g,L,t,{c=CREAM,r=7,a=.7,vy=-12,vx=6,camx=0,box=[0,0,W,H],tw=1.7}={}){const [bx,by,bw,bh]=box;for(const p of L){const k=1/p.z,x=((p.x*bw+(vx*p.v*t-camx)*k+26*Math.sin(t*.6*p.v+p.ph))%bw+bw)%bw,y=((p.y*bh+vy*p.v*t*k+20*Math.cos(t*.5*p.v+p.p2))%bh+bh)%bh,e=cl(x/60)*cl((bw-x)/60)*cl(y/60)*cl((bh-y)/60);glow(g,bx+x,by+y,r*k*(1+.3*Math.sin(t*tw+p.ph)),c,a*e*(.55+.45*Math.sin(t*tw*p.v+p.p2)))}}
const mkStars=(seed,n,h=H*.7)=>{const R=rng(seed);return Array.from({length:n},()=>({x:R()*W*1.1,y:R()*h,r:.7+R()*R()*2.4,ph:R()*TAU,v:lerp(.8,2.4,R())}))};
function stars(g,L,t,camx=0,a=1){for(const s of L){const x=((s.x-camx*.02)%(W*1.1)+W*1.1)%(W*1.1),k=a*(.45+.45*Math.sin(t*s.v+s.ph));g.fillStyle=`rgba(225,232,255,${k})`;g.beginPath();g.arc(x,s.y,s.r,0,TAU);g.fill();if(s.r>2.2)glow(g,x,s.y,s.r*7,ICE,k*.5)}}
const mkRain=(seed,n)=>{const R=rng(seed);return Array.from({length:n},(_,i)=>({x:R()*(W+300),y:R()*1400,l:i%3,v:lerp(.9,1.15,R())}))};
function rain(g,L,t,l,a=1,slant=.1){const N=[30,52,92][l],V=[1000,1500,2300][l];g.strokeStyle=`rgba(176,200,255,${[.2,.25,.2][l]*a})`;g.lineWidth=[1.3,1.9,2.8][l];g.lineCap='round';g.beginPath();for(const d of L)if(d.l===l){const y=(d.y+V*d.v*t)%1400-140,x=d.x-y*slant;g.moveTo(x,y);g.lineTo(x-N*slant,y+N)}g.stroke()}
function lightRays(g,x,y,r,n,t,c,a){g.save();g.globalCompositeOperation='lighter';g.translate(x,y);for(let i=0;i<n;i++){const an=i/n*TAU+t*.12+(i*7%5)*.13,w=.035+.05*((i*13%7)/7),l=r*(.6+.4*((i*11%5)/5))*(1+.06*Math.sin(t*3+i));g.save();g.rotate(an);g.fillStyle=grad(g,0,0,l,0,[0,rgb(c,a*.5)],[.35,rgb(c,a*.2)],[1,rgb(c,0)]);g.beginPath();g.moveTo(0,0);g.lineTo(l,-l*w);g.lineTo(l,l*w);g.fill();g.restore()}g.restore()}
function bird(g,x,y,s,ph,a,dir=1){CT.birds+=a;g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(s*dir,s);const f=Math.sin(ph);g.fillStyle='#fff6fb';g.beginPath();g.moveTo(-3,0);g.quadraticCurveTo(-12,-14*f-5,-22,-18*f);g.quadraticCurveTo(-10,-4*f+2,0,4);g.quadraticCurveTo(10,-4*f+2,22,-18*f);g.quadraticCurveTo(12,-14*f-5,3,0);g.fill();g.fillStyle='#e8d6f2';g.beginPath();g.moveTo(-4,0);g.lineTo(13,1);g.lineTo(-3,6);g.lineTo(-12,4);g.fill();g.restore()}

// ---------- sentuhan akhir: bloom, vinyet ----------
const q1=layer(W/4,H/4),q2=layer(W/4,H/4);
function post(L,{bloom=.5,vig=.55,center=[W/2,H/2]}={}){const g=L.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';
  let a=wipe(q1);a.filter='brightness(.8) contrast(1.9)';a.drawImage(L.c,0,0,W/4,H/4);a=wipe(q2);a.filter='blur(9px)';a.drawImage(q1.c,0,0);a.filter='none';
  g.globalCompositeOperation='screen';g.globalAlpha=bloom;g.drawImage(q2.c,0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const v=g.createRadialGradient(center[0],center[1],H*.45,center[0],center[1],W*.68);v.addColorStop(0,'rgba(4,6,24,0)');v.addColorStop(1,`rgba(4,6,24,${vig})`);g.fillStyle=v;g.fillRect(0,0,W,H)}
const h2=layer(W/2,H/2);function blurTo(g,src,r){if(r<.5){g.drawImage(src,0,0);return}const a=wipe(h2);a.filter=`blur(${r/2}px)`;a.drawImage(src,0,0,W/2,H/2);a.filter='none';g.drawImage(h2.c,0,0,W,H)}

// ---------- robekan halaman ----------
function tearLine(sd,n=34){const R=rng(sd),p=[];let x=W*.53;for(let i=0;i<=n;i++){x+=lerp(-46,46,R());x=lerp(x,W*(.56-.1*i/n),.18);p.push([x,-40+i*(H+80)/n])}return p}
const TL=tearLine(41);
function tear(g,img,u,inset){ // u: 0 utuh, 1 lepas
  const n=TL.length-1,prog=cl(u*2.6),cut=Math.round(prog*n),op=ease((u-.22)/.78),cut2=Math.max(1,cut);const m=inset*54;
  const half=sd=>{g.save();const dir=sd?1:-1;g.translate(W/2,H/2);const z=1-inset*.13;g.scale(z,z);g.translate(dir*(op*op*1300+18*prog),op*op*330);g.rotate(dir*(op*.5+.018*prog));g.translate(-W/2,-H/2);
    const edge=k=>{g.beginPath();g.moveTo(sd?W+m:-m,-m);TL.forEach((p,i)=>{const y=i===0?-m:i===n?H+m:p[1];g.lineTo(p[0]+k*dir*-1*(9+((i*37)%11)),y)});g.lineTo(sd?W+m:-m,H+m);g.closePath()};
    g.shadowColor='rgba(2,4,20,.65)';g.shadowBlur=50;g.fillStyle='#fdf4fa';edge(prog>0?1:0);g.fill();g.shadowBlur=0;g.shadowColor='transparent';edge(0);g.clip();g.fillStyle='#f3e4f0';g.fillRect(-m,-m,W+2*m,H+2*m);g.beginPath();g.rect(0,0,W,H);g.clip();g.drawImage(img,0,0);g.restore()};
  if(u<=0){g.save();g.translate(W/2,H/2);const z=1-inset*.13;g.scale(z,z);g.translate(-W/2,-H/2);g.shadowColor='rgba(2,4,20,.65)';g.shadowBlur=50*inset;if(m>0)rect(g,-m,-m,W+2*m,H+2*m,'#f9eef6');g.shadowBlur=0;g.shadowColor='transparent';g.drawImage(img,0,0);g.restore();return}
  half(0);half(1);if(prog<1||op<.4){const p=TL[Math.min(cut2,n)];glow(g,p[0],p[1],340,CREAM,.8*(1-op))}}

// ---------- pergantian bab: halaman raksasa membalik, lalu judul ----------
const TS=mkStars(90,150,H),TD=dust(91,90),TP=drift(92,34,{z0:.7,z1:2.6});
function titlePage(g,t,no,title){ // t sejak halaman mulai membalik
  rect(g,0,0,W,H,grad(g,0,0,W,H,[0,'#151a4e'],[.5,'#231f62'],[1,'#3a2468']));stars(g,TS,t);
  glow(g,W/2,H*.46,820,[120,96,230],.42);glow(g,W/2,H*.46,420,ROSE,.2+.05*Math.sin(t*2.6));
  lightRays(g,W/2,338,900,18,t,[170,140,255],.16*ease((t-.7)/1));drawDrift(g,TP,t+4,{size:50,a:.8,avoid:[W/2,H*.5,430],vy:34});drawDust(g,TD,t,{c:CREAM,r:9,a:.8});
  g.strokeStyle='rgba(214,200,255,.22)';g.lineWidth=2;g.beginPath();g.roundRect(64,60,W-128,H-120,26);g.stroke();
  const e=out((t-.75)/.7),hs=1.7*e*(1+.07*Math.sin(t*5.2));if(e>0){glow(g,W/2,338,190,ROSE,.75*e);heart(g,W/2,338,Math.max(.01,hs))}
  g.textAlign='left';g.textBaseline='alphabetic';const word=(s,font,y,sp,t0,c,gl,ds=.035)=>{g.font=font;const ws=[...s].map(q=>g.measureText(q).width+sp),tot=ws.reduce((a,b)=>a+b,0)-sp;let x=W/2-tot/2;[...s].forEach((q,i)=>{const u=out((t-t0-i*ds)/.55);if(u>0){g.globalAlpha=u;if(gl&&q!==' ')glow(g,x+ws[i]/2,y-40,110,ROSE,.16*u);g.fillStyle=c;g.fillText(q,x,y+(1-u)*34)}x+=ws[i]});g.globalAlpha=1};
  const tl=title.split('/'),dua=tl.length>1,fz=dua?104:136,d=Math.min(.035,.75/title.length);word(no.toUpperCase(),'46px QM',dua?470:486,16,.95,'#cfc4ff');word(tl[0],fz+'px QB',dua?592:632,0,1.1,'#ffffff',1,d);if(dua)word(tl[1],fz+'px QB',714,0,1.1+d*tl[0].length,'#ffffff',1,d);const ly=dua?782:694;
  const l=ease((t-1.5)/.8)*230;g.strokeStyle='rgba(255,143,177,.9)';g.lineWidth=5;g.lineCap='round';if(l>1){g.beginPath();g.moveTo(W/2-l,ly);g.quadraticCurveTo(W/2,ly+9*Math.sin(t*2),W/2+l,ly);g.stroke()}}
const tp=layer();
function pageTurn(g,img,u,t,no,title){ // img = adegan lama; u 0..1
  titlePage(wipe(tp),t,no,title);const tg=tp.g;if(u>=1){g.drawImage(tp.c,0,0);return}
  const f=lerp(W+260,-W*.97,u),sl=lerp(260,90,u),fx=y=>f+sl*(.5-y/H),back=Math.min((W-f)*.62,W*.78)+30; // garis lipatan miring
  g.drawImage(tp.c,0,0);
  g.fillStyle=grad(g,f,0,f+back+420,0,[0,'rgba(3,4,22,.75)'],[1,'rgba(3,4,22,0)']);g.beginPath();g.moveTo(fx(0),0);g.lineTo(W+900,0);g.lineTo(W+900,H);g.lineTo(fx(H),H);g.fill();
  g.save();g.beginPath();g.moveTo(-1600,0);g.lineTo(fx(0),0);g.lineTo(fx(H),H);g.lineTo(-1600,H);g.clip();g.drawImage(img,0,0);g.fillStyle=grad(g,f-260,0,f+100,0,[0,'rgba(3,4,22,0)'],[1,'rgba(3,4,22,.45)']);g.fillRect(f-400,0,900,H);g.restore();
  // balik kertas
  const a0=[fx(0),0],a1=[fx(H),H],lift=90*Math.sin(Math.PI*cl(u));g.save();g.shadowColor='rgba(2,3,20,.6)';g.shadowBlur=70;g.shadowOffsetX=24;g.beginPath();g.moveTo(...a0);g.quadraticCurveTo(a0[0]+back*.5,-lift*1.3,a0[0]+back,-lift*.3);g.quadraticCurveTo(a0[0]+back*1.03,H*.5,a1[0]+back*.94,H+lift*.4);g.quadraticCurveTo(a1[0]+back*.5,H+lift*.2,...a1);g.closePath();
  g.fillStyle=grad(g,f-40,0,f+back,0,[0,'#b9a6d8'],[.1,'#f2e6f6'],[.3,'#ffffff'],[.62,'#fbeef6'],[1,'#d9c6e6']);g.fill();g.shadowColor='transparent';g.clip();g.strokeStyle='rgba(138,126,190,.28)';g.lineWidth=4;g.lineCap='round';for(let i=0;i<13;i++){const y=90+i*76;g.beginPath();for(let k=0;k<=26;k++){const X=fx(y)+back*(.1+.8*k/26)*(i%5===4?.6:1);(k*3+i*5)%9===0?g.moveTo(X,y):g.lineTo(X,y+6*Math.sin(k*2.1+i))}g.stroke()}
  g.restore()}
module.exports={CH,CT,catat,createCanvas,W,H,FPS,TAU,rng,cl,lerp,ease,out,sine,bump,mix,rgb,ROSE,ICE,CREAM,LILAC,GOLD,NIGHT,layer,wipe,glow,grad,rect,path,STAND,mixPose,ik,heart,hero,page,drift,drawDrift,dust,drawDust,mkStars,stars,mkRain,rain,lightRays,bird,post,blurTo,tear,titlePage,pageTurn};
