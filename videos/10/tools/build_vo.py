# V10 VO: owner's Aran read → tighten pauses (keep the dramatic ones), speed 1.06, natural processing.
import soundfile as sf, numpy as np, subprocess
R='/home/user/Pooyanfp/'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'uploads/v10/vo-aran.mp3','-ac','1','-ar','48000',R+'out/v10/vo48.wav'])
a,sr=sf.read(R+'out/v10/vo48.wav')
KEEP={4.3:0.55, 52.3:0.5, 58.45:0.75, 64.55:0.8, 67.95:0.6}  # pauses (src sec) to keep long: before «اون یه نفر», before Bugatti, before «ولی مرسدس», before «بعضی گاراژها», before CTA
hop=int(0.01*sr); n=len(a)//hop
db=np.array([20*np.log10(np.sqrt((a[i*hop:(i+1)*hop]**2).mean())+1e-9) for i in range(n)])
keep=np.ones(len(a),bool); i=0
while i<n:
    if db[i]<-40:
        j=i
        while j<n and db[j]<-40: j+=1
        t0,t1=i*0.01,j*0.01; dur=t1-t0
        tgt=next((v for k,v in KEEP.items() if t0-0.3<=k<=t1+0.3),0.22)
        if dur>tgt+0.08:
            c0=t0+tgt/2; keep[int(c0*sr):int((c0+dur-tgt)*sr)]=False
        i=j
    else: i+=1
sf.write(R+'out/v10/vo_tight.wav',a[keep],sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'out/v10/vo_tight.wav','-f','lavfi','-i','anoisesrc=color=brown:amplitude=0.0015:sample_rate=48000',
 '-filter_complex',"[0]atempo=1.06,highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=-1.5,equalizer=f=7000:t=q:w=2:g=-2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,aecho=0.9:0.25:18|31:0.10|0.06,apad=pad_dur=1.2[v];[1]lowpass=f=900[n];[v][n]amix=inputs=2:duration=first:weights=1 1:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[o]",
 '-map','[o]','-ar','48000',R+'public/v10/vo.wav'],check=True)
