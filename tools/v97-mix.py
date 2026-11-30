import json,subprocess,numpy as np,soundfile as sf,sys
cfg=json.load(open("videos/97/sfx-cues.json")); SP=cfg["speed"]; SR=48000
def load(path,semi=0):
    af=f"asetrate={int(SR*2**(semi/12))},aresample={SR}" if semi else f"aresample={SR}"
    b=subprocess.run(["ffmpeg","-v","error","-i",path,"-af",af,"-ac","2","-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
voice=load("public/v97/voice_fast.wav"); n=len(voice); total=int(float(sys.argv[2])*SR)
out=np.zeros((max(n,total),2),np.float32); out[:n]+=voice
fx=np.zeros_like(out)
for t,key,db,semi in cfg["cues"]:
    f=cfg["files"][key]; s=load(f"public/v97/sfx/{f}.wav",semi); s/=np.abs(s).max()+1e-9
    pk=cfg["peaks"][f]/(2**(semi/12))
    keep=int((pk+0.32)*SR)                                   # shorter: cut 0.32 s after the peak, 90 ms fade
    if len(s)>keep:
        s=s[:keep].copy(); f=int(0.09*SR); s[-f:]*=np.linspace(1,0,f)[:,None]
    st=int((t/SP-pk)*SR); s=s*10**(db/20)
    if st<0: s=s[-st:]; st=0
    e=min(len(fx),st+len(s)); fx[st:e]+=s[:e-st]
d=load("public/v97/sfx/raw/drone.wav"); d/=np.abs(d).max()+1e-9
for a,b,db in cfg["drone"]:
    st,en=int(a/SP*SR),int(b/SP*SR); L=en-st; reps=np.tile(d,(L//len(d)+2,1))[:L]
    fade=np.minimum(1,np.minimum(np.arange(L)/(0.8*SR),(L-np.arange(L))/(1.2*SR)))[:,None]
    fx[st:en]+=reps*fade*10**(db/20)
# duck effects slightly under speech
env=np.abs(voice.mean(1)); k=int(0.05*SR); env=np.convolve(env,np.ones(k)/k,"same"); env=env/np.percentile(env,99)
duck=np.ones(len(fx)); duck[:n]=1-0.35*np.clip(env,0,1); fx*=duck[:,None]
# effects never compete with the voice: while he speaks keep them >= 6 dB under it (look-ahead, smoothed)
_w=int(0.3*SR)
_rms=lambda a: np.sqrt(np.convolve(a.mean(1)**2,np.ones(_w)/_w,"same"))
_vr=np.zeros(len(fx)); _vr[:n]=_rms(voice); _fr=_rms(fx)+1e-9
_g=np.where(_vr>0.03,np.minimum(1,_vr*10**(-6/20)/_fr),1.0)
_B=int(0.01*SR); _nb=len(_g)//_B; _gb=_g[:_nb*_B].reshape(_nb,_B).min(1); _r=15
_gp=np.pad(_gb,(_r,_r),mode="edge"); _gm=np.min(np.stack([_gp[i:i+_nb] for i in range(2*_r+1)]),axis=0)
_g2=np.repeat(_gm,_B); _g2=np.pad(_g2,(0,len(_g)-len(_g2)),mode="edge"); _g2=np.convolve(_g2,np.ones(int(0.06*SR))/int(0.06*SR),"same")
fx=fx*np.minimum(_g,_g2)[:,None]
sf.write('out/afshin/fx_stem.wav',fx,SR)
mix=out+fx
if cfg.get("music"):
    M=cfg["music"]; mu=load(M["file"]); mu=mu[int(M.get("start",0)*SR):][:len(out)]
    mu=np.pad(mu,((0,len(out)-len(mu)),(0,0)))
    mu/=np.sqrt(np.mean(mu**2))+1e-9; mu*=10**(M["db"]/20)*0.1
    L=len(mu); i=np.arange(L)
    fade=np.minimum(1,np.minimum(i/(M["fade_in"]*SR),(total-i)/(M["fade_out"]*SR)))
    mu*=np.clip(fade,0,1)[:,None]
    dk=np.ones(L); dk[:n]=1-M["duck"]*np.clip(env,0,1)            # sits under the voice, rises in the pauses
    k2=int(0.25*SR); dk=np.convolve(dk,np.ones(k2)/k2,"same")
    mu=mu*dk[:,None]
    # guarantee: while he speaks, music stays >= 14 dB under the voice (rolling RMS, smoothed gain)
    w=int(0.3*SR)
    def rms(a): return np.sqrt(np.convolve((a.mean(1) if a.ndim>1 else a)**2,np.ones(w)/w,"same"))
    vr=np.zeros(L); vr[:n]=rms(voice); mr=rms(mu)+1e-9
    g=np.where(vr>0.03,np.minimum(1,vr*10**(-M.get('min_gap_db',14)/20)/mr),1.0)
    # look-ahead: take the lowest gain within ±0.25 s (music dips before a word starts), then smooth
    B=int(0.01*SR); nb=L//B; gb=g[:nb*B].reshape(nb,B).min(1)
    r=25; gp=np.pad(gb,(r,r),mode="edge"); gm=np.min(np.stack([gp[i:i+nb] for i in range(2*r+1)]),axis=0)
    g2=np.repeat(gm,B); g2=np.pad(g2,(0,L-len(g2)),mode="edge")
    g2=np.convolve(g2,np.ones(int(0.12*SR))/int(0.12*SR),"same")
    mstem=mu*np.minimum(g,g2)[:,None]; sf.write('out/afshin/music_stem.wav',mstem,SR)
    mix=mix+mstem
sf.write(sys.argv[1],mix[:total],SR)
print("voice peak",np.abs(voice).max(),"fx peak",np.abs(fx).max(),"len",total/SR)
