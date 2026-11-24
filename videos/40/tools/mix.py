# V40 mix: VO (public/v40/vo.wav when present) on top, music sidechained under it. Text version (--novo or no vo.wav): music louder.
# Act 1 (speed & time): «50 Over The Speed Limit» (HoliznaCC0, CC0) · silence + downlifter before «مسافت ترمز» ·
# Act 2 (braking): «Cyber Anxiety» low tension · CTA: «Night Driving» calm. Stamps / pops / whooshes on the graphics.
import json, os, subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
vo = json.load(open(R + "src/v40/vo.json"))
L = [(s["start"], s["end"]) for s in vo["segs"]] if vo.get("segs") else [(0, 2.9), (3.1, 7.5), (7.7, 11.0), (11.2, 15.8), (16.0, 19.0), (19.2, 23.4), (23.6, 26.6), (26.8, 30.0), (30.2, 35.2)]
TEXT = [l.split(" ") for l in open(R + "videos/40/vo-text.txt", encoding="utf-8").read().strip().split("\n")]
DUR = L[-1][1] + 1.4; st = lambda i: L[i][0]; en = lambda i: L[i][1]
VW = vo.get("words", [])
def W(i, k):
    ws = [w for w in VW if w["line"] == i + 1]
    if ws: return ws[min(k, len(ws) - 1)]["s"]
    a, b = st(i) + 0.05, en(i) - 0.15; return a + k * (b - a) / len(TEXT[i])
HAS_VO = os.path.exists(R + "public/v40/vo.wav") and "--novo" not in sys.argv
G = 0 if HAS_VO else 4
MUSIC = [  # file, at, offset, end, gain, fade in, fade out
 (M + "synthwave/50-over-the-speed-limit.mp3", 0.0, 17.0, W(6, 7) - 0.35, -14 + G, 0.02, 0.35),
 (M + "synthwave/cyber-anxiety.mp3", W(6, 8) + 0.1, 12.0, en(7) + 0.1, -13 + G, 0.05, 0.4),
 (M + "calm/night-driving.mp3", st(8) - 0.1, 0.0, DUR, -15 + G, 0.3, 0.9),
]
SFX = [("impact/subdrop-punch.wav", 0.0, -8), ("whoosh/pass-by.wav", 0.02, -11), ("mechanical/gear-ratchet.wav", 0.1, -14),
       ("transition/whoosh-hit-1.wav", 0.9, -11), ("mechanical/clock-tick-tock.wav", 1.05, -13), ("riser/quick-1s.wav", 1.05, -15),
       ("impact/classic-stamp.wav", 2.0, -6), ("impact/cinematic-heavy.wav", 2.0, -11), ("pop/pop-3.wav", 2.35, -11),
       ("whoosh/fast-bright.wav", st(1) - 0.2, -14), ("mechanical/clock-tick-tock.wav", W(1, 4), -15), ("pop/pop-1.wav", W(1, 15), -11),
       ("transition/whoosh-hit-1.wav", st(2) - 0.15, -12), ("impact/classic-stamp.wav", st(2), -7), ("pop/pop-1.wav", W(2, 6), -13), ("pop/pop-1.wav", W(2, 7), -13), ("pop/pop-1.wav", W(2, 8), -13), ("impact/punchy-short.wav", W(2, 10), -11),
       ("whoosh/soft-medium.wav", st(3) - 0.2, -14), ("mechanical/classic-ticks.wav", W(3, 6), -16), ("impact/classic-stamp.wav", W(3, 10), -9),
       ("whoosh/deep.wav", st(4) - 0.2, -13), ("mechanical/classic-ticks.wav", W(4, 1), -16), ("impact/cinematic-heavy.wav", W(4, 8), -9),
       ("whoosh/soft-long.wav", st(5) - 0.25, -14), ("riser/quick-1s.wav", W(5, 9) - 0.9, -14), ("impact/punch-medium-001.wav", W(5, 9), -9),
       ("riser/downlifter-dark.wav", W(6, 4), -12), ("impact/subdrop-long.wav", W(6, 8), -8), ("impact/classic-stamp.wav", W(6, 8), -9),
       ("whoosh/soft-medium.wav", st(7) - 0.2, -14), ("pop/pop-3.wav", st(7) + 0.1, -12), ("impact/punchy-short.wav", W(7, 4), -9),
       ("whoosh/cinematic.wav", st(8) - 0.3, -14), ("pop/pop-3.wav", W(8, 6), -11)]
inp, fl, mus, fx, n = [], [], [], [], 0
if HAS_VO: inp += ["-i", R + "public/v40/vo.wav"]; n = 1
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t; inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off + d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0, d - fo)}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]"); mus.append(f"[m{n}]"); n += 1
for f, t, g in SFX:
    if not os.path.exists(S + f): print("missing", f); continue
    inp += ["-i", S + f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(max(0,t)*1000)}|{int(max(0,t)*1000)}[x{n}]"); fx.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
fl.append(f"{''.join(fx)}amix=inputs={len(fx)}:normalize=0:duration=longest,apad=whole_dur={DUR}[sx]")
if HAS_VO:
    fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},asplit=2[vo][key]")
    fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400:makeup=1[md]")
    fl.append(f"[vo][md][sx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
else:
    fl.append(f"[mb][sx]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
os.makedirs(R + "out/v40", exist_ok=True)
OUT = R + "out/v40/" + ("mix.wav" if HAS_VO else "mix_text.wav")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", OUT], capture_output=True, text=True)
print(r.stderr[-800:] or "mix ok " + OUT)
