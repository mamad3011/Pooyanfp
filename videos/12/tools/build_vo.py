# V12 VO: owner's Aran read → per-line pacing (hook punchy, story warm, ending slow & majestic, CTA brisk),
# tightened inner pauses, designed gaps between lines, natural processing → public/v12/vo.wav
import soundfile as sf, numpy as np, subprocess, json, os
R='/home/user/Pooyanfp/'; T=R+'out/v12/'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'uploads/v12/vo-aran.mp3','-ac','1','-ar','48000',T+'vo48.wav'],check=True)
a,sr=sf.read(T+'vo48.wav')
hop=int(0.01*sr); n=len(a)//hop
db=np.array([20*np.log10(np.sqrt((a[i*hop:(i+1)*hop]**2).mean())+1e-9) for i in range(n)])
def quiet_min(t0,t1):  # quietest 10 ms frame between t0..t1
    i0,i1=int(t0*100),max(int(t0*100)+1,int(t1*100)); k=i0+int(np.argmin(db[i0:i1])); return k/100
# line spans (from Whisper), tempo, gap AFTER the line (s)
LINES=[(0.00,4.52,1.08,0.16),   # هوک: پانچ
       (4.72,7.45,1.08,0.32),   # خودِ شاه
       (7.66,19.25,1.07,0.30),  # فرنگ / کالسکه بی‌اسب
       (19.44,23.10,1.04,0.34), # عاشقش شد (گرم)
       (23.50,30.78,1.08,0.32), # کتریِ چرخ‌دار (بامزه)
       (30.84,40.50,1.07,0.28), # جاده نداشت
       (40.70,48.05,1.07,0.62), # اتومبیل‌چی → مکث دراماتیک
       (48.34,55.05,1.00,0.48), # جملهٔ اسکرین‌شاتی: آروم و باوقار
       (55.46,63.75,1.10,0.40)] # CTA: سرزنده
# snap boundaries to quiet frames
cuts=[]
for k,(s,e,tp,gap) in enumerate(LINES):
    s2=quiet_min(max(0,s-0.12),s+0.02) if k>0 else 0.0
    e2=quiet_min(e-0.02,min(len(a)/sr,e+0.18))
    cuts.append((s2,e2,tp,gap))
KEEP={(0,1.60):0.30,(7,51.95):0.34}  # protected inner pauses: hook «…», «کندتر بود… ولی»
def tighten(seg,base,li):
    h=int(0.01*sr); m=len(seg)//h
    d=np.array([20*np.log10(np.sqrt((seg[i*h:(i+1)*h]**2).mean())+1e-9) for i in range(m)])
    keep=np.ones(len(seg),bool); i=0
    while i<m:
        if d[i]<-40:
            j=i
            while j<m and d[j]<-40: j+=1
            t0=base+i*0.01; dur=(j-i)*0.01
            tgt=next((v for (L,t),v in KEEP.items() if L==li and t0-0.35<=t<=t0+dur+0.35),0.20)
            if dur>tgt+0.06 and i>0 and j<m:
                c0=i*0.01+tgt/2; keep[int(c0*sr):int((c0+dur-tgt)*sr)]=False
            i=j
        else: i+=1
    return seg[keep]
rt=np.random.default_rng(3).normal(0,1,int(3*sr))*0.0009  # quiet room tone for gaps
parts=[]; info=[]
for li,(s,e,tp,gap) in enumerate(cuts):
    seg=tighten(a[int(s*sr):int(e*sr)],s,li)
    f=T+f'l{li}.wav'; sf.write(f,seg,sr)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af',f'atempo={tp}',T+f'l{li}t.wav'],check=True)
    x,_=sf.read(T+f'l{li}t.wav'); parts.append(x); info.append(len(x)/sr)
    parts.append(rt[:int(gap*sr)])
# 30 ms fades at every join
out=[]
for p in parts:
    p=p.copy(); f=min(int(0.012*sr),len(p)//4)
    if f>0: p[:f]*=np.linspace(0,1,f); p[-f:]*=np.linspace(1,0,f)
    out.append(p)
y=np.concatenate(out+[rt[:int(1.0*sr)]])
sf.write(T+'vo_paced.wav',y,sr)
os.makedirs(R+'public/v12',exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',T+'vo_paced.wav','-f','lavfi','-i','anoisesrc=color=brown:amplitude=0.0013:sample_rate=48000',
 '-filter_complex',"[0]highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=-1.2,equalizer=f=7000:t=q:w=2:g=-2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,aecho=0.9:0.25:18|31:0.09|0.05[v];[1]lowpass=f=900[n];[v][n]amix=inputs=2:duration=first:weights=1 1:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[o]",
 '-map','[o]','-ar','48000',R+'public/v12/vo.wav'],check=True)
d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',R+'public/v12/vo.wav'],capture_output=True,text=True).stdout)
print('lines',[round(x,2) for x in info],'final',round(d,2))
