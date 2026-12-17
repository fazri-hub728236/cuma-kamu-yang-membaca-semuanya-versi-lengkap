# python caption.py : caption.txt + Transkrip.json -> caption.json (dipakai render.js), ../Teks Naskah.srt, ../Waktu Bab YouTube.txt
import json,re,os,subprocess,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)));T=json.load(open('../Transkrip.json',encoding='utf8'))
W=[];  # gabungkan "benar" + "-benar" menjadi satu kata
for s in T['segments']:
    for w in s['words']:
        if w['word'].startswith('-'): W[-1]['word']+=w['word'];W[-1]['end']=w['end']
        else: W.append(dict(w,bab=s['bab']))
bersih=lambda x:re.sub(r'[^0-9a-z-]','',x.lower()).strip('-')
# saat suara benar-benar mulai: Whisper sering memasukkan jeda ke awal kata, jadi dilihat dari rekaman bersih per bab
SU={}
for b in T['bab']: SU[b['bab']]=(b['mulai'],np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f"../{b['bab'].lower()}.wav",'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32))
def mulai(w):
    o,x=SU[w['bab']];r=160;f=np.sqrt(np.convolve(x[:len(x)//r*r].reshape(-1,r).__pow__(2).mean(1),np.ones(3)/3,'same'));th=np.percentile(f,95)*.085;a=max(0,int((w['start']-o)*100));b=max(a+1,int((w['end']-o)*100)-6)
    if a>3 and (f[max(0,a-8):a+3]>th).all(): return w['start']                                   # kata tersambung dari kata sebelumnya
    i=a-6 if a>6 else 0
    while i<b and not (f[i:i+5]>th).all(): i+=1
    if i>=b:                                                                                      # suara baru mulai di ujung kata: cari sedikit lebih jauh
        b+=40
        while i<b and not (f[i:i+5]>th).all(): i+=1
    return max(w['start']-.06,o+i/100) if i<b else w['start']
C=[];k=0
for l in open('caption.txt',encoding='utf8'):
    l=l.strip()
    if not l or l[0]=='#': continue
    t=l.replace('*','');ws=t.split();n=len(t);assert n<=45,(n,t);g=W[k:k+len(ws)]
    for a,b in zip(ws,g): assert bersih(a)==bersih(b['word']),(t,a,b['word'],b['start'])
    k+=len(ws);C.append({'m':l,'text':t,'a0':g[0]['start'],'a':mulai(g[0]),'b':g[-1]['end']})
assert k==len(W),(k,len(W))
BALIK=[36.5,120.107,188.0,263.6,348.317,429.95];BUKA=[39.46,123.21,191.2,266.66,351.32,432.89]      # kartu judul bab: tanpa caption
for i,c in enumerate(C):
    nx=C[i+1]['a'] if i+1<len(C) else 1e9;e=c['b']+.45
    c['b']=nx if nx-c['b']<.75 else min(e if c['b']+.45-c['a']>1 else c['a']+1.05,nx)
    for p,q in zip(BALIK,BUKA):
        if c['a']<p<c['b']: c['b']=p
        assert not p<c['a']<q-.02,c
    c['a']=round(c['a'],3);c['b']=round(c['b'],3);assert c['b']-c['a']>.45,c
json.dump([{k:c[k] for k in('m','a','b')} for c in C],open('caption.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
ts=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t*1000)%1000)
with open('../Teks Naskah.srt','w',encoding='utf8',newline='\r\n') as f:
    for i,c in enumerate(C,1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b']-.001)}\n{c['text']}\n\n")
BAB=[(0,'Pembuka'),(36.5,'Bab 1 - Satu Halaman di Tangan Setiap Orang'),(120.1,'Bab 2 - Halaman yang Nggak Pernah Dibaca Siapa Pun'),(188,'Bab 3 - Pembaca yang Paling Kejam'),(263.6,'Bab 4 - Tapi Justru Karena Itu'),(348.3,'Bab 5 - Belajar Memeluk Diri Sendiri'),(429.9,'Penutup - Halaman yang Belum Ditulis')]
open('../Waktu Bab YouTube.txt','w',encoding='utf8',newline='\r\n').write('\n'.join(f'{int(t)//60}:{int(t)%60:02d} {n}' for t,n in BAB)+'\n')
d=[c['b']-c['a'] for c in C];v=[c['a']-c['a0'] for c in C];print(len(C),'caption; terpendek %.2f terpanjang %.2f dtk; huruf terbanyak %d; kata awal digeser rata-rata %.2f maks %.2f'%(min(d),max(d),max(len(c['text']) for c in C),np.mean(v),max(v)));print([ (c['text'],round(c['b']-c['a'],2)) for c in C if c['b']-c['a']<.85])
