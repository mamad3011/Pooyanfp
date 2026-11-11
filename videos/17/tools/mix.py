# V15 audio: Aran VO on top; energetic synthwave under the voice (ducked), fresh theme for the twist, silence before the verdict,
# hard beat for the quiz; foley on every visible event.
import subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
DUR = 52.9
MUSIC = [  # act music: drive → nostalgia (carburettor era) → tension (hot brakes) → playful ending; always under the voice
 (M + "synthwave/50-over-the-speed-limit.mp3", 0.0, 0.0, 19.55, -11, 0.01, 0.25),
 (M + "synthwave/50-over-the-speed-limit.mp3", 21.25, 19.6, 26.95, -11, 0.05, 0.4),
 (M + "sad/small-towns-smaller-lives.mp3",     26.85, 6.0, 33.3, -13, 0.4, 0.5),
 (M + "horror/tension-in-the-air.mp3",          33.15, 2.0, 40.7, -12, 0.3, 0.35),
 (M + "hiphop/coins.mp3",                       40.75, 0.0, DUR, -12, 0.02, 0.8),
]
if "--nomusic" in sys.argv: MUSIC = [m[:4] + (-90,) + m[5:] for m in MUSIC]
SFX = [
 (S+"whoosh/fast-bright.wav",0.0,-14),(S+"impact/punchy-short.wav",0.05,-12),(S+"impact/subdrop-punch.wav",3.4,-8),(S+"impact/punch-medium-002.wav",3.4,-10),
 (S+"transition/whoosh-hit-1.wav",4.85,-15),(S+"mechanical/clock-tick-tock.wav",5.6,-20),(S+"whoosh/fast-bright.wav",8.3,-16),(S+"pop/pop-3.wav",10.7,-11),
 (S+"whoosh/fast-bright.wav",12.2,-16),(S+"whoosh/fast-bright.wav",14.85,-16),(S+"transition/whoosh-hit-1.wav",17.18,-15),(S+"water/" if False else S+"ui/click-crisp.wav",18.9,-6),
 (S+"riser/downlifter-short.wav",19.7,-16),(S+"impact/subdrop-long.wav",21.29,-6),(S+"impact/cinematic-heavy.wav",21.29,-10),
 (S+"whoosh/fast-bright.wav",22.4,-16),(S+"whoosh/fast-bright.wav",25.15,-16),(S+"transition/swell-bell.wav",26.85,-17),(S+"camera/shutter-dslr.wav",28.9,-15),
 (S+"paper/classic-paper.wav",30.9,-14),(S+"impact/soft-thump.wav",31.9,-12),(S+"impact/cinematic-heavy.wav",33.15,-13),(S+"ambience/wind.wav",33.2,-24),
 (S+"riser/tension-4s.wav",36.2,-17),(S+"impact/metallic.wav",38.2,-15),(S+"glitch/short-1.wav",39.0,-22),
 (S+"transition/whoosh-hit-1.wav",40.72,-14),(S+"mechanical/gear-ratchet.wav",42.1,-8),(S+"impact/punchy-short.wav",42.15,-10),
 (S+"pop/pop-1.wav",44.75,-12),(S+"whoosh/fast-bright.wav",46.5,-16),(S+"whoosh/fast-bright.wav",49.25,-16),(S+"notification/notify-ding.wav",50.5,-13),(S+"whoosh/fast-bright.wav",52.35,-15),
]
OUT = R + ("out/v17/mix_nomusic.wav" if "--nomusic" in sys.argv else "out/v17/mix.wav")
inp = ["-i", R + "public/v17/vo.wav"]; fl = []; n = 1; mus = []; sf = []
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t; inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off+d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={d-fo}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]")
    mus.append(f"[m{n}]"); n += 1
for f, t, g in SFX:
    inp += ["-i", f]
    fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); sf.append(f"[x{n}]"); n += 1
fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},asplit=2[vo][key]")
fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=380:makeup=1[md]")
fl.append(f"{''.join(sf)}amix=inputs={len(sf)}:normalize=0:duration=longest,apad=whole_dur={DUR}[fx]")
fl.append(f"[vo][md][fx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2.0:LRA=11[out]")
r = subprocess.run(["ffmpeg","-loglevel","error","-y"]+inp+["-filter_complex",";".join(fl),"-map","[out]","-ar","48000","-c:a","pcm_s16le",OUT],capture_output=True,text=True)
print(r.stderr[-600:] or "mix ok " + OUT)
