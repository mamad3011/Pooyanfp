# V17 VO: owner's Aran read → directed pacing: punchy hook, comic beat on dad, a held silence before «صفر»,
# act-break silences, slow and heavy on the hot-brake line, comic pause before «بابام هنوز قبول نکرده» → public/v17/vo.wav
import soundfile as sf, numpy as np, subprocess, os
R='/home/user/Pooyanfp/'; T=R+'out/v17/'; os.makedirs(T,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'videos/17/src/vo-raw.mp3','-ac','1','-ar','48000',T+'vo48.wav'],check=True)
a,sr=sf.read(T+'vo48.wav'); L=len(a)/sr
hop=int(0.01*sr); db=np.array([20*np.log10(np.sqrt((a[i*hop:(i+1)*hop]**2).mean())+1e-9) for i in range(len(a)//hop)])
q=lambda t0,t1: (int(t0*100)+int(np.argmin(db[int(t0*100):int(t1*100)])))/100
S1=q(22.85,23.10); S2=q(44.2,44.45); S3=q(46.1,46.55)
SEG=[(0,3.51,1.08,0.12),(3.93,5.24,1.0,0.25),(5.63,9.15,1.1,0.2),(9.43,13.23,1.08,0.22),(13.52,16.37,1.08,0.15),(16.65,21.57,1.08,0.18),
     (21.88,S1,1.05,0.55),(S1,23.75,1.0,0.45),(24.05,26.87,1.08,0.1),(27.19,28.71,1.0,0.35),(29.07,30.92,1.08,0.15),(31.19,33.12,1.0,0.12),
     (33.41,35.32,1.05,0.5),(35.61,38.46,1.05,0.15),(38.73,40.57,1.0,0.2),(40.85,42.82,0.97,0.5),(43.19,S2,1.0,0.2),(S2,S3,1.0,0.6),
     (S3,48.05,1.05,0.3),(48.34,51.11,1.08,0.15),(51.39,L,1.05,0.0)]
rt=np.random.default_rng(3).normal(0,1,int(3*sr))*0.0008
parts=[]; marks=[]; t=0
for i,(s,e,tp,gap) in enumerate(SEG):
    seg=a[int(s*sr):int(min(e,L)*sr)]; f=T+f's{i}.wav'; sf.write(f,seg,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={tp}',T+f's{i}t.wav'],check=True)
    x,_=sf.read(T+f's{i}t.wav'); k=min(int(0.012*sr),len(x)//4); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k)
    marks.append((i,round(t,2))); t+=len(x)/sr+gap
    parts+=[x,rt[:int(gap*sr)]]
y=np.concatenate(parts+[rt[:int(0.8*sr)]]); sf.write(T+'vo_paced.wav',y,sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'vo_paced.wav','-af',
 'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9',
 '-ar','48000',R+'public/v17/vo.wav'],check=True)
print('final',round(len(y)/sr,2),'starts',marks)
