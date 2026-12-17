// characters.js - DIBUAT OTOMATIS oleh ambil_karakter.py dari animasi/source/scene11.js versi vertikal. Jangan diubah langsung.
// Semua bentuk, proporsi, tebal garis, warna, wajah, dan gerak karakter di bawah ini adalah kode asli versi vertikal.
const W=1920,H=1080,TAU=Math.PI*2,XW=0,ZW=-3.4,Y0=0;
// kamera datar pengganti kamera 3D: C={px,py,s} = titik kaki di layar dan piksel per meter
const pr=(C,X,Y,Z)=>({x:C.px+X*C.s,y:C.py-Y*C.s,D:9,s:C.s});
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,s)=>a+(b-a)*s;
const ease=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)}, sine=x=>.5-.5*Math.cos(Math.PI*cl(x));
const mixc=(a,b,s)=>a.map((v,i)=>lerp(v,b[i],s)), rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const ROSE=[255,120,170], ICE=[170,196,255], CREAM=[255,232,205], FOG=[24,36,84];
function glow(g,x,y,rx,c,a,ry=rx){if(a<=.003||rx<1)return;g.save();g.globalCompositeOperation='lighter';g.translate(x,y);g.scale(1,ry/rx);
  const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,rgb(c,a));q.addColorStop(.25,rgb(c,a*.55));q.addColorStop(.55,rgb(c,a*.17));q.addColorStop(1,rgb(c,0));g.fillStyle=q;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore()}
const HK=1.9/611; // metres per unit of the original character rig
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
  const gl=P.gl||0,hx=shx*1.5+(P.item==='phone'?.04*fx:0)+.05*gl*fx,hyy=-1.62+bob+(P.item==='phone'?.03:0)+.035*gl;g.strokeStyle=rgb(hd);g.lineWidth=.1;g.beginPath();g.moveTo(shx,shy);g.lineTo(hx,hyy);g.stroke();
  g.fillStyle=rgb(hd);g.beginPath();g.arc(hx,hyy,.15,0,TAU);g.fill();
  g.fillStyle=rgb(dk);if(P.hat<.2){g.beginPath();g.arc(hx,hyy-.02,.158,Math.PI,TAU);g.fill();g.beginPath();g.arc(hx,hyy-.19,.04,0,TAU);g.fill()}else if(P.hat<.42){g.beginPath();g.arc(hx-fx*.04,hyy-.02,.165,Math.PI*.95,TAU*1.02);g.quadraticCurveTo(hx-fx*.1+.12,hyy+.2,hx-fx*.14,hyy+.22);g.fill()}else if(P.hat<.7){g.beginPath();g.arc(hx-fx*.03,hyy-.035,.155,Math.PI,TAU);g.fill()}
  if(P.item==='phone'){const h=arm(Math.PI,lt,bw*.8,[shx+(Math.abs(fx)>.4?.3*Math.sign(fx):.06),shy+.2]);g.fillStyle='#dfe9ff';g.save();g.translate(h[0],h[1]-.06);g.rotate(.25*fx);g.beginPath();g.roundRect(-.045,-.09,.09,.17,.02);g.fill();g.restore();glow(g,h[0],h[1]-.06,.42,[150,188,255],.62);glow(g,hx+.06*fx,hyy+.03,.2,[170,200,255],.4)}
  else if(P.item==='umb'){const h=arm(Math.PI,lt,bw*.8,[shx+.14*Math.sign(fx||1),shy+.22]),ux=h[0]-.03,uy=-1.98+bob,u=mixc(P.ucol,FOG,fog);g.strokeStyle=rgb(dk);g.lineWidth=.03;g.beginPath();g.moveTo(h[0],h[1]+.1);g.lineTo(ux,uy-.3);g.stroke();
    const w=.56;g.beginPath();g.moveTo(ux-w,uy);g.bezierCurveTo(ux-w*.85,uy-.48,ux+w*.85,uy-.48,ux+w,uy);for(let i=0;i<4;i++){const a=ux+w-(i+.5)*w/2,b=ux+w-(i+1)*w/2;g.quadraticCurveTo(a,uy-.09,b,uy)}g.closePath();const q=g.createLinearGradient(0,uy-.38,0,uy);q.addColorStop(0,rgb(mixc(u,ICE,.3)));q.addColorStop(1,rgb(u));g.fillStyle=q;g.fill();
    g.strokeStyle=rgb(mixc(u,[12,18,50],.3),.6);g.lineWidth=.014;for(const k of [-.5,0,.5]){g.beginPath();g.moveTo(ux,uy-.36);g.quadraticCurveTo(ux+k*w*.9,uy-.3,ux+k*w,uy-.02);g.stroke()}}
  else if(P.item==='bag'){const h=arm(Math.PI,lt,bw*.8);g.strokeStyle=rgb(lt);g.lineWidth=.02;g.beginPath();g.arc(h[0],h[1]+.07,.07,Math.PI,TAU);g.stroke();g.fillStyle=rgb(P.coat>.6?mixc([150,84,128],FOG,fog):mixc(c,ICE,.3));g.beginPath();g.roundRect(h[0]-.13,h[1]+.06,.26,P.coat>.6?.28:.2,.035);g.fill()}
  else arm(Math.PI,lt,bw*.8);
  g.restore()}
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
  g.strokeStyle='#9d95dc';g.lineWidth=4.6;for(const k of [-23,23]){g.beginPath();g.arc(hx+k+(C.look||0),hy+ey-4,12.5,Math.PI*.15,Math.PI*.85);g.stroke()}
  const hb=1+.05*Math.sin(t*2.6)+.07*lift,yy=sh+60;g.save();g.translate(0,yy);g.scale(hb,hb);
  const q=g.createLinearGradient(0,-24,0,28);q.addColorStop(0,'#ff9cc2');q.addColorStop(1,'#f4639b');g.fillStyle=q;g.beginPath();g.moveTo(0,27);g.bezierCurveTo(-42,-2,-27,-33,-3,-17);g.quadraticCurveTo(0,-14,3,-17);g.bezierCurveTo(27,-33,42,-2,0,27);g.fill();
  g.fillStyle='rgba(255,235,243,.75)';g.beginPath();g.ellipse(-11,-10,5,3.4,-.6,0,TAU);g.fill();g.restore();g.restore();
  glow(g,p.x,p.y-(1548-yy)*s,s*lerp(64,92,lift),ROSE,.27+.05*Math.sin(t*2.6));
}
const HEART=(g,s)=>{g.beginPath();g.moveTo(0,.9*s);g.bezierCurveTo(-1.4*s,-.07*s,-.9*s,-1.1*s,-.1*s,-.57*s);g.quadraticCurveTo(0,-.47*s,.1*s,-.57*s);g.bezierCurveTo(.9*s,-1.1*s,1.4*s,-.07*s,0,.9*s);g.fill()};
const at=(g,C,X,Y,Z,fn)=>{const p=pr(C,X,Y,Z);if(p.D<.4)return;g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);g.lineCap=g.lineJoin='round';fn(g,p);g.restore()};
const st=(g,w,c,pts)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.stroke()};
const rrct=(g,c,x,y,w,h,r)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const disc=(g,c,x,y,rx,ry=rx,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill()};
const lids=(g,c,x,y,d,r,w)=>{g.strokeStyle=c;g.lineWidth=w;for(const k of[-d,d]){g.beginPath();g.arc(x+k,y,r,.45,2.7);g.stroke()}};
function adult(g,m,t){ // m: mother; feet at 0,0
  const sw=Math.sin(t*1.5)*.012,d=m?1:-1,sk=m?'#f0b48c':'#d99a74',c1=m?'#c9675f':'#8a5a5e',c2=m?'#a24c54':'#6c4450',hr=m?'#8c4a46':'#7d4b42',sh=m?-1.27:-1.36,hy=m?-1.47:-1.57,lg=m?'#8d4450':'#4d3348';
  st(g,.1,lg,[[-.07,-.75],[-.08,-.03]]);st(g,.1,lg,[[.07,-.75],[.08,-.03]]);st(g,.08,'#3c2438',[[-.08,-.03],[-.08+d*.07,-.03]]);st(g,.08,'#3c2438',[[.08,-.03],[.08+d*.07,-.03]]);
  const G=g.createLinearGradient(0,sh,0,-.4);G.addColorStop(0,c1);G.addColorStop(1,c2);g.fillStyle=G;g.beginPath();g.moveTo(-.1+sw,sh-.05);g.quadraticCurveTo(-.19+sw,sh,-.19+sw,sh+.15);g.lineTo(m?-.25:-.18,m?-.42:-.66);g.quadraticCurveTo(0,m?-.37:-.62,m?.25:.18,m?-.42:-.66);g.lineTo(.19+sw,sh+.15);g.quadraticCurveTo(.19+sw,sh,.1+sw,sh-.05);g.fill();
  const hx=d*.06+sw*1.5;if(m){disc(g,hr,hx-.11,hy-.1,.085);disc(g,hr,hx-.02,hy-.015,.165)}
  st(g,.09,sk,[[sw,sh+.02],[hx,hy+.1]]);disc(g,sk,hx,hy,.15);g.fillStyle=hr;g.beginPath();if(m){g.arc(hx-.01,hy-.03,.157,Math.PI*.82,TAU*.985);g.quadraticCurveTo(hx+.02,hy-.04,hx-.14,hy+.08)}else{g.arc(hx,hy-.03,.155,Math.PI*.98,TAU*1.02);g.quadraticCurveTo(hx+.04,hy-.09,hx-.155,hy+.0)}g.fill();
  lids(g,'#6b3640',hx+d*.035,hy+.035,.048,.026,.013);g.strokeStyle='#8a3f4c';g.lineWidth=.013;g.beginPath();g.arc(hx+d*.035,hy+.062,.034,.5,2.64);g.stroke();disc(g,'rgba(240,120,120,.3)',hx+d*.035-.085,hy+.07,.024);disc(g,'rgba(240,120,120,.3)',hx+d*.035+.085,hy+.07,.024)}
