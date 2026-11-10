# V15 audio: Aran VO on top; energetic synthwave under the voice (ducked), fresh theme for the twist, silence before the verdict,
# hard beat for the quiz; foley on every visible event.
import subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
DUR = 52.3
MUSIC = [  # file, timeline start, file offset, timeline end, gain dB, fade in, fade out
 (M + "synthwave/50-over-the-speed-limit.mp3", 0.0, 0.0, 35.25, -11, 0.01, 0.35),
 (M + "synthwave/cyber-anxiety.mp3",          35.2, 24.0, 41.25, -12, 0.05, 0.3),
 (M + "hiphop/hard-mode.mp3",                 44.9, 9.588, DUR, -11, 0.02, 0.8),
]
if "--nomusic" in sys.argv: MUSIC = [m[:4] + (-90,) + m[5:] for m in MUSIC]
SFX = [
 (S+"impact/punchy-short.wav",0.0,-10),(S+"whoosh/fast-bright.wav",1.05,-15),(S+"whoosh/fast-bright.wav",1.58,-17),
 (S+"impact/classic-stamp.wav",2.36,-6),(S+"impact/subdrop-short.wav",2.38,-12),(S+"whoosh/soft-medium.wav",3.4,-17),
 (S+"mechanical/classic-ticks.wav",3.6,-24),(S+"transition/whoosh-hit-1.wav",5.65,-15),(S+"mechanical/clock-tick-tock.wav",5.9,-20),
 (S+"whoosh/fast-bright.wav",7.5,-16),(S+"impact/punch-medium-001.wav",8.66,-7),(S+"impact/metallic.wav",9.92,-10),(S+"impact/punch-medium-002.wav",9.92,-8),
 (S+"pop/pop-3.wav",11.3,-12),(S+"whoosh/fast-bright.wav",12.3,-17),(S+"transition/whoosh-hit-1.wav",14.6,-15),
 (S+"paper/page-flip.wav",15.25,-14),(S+"paper/page-flip.wav",15.6,-16),(S+"paper/page-flip.wav",15.95,-16),(S+"foley-v09/marker.wav",16.44,-10),
 (S+"whoosh/fast-bright.wav",17.35,-16),(S+"impact/punchy-short.wav",18.6,-11),(S+"break/glass-breaking-05.wav",18.65,-24),
 (S+"whoosh/fast-bright.wav",20.2,-16),(S+"ui/click-crisp.wav",21.16,-10),(S+"ui/click-crisp.wav",21.6,-10),(S+"ui/click-crisp.wav",21.88,-10),
 (S+"transition/whoosh-hit-1.wav",22.6,-15),(S+"whoosh/deep.wav",23.1,-13),(S+"impact/soft-thump.wav",24.6,-12),(S+"impact/soft-thump.wav",26.0,-12),
 (S+"keyboard/key-004.wav",26.84,-8),(S+"keyboard/key-004.wav",27.16,-8),(S+"keyboard/key-004.wav",27.56,-8),(S+"keyboard/key-010.wav",27.94,-7),
 (S+"whoosh/fast-bright.wav",28.4,-16),(S+"impact/punchy-short.wav",28.95,-10),(S+"riser/tension-4s.wav",30.4,-19),
 (S+"impact/soft-thump.wav",31.6,-11),(S+"impact/soft-thump.wav",33.25,-10),(S+"impact/classic-stamp.wav",34.3,-5),(S+"impact/subdrop-punch.wav",34.32,-9),
 (S+"impact/cinematic-heavy.wav",35.2,-12),(S+"ambience/wind.wav",35.2,-24),(S+"whoosh/fast-bright.wav",36.85,-16),
 (S+"money/cash-register.wav",38.72,-12),(S+"money/coins-handful.wav",38.9,-17),(S+"whoosh/deep.wav",39.85,-14),
 (S+"riser/downlifter-dark.wav",41.0,-16),(S+"foley-v09/marker.wav",42.4,-9),(S+"impact/subdrop-long.wav",43.8,-9),(S+"foley-v09/marker.wav",44.15,-11),
 (S+"transition/whoosh-hit-1.wav",44.9,-14),(S+"impact/punch-medium-000.wav",45.68,-9),(S+"impact/punch-medium-001.wav",46.28,-9),
 (S+"impact/punch-medium-002.wav",46.82,-9),(S+"impact/punch-medium-003.wav",47.26,-8),(S+"foley-v09/marker.wav",47.45,-10),
 (S+"mechanical/clock-tick-tock.wav",48.1,-19),(S+"notification/notify-ding.wav",49.56,-13),(S+"whoosh/fast-bright.wav",51.45,-15),
]
if "--footage" in sys.argv:  # footage cut: no calendar page-flips (scrapyard + odometer there), extra whooshes on the new cuts
    SFX = [x for x in SFX if x[0] != S+"paper/page-flip.wav"] + [(S+"whoosh/fast-bright.wav",0.92,-16),(S+"transition/whoosh-hit-1.wav",1.58,-15),(S+"whoosh/fast-bright.wav",10.55,-16),(S+"whoosh/fast-bright.wav",16.35,-16),(S+"whoosh/fast-bright.wav",41.25,-16),(S+"whoosh/fast-bright.wav",47.95,-16),(S+"impact/soft-thump.wav",37.6,-12)]
OUT = R + ("out/v15/mix_footage.wav" if "--footage" in sys.argv else "out/v15/mix_nomusic.wav" if "--nomusic" in sys.argv else "out/v15/mix.wav")
inp = ["-i", R + "public/v15/vo.wav"]; fl = []; n = 1; mus = []; sf = []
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
