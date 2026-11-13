# Short 2 subtitles (16 languages) from the film's per-line translations (videos/09/subs/src/<lang>.txt, line n = narration line n)
import json, re, os, zipfile
R = '/home/user/Pooyanfp'
vo = json.load(open(f'{R}/src/v09/vo.json'))
EN = {n: ' '.join(w['w'] for w in vo['words'] if w['line'] == n).replace('nineteen thirty', '1930') for n in (25, 26, 27, 29)}
# (start, end, line, sentence slice) on the film clock, in Short order
SEGS = [(291.33, 293.45, 27, (1, 2)), (276.31, 279.95, 25, None), (281.87, 288.0, 26, None), (289.91, 290.8, 27, (0, 1)), (293.89, 302.1, 27, (2, None)), (320.09, 325.55, 29, None)]
def sents(t):
    return [x for x in re.split(r'(?<=[.!?。！？।])\s*(?![”"»“])', t.strip()) if x]
def text(lang, n, sl):
    t = EN[n] if lang == 'en' else open(f'{R}/videos/09/subs/src/{lang}.txt').read().split('\n')[n - 1]
    if sl is None: return t.strip()
    ss = sents(t)
    return ' '.join(ss[sl[0]:sl[1]]).strip()
CJK = ('ja', 'zh-CN')
def wrap(t, lang):
    if lang in CJK:
        h = (len(t) + 1) // 2
        return t if len(t) <= 18 else t[:h] + '\n' + t[h:]
    if len(t) <= 42: return t
    w = t.split(); best = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - len(t) / 2))
    return ' '.join(w[:best]) + '\n' + ' '.join(w[best:])
def split2(t, lang):
    if lang in CJK:
        h = len(t) // 2; return [t[:h], t[h:]]
    w = t.split(); h = len(w) // 2; return [' '.join(w[:h]), ' '.join(w[h:])]
ts = lambda s: f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}'
langs = ['en'] + sorted(f[:-4] for f in os.listdir(f'{R}/videos/09/subs/src'))
out = f'{R}/videos/v09-shorts/subs-b'; os.makedirs(out, exist_ok=True)
for lang in langs:
    cues, acc = [], 0.0
    for a, b, n, sl in SEGS:
        d = b - a; t = text(lang, n, sl)
        parts = split2(t, lang) if d > 6.5 else [t]
        for k, p in enumerate(parts):
            cues.append((acc + d * k / len(parts), acc + d * (k + 1) / len(parts) - 0.02, wrap(p, lang)))
        acc += d
    srt = '\n'.join(f'{i + 1}\n{ts(s)} --> {ts(e)}\n{t}\n' for i, (s, e, t) in enumerate(cues))
    open(f'{out}/short2.{lang}.srt', 'w').write(srt)
with zipfile.ZipFile(f'{R}/videos/v09-shorts/short2-subtitles-16.zip', 'w') as z:
    for lang in langs: z.write(f'{out}/short2.{lang}.srt', f'short2.{lang}.srt')
print(len(langs), langs)
