// Adegan 3: Tangga Buku (26,0 - 39,5), diakhiri halaman raksasa dan judul Bab 1.
const L=require('../lib.js'),{W,H,TAU,rng,cl,lerp,ease,out,sine,bump,mix,rgb,ROSE,ICE,CREAM,LILAC,GOLD,layer,wipe,glow,grad,rect,path,mixPose,hero,page,drift,drawDrift,dust,drawDust,mkStars,stars,mkRain,rain,lightRays,bird,pageTurn}=L;
const O=layer(),F=layer(),SW=196,SH=52,TOP=9,BENCH=10.95; // anak tangga buku
const R=rng(301),st=mkStars(302,230,H),rn=mkRain(303,260),ff=dust(304,60),pd=drift(305,42,{z0:.7,z1:2.6}),sp=dust(306,70);
const col=[['#5560b8','#7c86da'],['#7a4f9e','#a876c8'],['#3f5aa8','#6688d4'],['#8c4c86','#bd74ac'],['#4b4a9c','#7a78cc']];
const skyline=[0,1,2].map(k=>Array.from({length:40},()=>({x:R()*3000,w:lerp(60,150,R()),h:lerp(90,330,R())*(1+k*.15),l:Array.from({length:12},()=>[R(),R(),R(),R()*TAU])})));
const cloud=Array.from({length:16},()=>({x:R()*2700,y:lerp(90,620,R()),s:lerp(.6,1.6,R()),z:lerp(.1,.45,R())}));
const isl=Array.from({length:9},(_,i)=>({x:200+i*420+R()*180,y:lerp(120,560,R()),s:lerp(.5,1.1,R()),z:lerp(.3,.6,R()),ph:R()*TAU}));
const fall=Array.from({length:46},()=>({t:R()*8,vx:lerp(-160,-50,R()),vy:lerp(-60,40,R()),ph:R()*TAU,w:lerp(1,3,R()),s:lerp(34,60,R()),sd:Math.floor(R()*90)}));
const bd=Array.from({length:86},()=>({d:R()*1.5,a:R()*TAU,r:lerp(120,900,R()),v:lerp(.5,1.1,R()),s:lerp(.7,1.7,R()),ph:R()*TAU}));
// langkah: posisi p dalam satuan anak tangga, melambat karena lelah
const P=(()=>{const T=[],end=BENCH;let p=3.55;for(let i=0;i<=240;i++){const t=i/30;T.push(p);const v=1.98*(1-.3*ease((t-2)/2))*(1+.28*Math.sin(p*TAU));p=Math.min(end,p+v/30*(1-.8*cl((p-end+.6)/.6)))}return t=>{if(t<0)return T[0]+t*1.2;const f=Math.min(239,t*30),i=Math.floor(f);return lerp(T[i],T[i+1],f-i)}})();
const gy=n=>-Math.min(n,TOP)*SH; // tinggi permukaan di anak tangga n
const smY=p=>{const q=Math.min(p,TOP+.2);return -q*SH+SH*.15};
function foot(p,off){const q=p+off,b=2*Math.floor(q/2),f=(q-b)/2,a=b+.5-off;if(f<.5)return[a,gy(Math.floor(a)),0];const u=ease((f-.5)*2);return[a+2*u,lerp(gy(Math.floor(a)),gy(Math.floor(a+2)),out((f-.5)*2.4)),Math.sin(Math.PI*u)]}
function book(g,x,y,w,h,i){const c=col[((i%5)+5)%5];g.fillStyle=c[0];g.beginPath();g.roundRect(x,y,w+10,h,8);g.fill();rect(g,x+14,y+9,w-2,h-18,'#e4daf2');for(let k=1;k<4;k++)rect(g,x+14,y+9+k*(h-18)/4,w-2,1.6,'rgba(120,105,180,.4)');rect(g,x,y,w+10,9,c[1],5);rect(g,x,y+h-8,w+10,8,c[0],4);rect(g,x,y,20,h,c[1],8)}
function stack(g,x,y,n,t,rot,sw){g.save();g.translate(x,y);g.rotate(rot);let yy=0;for(let i=0;i<n;i++){const h=11+(i*7%6),w=104+(i*13%26),o=((i*29)%17-8)+sw*i*i*.018,k=i%6===4;g.fillStyle=i%3===1?col[(i*2)%5][1]:i%3?'#cfc3e6':'#b3a4d6';g.save();g.translate(o,yy-h/2);g.rotate(((i*17)%9-4)*.012);g.beginPath();g.roundRect(-w/2,-h/2,w,h,3);g.fill();g.fillStyle='rgba(120,105,180,.28)';g.fillRect(-w/2,h/2-2.4,w,2);g.restore();yy-=h}g.restore();return yy}
function lampPost(g,x,y,t){const fl=1-.14*ease((Math.sin(t*4)*Math.sin(t*1.7)-.1)/.8);g.strokeStyle='#55609f';g.lineCap='round';g.lineWidth=14;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-560);g.quadraticCurveTo(x,y-640,x-80,y-640);g.lineTo(x-120,y-640);g.stroke();rect(g,x-18,y-60,36,60,'#48528f',6);g.save();g.globalCompositeOperation='lighter';path(g,[[x-176,y-618],[x-84,y-618],[x+150,y],[x-420,y]],grad(g,0,y-620,0,y,[0,rgb([255,222,170],.32*fl)],[1,'rgba(255,222,170,.02)']));g.restore();g.fillStyle='#6670b4';g.beginPath();g.ellipse(x-130,y-634,62,20,0,0,TAU);g.fill();g.fillStyle='#fff0cc';g.beginPath();g.ellipse(x-130,y-621,46,11,0,0,TAU);g.fill();glow(g,x-130,y-616,260,[255,214,150],.55*fl)}
function openBook(g,x,y,s,t,op,lit){if(op<=0)return;g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.12);const a=op*1.0;if(lit>0){glow(g,10,-34,120,CREAM,.5*lit)}for(const d of [-1,1]){g.save();g.scale(d,1);path(g,[[0,6],[92*a+6,-18+30*(1-op)],[92*a+6,-10+30*(1-op)],[0,16]],'#b35c9c');g.fillStyle=grad(g,0,0,90,0,[0,'#cbb9e4'],[.25,'#fffaf2'],[1,'#f1e2f2']);g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(40*a,-34,90*a,-22+30*(1-op));g.lineTo(90*a,-12+30*(1-op));g.quadraticCurveTo(40*a,-20,0,12);g.fill();g.restore()}
  const u=(t*.8)%1;if(op>.95){g.strokeStyle='rgba(255,250,245,.9)';g.lineWidth=3;g.beginPath();g.moveTo(0,2);const an=Math.PI*(1-ease(u));g.quadraticCurveTo(Math.cos(an)*-40*-1,-50,Math.cos(an)*-84*-1,-22-Math.sin(an)*56);g.stroke()}g.restore()}
