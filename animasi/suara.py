# Lapisan suara: latar tiap adegan + efek yang waktunya dari kejadian.json.
# Sumber: folder bahan/ dibuat dengan earshot (dihitung dari model rekaman domain publik, bebas dipakai); guntur kecil, desir panjang,
# kilau dan lonceng disintesis di sini. Tidak ada rekaman berhak cipta.
# python suara.py <adegan terakhir>   -> ../kerja/latar.wav (lapisan suara) dan ../kerja/campuran.wav (Audio Final + lapisan)
import numpy as np,subprocess,json,re,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('../kerja',exist_ok=True)
sr=48000;LAST=int(sys.argv[1]);TARGET=-30.3;J=json.load(open('adegan.json',encoding='utf8'))[:LAST];EV={k['no']:k for k in json.load(open('kejadian.json'))}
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
def aurora(n):                                                                  # dengung cahaya langit, mengikuti nada D A E
    t=T(n);y=np.zeros((n,2))
    for f,p in((146.83,.2),(220.,.8),(329.63,.35),(440.,.65)): y+=pan(np.sin(TAU*f*t+2*np.sin(TAU*.21*t+f)),p)*slow(n,2.6,.1,1)
    return y
def dengung(n,f=100): t=T(n);return (np.sin(TAU*f*t)*.5+np.sin(TAU*2*f*t)+.4*np.sin(TAU*6*f*t+1)*.4)[:,None]*slow(n,.5,.6,1)*np.ones((1,2))
I=lambda t,a,b:np.interp(t,a,b)[:,None]
# tiap adegan: fungsi(n, t lokal) -> latar stereo. WAJIB ada untuk setiap adegan yang dirender.
LATAR={
1:lambda n,t:.8*ulang('hujan',n)+1.0*ulang('kota',n)*I(t,[0,5,9,12],[1,.9,.6,.5])+.45*warna(ulang('kafe',n),200,2600)*I(t,[0,3,7,12],[1,1,.5,.4])+.22*ulang('angin',n),
2:lambda n,t:1.0*ulang('kafe',n)*I(t,[0,3.7,4.5,5.2,6.2],[1,1,.6,.25,0])+(.9*warna(ulang('hujanjendela',n),90,2600)+.3*warna(ulang('angin',n),90,600)+.06*dengung(n))*I(t,[0,3.7,5.2,6.2,14],[.12,.12,.6,1,1]),
3:lambda n,t:.9*ulang('angin',n)*I(t,[0,4.5,6,14],[1,1,.65,.65])+.4*ulang('hujan',n)+.25*warna(ulang('kota',n),50,900)+.38*ulang('jangkrik',n)*I(t,[0,3,5.5,14],[.2,.3,1,1])+.04*dengung(n)*I(t,[0,3,5,14],[0,0,1,1]),
4:lambda n,t:(.8*ulang('angin',n)+.5*warna(ulang('kota',n),50,700))*I(t,[0,4.2,5.8,12],[1,1,.25,.25])+(.55*warna(ulang('hujanjendela',n),90,1600)+.35*ulang('jangkrik',n)+.3*st(n,60,240,-.6)*slow(n,2,.6,1))*I(t,[0,4.2,5.8,12],[.1,.1,1,1]),
5:lambda n,t:(.8*warna(ulang('hujanjendela',n),90,2400)+.35*warna(ulang('angin',n),120,700)+.3*warna(ulang('kafe',n),200,900)*I(t,[0,7.5,9.5,11],[0,.1,1,1]))*I(t,[0,10.9,11.8,18],[1,1,.15,.15])+(.4*ulang('api',n)*I(t,[0,12,14,18],[0,0,1,1])+.75*ulang('sungai',n)*I(t,[0,13,15,18],[0,0,1,1])+.5*ulang('hujan',n))*I(t,[0,10.9,11.8,18],[0,0,1,1]),
6:lambda n,t:.6*ulang('jangkrik',n)+.55*warna(ulang('kafe',n),220,3200)*I(t,[0,8.5,10.7,12.2,14],[1,1,.8,.12,.1])+.6*ulang('angin',n)*I(t,[0,7,12,14],[.45,.6,1.1,1.1])+.2*warna(ulang('kota',n),50,700),
7:lambda n,t:.8*ulang('sungai',n)+.45*warna(ulang('kota',n),50,900)+.4*ulang('angin',n)+.18*ulang('jangkrik',n),
8:lambda n,t:.7*ulang('sungai',n)+.95*ulang('hujan',n)*I(t,[0,1.4,3.6,13],[.02,.05,1,1])+.5*ulang('angin',n)*I(t,[0,5,9,13],[.6,.7,1.1,1.1]),
9:lambda n,t:1.0*ulang('angin',n)*I(t,[0,6.3,8.5,11,12.6,17],[1,1,.3,.3,.9,.9])+.5*ulang('burung',n)*I(t,[0,6,7.6,11.4,12.6,17],[1,1,0,0,.8,.8])+.75*st(n,42,170,-.5)*slow(n,1.4,.6,1)*I(t,[0,6.3,8.5,11,12.6,17],[0,0,1,1,.15,.1]),
10:lambda n,t:(.75*warna(ulang('hujanjendela',n),90,2600)+.3*warna(ulang('angin',n),90,600))*I(t,[0,4,5.3,13],[1,1,.35,.3])+1.15*ulang('keran',n)*I(t,[0,8.7,9.2,10.5,11.6,13],[0,0,.75,.8,1.25,1.25])+.07*dengung(n)*I(t,[0,4,5.3,13],[.2,.2,1,1])+.25*st(n,60,260,-.5),
11:lambda n,t:.8*ulang('keran',n)*I(t,[0,.5,3,3.7,13],[1,1,1,.06,.05])+.75*warna(ulang('hujanjendela',n),90,2800)+.07*dengung(n)*I(t,[0,8.9,9.1,13],[1,1,0,0])+.25*warna(ulang('kota',n),50,700)*I(t,[0,8.9,10,13],[.3,.3,1,1]),
12:lambda n,t:(.55*warna(ulang('kota',n),50,1200)+.5*st(n,70,420,-.5)*(.6+.4*np.sin(TAU*2.2*t)[:,None])+.4*warna(ulang('hujanjendela',n),90,2400))*I(t,[0,6.6,7.6,14],[1,1,.12,.12])+(.8*ulang('hujan',n)+.8*ulang('angin',n)+.5*warna(ulang('kafe',n),150,900)*I(t,[0,9,10.5,11.9,12.2,14],[0,0,1,1,0,0]))*I(t,[0,6.6,7.6,14],[0,0,1,1]),
13:lambda n,t:(.5*ulang('burung',n)*(.5+.5*np.cos(TAU*.46*t)[:,None])+.45*ulang('jangkrik',n)*(.5-.5*np.cos(TAU*.46*t)[:,None])+.9*warna(ulang('ombak',n),60,2600)*I(t,[0,4.4,6,9.4,10.4,18],[.05,.05,1,1,.05,0])+.3*st(n,60,260,-.6))*I(t,[0,10.9,11.8,18],[1,1,0,0])+(.8*ulang('hujan',n)+.75*ulang('kota',n)+.3*ulang('burung',n))*I(t,[0,10.9,11.8,18],[0,0,1,1]),
14:lambda n,t:1.0*ulang('kafe',n)*I(t,[0,5.9,6.9,8.7,9.6,13],[1,1,.10,.08,.04,.04])+.4*gelas(n)*I(t,[0,5.9,6.6,13],[1,1,0,0])+.5*st(n,48,110,-.2)*(.35+.65*np.maximum(0,np.sin(TAU*1.6*t))[:,None]**3)*I(t,[0,5.9,6.9,13],[1,1,.1,.05])+.5*st(n,60,320,-.6)*slow(n,1.5,.6,1)*I(t,[0,5.9,7,13],[0,0,1,.8])+.45*ulang('angin',n)*I(t,[0,5.9,7,13],[0,0,1,1]),
15:lambda n,t:.7*warna(ulang('angin',n),90,900)+.09*dengung(n)+.7*st(n,60,300,-.5)*slow(n,1.8,.6,1)+.3*warna(ulang('kafe',n),200,900)*I(t,[0,4.6,6.4,13],[1,.6,0,0]),
16:lambda n,t:.75*warna(ulang('hujanjendela',n),120,3200)+.6*st(n,50,260,-.5)*slow(n,1.7,.6,1)+.07*dengung(n)+.55*warna(ulang('angin',n),300,2400)*I(t,[0,8.8,10.6,14],[.1,.1,1,1]),
17:lambda n,t:.9*warna(ulang('angin',n),240,2600)*I(t,[0,5.2,7.2,8.6,13],[1,1,.45,.25,.2])+.5*ulang('api',n)*I(t,[0,4.3,6.9,13],[1,.7,.12,.05])+.6*st(n,50,220,-.5)*slow(n,1.6,.6,1)+.3*warna(ulang('hujanjendela',n),90,2200),
18:lambda n,t:(.7*warna(ulang('kafe',n),250,3400)+.35*warna(ulang('kota',n),60,900))*I(t,[0,5.9,8.6,10,13],[1,1,.35,.06,.05])+.7*warna(ulang('hujanjendela',n),90,2600)*I(t,[0,6,9,13],[.25,.3,1,1])+.3*st(n,50,220,-.5),
19:lambda n,t:(.75*ulang('kota',n)+.3*ulang('jangkrik',n))*I(t,[0,8.8,11.4,14],[1,1,.12,.1])+.6*ulang('angin',n)+.95*ulang('hujan',n)*I(t,[0,7.6,9.6,14],[0,0,1,1]),
20:lambda n,t:.75*warna(ulang('kafe',n),200,2600)*I(t,[0,3,4.6,14],[1,1,.08,.05])+.45*ulang('sungai',n)+.6*ulang('angin',n)*I(t,[0,3,4.8,14],[.4,.5,1,1]),
21:lambda n,t:.75*ulang('angin',n)+.3*ulang('jangkrik',n)*I(t,[0,11,16,19],[1,1,.4,.3])+.4*ulang('burung',n)*I(t,[0,11,16,19],[0,0,1,1])+.16*aurora(n),
22:lambda n,t:(.85*ulang('hujan',n)+.2*st(n,50,220,-.5))*I(t,[0,5.1,6.2,16],[1,1,.05,.05])+(.75*ulang('jangkrik',n)+.3*warna(ulang('angin',n),90,700))*I(t,[0,5.1,6.2,9.4,10.5,16],[0,0,1,1,.05,.05])+(.85*ulang('burung',n)+.3*ulang('kota',n))*I(t,[0,9.4,10.5,16],[0,0,1,1])+.2*ulang('angin',n)*I(t,[0,13.8,15,16],[0,0,1,1]),
23:lambda n,t:(1.0*ulang('hujan',n)+.8*ulang('angin',n)+.6*st(n,32,130,-.4)*slow(n,.9,.4,1))*I(t,[0,12.6,14.4,17],[1,1,.12,.08])+(.75*ulang('burung',n)+.6*ulang('angin',n))*I(t,[0,12.8,14.4,17],[0,0,1,1]),
24:lambda n,t:.85*ulang('angin',n)+.5*st(n,60,300,-.5)*(.55+.45*np.maximum(0,np.cos(TAU*t))[:,None]**2)+.10*dengung(n,73.4)+.3*ulang('burung',n)*I(t,[0,12,15,19],[0,0,1,1]),
25:lambda n,t:(.55*st(n,60,420,-.5)*slow(n,1.6,.6,1)+.08*dengung(n)+.35*warna(ulang('kafe',n),200,1400))*I(t,[0,9.4,9.8,18],[1,1,.2,.2])+.95*ulang('tepuk',n)*I(t,[0,9.55,10.4,13.8,15.3,16.6,18],[0,0,1,1,.35,.05,0])+.4*ulang('kafe',n)*I(t,[0,9.6,10.6,14,15.6,18],[0,0,1,1,.1,0]),
26:lambda n,t:(.95*ulang('hujan',n)+.35*ulang('angin',n))*I(t,[0,4.1,5.1,13],[1,1,.12,.12])+(.8*ulang('api',n)+.6*warna(ulang('hujanjendela',n),90,2200)+.2*warna(ulang('kafe',n),200,1400))*I(t,[0,4.1,5.1,13],[.05,.1,1,1]),
27:lambda n,t:(1.0*ulang('hujan',n)+.5*ulang('angin',n)+.2*warna(ulang('kafe',n),200,900))*I(t,[0,4.8,6.8,12],[1,1,.06,.04])+(.17*aurora(n)+.6*warna(ulang('angin',n),300,2600)+.2*ulang('jangkrik',n))*I(t,[0,4.8,6.8,12],[0,.05,1,1]),
28:lambda n,t:.7*warna(ulang('hujanjendela',n),90,2400)*I(t,[0,6,10,13],[1,.8,.4,.35])+.07*dengung(n)+.4*ulang('api',n)+.3*warna(ulang('angin',n),90,700),
29:lambda n,t:.7*warna(ulang('angin',n),120,1800)+.35*ulang('jangkrik',n)+.10*aurora(n)*I(t,[0,5.6,9,13],[.1,.2,1,1]),
30:lambda n,t:.8*ulang('angin',n)*(.45+.55*np.interp(t,[0,.5,1.9,2.6,3.6,4.6,14],[.5,.5,1.5,1.2,.4,.7,.8]))[:,None]+.5*ulang('jangkrik',n)+.07*aurora(n)*I(t,[0,10.6,11.6,14],[0,0,1,1]),
31:lambda n,t:(.7*st(n,40,200,-.5)*slow(n,1.2,.5,1)+.8*warna(ulang('hujanjendela',n),90,2600))*I(t,[0,6.2,10,18],[1,1,.3,.2])+(.6*warna(ulang('kafe',n),200,2600)+.4*ulang('api',n)+.3*ulang('burung',n)*I(t,[0,13.6,14.4,18],[0,0,1,1]))*I(t,[0,6.2,10,18],[0,.05,1,1]),
32:lambda n,t:(.7*ulang('kafe',n)+.5*ulang('kota',n))*I(t,[0,5.8,8,8.7,15],[1,.8,.3,0,0])+1.0*ulang('hujan',n)*I(t,[0,8,8.6,10,10.6,15],[0,0,1,1,0,0])+.95*ulang('angin',n)*I(t,[0,9.9,10.6,12.1,12.8,15],[.2,.2,1,1,.5,.5])+(.8*ulang('burung',n)+.3*ulang('kota',n))*I(t,[0,12,12.8,15],[0,0,1,1]),
33:lambda n,t:.75*ulang('angin',n)+.45*ulang('jangkrik',n)*I(t,[0,6,13,16],[1,1,.3,.2])+.5*ulang('burung',n)*I(t,[0,5,12,16],[.05,.2,1,1])+.06*aurora(n),
34:lambda n,t:.75*ulang('burung',n)+.75*ulang('angin',n)+.25*warna(ulang('sungai',n),200,2600),
35:lambda n,t:(.8*ulang('burung',n)+.75*ulang('angin',n))*I(t,[0,10.4,12.2,14.6,16.2],[1,1,.45,.35,.05])+.10*aurora(n)*I(t,[0,8,10.6,14.6,16.2],[0,.2,1,.8,.05]),
}
def gelas(n):                                                                    # denting gelas pelan di pesta
    y=np.zeros((n+sr,2))
    for c in np.arange(.8,n/sr,1.15): s=int((c+rg.uniform(-.35,.35))*sr);m=int(.4*sr);t=T(m);f=rg.uniform(2100,3300);z=pan((np.sin(TAU*f*t)+.5*np.sin(TAU*f*2.71*t))*np.exp(-t/.05)*rg.uniform(1,2.6),rg.random());y[s:s+m]+=z[:len(y)-s]
    return y[:n]
