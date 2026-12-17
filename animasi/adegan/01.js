// Adegan 1: Di Tengah Kota (0 - 12,0). Kota 3D dari versi pendek, disusun ulang untuk layar lebar.
const {createCanvas,lightRays,out,catat,CH}=require('../lib.js');
const W=1920,H=1080,FPS=30,DUR=12,CD=10.1,TAU=Math.PI*2;
let seed=77; const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const rr=(a,b)=>a+(b-a)*R(), pick=a=>a[Math.floor(R()*a.length)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,s)=>a+(b-a)*s;
const ease=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)}, sine=x=>.5-.5*Math.cos(Math.PI*cl(x));
const mixc=(a,b,s)=>a.map((v,i)=>lerp(v,b[i],s)), rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const ROSE=[255,120,170], ICE=[170,196,255], CREAM=[255,232,205], FOG=[24,36,84];

// ---------- camera: high wide -> eye-level medium ----------
function cam(t){
  t=cl(t,0,DUR);const s=sine((t-.4)/(CD-.8))*.92+.08*t/DUR,d=Math.exp(lerp(Math.log(15.5),Math.log(4.6),s));
  const f=lerp(1050,1720,ease(s)),y=lerp(10.5,1.55,Math.pow(s,.72)),p=Math.atan2(y-1.1,d)-Math.atan2(lerp(610,585,s)-540,f);
  return {x:lerp(-2.2,0,ease(s))+.05*Math.sin(t*.7),y,z:-d,f,c:Math.cos(p),s:Math.sin(p),p,k:s};
}
function pr(C,X,Y,Z){const dx=X-C.x,dy=Y-C.y,dz=Z-C.z,D=dz*C.c-dy*C.s,v=dy*C.c+dz*C.s;return {x:960+C.f*dx/D,y:540-C.f*v/D,D,s:C.f/D}}
function poly(g,C,pts,fill){ // clip against near plane, fill
  const N=.25,q=pts.map(p=>{const dy=p[1]-C.y,dz=p[2]-C.z;return [p[0]-C.x,dy*C.c+dz*C.s,dz*C.c-dy*C.s]}),o=[];
  q.forEach((a,i)=>{const b=q[(i+1)%q.length];if(a[2]>=N)o.push(a);if((a[2]>=N)!==(b[2]>=N)){const u=(N-a[2])/(b[2]-a[2]);o.push(a.map((v,k)=>lerp(v,b[k],u)))}});
  if(o.length<3)return;g.beginPath();o.forEach((a,i)=>g[i?'lineTo':'moveTo'](960+C.f*a[0]/a[2],540-C.f*a[1]/a[2]));g.closePath();g.fillStyle=fill;g.fill();
}
const wall=(g,C,x0,x1,y0,y1,z,f)=>poly(g,C,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],f);
const floor=(g,C,x0,x1,z0,z1,f)=>poly(g,C,[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],f);
function glow(g,x,y,rx,c,a,ry=rx){if(a<=.003||rx<1)return;g.save();g.globalCompositeOperation='lighter';g.translate(x,y);g.scale(1,ry/rx);
  const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,rgb(c,a));q.addColorStop(.25,rgb(c,a*.55));q.addColorStop(.55,rgb(c,a*.17));q.addColorStop(1,rgb(c,0));g.fillStyle=q;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore()}

// ---------- city ----------
const SHOPZ=13.5, blds=[];
for(const side of [-1,1]){let x=side*2.3;while(Math.abs(x)<34){const w=rr(3.2,4.6),h=rr(9,17);const b={x0:Math.min(x,x+side*w),x1:Math.max(x,x+side*w),h,col:mixc([21,32,78],[31,46,102],R()),win:[],shop:pick([ICE,ROSE,CREAM,ICE,ROSE]),awn:R()<.65,kind:Math.floor(R()*3)};
  const n=Math.round(w/1.0);for(let yy=4.2;yy<h-1;yy+=1.55)for(let i=0;i<n;i++){const r=R();b.win.push({x:b.x0+(i+.5)*w/n,y:yy,c:r<.2?ICE:r<.3?CREAM:r<.38?ROSE:null,ph:rr(0,TAU)})}
  blds.push(b);x+=side*(w+.12)}}
const far=[];for(const z of [44,30])for(let x=-60;x<60;){const w=rr(2,5);far.push({x,w,z,h:(z===44?rr(12,23):rr(8,15))*(Math.abs(x+w/2)<3?.6:1),l:Array.from({length:7},()=>[R(),R(),R()])});x+=w}
const lamps=[[-9.8,5.6],[9.8,5.6],[-16,5.6],[16,5.6],[-10.5,-1.2],[10.5,-1.2],[-11,12.4],[11,12.4],[-16,12.4],[16,12.4],[-22,12.4],[22,12.4],[-3.3,5.6],[3.3,5.6],[-3.9,-1.2],[3.9,-1.2],[-6.8,12.4],[6.8,12.4],[-2.6,12.4],[2.6,12.4]];
const cars=[];for(let i=0;i<12;i++)cars.push({z:7.5,dir:1,v:6.2,x:-64+i*7.4+rr(-.9,.9),c:pick([[38,56,122],[52,70,140],[70,58,118]]),k:R()});
for(let i=0;i<12;i++)cars.push({z:10.1,dir:-1,v:5.3,x:62-i*7.2+rr(-.9,.9),c:pick([[34,50,110],[48,64,132],[92,60,112]]),k:R()});

