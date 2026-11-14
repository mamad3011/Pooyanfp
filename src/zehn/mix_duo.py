"""ذهن‌آباد · «دونفره» sound: CC0 music bed (HoliznaCC0 "Love") under everything, dipped while they fly; wind over the chasm;
foley on every visible event (steps, cloth, grip, countdown ticks, take-off whoosh, falling pebbles, landing, the hop).
Each effect is aligned by its loudest moment (peak) to the frame of the event.
  pip install numpy soundfile   (once)
  python3 src/zehn/mix_duo.py out/duo-silent.mp4 out/duo.mp4 [out/duo-nomusic.mp4]
"""
import subprocess, sys
import numpy as np, soundfile as sf

silent, out = sys.argv[1], sys.argv[2]
out_no = sys.argv[3] if len(sys.argv) > 3 else None
FPS, DUR = 30, 390 / 30
A = lambda p: f"public/audio/sfx/{p}.wav"

def peak(path):
    x, sr = sf.read(path, always_2d=True)
    return float(np.argmax(np.abs(x).max(axis=1))) / sr

S = []  # (file, frame, gain, align: 'peak' | 'start')
def add(f, fr, g, align="peak"): S.append((A(f), fr, g, align))
# girl steps back from the edge (light), the boy walks in
for fr in (52, 64, 76, 88): add("footsteps/concrete-002", fr, 0.28)
for i, fr in enumerate((38, 66, 94, 114)): add(f"footsteps/concrete-00{[0, 4][i % 2]}", fr, 0.45)
add("ui/tick-002", 20, 0.22)                      # the «؟»
add("foley/cloth-2", 122, 0.32)                   # he offers his hand
add("foley/cloth-4", 148, 0.3)                    # she takes it
add("magic/sparkle", 152, 0.16)
add("body/heartbeat", 156, 0.32, "start")         # countdown tension
for fr in (158, 172, 186): add("ui/tick-001", fr, 0.42)
add("riser/quick-1s", 218, 0.32)                  # rises into the take-off
for i, fr in enumerate((196, 201, 206, 210, 214)): add(f"footsteps/concrete-00{[0, 2, 4][i % 3]}", fr, 0.5)
add("whoosh/fast-bright", 221, 0.55)
add("foley/stones-02", 226, 0.32)                 # pebbles into the chasm
add("impact/soft-thump", 254, 0.62)
add("footsteps/concrete-004", 256, 0.5)
add("foley/cloth-4", 258, 0.25)
add("pop/pop-1", 283, 0.22)                       # her little hop
add("footsteps/concrete-002", 300, 0.35)
add("whoosh/soft-medium", 305, 0.22)
add("magic/sparkle-rise", 330, 0.2)

def build(with_music, o, lufs):
    inputs = ["-i", silent, "-i", A("ambience/wind")]
    parts = [f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{DUR},asetpts=PTS-STARTPTS,afade=t=in:d=1,afade=t=out:st={DUR-1.5}:d=1.5,volume=0.16[w]"]
    labels = ["[w]"]
    idx = 2
    if with_music:
        inputs += ["-i", "public/audio/music/calm/love.mp3"]
        # dip while they are in the air (7.1–8.6 s), back warm on the landing
        vol = "0.40-0.29*clip((t-6.95)/0.35\\,0\\,1)*clip((8.75-t)/0.5\\,0\\,1)"
        parts.append(f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{DUR},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st={DUR-1.8}:d=1.8,volume=eval=frame:volume='{vol}'[m]")
        labels.append("[m]")
        idx = 3
    for i, (f, fr, g, align) in enumerate(S):
        inputs += ["-i", f]
        off = peak(f) if align == "peak" else 0
        ms = max(0, round((fr / FPS - off) * 1000))
        parts.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g},adelay={ms}|{ms}[s{i}]")
        labels.append(f"[s{i}]")
        idx += 1
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{DUR},loudnorm=I={lufs}:TP=-1.5:LRA=11,alimiter=limit=0.8:level=disabled,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[a]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", o], check=True)
    print("wrote", o)

build(True, out, -14)
if out_no: build(False, out_no, -19)
