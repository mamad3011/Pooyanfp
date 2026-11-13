# V26 mix: self-made drift-phonk (public/v26/phonk.wav, aligned from 0) + hits: whoosh into each drop, sub-drop + impact on the drops,
# shutter ticks in the intro build, boom on the end hit. --nomusic: SFX only (owner adds a trending phonk in the Instagram app).
import subprocess, sys
R = "/home/user/Pooyanfp/"; S = R + "public/audio/sfx/"; DUR = 19.4; NOM = "--nomusic" in sys.argv
DROP, DROP2, END = 3.692, 12.923, 18.462
SFX = [("whoosh/deep.wav", DROP - 0.55, -10), ("impact/subdrop-short.wav", DROP, -6), ("impact/cinematic-heavy.wav", DROP, -9),
       ("whoosh/deep.wav", DROP2 - 0.55, -11), ("impact/subdrop-short.wav", DROP2, -7), ("impact/punchy-short.wav", DROP2, -10),
       ("camera/shutter-fast.wav", 1.846, -14), ("camera/shutter-fast.wav", 2.538, -14), ("camera/shutter-fast.wav", 3.0, -14),
       ("impact/classic-boom.wav", END, -8), ("whoosh/soft-long.wav", 11.0, -16)]
inp, fl, parts, n = [], [], [], 0
if not NOM:
    inp += ["-i", R + "public/v26/phonk.wav"]; fl.append(f"[0:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=-2dB,afade=t=out:st={DUR - 0.5}:d=0.5[mu]"); parts.append("[mu]"); n = 1
for f, t, g in SFX:
    inp += ["-i", S + f]; fl.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g + (3 if NOM else 0)}dB,adelay={int(t*1000)}|{int(t*1000)}[x{n}]"); parts.append(f"[x{n}]"); n += 1
fl.append(f"{''.join(parts)}amix=inputs={len(parts)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR},alimiter=limit=0.85,loudnorm=I={-18 if NOM else -12}:TP=-1.5:LRA=8[out]")
out = R + ("out/v26/mix_nomusic.wav" if NOM else "out/v26/mix.wav")
r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + inp + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", out], capture_output=True, text=True)
print(r.stderr[-400:] or "mix ok " + out)
