# V40B mix: the reference narration track (with its own bed) 0–118.98, our SFX on the visual hits, our end card (music + pop).
import os, subprocess
R = "/home/user/Pooyanfp/"; S = R + "public/audio/sfx/"; M = R + "public/audio/music/"
VO_END, DUR = 118.98, 118.98 + 3.4
SFX = [("impact/subdrop-punch.wav", 0.0, -8), ("mechanical/gear-ratchet.wav", 0.02, -14), ("transition/whoosh-hit-1.wav", 0.65, -11), ("pop/pop-3.wav", 0.82, -13),
       ("mechanical/clock-tick-tock.wav", 0.88, -15), ("impact/classic-stamp.wav", 2.0, -7), ("pop/pop-1.wav", 2.32, -12),
       ("whoosh/fast-bright.wav", 3.2, -16), ("impact/classic-stamp.wav", 7.25, -9), ("mechanical/classic-ticks.wav", 8.5, -17),
       ("whoosh/soft-short.wav", 10.0, -17), ("whoosh/soft-short.wav", 11.76, -17), ("impact/classic-stamp.wav", 14.6, -12),
       ("impact/punchy-short.wav", 15.6, -12), ("pop/pop-3.wav", 20.6, -14), ("pop/pop-3.wav", 22.98, -14), ("impact/classic-stamp.wav", 26.68, -8),
       ("riser/quick-1s.wav", 28.9, -16), ("impact/punch-medium-001.wav", 29.9, -10), ("pop/pop-1.wav", 31.1, -14),
       ("whoosh/soft-medium.wav", 33.3, -17), ("impact/classic-stamp.wav", 42.7, -10), ("whoosh/pass-by.wav", 44.4, -15), ("impact/cinematic-heavy.wav", 48.4, -11),
       ("pop/pop-1.wav", 52.3, -15), ("pop/pop-1.wav", 52.9, -15), ("pop/pop-1.wav", 54.1, -15), ("whoosh/soft-long.wav", 54.9, -17),
       ("whoosh/soft-medium.wav", 61.2, -17), ("whoosh/soft-medium.wav", 64.7, -17), ("whoosh/soft-short.wav", 72.1, -17), ("impact/classic-stamp.wav", 81.7, -10),
       ("riser/downlifter-dark.wav", 89.0, -15), ("impact/subdrop-long.wav", 90.58, -9), ("impact/classic-stamp.wav", 90.58, -10),
       ("impact/punchy-short.wav", 93.02, -13), ("whoosh/soft-long.wav", 94.6, -17), ("pop/pop-3.wav", 103.9, -13), ("impact/metal-heavy-002.wav", 107.6, -9), ("impact/classic-stamp.wav", 107.95, -10),
       ("pop/pop-3.wav", 111.9, -14), ("impact/punchy-short.wav", 112.5, -12), ("whoosh/soft-medium.wav", 115.1, -16), ("mechanical/clock-tick-tock.wav", 116.7, -16), ("impact/classic-stamp.wav", 117.6, -9),
       ("transition/whoosh-hit-1.wav", VO_END - 0.05, -12), ("pop/pop-3.wav", VO_END + 0.9, -11), ("pop/pop-1.wav", VO_END + 1.5, -13)]
inp = ["-i", R + "out/v40a/ref48.wav", "-ss", "40", "-t", "4", "-i", M + "calm/night-driving.mp3"]; fl = []; fx = []; n = 2
fl.append(f"[0:a]atrim=0:{VO_END},asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo,afade=t=out:st={VO_END-0.35}:d=0.35,apad=whole_dur={DUR}[vo]")
fl.append(f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=-12dB,afade=t=in:d=0.3,afade=t=out:st=3.0:d=0.5,adelay={int((VO_END-0.2)*1000)}|{int((VO_END-0.2)*1000)}[mu]")
for f, t, g in SFX:
    if not os.path.exists(S + f): print("missing", f); continue
    inp += ["-i", S + f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); fx.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(fx)}amix=inputs={len(fx)}:normalize=0:duration=longest,apad=whole_dur={DUR}[sx]")
fl.append(f"[vo][mu][sx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.85,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", R + "out/v40b/mix.wav"], capture_output=True, text=True)
print(r.stderr[-600:] or "mix ok")
