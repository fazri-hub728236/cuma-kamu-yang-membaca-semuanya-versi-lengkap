# Lapisan suara: latar tiap adegan + efek yang waktunya dari kejadian.json.
# Sumber: folder bahan/ dibuat dengan earshot (dihitung dari model rekaman domain publik, bebas dipakai); guntur kecil, desir panjang,
# kilau dan lonceng disintesis di sini. Tidak ada rekaman berhak cipta.
# python suara.py <adegan terakhir>   -> ../kerja/latar.wav (lapisan suara) dan ../kerja/campuran.wav (Audio Final + lapisan)
import numpy as np,subprocess,json,re,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('../kerja',exist_ok=True)
sr=48000;LAST=int(sys.argv[1]);TARGET=-31.0;J=json.load(open('adegan.json',encoding='utf8'))[:LAST];EV={k['no']:k for k in json.load(open('kejadian.json'))}
END=J[-1]['selesai'];N=int(round(END*sr));rg=np.random.default_rng(2026);TAU=2*np.pi;db=lambda x:10**(x/20)
def lufs(x):
    e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(sr),'-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True).stderr.decode(errors='ignore')
    return float(re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS',e)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS',e)[-1])
# ---------- bahan dasar ----------
def bp(f,lo,hi,p=0,o=4): f=np.maximum(f,1);return 1/(1+(lo/f)**o)/(1+(f/hi)**o)*np.maximum(f,20)**p
def noise(n,lo,hi,p=0,o=4):
    m=max(n,256);x=np.fft.irfft(np.fft.rfft(rg.standard_normal(m))*bp(np.fft.rfftfreq(m,1/sr),lo,hi,p,o),m)[:n];return x/(np.sqrt((x**2).mean())+1e-12)
def st(n,*a,**k): return np.stack([noise(n,*a,**k),noise(n,*a,**k)],1)          # stereo lebar
def slow(n,dt,lo,hi,pw=1):                                                       # naik-turun acak yang halus
    g=int(n/sr/dt)+4;v=lo+(hi-lo)*rg.random(g)**pw;x=np.arange(n)/sr/dt;i=x.astype(int);u=x-i;u=u*u*(3-2*u);return (v[i]*(1-u)+v[i+1]*u)[:,None]
T=lambda n:np.arange(n)/sr
def pan(x,p): a=np.clip(p,0,1)*.8+.1;return np.stack([x*np.cos(a*np.pi/2),x*np.sin(a*np.pi/2)],1)*1.2
def lobe(n,c,w): t=np.arange(n)/n;return np.exp(-((t-c)/w)**2)
def fade(x,a=.004,b=.02): n=len(x);i,j=min(n,int(a*sr)),min(n,int(b*sr));x=x.copy();x[:i]*=np.linspace(0,1,i).reshape(-1,*[1]*(x.ndim-1));x[-j:]*=np.linspace(1,0,j).reshape(-1,*[1]*(x.ndim-1));return x
_ir={}
def room(x,sec,wet,hi=5200):                                                     # gema ruang
    if (sec,hi) not in _ir:
        n=int(sec*sr);h=st(n,180,hi,-.3)*np.exp(-6.9*T(n)/sec)[:,None];_ir[sec,hi]=h/np.sqrt((h**2).sum(0))
    h=_ir[sec,hi];m=len(x)+len(h);k=1<<int(np.ceil(np.log2(m)));w=np.fft.irfft(np.fft.rfft(x,k,axis=0)*np.fft.rfft(h,k,axis=0),k,axis=0)[:m]
    w[:len(x)]+=0;y=w*wet;y[:len(x)]+=x;return y
def crackle(n,dens,dec): # butiran kecil: renyah kertas dan api
    e=np.zeros(n);k=rg.poisson(dens*n/sr)+1;np.add.at(e,rg.integers(0,n,k),rg.random(k)**2.5);d=np.exp(-T(int(dec*6*sr))/dec);m=n+len(d);q=1<<int(np.ceil(np.log2(m)));return np.fft.irfft(np.fft.rfft(e,q)*np.fft.rfft(d,q),q)[:n]
