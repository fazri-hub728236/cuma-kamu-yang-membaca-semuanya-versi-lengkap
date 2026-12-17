// Adegan 2: Yang Mereka Lihat (12,0 - 26,0). Kafe hangat robek seperti halaman, di baliknya kamar jam 2 pagi.
const L=require('../lib.js'),{CH,W,H,TAU,rng,cl,lerp,ease,out,sine,bump,mix,rgb,ROSE,ICE,CREAM,LILAC,GOLD,layer,wipe,glow,grad,rect,path,mixPose,hero,page,drift,drawDrift,dust,drawDust,mkStars,stars,mkRain,rain,tear}=L;
const T0=12,K=layer(),B=layer(),O=layer(),S=layer(W/2,H/2);
const cam=(g,x,y,z,d=1)=>{g.setTransform(1,0,0,1,0,0);g.translate(W/2,H/2);const k=Math.pow(z,d);g.scale(k,k);g.translate(-W/2-(x-W/2)*d,-H/2-(y-H/2)*d)};
// ---------- kafe ----------
const R=rng(202),city=Array.from({length:46},(_,i)=>({x:-100+i*48+R()*20,w:34+R()*50,h:80+R()*210,l:Array.from({length:8},()=>[R(),R(),R(),R()*TAU])}));
const bok=Array.from({length:34},()=>({x:R()*W,y:R()*H,r:lerp(26,95,R()),c:[GOLD,ROSE,CREAM,LILAC][Math.floor(R()*4)],ph:R()*TAU,v:lerp(.3,1,R())}));
const conf=Array.from({length:170},()=>({x:R(),y:R(),v:lerp(90,210,R()),w:lerp(2,6,R()),ph:R()*TAU,c:[[255,143,177],[255,205,130],[176,150,255],[255,245,235],[150,200,255]][Math.floor(R()*5)],s:lerp(7,15,R()),z:lerp(.8,1.6,R())}));
const kr=mkRain(203,160),kd=dust(204,60);
const friends=[{x:340,n:'tall',ph:0},{x:630,n:'bun',ph:1.3},{x:1300,n:'cap',ph:2.2},{x:1590,n:'long',ph:3.1}];
function cityWin(g,x,y,w,h,t,dim=1){g.save();g.beginPath();g.roundRect(x,y,w,h,16);g.clip();rect(g,x,y,w,h,grad(g,0,y,0,y+h,[0,'#0d1440'],[1,'#37306f']));for(const b of city){const bx=x+((b.x*1.0)%(w+200));rect(g,bx,y+h-b.h*h/330,b.w,b.h,'#19225a');for(const l of b.l)if(l[2]<.75){g.fillStyle=rgb(l[2]<.35?CREAM:l[2]<.5?ROSE:ICE,(.45+.3*Math.sin(t*.8*l[2]+l[3]))*dim);g.fillRect(bx+6+l[0]*(b.w-18),y+h-b.h*h/330+10+l[1]*(b.h-20),6,9)}}
  g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();rain(g,kr,t,0,1);rain(g,kr,t,1,.8);g.restore()}