function city(g,C,t){
  const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#0a1130');q.addColorStop(1,'#16235a');g.fillStyle=q;g.fillRect(0,0,W,H);
  const m=pr(C,-.9,27,70);glow(g,m.x,m.y,340,[200,212,255],.3);
  for(const b of far){wall(g,C,b.x,b.x+b.w,0,b.h,b.z,b.z===44?'#1a2862':'#15215398'.slice(0,7));
    for(const l of b.l){const X=b.x+.3+l[0]*(b.w-.6),Y=1+l[1]*(b.h-2);wall(g,C,X,X+.35,Y,Y+.5,b.z,rgb(l[2]<.25?ROSE:ICE,.28))}}
  floor(g,C,-60,60,-14,60,'#0f183f');
  floor(g,C,-60,60,11.4,13.6,'#1a2659');floor(g,C,-60,60,-14,6.1,'#131d49');
  floor(g,C,-60,60,11.3,11.42,'#2c3c7c');floor(g,C,-60,60,6.05,6.17,'#2a3976');
  for(let x=-30;x<30;x+=2.4)floor(g,C,x,x+1.2,8.75,8.85,'#34468a');
  for(let x=-5.75;x<5.7;x+=1.15)floor(g,C,x,x+.6,-3.2,2.9,'rgba(92,114,186,.30)'); // zebra crossing
  for(let z=-3.2;z>-13;z-=1.4)floor(g,C,-60,60,z-.03,z,'rgba(70,90,160,.16)');
  for(const b of blds){
    wall(g,C,b.x0,b.x1,0,b.h,SHOPZ,rgb(b.col));wall(g,C,b.x0,b.x1,b.h-.25,b.h,SHOPZ,rgb(mixc(b.col,ICE,.14)));
    for(const w of b.win){const a=w.c?.5+.06*Math.sin(t*1.3+w.ph):1;wall(g,C,w.x-.3,w.x+.3,w.y,w.y+.95,SHOPZ,w.c?rgb(w.c,a):'rgba(12,19,52,.75)');if(w.c)wall(g,C,w.x-.025,w.x+.025,w.y,w.y+.95,SHOPZ,rgb(b.col))}
    const x0=b.x0+.25,x1=b.x1-.25;wall(g,C,x0,x1,.35,2.6,SHOPZ,rgb(mixc(b.shop,[62,82,165],.5),.8));
    const mx=(x0+x1)/2;wall(g,C,mx-.04,mx+.04,.35,2.6,SHOPZ,rgb(b.col));wall(g,C,x1-.95,x1-.1,0,2.5,SHOPZ,rgb(mixc(b.col,b.shop,.35)));
    for(let i=0;i<4;i++){const X=x0+.2+i*.42;b.kind===0?wall(g,C,X,X+.22,.35,.9+(i%2)*.35,SHOPZ,'rgba(26,36,86,.65)'):b.kind===1?wall(g,C,X,X+.36,1.1+(i%2)*.5,1.16+(i%2)*.5,SHOPZ,'rgba(26,36,86,.65)'):wall(g,C,X+.1,X+.2,.35,1.5,SHOPZ,'rgba(26,36,86,.5)')}
    if(b.awn){const n=8,w=(x1-x0)/n;for(let i=0;i<n;i++)poly(g,C,[[x0+i*w,3.05,SHOPZ],[x0+i*w+w,3.05,SHOPZ],[x0+i*w+w,2.5,SHOPZ-.75],[x0+i*w,2.5,SHOPZ-.75]],rgb(i%2?mixc(b.shop,[40,54,120],.45):[42,57,122]))}
    else wall(g,C,x0,x1,2.75,3.25,SHOPZ,rgb(mixc(b.shop,[40,54,120],.5)));
    const p=pr(C,mx,1.5,SHOPZ);glow(g,p.x,p.y,p.s*2.6,b.shop,.1);
    const r=pr(C,mx,0,11.6);glow(g,r.x,r.y,p.s*1.5,b.shop,.2,p.s*2.4*Math.max(.3,C.s*2)); // wet reflection
  }
}
function car(g,C,c,t){const X=c.x+c.dir*c.v*t,p=pr(C,X,0,c.z);const s=p.s;if(p.x<-s*7||p.x>W+s*7)return;
  g.save();g.translate(p.x,p.y);g.scale(s*c.dir,s);
  g.fillStyle='rgba(5,8,26,.55)';g.beginPath();g.ellipse(0,0,2.2,.16,0,0,TAU);g.fill();
  let q=g.createLinearGradient(2,0,6.2,0);q.addColorStop(0,'rgba(225,232,255,.42)');q.addColorStop(1,'rgba(225,232,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(1.95,-.62);g.lineTo(6.2,-1.0);g.lineTo(6.2,.15);g.lineTo(1.95,-.45);g.fill();
  g.fillStyle=rgb(mixc(c.c,[10,16,44],.2));g.beginPath();
  if(c.k<.25){g.roundRect(-2.1,-2.0,4.15,1.75,.22)}else{g.moveTo(-1.35,-.8);g.quadraticCurveTo(-1.0,-1.42,-.6,-1.44);g.lineTo(.35,-1.44);g.quadraticCurveTo(.8,-1.4,1.2,-.8);g.closePath()}g.fill();
  g.fillStyle=rgb(c.c);g.beginPath();g.roundRect(-2.1,-.92,4.15,.68,.24);g.fill();
  g.fillStyle='rgba(176,200,255,.5)';if(c.k<.25){for(let i=0;i<4;i++){g.beginPath();g.roundRect(-1.85+i*.95,-1.78,.78,.62,.08);g.fill()}}else{g.beginPath();g.moveTo(-1.1,-.88);g.lineTo(-.65,-1.3);g.lineTo(-.15,-1.3);g.lineTo(-.15,-.88);g.fill();g.beginPath();g.moveTo(-.03,-.88);g.lineTo(-.03,-1.3);g.lineTo(.35,-1.3);g.lineTo(.9,-.88);g.fill()}
  for(const x of [-1.25,1.25]){g.fillStyle='#070b22';g.beginPath();g.arc(x,-.3,.34,0,TAU);g.fill();g.fillStyle='#5468ac';g.beginPath();g.arc(x,-.3,.15,0,TAU);g.fill()}
  g.fillStyle='#f4f6ff';g.beginPath();g.ellipse(1.98,-.6,.08,.12,0,0,TAU);g.fill();g.fillStyle='#ff7aa8';g.beginPath();g.roundRect(-2.12,-.72,.12,.2,.04);g.fill();g.restore();
  glow(g,p.x+c.dir*s*2,p.y-s*.6,s*1.3,[215,226,255],.5);glow(g,p.x-c.dir*s*2.1,p.y-s*.6,s*.8,ROSE,.6);
  glow(g,p.x+c.dir*s*3,p.y+s*.1,s*1.8,[200,214,255],.22,s*.6)}
function lamp(g,C,X,Z){const b=pr(C,X,0,Z),s=b.s;if(b.D<.6)return;const k=X<0?1:-1;g.save();g.translate(b.x,b.y);g.scale(s*k,s);
  g.strokeStyle='#33468c';g.lineCap='round';g.lineWidth=.09;g.beginPath();g.moveTo(0,0);g.lineTo(0,-3.9);g.quadraticCurveTo(0,-4.3,.45,-4.3);g.lineTo(.75,-4.3);g.stroke();g.lineWidth=.16;g.beginPath();g.moveTo(0,0);g.lineTo(0,-.5);g.stroke();
  const q=g.createLinearGradient(0,-4.2,0,0);q.addColorStop(0,'rgba(205,218,255,.26)');q.addColorStop(1,'rgba(205,218,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(.6,-4.2);g.lineTo(1.0,-4.2);g.lineTo(2.1,0);g.lineTo(-.5,0);g.fill();
  g.fillStyle='#eef2ff';g.beginPath();g.ellipse(.8,-4.2,.24,.1,0,0,TAU);g.fill();g.restore();
  glow(g,b.x+k*s*.8,b.y-s*4.2,s*1.5,[205,218,255],.42);glow(g,b.x+k*s*.8,b.y,s*1.9,[170,192,255],.26,s*Math.max(.35,1.9*C.s))}

// ---------- crowd ----------
const HK=1.9/611; // metres per unit of the original character rig
const charBox=t=>{const C=cam(t),p=pr(C,0,0,0);return {C,x:p.x,y:p.y,s:p.s}};
const boxes=[];for(let t=0;t<=DUR+.01;t+=.1)boxes.push([t,charBox(t)]);
function makePerson(front){for(let tries=0;tries<4000;tries++){
  const tm=rr(-.2,DUR),C=cam(tm),walk=!front&&R()<.17;
  const z=walk?rr(11.7,12.9):front?rr(-7.5,-.35):rr(.5,5.7);if(z<C.z+1.5)continue;
  const hw=1010/C.f*(z-C.z)*1.12,x=C.x+rr(-hw,hw),r=R();
  let a=r<.64?(R()<.5?0:Math.PI)+rr(-.3,.3):r<.84?(R()<.5?1:-1)*Math.PI/2+rr(-.35,.35):rr(0,TAU);if(walk)a=(R()<.5?0:Math.PI);
  const v=rr(1.35,2.3),vx=Math.cos(a)*v,vz=Math.sin(a)*v;
  const P={x:x-vx*tm,z:z-vz*tm,vx,vz,v,ph:rr(0,TAU),h:rr(.9,1.06),w:rr(.9,1.12)};
  const k=R();P.item=k<.3?'phone':k<.58?'umb':k<.84?'bag':'none';P.pack=R()<.2;P.coat=R();P.hat=R();
  P.col=mixc([44,62,122],[74,96,166],R());P.ucol=R()<.24?[150,84,128]:mixc([52,74,146],[98,122,196],R());
  let ok=true;for(const [t,b] of boxes){const X=P.x+P.vx*t,Z=P.z+P.vz*t;if(Math.hypot(X,Z)<.95){ok=false;break}
    if(!walk&&(Z>6)){if(!front||1){const q=pr(b.C,X,0,Z);if(q.x>-60&&q.x<W+60&&Z>6.3&&Z<11.4){ok=false;break}}}
    if(Z<0){const q=pr(b.C,X,0,Z);if(q.D<.7)continue;const half=(P.item==='umb'?.66:.4)*q.s+.3*b.s;if(Math.abs(q.x-b.x)<half&&q.y-2.3*q.s<b.y-.12*b.s){ok=false;break}
      if(q.D<1.9&&q.x>-q.s*.5&&q.x<W+q.s*.5){ok=false;break}}}
  if(ok)return P}return null}
const people=[];for(let i=0;i<250;i++){const p=makePerson(false);p&&people.push(p)}for(let i=0;i<62;i++){const p=makePerson(true);p&&people.push(p)}
// sebagian orang digambar dengan karakter berwarna dari adegan jalan versi vertikal (mantel, topi, kacamata, payung, kereta bayi)
{const q=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};people.forEach((P,i)=>{if(Math.abs(P.vx)/P.v<.72||q(i,1)>.74)return;const f=CH.FK[Math.floor(q(i,2)*10)],d=P.vx>0?1:-1,pr=P.item==='umb'?'umb':P.item==='phone'?'phone':q(i,3)<.16&&d<0?'stroller':q(i,3)<.55?'cup':'';
  P.K={f,d,v:P.v*.82,pr,payung:['#c46a98','#7f8fc4','#b58ac0','#d56b86','#6f9ac0'][Math.floor(q(i,4)*5)],o:{ph:0,long:q(i,5)<.6?1:0,strap:pr==='cup'&&q(i,6)<.5?1:0,tie:pr==='phone'?1:0,...(pr==='umb'?{R:[.14,-1.12],L:[-.2,-.74]}:pr==='phone'?{R:[.15,-1.4,.3,-1.16],L:[-.2,-.7]}:pr==='cup'?{R:[.12,-1.02]}:pr==='stroller'?{L:[-.42,-.92],R:[-.36,-.9,-.02,-1.02],frontArms:1}:{})}}})}
function person(g,C,P,t,X,Z,p){
  const s=p.s*P.h,fx=P.vx/P.v,fz=P.vz/P.v,ph=P.ph+TAU*P.v*t/1.55,fog=cl((p.D-9)/26)*.55;
  const c=mixc(P.col,FOG,fog),dk=mixc(c,[16,24,64],.5),lt=mixc(c,ICE,.24),hd=mixc(c,ICE,.16);
  g.save();g.translate(p.x,p.y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
  g.fillStyle='rgba(5,8,28,.42)';g.beginPath();g.ellipse(0,0,.34,.34*Math.max(.16,C.s),0,0,TAU);g.fill();
  const bob=-.03*Math.abs(Math.sin(ph)),hy=-.86+bob,lean=.07*fx;
  const leg=(o,col,sx)=>{const a=Math.cos(ph+o)*.33,l=Math.max(0,-Math.sin(ph+o))*.13,x=sx+a*fx,y=-l-a*fz*Math.max(.12,C.s);
    const kx=(sx*.8+x)/2+fx*(.05+l*.9),ky=(hy+y)/2-l*.25;col=Array.isArray(col)?rgb(col):col;g.strokeStyle=col;g.lineWidth=.105;g.beginPath();g.moveTo(sx*.8,hy);g.lineTo(kx,ky);g.lineTo(x,y-.04);g.stroke();g.lineWidth=.1;g.beginPath();g.moveTo(x,y-.045);g.lineTo(x+.09*fx,y-.045);g.stroke()};
  const sw=.075*(1-Math.abs(fx)*.7);leg(Math.PI,dk,-sw);
  const shx=lean,shy=-1.4+bob,bw=.17*P.w*(1-.2*Math.abs(fx));
  const arm=(o,col,sx,hand)=>{let h=hand;if(!h){const a=Math.cos(ph+o)*.24;h=[sx+shx+a*fx,shy+.56-Math.abs(a)*.12]}const ex=(sx+shx+h[0])/2-fx*.07+(sx<0?-.04:.04)*(1-Math.abs(fx)),ey=(shy+h[1])/2+.05;g.strokeStyle=rgb(col);g.lineWidth=.085;g.beginPath();g.moveTo(sx+shx,shy+.05);g.lineTo(ex,ey);g.lineTo(h[0],h[1]);g.stroke();return h};
  arm(0,dk,-bw*.8);leg(0,mixc(c,dk,.4),sw);
  if(P.pack){g.fillStyle=rgb(dk);g.beginPath();g.roundRect(shx-fx*.2-.13,shy+.02,.26,.42,.09);g.fill()}
  const hem=P.coat<.45?.34:.06,fl=P.coat<.45?1.35:1;g.fillStyle=rgb(c);const G=g.createLinearGradient(0,shy,0,hy+hem);G.addColorStop(0,rgb(lt));G.addColorStop(.35,rgb(c));G.addColorStop(1,rgb(mixc(c,dk,.35)));g.fillStyle=G;
  g.beginPath();g.moveTo(shx-bw*.6,shy-.05);g.quadraticCurveTo(shx-bw,shy-.03,shx-bw,shy+.12);g.lineTo(-bw*fl,hy+hem);g.quadraticCurveTo(0,hy+hem+.05,bw*fl,hy+hem);g.lineTo(shx+bw,shy+.12);g.quadraticCurveTo(shx+bw,shy-.03,shx+bw*.6,shy-.05);g.closePath();g.fill();
  const hx=shx*1.5+(P.item==='phone'?.04*fx:0),hyy=-1.62+bob+(P.item==='phone'?.03:0);g.strokeStyle=rgb(hd);g.lineWidth=.1;g.beginPath();g.moveTo(shx,shy);g.lineTo(hx,hyy);g.stroke();
  g.fillStyle=rgb(hd);g.beginPath();g.arc(hx,hyy,.15,0,TAU);g.fill();
  g.fillStyle=rgb(dk);if(P.hat<.2){g.beginPath();g.arc(hx,hyy-.02,.158,Math.PI,TAU);g.fill();g.beginPath();g.arc(hx,hyy-.19,.04,0,TAU);g.fill()}else if(P.hat<.42){g.beginPath();g.arc(hx-fx*.04,hyy-.02,.165,Math.PI*.95,TAU*1.02);g.quadraticCurveTo(hx-fx*.1+.12,hyy+.2,hx-fx*.14,hyy+.22);g.fill()}else if(P.hat<.7){g.beginPath();g.arc(hx-fx*.03,hyy-.035,.155,Math.PI,TAU);g.fill()}
  if(P.item==='phone'){const h=arm(Math.PI,lt,bw*.8,[shx+(Math.abs(fx)>.4?.3*Math.sign(fx):.06),shy+.2]);g.fillStyle='#dfe9ff';g.save();g.translate(h[0],h[1]-.06);g.rotate(.25*fx);g.beginPath();g.roundRect(-.045,-.09,.09,.17,.02);g.fill();g.restore();glow(g,h[0],h[1]-.06,.42,[150,188,255],.62);glow(g,hx+.06*fx,hyy+.03,.2,[170,200,255],.4)}
  else if(P.item==='umb'){const h=arm(Math.PI,lt,bw*.8,[shx+.14*Math.sign(fx||1),shy+.22]),ux=h[0]-.03,uy=-1.98+bob,u=mixc(P.ucol,FOG,fog);g.strokeStyle=rgb(dk);g.lineWidth=.03;g.beginPath();g.moveTo(h[0],h[1]+.1);g.lineTo(ux,uy-.3);g.stroke();
    const w=.56;g.beginPath();g.moveTo(ux-w,uy);g.bezierCurveTo(ux-w*.85,uy-.48,ux+w*.85,uy-.48,ux+w,uy);for(let i=0;i<4;i++){const a=ux+w-(i+.5)*w/2,b=ux+w-(i+1)*w/2;g.quadraticCurveTo(a,uy-.09,b,uy)}g.closePath();const q=g.createLinearGradient(0,uy-.38,0,uy);q.addColorStop(0,rgb(mixc(u,ICE,.3)));q.addColorStop(1,rgb(u));g.fillStyle=q;g.fill();
    g.strokeStyle=rgb(mixc(u,[12,18,50],.3),.6);g.lineWidth=.014;for(const k of [-.5,0,.5]){g.beginPath();g.moveTo(ux,uy-.36);g.quadraticCurveTo(ux+k*w*.9,uy-.3,ux+k*w,uy-.02);g.stroke()}}
  else if(P.item==='bag'){const h=arm(Math.PI,lt,bw*.8);g.strokeStyle=rgb(lt);g.lineWidth=.02;g.beginPath();g.arc(h[0],h[1]+.07,.07,Math.PI,TAU);g.stroke();g.fillStyle=rgb(P.coat>.6?mixc([150,84,128],FOG,fog):mixc(c,ICE,.3));g.beginPath();g.roundRect(h[0]-.13,h[1]+.06,.26,P.coat>.6?.28:.2,.035);g.fill()}
  else arm(Math.PI,lt,bw*.8);
  g.restore()}
function crowd(g,C,t,sel){const L=[];for(const P of people){const X=P.x+P.vx*t,Z=P.z+P.vz*t;if(!sel(Z)||Z>13.2)continue;const p=pr(C,X,0,Z);if(p.D<.8||p.x<-p.s*1.1||p.x>W+p.s*1.1)continue;L.push([Z,P,X,p])}L.sort((a,b)=>b[0]-a[0]);for(const [Z,P,X,p] of L)P.K?CH.jalanKota(g,p.x,p.y,p.s*P.h,{...P.K,malam:.26+cl((p.D-9)/26)*.5},t+P.ph):person(g,C,P,t,X,Z,p);return L.length}

// ---------- main character (same rig as Peluk Pelan, heart without cracks) ----------
function hero(g,C,t,lift){
  const p=pr(C,0,0,0),s=p.s*HK,br=Math.sin(t*1.7)*1.6;
  g.save();g.translate(p.x,p.y);g.scale(s,s);g.translate(0,-1548+1548*0);g.lineCap='round';g.lineJoin='round';
  const hx=0,hy=lerp(1019,996,lift)-br,ey=lerp(27,-2,lift),sh=1080-br*.6;
  const tr=()=>{const G=g.createLinearGradient(0,940,0,1560);G.addColorStop(0,'#ffffff');G.addColorStop(.62,'#f1f3ff');G.addColorStop(1,'#cfd8fb');return G};
  g.strokeStyle=g.fillStyle=tr();
  const ln=(w,pts)=>{g.lineWidth=w;g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.stroke()};
  const cv=(w,a,b,c)=>{g.lineWidth=w;g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.stroke()};
  ln(15,[[-6,1288],[-12,1420],[-15,1541]]);ln(15,[[6,1288],[12,1420],[15,1541]]);ln(13,[[-15,1542],[-22,1543]]);ln(13,[[15,1542],[22,1543]]);
  ln(26,[[0,hy+40],[0,sh+10]]);
  g.beginPath();g.roundRect(-17,sh-12,34,1302-sh+12,16);g.fill();g.beginPath();g.moveTo(-9,sh-5);g.lineTo(9,sh-5);g.quadraticCurveTo(22,sh+14,30,sh+38);g.lineTo(17,sh+62);g.lineTo(-17,sh+62);g.lineTo(-30,sh+38);g.quadraticCurveTo(-22,sh+14,-9,sh-5);g.fill();
  cv(14,[-9,sh+2],[-38,1130],[-44,1192]);cv(14,[-44,1192],[-47,1230],[-48,1276]);cv(14,[9,sh+2],[38,1130],[44,1192]);cv(14,[44,1192],[47,1230],[48,1276]);
  for(const k of [-48,48]){g.beginPath();g.arc(k,1283,11,0,TAU);g.fill()}
  // soft neck shade so the lowered head reads
  g.fillStyle=`rgba(150,160,215,${.34*(1-lift*.6)})`;g.beginPath();g.ellipse(0,hy+64,13,9,0,0,TAU);g.fill();
  const G=g.createRadialGradient(hx-14,hy-18,6,hx,hy,66);G.addColorStop(0,'#ffffff');G.addColorStop(.75,'#fbfbff');G.addColorStop(1,'#e6eaff');g.fillStyle=G;g.beginPath();g.arc(hx,hy,62,0,TAU);g.fill();
  g.strokeStyle='#9d95dc';g.lineWidth=4.6;for(const k of [-23,23]){g.beginPath();g.arc(hx+k,hy+ey-4,12.5,Math.PI*.15,Math.PI*.85);g.stroke()}
  const hb=1+.05*Math.sin(t*2.6)+.07*lift,yy=sh+60;g.save();g.translate(0,yy);g.scale(hb,hb);
  const q=g.createLinearGradient(0,-24,0,28);q.addColorStop(0,'#ff9cc2');q.addColorStop(1,'#f4639b');g.fillStyle=q;g.beginPath();g.moveTo(0,27);g.bezierCurveTo(-42,-2,-27,-33,-3,-17);g.quadraticCurveTo(0,-14,3,-17);g.bezierCurveTo(27,-33,42,-2,0,27);g.fill();
  g.fillStyle='rgba(255,235,243,.75)';g.beginPath();g.ellipse(-11,-10,5,3.4,-.6,0,TAU);g.fill();g.restore();g.restore();
  glow(g,p.x,p.y-(1548-yy)*s,s*lerp(64,92,lift),ROSE,.16+.04*Math.sin(t*2.6));
}
// ---------- pages ----------
const pages=[];for(let i=0;i<330;i++){const sw=i<70;const a={sw,x:rr(-11,11),y:rr(0,9),z:rr(-9,9),v:rr(.3,.55),ph:rr(0,TAU),p2:rr(0,TAU),r1:rr(-.9,.9),r2:rr(.5,1.15)*pick([-1,1]),sz:rr(.85,1.2),sd:i*13+5};
  if(sw){a.x=rr(-4,4);a.z=rr(-3,4.5);a.a0=i/70*TAU*5.17;a.rad=lerp(.42,1.5,Math.pow(R(),.8));a.om=lerp(.95,.55,(a.rad-.42)/1.1);a.yb=rr(1.15,2.75);a.yf=rr(.3,.9);a.dl=rr(0,1.3)}pages.push(a)}
const PH=9;
function pagePos(a,t){let y=((a.y-a.v*t)%PH+PH)%PH,x=a.x+.28*Math.sin(t*.8+a.ph),z=a.z+.18*Math.cos(t*.7+a.p2),al=cl(y/.25)*cl((PH-y)/.6);
  if(a.sw){const y0=a.y%3.6+.1;y=y0-a.v*.25*t+.1*Math.sin(t+a.ph);al=1;const s=ease((t-2.2-a.dl)/4),R0=Math.max(.75,Math.hypot(a.x,a.z)),sp=Math.max(0,t-2.1),an=Math.atan2(a.x,-a.z)+a.om*(sp<2?sp*sp/4:sp-1),rd=Math.exp(lerp(Math.log(R0),Math.log(a.rad),s)),cz=-Math.cos(an);
    x=Math.sin(an)*rd+.12*(1-s)*Math.sin(t*.8+a.ph);z=cz*rd;const oy=lerp(a.yb,a.yf,(1-cz)/2)+.05*Math.sin(t*1.3+a.ph);y=lerp(Math.max(y,.06),oy,ease((t-2-a.dl)/3.2))}
  else if(a.z<.6&&Math.abs(a.x)<1.5)x+=(a.x<0?-1.3:1.3);
  return {x,y,z,al}}
function page(g,C,a,t,o,zoomK){const p=pr(C,o.x,o.y,o.z);if(p.D<1.5||o.al<=0)return;const b=.128*a.sz*lerp(1.5,1,zoomK)*p.s,w=b,h=b*1.36;if(p.x<-h||p.x>W+h||p.y<-h||p.y>H+h)return;
  const h0=pr(C,0,1.72,0),h1=pr(C,0,1.16,0),yy=cl(p.y,h0.y,h1.y),dd=Math.hypot(p.x-h0.x,(p.y-yy))/h0.s; // never hide face or heart
  const kf=ease((dd-.24-.5*h/h0.s)/.42),kb=lerp(ease((dd-.1)/.3),ease((dd-.2)/.25),cl(zoomK*2.2)),keep=lerp(kf,kb,ease((o.z+.25)/.5));
  const near=cl((1.9-p.D)/1),al=o.al*keep*(1-near)*lerp(1,.72,cl((p.D-14)/10));if(al<=.01)return;
  glow(g,p.x,p.y,h*1.65,[255,196,224],lerp(.16,.1,zoomK)*al*(a.burst?.6:1));
  const tw=Math.cos(t*a.r2+a.ph);catat(g,a,p.x,p.y,h,tw,al);const rot=a.r1+.35*Math.sin(t*.9+a.p2),sx=Math.sign(tw||1)*Math.max(.2,Math.abs(tw));
  g.save();g.globalAlpha=al;g.translate(p.x,p.y);g.rotate(rot);g.transform(sx,.22*Math.sin(t*a.r2+a.ph),0,.9+.1*Math.sin(t+a.ph),0,0);
  const q=g.createLinearGradient(-w/2,-h/2,w/2,h/2);q.addColorStop(0,'#f6f0fb');q.addColorStop(.6,'#eadff2');q.addColorStop(1,'#c9b6df');g.fillStyle=q;
  g.beginPath();g.moveTo(-w/2,-h/2);g.quadraticCurveTo(0,-h/2-h*.045,w/2,-h/2);g.quadraticCurveTo(w/2+w*.05,0,w/2,h/2);g.quadraticCurveTo(0,h/2-h*.05,-w/2,h/2);
  for(let i=1;i<9;i++)g.lineTo(-w/2+w*(((i*a.sd*7)%10)/10-.4)*.11,h/2-i*h/9);g.closePath();g.fill();
  if(h>15){g.strokeStyle='rgba(138,126,190,.5)';g.lineWidth=Math.max(.7,h*.013);g.lineCap='round';const n=h>60?8:5;for(let i=0;i<n;i++){const y=-h*.36+i*h*.74/(n-1),e=(i===n-1?.05:.36)-((i*a.sd)%5)*.02;g.beginPath();g.moveTo(-w*.34,y);if(h>60){const x1=w*e,N=14;for(let k=1;k<=N;k++){const u=k/N;if((k*3+i*5+a.sd)%7===0)g.moveTo(lerp(-w*.34,x1,u),y);else g.lineTo(lerp(-w*.34,x1,u),y+Math.sin(k*2.4+i*a.sd)*h*.012)}}else g.lineTo(w*e,y);g.stroke()}
    if(h>60){g.strokeStyle='rgba(244,120,165,.35)';g.beginPath();g.moveTo(-w*.39,-h*.45);g.lineTo(-w*.39,h*.44);g.stroke()}}
  g.restore()}
// ---------- rain ----------
const rain=Array.from({length:560},(_,i)=>({x:rr(-60,W+120),y:rr(0,2200),l:i%3,v:rr(.9,1.15)}));const rip=Array.from({length:320},()=>({x:rr(-13,13),z:rr(-7,11),ph:R(),v:rr(1.1,1.8)}));
function drops(g,t,l,a){const L=[34,58,96][l],V=[1050,1500,2100][l];g.strokeStyle=`rgba(176,200,255,${[.2,.24,.2][l]*a})`;g.lineWidth=[1.4,2,2.8][l];g.lineCap='round';g.beginPath();for(const d of rain)if(d.l===l){const y=(d.y+V*d.v*t)%2200-140,x=d.x-y*.07;g.moveTo(x,y);g.lineTo(x-L*.07,y+L)}g.stroke()}
function ripples(g,C,t){for(const r of rip){const u=(t*r.v+r.ph)%1,p=pr(C,r.x,0,r.z);if(p.D<1)continue;const q=p.s*.17*u+1;g.strokeStyle=`rgba(170,192,255,${.4*(1-u)})`;g.lineWidth=Math.max(1,p.s*.008);g.beginPath();g.ellipse(p.x,p.y,q,q*Math.max(.12,C.s),0,0,TAU);g.stroke()}}

// ---------- kilat, papan neon, ledakan halaman ----------
const flash=t=>{const a=t-3.75,b=t-4.02,f=x=>x<0?0:Math.exp(-x*7);return Math.min(1,f(a)*.8+f(b))};
const signs=[];for(let i=0;i<26;i++){const x=(i-12.5)*2.5+rr(-.5,.5);if(Math.abs(x)<1.4)continue;signs.push({x,y:rr(4.1,7.5),h:rr(1.5,3),c:pick([ROSE,ICE,[190,140,255],ROSE,CREAM]),ph:rr(0,TAU),b:R()<.35})}
function neon(g,C,t){for(const s of signs){const k=s.b?(Math.sin(t*17+s.ph)+Math.sin(t*7.3+s.ph*2)>-.75?1:.3):.9+.1*Math.sin(t*2+s.ph),z=SHOPZ-.35;wall(g,C,s.x-.3,s.x+.3,s.y,s.y+s.h,z,'#141d4c');wall(g,C,s.x-.2,s.x+.2,s.y+.12,s.y+s.h-.12,z,rgb(s.c,.28*k));
  for(let i=0;i<4;i++){const y=s.y+.3+i*(s.h-.5)/4;wall(g,C,s.x-.11,s.x+.11,y,y+(s.h-.5)/8,z,rgb(s.c,.95*k))}const p=pr(C,s.x,s.y+s.h/2,z);glow(g,p.x,p.y,p.s*2.3,s.c,.34*k);const r=pr(C,s.x,0,10.8);glow(g,r.x,r.y,p.s*.8,s.c,.2*k,p.s*2.6*Math.max(.25,C.s*1.6))}}
const BT=7.8,bq=Array.from({length:170},(_,i)=>({a:rr(0,TAU),e:rr(-.12,1.15),v:rr(3.2,9),ph:rr(0,TAU),sd:i*11+3,sz:rr(.8,1.3),r1:rr(-.9,.9),r2:rr(.8,1.8)*pick([-1,1]),p2:rr(0,TAU),burst:1}));
const bpos=(a,t)=>{const u=t-BT;if(u<0)return null;const r=.35+a.v*(1-Math.exp(-u*1.25)),c=Math.cos(a.e);return{x:Math.sin(a.a)*c*r,z:Math.cos(a.a)*c*r*.8,y:1.35+Math.sin(a.e)*r*.75-.12*u*u,al:cl(u*6)}};
function ring(g,C,t){for(const d of [0,.28]){const u=(t-BT-d)/1.7;if(u<=0||u>=1)continue;const r=.4+11*out(u),q=[];for(let i=0;i<=72;i++){const a=i/72*TAU,Z=Math.max(C.z+.8,Math.cos(a)*r);q.push(pr(C,Math.sin(a)*r,.02,Z))}
  g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';for(const [w,a] of [[90,.1],[36,.2],[9,.75]]){g.strokeStyle=rgb(d?ROSE:[214,206,255],a*(1-u)*(d?.7:1));g.lineWidth=w*(1-u*.5);g.beginPath();q.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x,p.y));g.stroke()}g.restore()}}

// ---------- frame ----------
const mk=()=>createCanvas(W,H),A=mk(),B=mk(),S=mk(),O=mk(),hf=createCanvas(W,H);const [a,b,sg,o,hg]=[A,B,S,O,hf].map(c=>c.getContext('2d'));
const Ob={c:O,g:o,w:W,h:H};
const clear=g=>{g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.clearRect(0,0,W,H)};
function blurTo(dst,src,r){if(r<.4){dst.drawImage(src,0,0);return}hg.globalCompositeOperation='copy';hg.filter=`blur(${r}px)`;hg.drawImage(src,0,0);hg.filter='none';dst.drawImage(hf,0,0)}
function crowdBlur(C,t,sel,shut,n){clear(b);for(let i=0;i<n;i++){clear(sg);crowd(sg,C,t+((i+.5)/n-.5)*shut/FPS,sel);b.globalCompositeOperation='lighter';b.globalAlpha=1/n;b.drawImage(S,0,0)}b.globalAlpha=1}
function frame(t){
  const C=cam(t),f=ease((t-2.8)/4.3),lift=ease((t-3.2)/2.4),shut=lerp(.5,1.7,ease((t-2.7)/1.2)),n=t<4?2:5;
  clear(a);city(a,C,t);neon(a,C,t);const fl=flash(t);if(fl>.01){a.globalCompositeOperation='lighter';a.fillStyle=`rgba(120,140,235,${.34*fl})`;a.fillRect(0,0,W,H);a.globalCompositeOperation='source-over'}
  for(const c of cars)if(c.dir<0)car(a,C,c,t);for(const [x,z] of lamps)if(z>10)lamp(a,C,x,z);
  crowd(a,C,t,z=>z>6.3);
  for(const c of cars)if(c.dir>0)car(a,C,c,t);for(const [x,z] of lamps)if(z>3&&z<10)lamp(a,C,x,z);
  ripples(a,C,t);ring(a,C,t);drops(a,t,0,1);
  const base=pr(C,0,0,0);
  glow(a,base.x,base.y,base.s*2.2,[196,206,255],.4,base.s*2.2*Math.max(.14,C.s));glow(a,base.x,base.y,base.s*1.1,ROSE,.3,base.s*1.1*Math.max(.14,C.s));
  clear(o);o.fillStyle='#070c24';o.fillRect(0,0,W,H);blurTo(o,A,f*4.5); // hanya kota dan kerumunan jauh yang sedikit kabur
  // dim the world, keep the character's surroundings
  o.fillStyle=`rgba(7,11,34,${.5*f})`;o.fillRect(0,0,W,H);clear(b);crowd(b,C,t,z=>z>0&&z<=6.3);if(f>0){b.globalCompositeOperation='source-atop';b.fillStyle=`rgba(7,11,34,${.46*f})`;b.fillRect(0,0,W,H);b.globalCompositeOperation='source-over'}o.drawImage(B,0,0);
  const mid=pr(C,0,1.3,0);glow(o,mid.x,mid.y,base.s*lerp(1.5,1.15,f),[150,166,245],.24);glow(o,mid.x,mid.y,base.s*lerp(.85,.95,f),ROSE,.2+.08*lift);
  drops(o,t,1,1-.45*f);
  const BU=ease((t-BT)/.25)*(1-ease((t-BT-.5)/1.6));if(BU>0){const m=pr(C,0,1.35,0);lightRays(o,m.x,m.y,1150,22,t,[190,150,245],.42*BU);glow(o,m.x,m.y,700,[150,90,200],.5*BU)}
  const L=pages.concat(bq).map(q=>[q,q.burst?bpos(q,t):pagePos(q,t)]).filter(q=>q[1]).sort((p,q)=>q[1].z-p[1].z);
  for(const [q,v] of L)if(v.z>=0)page(o,C,q,t,v,C.k);
  hero(o,C,t,lift);
  clear(b);crowd(b,C,t,z=>z<=0);
  if(f>0){b.globalCompositeOperation='source-atop';b.fillStyle=`rgba(7,11,34,${.6*f})`;b.fillRect(0,0,W,H)}o.drawImage(B,0,0);
  for(const [q,v] of L)if(v.z<0)page(o,C,q,t,v,C.k);
  for(const [x,z] of lamps)if(z<0)lamp(o,C,x,z);
  drops(o,t,2,1-.5*f);
  const V=o.createRadialGradient(960,540,520,960,540,1250);V.addColorStop(0,'rgba(4,7,24,0)');V.addColorStop(1,'rgba(4,7,24,.6)');o.fillStyle=V;o.fillRect(0,0,W,H);
  return Ob}
module.exports={suara(){const k=[{t:3.75,j:'kilat',k:.7},{t:4.02,j:'kilat',k:1},{t:BT,j:'ledakan',k:1},{t:.2,d:5.4,j:'gerak',k:.8},{t:4.6,d:3.6,j:'gerak',k:.6}];
  for(let i=2;i<5;i++){const t=(Math.PI/2+i*TAU)/2.6;if(Math.abs(t-BT)>.5)k.push({t,j:'detak',k:t>BT?1:.55+.15*(i-2)})}return k},frame:t=>{frame(Math.max(0,t));return {L:Ob,post:{bloom:.2,vig:.35}}}};