# ---------- efek ----------
import glob
_b={}
def bahan(nm,i=None):                                                            # salah satu variasi; stereo, puncak 1, dan letak puncaknya
    if nm not in _b:
        fs=sorted(glob.glob(f'bahan/{nm}_*.wav')) or [f'bahan/{nm}.wav'];_b[nm]=[]
        for f in fs: x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float);x=x/np.abs(x).max();w=480;r=(x[:len(x)//w*w]**2).sum(1).reshape(-1,w).mean(1);_b[nm].append((x,int(r.argmax())*w))
    v=_b[nm];return v[int(rg.integers(len(v))) if i is None else i%len(v)]
def ulang(nm,n):                                                                 # latar berputar mulus, mulai di titik acak
    x=bahan(nm,0)[0];x=x/np.sqrt((x**2).mean());k=int(rg.integers(len(x)));return x[(k+np.arange(n))%len(x)]
def geser(x,p): p=np.clip(p,0,1)*.8+.1;return x*np.array([np.cos(p*np.pi/2),np.sin(p*np.pi/2)])*1.3
def warna(x,lo,hi): n=len(x);return np.fft.irfft(np.fft.rfft(x,n,axis=0)*bp(np.fft.rfftfreq(n,1/sr),lo,hi)[:,None],n,axis=0)
def pas(x,c,d=None,cepat=1.):                                                    # kembalikan (suara, letak puncak); cepat>1 = lebih tinggi dan singkat
    if cepat!=1: m=int(len(x)/cepat);i=np.arange(m)*cepat;x=np.stack([np.interp(i,np.arange(len(x)),x[:,k]) for k in(0,1)],1);c=int(c/cepat)
    return x,c
def desir(d,lo=180,hi=1500,c=.5,w=.24):                                          # whoosh lembut: pita bergeser naik lalu turun
    n=int(d*sr);t=T(n)/d;y=np.zeros((n,2));fc=np.geomspace(lo,hi,9);pos=np.clip(1-np.abs(t-c)/.5,0,1)
    for i,f in enumerate(fc): y+=st(n,f*.75,f*1.35)*(np.exp(-((pos*8-i)/1.7)**2)*(f/lo)**-.45)[:,None]
    y*=np.exp(-((t-c)/w)**2)[:,None];return fade(y/np.abs(y).max(),.05*d,.15*d)
NADA={'B':61.735,'C#':69.296,'D':73.416,'E':82.407,'F#':92.499,'G':97.999,'A':110.}
def lonceng(nt,d=2.6,hi=3,n0=6,jeda=.07):                                       # lonceng kaca, disetel ke nada musik
    n=int((d+.6)*sr);y=np.zeros((n,2));t=T(n)
    for i in range(n0):
        f=NADA[nt[i%len(nt)]]*2**(hi+i//len(nt));s=int((i*jeda+rg.uniform(0,.015))*sr);u=t[:n-s];a=.8**i
        v=sum(g*np.sin(TAU*f*r*u+rg.random()*6)*np.exp(-u/(d*q)) for r,g,q in((1,1,.28),(2.003,.32,.17),(3.01,.1,.09),(5.4,.035,.04)))*(1-np.exp(-u/.006));y[s:]+=pan(a*v,.5+.32*(-1)**i)
    y=room(y/np.abs(y).max(),2.2,.3,7000);return fade(y,.002,.4)
def kilau(nt,d=2.2,k=34):                                                        # taburan nada kecil berkilau
    n=int((d+.8)*sr);y=np.zeros((n,2));t=T(n)
    for i in range(k):
        f=NADA[nt[rg.integers(len(nt))]]*2**int(rg.choice([4,5,5,6]));s=int(rg.beta(1.3,2.6)*d*sr);u=t[:n-s];y[s:]+=pan(rg.uniform(.2,1)*np.sin(TAU*f*u)*np.exp(-u/rg.uniform(.08,.3))*(1-np.exp(-u/.004))*(900/f)**.4,rg.random())
    return fade(room(y/np.abs(y).max(),1.8,.3,8000),.002,.4)
def guntur(d=6.,jauh=1.):                                                        # guntur jauh: gemuruh bergulung
    n=int(d*sr);t=T(n);e=sum(a*np.exp(-((t-c)/w)**2) for c,w,a in((.35,.22,.9),(.9,.4,1),(1.8,.55,.7),(2.9,.8,.45),(4.1,1,.22)))*(1-np.exp(-t/.12));e=e[:,None]*slow(n,.11,.45,1)
    y=st(n,34,150*jauh,-.5)*e+.4*st(n,140,480*jauh,-.6)*e**1.7;return fade(y/np.abs(y).max(),.08,1)
def kepakburung(env,d):                                                          # kepak sayap mengikuti jumlah burung di layar
    n=int(d*sr);y=np.zeros((n+4*sr,2));e=np.array(env)/max(env)
    for i in range(0,len(env),5):
        if e[i]>.04: x,_=pas(*bahan('sayap'),cepat=rg.uniform(1.1,1.5));s=int(i/30*sr);y[s:s+len(x)]+=geser(x,rg.random())*e[i]**.7*rg.uniform(.3,1)
    y=y[:n];return y/np.abs(y).max()
# ---------- latar ----------
lerp=lambda a,b,s:a+(b-a)*s
def dengung(n,f=100): t=T(n);return (np.sin(TAU*f*t)*.5+np.sin(TAU*2*f*t)+.4*np.sin(TAU*6*f*t+1)*.4)[:,None]*slow(n,.5,.6,1)*np.ones((1,2))
I=lambda t,a,b:np.interp(t,a,b)[:,None]
# tiap adegan: fungsi(n, t lokal) -> latar stereo. WAJIB ada untuk setiap adegan yang dirender.
LATAR={
1:lambda n,t:.8*ulang('hujan',n)+1.0*ulang('kota',n)*I(t,[0,5,9,12],[1,.9,.6,.5])+.45*warna(ulang('kafe',n),200,2600)*I(t,[0,3,7,12],[1,1,.5,.4])+.22*ulang('angin',n),
2:lambda n,t:1.0*ulang('kafe',n)*I(t,[0,6.1,6.9,7.6,8.6],[1,1,.6,.25,0])+(.9*warna(ulang('hujanjendela',n),90,2600)+.3*warna(ulang('angin',n),90,600)+.06*dengung(n))*I(t,[0,6.1,7.6,8.6,18],[.12,.12,.6,1,1]),
3:lambda n,t:.9*ulang('angin',n)*I(t,[0,7,9,18],[1,1,.65,.65])+.4*ulang('hujan',n)+.25*warna(ulang('kota',n),50,900)+.38*ulang('jangkrik',n)*I(t,[0,4,8,18],[.2,.3,1,1])+.04*dengung(n)*I(t,[0,5,7.5,18],[0,0,1,1]),
}
# keras tiap jenis efek (dB puncak, sebelum penyetelan akhir) dan pembuatnya
def buat(e,no):                                                                  # -> suara, keras (dB puncak), letak puncak yang jatuh tepat di waktu kejadian
    j=e['j'];k=e.get('k',1);x=e.get('x',.5);d=e.get('d',1);nt=NT.get((no,round(e['t'],1)),['B','D','F#','A']);kd=20*np.log10(k+.03);v=rg.uniform(.88,1.14)
    if j=='kertas':y,c=pas(*bahan('lembar'),cepat=v*lerp(1.2,.85,k));return geser(warna(y,150,lerp(5000,10000,k)),x),-21+1.1*kd,c
    if j=='kepak':y,c=pas(*bahan('kertas'),cepat=1.1);return geser(y,x),-17,c
    if j=='balik':y,c=pas(*bahan('balik'),cepat=v);return geser(y,x),-17+kd,c
    if j=='buka':y,c=pas(*bahan('balik',2),cepat=1.1);return geser(y,x),-13,int(c*.5)
    if j=='robek':
        y,c=pas(*bahan('robek',0),cepat=1.3);z,_=pas(*bahan('robek',2),cepat=1.0);q=np.zeros((int(1.5*sr),2));q[:len(y)]+=y;i=int(.22*sr);q[i:i+len(z)]+=.8*z;return room(q,.5,.12),-13,int(.02*sr)
    if j=='gerak':return desir(d,150,900 if d>2 else 1500),(-27 if d>2 else -17)+kd,0
    if j=='balikbab':
        y=desir(d+.35,160,1700,.45)*.7;z,_=pas(*bahan('balik',2),cepat=1.05);q,_=pas(*bahan('kertas'),cepat=.8);n=max(len(y),len(z),len(q)+int(.3*sr));o=np.zeros((n,2));o[:len(y)]+=y;o[:len(z)]+=z;i=int(.3*sr);o[i:i+len(q)]+=.4*q;return room(o,.8,.14),-9,0
    if j=='kilat':
        if k<1:return desir(.5,400,2600,.2,.2),-27,0
        y,c=bahan('guntur',2);return warna(y,40,900),-7,0
    if j=='ledakan':
        a=lonceng(nt,2.8);b=kilau(nt,2.4);c=desir(1.9,120,1300,.22,.2);q,_=bahan('desir',0);n=max(map(len,(a,b,c)));y=np.zeros((n,2));y[:len(a)]+=.6*a;y[:len(b)]+=.5*b;y[:len(c)]+=.6*c;return y,-8,0
    if j=='lonceng':return lonceng(nt,2.4,3,4,.11),-15,0
    if j=='bintang':return kilau(nt,.8,9),-24,0
    if j=='detak':                                                               # satu lub-dub, diredam supaya lembut
        y,_=bahan('detak',0);y=fade(y[int(1.78*sr):int(2.32*sr)],.01,.12);return room(warna(y,35,420),.4,.12),-15+kd,int(.06*sr)
    if j=='detik':y,c=bahan('detik',int(round(e['t'])));return room(warna(y,300,6500),.45,.16),-18+kd,c
    if j=='tetes':y,c=bahan('air');return room(geser(y,x),1.1,.2),-20,c
    if j=='langkah':y,c=pas(*bahan('langkah'),cepat=v);q,_=bahan('lembar');y=y.copy();m=min(len(y),len(q));y[:m]+=.18*q[:m];return geser(warna(y,60,4200),x),-14+kd,c
    if j=='langkahjauh':y,c=bahan('langkah');return room(warna(geser(y,x),60,700),.5,.3,900),-18,c
    if j=='pintu':y,c=bahan('pintu',0);return room(warna(geser(y,x),100,2200),.6,.2,2500),-23,int(.2*sr)
    if j=='tumpuk':
        y,c=bahan('tumpuk',0);q,_=bahan('kertas');o=np.zeros((2*sr,2));o[:len(y)]+=y
        for i,a in((.08,.5),(.15,.35)): m=int(i*sr);o[m:m+len(y)]+=a*y
        o[:len(q)]+=.25*q[:2*sr];return room(geser(o,x),.6,.12),-10,c
    if j=='bangku':y,_=bahan('derit',0);y=fade(y[int(1.35*sr):int(1.95*sr)],.05,.15);return room(warna(geser(y,x),120,2600),.4,.15),-22,int(.3*sr)
    raise SystemExit(f'Adegan {no}: jenis efek "{j}" belum dibuat')
NT={(1,9.4):['D','B','F#'],(3,42.9):['A','C#','F#'],(3,45.5):['A','F#','C#'],(3,45.4):['A','F#','C#']}
TUNDA={'kilat':.75}                                                              # guntur datang setelah kilat karena jauh
# ---------- rakit ----------
X=int(.45*sr);bed=np.zeros((N+8*sr,2));eff=np.zeros((N+8*sr,2));rep=[]
for a in J:
    no=a['no']
    if no not in LATAR or no not in EV: raise SystemExit(f'Adegan {no} BELUM PUNYA SUARA: tambahkan LATAR[{no}] dan suara() di adegan/{no:02d}.js')
    s0,s1=int(round(a['mulai']*sr)),int(round(a['selesai']*sr));l=X if no>1 else 0;r=X if a is not J[-1] else 0;n=s1-s0+l+r;t=(np.arange(n)-l)/sr
    y=LATAR[no](n,t);m,_=lufs(y);y*=db(-35-m);c=np.sin(np.linspace(0,np.pi/2,2*X))[:,None]      # tiap latar disetel sama keras
    if l:y[:2*X]*=c
    if r:y[-2*X:]*=c[::-1]
    bed[s0-l:s1+r]+=y
    for e in EV[no]['kejadian']:
        z,g,c0=buat(e,no);z=z/(np.abs(z).max()+1e-9)*db(g-6);s=int((e['t']+(TUNDA.get(e['j'],0) if e.get('k')==1 else 0))*sr)-c0
        if s<0: z=z[-s:];s=0
        z=z[:len(eff)-s];eff[s:s+len(z)]+=z
    if EV[no]['burung']: b=kepakburung(EV[no]['burung'],a['selesai']-a['mulai']);eff[s0:s0+len(b)]+=b*db(-23)
L=(bed+eff)[:N]
# lebih pelan lagi saat ada suara narasi
seg=[]
for q in json.load(open('../Transkrip.json',encoding='utf8'))['segments']:
    for w in q['words']:
        if seg and w['start']-seg[-1][1]<.45: seg[-1][1]=w['end']
        else: seg.append([w['start'],w['end']])
t=T(N);duk=np.zeros(N)
for s,e in seg:
    if s<END+1: i,j=max(0,int((s-.3)*sr)),min(N,int((e+.6)*sr));u=t[i:j];duk[i:j]=np.maximum(duk[i:j],np.minimum(np.clip((u-s+.22)/.22,0,1),np.clip((e+.5-u)/.5,0,1)))
duk=duk*duk*(3-2*duk);L*=db(-5*duk)[:,None]
e=np.ones(N);k=int(.5*sr);e[:k]=np.linspace(0,1,k);k=int(.35*sr);e[-k:]=np.linspace(1,0,k);L*=e[:,None]
seim=np.zeros(N)
for a in J:                                                                      # samakan keras antaradegan (geser paling banyak 4 dB, perpindahan halus)
    i,j=int(a['mulai']*sr),int(a['selesai']*sr);seim[i:j]=lufs(L[i:j])[0]
r=seim.mean();seim=np.clip(r-seim,-4,4);w=int(.6*sr);c=np.cumsum(np.concatenate([np.full(w,seim[0]),seim,np.full(w,seim[-1])]));seim=((c[2*w:]-c[:-2*w])/(2*w))[:N];L[:len(seim)]*=db(seim)[:,None]
m,_=lufs(L);g=db(TARGET-m);L*=g
# ---------- pemeriksaan: tidak boleh ada adegan yang kosong ----------
gagal=[]
for a in J:
    s,q=int(a['mulai']*sr),int(a['selesai']*sr);x=L[s:q];w=int(.4*sr);r=np.sqrt((x[:len(x)//w*w].reshape(-1,w*2)**2).mean(1));r=r[2:-2] if len(r)>8 else r;v=lufs(x)[0];lo=20*np.log10(r.min()+1e-9);ne=len(EV[a['no']]['kejadian'])
    print(f"adegan {a['no']:2d}: {v:.1f} LUFS, bagian terpelan {lo:.1f} dB, {ne} efek")
    if v<-36 or lo<-52 or ne<3:gagal.append(a['no'])
if gagal: raise SystemExit(f'ADEGAN TERLALU SEPI: {gagal}')
for a in J[1:]:
    q=lambda p,r:20*np.log10(np.sqrt((L[int(p*sr):int(r*sr)]**2).mean())+1e-9);s=a['mulai'];print(f"sambungan {s}: {q(s-1.2,s-.5):.1f} | {q(s-.35,s+.35):.1f} | {q(s+.5,s+1.2):.1f} dB")
SRC='../Audio Final.wav' if os.path.exists('../Audio Final.wav') else '../kerja/audio_final_git.wav'   # salinan identik dari Git
A=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',SRC,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float)[:N]
M=A+L[:len(A)];lm,pm=lufs(M);print('lapisan',lufs(L),'| Audio Final',lufs(A),'| campuran',(lm,pm))
bc=(duk>.95);rs=lambda x:10*np.log10((x[bc[:len(x)]]**2).mean());print(f'saat narasi: Audio Final {rs(A):.1f} dB, lapisan {rs(L):.1f} dB')
def simpan(p,x,f=None): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(sr),'-i','-',*(['-af',f] if f else []),'-c:a','pcm_s24le','-ar',str(sr),p],input=x.astype('<f4').tobytes(),check=True)
simpan('../kerja/latar.wav',L)
# puncak: hanya bila campuran melewati -1,2 dBTP, pembatas halus menahan puncaknya saja (level lain tetap)
lim=pm>-1.2;simpan('../kerja/campuran.wav',M,'aresample=192000,alimiter=limit=0.85:level=0:attack=4:release=60,aresample=48000' if lim else None);print('pembatas puncak dipakai:',lim)