function cafe(g,t){ // t lokal
  const cx=lerp(880,1010,sine(t/5.2)),z=lerp(1.04,1.17,sine(t/5.2)),cy=560;g.setTransform(1,0,0,1,0,0);rect(g,0,0,W,H,'#3a1f4c');
  cam(g,cx,cy,z,.8);rect(g,-300,-200,W+600,H+400,grad(g,0,0,0,900,[0,'#43245c'],[.6,'#6d3a68'],[1,'#8a4a66']));
  for(let i=0;i<30;i++)rect(g,-300+i*86,-200,2,900,'rgba(255,210,190,.05)');
  for(const x of [140,1180]){rect(g,x-16,112,632,372,'#a4607c',22);cityWin(g,x,128,600,340,t);rect(g,x+294,128,12,340,'#a4607c');rect(g,x-30,468,660,24,'#c07f8e',8)}
  rect(g,760,200,400,12,'#c07f8e',5);for(let i=0;i<13;i++){const x=774+i*29,h=44+(i*37%34);rect(g,x,200-h,18,h,['#e48da2','#8f7ad8','#e9b26f','#7fa5dc'][i%4],5)}
  // lampu tali
  for(const [x0,x1,y] of [[-200,700,70],[700,1300,60],[1300,2150,74]]){const sw=8*Math.sin(t*1.3+x0);g.strokeStyle='#2b1740';g.lineWidth=3;g.beginPath();g.moveTo(x0,y-60);g.quadraticCurveTo((x0+x1)/2+sw,y+90,x1,y-60);g.stroke();for(let i=1;i<10;i++){const u=i/10,x=(1-u)**2*x0+2*u*(1-u)*((x0+x1)/2+sw)+u*u*x1,yy=(1-u)**2*(y-60)+2*u*(1-u)*(y+90)+u*u*(y-60),k=.75+.25*Math.sin(t*3+i*2.1+x0);glow(g,x,yy+10,54,i%2?GOLD:ROSE,.6*k);g.fillStyle=rgb(i%2?[255,232,180]:[255,190,214]);g.beginPath();g.arc(x,yy+10,7,0,TAU);g.fill()}}
  cam(g,cx,cy,z,1);
  for(const [x,ph] of [[470,0],[960,1.4],[1450,2.6]]){const a=.05*Math.sin(t*1.5+ph),fk=Math.sin(t*23+ph)*Math.sin(t*3.1+ph)>.82?.6:1;g.save();g.translate(x,x===960?-235:-120);g.rotate(a);g.strokeStyle='#2b1740';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(0,330);g.stroke();g.globalAlpha=.5*fk;path(g,[[-34,372],[34,372],[330,960],[-330,960]],grad(g,0,372,0,960,[0,'rgba(255,214,150,.5)'],[1,'rgba(255,214,150,0)']));g.globalAlpha=1;g.fillStyle='#e0798f';g.beginPath();g.moveTo(-58,374);g.quadraticCurveTo(-50,322,0,318);g.quadraticCurveTo(50,322,58,374);g.fill();rect(g,-26,370,52,10,'#fff2cf',5);g.restore();glow(g,x+Math.sin(a)*-380,x===960?147:262,210,GOLD,.5*fk)}
  // teman-teman tertawa
  const lau=(ph)=>Math.abs(Math.sin(t*5.2+ph))*9;
  const mj=(x,y,s,a,b,q)=>{for(const[k,n,d]of[[-.62,a,1],[.62,b,-1]])CH.orang(g,{x:x+k*s*321,y,s,siapa:n,t,ph:n*1.7+q,d:d*.8,laugh:1,duduk:.44,malam:.12,[d>0?'R':'L']:[d*.3,-1.12-.05*Math.sin(t*5+n)]});rect(g,x-s*92,y-s*196,s*184,s*12,'#c07f8e',5);rect(g,x-s*8,y-s*186,s*16,s*186,'#7a4668');for(const k of[-40,34])rect(g,x+k*s,y-s*222,s*24,s*27,k<0?'#ffe0cf':'#e7d7ff',5)};
  mj(150,900,.78,5,8,0);mj(1770,900,.78,9,6,1);CH.orang(g,{x:484,y:968,s:1.0,siapa:6,t,ph:2,d:.4,laugh:1,malam:.1,R:[.26,-1.02],after:CH.thing('coffee',1)});CH.orang(g,{x:1446,y:968,s:1.0,siapa:7,t,ph:4,d:-.4,laugh:1,malam:.1,L:[-.3,-1.2-.05*Math.sin(t*5)]});
  friends.forEach((f,i)=>{const d=f.x<960?1:-1,w=Math.sin(t*6+f.ph)*.07;CH.orang(g,{x:f.x,y:985,s:1.16,siapa:f.n,t,ph:f.ph,d:d*.6,laugh:1,tilt:d*.06,[d>0?'R':'L']:[d*.36,-1.62+w],[d>0?'L':'R']:[-d*.2,-.82]})});
  // karakter utama: tertawa, lalu "aku baik-baik aja" sambil melambai
  const w=bump(t,1.2,1.75,3.7,4.3),l=lau(.6)*(1-w*.6);const wave=Math.sin(t*9)*26;
  hero(g,{x:960,y:985-l,s:1.07,t,lit:lerp(.9,.55,ease((t-1.8)/2)),eyes:'tawa',mouth:w>.5?'senyum':'tawa',pose:mixPose({head:[6*Math.sin(t*2.6),-552],tilt:.06*Math.sin(t*2.6),HL:[-40,-345],HR:[40,-345],eL:1,eR:-1},{head:[-4,-552],tilt:-.07,HL:[-50,-268],HR:[128+wave,-575],eR:1},w)});
  // meja
  g.fillStyle='rgba(30,12,44,.35)';g.fillRect(-300,806,W+600,30);rect(g,-300,822,W+600,600,grad(g,0,822,0,1150,[0,'#b0647a'],[.06,'#8a4668'],[1,'#3f2250']));rect(g,-300,818,W+600,16,'#d98c94');
  for(const [x,c,k] of [[430,'#ffd9c7',0],[720,'#e7d7ff',1],[1180,'#ffd0de',2],[1500,'#d4e4ff',3]]){rect(g,x-30,762,60,64,c,12);g.strokeStyle=c;g.lineWidth=9;g.beginPath();g.arc(x+34,790,15,-1.3,1.3);g.stroke();for(let i=0;i<3;i++){const u=(t*.42+i/3+k*.2)%1;g.strokeStyle=`rgba(255,240,235,${.34*Math.sin(u*Math.PI)})`;g.lineWidth=6;g.lineCap='round';g.beginPath();for(let j=0;j<8;j++){const y=752-u*90-j*7;g.lineTo(x+Math.sin(j*.7+t*2+i*2)*9,y)}g.stroke()}}
  // kue kecil
  rect(g,912,800,130,18,'#f6e6f0',8);rect(g,926,754,102,48,'#ff9fbe',10);rect(g,926,754,102,16,'#fff2f7',8);for(let i=0;i<3;i++){const x=948+i*29;rect(g,x-3,728,6,27,'#ffe3a8',2);const f=1+.2*Math.sin(t*13+i*2);glow(g,x,718,46,GOLD,.8*f);g.fillStyle='#ffe9b0';g.beginPath();g.ellipse(x+Math.sin(t*8+i)*1.6,718,4.5,9*f,0,0,TAU);g.fill()}
  g.setTransform(1,0,0,1,0,0);
  for(const c of conf){const y=(c.y*1300+c.v*t*c.z)%1300-110,x=c.x*2100-90+38*Math.sin(t*1.4+c.ph)-(cx-960)*c.z*.4;g.save();g.translate(x,y);g.rotate(c.ph+t*c.w*.5);g.scale(1,Math.cos(t*c.w+c.ph));g.fillStyle=rgb(c.c,.92);g.fillRect(-c.s*c.z*.5,-c.s*c.z*.3,c.s*c.z,c.s*c.z*.6);g.restore()}
  drawDust(g,kd,t,{c:GOLD,r:11,a:.6});
  for(const b of bok){const x=((b.x+t*22*b.v-(cx-960)*1.6)%(W+300)+W+300)%(W+300)-150,y=b.y+20*Math.sin(t*b.v+b.ph);const edge=cl((Math.abs(x-960)-430)/300);g.fillStyle=rgb(b.c,.13*edge*(.7+.3*Math.sin(t*1.4+b.ph)));g.beginPath();g.arc(x,y,b.r,0,TAU);g.fill()}}
