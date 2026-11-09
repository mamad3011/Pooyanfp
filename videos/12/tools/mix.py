# V12 audio: voice on top (-16 LUFS), music beds far below and ducked under the voice, sound design on picture events.
import subprocess
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
DUR = 59.7
# music: (file, timeline start, file offset, timeline end, gain dB, fade in, fade out)
import sys
HARD = "--soft" not in sys.argv
MUSIC = [
 # hard version: drop from frame 0, dark trap for the tension, the big drop lands on the colour reveal (47.91)
 (M + "hiphop/hard-mode.mp3",                 0.0, 9.588, 28.6, -17, 0.02, 0.5),   # hook → trip → kettle: drop from frame 0, 100 bpm
 (M + "horror/tragedy-waiting-to-happen.mp3",28.2, 0.718, 44.6, -18, 0.3, 0.6),   # no roads / stuck / the mechanic: dark, heavy
 (M + "synthwave/cyber-anxiety.mp3",         44.2, 21.78, 59.7, -16, 0.4, 2.2),   # build → DROP on 47.91 (colour) → CTA
] if HARD else [
 (M + "intro/beginning-4.mp3",                0.0, 0.0, 21.8, -18, 0.05, 0.7),
 (M + "lofi/happy-but-a-little-off.mp3",     21.2, 8.0, 44.5, -19, 0.5, 0.9),
 (M + "sad/small-towns-smaller-lives.mp3",   43.9, 6.0, 59.7, -17, 0.9, 2.2),
]
if "--nomusic" in sys.argv: MUSIC = [(m[0],)+m[1:4]+(-90,)+m[5:] for m in MUSIC]
OUT = "out/v12/mix_nomusic.wav" if "--nomusic" in sys.argv else ("out/v12/mix_hard.wav" if HARD else "out/v12/mix.wav")
SFX = [
 (S + "impact/punchy-short.wav", 0.0, -12), (S + "whoosh/fast-bright.wav", 0.55, -16), (S + "whoosh/fast-bright.wav", 1.7, -16),
 (S + "impact/punchy-short.wav", 2.71, -12), (S + "whoosh/soft-medium.wav", 4.0, -18), (S + "impact/subdrop-short.wav", 5.32, -12),
 (S + "mechanical/clock-tick-tock.wav", 7.05, -23), (S + "whoosh/soft-medium.wav", 11.45, -19), (S + "impact/soft-thump.wav", 15.17, -15),
 (S + "whoosh/deep.wav", 18.8, -17), (S + "impact/soft-thump.wav", 20.69, -14), (S + "transition/whoosh-hit-1.wav", 21.1, -18),
 (S + "pop/bubbles-cluster.wav", 25.9, -19), (S + "pop/bubbles-cluster.wav", 26.9, -21), (S + "whoosh/soft-medium.wav", 28.25, -19),
 (S + "whoosh/soft-medium.wav", 33.0, -19), (S + "impact/soft-thump.wav", 37.26, -15), (S + "impact/glass-shimmer.wav", 40.45, -15),
 (S + "riser/epic-6s.wav", 43.36, -18), (S + "whoosh/deep.wav", 47.6, -15), (S + "impact/subdrop-short.wav", 47.91, -11),
 (S + "mechanical/gear-winding.wav", 48.1, -19), (S + "whoosh/soft-medium.wav", 51.3, -19), (S + "impact/soft-thump.wav", 55.22, -13),
]
inp = ["-i", R + "public/v12/vo.wav"]; fl = []; n = 1; mus = []
for f, t, off, end, g, fi, fo in MUSIC:
    d = end - t
    inp += ["-i", f]
    fl.append(f"[{n}:a]atrim={off}:{off+d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,afade=t=in:d={fi},afade=t=out:st={d-fo}:d={fo},adelay={int(t*1000)}|{int(t*1000)}[m{n}]")
    mus.append(f"[m{n}]"); n += 1
sf = []
for f, t, g in SFX:
    inp += ["-i", f]
    fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); sf.append(f"[x{n}]"); n += 1
fl.append(f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={DUR},asplit=2[vo][key]")
fl.append(f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest,apad=whole_dur={DUR}[mb]")
# duck the music a further ~8 dB while the voice speaks, release slowly so pauses breathe
fl.append("[mb][key]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=450:makeup=1[md]")
fl.append(f"{''.join(sf)}amix=inputs={len(sf)}:normalize=0:duration=longest,apad=whole_dur={DUR}[fx]")
fl.append(f"[vo][md][fx]amix=inputs=3:normalize=0:duration=first,atrim=0:{DUR},alimiter=limit=0.89,loudnorm=I=-14:TP=-1.0:LRA=11[out]")
cmd = ["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", R + OUT]
r = subprocess.run(cmd, capture_output=True, text=True); print(r.stderr[-600:] or "mix ok")
