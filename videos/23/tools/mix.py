# V23 mix: hiphop/hard-mode (100 BPM, CC0 HoliznaCC0) offset 2.395 s so its drop (9.588) lands on the video drop (7.193);
# a riser + shutter stutter into a 0.34 s silence before the drop; hits on every number slam; light-sweep shimmers; ring-out ending.
import subprocess
R="/home/user/Pooyanfp/"; M=R+"public/audio/music/"; S=R+"public/audio/sfx/"
BAR=[0,2.394,4.789,7.193,9.588,11.996,14.397,16.801,19.196,21.595,23.99,26.394,28.794,31.199,33.593,35.998]
BEAT=0.5995; DROP=BAR[3]; DUR=36.0; half=lambda b: BAR[b]+2*BEAT
inp=["-i",M+"hiphop/hard-mode.mp3"]
# music: 0→6.85 (track 2.395→9.245), silence, DROP→end (track 9.588→), fade 34.6→36
fl=[f"[0:a]atrim=2.395:9.245,asetpts=PTS-STARTPTS,afade=t=out:st=6.75:d=0.1,volume=-3dB[m1]",
    f"[0:a]atrim=9.588:{9.588+DUR-DROP},asetpts=PTS-STARTPTS,afade=t=out:st={34.4-DROP}:d=1.6,adelay={int(DROP*1000)}|{int(DROP*1000)}[m2]",
    f"[m1][m2]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur={DUR}[mus]"]
SFX=[("impact/soft-thump.wav",0.02,-8),("whoosh/soft-long.wav",0.35,-14),("magic/" if False else "impact/glass-shimmer.wav",0.5,-18),
     ("impact/punchy-short.wav",1.2,-10),("impact/glass-shimmer.wav",2.9,-18),
     ("riser/tension-4s.wav",2.85,-12)]
SFX+=[("camera/shutter-fast.wav",BAR[2]+i*BEAT/2,-9) for i in range(7)]
SFX+=[("impact/subdrop-short.wav",BAR[2]+2*BEAT,-10)]   # «ولی…»
SFX+=[("impact/cinematic-heavy.wav",DROP,-5),("impact/subdrop-long.wav",DROP,-6),("v04",DROP+0.05,-11)]
for b in [4,5,6,7]: SFX+=[("impact/punchy-short.wav",BAR[b],-8),("whoosh/fast-bright.wav",BAR[b]-0.18,-15)]
for b in [3,4,5,6,7,8,9,10]: SFX+=[("whoosh/swish-thin.wav",half(b)-0.12,-17)]
SFX+=[("whoosh/deep.wav",BAR[8]-0.3,-13),("whoosh/soft-medium.wav",BAR[10]-0.2,-14),("impact/metal-heavy-002.wav",BAR[10],-14),
      ("whoosh/cinematic.wav",BAR[11]-0.3,-13),("ui" if False else "pop/pop-3.wav",BAR[11]+0.6,-12),("pop/pop-3.wav",BAR[11]+0.6+2*BEAT,-12),
      ("impact/cinematic-heavy.wav",BAR[12],-8),("whoosh/deep.wav",BAR[13]-0.3,-12),("impact/glass-shimmer.wav",BAR[13]+0.2,-17),
      ("impact/glass-shimmer.wav",BAR[13]+2.0,-17),("impact/classic-boom.wav",BAR[14],-8),("impact/subdrop-long.wav",BAR[14],-9)]
n=1; fx=[]
for f,t,g in SFX:
    path=R+"public/v04/sfx/engine-pass.wav" if f=="v04" else S+f
    inp+=["-i",path]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); fx.append(f"[x{n}]"); n+=1
fl.append(f"{''.join(fx)}amix=inputs={len(fx)}:normalize=0:duration=longest,apad=whole_dur={DUR}[fx]")
fl.append(f"[mus]aresample=48000,aformat=channel_layouts=stereo[mu];[mu][fx]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.85,loudnorm=I=-14:TP=-1.5:LRA=7[out]")
r=subprocess.run(["ffmpeg","-loglevel","error","-y"]+inp+["-filter_complex",";".join(fl),"-map","[out]","-ar","48000","-c:a","pcm_s16le",R+"out/v23/mix.wav"],capture_output=True,text=True)
print(r.stderr[-600:] or "mix ok")
