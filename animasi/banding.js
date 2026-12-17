// node banding.js <folder video vertikal> <keluaran.png> : frame versi vertikal (kiri) di samping frame versi 16:9 (kanan)
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
GlobalFonts.registerFromPath('C:/Windows/Fonts/Quicksand-Bold.ttf','QB');GlobalFonts.registerFromPath('C:/Windows/Fonts/Quicksand-Medium.ttf','QM');
// judul, [video lama, detik, kotak potong x,y,lebar], [detik baru, x,y,lebar]; tinggi potong = lebar (persegi)
const P=[['Karakter utama',['01',7.6,90,330,900],[11,610,170,700]],
['Kerumunan dan payung di jalan',['01',2.6,0,700,1080],[2.6,700,330,740]],
['Teman-teman',['03',3.4,60,640,980],[13.3,180,70,1000]],
['Menangis sendirian',['02',12.2,90,900,760],[23.2,800,170,760]],
['Keluarga dan bayi',['02',7.2,250,640,800],[48,620,180,720]],
['Orang dewasa di jalan',['04',1.0,60,800,1000],[175.2,1130,150,790]]];
(async()=>{const T=430,G=26,X0=40,Y0=150,c=createCanvas(X0*2+2*(2*T+10)+60,Y0+3*(T+78)+10),g=c.getContext('2d');g.fillStyle='#15123c';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';g.font='44px QB';g.fillText('Karakter: versi vertikal (lama) dan versi 16:9 (baru)',X0,66);g.font='24px QM';g.fillStyle='#cfc4ff';g.fillText('Kiri: frame video lama.  Kanan: frame baru, digambar dengan kode karakter yang sama.',X0,104);
 for(const[i,[j,l,b]]of P.entries()){const x=X0+(i%2)*(2*T+70),y=Y0+Math.floor(i/2)*(T+78),a=path.join(os.tmpdir(),`bl${i}.png`),d=path.join(os.tmpdir(),'bb');execFileSync('ffmpeg',['-v','error','-y','-ss',String(l[1]),'-i',`${process.argv[2]}/Scene ${l[0]}.mp4`,'-frames:v','1','-update','1',a]);execFileSync('node',['render.js','foto',String(b[0]),d],{env:{...process.env,SAMPAI:'14'}});
  const A=await loadImage(a),B=await loadImage(`${d}${b[0]}.png`);g.font='26px QB';g.fillStyle='#fff';g.fillText(j,x,y-10);for(const[k,im,q,t]of[[0,A,[l[2],l[3],l[4]],'LAMA'],[1,B,[b[1],b[2],b[3]],'BARU']]){const X=x+k*(T+10);g.drawImage(im,q[0],q[1],q[2],q[2],X,y+6,T,T);g.fillStyle=k?'#f4639b':'#5b55a6';g.beginPath();g.roundRect(X+12,y+18,86,34,10);g.fill();g.fillStyle='#fff';g.font='20px QB';g.fillText(t,X+25,y+42)}}
 fs.writeFileSync(process.argv[3],c.toBuffer('image/png'))})();