// ---------- kamar jam 2 pagi ----------
const rr=mkRain(212,300),ms=mkStars(213,70,400),mote=dust(214,120),pg=drift(215,44,{z0:.75,z1:2}),far=dust(216,40);
const RC=rng(217),wad=Array.from({length:26},()=>({x:lerp(330,1780,RC()),y:lerp(872,1000,RC()),s:lerp(16,36,RC()),r:RC()*TAU,sd:Math.floor(RC()*90)})).filter(p=>Math.abs(p.x-1290)>210).sort((a,b)=>a.y-b.y);
const drop=Array.from({length:60},()=>({x:RC(),y:RC(),v:lerp(.02,.16,RC()),r:lerp(2,5,RC())}));
function crumple(g,p,dim=0){g.save();g.translate(p.x,p.y);g.rotate(p.r);const n=9,q=[];for(let i=0;i<n;i++){const a=i/n*TAU,r=p.s*(.75+((i*p.sd*7)%10)/28);q.push([Math.cos(a)*r,Math.sin(a)*r*.82])}path(g,q,'#8f8fca');for(let i=0;i<n;i+=2)path(g,[q[i],q[(i+1)%n],[p.s*.12*((i%3)-1),0]],i%4?'#aeaee0':'#7377b8');g.restore()}
const BX=1290,FY=868; // karakter di pojok
function kamar(g,t){ // t lokal adegan; kamar dibuka sekitar 7
  const u=sine((t-4.2)/9.8),z=lerp(1.02,1.4,u),cx=lerp(930,1225,u),cy=lerp(548,645,u);g.setTransform(1,0,0,1,0,0);rect(g,0,0,W,H,'#0a0f30');
  const fl=1-.3*ease((Math.sin(t*9)*Math.sin(t*2.3+1)-.35)/.4)-.05*Math.sin(t*5), hush=ease((t-11)/1.2);
  cam(g,cx,cy,z,1);
  // dinding belakang dan samping
  rect(g,-300,-300,1860,1136,grad(g,0,-100,0,836,[0,'#0f1643'],[1,'#222a6c']));path(g,[[1560,-300],[2400,-900],[2400,1500],[1560,836]],grad(g,1560,0,2200,0,[0,'#151b4e'],[1,'#0b1036']));path(g,[[-300,836],[1560,836],[2500,1580],[-300,1500]],grad(g,0,836,0,1150,[0,'#2a2c70'],[1,'#12163f']));
  for(let i=0;i<9;i++){g.strokeStyle='rgba(130,140,220,.10)';g.lineWidth=2;g.beginPath();g.moveTo(-300,870+i*i*7+i*20);g.lineTo(1600+i*30+i*i*8,870+i*i*7+i*20);g.stroke()}
  for(let i=0;i<24;i++)rect(g,-290+i*80,-300,1.5,1120,'rgba(150,165,240,.05)');rect(g,-300,820,1860,18,'#343c86');
  // jendela besar dengan kota, hujan dan bulan
  const wx=330,wy=130,ww=560,wh=430;glow(g,wx+ww/2,wy+wh/2,560,[110,130,240],.35);rect(g,wx-20,wy-20,ww+40,wh+40,'#4a549f',14);g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();rect(g,wx,wy,ww,wh,grad(g,0,wy,0,wy+wh,[0,'#101a55'],[.7,'#3a3c8e'],[1,'#5a4a9c']));g.save();g.translate(wx,wy);g.scale(.5,.8);stars(g,ms,t);g.restore();
  glow(g,wx+400,wy+110,190,[210,220,255],.6);g.fillStyle='#eef2ff';g.beginPath();g.arc(wx+400,wy+110,40,0,TAU);g.fill();for(let i=0;i<4;i++){const x=wx+((i*230+t*14)%900)-200;g.fillStyle='rgba(120,125,205,.42)';g.beginPath();g.ellipse(x,wy+95+i*28,120,20,0,0,TAU);g.ellipse(x+60,wy+82+i*28,60,22,0,0,TAU);g.fill()}
  for(const b of city){const x=wx+(b.x%(ww+60))-20;rect(g,x,wy+wh-b.h*.8,b.w,b.h,'#1a215c');for(const l of b.l)if(l[2]<.5){g.fillStyle=rgb(l[2]<.25?CREAM:ROSE,.4+.3*Math.sin(t*(.5+l[2])+l[3]));g.fillRect(x+5+l[0]*(b.w-14),wy+wh-b.h*.8+8+l[1]*b.h*.6,5,8)}}
  g.translate(wx,wy);rain(g,rr,t,0,1.2);rain(g,rr,t,1,.9);for(const d of drop){const y=(d.y+t*d.v+.02*Math.sin(t*3+d.x*20))%1*wh,x=d.x*ww;g.strokeStyle='rgba(200,215,255,.22)';g.lineWidth=d.r*.5;g.beginPath();g.moveTo(x,y-34*d.r*.4);g.lineTo(x,y);g.stroke();g.fillStyle='rgba(225,235,255,.6)';g.beginPath();g.arc(x,y,d.r,0,TAU);g.fill()}g.restore();
  rect(g,wx+ww/2-7,wy,14,wh,'#4a549f');rect(g,wx,wy+wh*.46,ww,11,'#4a549f');rect(g,wx-40,wy+wh+16,ww+80,20,'#5a64b0',6);
  // tirai
  for(const sd of [-1,1]){const x0=sd<0?wx-70:wx+ww+70;for(let i=0;i<5;i++){const x=x0-sd*i*26,s=(16+i*9)*Math.sin(t*1.25+i*.55+(sd>0?1:0));g.fillStyle=i%2?'#5b55a6':'#4a4694';g.beginPath();g.moveTo(x-16,wy-50);g.quadraticCurveTo(x-18-sd*s*.3,wy+300,x-18-sd*s,wy+wh+150);g.lineTo(x+20-sd*s,wy+wh+150);g.quadraticCurveTo(x+18-sd*s*.3,wy+300,x+16,wy-50);g.fill()}}rect(g,wx-120,wy-62,ww+240,12,'#7a7cc8',6);
  // sinar bulan di lantai
  g.save();g.globalCompositeOperation='lighter';for(const k of [0,1]){const a=wx+14+k*(ww/2),b=a+ww/2-34;path(g,[[a,wy+20],[b,wy+20],[b+640,930],[a+560,990],[a,wy+wh]],grad(g,a,wy+wh*.4,a+620,960,[0,'rgba(140,160,255,.13)'],[1,'rgba(140,160,255,.015)']));path(g,[[a+420,868],[b+460,868],[b+640,985],[a+570,985]],'rgba(140,160,255,.16)')};g.restore();
  // jam dinding: pukul 2
  g.save();g.translate(1120,300);glow(g,0,0,150,LILAC,.28);g.fillStyle='#8f8ad6';g.beginPath();g.arc(0,0,76,0,TAU);g.fill();g.fillStyle='#e9e8ff';g.beginPath();g.arc(0,0,64,0,TAU);g.fill();g.strokeStyle='#4a4694';g.lineCap='round';for(let i=0;i<12;i++){g.lineWidth=i%3?3:6;g.beginPath();g.moveTo(Math.sin(i*TAU/12)*52,-Math.cos(i*TAU/12)*52);g.lineTo(Math.sin(i*TAU/12)*58,-Math.cos(i*TAU/12)*58);g.stroke()}
  const hand=(a,l,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(a)*l,-Math.cos(a)*l);g.stroke()};hand(TAU/6,31,8,'#3d3a86');hand(.02,46,6,'#3d3a86');const se=Math.floor(t)+out((t%1)*6);hand(se/60*TAU,50,2.5,'#ff78aa');g.fillStyle='#ff78aa';g.beginPath();g.arc(0,0,5,0,TAU);g.fill();g.restore();
  // ranjang dan meja lampu
  rect(g,-260,640,520,210,'#3a3d8a',26);rect(g,-260,690,610,150,'#555ab0',34);rect(g,-260,672,200,74,'#a9b0ea',30);g.fillStyle='#6b6cc4';g.beginPath();g.moveTo(-200,716);g.bezierCurveTo(-20,650+4*Math.sin(t),150,700,352,724);g.lineTo(352,842);g.lineTo(-200,842);g.fill();
  rect(g,930,704,130,14,'#6a6ec0',5);rect(g,944,718,12,112,'#454a98');rect(g,1034,718,12,112,'#454a98');glow(g,996,620,330,[255,190,150],.5*fl);rect(g,991,632,10,72,'#8a86d0');path(g,[[958,640],[1034,640],[1018,578],[974,578]],fl>.5?'#ffd2ae':'#86739a');
  // pintu dengan garis cahaya dan bayangan lewat
  const sh=bump(t,12.4,12.9,13.5,14.1),sx=lerp(1700,1860,(t-12.45)/1.7);path(g,[[1660,232],[1880,60],[1880,1092],[1660,916]],'#2b3074');path(g,[[1684,262],[1856,128],[1856,1046],[1684,908]],'#353b86');g.fillStyle='#c9b8ff';g.beginPath();g.arc(1702,600,9,0,TAU);g.fill();
  const dl=.35+.65*ease((t-12.2)/.8);g.save();g.globalCompositeOperation='lighter';path(g,[[1662,912],[1880,1086],[1880,1102],[1662,922]],rgb([255,214,160],dl));path(g,[[1662,922],[1880,1102],[1560,1180],[1380,960]],grad(g,1700,960,1440,1080,[0,rgb([255,190,140],.28*dl)],[1,'rgba(255,190,140,0)']));g.restore();if(sh>0)path(g,[[sx,912+(sx-1662)*.8],[sx+46,912+(sx-1616)*.8],[sx-70,1130],[sx-150,1080]],`rgba(8,10,40,${.85*sh})`);glow(g,1770,1010,220,[255,190,140],.25*dl);
  for(const p of wad)crumple(g,p);g.save();g.globalCompositeOperation='multiply';rect(g,-400,-400,2700,2100,rgb(mix([196,200,236],[128,132,190],hush)));g.restore();glow(g,996,620,200,[255,190,150],.35*fl);glow(g,1770,1010,200,[255,200,150],.4*dl);
  // karakter memeluk lutut
  const sob=Math.max(0,Math.sin(t*2.1))*Math.max(0,Math.sin(t*6.3))*lerp(3,7,hush),lit=lerp(.55,.14+.07*Math.sin(t*8),hush);g.fillStyle='rgba(5,7,30,.55)';g.beginPath();g.ellipse(BX+40,FY+2,190,24,0,0,TAU);g.fill();g.fillStyle='rgba(6,8,34,.34)';g.beginPath();g.ellipse(BX+110,FY-190,130,200,.1,0,TAU);g.fill();
  glow(g,BX+30,FY-150,400,[130,140,245],.34);
  hero(g,{x:BX,y:FY,s:1.42,t,side:1,toe:1,lit,eyes:hush>.5?'rapat':'tutup',mouth:'sedih',brow:1,tear:ease((t-10.6)/1.2)*.95,face:[lerp(6,12,hush),lerp(6,15,hush)],glowA:1,heartAt:[-12,-128-sob*.4],
    pose:{hip:[13,-32],chest:[-13,-235-sob],head:[lerp(12,26,hush),lerp(-303,-292,hush)-sob],tilt:lerp(.16,.34,hush),FL:[143,-6],FR:[188,-6],kL:-1,kR:-1,HL:[150,-163],HR:[160,-152],eL:-1,eR:-1,l1:182,l2:162,a1:100,a2:86,sit:1}});
  // air mata jatuh menjadi cahaya di lantai
  if(t>10.7)for(let i=0;i<3;i++){const u=((t-10.7)*.5+i/3)%1,x=BX+92+i*10;if(u<.55){const y=FY-300+u/.55*292;glow(g,x,y,26,ICE,.8);g.fillStyle='#d6e6ff';g.beginPath();g.ellipse(x,y,4,7,0,0,TAU);g.fill()}else{const q=(u-.55)/.45;g.strokeStyle=rgb(ICE,.7*(1-q));g.lineWidth=2.5;g.beginPath();g.ellipse(x,FY+4,8+64*q,2+12*q,0,0,TAU);g.stroke()}}
  drawDust(g,mote,t,{c:[170,185,255],r:7,a:.95,box:[560,280,1000,680]});
  cam(g,cx,cy,z,1.25);g.save();g.translate(0,0);drawDrift(g,pg,t,{size:78,vy:24,vx:-10,a:.95,avoid:[BX-60,FY-220,400],glowA:.14});g.restore();
  g.setTransform(1,0,0,1,0,0);drawDust(g,far,t,{c:LILAC,r:20,a:.22,vy:-20});
  const p=[W/2+(BX+30-cx)*z,H/2+(FY-170-cy)*z];return p}
