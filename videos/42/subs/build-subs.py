#!/usr/bin/env python3
"""V42 subtitles in 16 languages from per-line translations.
src/<lang>.txt: one line per narration line (48), sentence-for-sentence with the English.
Each translated sentence takes the time of its English sentence (from the word timings in
src/v42/vo.json); if the sentence counts differ, the line's time is shared by character count.
Long sentences are split into cues of ≤ MAXC characters (CJK: fewer), time shared by length.
Usage: python3 videos/42/subs/build-subs.py            → videos/42/subs/V42-Palomares.<lang>.srt
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", "..", ".."))
vo = json.load(open(os.path.join(REPO, "src/v42/vo.json")))

# English sentences with times, per line
lines = {}
for w in vo["words"]:
    t = re.sub(r"\[[^\]]*\]", "", w["w"]).strip()
    if t:
        lines.setdefault(w["line"], []).append({"w": t, "s": w["s"], "e": w["e"]})
END_EN = re.compile(r'[.!?…]["”]?$')
en_sent = {}
for n, ws in lines.items():
    out, cur = [], []
    for w in ws:
        cur.append(w)
        if END_EN.search(w["w"]) and w["w"] not in ("U.S.", "D.C.", "W.", "J."):
            out.append(cur); cur = []
    if cur: out.append(cur)
    en_sent[n] = [{"s": c[0]["s"], "e": c[-1]["e"], "text": " ".join(x["w"] for x in c)} for c in out]

CJK = {"ja", "zh-CN", "ko"}
SPLIT = re.compile(r'(?<=[.!?…。！？؟])["”»」]?\s+|(?<=[。！？])')

def sentences(text, lang):
    text = text.strip()
    if lang in ("ja", "zh-CN"):
        parts = re.findall(r'[^。！？]+[。！？]?[」』”"]?', text)
    else:
        if lang == "fr": text = re.sub(r'([.!?…])\s+»', r'\1»', text)
        parts = re.split(r'(?<![\s.][A-Z]\.)(?<=[.!?…؟।])\s+|(?<=[.!?…؟।]["”»“」])\s+', text)
        # keep closing quotes with their sentence
        parts = [p for p in parts if p.strip()]
    res = []
    for p in ((re.sub(r'([.!?…])»', '\\1\u00a0»', x.strip()) if lang == "fr" else x.strip()) for x in parts if x.strip()):
        if lang == "de" and res and re.search(r'(^|\s)\d{1,2}\.$', res[-1]): res[-1] += " " + p
        elif res and re.fullmatch(r'[»"”“」』\s.]+', p): res[-1] += "\u00a0" + p if p.startswith("»") else p
        else: res.append(p)
    return res

def chunks(sent, lang):
    maxc = 18 if lang in ("ja", "zh-CN") else 24 if lang == "ko" else 44
    if len(sent) <= maxc: return [sent]
    if lang in ("ja", "zh-CN"):
        # break after commas, else hard cut
        pieces = re.findall(r'[^、，,：；]+[、，,：；]?', sent)
        out, cur = [], ""
        for p in pieces:
            if cur and len(cur) + len(p) > maxc: out.append(cur); cur = p
            else: cur += p
        if cur: out.append(cur)
        res = []
        for o in out:
            while len(o) > maxc + 10: res.append(o[:maxc]); o = o[maxc:]
            res.append(o)
        return res
    words = sent.split()
    out, cur = [], []
    for w in words:
        if cur and len(" ".join(cur + [w])) > maxc:
            out.append(" ".join(cur)); cur = [w]
        else:
            cur.append(w)
        if len(cur) >= 3 and re.search(r'[,;:،،]$', w) and len(" ".join(cur)) > maxc * 0.55:
            out.append(" ".join(cur)); cur = []
    if cur: out.append(" ".join(cur))
    # no orphan single short word at the end
    if len(out) > 1 and len(out[-1]) < 8:
        out[-2] += " " + out[-1]; out.pop()
    return out

def ts(t):
    ms = max(0, round(t * 1000))
    return f"{ms//3600000:02d}:{ms%3600000//60000:02d}:{ms%60000//1000:02d},{ms%1000:03d}"

def build(lang, src_lines):
    cues = []
    for i, n in enumerate(sorted(en_sent)):
        ens = en_sent[n]
        tr = sentences(src_lines[i], lang)
        if len(tr) == len(ens):
            spans = [(e["s"], e["e"], t) for e, t in zip(ens, tr)]
        else:
            s0, e0 = ens[0]["s"], ens[-1]["e"]
            tot = sum(len(t) for t in tr) or 1
            spans, t0 = [], s0
            for t in tr:
                d = (e0 - s0) * len(t) / tot
                spans.append((t0, t0 + d, t)); t0 += d
        for s, e, t in spans:
            cs = chunks(t, lang)
            tot = sum(len(c) for c in cs) or 1
            t0 = s
            for c in cs:
                d = (e - s) * len(c) / tot
                cues.append({"s": t0, "e": t0 + d, "text": c}); t0 += d
    for i, c in enumerate(cues):
        c["e"] = max(c["e"], c["s"] + 0.8)
        if i + 1 < len(cues): c["e"] = min(c["e"], cues[i + 1]["s"] - 0.04)
    rtl = lang in ("ar", "fa-IR")
    body = "\n".join(f"{i+1}\n{ts(c['s'])} --> {ts(c['e'])}\n{chr(0x202B)+c['text']+chr(0x202C) if rtl else c['text']}\n" for i, c in enumerate(cues))
    path = os.path.join(ROOT, f"V42-Palomares.{lang}.srt")
    open(path, "w", encoding="utf-8").write(body)
    return len(cues)

langs = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, "src")) if f.endswith(".txt"))
for lang in langs:
    src = [l for l in open(os.path.join(ROOT, "src", f"{lang}.txt"), encoding="utf-8").read().split("\n") if l.strip()]
    if len(src) != len(en_sent):
        sys.exit(f"{lang}: {len(src)} lines, need {len(en_sent)}")
    mism = [n for i, n in enumerate(sorted(en_sent)) if len(sentences(src[i], lang)) != len(en_sent[n])]
    print(f"{lang}: {build(lang, src)} cues" + (f" · sentence-count mismatch on lines {mism}" if mism else ""))