function family(g,C,t){const x=XW,z=ZW+3.4,bob=.012*Math.sin(t*1.5);at(g,C,x,Y0,z,g=>{
    disc(g,'rgba(40,14,28,.35)',0,0,.62,.07);g.save();g.translate(.27,0);adult(g,0,t);g.restore();g.save();g.translate(-.25,0);adult(g,1,t+.4);g.restore();
    st(g,.085,'#7c5058',[[.43,-1.27],[.47,-1.02],[.2,-.95+bob]]); // father's arm
    g.save();g.translate(0,-1.05+bob);g.rotate(-.12+.03*Math.sin(t*1.5)); // newborn main character
    const G=g.createLinearGradient(0,-.12,0,.12);G.addColorStop(0,'#fff');G.addColorStop(1,'#dfe3fb');g.fillStyle=G;g.beginPath();g.ellipse(.08,.015,.17,.075,.1,0,TAU);g.fill();const k=Math.sin(t*2.3)*.03;st(g,.035,'#fff',[[.2,.0],[.27,-.05+k]]);st(g,.035,'#f2f4ff',[[.19,.04],[.28,.02-k]]);st(g,.032,'#fff',[[.02,-.04],[.06,-.13-k*1.5]]);disc(g,'#fff',.06,-.135-k*1.5,.02);
    disc(g,'#fff',-.11,-.045,.1);lids(g,'#9d95dc',-.1,-.04,.036,.02,.011);g.fillStyle='#f4639b';g.save();g.translate(.06,.005);HEART(g,.045*(1+.08*Math.sin(t*3)));g.restore();g.restore();
    st(g,.085,'#d4756b',[[-.4,-1.17],[-.42,-.95],[.0,-.93+bob]]);disc(g,'#f0b48c',.02,-.93+bob,.045);disc(g,'#d99a74',.19,-.95+bob,.045)});
  const p=pr(C,x-.02,Y0+1.07,z);glow(g,p.x,p.y,p.s*.5,[255,236,228],.16);glow(g,p.x+.06*p.s,p.y,p.s*.26,ROSE,.16)}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let NIGHT=0;const tc=(h,k=1)=>rgb(mixc(typeof h==='string'?hex(h):h,[46,64,136],NIGHT*k)); // cools the friends' colours at night
const FR={
 bun:{top:'#d9786c',bot:'#6b4468',hair:'#6e3f45',skin:'#f0b792',st:'bun'},
 cap:{top:'#7f8fc4',bot:'#4a4374',hair:'#4d3550',skin:'#d9a07c',st:'cap',capc:'#d56b86'},
 long:{top:'#b58ac0',bot:'#5a4778',hair:'#5c3550',skin:'#f2c09c',st:'long'},
 tall:{top:'#d9a066',bot:'#4d4470',hair:'#5a3c48',skin:'#c98f70',st:'glasses'},
 curl:{top:'#c46a88',bot:'#52467a',hair:'#7a4450',skin:'#e6ab88',st:'curly'}};
