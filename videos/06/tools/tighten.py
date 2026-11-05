# Shorten long pauses in the owner's narration (cuts only, no effects), then speed it up a little (atempo, pitch kept).
# Remaps every word time. Out: public/v06/vo.wav + src/v06/vo.json {dur, words:[{si,wi,w,s,e}], lines:[{si,s,e}]}
import json, re, subprocess, numpy as np, os
SRC = "uploads/v06/vo-aran.mp3"; SR = 44100
TEMPO = float(os.environ.get("TEMPO", "1.10")); MAXP = 0.20
KEEP = {5.59: 0.40, 103.50: 0.40, 119.49: 0.42, 120.93: 0.30}   # dramatic pauses (start → kept length, pre-tempo)
log = subprocess.run(["ffmpeg", "-i", SRC, "-af", "silencedetect=noise=-38dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]; se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout, np.int16)
end = len(pcm) / SR
LSTART = [min(w["s"] for w in json.load(open("videos/06/vo/words-raw.json")) if w["si"] == si) for si in range(26)]
cuts = []
for a, b in zip(ss, se):
    if a < 0.05 or b > end - 0.05: continue
    between = any(abs(b - st) < 0.6 for st in LSTART)   # pause before a new line breathes a bit more
    keep = next((v for k, v in KEEP.items() if abs(k - a) < 0.08), 0.30 if between else MAXP)
    if b - a > keep:
        m = (b - a - keep) / 2; cuts.append((a + m, b - m))
keep_parts = []; last = 0
for a, b in cuts:
    keep_parts.append(pcm[int(last * SR):int(a * SR)]); last = b
keep_parts.append(pcm[int(last * SR):])
out = np.concatenate(keep_parts)
def remap(t):
    r = 0
    for a, b in cuts:
        if t >= b: r += b - a
        elif t > a: r += t - a
    return (t - r) / TEMPO
os.makedirs("public/v06", exist_ok=True); os.makedirs("src/v06", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={TEMPO}", "-ar", "48000", "public/v06/vo.wav"], input=out.tobytes(), check=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "public/v06/vo.wav"], capture_output=True, text=True).stdout)
W = json.load(open("videos/06/vo/words-raw.json"))
# snap each line start to the end of the silence right before it (Whisper misses some line openings)
for si in sorted({w["si"] for w in W}):
    ws = [w for w in W if w["si"] == si]
    near = [b for b in se if ws[0]["s"] - 0.7 < b <= ws[0]["s"] + 0.5]
    if near and si > 0:
        d = near[-1] - ws[0]["s"]
        if d > 0.08: ws[0]["s"] = round(near[-1], 3)
words = [{**w, "s": round(remap(w["s"]), 3), "e": round(remap(w["e"]), 3)} for w in W]
lines = []
for si in sorted({w["si"] for w in words}):
    ws = [w for w in words if w["si"] == si]; lines.append({"si": si, "s": ws[0]["s"], "e": ws[-1]["e"]})
json.dump({"dur": round(dur, 3), "tempo": TEMPO, "words": words, "lines": lines}, open("src/v06/vo.json", "w"), ensure_ascii=False)
print(f"{len(cuts)} pauses cut (-{sum(b - a for a, b in cuts):.1f}s), tempo {TEMPO} → {dur:.1f}s")
for l in lines: print(f"{l['si']:2d} {l['s']:6.2f}→{l['e']:6.2f}")
