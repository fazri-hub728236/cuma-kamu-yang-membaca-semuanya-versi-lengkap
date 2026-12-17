# python lompat.py <video> [detik awal adegan ini] : cari lompatan per kotak gambar (benda muncul/hilang mendadak, kedip)
import sys,subprocess,numpy as np
v=sys.argv[1];t0=float(sys.argv[2]) if len(sys.argv)>2 else 0;W,H=192,112
d=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'scale={W}:{H}:flags=area','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(np.float32)
m=np.abs(np.diff(d,axis=0)).reshape(len(d)-1,14,8,24,8).mean((2,4));N=len(m);nb=np.zeros_like(m)
for k in(-2,-1,1,2): nb=np.maximum(nb,np.roll(m,k,0))
x=m-1.4*nb;x[:2]=0;x[-2:]=0;out=[]
for i in range(N):
    if x[i].max()>6: y,c=np.unravel_index(x[i].argmax(),(14,24));out.append(f'{t0+(i+1)/30:.2f}s(kotak {int((x[i]>6).sum())}, maks {x[i].max():.0f} di {c*80},{y*77})')
# kedip: naik lalu turun berulang pada kecerahan seluruh layar
b=d.mean((1,2));e=np.diff(b);f=[t0+(i+1)/30 for i in range(1,len(e)) if e[i]*e[i-1]<0 and min(abs(e[i]),abs(e[i-1]))>2.5]
print(v[-7:-4],len(d),'frame; lompat',len(out),'|',' '.join(out[:26]),'| kedip',[round(q,2) for q in f[:12]])