module.exports={suara(){const k=[{t:3.7,d:.9,j:'gerak',k:.7},{t:4.5,d:.68,j:'robek',k:1},{t:5.05,d:1.1,j:'gerak',k:.9},{t:5.25,j:'kepak',x:.2,k:.8},{t:5.35,j:'kepak',x:.8,k:.8},{t:.2,d:3.4,j:'gerak',k:.3},{t:6.4,d:7,j:'gerak',k:.3}];
  for(let i=6;i<14;i++)k.push({t:i,j:'detik',x:.5,k:1-.3*ease((i-7)/6)});                         // jarum detik melompat tiap detik bulat
  for(let n=0;n<40;n++)for(let i=0;i<3;i++){const t=10.7+(n+.55-i/3)*2;if(t>10.9&&t<14)k.push({t,j:'tetes',x:.68,k:.8})} // air mata menyentuh lantai
  for(let i=0;i<7;i++){const t=(Math.PI/2+i*TAU)/2.6;if(t>10&&t<14)k.push({t,j:'detak',k:.7})}
  for(let i=0;i<4;i++)k.push({t:12.5+i*.42,j:'langkahjauh',x:.86+i*.03,k:.8});k.push({t:12.2,d:.9,j:'pintu',x:.9,k:.6});return k},frame(t){const T=t+T0,ins=ease((t-3.7)/.75),u=(t-4.5)/1.75;let p=[W/2,H/2];const g=wipe(O);
  if(ins>0)p=kamar(g,t);if(u<1){const k=wipe(K);cafe(k,t);tear(g,K.c,cl(u),ins)}
  const dk=ease((u-.2)/.8);return{L:O,post:{bloom:lerp(.2,.24,dk),vig:lerp(.3,.62,dk),center:[lerp(W/2,p[0],.6*dk),lerp(H/2,p[1],.5*dk)]}}}};