function fig(g,f,o,t){ // feet at 0,0; o: h,d(facing -1..1),v(walk),ph,L,R(hands),laugh,top,long(coat)
  const d=o.d||0,ph=(o.ph||0)+TAU*(o.v||0)*t/1.4,wk=o.v?1:0,lb=o.laugh?Math.abs(Math.sin(t*7+(o.ph||0)))*.022:0,bob=wk?-.025*Math.abs(Math.sin(ph)):0;
  g.save();g.scale(o.h||1,o.h||1);g.fillStyle='rgba(20,10,36,.35)';g.beginPath();g.ellipse(0,0,.27,.045,0,0,TAU);g.fill();g.translate(0,-lb);
  const hy=-.8+bob,sh=-1.27+bob,sk=tc(f.skin,.75),top=tc(o.top||f.top),bot=tc(o.bot||f.bot),hr=tc(f.hair),dk=tc(mixc(hex(o.top||f.top),[40,24,60],.35));
  const leg=(q,s)=>{const a=wk?Math.cos(ph+q)*.3*(d||1):0,l=wk?Math.max(0,-Math.sin(ph+q))*.12:0,x=s*.085+a,y=-l+lb;st(g,.1,s<0?tc(mixc(hex(o.bot||f.bot),[24,16,48],.25)):bot,[[s*.07,hy],[(s*.07+x)/2+(wk?(d||1)*(.05+l):0),(hy+y)/2-l*.3],[x,y-.04]]);st(g,.085,tc('#2c2148'),[[x,y-.035],[x+(d||s*.5)*.07,y-.035]])};
  const arm=(s,H,q,c)=>{const a=wk?Math.cos(ph+q)*.2*(d||1):0,h=H||[s*.2+a,hy+.04],e=H&&H[2]!==undefined?[H[2],H[3]]:[(s*.15+h[0])/2+s*.06,(sh+.04+h[1])/2+.06];st(g,.08,c,[[s*.14,sh+.06],e,[h[0],h[1]]]);disc(g,sk,h[0],h[1],.042)};
  if(f.st==='long'){g.fillStyle=hr;g.beginPath();g.roundRect(d*.05-.165,sh-.28,.33,.5,.14);g.fill()}
  leg(Math.PI,-1);leg(0,1);if(!o.frontArms)arm(-1,o.L,0,dk);
  const w=.175,hem=o.long?hy+.34:hy+.06,G=g.createLinearGradient(0,sh,0,hem);G.addColorStop(0,top);G.addColorStop(1,dk);g.fillStyle=G;g.beginPath();g.moveTo(-.09,sh-.05);g.quadraticCurveTo(-w,sh-.03,-w,sh+.13);g.lineTo(-w*(o.long?1.2:1),hem);g.quadraticCurveTo(0,hem+.04,w*(o.long?1.2:1),hem);g.lineTo(w,sh+.13);g.quadraticCurveTo(w,sh-.03,.09,sh-.05);g.fill();
  if(o.tie){g.fillStyle=tc('#e8e2f4',.3);g.beginPath();g.moveTo(-.07,sh-.05);g.lineTo(.07,sh-.05);g.lineTo(0,sh+.18);g.fill();st(g,.03,tc('#d56b86',.4),[[0,sh],[0,sh+.2]])}
  if(o.strap){st(g,.035,tc('#4a4374'),[[-.1,sh-.03],[-.11,sh+.3]]);st(g,.035,tc('#4a4374'),[[.1,sh-.03],[.11,sh+.3]])}
  const tl=o.laugh?.07*Math.sin(t*3.4+(o.ph||0)):0,hx=d*.05+(o.hx||0);g.save();g.translate(hx,-1.47+bob+(o.hy||0));g.rotate(tl+(o.tilt||0));st(g,.08,sk,[[-hx*.6,.2],[0,.1]]);
  if(f.st==='bun')disc(g,hr,-d*.03,-.17,.075);if(f.st==='curly')for(let i=0;i<9;i++){const a=Math.PI*(.95+i*.138);disc(g,hr,.145*Math.cos(a),-.02+.14*Math.sin(a),.065)}
  disc(g,sk,0,0,.15);const ex=d*.04;
  g.fillStyle=hr;if(f.st==='cap'){g.beginPath();g.arc(0,-.02,.155,Math.PI,TAU);g.fill();g.fillStyle=tc(f.capc,.6);g.beginPath();g.arc(0,-.035,.162,Math.PI,TAU);g.fill();g.beginPath();g.roundRect(d<0?-.27:-.05,-.065,.32,.04,.02);g.fill()}
  else if(f.st==='glasses'){g.beginPath();g.arc(0,-.03,.155,Math.PI*.97,TAU*1.015);g.quadraticCurveTo(.02,-.12,-.1,-.07);g.lineTo(-.153,-.015);g.fill()}
  else if(f.st==='curly'){for(let i=0;i<5;i++)disc(g,hr,-.11+i*.055,-.1-.02*(i%2),.045)}
  else{g.beginPath();g.arc(0,-.02,.156,Math.PI*.93,TAU*1.035);g.quadraticCurveTo(.06,-.02,.0,-.1);g.quadraticCurveTo(-.06,-.02,-.152,.02);g.fill()}
  const ink=tc('#5a2f45',.5);lids(g,ink,ex,.025,.052,.027,.014);if(f.st==='glasses'){g.strokeStyle=ink;g.lineWidth=.012;for(const k of[-.056,.056]){g.beginPath();g.arc(ex+k,.03,.045,0,TAU);g.stroke()}}
  disc(g,'rgba(240,110,120,.28)',ex-.09,.065,.024);disc(g,'rgba(240,110,120,.28)',ex+.09,.065,.024);
  if(o.laugh){g.fillStyle=ink;g.beginPath();g.ellipse(ex,.065,.042,.036+.012*Math.sin(t*9+(o.ph||0)),0,0,Math.PI);g.fill()}else{g.strokeStyle=ink;g.lineWidth=.013;g.beginPath();if(o.plain){g.moveTo(ex-.022,.085);g.lineTo(ex+.022,.085)}else g.arc(ex,.06,.035,.5,2.64);g.stroke()}
  g.restore();if(o.frontArms)arm(-1,o.L,0,dk);arm(1,o.R,Math.PI,top);if(o.after)o.after(g,bob);g.restore()}
