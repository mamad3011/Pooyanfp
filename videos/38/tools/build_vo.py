# V38 VO: owner's Aran read (uploads/v38-aran.mp3) → directed pacing: shocked beat before «داری بنزین…», a slow mysterious «ولی… یه شرط داره», brisk body, warm close.
#

import soundfile as sf, numpy as np, subprocess, os, json
R='/home/user/Pooyanfp/'; T=R+'out/v38/'; os.makedirs(T,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'uploads/v38-aran.mp3','-ac','1','-ar','48000',T+'raw48.wav'],check=True)
a,sr=sf.read(T+'raw48.wav'); L=len(a)/sr
# (line, start, end, tempo, gain dB, gap after)
SEG=[(1, 0.00, 3.43,1.12, 0.0,0.30),(1, 4.27, 5.85,1.08, 1.5,0.20),
     (2, 6.25, 7.66,1.20, 0.0,0.05),(2, 7.87, 9.34,1.18, 0.0,0.05),(2, 9.72,10.63,1.15, 0.0,0.28),
     (3,11.07,12.78,1.05, 0.0,0.25),
     (4,13.20,15.03,1.20, 0.0,0.04),(4,15.34,17.14,1.20, 0.0,0.04),(4,17.51,20.24,1.16, 0.0,0.22),
     (5,20.59,23.57,1.10,-0.5,0.22),
     (6,23.90,29.62,1.17, 0.5,0.22),
     (7,30.05,None,1.12, 0.5,0.0)]
room=np.random.default_rng(3).normal(0,1,int(3*sr))*0.0006
parts=[]; marks=[]; t=0
for i,(ln,s,e,tp,g,gap) in enumerate(SEG):
    e=L if e is None else e
    seg=a[int(max(0,s-0.04)*sr):int(min(e+0.06,L)*sr)]*(10**(g/20)); f=T+f's{i}.wav'; sf.write(f,seg,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={tp}',T+f's{i}t.wav'],check=True)
    x,_=sf.read(T+f's{i}t.wav'); n=min(int(0.012*sr),len(x)//4); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n)
    marks.append((ln,round(t,3),round(t+len(x)/sr,3),s,e,tp)); t+=len(x)/sr+gap
    parts+=[x,room[:int(gap*sr)]]
y=np.concatenate(parts+[room[:int(0.6*sr)]]); sf.write(T+'vo_paced.wav',y,sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'vo_paced.wav','-af',
 'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1,acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=11',
 '-ar','48000',R+'public/v38/vo.wav'],check=True)
json.dump(marks,open(T+'marks.json','w'))
print('final',round(len(y)/sr,2))
