# V29 VO: owner's Aran read (uploads/v29-aran.mp3) → directed pacing + emotional gain rides → public/v29/vo.wav
# whispered hook, punchy «نیست.», warm unhurried love line, proud lift on the record, held breath before «نه.»,
# a full second of silence before «پس ملخ از کجا اومد؟» (intimate, quieter), soft emotional close, warm CTA.
import soundfile as sf, numpy as np, subprocess, os, json
R='/home/user/Pooyanfp/'; T=R+'out/v29/'; os.makedirs(T,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'uploads/v29-aran.mp3','-ac','1','-ar','48000',T+'raw48.wav'],check=True)
a,sr=sf.read(T+'raw48.wav'); L=len(a)/sr
# (line, start, end, tempo, gain dB, gap after)
SEG=[(1, 0.00, 3.38,1.04,-1.0,0.30),
     (2, 3.91, 5.57,1.05, 1.5,0.55),(2, 6.03, 8.89,1.07, 0.0,0.35),
     (3, 9.29,11.81,1.00, 0.0,0.35),(3,12.19,13.40,1.00,-0.5,0.30),(3,13.68,14.80,1.00, 0.0,0.30),(3,15.12,16.75,1.02, 0.5,0.65),
     (4,17.00,18.71,1.06, 0.0,0.20),(4,19.11,21.51,1.07, 0.0,0.30),
     (5,21.84,27.17,1.07, 1.0,0.25),(5,27.50,29.47,1.02, 0.5,0.75),
     (6,29.83,31.39,1.03, 0.0,0.30),(6,31.78,33.25,1.05,-0.5,0.70),(6,33.68,33.99,1.00, 2.0,0.45),(6,34.34,36.36,1.05, 0.5,0.40),
     (7,36.50,39.20,1.07, 0.0,0.30),(7,39.54,42.94,1.06, 0.0,0.35),
     (8,43.32,45.84,1.07, 0.5,0.22),(8,46.16,47.67,1.05, 1.0,1.10),
     (9,48.06,49.83,0.97,-2.0,0.85),
     (10,50.24,52.71,1.06,0.0,0.30),(10,53.06,56.00,1.05,0.5,0.45),
     (11,56.32,59.07,1.06,0.0,0.35),(11,59.36,62.47,1.02,-0.5,0.75),
     (12,62.83,64.24,1.00,-1.5,0.35),(12,64.66,66.75,0.98,-1.0,0.75),
     (13,67.20,None,1.03,0.5,0.0)]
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
 '-ar','48000',R+'public/v29/vo.wav'],check=True)
json.dump(marks,open(T+'marks.json','w'))
print('final',round(len(y)/sr,2))