function heroFig(g,p,t,o){const s=p.s*HK*(o.h||1);g.save();g.translate(p.x,p.y);g.scale(s,s);g.translate(0,-1548);g.lineCap=g.lineJoin='round';const jb=o.laugh?Math.abs(Math.sin(t*7+1))*8:Math.sin(t*1.7)*1.6;g.translate(0,-jb);
  const li=o.lift||0,hx=0,hy=lerp(1019,996,li),ey=lerp(27,-2,li),sh=1080;
  if(o.bag){const b=g.createLinearGradient(0,1080,0,1260);b.addColorStop(0,'#c45f88');b.addColorStop(1,'#8a4574');g.fillStyle=b;g.beginPath();g.roundRect(-62,1078,124,170,34);g.fill();g.fillStyle='#e58aa8';g.beginPath();g.roundRect(-50,1190,100,40,14);g.fill()}
  const G=g.createLinearGradient(0,940,0,1560);G.addColorStop(0,o.sky?'#e2f3ff':o.lav?'#e6d9ff':'#ffffff');G.addColorStop(.62,o.sky?'#b4dcff':o.lav?'#ccb6fb':o.warm?'#fff3ee':'#f1f3ff');G.addColorStop(1,o.sky?'#7fb6ee':o.lav?'#a68be6':o.warm?'#f6d6d0':'#cfd8fb');
  const ln=(w,q)=>{g.strokeStyle=G;g.lineWidth=w;g.beginPath();q.forEach((a,i)=>g[i?'lineTo':'moveTo'](...a));g.stroke()},cv=(w,a,b,c)=>{g.strokeStyle=G;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.stroke()};
  {const wk=o.wk||0,dr=o.dir||1;for(const k of[-1,1]){const q=(o.ph||0)+(k<0?Math.PI:0),a=Math.cos(q)*36*dr*wk,l=Math.max(0,-Math.sin(q))*17*wk,x=k*15*(1-.7*wk)+a;ln(15,[[k*6,1288],[k*lerp(12,5,wk)+a*.5+dr*(5+l*.6)*wk,1420-l*.4],[x,1541+jb-l]]);ln(13,[[x,1542+jb-l],[x+lerp(k*7,dr*9,wk),1543+jb-l]])}}ln(26,[[0,hy+40],[0,sh+10]]);
  g.fillStyle=G;g.beginPath();g.roundRect(-17,sh-12,34,1302-sh+12,16);g.fill();g.beginPath();g.moveTo(-9,sh-5);g.lineTo(9,sh-5);g.quadraticCurveTo(22,sh+14,30,sh+38);g.lineTo(17,sh+62);g.lineTo(-17,sh+62);g.lineTo(-30,sh+38);g.quadraticCurveTo(-22,sh+14,-9,sh-5);g.fill();
  if(o.bag){g.strokeStyle='#b5527e';g.lineWidth=9;for(const k of[-1,1]){g.beginPath();g.moveTo(k*12,sh-8);g.quadraticCurveTo(k*34,sh+30,k*26,sh+96);g.stroke()}}
  const arms=(only)=>{for(const[k,e,h]of[[-1,o.eL||[-44,1192],o.hL||[-48,1283]],[1,o.eR||[44,1192],o.hR||[48,1283]]]){if(!only){cv(14,[k*9,sh+2],[(k*9+e[0])/2+k*12,(sh+e[1])/2],e);ln(14,[e,h])}g.fillStyle=G;g.beginPath();g.arc(h[0],h[1],11,0,TAU);g.fill()}};
  arms();
  g.fillStyle='rgba(150,160,215,.25)';g.beginPath();g.ellipse(0,hy+64,13,9,0,0,TAU);g.fill();
  g.save();g.translate(0,hy+60);g.rotate(o.laugh?.07*Math.sin(t*3.4):0);g.translate(0,-hy-60);const F=g.createRadialGradient(-14,hy-18,6,0,hy,66);F.addColorStop(0,o.sky?'#f0f9ff':o.lav?'#f2eaff':'#fff');F.addColorStop(.75,o.sky?'#cfe9ff':o.lav?'#dccbff':'#fcfbff');F.addColorStop(1,o.sky?'#97c9f7':o.lav?'#bfa4f5':o.warm?'#ffe6dc':'#e6eaff');g.fillStyle=F;g.beginPath();g.arc(0,hy,62,0,TAU);g.fill();
  g.strokeStyle=o.sky?'#4d7fc0':o.lav?'#7a5cc2':'#9d95dc';g.lineWidth=4.6;for(const k of[-23,23]){g.beginPath();if(o.laugh)g.arc(k,hy+ey+9,12.5,Math.PI*1.15,Math.PI*1.85);else g.arc(k+(o.look||0),hy+ey-4,12.5,Math.PI*.15,Math.PI*.85);g.stroke()}
  if(o.smile&&!o.laugh){g.lineWidth=4;g.beginPath();g.arc(o.look||0,hy+ey+6,14,Math.PI*.2,Math.PI*.8);g.stroke();g.fillStyle='rgba(255,140,175,.3)';for(const k of[-36,36]){g.beginPath();g.ellipse((o.look||0)+k,hy+ey+12,8,5,0,0,TAU);g.fill()}}
  if(o.laugh){g.fillStyle='#9a6fae';g.beginPath();g.ellipse(0,hy+20,15,15+3*Math.sin(t*9),0,0,Math.PI);g.fill();g.fillStyle='rgba(255,130,170,.35)';for(const k of[-38,38]){g.beginPath();g.ellipse(k,hy+16,9,6,0,0,TAU);g.fill()}}g.restore();
  if(!o.lav&&!o.sky){g.save();g.translate(0,sh+60);const dk=o.dim||0,hb=1+.06*Math.sin(t*2.6);g.scale(hb,hb);const q=g.createLinearGradient(0,-24,0,28);q.addColorStop(0,rgb(mixc([255,156,194],[196,134,176],dk)));q.addColorStop(1,rgb(mixc([244,99,155],[156,88,140],dk)));g.fillStyle=q;HEART(g,30);g.fillStyle='rgba(255,235,243,.75)';g.beginPath();g.ellipse(-11,-10,5,3.4,-.6,0,TAU);g.fill();g.restore()}
  if(o.mid)o.mid(g);if(o.armsLast)arms(1);g.restore();glow(g,p.x,p.y-(1548-sh-60)*s,s*70,o.sky?[150,205,255]:o.lav?[190,160,255]:ROSE,o.lav||o.sky?.12:.26*(1-.75*(o.dim||0)))}
function adultFriend(g,C,a,t){const X=a.x(t),Z=a.z(t),p=pr(C,X,0,Z);if(p.D<1.1)return;NIGHT=a.malam??.3;g.save();g.globalAlpha*=cl((p.D-1.1)/.7);glow(g,p.x,p.y-p.s*1.1,p.s*.7,[255,170,170],.1);at(g,C,X,0,Z,g=>{
    if(a.pr==='umb'){st(g,.028,tc('#4a4374'),[[.16,-1.0],[.1,-2.0]]);g.fillStyle=tc(a.payung||'#c46a98');g.beginPath();g.moveTo(-.48,-1.8);g.bezierCurveTo(-.4,-2.2,.6,-2.2,.68,-1.8);for(let i=0;i<4;i++)g.quadraticCurveTo(.68-(i+.5)*.29,-1.88,.68-(i+1)*.29,-1.8);g.fill()}
    fig(g,a.f,{...a.o,d:a.d,v:a.v},t);
    if(a.pr==='stroller'){g.translate(-.72,0);const wb=t*3;for(const x of[-.24,.2]){g.strokeStyle='#8ea4e2';g.lineWidth=.035;g.beginPath();g.arc(x,-.13,.11,0,TAU);g.stroke();st(g,.012,tc('#c9d4ff'),[[x-.1*Math.cos(wb),-.13-.1*Math.sin(wb)],[x+.1*Math.cos(wb),-.13+.1*Math.sin(wb)]])}st(g,.03,tc('#c9d4ff'),[[-.24,-.14],[.1,-.46]]);st(g,.03,tc('#c9d4ff'),[[.2,-.14],[-.12,-.46]]);st(g,.035,tc('#c9d4ff'),[[.16,-.5],[.34,-.9]]);g.fillStyle=tc('#8c5f9e');g.beginPath();g.moveTo(-.36,-.62);g.lineTo(.24,-.62);g.quadraticCurveTo(.2,-.36,-.05,-.36);g.quadraticCurveTo(-.32,-.36,-.36,-.62);g.fill();disc(g,tc('#f2c09c',.6),-.14,-.67,.085);lids(g,tc('#5a2f45'),-.15,-.665,.03,.016,.01);g.fillStyle=tc('#d58ab0');g.beginPath();g.moveTo(-.02,-.62);g.lineTo(.26,-.62);g.arc(-.02,-.62,.28,0,-Math.PI*.55,true);g.closePath();g.fill()}
    if(a.pr==='phone'){rrct(g,'#dfe9ff',.13,-1.6,.045,.14,.015);rrct(g,tc('#6a4a66'),-.33,-.74,.27,.2,.03);st(g,.02,tc('#6a4a66'),[[-.24,-.74],[-.24,-.79],[-.15,-.79],[-.15,-.74]])}
    if(a.pr==='cup'){rrct(g,tc('#f0e2ea',.4),.08,-1.16,.085,.13,.02);rrct(g,tc('#d56b86',.4),.075,-1.17,.095,.03,.01)}});g.restore();NIGHT=0}
