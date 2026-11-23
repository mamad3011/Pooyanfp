# V38 mix: VO (public/v38/vo.wav when present) on top, music under it (sidechain). Text version: music louder.
# hook tension → energetic body → hook-2 riser/hit → warm lofi CTA. Stamp on «اشتباه», pops on the pills, whooshes on cuts.
import json, os, subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
vo = json.load(open(R + "src/v38/vo.json"))
L = [(s["start"], s["end"]) for s in vo["segs"]] if vo.get("segs") else [(0, 3.2), (3.4, 6.6), (6.8, 7.9), (8.1, 13.6), (13.8, 16.2), (16.4, 20.6), (20.8, 23.2)]
DUR = L[-1][1] + 1.4; st = lambda i: L[i][0]; en = lambda i: L[i][1]
TEXT0 = "اگه هر صبح ماشینتو ده دقیقه درجا گرم می‌کنی… داری بنزین دور می‌ریزی!".split(" ")
VW = vo.get("words", [])
def W(i, k, d=0):
    ws = [w for w in VW if w["line"] == i + 1]
    if ws: return ws[min(k, len(ws) - 1)]["s"]
    a, b = st(i) + 0.05, en(i) - 0.15; n = len(TEXT0) if i == 0 else 10; return a + k * (b - a) / n if i == 0 else st(i) + d
HAS_VO = os.path.exists(R + "public/v38/vo.wav") and "--novo" not in sys.argv
G = 0 if HAS_VO else 3
WRONG = W(0, 9)
MUSIC = [
 (M + "horror/tension-in-the-air.mp3", 0.0, 0.0, st(2) - 0.05, -13 + G, 0.02, 0.15),
 (M + "intro/beginning-5.mp3", st(2) + 0.6, 0.0, en(4) + 0.1, -14 + G, 0.15, 0.3),
 (M + "lofi/happy-but-a-little-off.mp3", st(5) - 0.1, 0.0, DUR, -14 + G, 0.2, 0.8),
]
SFX = [("impact/subdrop-short.wav", 0.0, -12), ("transition/whoosh-hit-1.wav", WRONG - 0.1, -12), ("impact/classic-stamp.wav", WRONG, -7),
       ("whoosh/fast-bright.wav", st(1) - 0.2, -14), ("mechanical/clock-tick-tock.wav", st(1) + 0.3, -16),
       ("riser/quick-1s.wav", st(2) - 0.9, -14), ("impact/cinematic-heavy.wav", st(2), -10),
       ("whoosh/soft-medium.wav", st(3) - 0.2, -15), ("pop/pop-3.wav", st(3) + 0.1, -12), ("pop/pop-1.wav", st(3) + 1.3, -13), ("pop/pop-1.wav", st(3) + 2.2, -13), ("pop/pop-3.wav", st(3) + 3.6, -12),
       ("whoosh/deep.wav", st(4) - 0.2, -14), ("ambience/wind.wav", st(4), -18), ("pop/pop-3.wav", st(4) + 1.4, -11),
       ("whoosh/soft-medium.wav", st(5) - 0.2, -15), ("pop/pop-3.wav", st(5) + 0.1, -12),
       ("whoosh/soft-long.wav", st(6) - 0.3, -15), ("pop/pop-1.wav", st(6) + 0.3, -13), ("pop/pop-1.wav", st(6) + 0.5, -13), ("pop/pop-1.wav", st(6) + 0.7, -13)]
inp, fl, mus, fx, n = [], [], [], [], 0
if HAS_VO: inp += ["-i", R + "public/v38/vo.wav"]; n = 1
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t; inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off + d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0, d - fo)}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]"); mus.append(f"[m{n}]"); n += 1
for f, t, g in SFX:
    inp += ["-i", S + f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(max(0,t)*1000)}|{int(max(0,t)*1000)}[x{n}]"); fx.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
fl.append(f"{''.join(fx)}amix=inputs={len(fx)}:normalize=0:duration=longest,apad=whole_dur={DUR}[sx]")
if HAS_VO:
    fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},asplit=2[vo][key]")
    fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400:makeup=1[md]")
    fl.append(f"[vo][md][sx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
else:
    fl.append(f"[mb][sx]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
OUT = R + "out/v38/" + ("mix.wav" if HAS_VO else "mix_text.wav")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", OUT], capture_output=True, text=True)
print(r.stderr[-800:] or "mix ok " + OUT)
