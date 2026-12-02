#!/usr/bin/env python3
"""Omitted (@OmittedHQ) · automatic foley cues from a Remotion film (quality-10 rule: audible foley on every visual event).
Reads the scene code, finds the visual events and turns them into sound effects on the same seconds:
  highlight ink on a page (hl: [{ r: …, at: … }])  → marker stroke
  a <Big>/<Lbl> card that shows a year or number     → typewriter burst
  a <Map …> scene start / a <Doc …> scene start      → soft whoosh / paper slide
Usage: python3 tools/fx-cues.py <Video.tsx> <vo.json> <audio.json> <out audio.auto.json>
Writes a copy of audio.json with the cues appended to "sfx" (manual cues win: auto ones within 0.4 s of a manual one are dropped)."""
import json, re, sys

src, voj, aj, out = sys.argv[1:5]
code = open(src).read()
vo = json.load(open(voj))
segs = {i + 1: s for i, s in enumerate(vo["segs"])}
strip = lambda s: re.sub(r"[^A-Za-z0-9'-]", "", s)
norm = lambda s: re.sub(r"[^a-z0-9'-]", "", s.lower())

def W(n, word, k=0):
    ws = [w for w in vo["words"] if w["line"] == n and strip(w["w"]) == strip(word)] or \
         [w for w in vo["words"] if w["line"] == n and norm(w["w"]) == norm(word)]
    return ws[k]["s"] if len(ws) > k else None
S = lambda n: segs[n]["start"] if n in segs else None
E = lambda n: segs[n]["end"] if n in segs else None

def ev(expr):
    expr = expr.strip()
    expr = re.sub(r'\bw\((\d+),\s*"([^"]+)"(?:,\s*(\d+))?\)', lambda m: repr(W(int(m[1]), m[2], int(m[3] or 0))), expr)
    expr = re.sub(r'\bS\((\d+)\)', lambda m: repr(S(int(m[1]))), expr)
    expr = re.sub(r'\bE\((\d+)\)', lambda m: repr(E(int(m[1]))), expr)
    if "None" in expr or not re.fullmatch(r"[\d\s.+\-*/()]+", expr):
        return None
    try:
        return float(eval(expr))
    except Exception:
        return None

cues = []
# 1 · highlight ink
for m in re.finditer(r"\{\s*r:\s*(?:\[[^\]]*\]|TL\.\w+),\s*at:\s*(.+?)\s*(?:,\s*(?:dur|pop|nopop)\s*:[^}]*)?\}", code):  # V22: named line rects (TL.x)
    t = ev(m[1]);  cues.append(("marker", t)) if t is not None else None
# 2 · cards with a year / number
for m in re.finditer(r"<(Big|Lbl)\b[^>]*?\bat=\{([^}]+)\}[^>]*>(.*?)</\1>", code, re.S):
    if re.search(r"\b1[89]\d\d\b|\d+\s*:\s*\d+|\d{1,3},\d{3}", m[3]):
        t = ev(m[2]);  cues.append(("type", t)) if t is not None else None
# 3 · scene starts: add(a, b, (T) => ( <Map / <Doc
for m in re.finditer(r"add\(([^,]+),[^\n]*\n\s*(?:<>\s*\n\s*)?<(Map|Geo|Doc|Navy)\b", code):
    t = ev(m[1])
    if t is not None:
        cues.append(("whoosh" if m[2] in ("Map", "Geo") else "paper", t))
# 4 · V20+: typed date cards, typed quotes, slammed stamps
for m in re.finditer(r"<(DateCard|TypeQuote|Stamp)\b[^>]*?\bat=\{([^}]+)\}", code):
    t = ev(m[2])
    if t is not None:
        cues.append(({"DateCard": "type", "TypeQuote": "typing", "Stamp": "stamp"}[m[1]], t))

# 5 · video-first: a document line pops out over the film (<Pop a={…}>) → paper lift + marker ink
for m in re.finditer(r"<Pop\b[^>]*?\ba=\{([^}]+)\}", code):
    t = ev(m[1])
    if t is not None:
        cues.append(("paper", t)); cues.append(("marker", t + 0.35))

FILES = {
    "marker": ("public/audio/sfx/foley-v09/marker.wav", 0.55, 0.12),
    "type": ("public/audio/sfx/foley-v09/type-burst.wav", 0.5, 0.01),
    "whoosh": ("public/audio/sfx/whoosh/soft-medium.wav", 0.45, 0.32),
    "paper": ("public/audio/sfx/paper/paper-03.wav", 0.5, 0.176),
    "typing": ("public/audio/sfx/data/typing-terminal.wav", 0.4, 0.05),
    "stamp": ("public/audio/sfx/impact/classic-stamp.wav", 0.7, 0.012),
}
A = json.load(open(aj))
def tsec(v):
    v = str(v); m = re.match(r"^(.*?)([+-]\d*\.?\d+)?$", v.strip()); base, off = m[1], float(m[2] or 0)
    if re.fullmatch(r"-?\d*\.?\d+", base): return float(base) + off
    k = base.split(":")
    if k[0] == "S": return S(int(k[1])) + off
    if k[0] == "E": return E(int(k[1])) + off
    if k[0] == "W": return W(int(k[1]), k[2], int(k[3]) if len(k) > 3 else 0) + off
    return None
manual = [tsec(x[1]) for x in A["sfx"]]
total = vo["total"]
added = []
for kind, t in sorted(set(c for c in cues if c[1] is not None), key=lambda c: c[1]):
    if t < 0.2 or t > total - 0.3: continue
    if any(m is not None and abs(m - t) < 0.4 for m in manual + [a[1] for a in added]): continue
    f, vol, peak = FILES[kind]
    added.append((kind, t, [f, f"{t:.3f}", vol, peak]))
A["sfx"] = A["sfx"] + [a[2] for a in added]
A["_auto"] = f"{len(added)} auto foley cues from {src} by tools/fx-cues.py: " + ", ".join(f"{k} {sum(1 for a in added if a[0]==k)}" for k in FILES)
json.dump(A, open(out, "w"), indent=1, ensure_ascii=False)
print(A["_auto"])
