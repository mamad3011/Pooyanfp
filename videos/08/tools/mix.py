# V08 audio: voice on top (-16 LUFS), music beds far below and ducked under the voice, sound design on picture events.
import subprocess
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
DUR = 95.0
# music: (file, timeline start, file offset, timeline end, gain dB, fade in, fade out)
MUSIC = [
 (M + "horror/tragedy-waiting-to-happen.mp3", 0.0, 6.5, 10.6, -17, 0.05, 0.8),     # hook: tense, starts on a strong bar
 (M + "calm/night-driving.mp3",               10.2, 9.5, 27.9, -21, 0.8, 1.2),      # memory: warm
 (M + "ambient/cave-4.mp3",                   27.4, 0.0, 34.3, -18, 0.8, 0.5),      # loop 1: ominous drone
 (M + "horror/tragedy-waiting-to-happen.mp3", 41.8, 27.0, 49.3, -20, 0.3, 0.6),     # after the silence: the answer
 (M + "calm/night-driving.mp3",               48.9, 40.0, 53.9, -22, 0.5, 0.6),     # invite: soft
 (M + "horror/tragedy-waiting-to-happen.mp3", 53.7, 44.0, 67.2, -19, 0.6, 0.35),    # loop 2: the final test builds
 (M + "sad/seasons-change.mp3",               71.9, 5.3, 95.0, -20, 1.2, 2.2),      # reveal, quote, goodbye
]
# sfx: (file, time, gain dB)
SFX = [
 (S + "impact/cinematic-heavy.wav", 0.0, -9), (S + "whoosh/soft-medium.wav", 1.25, -14), (S + "impact/subdrop-short.wav", 2.99, -10),
 (S + "riser/quick-1s.wav", 3.4, -16), (S + "impact/punchy-short.wav", 4.37, -12), (S + "whoosh/cinematic.wav", 5.2, -16),
 (S + "impact/soft-thump.wav", 7.94, -12), (S + "whoosh/soft-medium.wav", 10.1, -16),
 (S + "impact/punchy-short.wav", 14.58, -13), (S + "transition/power-up.wav", 19.3, -15), (S + "whoosh/soft-long.wav", 21.3, -15),
 (S + "whoosh/soft-long.wav", 22.5, -17), (S + "impact/subdrop-short.wav", 27.6, -13),
 (S + "mechanical/clock-tick-tock.wav", 34.0, -15), (S + "mechanical/clock-tick-tock.wav", 37.55, -14),
 (S + "impact/cinematic-heavy.wav", 40.09, -11), (S + "whoosh/soft-medium.wav", 41.8, -16), (S + "transition/swell-cymbal-short.wav", 44.3, -18),
 (S + "whoosh/soft-short.wav", 47.0, -14), (S + "whoosh/soft-short.wav", 47.4, -15), (S + "whoosh/soft-short.wav", 47.8, -14), (S + "whoosh/soft-short.wav", 48.2, -15), (S + "impact/punchy-short.wav", 48.65, -14),
 (S + "mechanical/clock-tick-tock.wav", 62.0, -15), (S + "mechanical/clock-tick-tock.wav", 64.6, -13),
 (S + "impact/subdrop-short.wav", 67.69, -9), (S + "impact/cinematic-heavy.wav", 69.71, -8), (S + "break/glass-breaking-05.wav", 69.72, -9),
 (S + "transition/swell-bell.wav", 81.2, -18), (S + "whoosh/cinematic.wav", 89.5, -16), (S + "impact/soft-thump.wav", 90.99, -12),
]
inp = ["-i", R + "public/v08/vo.wav"]; fl = []; n = 1; mus = []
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
cmd = ["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", R + "out/v08/mix.wav"]
r = subprocess.run(cmd, capture_output=True, text=True); print(r.stderr[-600:] or "mix ok")
