#!/usr/bin/env python3
"""One long voice take (user's own recording or an ElevenLabs web export) + its forced alignment
(tools/eleven-align.mjs words.json) -> directed narration: every sentence cut at its words, optional gentle
tempo (atempo, keeps pitch), and the pauses YOU choose between sentences (act breaks, silence before a twist).
Writes <out.wav> and <vo.json> {total, segs:[{n,start,end}], words:[{w,s,e,line}]} for src/footage/vo.ts.
usage: python3 tools/vo-from-take.py <take.mp3> <words.json> <out.wav> <vo.json> [--tempo 1.08] [--lead 0.15]
        [--tail 1.0] [--gap 0.35] [--gaps "3:0.6,10:1.4"]   (gap AFTER sentence n, 0-based = words.json si)"""
import json, subprocess, sys, os, tempfile
a = sys.argv[1:]
def opt(k, d):
    return a[a.index(k) + 1] if k in a else d
take, wj, out, voj = [x for i, x in enumerate(a) if not x.startswith("--") and not (i and a[i - 1].startswith("--"))][:4]
T = float(opt("--tempo", 1)); LEAD = float(opt("--lead", 0.15)); TAIL = float(opt("--tail", 1.0)); G = float(opt("--gap", 0.35))
GAPS = {int(k): float(v) for k, v in (p.split(":") for p in opt("--gaps", "").split(",") if p)}
W = json.load(open(wj)); n = max(w["si"] for w in W) + 1
sent = [[w for w in W if w["si"] == i] for i in range(n)]
SR = 48000; tmp = tempfile.mkdtemp(); parts = []; segs = []; words = []; t = LEAD
def silence(d, i):
    f = f"{tmp}/sil{i}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{d:.3f}", f], check=True); return f
parts.append(silence(LEAD, "lead"))
for i, ws in enumerate(sent):
    s0 = max(0, ws[0]["s"] - 0.06)
    nxt = sent[i + 1][0]["s"] if i + 1 < n else ws[-1]["e"] + 0.5
    s1 = min(ws[-1]["e"] + 0.18, (ws[-1]["e"] + nxt) / 2 + 0.05)
    f = f"{tmp}/s{i}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s0:.3f}", "-to", f"{s1:.3f}", "-i", take, "-ac", "1", "-ar", str(SR),
                    "-af", f"atempo={T},afade=t=in:d=0.012,areverse,afade=t=in:d=0.06,areverse", f], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    for w in ws: words.append({"w": w["w"], "s": round(t + (w["s"] - s0) / T, 3), "e": round(t + (w["e"] - s0) / T, 3), "line": i + 1})
    segs.append({"n": i + 1, "start": round(t + (ws[0]["s"] - s0) / T, 3), "end": round(t + (ws[-1]["e"] - s0) / T, 3)})
    parts.append(f); t += dur
    g = TAIL if i == n - 1 else GAPS.get(i, G)
    parts.append(silence(g, i)); t += g
lst = f"{tmp}/list.txt"; open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "pcm_s16le", out], check=True)
json.dump({"total": round(t, 3), "segs": segs, "words": words}, open(voj, "w"), ensure_ascii=False)
for s in segs: print(s["n"], f'{s["start"]:6.2f} → {s["end"]:6.2f}')
print("total", round(t, 2), "s ->", out)
