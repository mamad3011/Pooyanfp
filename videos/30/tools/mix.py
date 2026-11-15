# V30 mix: VO (public/v30/vo.wav when present) on top, music always under it (sidechain). Without VO: the text version,
# music carries the story. Acts: mystery hook → the war in the sky (engine + wind) → SILENCE → 1918 sad → warm mother →
# proud Modena/today → emotional close. Hits on the stamp, the burning fall, the double exposure.
import json, os, subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
vo = json.load(open(R + "src/v30/vo.json"))
L = [(s["start"], s["end"]) for s in vo["segs"]] if vo.get("segs") else [(0, 3.0), (3.2, 5.9), (6.1, 13.0), (13.6, 17.0), (17.3, 21.3), (21.6, 26.6), (26.9, 31.6), (31.9, 34.9), (35.2, 39.6), (39.9, 42.6)]
DUR = L[-1][1] + 1.3; st = lambda i: L[i][0]; en = lambda i: L[i][1]
HAS_VO = os.path.exists(R + "public/v30/vo.wav") and "--novo" not in sys.argv
NOMUSIC = "--nomusic" in sys.argv
G = 0 if HAS_VO else 3   # text version: music a little louder
VW = vo.get("words", [])
def W(i, k, d=0):
    ws = [w for w in VW if w["line"] == i + 1]; return ws[k]["s"] if k < len(ws) else st(i) + d
NOT = W(0, 3, 1.41) - 0.05  # «مالِ فراری نبود» stamp
MUSIC = [  # file, start, offset, end, gain dB, fade in, fade out
 (M + "horror/tension-in-the-air.mp3", 0.0, 0.0, st(2) - 0.05, -13 + G, 0.02, 0.3),
 (M + "horror/between-life-and-death.mp3", st(2) - 0.2, 0.0, st(3) - 0.6, -13 + G, 0.3, 0.25),   # war · silence before 1918
 (M + "sad/cellar-door.mp3", st(3) + 0.4, 0.0, en(5) + 0.2, -13 + G, 0.8, 0.5),
 (M + "intro/beginning-5.mp3", st(6) - 0.2, 0.0, en(8) + 0.1, -14 + G, 0.4, 0.4),
 (M + "calm/you-loved-me-once.mp3", st(9) - 0.2, 0.0, DUR, -14 + G, 0.5, 1.2),
] if not NOMUSIC else []
SFX = [("transition/whoosh-hit-1.wav", NOT - 0.1, -12), ("impact/classic-stamp.wav", NOT, -7), ("impact/subdrop-short.wav", NOT, -11),
       ("whoosh/soft-medium.wav", st(1) - 0.25, -15),
       ("@prop_spin.wav", st(2) - 0.1, -17), ("ambience/wind.wav", st(2), -20), ("whoosh/pass-by.wav", W(2, 9, 4.6) - 0.35, -13), ("pop/pop-3.wav", W(2, 9, 4.6), -12),
       ("@prop_stop.wav", st(3) - 0.7, -14), ("impact/cinematic-heavy.wav", st(3) + 0.05, -10), ("impact/subdrop-long.wav", st(3) + 0.05, -10), ("explosion/" , st(3) + 0.5, -99),
       ("mechanical/classic-ticks.wav", st(4) + 0.1, -16), ("impact/punchy-short.wav", W(4, 8, 1.3), -12), ("riser/quick-1s.wav", W(4, 11, 3.4) - 1.0, -16), ("impact/soft-thump.wav", W(4, 11, 3.4), -10),
       ("whoosh/soft-long.wav", st(5) - 0.3, -16),
       ("transition/swell-bell.wav", W(6, 8, 1.8) - 0.3, -14), ("pop/pop-1.wav", W(6, 8, 2.3), -12),
       ("whoosh/cinematic.wav", st(7) - 0.3, -12), ("impact/cinematic-heavy.wav", st(7), -13),
       ("whoosh/deep.wav", st(8) - 0.2, -14), ("@prop_spin.wav", W(8, 7, 1.8) - 0.3, -20), ("transition/swell-cymbal-short.wav", W(8, 7, 1.9) - 0.2, -16),
       ("whoosh/soft-medium.wav", st(9) - 0.25, -15)]
SFX = [x for x in SFX if not x[0].endswith("/")]
inp, fl, mus, fx, n = [], [], [], [], 0
if HAS_VO: inp += ["-i", R + "public/v30/vo.wav"]; n = 1
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t; inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off + d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0, d - fo)}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]"); mus.append(f"[m{n}]"); n += 1
for f, t, g in SFX:
    inp += ["-i", (R + "public/v29/sfx/" + f[1:]) if f.startswith("@") else S + f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); fx.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(fx)}amix=inputs={len(fx)}:normalize=0:duration=longest,apad=whole_dur={DUR}[sx]")
if mus: fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
if HAS_VO:
    fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR}" + (",asplit=2[vo][key]" if mus else "[vo]"))
    if mus:
        fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400:makeup=1[md]")
        fl.append(f"[vo][md][sx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
    else:
        fl.append(f"[vo][sx]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
else:
    fl.append(f"[{'mb' if mus else 'sx'}]" + (f"[sx]amix=inputs=2:normalize=0:duration=first," if mus else "") + f"atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
OUT = R + "out/v30/" + ("mix" if HAS_VO else "mix_text") + ("_nomusic" if NOMUSIC else "") + ".wav"
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", OUT], capture_output=True, text=True)
print(r.stderr[-800:] or "mix ok " + OUT)
