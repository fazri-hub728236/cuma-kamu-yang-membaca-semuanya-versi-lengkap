# python transkrip.py : transkrip per kata. Teks dibaca dari rekaman bersih per bab, waktunya digeser ke posisi terukur di Audio Final.
import json,os,re,subprocess,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
from faster_whisper import WhisperModel
load=lambda p,sr:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
CH=[('Pembuka','pembuka',2),('Bab 1','bab 1',39.5),('Bab 2','bab 2',123.2),('Bab 3','bab 3',191.2),('Bab 4','bab 4',266.7),('Bab 5','bab 5',351.3),('Penutup','penutup',432.9)]
F=load('Audio Final.wav',8000);m=WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=8);out=[];bab=[]
FIX={'pocok':'pojok','untuh':'runtuh'}
for n,f,o in CH:
    v=load(f+'.wav',8000);a=int((o-1.5)*8000);x=F[a:a+len(v)+24000];N=1<<int(np.ceil(np.log2(len(x)+len(v))));c=np.fft.irfft(np.fft.rfft(x,N)*np.conj(np.fft.rfft(v,N)),N)[:24000];k=int(np.argmax(c));off=(a+k)/8000
    w1=v[-16000*2:];e=a+k+len(v)-len(w1);y=F[e-4000:e+len(w1)+4000];M=1<<int(np.ceil(np.log2(len(y)+len(w1))));d=(int(np.argmax(np.fft.irfft(np.fft.rfft(y,M)*np.conj(np.fft.rfft(w1,M)),M)[:8000]))-4000)/8   # geser di akhir bab, ms
    print(f'## {n} mulai {off:.3f} kejelasan {c[k]/np.abs(c).mean():.0f} geser di akhir {d:.1f} ms',flush=True);bab.append({'bab':n,'mulai':round(off,3),'selesai':round(off+len(v)/8000,3)})
    seg,_=m.transcribe(load(f+'.wav',16000),language='id',word_timestamps=True,beam_size=5,vad_filter=False,condition_on_previous_text=True,initial_prompt='Nggak ada yang tahu. Aku nggak apa-apa. Kamu, dirimu, self-compassion.')
    for s in seg:
        if s.end-s.start<.15: print('dibuang',round(s.start+off,2),s.text);continue
        W=[]
        for w in s.words:
            t=w.word.strip();b=re.sub(r'\W','',t.lower());W.append({'word':t.replace(b,FIX[b]) if b in FIX else t,'start':round(w.start+off,2),'end':round(w.end+off,2),'p':round(w.probability,3)})
        out.append({'id':len(out)+1,'bab':n,'start':W[0]['start'],'end':W[-1]['end'],'text':' '.join(w['word'] for w in W),'words':W});print(f"{W[0]['start']:7.2f} {W[-1]['end']:7.2f} {out[-1]['text']}",flush=True)
json.dump({'audio':'Audio Final.wav','durasi':round(len(F)/8000,2),'bahasa':'id','model':'faster-whisper large-v3-turbo','catatan':'Waktu mengikuti Audio Final.wav (detik). Kata dibaca dari rekaman bersih per bab lalu digeser ke posisi terukurnya di Audio Final.','bab':bab,'segments':out},open('Transkrip.json','w',encoding='utf8'),ensure_ascii=False,indent=1);print('SELESAI',sum(len(s['words']) for s in out),'kata')
