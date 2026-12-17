# python ambil_karakter.py <scene11.js dari repo versi vertikal>
# Menyusun characters.js dari kode ASLI versi vertikal: tiap fungsi disalin utuh, lalu hanya tambalan kecil di TAMBAL yang diterapkan.
import sys,re
src=open(sys.argv[1],encoding='utf8').read().split('\n')
starts=[i for i,l in enumerate(src) if re.match(r'(function|const|let|var|\{|\[|for|papers|//|module|if)\b|^[\{\[]|^//',l)]
def blok(pola):
    i=next(k for k,l in enumerate(src) if l.startswith(pola));j=i+1
    # sampai kurung seimbang
    def seimbang(t):
        t=re.sub(r"//[^\n]*$|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`",'',t,flags=re.M);return sum(t.count(a)-t.count(b) for a,b in('{}','()','[]'))==0
    while not seimbang('\n'.join(src[i:j])): j+=1
    return '\n'.join(src[i:j])
AMBIL=['const cl=','const ease=','const mixc=','const ROSE=','function glow(','const HK=','function person(','function hero(','const HEART=','const at=','const st=','const rrct=','const disc=','const lids=','function adult(','function family(','const hex=','let NIGHT=','const FR=','function fig(','function heroFig(','function adultFriend(','const gl=','const walkP=','const lp=','const mixP=','const flick=','function me6(','function sit(','const STAND=','const tear=','const FK=','const F_=','const half=','const hue=','const shiftP=','const SIT6=','const thing=','const dog9=','const balloon9=','function bench9(','const seat9=','const couple9=','const cat11=']
out=[]
for a in AMBIL:
    b=blok(a)
    out.append(b)
