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
