# V19 mix: VO (public/v19/vo.wav, when present) on top; act music keyed to the narration lines (src/v19/vo.json or the
# provisional timing): tension (hook) → neutral pulse (Iran numbers) → sad (10 years) → lighter (Germany) → sad (verdict).
import json, os, subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
vo = json.load(open(R + "src/v19/vo.json"))
L = [(s["start"], s["end"]) for s in vo["segs"]] if vo.get("segs") else [(0, 4.75), (5.0, 8.55), (9.15, 12.35), (12.65, 17.85), (18.1, 22.9), (23.15, 28.3), (28.75, 33.55), (33.85, 37.85), (38.05, 40.4), (40.8, 44.35), (44.95, 50.95)]
DUR = L[-1][1] + 1.0
st = lambda i: L[i][0]
_W = vo.get("words", [])
def w(i, k, d=0.0):  # start of the k-th word of line i (aligned narration)
    ws = [x for x in _W if x["line"] == i + 1]; return ws[k]["s"] if k < len(ws) else st(i) + d
DAH, PANJ, DAH2 = w(1, 6, 3.9), w(8, 1, 1.1), w(9, 6, 2.9)
HAS_VO = os.path.exists(R + "public/v19/vo.wav") and "--novo" not in sys.argv
MUSIC = [  # file, start, file offset, end, gain dB, fade in, fade out
 (M + "horror/tension-in-the-air.mp3", 0.0, 0.0, DAH - 0.35, -12, 0.02, 0.3),  # silence before «ده سال»
 (M + "synthwave/cyber-anxiety.mp3", st(2) - 0.2, 0.0, st(5) + 0.1, -14, 0.3, 0.4),
 (M + "sad/all-the-way-sad.mp3", st(5), 0.0, st(6) - 0.1, -12, 0.4, 0.4),
 (M + "calm/night-driving.mp3", st(6) - 0.2, 4.0, PANJ - 0.45, -14, 0.3, 0.4),  # held breath on «یعنی…»
 (M + "sad/seasons-change.mp3", st(9) - 0.1, 0.0, DUR, -12, 0.3, 1.5),
]
SFX = [(S + "impact/subdrop-short.wav", DAH, -9), (S + "impact/cinematic-heavy.wav", DAH, -12), (S + "transition/whoosh-hit-1.wav", st(2) - 0.05, -14),
       (S + "keyboard/key-004.wav", st(2) + 0.4, -12), (S + "keyboard/key-007.wav", st(2) + 0.7, -12), (S + "money/cash-register.wav", L[3][1] - 0.25, -13),
       (S + "paper/slide.wav", st(4) + 0.2, -10), (S + "mechanical/clock-tick-tock.wav", st(5) + 0.3, -16), (S + "impact/subdrop-long.wav", L[5][1] - 0.35, -9),
       (S + "transition/whoosh-hit-1.wav", st(6) - 0.05, -14), (S + "paper/slide.wav", st(7) + 0.2, -10), (S + "pop/pop-3.wav", PANJ, -10),
       (S + "riser/tension-4s.wav", DAH2 - 4.0, -17), (S + "impact/cinematic-heavy.wav", DAH2, -10), (S + "notification/notify-ding.wav", st(10) + 1.0, -13)]
inp = []; fl = []; n = 0; mus = []; sf = []
if HAS_VO:
    inp += ["-i", R + "public/v19/vo.wav"]; n = 1
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t; inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off+d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={max(0,d-fo)}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]"); mus.append(f"[m{n}]"); n += 1
for f, t, g in SFX:
    inp += ["-i", f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); sf.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
fl.append(f"{''.join(sf)}amix=inputs={len(sf)}:normalize=0:duration=longest,apad=whole_dur={DUR}[fx]")
if HAS_VO:
    fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},asplit=2[vo][key]")
    fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400:makeup=1[md]")
    fl.append(f"[vo][md][fx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-14:TP=-2:LRA=11[out]")
else:
    fl.append(f"[mb][fx]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I=-16:TP=-2:LRA=11[out]")
OUT = R + ("out/v19/mix.wav" if HAS_VO else "out/v19/mix_preview.wav")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", OUT], capture_output=True, text=True)
print(r.stderr[-500:] or "mix ok " + OUT)
