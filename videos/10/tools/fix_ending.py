# Replace the V10 ending line («قسمتِ بعد: …») with the owner's corrected Aran read (uploads/v10/vo-ending.mp3).
import soundfile as sf, numpy as np, subprocess
R='/home/user/Pooyanfp/'
CUT=63.45  # end of «…ماشینای کلاسیکه.» in public/v10/vo.wav (old ending starts at 63.517)
import os
if not os.path.exists(R+'out/v10/vo_old.wav'): subprocess.run(['cp',R+'public/v10/vo.wav',R+'out/v10/vo_old.wav'],check=True)
old,sr=sf.read(R+'out/v10/vo_old.wav')
a,_=sf.read(R+'out/v10/end48.wav')
a=a[int(0.06*sr):int(5.36*sr)]
# tighten the pause after «قسمتِ بعد:» (1.02–1.61 src) to 0.38 s
s0,s1=int((1.02-0.06+0.10)*sr),int((1.61-0.06-0.10)*sr)
keep=0.38-0.20
a=np.concatenate([a[:s0],a[s0:s0+int(keep*sr)],a[s1:]])
sf.write(R+'out/v10/end_tight.wav',a,sr)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'out/v10/end_tight.wav','-f','lavfi','-i','anoisesrc=color=brown:amplitude=0.0015:sample_rate=48000',
 '-filter_complex',"[0]atempo=1.06,highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=-1.5,equalizer=f=7000:t=q:w=2:g=-2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,aecho=0.9:0.25:18|31:0.10|0.06,apad=pad_dur=1.2[v];[1]lowpass=f=900[n];[v][n]amix=inputs=2:duration=first:weights=1 1:normalize=0[o]",
 '-map','[o]','-ar','48000',R+'out/v10/end_proc.wav'],check=True)
b,_=sf.read(R+'out/v10/end_proc.wav')
def rms(x):
    x=x[np.abs(x)>1e-3]; return np.sqrt((x**2).mean())
ref=old[int(60.3*sr):int(63.4*sr)]
b=b*(rms(ref)/rms(b[:int((len(b)/sr-1.2)*sr)]))
b=np.concatenate([b[-int(0.22*sr):],b])  # 0.22 s room tone before «قسمتِ بعد»
head=old[:int(CUT*sr)]
# 25 ms crossfade into the new line
f=int(0.025*sr); ramp=np.linspace(0,1,f)
out=np.concatenate([head[:-f], head[-f:]*(1-ramp)+b[:f]*ramp, b[f:]])
out=np.clip(out,-0.89,0.89)
sf.write(R+'public/v10/vo.wav',out,sr)
print('new duration',len(out)/sr,'line',CUT,'->',CUT+len(b)/sr-1.2, 'line starts', CUT+0.22)