const gl=(g,x,y,r,c,a,ry=r)=>{g.save();g.scale(.01,.01);glow(g,x*100,y*100,r*100,c,a,ry*100);g.restore()};
const walkP=(ph,d,o={})=>{const a=Math.cos(ph)*.2*d,b=-a,l=Math.max(0,-Math.sin(ph))*.08,m=Math.max(0,Math.sin(ph))*.08,y=-.02*Math.abs(Math.sin(ph));return {hip:[0,-.8+y],neck:[.03*d,-1.44+y],head:[.05*d,-1.69+y],ex:.05*d,rl:[[a*.5+.05*d,-.42-l*.5],[a,-.02-l]],ll:[[b*.5+.05*d,-.42-m*.5],[b,-.02-m]],ra:[[.13-a*.4,-1.1],[.12-a,-.86]],la:[[-.13+a*.4,-1.1],[-.12+a,-.86]],...o}};
const lp=(a,b,k)=>a.map((v,i)=>Array.isArray(v)?lp(v,b[i],k):lerp(v,b[i],k));
const mixP=(A,B,k)=>{const o={};for(const n of['hip','neck','head','ll','rl','la','ra'])o[n]=lp(A[n],B[n],k);o.ht=lerp(A.ht||0,B.ht||0,k);o.ex=lerp(A.ex||0,B.ex||0,k);return o};
const flick=t=>cl(.82+.18*Math.sin(t*7.3)*Math.sin(t*3.1+1)+.16*Math.sin(t*17)*Math.sin(t*1.9));
function me6(g,p,t,o={}){const u=HK,G=g.createLinearGradient(0,-1.8,0,0);G.addColorStop(0,o.pal?o.pal[0]:o.ref?'#dfe3fb':'#ffffff');G.addColorStop(.6,o.pal?o.pal[1]:o.ref?'#c5cdf2':'#f1f3ff');G.addColorStop(1,o.pal?o.pal[2]:o.ref?'#a3b0e4':'#cfd8fb');const B_=o.pal?o.pal[3]:o.ref?'#b3bdea':'#d9def8';
  g.lineCap=g.lineJoin='round';const limb=(w,c,a,q)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);if(q.length===2){const m=[(a[0]+q[0][0])/2+(q[0][0]-a[0])*.12,(a[1]+q[0][1])/2];g.quadraticCurveTo(...m,...q[0]);g.lineTo(...q[1])}else q.forEach(v=>g.lineTo(...v));g.stroke()};
  const foot=(q,c)=>{const f=q[q.length-1];if(p.nf)return;g.strokeStyle=c;g.lineWidth=13*u;g.beginPath();g.moveTo(...f);g.lineTo(f[0]+(p.fd||0)*.03+(p.fd?0:Math.sign(f[0]-p.hip[0])*.02),f[1]);g.stroke()};
  const arm=(q,c)=>{limb(14*u,c,p.neck,q);disc(g,c,...q[q.length-1],11*u)};
  limb(15*u,B_,p.hip,p.ll);foot(p.ll,B_);if(!p.af&&!p.lf)arm(p.la,B_);limb(15*u,G,p.hip,p.rl);foot(p.rl,G);
  const dx=p.hip[0]-p.neck[0],dy=p.hip[1]-p.neck[1],L=Math.hypot(dx,dy),a=Math.atan2(dy,dx)-Math.PI/2;g.strokeStyle=G;g.lineWidth=26*u;g.beginPath();g.moveTo(...p.neck);g.lineTo(...p.head);g.stroke();
  g.save();g.translate(...p.neck);g.rotate(a);{const T_=g.createLinearGradient(0,-.1,0,.85);T_.addColorStop(0,o.pal?o.pal[4]:o.ref?'#d3d9f7':'#fdfdff');T_.addColorStop(1,o.pal?o.pal[5]:o.ref?'#b9c4ee':'#e4e8fd');g.fillStyle=T_}g.beginPath();g.roundRect(-17*u,-12*u,34*u,L+26*u,16*u);g.fill();g.beginPath();g.moveTo(-9*u,-5*u);g.lineTo(9*u,-5*u);g.quadraticCurveTo(22*u,14*u,30*u,38*u);g.lineTo(17*u,62*u);g.lineTo(-17*u,62*u);g.lineTo(-30*u,38*u);g.quadraticCurveTo(-22*u,14*u,-9*u,-5*u);g.fill();g.restore();
  g.save();g.translate(...p.head);g.rotate(p.ht||0);const F=g.createRadialGradient(-14*u,-18*u,6*u,0,0,66*u);F.addColorStop(0,o.pal?o.pal[6]:o.ref?'#eceffd':'#ffffff');F.addColorStop(.75,o.pal?o.pal[7]:o.ref?'#d7ddf7':'#fbfbff');F.addColorStop(1,o.pal?o.pal[8]:o.ref?'#aeb9ea':'#e0e5fd');g.fillStyle=F;g.beginPath();g.arc(0,0,62*u,0,TAU);g.fill();if(o.turn)g.clip();
  const e=p.ex||0,ink=o.pal?o.pal[9]:o.ref?'#7f78c6':'#9d95dc',ey=o.ey??.02;g.strokeStyle=ink;g.lineWidth=4.6*u;for(const k of[-1,1]){g.beginPath();if(o.laugh)g.arc(e+k*23*u,ey+13*u,12.5*u,Math.PI*1.15,Math.PI*1.85);else g.arc(e+k*23*u,ey,12.5*u,Math.PI*.15,Math.PI*.85);g.stroke();if(o.sad){g.beginPath();g.moveTo(e+k*36*u,ey-.048);g.lineTo(e+k*14*u,ey-.07);g.lineWidth=3.2*u;g.stroke();g.lineWidth=4.6*u}}
  if(o.tears){g.lineWidth=.016;for(const k of[-1,1]){const x=e+k*25*u;g.strokeStyle=`rgba(120,180,255,${.55*o.tears})`;g.beginPath();g.moveTo(x,ey+.04);g.quadraticCurveTo(x+k*.012,ey+.09,x+k*.004,ey+.15);g.stroke();const q=(t*.7+(k>0?.45:0))%1;disc(g,`rgba(190,222,255,${o.tears*(1-q*.4)})`,x+k*.006,ey+.04+q*.115,.013,.018)}}
  const m=o.mouth??0;g.strokeStyle=ink;g.lineWidth=4.2*u;g.beginPath();if(o.laugh){g.fillStyle='#9a6fae';g.ellipse(e,ey+26*u,15*u,(15+3*Math.sin(t*9))*u,0,0,Math.PI);g.fill();g.fillStyle='rgba(255,130,170,.35)';for(const k of[-38,38]){g.beginPath();g.ellipse(e+k*u,ey+22*u,9*u,6*u,0,0,TAU);g.fill()}g.beginPath()}else if(o.mouth===null){}else if(m>0)g.arc(e,ey+.075-.03*m,.02+.034*m,Math.PI*(.5-.33*m),Math.PI*(.5+.33*m));else if(m<0)g.arc(e,ey+.105-.03*m+.0,.04,Math.PI*(1.5+.28*m),Math.PI*(1.5-.28*m));else{g.moveTo(e-.02,ey+.085);g.lineTo(e+.02,ey+.085)}g.stroke();g.restore();
  const dm=o.dim??flick(t),hx=lerp(p.neck[0],p.hip[0],60/210),hy=lerp(p.neck[1],p.hip[1],60/210);if(!o.noheart){g.save();g.translate(hx,hy);g.rotate(a);const h=1+.04*Math.sin(t*2.1);g.scale(h*(o.hs??1),h);const q=g.createLinearGradient(0,-.07,0,.09);q.addColorStop(0,rgb(mixc([255,156,194],[158,122,170],dm)));q.addColorStop(1,rgb(mixc([244,99,155],[112,74,130],dm)));g.fillStyle=q;HEART(g,30*u);disc(g,`rgba(255,235,243,${.6-.4*dm})`,-11*u,-10*u,5*u,3.4*u,-.6);g.restore();gl(g,hx,hy,.26,ROSE,.4*(1-dm)*(o.ref?.4:1))}
  if(p.af||p.lf)arm(p.la,p.lf?G:G);arm(p.ra,G)}
