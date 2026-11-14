# V29 mix: VO (public/v29/vo.wav when present) on top; a fresh theme per act, always under the voice (sidechain):
# hook tension → warm love → driving story (sky/record) → playful reveal (law/colours) → SILENCE on «پس ملخ از کجا اومد؟»
# → vintage-playful ad → emotional close. Hits on the X, the stamp, the year flip, the colour swap.
import json, os, subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
vo = json.load(open(R + "src/v29/vo.json"))
L = [(s["start"], s["end"]) for s in vo["segs"]] if vo.get("segs") else [(0, 2.9), (3.2, 5.6), (5.9, 11.0), (11.3, 14.6), (14.9, 20.6), (20.9, 25.4), (25.7, 30.4), (30.7, 34.6), (35.0, 36.7), (37.1, 41.6), (41.9, 45.6), (45.9, 49.4), (49.7, 51.9)]
DUR = L[-1][1] + 1.2; st = lambda i: L[i][0]; en = lambda i: L[i][1]
VW = vo.get("words", [])
def W(i, k, d=0):  # start of word k of line i (0-based), like the video's W()
    ws = [w for w in VW if w["line"] == i + 1]; return ws[k]["s"] if k < len(ws) else st(i) + d
HAS_VO = os.path.exists(R + "public/v29/vo.wav") and "--novo" not in sys.argv
MUSIC = [  # file, start, offset, end, gain dB, fade in, fade out
 (M + "horror/tension-in-the-air.mp3", 0.0, 0.0, st(2) - 0.1, -13, 0.02, 0.3),
 (M + "calm/love.mp3", st(2) - 0.2, 0.0, st(3) + 0.1, -13, 0.4, 0.4),
 (M + "synthwave/50-over-the-speed-limit.mp3", st(3) - 0.1, 0.0, st(5) + 0.1, -16, 0.3, 0.4),
 (M + "lofi/happy-but-a-little-off.mp3", st(5), 0.0, en(7) + 0.1, -15, 0.3, 0.3),
 (M + "lofi/happy-but-a-little-off.mp3", st(9) - 0.1, 20.0, en(10) + 0.1, -15, 0.2, 0.4),   # (silence on line 8)
 (M + "calm/you-loved-me-once.mp3", st(11) - 0.2, 0.0, DUR, -14, 0.5, 1.2),
]
SFX = [("@prop_spin.wav", 0.0, -16), ("@prop_stop.wav", st(1) + 0.0, -12), ("ambience/wind.wav", st(4), -22), ("@prop_spin.wav", st(9) + 0.1, -18),
       ("keyboard/key-004.wav", st(7) + 0.3, -16), ("keyboard/key-007.wav", st(7) + 0.45, -16), ("keyboard/key-004.wav", st(7) + 0.6, -16),
       ("mechanical/gear-winding.wav", st(6) + 0.3, -16), ("whoosh/fast-bright.wav", en(6) - 1.1, -14), ("impact/punchy-short.wav", en(6) - 0.25, -11),
       ("transition/whoosh-hit-1.wav", st(1) - 0.05, -12), ("impact/punchy-short.wav", st(1) + 0.35, -9), ("impact/punchy-short.wav", st(1) + 0.5, -11),
       ("whoosh/soft-medium.wav", st(2) - 0.2, -15), ("whoosh/deep.wav", st(3) - 0.25, -14), ("riser/tension-4s.wav", st(4) + 0.3, -18),
       ("impact/classic-stamp.wav", W(4, 15, 5), -8), ("paper/page-flip.wav", W(5, 9, 2.6) - 0.05, -10), ("impact/subdrop-short.wav", W(5, 9, 2.6) - 0.05, -10),
       ("pop/pop-3.wav", st(6) + 0.2, -12), ("pop/pop-3.wav", (st(6) + en(6)) / 2, -12), ("paper/slide.wav", st(7), -10), ("impact/classic-stamp.wav", st(7) + 1.0, -9),
       ("whoosh/fast-bright.wav", W(7, 10, 2.2) - 0.2, -13), ("impact/cinematic-heavy.wav", st(9) + 0.05, -11), ("whoosh/soft-long.wav", W(11, 7, 2.5) - 0.4, -15), ("riser/tension-4s.wav", en(7) - 3.6, -20),
       ("notification/notify-ding.wav", st(12) + 1.3, -15)]
inp, fl, mus, fx, n = [], [], [], [], 0
if HAS_VO: inp += ["-i", R + "public/v29/vo.wav"]; n = 1
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t; inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off + d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0, d - fo)}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]"); mus.append(f"[m{n}]"); n += 1
for f, t, g in SFX:
    inp += ["-i", (R + "public/v29/sfx/" + f[1:]) if f.startswith("@") else S + f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); fx.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
fl.append(f"{''.join(fx)}amix=inputs={len(fx)}:normalize=0:duration=longest,apad=whole_dur={DUR}[sx]")
if HAS_VO:
    fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},asplit=2[vo][key]")
    fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400:makeup=1[md]")
    fl.append(f"[vo][md][sx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
else:
    fl.append(f"[mb][sx]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-16:TP=-2:LRA=11[out]")
OUT = R + ("out/v29/mix.wav" if HAS_VO else "out/v29/mix_preview.wav")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", OUT], capture_output=True, text=True)
print(r.stderr[-500:] or "mix ok " + OUT)
