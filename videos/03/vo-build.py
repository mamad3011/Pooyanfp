#!/usr/bin/env python3
# V03 · narration version (Adam, ElevenLabs eleven_v4, fa). The original cut sits on the bars of the music and has no
# room for speech, so every scene group is stretched by half bars until its line fits (visuals slow down a little,
# the music gets extra bars of its own section, so cuts stay on the beat).
# Writes: src/v03/vo-times.json (frame -> original scene time, for the V03VO-Silent composition)
#         videos/03/vo-timeline.json (groups, line placements, total length — read by vo-mix.py)
# Usage: python3 videos/03/vo-build.py
import json, math, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS = 30
BAR = 60 / 115 * 4
LEAD, TAIL, GAP = 0.2, 0.25, 0.25
UNIT = BAR / 2  # stretch in half bars

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())

VO = lambda n: os.path.join(ROOT, "public", "v03", "vo", f"{n:02d}.mp3")
# (start, end, lines, lead) — original scene windows (seconds on the bars), see S in src/v03/Video.tsx
groups = [
    (0.0, 8.321, [1, 2], 0.3),        # hook + factory
    (8.321, 12.502, [3], LEAD),       # 2017
    (12.502, 20.853, [4], LEAD),      # "no." + fundraiser
    (20.853, 29.204, [5], LEAD),      # ring + goal
    (29.204, 35.459, [6], LEAD),      # spec
    (35.459, 39.64, [7], LEAD),       # first try
    (39.64, 43.81, [8], LEAD),        # bad luck
    (43.81, 47.981, [9], LEAD),       # the lap
    (47.981, 50.076, [10], 0.15),     # next lap
    (50.076, 54.247, [11], 1.25),     # burst: silence, bang at 50.7, then the line
    (54.247, 58.417, [12], LEAD),     # after
    (58.417, 66.768, [13], LEAD),     # legend
    (66.768, 70.939, [14], LEAD),     # cta
    (70.939, 73.0, [], 0),            # loop back to 1.3
]
out, t = [], 0.0
lines = []
for a, b, ls, lead in groups:
    L = b - a
    need = lead + sum(dur(VO(n)) for n in ls) + GAP * max(0, len(ls) - 1) + (TAIL if ls else 0)
    k = max(0, math.ceil((need - L) / UNIT - 1e-6))
    L2 = L + k * UNIT
    s = t + lead
    for n in ls:
        lines.append({"n": n, "at": round(s, 3), "dur": round(dur(VO(n)), 3)})
        s += dur(VO(n)) + GAP
    out.append({"a": a, "b": b, "a2": round(t, 4), "b2": round(t + L2, 4), "extra_units": k})
    t += L2
total = t
frames = round(total * FPS)

def to_orig(t2):
    for g in out:
        if t2 < g["b2"] or g is out[-1]:
            k = (t2 - g["a2"]) / (g["b2"] - g["a2"])
            return g["a"] + min(1.0, max(0.0, k)) * (g["b"] - g["a"])

times = [round(to_orig(f / FPS), 4) for f in range(frames)]
with open(os.path.join(ROOT, "src", "v03", "vo-times.json"), "w") as f:
    json.dump(times, f, separators=(",", ":"))
with open(os.path.join(ROOT, "videos", "03", "vo-timeline.json"), "w") as f:
    json.dump({"bar": BAR, "unit": UNIT, "total": round(total, 4), "frames": frames, "groups": out, "lines": lines}, f, indent=1)
print(f"total {total:.2f}s · {frames} frames")
for g in out:
    print(f"{g['a']:7.3f}-{g['b']:7.3f} → {g['a2']:7.3f}-{g['b2']:7.3f}  +{g['extra_units']} half-bars")