function sit(g,t,o){const u=1,e=o.ex,m=o.mouth,ey=o.ey,ink='#9d95dc';{g.scale(HK,HK);const br=Math.sin(t*1.5)*2.2; // the "hugging knees" pose, facing the window
    g.fillStyle='rgba(4,6,22,.5)';g.beginPath();g.ellipse(45,2,130,13,0,0,TAU);g.fill();const G=g.createLinearGradient(0,-340,0,10);G.addColorStop(0,'#fff');G.addColorStop(.65,'#eff2ff');G.addColorStop(1,'#c6d0f8');
    const ln=(w,q,c=G)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();q.forEach((a,i)=>g[i?'lineTo':'moveTo'](...a));g.stroke()},nx=8,ny=-196+br;
    ln(15,[[-18,-18],[96,-142],[120,-8],[140,-7]],'#b9c3ee');
    g.strokeStyle=G;g.lineWidth=34;g.beginPath();g.moveTo(-20,-22);g.quadraticCurveTo(-38,-110,nx-4,ny+20);g.stroke();ln(24,[[nx,ny+14],[34,-246+br]]);
    ln(16,[[-16,-16],[84,-150],[104,-8],[126,-7]]);
    const lengan=()=>{g.strokeStyle=G;g.lineWidth=14;g.beginPath();g.moveTo(nx-6,ny+26);g.quadraticCurveTo(...o.c,...o.m);g.lineTo(...o.h);g.stroke();g.fillStyle=G;g.beginPath();g.arc(...o.h,11,0,TAU);g.fill()};lengan();
    g.save();g.translate(-6,-140+br*.7);g.rotate(.2);g.fillStyle=rgb(mixc([244,99,155],[112,74,130],o.dim));HEART(g,24*(1+.04*Math.sin(t*2.2)));g.restore();
    g.save();g.translate(56+o.dx,-270+br+o.dy);g.rotate(o.ht);const hx=0,hy=0,F=g.createRadialGradient(hx+10,hy-20,6,hx,hy,66);F.addColorStop(0,'#fff');F.addColorStop(.75,'#f8f9ff');F.addColorStop(1,'#dde3ff');g.fillStyle=F;g.beginPath();g.arc(hx,hy,62,0,TAU);g.fill();g.strokeStyle='#9d95dc';g.lineWidth=4.6;for(const k of [2,42]){g.beginPath();g.arc(hx+k+e,hy+16+ey,11.5,Math.PI*.15,Math.PI*.85);g.stroke();if(o.sad){const s=k<20?-1:1;g.lineWidth=3.2;g.beginPath();g.moveTo(22+e+s*33,ey-2);g.lineTo(22+e+s*12,ey-9);g.stroke();g.lineWidth=4.6}}
    if(o.tears)for(const k of[-1,1]){const x=22+e+k*23;g.strokeStyle=`rgba(120,180,255,${.55*o.tears})`;g.lineWidth=5;g.beginPath();g.moveTo(x,ey+29);g.quadraticCurveTo(x+k*4,ey+42,x+k*1.3,ey+60);g.stroke();const q=(t*.7+(k>0?.45:0))%1;disc(g,`rgba(190,222,255,${o.tears*(1-q*.4)})`,x+k*2,ey+29+q*37,4.2,5.8)}
    if(m!==null&&m!==undefined){g.strokeStyle=ink;g.lineWidth=4.2;g.beginPath();if(m>0)g.arc(22+e,ey+31-9.6*m,6.4+11*m,Math.PI*(.5-.33*m),Math.PI*(.5+.33*m));else if(m<0)g.arc(22+e,ey+44-9.6*m,12.8,Math.PI*(1.5+.28*m),Math.PI*(1.5-.28*m));else{g.moveTo(16+e,ey+38);g.lineTo(28+e,ey+38)}g.stroke()}
    g.restore();if(o.atas)lengan()}}
