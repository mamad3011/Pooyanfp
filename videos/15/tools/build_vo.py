# V15 VO: owner's Aran read → tightened gaps, per-line tempo (hook punchy, body brisk, verdict slow, CTA lively) → public/v15/vo.wav
import soundfile as sf, numpy as np, subprocess, os
R='/home/user/Pooyanfp/'; T=R+'out/v15/'; os.makedirs(T,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'videos/15/src/vo-raw.mp3','-ac','1','-ar','48000',T+'vo48.wav'],check=True)
a,sr=sf.read(T+'vo48.wav')
# speech spans between silences (silencedetect -35 dB, 0.35 s)
SIL=[(3.42,3.86),(6.07,6.52),(8.14,8.63),(10.74,11.17),(13.48,13.99),(16.34,16.81),(22.44,22.89),(29.57,30.0),(36.01,36.44),(39.04,39.45),(42.93,43.35),(45.86,46.29),(48.18,48.61)]
edges=[0.0]+[x for s in SIL for x in s]+[len(a)/sr]
spans=[(edges[i]-(0.03 if i else 0),edges[i+1]+0.05) for i in range(0,len(edges),2)]
# tempo per span, gap after span
TEMPO=[1.10,1.08,1.08,1.08,1.08,1.07,1.08,1.08,1.08,1.08,1.08,1.07,1.00,1.05]
GAP  =[0.20,0.18,0.24,0.14,0.20,0.26,0.20,0.16,0.22,0.24,0.18,0.42,0.30,0.0]
rt=np.random.default_rng(3).normal(0,1,int(3*sr))*0.0008
parts=[]
for i,(s,e) in enumerate(spans):
    seg=a[int(s*sr):int(min(e,len(a)/sr)*sr)]
    f=T+f's{i}.wav'; sf.write(f,seg,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={TEMPO[i]}',T+f's{i}t.wav'],check=True)
    x,_=sf.read(T+f's{i}t.wav'); k=min(int(0.012*sr),len(x)//4); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k)
    parts+= [x, rt[:int(GAP[i]*sr)]]
y=np.concatenate(parts+[rt[:int(0.8*sr)]]); sf.write(T+'vo_paced.wav',y,sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'vo_paced.wav','-af',
 'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9',
 '-ar','48000',R+'public/v15/vo.wav'],check=True)
print('final',round(len(y)/sr,2))
