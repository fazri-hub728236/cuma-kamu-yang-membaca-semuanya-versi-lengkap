// node kejadian.js <adegan terakhir> : jalankan kode gambar tanpa menggambar, catat waktu kejadian untuk suara.py -> kejadian.json
process.env.CATAT='1';const L=require('./lib.js'),{CT,W,H,FPS}=L,J=require('./adegan.json'),N=+process.argv[2],out=[];
for(const a of J.slice(0,N)){const m=require(`./adegan/${String(a.no).padStart(2,'0')}.js`);if(!m.suara)throw Error(`Adegan ${a.no} belum punya daftar suara`);
  const ev=m.suara().map(e=>({...e,t:+(a.mulai+e.t).toFixed(3)})).filter(e=>e.t<a.selesai),F=[],burung=[];let prev=new Map();
  for(let f=Math.round(a.mulai*FPS);f<Math.round(a.selesai*FPS);f++){CT.pages=new Map();CT.birds=0;m.frame(f/FPS-a.mulai);burung.push(+CT.birds.toFixed(1));
    for(const [id,p] of CT.pages){const q=prev.get(id);if(q&&q.fl*p.fl<0&&p.a>.35&&p.h>26&&p.x>-p.h&&p.x<W+p.h&&p.y>-p.h&&p.y<H+p.h)F.push({t:+(f/FPS).toFixed(3),j:'kertas',x:+L.cl(p.x/W).toFixed(2),k:+Math.min(1,.18+p.h*p.a/190).toFixed(2)})}prev=CT.pages}
  // paling keras dulu, beri jarak supaya tiap gemerisik terdengar sendiri
  const pick=[];for(const e of F.sort((p,q)=>q.k-p.k))if(pick.every(o=>Math.abs(o.t-e.t)>.11))pick.push(e);
  const all=[...ev,...pick].sort((p,q)=>p.t-q.t),c={};all.forEach(e=>c[e.j]=(c[e.j]||0)+1);out.push({no:a.no,mulai:a.mulai,selesai:a.selesai,kejadian:all,burung:burung.some(v=>v>0)?burung:null});console.log(a.no,JSON.stringify(c))}
require('fs').writeFileSync('kejadian.json',JSON.stringify(out));