const STAND={hip:[0,-.8],neck:[0,-1.455],head:[0,-1.685],ll:[[-.035,-.4],[-.05,-.02]],rl:[[.035,-.4],[.05,-.02]],la:[[-.137,-1.107],[-.149,-.82]],ra:[[.137,-1.107],[.149,-.82]]};
const tear=(g,x,y,a,s=1)=>{gl(g,x,y,.09*s,[150,200,255],.8*a);g.fillStyle=`rgba(200,228,255,${a})`;g.beginPath();g.moveTo(x,y-.045*s);g.quadraticCurveTo(x+.03*s,y,x,y+.016*s);g.quadraticCurveTo(x-.03*s,y,x,y-.045*s);g.fill()};
const FK=[FR.bun,FR.cap,FR.long,FR.tall,FR.curl,{top:'#6f9ac0',bot:'#44507f',hair:'#3d3050',skin:'#c98f70',st:'glasses'},{top:'#d58a5e',bot:'#5a4470',hair:'#8a5a4a',skin:'#f0c3a0',st:'curly'},{top:'#7c6bb8',bot:'#40396e',hair:'#3a2f4c',skin:'#e0a884',st:'long'},{top:'#c9809a',bot:'#4a4374',hair:'#5a3844',skin:'#eab590',st:'bun'},{top:'#5f87a8',bot:'#3f4a78',hair:'#463650',skin:'#d9a07c',st:'cap',capc:'#e0a070'}];
const F_=(g,x,i,t,o={},y=0)=>{g.save();g.translate(x,y);fig(g,FK[i%10],{laugh:1,ph:i*1.7,...o},t);g.restore()};
const half=(g,x,i,t,o={},y=.3,cut=-.45)=>{g.save();g.beginPath();g.rect(x-.9,-3,1.8,3+cut);g.clip();F_(g,x,i,t,o,y);g.restore()};
const hue=(k)=>[[255,120,170],[130,170,255],[255,190,130],[190,130,255],[120,220,230]][((k%5)+5)%5];
const shiftP=(P,x,y=0)=>{const o={...P};for(const n of['hip','neck','head'])o[n]=[P[n][0]+x,P[n][1]+y];for(const n of['ll','rl','la','ra'])o[n]=P[n].map(a=>[a[0]+x,a[1]+y]);return o};
const SIT6={hip:[-.62,-.1],neck:[-.7,-.73],head:[-.6,-.93],ht:.3,ex:.02,rl:[[-.2,-.55],[-.12,-.02]],ll:[[-.32,-.52],[-.26,-.02]],la:[[-.5,-.5],[-.24,-.5]],ra:[[-.36,-.66],[-.54,-.84]]};
const thing=(k,d)=>g=>{if(k==='coffee'){rrct(g,'#fff3ee',.2*d-.045,-1.13,.09,.14,.02);rrct(g,'#e07f92',.2*d-.05,-1.15,.1,.035,.01);disc(g,'rgba(255,255,255,.35)',.2*d,-1.24,.03,.05)}else if(k==='papers'){g.save();g.translate(.16*d,-1.02);g.rotate(-.12);for(let i=0;i<3;i++)rrct(g,i%2?'#f6e9f2':'#ffffff',-.12+i*.015,-.16+i*.012,.24,.3,.01);for(let i=0;i<4;i++)st(g,.012,'#b0a6d8',[[-.07,-.08+i*.05],[.08,-.08+i*.05]]);g.restore()}else if(k==='laptop'){g.save();g.translate(.18*d,-1.0);rrct(g,'#5f6bb0',-.17,-.02,.34,.04,.01);rrct(g,'#cfe0ff',d>0?.0:-.2,-.24,.2,.22,.02);g.restore()}else{rrct(g,'#b5688c',.22*d-.12,-.72,.26,.22,.04);st(g,.02,'#b5688c',[[.22*d-.05,-.72],[.22*d,-.8],[.22*d+.08,-.72]])}};
const dog9=(g,d,t,c='#e0a070',c2='#a86a50')=>{g.save();g.scale(d,1);const w=k=>.1*Math.sin(t*10+k);for(const[x,k]of[[-.24,0],[-.13,2],[.14,3.1],[.25,5]])st(g,.065,c,[[x,-.3],[x+w(k),-.02]]);rrct(g,c,-.32,-.5,.64,.26,.13);disc(g,c,.4,-.6,.145);rrct(g,c,.42,-.62,.2,.11,.05);disc(g,'#3a2444',.61,-.6,.028);disc(g,c2,.31,-.62,.06,.12,-.3);lids(g,'#4a2c48',.42,-.63,.04,.02,.012);st(g,.055,c,[[-.3,-.42],[-.46,-.62+.1*Math.sin(t*16)]]);g.restore()};
const balloon9=(g,x,y,hx,hy,c,t,i)=>{const X=x+.09*Math.sin(t*1.5+i),Y=y+.05*Math.sin(t*2+i);g.strokeStyle='rgba(230,220,255,.5)';g.lineWidth=.01;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(hx+.1*Math.sin(t+i),(hy+Y)/2,X,Y+.2);g.stroke();gl(g,X,Y,.4,hex(c),.22);disc(g,c,X,Y,.165,.2);disc(g,'rgba(255,255,255,.4)',X-.06,Y-.07,.035,.055,.4);g.fillStyle=c;g.beginPath();g.moveTo(X-.03,Y+.23);g.lineTo(X+.03,Y+.23);g.lineTo(X,Y+.19);g.fill()};
function bench9(g,c1='#7d5c96',c2='#553f78'){for(const x of[-.95,.95]){st(g,.06,c2,[[x,-.48],[x,0]]);st(g,.05,c2,[[x,-.5],[x*1.02,-1.02]])}for(const y of[-.98,-.8,-.62])rrct(g,c1,-1.12,y,2.24,.11,.03)}
const seat9=(g,c1='#8c68a6',c2='#553f78')=>{rrct(g,c1,-1.16,-.5,2.32,.1,.03);rrct(g,c2,-1.16,-.41,2.32,.04,.01)};
const couple9=(g,x,t,i,s=1)=>{g.save();g.translate(x,0);g.scale(s,s);bench9(g,'#5d4a86','#3f3468');g.save();g.beginPath();g.rect(-1.3,-2,2.6,1.56);g.clip();g.translate(0,.36);fig(g,FK[i%10],{h:.95,d:.7,laugh:1,ph:i},t);g.translate(.02,0);g.restore();g.save();g.beginPath();g.rect(-1.3,-2,2.6,1.56);g.clip();for(const[q,d,k]of[[-.25,.7,i],[.25,-.7,i+3]]){g.save();g.translate(q,.36);fig(g,FK[k%10],{h:.95,d,laugh:1,ph:k,R:d>0?[.3,-1.0]:undefined,L:d<0?[-.3,-1.02]:undefined,tilt:d*.12},t);g.restore()}g.restore();seat9(g,'#6a5494','#3f3468');for(const q of[-.3,-.18,.18,.3])st(g,.085,'#453a70',[[q,-.42],[q+.04,-.05]]);g.restore()};
const cat11=(g,t)=>{rrct(g,'#54467c',-.13,-.3,.24,.3,.11);disc(g,'#54467c',.02,-.36,.12);for(const a of[-.05,.09]){g.beginPath();g.moveTo(a-.045,-.44);g.lineTo(a+.045,-.44);g.lineTo(a,-.55);g.fill()}lids(g,'#ffd9e6',.02,-.37,.045,.026,.012);st(g,.045,'#54467c',[[-.1,-.05],[-.28,-.08],[-.32,-.26-.05*Math.sin(t*2.4)]])};