kode='\n'.join(out)
TAMBAL=[
 # sit(): duduk memeluk lutut di kamar; kini kepala, tangan, dan hati bisa digerakkan sedikit (o), wajah sedih/air mata dari me6()
 ("function sit(g,C,t){at(g,C,-.02,0,0,g=>{g.scale(-HK,HK);","function sit(g,t,o){const u=1,e=o.ex,m=o.mouth,ey=o.ey,ink='#9d95dc';{g.scale(HK,HK);"),
 ("g.lineWidth=14;g.beginPath();g.moveTo(nx-6,ny+26);g.quadraticCurveTo(26,-96,88,-92);g.lineTo(112,-96);g.stroke();g.fillStyle=G;g.beginPath();g.arc(112,-96,11,0,TAU);g.fill();","const lengan=()=>{g.strokeStyle=G;g.lineWidth=14;g.beginPath();g.moveTo(nx-6,ny+26);g.quadraticCurveTo(...o.c,...o.m);g.lineTo(...o.h);g.stroke();g.fillStyle=G;g.beginPath();g.arc(...o.h,11,0,TAU);g.fill()};lengan();"),
 ("g.fillStyle='#f4639b';HEART(g,24*(1+.04*Math.sin(t*2.2)));g.restore();","g.fillStyle=rgb(mixc([244,99,155],[112,74,130],o.dim));HEART(g,24*(1+.04*Math.sin(t*2.2)));g.restore();"),
 ("const hx=56,hy=-270+br,F=","g.save();g.translate(56+o.dx,-270+br+o.dy);g.rotate(o.ht);const hx=0,hy=0,F="),
 ("for(const k of [2,42]){g.beginPath();g.arc(hx+k,hy+16,11.5,Math.PI*.15,Math.PI*.85);g.stroke()}})}","""for(const k of [2,42]){g.beginPath();g.arc(hx+k+e,hy+16+ey,11.5,Math.PI*.15,Math.PI*.85);g.stroke();if(o.sad){const s=k<20?-1:1;g.lineWidth=3.2;g.beginPath();g.moveTo(22+e+s*33,ey-2);g.lineTo(22+e+s*12,ey-9);g.stroke();g.lineWidth=4.6}}
    if(o.tears)for(const k of[-1,1]){const x=22+e+k*23;g.strokeStyle=`rgba(120,180,255,${.55*o.tears})`;g.lineWidth=5;g.beginPath();g.moveTo(x,ey+29);g.quadraticCurveTo(x+k*4,ey+42,x+k*1.3,ey+60);g.stroke();const q=(t*.7+(k>0?.45:0))%1;disc(g,`rgba(190,222,255,${o.tears*(1-q*.4)})`,x+k*2,ey+29+q*37,4.2,5.8)}
    if(m!==null&&m!==undefined){g.strokeStyle=ink;g.lineWidth=4.2;g.beginPath();if(m>0)g.arc(22+e,ey+31-9.6*m,6.4+11*m,Math.PI*(.5-.33*m),Math.PI*(.5+.33*m));else if(m<0)g.arc(22+e,ey+44-9.6*m,12.8,Math.PI*(1.5+.28*m),Math.PI*(1.5-.28*m));else{g.moveTo(16+e,ey+38);g.lineTo(28+e,ey+38)}g.stroke()}
    g.restore();if(o.atas)lengan()}}"""),
 # me6: mulut boleh tidak digambar (seperti hero() asli) dan wajah tertawa milik heroFig()
 ("for(const k of[-1,1]){g.beginPath();g.arc(e+k*23*u,ey,12.5*u,Math.PI*.15,Math.PI*.85);g.stroke();if(o.sad)","for(const k of[-1,1]){g.beginPath();if(o.laugh)g.arc(e+k*23*u,ey+13*u,12.5*u,Math.PI*1.15,Math.PI*1.85);else g.arc(e+k*23*u,ey,12.5*u,Math.PI*.15,Math.PI*.85);g.stroke();if(o.sad)"),
 ("const m=o.mouth??0;g.strokeStyle=ink;g.lineWidth=4.2*u;g.beginPath();if(m>0)","const m=o.mouth??0;g.strokeStyle=ink;g.lineWidth=4.2*u;g.beginPath();if(o.laugh){g.fillStyle='#9a6fae';g.ellipse(e,ey+26*u,15*u,(15+3*Math.sin(t*9))*u,0,0,Math.PI);g.fill();g.fillStyle='rgba(255,130,170,.35)';for(const k of[-38,38]){g.beginPath();g.ellipse(e+k*u,ey+22*u,9*u,6*u,0,0,TAU);g.fill()}g.beginPath()}else if(o.mouth===null){}else if(m>0)"),
 ("NIGHT=.3;g.save();g.globalAlpha=cl((p.D-1.1)/.7)","NIGHT=a.malam??.3;g.save();g.globalAlpha*=cl((p.D-1.1)/.7)"),
 ("g.fillStyle=tc('#c46a98');g.beginPath();g.moveTo(-.48,-1.8)","g.fillStyle=tc(a.payung||'#c46a98');g.beginPath();g.moveTo(-.48,-1.8)"),
]
for a,b in TAMBAL:
    assert kode.count(a)==1,(kode.count(a),a[:90]);kode=kode.replace(a,b)
KEPALA='''// characters.js - DIBUAT OTOMATIS oleh ambil_karakter.py dari animasi/source/scene11.js versi vertikal. Jangan diubah langsung.
// Semua bentuk, proporsi, tebal garis, warna, wajah, dan gerak karakter di bawah ini adalah kode asli versi vertikal.
const W=1920,H=1080,TAU=Math.PI*2,XW=0,ZW=-3.4,Y0=0;
// kamera datar pengganti kamera 3D: C={px,py,s} = titik kaki di layar dan piksel per meter
const pr=(C,X,Y,Z)=>({x:C.px+X*C.s,y:C.py-Y*C.s,D:9,s:C.s});
'''
EKOR=open('characters_16x9.js',encoding='utf8').read()
open('characters.js','w',encoding='utf8').write(KEPALA+kode+'\n\n'+EKOR)
print('characters.js',len(kode),'huruf kode asli,',len(AMBIL),'bagian')
