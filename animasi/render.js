// node render.js foto <detik,...> <awalan>   |   node render.js rentang <f0> <f1> (rgba ke stdout)
const L=require('./lib.js'),{W,H,FPS,ease}=L,fs=require('fs'),J=require('./adegan.json'),{teks}=require('./teks.js');
const mods={},mod=n=>mods[n]??=require(`./adegan/${String(n).padStart(2,'0')}.js`),A=L.layer(),B=L.layer(),ADA=+(process.env.SAMPAI||3),FD=.3;
function satu(i,T,dst){const r=mod(J[i].no).frame(T-J[i].mulai);const g=L.wipe(dst);g.drawImage(r.L.c,0,0);L.post(dst,r.post||{});if(r.after)r.after(dst)}
function frame(T){let i=J.findIndex(a=>T<a.selesai-1e-4);if(i<0||i>=ADA)i=ADA-1;satu(i,T,A);
  const a=J[i];if(i+1<ADA&&T>a.selesai-FD){satu(i+1,T,B);A.g.globalAlpha=.5*ease((T-a.selesai+FD)/FD);A.g.drawImage(B.c,0,0);A.g.globalAlpha=1}
  else if(i>0&&T<a.mulai+FD){satu(i-1,T,B);A.g.globalAlpha=.5*(1-ease((T-a.mulai)/FD));A.g.drawImage(B.c,0,0);A.g.globalAlpha=1}
  const k=ease(T/.9);if(k<1){A.g.fillStyle=`rgba(3,4,18,${1-k})`;A.g.fillRect(0,0,W,H)}if(!process.env.TANPA_TEKS)teks(A.g,T);return A}
const [,,m,x,y]=process.argv;
if(m==='foto')for(const s of x.split(',')){const t0=Date.now();fs.writeFileSync(`${y}${s}.png`,frame(+s).c.toBuffer('image/png'));console.log(s,Date.now()-t0,'ms')}
else if(m==='rentang')for(let i=+x;i<+y;i++){const d=frame(i/FPS).g.getImageData(0,0,W,H).data;let k=0;while(k<d.length)k+=fs.writeSync(1,d,k)}
