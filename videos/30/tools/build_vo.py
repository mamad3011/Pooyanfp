# V30 VO: owner's Aran read (uploads/v30-aran.mp3) → directed pacing + emotional gain rides → public/v30/vo.wav
# whispered hook, a held breath before «۱۹۱۸», «باراکا از آسمون برنگشت» slower and quieter, the mother's line soft,
# a beat before «هر فراری…», warm CTA.
import soundfile as sf, numpy as np, subprocess, os, json
R='/home/user/Pooyanfp/'; T=R+'out/v30/'; os.makedirs(T,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'uploads/v30-aran.mp3','-ac','1','-ar','48000',T+'raw48.wav'],check=True)
a,sr=sf.read(T+'raw48.wav'); L=len(a)/sr
# (line, start, end, tempo, gain dB, gap after)
SEG=[(1, 0.00, 3.52,1.07, 0.0,0.20),
     (2, 3.82, 5.57,1.09, 1.0,0.15),(2, 5.94, 6.61,1.09, 0.0,0.25),
     (3, 7.04, 8.44,1.10, 0.0,0.15),(3, 8.81,11.73,1.10, 0.0,0.15),(3,12.00,15.14,1.10, 0.0,0.70),
     (4,15.52,17.10,1.00,-1.0,0.55),(4,17.55,19.64,1.00,-1.5,0.40),
     (5,19.97,24.68,1.10, 0.5,0.22),
     (6,25.00,26.45,1.08, 0.0,0.22),(6,26.73,28.54,1.04,-0.5,0.18),(6,28.90,29.91,1.04,-0.5,0.40),
     (7,30.30,33.81,1.10, 0.0,0.15),(7,34.13,36.30,1.08, 0.0,0.25),
     (8,36.63,40.18,1.09, 1.0,0.35),
     (9,40.47,42.52,1.06, 0.0,0.22),(9,42.81,44.66,1.04, 0.5,0.45),
     (10,45.08,None,1.10,0.5,0.0)]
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
 '-ar','48000',R+'public/v30/vo.wav'],check=True)
json.dump(marks,open(T+'marks.json','w'))
print('final',round(len(y)/sr,2))
