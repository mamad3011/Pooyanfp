#!/usr/bin/env python3
"""Timed sentences (json [{s,e,t}]) + translated lines (one per sentence) -> SRT.
usage: sents2srt.py sents.json lines.txt out.srt [--cjk]
Long lines are split into several cues, time shared by character count."""
import json, re, sys
sents = json.load(open(sys.argv[1]))
lines = [l.strip() for l in open(sys.argv[2], encoding='utf-8') if l.strip()]
cjk = '--cjk' in sys.argv
assert len(lines) == len(sents), f'{len(lines)} lines vs {len(sents)} sentences'
MAX = 30 if cjk else 80
def chunks(t):
    if len(t) <= MAX: return [t]
    n = -(-len(t) // MAX)
    if cjk:
        size = -(-len(t) // n); out = []
        while t:
            cut = size
            m = [i for i, c in enumerate(t[:size + 6]) if c in '，、。,；：' and i > size * 0.5]
            if m and len(t) > size: cut = m[0] + 1
            out.append(t[:cut]); t = t[cut:]
        return out
    words = t.split(' '); target = len(t) / n; out = []; cur = ''
    for w in words:
        if cur and len(cur) + 1 + len(w) > target * 1.15 and len(out) < n - 1:
            out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    out.append(cur); return out
def wrap(t):
    lim = 16 if cjk else 42
    if len(t) <= lim: return t
    if cjk: return t
    ws = t.split(' '); best = None
    for i in range(1, len(ws)):
        a, b = ' '.join(ws[:i]), ' '.join(ws[i:]); d = abs(len(a) - len(b))
        if best is None or d < best[0]: best = (d, a + '\n' + b)
    return best[1] if best else t
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
cues = []
for i, (se, t) in enumerate(zip(sents, lines)):
    s, e = se['s'], se['e']
    nxt = sents[i + 1]['s'] if i + 1 < len(sents) else e + 1.5
    e = max(e, min(nxt - 0.04, e + 0.6))
    parts = chunks(t); tot = sum(len(p) for p in parts); a = s
    for p in parts:
        b = a + (e - s) * len(p) / tot
        cues.append((a, b, wrap(p))); a = b
with open(sys.argv[3], 'w', encoding='utf-8') as f:
    for k, (a, b, t) in enumerate(cues, 1):
        f.write(f'{k}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
print(sys.argv[3], len(cues), 'cues')
