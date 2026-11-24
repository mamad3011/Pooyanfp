# Iceworm Short 3 subtitles (16 languages) from the film's per-line translations (videos/20/subs/src/<lang>.txt, line n = narration line n)
import json, re, os, zipfile
R = '/home/user/Pooyanfp'
vo = json.load(open(f'{R}/src/v20/vo.json'))
EN = {n: ' '.join(w['w'] for w in vo['words'] if w['line'] == n).replace('Two hundred forty thousand', '240,000').replace('Two hundred thousand', '200,000').replace('a hundred feet', '100 feet').replace('twenty sixteen', '2016').replace('twenty ninety', '2090').replace('twenty twenty-four', '2024') for n in (48, 49, 50)}
# (start, end, line, sentence slice) on the film clock, in Short order
SEGS = [(429.67, 444.23, 48, None), (445.65, 459.15, 49, None), (460.17, 472.01, 50, None)]
def sents(t):
    t = t.strip().replace('U.S.', 'U§S§')  # keep abbreviations whole
    return [x.replace('U§S§', 'U.S.') for x in re.split(r'(?<=[.!?。！？।])\s*(?![”"»“])', t) if x]
def text(lang, n, sl):
    t = EN[n] if lang == 'en' else open(f'{R}/videos/20/subs/src/{lang}.txt').read().split('\n')[n - 1]
    t = t.replace('...', '…').replace('. . .', '…')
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
    ss = sents(t)
    if len(ss) >= 2:  # split at the sentence boundary nearest the middle
        acc, best, bi = 0, 1e9, 1
        for i in range(1, len(ss)):
            l = len(' '.join(ss[:i]))
            if abs(l - len(t) / 2) < best: best, bi = abs(l - len(t) / 2), i
        return [' '.join(ss[:bi]), ' '.join(ss[bi:])]
    if lang in CJK:
        h = len(t) // 2; return [t[:h], t[h:]]
    w = t.split(); h = len(w) // 2; return [' '.join(w[:h]), ' '.join(w[h:])]
ts = lambda s: f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}'
langs = ['en'] + sorted(f[:-4] for f in os.listdir(f'{R}/videos/20/subs/src'))
out = f'{R}/videos/v20-shorts/subs-c'; os.makedirs(out, exist_ok=True)
for lang in langs:
    cues, acc = [], 0.0
    for a, b, n, sl in SEGS:
        d = b - a; t = text(lang, n, sl)
        parts = split2(t, lang) if d > 6.5 else [t]
        for k, p in enumerate(parts):
            cues.append((acc + d * k / len(parts), acc + d * (k + 1) / len(parts) - 0.02, wrap(p, lang)))
        acc += d
    srt = '\n'.join(f'{i + 1}\n{ts(s)} --> {ts(e)}\n{t}\n' for i, (s, e, t) in enumerate(cues))
    open(f'{out}/short3.{lang}.srt', 'w').write(srt)
with zipfile.ZipFile(f'{R}/videos/v20-shorts/short3-subtitles-16.zip', 'w') as z:
    for lang in langs: z.write(f'{out}/short3.{lang}.srt', f'short3.{lang}.srt')
print(len(langs), langs)
