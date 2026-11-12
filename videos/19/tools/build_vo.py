# V19 VO: owner's Aran read → directed pacing: punchy hook with a held breath before «ده سال», act-break silence before
# Germany, a landing pause after «پنج ماه و نیم», slow and heavy «در برابرِ ده سال», warm CTA → public/v19/vo.wav
import soundfile as sf, numpy as np, subprocess, os
R='/home/user/Pooyanfp/'; T=R+'out/v19/'; os.makedirs(T,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'videos/19/src/vo-raw.mp3','-ac','1','-ar','48000',T+'vo48.wav'],check=True)
a,sr=sf.read(T+'vo48.wav'); L=len(a)/sr
SEG=[(0,3.11,1.06,0.30),(3.51,4.90,1.05,0.35),(5.43,6.85,1.0,0.25),(7.25,8.81,1.0,0.55),(9.27,9.71,0.97,0.65),
     (10.40,11.30,1.06,0.15),(11.67,12.84,1.06,0.25),(13.28,18.67,1.06,0.20),(19.16,23.72,1.06,0.25),(24.17,26.50,1.02,0.35),
     (26.95,28.59,1.0,0.60),(29.22,29.84,1.05,0.20),(30.27,34.95,1.06,0.20),(35.34,39.35,1.06,0.30),(39.73,40.27,1.0,0.50),(40.50,41.58,0.98,0.65),
     (42.02,43.52,0.98,0.40),(43.96,45.66,0.96,0.65),(46.05,49.75,1.06,0.15),(50.16,L,1.04,0.0)]
rt=np.random.default_rng(3).normal(0,1,int(3*sr))*0.0008
parts=[]; marks=[]; t=0
for i,(s,e,tp,gap) in enumerate(SEG):
    seg=a[int(max(0,s-0.03)*sr):int(min(e+0.05,L)*sr)]; f=T+f's{i}.wav'; sf.write(f,seg,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={tp}',T+f's{i}t.wav'],check=True)
    x,_=sf.read(T+f's{i}t.wav'); k=min(int(0.012*sr),len(x)//4); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k)
    marks.append((i,round(t,2),round(t+len(x)/sr,2))); t+=len(x)/sr+gap
    parts+=[x,rt[:int(gap*sr)]]
y=np.concatenate(parts+[rt[:int(0.8*sr)]]); sf.write(T+'vo_paced.wav',y,sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'vo_paced.wav','-af',
 'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9',
 '-ar','48000',R+'public/v19/vo.wav'],check=True)
import json; json.dump(marks,open(T+'marks.json','w'))
print('final',round(len(y)/sr,2)); print(marks)
