# V08 audio: voice on top (-16 LUFS), music beds far below and ducked under the voice, sound design on picture events.
import subprocess
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
DUR = 69.0
# music: (file, timeline start, file offset, timeline end, gain dB, fade in, fade out)
MUSIC = [
 (M + "intro/beginning-6.mp3",               0.0, 0.0, 23.3, -19, 0.3, 0.8),   # hook → loop 1: elegant, mysterious piano
 (M + "intro/beginning-7.mp3",              22.6, 20.0, 37.9, -21, 0.4, 0.8),  # the Maserati: the build
 (M + "ambient/cave-4.mp3",                 37.3, 0.0, 45.8, -17, 0.5, 0.5),   # where did they go?
 (M + "sad/seasons-change.mp3",             45.4, 5.3, 69.0, -20, 0.8, 2.0),   # Bugatti / Mercedes / the line / goodbye
]
SFX = [
 (S + "impact/soft-thump.wav", 0.0, -14), (S + "whoosh/soft-long.wav", 3.9, -18), (S + "impact/soft-thump.wav", 5.1, -15),
 (S + "transition/swell-bell.wav", 21.0, -18), (S + "whoosh/cinematic.wav", 25.6, -15), (S + "impact/cinematic-heavy.wav", 26.25, -12),
 (S + "impact/punchy-short.wav", 30.37, -13), (S + "whoosh/soft-medium.wav", 40.45, -15), (S + "impact/subdrop-short.wav", 43.16, -12),
 (S + "whoosh/soft-medium.wav", 48.85, -15), (S + "impact/soft-thump.wav", 51.24, -13), (S + "transition/swell-bell.wav", 56.4, -17),
 (S + "whoosh/cinematic.wav", 62.9, -17), (S + "impact/soft-thump.wav", 63.52, -13),
]
inp = ["-i", R + "public/v10/vo.wav"]; fl = []; n = 1; mus = []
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
cmd = ["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", R + "out/v10/mix.wav"]
r = subprocess.run(cmd, capture_output=True, text=True); print(r.stderr[-600:] or "mix ok")
