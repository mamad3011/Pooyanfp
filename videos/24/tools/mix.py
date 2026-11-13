# V24 audio (same grid as V13): Hard Mode (100 bpm) aligned so its drop (9.588 s) lands on the edit's drop (4.8 s) — bar-aligned from frame 0;
# hits on the flash cuts. --nomusic: SFX only, so the owner can add a trending sound in the Instagram app.
import subprocess, sys
R = "/home/user/Pooyanfp/"; M = R + "public/audio/music/"; S = R + "public/audio/sfx/"
DUR = 18.4; NOM = "--nomusic" in sys.argv
SFX = [(S + "whoosh/fast-bright.wav", 1.12, -14), (S + "whoosh/fast-bright.wav", 2.32, -15), (S + "riser/quick-1s.wav", 3.9, -13),
       (S + "impact/subdrop-short.wav", 4.8, -7), (S + "impact/punchy-short.wav", 4.8, -10)] + \
      [(S + "impact/punchy-short.wav", t, -14) for t in (6.0, 7.2, 8.4, 13.2, 14.4)] + \
      [(S + "whoosh/soft-medium.wav", 9.45, -16), (S + "riser/quick-1s.wav", 11.1, -14), (S + "impact/subdrop-short.wav", 12.0, -9),
       (S + "whoosh/deep.wav", 15.45, -13), (S + "impact/soft-thump.wav", 15.6, -12)]
inp, fl, parts = [], [], []
n = 0
if not NOM:
    inp += ["-i", M + "hiphop/hard-mode.mp3"]
    fl.append(f"[0:a]atrim=4.788:{4.788 + DUR},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=-5dB,afade=t=out:st={DUR - 0.8}:d=0.8[mu]")
    parts.append("[mu]"); n = 1
for f, t, g in SFX:
    inp += ["-i", f]
    fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g + (3 if NOM else 0)}dB,adelay={int(t * 1000)}|{int(t * 1000)}[x{n}]"); parts.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(parts)}amix=inputs={len(parts)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR},alimiter=limit=0.8,loudnorm=I={-18 if NOM else -14}:TP=-2.0:LRA=11[out]")
out = R + ("out/v24/mix_nomusic.wav" if NOM else "out/v24/mix.wav")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", out], capture_output=True, text=True)
print(r.stderr[-500:] or "mix ok", out)
