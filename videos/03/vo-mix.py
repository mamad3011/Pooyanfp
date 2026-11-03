#!/usr/bin/env python3
# V03 · narration version: audio for the stretched cut (videos/03/vo-build.py → vo-timeline.json).
# Music: the original 73 s of Drama, rebuilt group by group; a stretched group gets extra half bars from its own
# start, so every cut still lands on the beat. Effects and engine recordings: the lists in mix.py, moved to the new
# times. Voice: Adam (public/v03/vo/NN.mp3) on top; music and effects duck under it.
# Usage: python3 videos/03/vo-mix.py out/v03vo-silent.mp4 out/v03vo-final.mp4
import importlib.util, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mix03", os.path.join(HERE, "mix.py"))
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
TL = json.load(open(os.path.join(HERE, "vo-timeline.json")))
G, UNIT, TOTAL = TL["groups"], TL["unit"], TL["total"]

def new(t):
    for g in G:
        if t < g["b"] - 1e-6 or g is G[-1]:
            return g["a2"] + (t - g["a"]) * (g["b2"] - g["a2"]) / (g["b"] - g["a"])

def main(vin, vout):
    inputs = ["-i", vin, "-i", M.MUSIC]
    parts, n = [], 2
    # music slices
    sl = []
    for g in G:
        sl.append((g["a"], g["b"]))
        whole = max(1, int((g["b"] - g["a"]) / UNIT + 1e-3))  # half bars in this group
        for i in range(g["extra_units"]):
            s = g["a"] + (i % whole) * UNIT
            sl.append((s, s + UNIT))
    parts.append(f"[1:a]asplit={len(sl)}" + "".join(f"[m{i}]" for i in range(len(sl))))
    for i, (s, e) in enumerate(sl):
        d = e - s
        parts.append(f"[m{i}]atrim={s:.4f}:{e:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d-0.012:.4f}:d=0.012[ms{i}]")
    cut, burst = new(M.CUT), new(M.BURST)
    parts.append("".join(f"[ms{i}]" for i in range(len(sl))) + f"concat=n={len(sl)}:v=0:a=1,"
                 f"aformat=sample_rates=48000:channel_layouts=stereo,"
                 f"volume='if(between(t,{cut},{burst+0.9}),0,if(between(t,{burst+0.9},{burst+2.4}),(t-{burst+0.9})/1.5,1))':eval=frame,"
                 f"afade=t=out:st={TOTAL-2.2}:d=2.2,volume=0.8[mus]")
    fxl = []
    for i, (t, f, peak, g) in enumerate(M.fx):
        inputs += ["-i", M.A(f)]
        ms = int(max(0.0, new(t) - peak) * 1000)
        parts.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g},adelay={ms}|{ms}[f{i}]")
        fxl.append(f"[f{i}]"); n += 1
    for j, (t, f, s0, ln, g, fo) in enumerate(M.eng):
        inputs += ["-i", M.A(f)]
        ms = int(new(t) * 1000)
        parts.append(f"[{n}:a]atrim={s0}:{s0+ln},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.03,afade=t=out:st={ln-fo}:d={fo},volume={g},adelay={ms}|{ms}[e{j}]")
        fxl.append(f"[e{j}]"); n += 1
    ms = int((burst + 0.15) * 1000)
    parts.append(f"sine=f=3700:d=3.2:sample_rate=48000,aformat=channel_layouts=stereo,volume=0.05,afade=t=in:d=0.2,afade=t=out:st=1.2:d=2.0,adelay={ms}|{ms}[ring]")
    fxl.append("[ring]")
    parts.append(f"{''.join(fxl)}amix=inputs={len(fxl)}:normalize=0:duration=longest[sfx]")
    # voice
    vol = []
    for i, L in enumerate(TL["lines"]):
        inputs += ["-i", os.path.join(os.path.dirname(os.path.dirname(HERE)), "public", "v03", "vo", f"{L['n']:02d}.mp3")]
        ms = int(L["at"] * 1000)
        parts.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
        vol.append(f"[v{i}]"); n += 1
    parts.append(f"{''.join(vol)}amix=inputs={len(vol)}:normalize=0:duration=longest,"
                 f"highpass=f=80,acompressor=threshold=0.12:ratio=3:attack=5:release=120,volume=1.6,apad=whole_dur={TOTAL},asplit=3[vo][sc1][sc2]")
    parts.append("[mus][sc1]sidechaincompress=threshold=0.02:ratio=8:attack=25:release=450:makeup=1[musd]")
    parts.append("[sfx][sc2]sidechaincompress=threshold=0.03:ratio=3:attack=15:release=300:makeup=1[sfxd]")
    parts.append(f"[musd][sfxd][vo]amix=inputs=3:normalize=0:duration=longest,atrim=0:{TOTAL},"
                 f"volume='if(between(t,{cut+0.01},{burst-0.02}),0,1)':eval=frame,alimiter=limit=0.84,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[out]",
           "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", vout]
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
