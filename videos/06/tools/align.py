# Map every script word (videos/06/vo/lines.txt) to a time in the owner's narration, using the Whisper words.
# Whisper spells some words differently, so we align on a normalised form and interpolate any word it missed.
import json, re, difflib, sys
lines = [l.strip() for l in open("videos/06/vo/lines.txt", encoding="utf8") if l.strip()]
W = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "out/v06/whisper-words.json"))
def norm(w):
    w = re.sub(r"[‌ً-ْ«»\"'.,،؛:؟!?…()\-]", "", w)
    w = w.replace("ي", "ی").replace("ك", "ک").replace("ـ", "")
    return w
toks = [(si, wi, w) for si, l in enumerate(lines) for wi, w in enumerate(l.split())]
a = [norm(t[2]) for t in toks]; b = [norm(w["w"]) for w in W]
# fuzzy alignment: match runs, then pair leftovers inside equal-sized gaps
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
T = [None] * len(toks)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): T[i1 + k] = (W[j1 + k]["s"], W[j1 + k]["e"])
    elif tag == "replace":
        # spread the script words over the whisper span
        s0, e0 = W[j1]["s"], W[j2 - 1]["e"]; n = i2 - i1
        for k in range(n): T[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
# interpolate words Whisper skipped
for i in range(len(T)):
    if T[i] is None:
        p = i - 1
        while p >= 0 and T[p] is None: p -= 1
        n = i + 1
        while n < len(T) and T[n] is None: n += 1
        s0 = T[p][1] if p >= 0 else 0.0; e0 = T[n][0] if n < len(T) else s0 + 0.5
        gap = [k for k in range(p + 1, n)]
        for j, k in enumerate(gap): T[k] = (s0 + (e0 - s0) * j / len(gap), s0 + (e0 - s0) * (j + 1) / len(gap))
miss = sum(1 for o in sm.get_opcodes() if o[0] in ("delete", "insert"))
out = [{"si": si, "wi": wi, "w": w, "s": round(T[i][0], 3), "e": round(T[i][1], 3)} for i, (si, wi, w) in enumerate(toks)]
json.dump(out, open("videos/06/vo/words-raw.json", "w"), ensure_ascii=False)
for si, l in enumerate(lines):
    ws = [o for o in out if o["si"] == si]
    print(f"{si:2d} {ws[0]['s']:6.2f}→{ws[-1]['e']:6.2f} | {l[:60]}")
