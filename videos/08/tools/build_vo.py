# V08 VO: cut labels from owner's ElevenLabs read, tighten pauses, dramatic gaps, speed, natural processing.
import soundfile as sf, numpy as np, json, subprocess
R='/home/user/Pooyanfp/'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'uploads/v08/vo-aran.mp3','-ac','1','-ar','48000',R+'out/vo08_48.wav'])
a,sr=sf.read(R+'out/vo08_48.wav')
segs=[(6.26,17.75,0.35,'hook'),(19.48,23.65,0.55,'promise'),(25.62,40.55,0.75,'value1'),(43.2,49.05,0.6,'loop1'),
 (50.99,65.75,2.2,'value2'),(67.79,72.25,0.6,'invite'),(74.44,89.05,0.7,'loop2'),(90.95,94.95,1.6,'twist1'),
 (96.62,106.2,0.9,'twist2'),(108.31,113.85,0.7,'value3'),(115.96,123.45,0.0,'cta')]
# per-section gain (dB): tense hook forward, ominous/low parts lower, reveal intimate
gain={'hook':1.0,'promise':0,'value1':0,'loop1':-2.0,'value2':0.5,'invite':-1.0,'loop2':0,'twist1':1.5,'twist2':-2.5,'value3':-1.5,'cta':0}
out=[];fade=int(0.012*sr);marks=[];t=0
for s,e,g,n in segs:
    x=a[int(s*sr):int(e*sr)].copy()*10**(gain[n]/20)
    x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade)
    marks.append({'id':n,'at':t,'end':t+len(x)/sr});out.append(x);t+=len(x)/sr
    if g: out.append(np.zeros(int(g*sr)));t+=g
a=np.concatenate(out)
# tighten internal silences (not the designed gaps)
hop=int(0.01*sr);n=len(a)//hop
db=np.array([20*np.log10(np.sqrt((a[i*hop:(i+1)*hop]**2).mean())+1e-9) for i in range(n)])
gaps=[(marks[i]['end'],marks[i+1]['at']) for i in range(len(marks)-1)]
prot=[(m['at'],m['end']) for m in marks if m['id'] in('twist2','value3','loop1')]
keep=np.ones(len(a),bool);i=0
while i<n:
    if db[i]<-40:
        j=i
        while j<n and db[j]<-40: j+=1
        t0,t1=i*0.01,j*0.01
        if t1-t0>0.32 and not any(t0<g1 and t1>g0 for g0,g1 in gaps):
            tgt=0.45 if any(p0<=t0<=p1 for p0,p1 in prot) else 0.24
            c0=t0+tgt/2;keep[int(c0*sr):int((c0+(t1-t0-tgt))*sr)]=False
        i=j
    else: i+=1
idx=np.cumsum(keep)/sr
for m in marks:
    for k in('at','end'): m[k]=float(idx[min(int(m[k]*sr),len(idx)-1)])
a=a[keep]
sf.write(R+'out/vo08_tight.wav',a,sr)
SPEED=1.07
for m in marks:
    for k in('at','end'): m[k]=round(m[k]/SPEED,3)
json.dump(marks,open(R+'videos/08/vo/sections.json','w'),indent=1)
# natural chain: speed, warmth, de-harsh, gentle comp, very light room, steady room tone
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'out/vo08_tight.wav','-f','lavfi','-i','anoisesrc=color=brown:amplitude=0.0016:sample_rate=48000',
 '-filter_complex',
 f"[0]atempo={SPEED},highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=-1.5,equalizer=f=7000:t=q:w=2:g=-2,"
 "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,aecho=0.9:0.25:18|31:0.10|0.06,apad=pad_dur=1[v];"
 "[1]lowpass=f=900[n];[v][n]amix=inputs=2:duration=first:weights=1 1:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[o]",
 '-map','[o]','-ar','48000',R+'public/v08/vo.wav'])
print(json.dumps(marks))
