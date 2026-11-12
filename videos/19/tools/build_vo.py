# V19 VO (owner's Aran reads: vo-raw = hook…Germany + CTA, vo-add = USA + Dubai + verdict) → directed pacing → public/v19/vo.wav
# Hook punchy, held breath before «ده سال»; «یعنی…» pause; act breaks before USA / Dubai; slow twist «کارگرِ خارجی… حداقل حقوق نداره»;
# verdict: silence before «ایران؟» and a heavy, slow «ده سال»; warm CTA.
import soundfile as sf, numpy as np, subprocess, os, json
R='/home/user/Pooyanfp/'; T=R+'out/v19/'; os.makedirs(T,exist_ok=True)
src={}
for k,f in [('o','vo-raw.mp3'),('a','vo-add-raw.mp3')]:
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'videos/19/src/'+f,'-ac','1','-ar','48000',T+f'{k}48.wav'],check=True)
    src[k]=sf.read(T+f'{k}48.wav')[0]
sr=48000
def rms(x): x=x[np.abs(x)>0.01]; return np.sqrt(np.mean(x**2)) if len(x) else 1
src['a']=src['a']*(rms(src['o'])/rms(src['a']))     # match the two takes' speech level
L={k:len(v)/sr for k,v in src.items()}
SEG=[('o',0,3.11,1.06,0.30),('o',3.51,4.90,1.05,0.35),('o',5.43,6.85,1.0,0.25),('o',7.25,8.81,1.0,0.55),('o',9.27,9.71,0.97,0.65),
     ('o',10.40,11.30,1.06,0.15),('o',11.67,12.84,1.06,0.25),('o',13.28,18.67,1.06,0.20),('o',19.16,23.72,1.06,0.25),('o',24.17,26.50,1.02,0.35),
     ('o',26.95,28.59,1.0,0.60),('o',29.22,29.84,1.05,0.20),('o',30.27,34.95,1.06,0.20),('o',35.34,39.35,1.06,0.30),
     ('o',39.73,40.27,1.0,0.50),('o',40.50,41.58,0.98,0.70),
     ('a',0.00,0.89,1.03,0.20),('a',1.27,2.89,1.06,0.08),('a',3.09,3.99,1.05,0.15),('a',4.34,6.05,1.04,0.35),
     ('a',6.37,9.55,1.04,0.25),('a',9.92,12.13,1.04,0.60),
     ('a',12.63,13.13,1.0,0.20),('a',13.49,16.01,1.05,0.30),('a',16.44,19.46,1.05,0.15),('a',19.86,21.20,1.03,0.60),
     ('a',21.63,23.95,0.98,0.40),('a',24.34,26.31,0.97,0.85),
     ('a',26.95,28.40,1.0,0.25),('a',29.07,31.16,1.0,0.60),('a',31.77,32.17,0.97,0.70),('a',32.73,33.40,0.94,0.85),
     ('o',46.05,49.75,1.06,0.15),('o',50.16,None,1.04,0.0)]
rt=np.random.default_rng(3).normal(0,1,int(3*sr))*0.0008
parts=[]; marks=[]; t=0
for i,(k,s,e,tp,gap) in enumerate(SEG):
    a=src[k]; e=L[k] if e is None else e
    seg=a[int(max(0,s-0.03)*sr):int(min(e+0.05,L[k])*sr)]; f=T+f's{i}.wav'; sf.write(f,seg,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={tp}',T+f's{i}t.wav'],check=True)
    x,_=sf.read(T+f's{i}t.wav'); n=min(int(0.012*sr),len(x)//4); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n)
    marks.append((i,round(t,2),round(t+len(x)/sr,2))); t+=len(x)/sr+gap
    parts+=[x,rt[:int(gap*sr)]]
y=np.concatenate(parts+[rt[:int(0.8*sr)]]); sf.write(T+'vo_paced.wav',y,sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'vo_paced.wav','-af',
 'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9',
 '-ar','48000',R+'public/v19/vo.wav'],check=True)
json.dump(marks,open(T+'marks.json','w'))
print('final',round(len(y)/sr,2)); print(marks)