module.exports={suara(){const k=[{t:0,d:4.2,j:'gerak',k:.35},{t:4.9,j:'tumpuk',x:.35,k:1},{t:5.8,j:'bangku',x:.5,k:.7},{t:5.75,d:.7,j:'buka',x:.52,k:1},{t:8.9,j:'ledakan',k:1},{t:8.9,d:2,j:'gerak',k:.6},{t:10.5,d:1.15,j:'balikbab',k:1},{t:11.25,j:'lonceng',k:1}];
  let a=P(0);for(let i=1;i<240;i++){const b=P(i/30);if(Math.floor(b)>Math.floor(a)&&b<BENCH-.05)k.push({t:i/30,j:'langkah',x:.45,k:.9+.2*(i%3-1)});a=b}
  for(const f of fall)for(let n=0;n<3;n++){const t=n*8-f.t;if(t>-1&&t<3.8)k.push({t:Math.max(.02,t),j:'kertas',x:.38,k:.35})}
  for(let n=0;n<14;n++){const t=(n+.35)/.8;if(t>6.5&&t<10.2)k.push({t,d:.5,j:'balik',x:.55,k:.8})}
  for(const s of [0,1])for(let n=0;n<4;n++){const t=n*6.4-3-s*3.7;if(t>0&&t<10.3)k.push({t,j:'bintang',x:.75-s*.25,k:.5})}
  for(let i=3;i<7;i++){const t=(Math.PI/2+i*TAU)/2.6;if(t>6&&t<10.4)k.push({t,j:'detak',k:t>8.5?1:.6})}
  for(const n of [1,2])k.push({t:10.5+(Math.PI/2+n*TAU)/5.2,j:'detak',k:.7});return k},frame(t){const g=wipe(O),p=P(t),sit=ease((t-4.85)/1.05),opn=ease((t-5.75)/.7),lit=ease((t-6.2)/2.2),BT=8.9,bu=t-BT;
  const z=lerp(lerp(1.0,1.06,sine(t/5)),1.36,ease((t-5)/3.7))-.2*ease((bu-.1)/1.8),hx=p*SW,hy=smY(p);
  const cx=hx+lerp(120,40,sit),cy=hy+lerp(-235,-270,sit)+6*Math.sin(t*.8),wx=x=>W/2+(x-cx)*z,wy=y=>H/2+(y-cy)*z;
  // langit
  rect(g,0,0,W,H,grad(g,0,0,0,H,[0,'#070b2c'],[.5,'#1a1f5c'],[.82,'#463a86'],[1,'#7a4f94']));stars(g,st,t,cx);
  const mx=600-t*11,my=215-16*Math.sin(t*.12);glow(g,mx,my,430,[190,200,255],.5);g.fillStyle='#f1f3ff';g.beginPath();g.arc(mx,my,82,0,TAU);g.fill();g.fillStyle='rgba(190,200,240,.5)';for(const [a,b,r] of [[-24,-18,15],[22,12,21],[-12,32,10]]){g.beginPath();g.arc(mx+a,my+b,r,0,TAU);g.fill()}
  for(const s of [0,1]){const u=((t+3+s*3.7)%6.4)/.8;if(u<1){const x=lerp(1700-s*500,900-s*500,u),y=lerp(40+s*60,300+s*60,u);g.strokeStyle=grad(g,x,y,x+200,y-65,[0,`rgba(255,255,255,${.9*Math.sin(u*Math.PI)})`],[1,'rgba(255,255,255,0)']);g.lineWidth=3.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+200,y-65);g.stroke()}}
  for(const c of cloud){const x=((c.x-cx*c.z+t*16*c.s)%2700+2700)%2700-380,y=c.y-cy*c.z*.2;g.fillStyle=`rgba(112,110,196,${.1+.16*c.z})`;g.beginPath();g.ellipse(x,y,190*c.s,26*c.s,0,0,TAU);g.ellipse(x-50*c.s,y-20*c.s,90*c.s,34*c.s,0,0,TAU);g.ellipse(x+60*c.s,y-14*c.s,74*c.s,26*c.s,0,0,TAU);g.fill()}
  // kota jauh tiga lapis
  skyline.forEach((K,k)=>{const d=[.1,.18,.3][k],c=['#2b2c72','#232663','#191d52'][k];for(const b of K){const x=((b.x-cx*d)%3000+3000)%3000-400,y=H-40+k*70-cy*d*.35-150;rect(g,x,y-b.h,b.w,b.h+600,c);for(const l of b.l)if(l[2]<.62){g.fillStyle=rgb(l[2]<.3?CREAM:l[2]<.42?ROSE:ICE,(.4+.3*Math.sin(t*(.6+l[2]*2)+l[3]))*(.6+k*.2));g.fillRect(x+8+l[0]*(b.w-22),y-b.h+12+l[1]*(b.h+60),7,10)}}rect(g,0,H-230+k*70,W,300,grad(g,0,H-230+k*70,0,H,[0,'rgba(90,70,160,0)'],[1,'rgba(90,70,160,.25)']))});
  // pulau buku melayang
  for(const i of isl){const x=((i.x-cx*i.z)%3400+3400)%3400-500,y=i.y-cy*i.z*.25+14*Math.sin(t*.9+i.ph),ia=1-sit*(1-ease((Math.abs(x-wx(hx+60))-190)/160));if(ia<=.01)continue;g.save();g.globalAlpha=ia;g.translate(x,y);g.scale(i.s*.8,i.s*.8);g.rotate(.05*Math.sin(t*.6+i.ph));g.globalAlpha=.75*ia;for(let k=0;k<3;k++)book(g,-110+k*14,k*40,200-k*26,38,k+Math.floor(i.ph*3));g.globalAlpha=1;g.restore();glow(g,x,y+30,180*i.s,LILAC,.16*ia);for(let k=0;k<3;k++)page(g,x+Math.cos(t*.7+k*2+i.ph)*130*i.s,y+Math.sin(t*.9+k*2)*52*i.s-20,30*i.s,{fl:Math.cos(t*1.6+k),rot:k,a:.85*ia,sd:k+4})}
  rain(g,rn,t,0,.9,.16);drawDrift(g,pd,t,{size:52,vx:-60,vy:46,camx:cx*.5,camy:cy*.3,sel:q=>q.z>1.25,glowA:.16});
  // tangga buku
  g.save();g.setTransform(z,0,0,z,W/2-cx*z,H/2-cy*z);
  const n0=Math.floor((cx-W/2/z)/SW)-2,n1=Math.ceil((cx+W/2/z)/SW)+1;lampPost(g,(BENCH+1.35)*SW,gy(TOP),t);
  for(let n=n0;n<=n1;n++){const y=gy(Math.max(n,-40));for(let k=0;k<14;k++)book(g,n*SW-(k?(k*83+n*29)%120:0),y+k*SH,SW+(k?130:2),SH,n*3+k*2+(n*k)%3);rect(g,n*SW-4,y,SW+12,5,'rgba(235,228,255,.55)',3);if(n%3===0&&n<TOP){glow(g,n*SW+150,y-16,56,CREAM,.5+.14*Math.sin(t*7+n));rect(g,n*SW+145,y-20,10,20,'#f7e7ef',3);g.fillStyle='#ffe6a8';g.beginPath();g.ellipse(n*SW+150+Math.sin(t*9+n),y-28,4,9,0,0,TAU);g.fill()}}
  const bx=n0*SW;g.fillStyle=grad(g,0,cy-100,0,cy+620,[0,'rgba(14,16,58,0)'],[.35,'rgba(14,16,58,.2)'],[1,'rgba(14,16,58,.95)']);g.beginPath();g.moveTo(bx,cy+1600);for(let n=n0;n<=n1;n++){g.lineTo(n*SW,gy(n)+4);g.lineTo((n+1)*SW,gy(n)+4)}g.lineTo((n1+1)*SW,cy+1600);g.fill();
  // bangku
  const by=gy(TOP),bX=BENCH*SW;rect(g,bX-150,by-112,330,18,'#8d7fd0',8);rect(g,bX-128,by-96,16,96,'#5a559f');rect(g,bX+142,by-96,16,96,'#5a559f');rect(g,bX-150,by-190,330,16,'#7468b8',8);rect(g,bX-146,by-190,14,90,'#5a559f');rect(g,bX+162,by-190,14,90,'#5a559f');
  // karakter
  const s=.98,FL=foot(p,0),FR=foot(p,1),still=ease((t-4.15)/.7),cyc=p*TAU,bob=-6*Math.cos(cyc*1)*(1-still),y0=hy;
  const rel=f=>[((f[0]-p)*SW)/s,(f[1]-y0)/s-f[2]*34-6],tired=ease((t-.3)/2.4)*(1-sit),hipY=-246+bob;
  const walk={hip:[-4,hipY],chest:[44+10*tired,hipY-186],bend:-6,head:[78+12*tired,hipY-252+10*tired],tilt:.16+.1*tired,FL:rel(FL),FR:rel(FR),kL:-1,kR:-1,HL:[-30,hipY-120],HR:[-24,hipY-104],eL:1,eR:1};
  const rest={...walk,FL:mix(walk.FL,[-12,(by-y0)/s-6],still),FR:mix(walk.FR,[18,(by-y0)/s-6],still)};
  const dy=(by-y0)/s,br=3*Math.sin(t*1.7),seat={hip:[-6,dy-136],chest:[12,dy-338+br*.3],bend:8,head:[34,dy-418+br*.4],tilt:.2,FL:[96,dy-6],FR:[116,dy-6],kL:-1,kR:-1,HL:[78,dy-216],HR:[100,dy-206],eL:-1,eR:-1};
  const pose=mixPose(rest,seat,sit),nst=Math.round(lerp(13,23,cl(t/4))),put=ease((t-4.2)/.7),wob=Math.sin(cyc)*(1-still);
  const pk=[hx-58*s,y0+(hipY-28)*s+bob],ground=[bX-230,by];const ux=lerp(pk[0],ground[0],put),uy=lerp(pk[1],ground[1],put)-70*Math.sin(put*Math.PI);
  glow(g,hx,y0-250,470,[140,140,245],.26);stack(g,ux,uy,nst,t,lerp(.17+.03*wob,0,put),lerp(5+4*wob,1,put)*.1);
  if(put<.5){g.strokeStyle='rgba(255,143,177,.95)';g.lineWidth=8;g.lineCap='round';g.globalAlpha=1-put*2;g.beginPath();g.moveTo(pk[0]-46,pk[1]-70);g.quadraticCurveTo(pk[0]+60,pk[1]-210,pk[0]+92,pk[1]-120);g.stroke();g.globalAlpha=1}
  for(const f of fall){const u=((t+f.t)%8)/2.4,born=t-((t+f.t)%8);if(u>1||born>3.8||born<-1)continue;const q=P(Math.max(0,born)),x=q*SW-70+f.vx*u*2.4,y=smY(q)-470+f.vy*u*2.4+150*u*u*2;page(g,x,y,f.s*.8,{rot:f.ph+u*2,fl:Math.cos(u*6*f.w+f.ph),a:cl(u*8)*cl((1-u)*4),sd:f.sd,id:f})}
  const bk=[hx+86*s,y0+(dy-232)*s];
  if(lit>0){glow(g,bk[0],bk[1]-30,lerp(140,330,lit),[255,170,130],.3*lit);}
  hero(g,{x:hx,y:y0,s,t,side:1,toe:1,lit:lerp(.42,1,lit)-.12*tired,brow:1-sit*.9,mouth:lit>.75?'senyum':tired>.4&&sit<.5?'sedih':'datar',eyes:'tutup',face:[lerp(15,14,sit),lerp(4,11,sit)],armFront:1,pose,front:(q,pp)=>{q.save();openBook(q,(pp.HL[0]+pp.HR[0])/2,(pp.HL[1]+pp.HR[1])/2-4,.95,t,opn*sit,lit);q.restore()}});
  // keringat kecil saat lelah
  if(tired>.2)for(let i=0;i<2;i++){const u=(t*.8+i*.5)%1;g.fillStyle=`rgba(190,215,255,${tired*Math.sin(u*Math.PI)})`;g.beginPath();g.ellipse(hx+40-u*40-i*14,y0-560-50*Math.sin(u*Math.PI)+u*40,4,7,.5,0,TAU);g.fill()}
  // cahaya dan burung kertas dari buku
  if(lit>0)for(let i=0;i<26;i++){const u=(t*.32+i*.137)%1,a=lit*Math.sin(u*Math.PI);glow(g,bk[0]+Math.sin(i*2.4+t*.9)*(30+u*130),bk[1]-20-u*420,11,i%3?CREAM:ROSE,a)}
  if(bu>-.1){const k=ease((bu+.1)/.3)*(1-ease((bu-.7)/1.5));lightRays(g,bk[0],bk[1]-10,1150,20,t,[255,180,150],.34*k);glow(g,bk[0],bk[1]-20,560,[230,120,130],.3*k);for(const d of [0,.22]){const u=(bu-d)/1.3;if(u>0&&u<1){g.strokeStyle=rgb(d?ROSE:CREAM,.4*(1-u)*(1-u));g.lineWidth=9*(1-u)+1;g.beginPath();g.arc(bk[0],bk[1]-10,40+780*out(u),0,TAU);g.stroke()}}
    for(const b of bd){const u=bu-b.d*.75;if(u<=0)continue;const r=30+b.r*(1-Math.exp(-u*1.4*b.v)),a=b.a+u*.9*b.v,x=bk[0]+Math.cos(a)*r*1.15,y=bk[1]-30+Math.sin(a)*r*.42-u*190*b.v;const hd=[hx+pose.head[0]*s,y0+pose.head[1]*s+60],q=ease((Math.hypot(x-hd[0],y-hd[1])-95)/70);glow(g,x,y,34*b.s,[255,190,210],.28*q);bird(g,x,y,b.s,t*11*b.v+b.ph,cl(u*4)*q,Math.sin(a)<0?1:-1)}}
  g.restore();
  // depan: kunang-kunang, gerimis, halaman dekat yang lewat
  drawDust(g,ff,t,{c:[255,222,150],r:15,a:.75,camx:cx*.9,box:[0,380,W,700],tw:2.4});drawDust(g,sp,t,{c:LILAC,r:8,a:.7,camx:cx*.6});rain(g,rn,t,1,.7,.16);rain(g,rn,t,2,.35,.16);
  const f=wipe(F);drawDrift(f,pd,t,{size:120,vx:-150,vy:60,camx:cx*1.3,sel:q=>q.z<=1.0,avoid:[wx(hx+20),wy(hy-330),430],glowA:.1});g.filter='blur(4px)';g.drawImage(F.c,0,0);g.filter='none';
  const ct=[wx(hx),wy(hy-250)];return{L:O,post:{bloom:.22,vig:.45,center:[lerp(W/2,ct[0],.5),lerp(H/2,ct[1],.4)]},after:t>10.45?D=>{const u=ease((t-10.5)/1.15);if(u<=0)return;const c=wipe(F);c.drawImage(D.c,0,0);pageTurn(D.g,F.c,u,t-10.5,'Bab 1','Satu Halaman di/Tangan Setiap Orang')}:null}}};
