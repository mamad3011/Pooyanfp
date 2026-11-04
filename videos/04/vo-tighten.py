# Shorten long pauses inside each picked TTS take (no dynamics, just cuts) and remap the character timings.
# Writes take 9 (NN-9.mp3/json) per line and forces it via "take": 9 in script.json + lines.json.
import json, re, subprocess, sys, numpy as np
D = "videos/04/vo"; SR = 44100
picks = json.loads(sys.argv[1]); MAXP = float(sys.argv[2]) if len(sys.argv) > 2 else 0.16
saved = 0
for n, k in picks.items():
    n = int(n); src = f"{D}/vo/{n:02d}-{k}"
    log = subprocess.run(["ffmpeg", "-i", src + ".mp3", "-af", "silencedetect=noise=-38dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]; se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    al = json.load(open(src + ".json"))["alignment"]; ch = al["characters"]; st = al["character_start_times_seconds"]; en = al["character_end_times_seconds"]
    spoken = [i for i in range(len(ch)) if re.match(r"[^\s«»\"\[\]a-z]", ch[i]) or (ch[i].isalpha() and not ch[i].islower()) or ch[i] in "؟.،؛:!"]
    t0, t1 = st[spoken[0]] if spoken else 0, en[-1]
    cuts = []
    for a, b in zip(ss, se):
        if a > t0 + 0.05 and b < t1 - 0.05 and b - a > MAXP:
            m = (b - a - MAXP) / 2; cuts.append((a + m, b - m))
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src + ".mp3", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout, np.int16)
    keep = []; last = 0
    for a, b in cuts:
        keep.append(pcm[int(last * SR):int(a * SR)]); last = b
    keep.append(pcm[int(last * SR):])
    out = np.concatenate(keep)
    def remap(t):
        r = 0
        for a, b in cuts:
            if t >= b: r += b - a
            elif t > a: r += t - a
        return round(t - r, 4)
    al2 = dict(al); al2["character_start_times_seconds"] = [remap(x) for x in st]; al2["character_end_times_seconds"] = [remap(x) for x in en]
    dst = f"{D}/vo/{n:02d}-9"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", dst + ".mp3"], input=out.tobytes(), check=True)
    json.dump({"alignment": al2}, open(dst + ".json", "w"), ensure_ascii=False)
    cut = sum(b - a for a, b in cuts); saved += cut
    print(f"{n:02d} take {k}: {len(cuts)} pauses, -{cut:.2f}s")
for f in ("script.json", "lines.json"):
    S = json.load(open(f"{D}/{f}"))
    for s in S: s["take"] = 9
    json.dump(S, open(f"{D}/{f}", "w"), ensure_ascii=False, indent=1)
print(f"saved {saved:.2f}s")