// ===== penyesuaian 16:9: hanya posisi, skala, dan pose; tidak ada bentuk karakter baru di sini =====
const sm=x=>{x=cl(x);return x*x*(3-2*x)};
const PXM=1/HK; // satuan rig (kaki 0, tinggi 611) per meter
// warna asli heroFig: lav = orang tercinta, sky = orang yang nanti datang
const PAL={lav:['#e6d9ff','#ccb6fb','#a68be6','#b79df0','#e6d9ff','#ccb6fb','#f2eaff','#dccbff','#bfa4f5','#7a5cc2'],sky:['#e2f3ff','#b4dcff','#7fb6ee','#97c9f7','#e2f3ff','#b4dcff','#f0f9ff','#cfe9ff','#97c9f7','#4d7fc0']};
// pose dasar = STAND asli, ditulis dalam satuan rig
const RIG={hip:[0,-257],chest:[0,-468],head:[0,-542],tilt:0,HL:[-48,-264],HR:[48,-264],FL:[-16,-6],FR:[16,-6],eL:1,eR:-1,kL:-1,kR:-1,bend:0,l1:126.2,l2:125.6,a1:120,a2:92,sit:0}; // l1,l2 = panjang paha,betis; a1,a2 = lengan
function sendi(a,b,l1,l2,s){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;const D=Math.min(d,l1+l2-.3),m=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-m*m))*s;dx/=d;dy/=d;return [a[0]+dx*m-dy*h,a[1]+dy*m+dx*h]}
// karakter utama: pose rig -> me6() asli
function utama(g,o){const {x,y,s=1,t=0,flip=1,lit=1,eyes='tutup',mouth='kecil',face=[0,0],glowA=1,brow=0,pal=null}=o,Q={...RIG,...(o.pose||{})},m=v=>[v[0]*HK,v[1]*HK],br=.0045*Math.sin(t*1.7),k=s/HK;
  const ch=[Q.chest[0],Q.chest[1]],P={hip:m(Q.hip),neck:m(ch),head:m(Q.head),ht:Q.tilt,ex:face[0]*HK,ll:[m(sendi(Q.hip,Q.FL,Q.l1,Q.l2,Q.kL)),m(Q.FL)],rl:[m(sendi(Q.hip,Q.FR,Q.l1,Q.l2,Q.kR)),m(Q.FR)],la:[m(sendi(ch,Q.HL,Q.a1,Q.a2,Q.eL)),m(Q.HL)],ra:[m(sendi(ch,Q.HR,Q.a1,Q.a2,Q.eR)),m(Q.HR)],fd:o.side?1:0,lf:!o.side};P.neck[1]-=br;P.head[1]-=br;
  const laugh=eyes==='tawa'&&mouth==='tawa'?1:0,M={kecil:null,'':null,datar:0,senyum:.85,sedih:-.9,tawa:.95}[mouth];
  if(Q.sit>.5){ // memeluk lutut: sit() asli
    const dx=Q.head[0]-19,dy=Q.head[1]+299,w=cl(Math.hypot(Q.HR[0]-160,Q.HR[1]+152)/70),h=[lerp(112,Q.HR[0]+37,w),lerp(-96,Q.HR[1]+29,w)],sk=[lerp(88,lerp(8,h[0],.62)+8,w),lerp(-92,Math.max(-196,h[1])+34,w)],c=[lerp(26,lerp(2,sk[0],.4),w),lerp(-96,-128,w)];
    g.save();g.translate(x,y);g.scale(k*flip,k);g.lineCap=g.lineJoin='round';if(glowA>0)gl(g,.05,-.5,.95,[176,190,255],.3*glowA*(.45+.55*lit));
    sit(g,t,{dx,dy,ht:Q.tilt-.3,ex:(face[0]-10)*.8,ey:(face[1]-8)*.6,mouth:{datar:0,senyum:.85,sedih:-.9,tawa:.95}[mouth]??null,sad:brow>.35,tears:o.tear||0,dim:1-lit,c,m:sk,h,atas:w>.2});if(lit>.05){g.scale(1/HK,1/HK);gl(g,-.02,-.435,.3,ROSE,.34*lit)}
    g.restore();if(o.front){g.save();g.translate(x,y);g.scale(s*flip,s);o.front(g,{...Q,head:[56+dx,-270+dy],chest:[8,-196]});g.restore()}return}
  g.save();g.translate(x,y);g.scale(k*flip,k);if(glowA>0)gl(g,lerp(P.neck[0],P.hip[0],.3),lerp(P.neck[1],P.hip[1],.3),.95,[176,190,255],.3*glowA*(.45+.55*lit));
  if(o.belakang){P.ex=.6;P.lf=true} // dilihat dari belakang: wajah digeser keluar lewat opsi turn asli
  me6(g,P,t,{turn:o.belakang,mouth:o.belakang?null:M,laugh:o.belakang?0:laugh,sad:brow>.35?1:0,tears:o.tear||0,dim:1-lit,ey:.008+face[1]*HK+(eyes==='tawa'&&!laugh?.0:0),pal,noheart:!!pal||!!o.belakang});
  if(o.front||o.armFront){g.save();g.scale(HK,HK);if(o.front)o.front(g,{...Q,head:[Q.head[0],Q.head[1]-br*PXM],chest:ch});g.restore();if(o.armFront){g.strokeStyle='#f6f7ff';g.lineWidth=14*HK;g.beginPath();g.moveTo(...P.neck);g.quadraticCurveTo((P.neck[0]+P.ra[0][0])/2+(P.ra[0][0]-P.neck[0])*.12,(P.neck[1]+P.ra[0][1])/2,...P.ra[0]);g.lineTo(...P.ra[1]);g.stroke();disc(g,'#fff',...P.ra[1],11*HK)}}
  g.restore()}
// orang lain: fig() asli. x,y = kaki; s = skala yang sama dengan karakter utama; siapa = nama di FR atau nomor di FK
function orang(g,o){const f=typeof o.siapa==='number'?FK[((o.siapa%10)+10)%10]:FR[o.siapa],k=(o.s||1)/HK,d=o.d??0;NIGHT=o.malam||0;g.save();g.globalAlpha*=o.a??1;g.translate(o.x,o.y);g.scale(k,k);g.lineCap=g.lineJoin='round';
  const F={h:o.h,d,v:o.v,ph:o.ph,laugh:o.laugh,L:o.L,R:o.R,top:o.top,bot:o.bot,long:o.long,tie:o.tie,strap:o.strap,tilt:o.tilt,plain:o.plain,frontArms:o.frontArms,hx:o.hx,hy:o.hy,after:o.after};
  if(o.payung){st(g,.028,tc('#4a4374'),[[.16,-1.0],[.1,-2.0]]);g.fillStyle=tc(o.payung);g.beginPath();g.moveTo(-.48,-1.8);g.bezierCurveTo(-.4,-2.2,.6,-2.2,.68,-1.8);for(let i=0;i<4;i++)g.quadraticCurveTo(.68-(i+.5)*.29,-1.88,.68-(i+1)*.29,-1.8);g.fill();F.R=F.R||[.14,-1.12]}
  if(o.duduk!=null){const b=d||.01,sg=b<0?-1:1,lf=o.duduk-.44;g.translate(0,-lf);g.save();g.beginPath();g.rect(-1,-3,2,2.62);g.clip();g.translate(0,.37);fig(g,f,F,o.t);g.restore();st(g,.1,tc(o.bot||f.bot),[[0,-.44],[sg*.27,-.45],[sg*.27,-.05+lf]]);st(g,.08,tc('#2c2148'),[[sg*.27,-.035+lf],[sg*.35,-.035+lf]])}
  else fig(g,f,F,o.t);g.restore();NIGHT=0}
// orang di jalan kota (kode adultFriend asli): bawa 'stroller' | 'phone' | 'cup' | 'umb'
const jalanKota=(g,x,y,s,a,t)=>{g.save();adultFriend(g,{px:x,py:y,s},{x:()=>0,z:()=>0,o:{},...a},t);g.restore()};
const keluarga=(g,x,y,s,t)=>family(g,{px:x,py:y,s:s/HK},t);
const ortu=(g,x,y,s,ibu,t,potong)=>{g.save();g.translate(x,y);g.scale(s/HK,s/HK);g.lineCap=g.lineJoin='round';if(potong){g.beginPath();g.rect(-1,-3,2,3-potong);g.clip()}adult(g,ibu,t);g.restore()};
// pintu masuk lama: hero(g,{...}) dipakai semua adegan
function tokoh(g,o){return utama(g,o)}
module.exports={HK,FR,FK,PAL,STAND6:STAND,RIG,walkP,mixP,shiftP,SIT6,me6,fig,heroFig,adult,family,person,hero1:hero,adultFriend,couple9,dog9,cat11,balloon9,thing,utama,orang,jalanKota,keluarga,ortu,hero:tokoh,disc,st,rrct,lids,gl};
