# Directed voice with tightened pauses: inside each line, gaps between words longer than MAXGAP are cut to INNER;
# between lines, gaps come from the plan. Per-line tempo. Writes voice wav + vo.json (words/segs/total).
import json, subprocess, sys, tempfile
take, wj, out, voj, plan = sys.argv[1:6]
P = json.load(open(plan)); DT = P.get("default_tempo", 1.12); MAXGAP = P.get("maxgap", 0.3); INNER = P.get("inner", 0.16)
W = json.load(open(wj)); n = max(w["si"] for w in W) + 1
sent = [[w for w in W if w["si"] == i] for i in range(n)]
SR = 48000; tmp = tempfile.mkdtemp(); parts = []; segs = []; words = []; t = P.get("lead", 0.05)
def sil(d, tag):
    f = f"{tmp}/z{tag}.wav"; subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i",f"anullsrc=r={SR}:cl=mono","-t",f"{max(d,0.01):.3f}",f],check=True); return f
def clip(a, b, T, tag):
    f = f"{tmp}/c{tag}.wav"
    af = (f"atempo={T}," if abs(T-1) > 1e-3 else "") + "afade=t=in:d=0.01,areverse,afade=t=in:d=0.04,areverse"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{a:.3f}","-to",f"{b:.3f}","-i",take,"-ac","1","-ar",str(SR),"-af",af,f],check=True)
    return f, float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
parts.append(sil(t, "lead"))
for i, ws in enumerate(sent):
    ln = str(i + 1); T = P.get("tempo", {}).get(ln, DT)
    chunks = [[ws[0]]]
    for w in ws[1:]:
        (chunks[-1].append(w) if w["s"] - chunks[-1][-1]["e"] <= MAXGAP else chunks.append([w]))
    seg_start = None
    for k, ch in enumerate(chunks):
        a = max(0, ch[0]["s"] - 0.05); b = ch[-1]["e"] + 0.07
        f, dur = clip(a, b, T, f"{i}_{k}")
        for w in ch: words.append({"w": w["w"], "s": round(t + (w["s"] - a) / T, 3), "e": round(t + (w["e"] - a) / T, 3), "line": i + 1})
        if seg_start is None: seg_start = t + (ch[0]["s"] - a) / T
        seg_end = t + (ch[-1]["e"] - a) / T
        parts.append(f); t += dur
        if k < len(chunks) - 1: parts.append(sil(INNER, f"i{i}_{k}")); t += INNER
    segs.append({"n": i + 1, "start": round(seg_start, 3), "end": round(seg_end, 3)})
    g = P.get("tail", 1.0) if i == n - 1 else P.get("gap", {}).get(ln, P.get("default_gap", 0.12))
    parts.append(sil(g, f"g{i}")); t += g
lst = f"{tmp}/l.txt"; open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",lst,"-c:a","pcm_s16le",out],check=True)
json.dump({"total": round(t, 3), "segs": segs, "words": words}, open(voj, "w"), ensure_ascii=False)
print("total", round(t, 2))