# keras tiap jenis efek (dB puncak, sebelum penyetelan akhir) dan pembuatnya
def buat(e,no):                                                                  # -> suara, keras (dB puncak), letak puncak yang jatuh tepat di waktu kejadian
    j=e['j'];k=e.get('k',1);x=e.get('x',.5);d=e.get('d',1);nt=nada(e['t']);kd=20*np.log10(k+.03);v=rg.uniform(.88,1.14)
    if j=='kertas':y,c=pas(*bahan('lembar'),cepat=v*lerp(1.2,.85,k));return geser(warna(y,150,lerp(5000,10000,k)),x),-21+1.1*kd,c
    if j=='kepak':y,c=pas(*bahan('kertas'),cepat=1.1);return geser(y,x),-17,c
    if j=='balik':y,c=pas(*bahan('balik'),cepat=v);return geser(y,x),-17+kd,c
    if j=='buka':y,c=pas(*bahan('balik',2),cepat=1.1);return geser(y,x),-7,int(c*.5)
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
    if j=='kotakmusik':
        y,c=bahan('kotakmusik',0);sk=sorted(NADA[q] for q in nt);f=sk[e.get('n',0)%len(sk)]*2**(3+(e.get('n',0)//len(sk))%2);return room(geser(pas(y,c,cepat=f/587.33)[0],x),1.4,.25),-22+kd,0
    if j=='lonceng1':y,c=bahan('kotakmusik',0);return room(geser(pas(y,c,cepat=2.0)[0],x),.5,.15),-27+kd,0          # bunyi beker kecil
    if j=='dentang':y,c=bahan('dentang',0);f=NADA[nt[0]]*2;return room(warna(y,70,3200),2.2,.3),-10,c
    if j=='detikbesar':y,c=bahan('detikbesar',int(round(e['t'])));return room(geser(warna(y,90,3600),x),.9,.25),-15,c
    if j=='tepuk':n=int(d*sr);y=ulang('tepuk',n)*np.interp(T(n),[0,.5,d-1.4,d],[0,1,1,0])[:,None];return y,-13,0
    if j=='kain':y,c=bahan('kain');return room(geser(warna(y,160,5200),x),.4,.1),-17+kd,0
    if j=='pena':y,c=bahan('pena');y=fade(y[max(0,c-int(.15*sr)):][:int(.8*sr)],.04,.2);return geser(warna(y,500,7500),x),-19+kd,0
    if j=='napas':n=int(d*sr);y=st(n,320,2600,-.3)*np.sin(np.pi*np.arange(n)/n)[:,None]**1.6;return room(y,.5,.1),-17+kd,0
    if j=='redam':                                                              # dunia tertelan: desir turun ke nada rendah
        y=desir(d+.3,90,900,.35,.25)[::-1];z=st(len(y),40,130,-.4)*lobe(len(y),.6,.25)[:,None];return y/np.abs(y).max()*.6+z/np.abs(z).max(),-14+kd,0
    if j=='berhenti':y=desir(d,120,2600,.82,.22);return fade(y,.2*d,.03),-14,0   # waktu berhenti: desir naik lalu putus
    if j=='gemuruh':n=int(d*sr);y=st(n,32,120,-.4)*np.sin(np.pi*np.arange(n)/n)[:,None]**.7*slow(n,.07,.4,1);return y,-12,0
    if j=='denting':
        if no==5:n=int(.5*sr);u=T(n);f=rg.uniform(1750,2300);y=sum(a*np.sin(TAU*f*r*u)*np.exp(-u/q) for r,a,q in((1,1,.07),(2.76,.5,.04),(5.4,.25,.02)));return room(geser(np.stack([y,y],1),x),.5,.15),-26+kd,0
        y,c=bahan('denting');return room(geser(y,x),.6,.1),-22,c
    if j=='kaca':y,c=bahan('kaca');return room(geser(warna(y,500,9000),x),.9,.2),-18+kd,c
    if j=='retak':y,c=pas(*bahan('puing'),cepat=1.3);y=fade(y[max(0,c-400):c+int(.5*sr)],.004,.3);q,w=bahan('batu');m=min(len(y),len(q));y=y.copy();y[:m]+=.6*q[:m];return geser(warna(y,120,5000),x),-15+kd,400
    if j=='puing':y,c=pas(*bahan('puing'),cepat=rg.uniform(1.1,1.5));return geser(warna(fade(y[max(0,c-2000):c+int(.9*sr)],.02,.5),150,4500),x),-19+kd,2000
    if j=='batu':y,c=pas(*bahan('batu'),cepat=rg.uniform(.7,.95));return geser(warna(y,50,2200),x),-13+kd,c
    if j=='lepas':                                                              # bunyi terlepas menjadi kelopak
        a=kilau(nt,1.6,20);b,_=bahan('sayap');m=max(len(a),len(b));y=np.zeros((m,2));y[:len(a)]+=.7*a;y[:len(b)]+=.6*b;return y,-15+kd,0
    if j=='tawa':y,c=bahan('tawa');return room(geser(warna(y,220,3600),x),.6,.2),-19+kd,int(.25*sr)
    if j=='klik':y,c=bahan('klik');return room(geser(y,x),.5,.18),-19+kd,c
    if j=='kembang':y,c=bahan('kembang');return room(geser(warna(y,60,2600),x),1.6,.3),-18+kd,c
    if j=='laci':y,c=bahan('laci',0);return geser(y[:int(.95*sr)],x),-17,int(.25*sr)
    if j=='lacitutup':y,c=bahan('lacitutup',0);y=y[::-1][:int(.9*sr)].copy() if 0 else y[int(.55*sr):];return geser(fade(y,.05,.1),x),-16,int(.2*sr)
    if j=='kerannya':y,_=bahan('derit',0);q,c=bahan('klik',0);y=fade(y[int(1.35*sr):int(1.7*sr)],.03,.1);o=np.zeros((int(.7*sr),2));o[:len(y)]+=.5*y;o[:min(len(q),len(o))]+=q[:len(o)];return room(geser(warna(o,250,5000),x),.5,.2),-17,c
    if j=='cipratan':y,c=bahan('cipratan');return room(geser(y,x),.6,.15),-15+kd,c
    if j=='pop':n=int(.16*sr);u=T(n);y=np.sin(TAU*(420*u+900*u*u))*np.exp(-u/.03)*(1-np.exp(-u/.003));return room(geser(np.stack([y,y],1),x),.4,.15),-21+kd,0
    if j=='ketik':y,c=bahan('ketik');return geser(warna(y,300,5200),x),-21+kd,c
    if j=='pecah':                                                              # huruf jadi debu: ketukan kecil + butiran
        y,c=bahan('ketik');n=int(.4*sr);q=noise(n,2400,9000,-.2)*crackle(n,420,.0015)*np.exp(-T(n)/.11);o=np.zeros((n+c,2));m=min(len(y),len(o));o[:m]+=.5*y[:m];o[c:c+n]+=(q/np.abs(q).max()*.7)[:,None];return geser(warna(o,300,9000),x),-20+kd,c
    if j=='ombak':n=int(d*sr);y=ulang('ombak',n)*np.sin(np.pi*np.arange(n)/n)[:,None]**1.4;return warna(y,60,3200),-15+kd,0
    if j=='pintubuka':y,c=bahan('pintubuka',0);return room(geser(y,x),.6,.15),-12,int(.1*sr)
    if j=='kereta':y,_=bahan('kereta',0);return room(warna(fade(y,.8,1),70,2400),1,.2),-17,0
    if j=='langkahbasah':y,c=pas(*bahan('langkahbasah'),cepat=v);return geser(warna(y,70,5200),x),-17+kd,c
    if j=='seret':y,c=bahan('rantai');y=fade(y[max(0,c-int(.15*sr)):][:int(.55*sr)],.05,.25);q,_=bahan('lembar');y=y.copy();m=min(len(y),len(q));y[:m]+=.5*q[:m];return geser(warna(y,200,5200),x),-22+kd,0
    if j=='tumpuk':
        y,c=bahan('tumpuk',0);q,_=bahan('kertas');o=np.zeros((2*sr,2));o[:len(y)]+=y
        for i,a in((.08,.5),(.15,.35)): m=int(i*sr);o[m:m+len(y)]+=a*y
        o[:len(q)]+=.25*q[:2*sr];return room(geser(o,x),.6,.12),-10,c
    if j=='bangku':y,_=bahan('derit',0);y=fade(y[int(1.35*sr):int(1.95*sr)],.05,.15);return room(warna(geser(y,x),120,2600),.4,.15),-22,int(.3*sr)
    raise SystemExit(f'Adegan {no}: jenis efek "{j}" belum dibuat')
def _nada():                                                                     # tiga nada terkuat musik tiap setengah detik, disimpan di nada.json
    if os.path.exists('nada.json'): return json.load(open('nada.json'))
    m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../Backsound Final.mp3','-ac','1','-ar','8000','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4');nm='C C# D D# E F F# G G# A A# B'.split();o=[]
    for k in range(int(len(m)/4000)):
        x=m[k*4000:k*4000+16000];f=np.fft.rfftfreq(len(x),1/8000);X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;c=np.zeros(12);ok=(f>110)&(f<1400);np.add.at(c,(np.round(12*np.log2(f[ok]/440))+69).astype(int)%12,X[ok]);q=[nm[i] for i in np.argsort(-c) if nm[i] in NADA and c[i]>.04*c.max()][:3];o.append(q+[z for z in ['D','A','E'] if z not in q][:3-len(q)])
    json.dump(o,open('nada.json','w'));return o
NL=_nada();nada=lambda t:NL[min(len(NL)-1,max(0,int(t*2)))]
TUNDA={'kilat':.75}                                                              # guntur datang setelah kilat karena jauh
# ---------- rakit ----------
X=int(.45*sr);bed=np.zeros((N+8*sr,2));eff=np.zeros((N+8*sr,2));rep=[]
for a in J:
    no=a['no']
    if no not in LATAR or no not in EV: raise SystemExit(f'Adegan {no} BELUM PUNYA SUARA: tambahkan LATAR[{no}] dan suara() di adegan/{no:02d}.js')
    s0,s1=int(round(a['mulai']*sr)),int(round(a['selesai']*sr));l=X if no>1 else 0;r=X if a is not J[-1] else 0;n=s1-s0+l+r;t=(np.arange(n)-l)/sr
    y=LATAR[no](n,t);m,_=lufs(y);y*=db(-31.5-m);c=np.sin(np.linspace(0,np.pi/2,2*X))[:,None]      # tiap latar disetel sama keras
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
for a in J:                                                                      # samakan keras antaradegan (turun paling banyak 4 dB, naik 6,5 dB, perpindahan halus)
    i,j=int(a['mulai']*sr),int(a['selesai']*sr);seim[i:j]=lufs(L[i:j])[0]
r=seim.mean();seim=np.clip(r-seim,-4,6.5);w=int(.6*sr);c=np.cumsum(np.concatenate([np.full(w,seim[0]),seim,np.full(w,seim[-1])]));seim=((c[2*w:]-c[:-2*w])/(2*w))[:N];L[:len(seim)]*=db(seim)[:,None]
def tahan(x,thr):                                                                # penahan puncak halus khusus lapisan efek
    w=48;n=len(x)//w;p=np.abs(x[:n*w]).max(1).reshape(n,w).max(1);q=p.copy()
    for k in range(1,6): q[k:]=np.maximum(q[k:],p[:-k]);q[:-k]=np.maximum(q[:-k],p[k:])
    h=np.hanning(11);h/=h.sum();gn=np.convolve(np.pad(np.minimum(1,thr/(q+1e-9)),5,'edge'),h,'valid');return x*np.interp(np.arange(len(x)),(np.arange(n)+.5)*w,gn)[:,None]
for _ in range(2): m,_x=lufs(L);L*=db(TARGET-m);L=tahan(L,db(-14))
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
lim=pm>-1.2;simpan('../kerja/campuran.wav',M,'aresample=192000,alimiter=limit=0.85:level=0:attack=4:release=60:latency=1,aresample=48000' if lim else None);print('pembatas puncak dipakai:',lim)
