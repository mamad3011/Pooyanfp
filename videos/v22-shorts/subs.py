# Roswell Shorts subtitles (16 languages) from subs-src.json; cue timing = segment lengths in src/v22/Shorts.tsx, in Short order.
# usage: python3 videos/v22-shorts/subs.py a b c
import json, re, os, sys, zipfile
R = '/home/user/Pooyanfp'
SRC = json.load(open(f'{R}/videos/v22-shorts/subs-src.json'))
tsx = open(f'{R}/src/v22/Shorts.tsx').read()
ORDER = ['en', 'es', 'pt-BR', 'hi', 'de', 'fr', 'id', 'ar', 'ru', 'ja', 'ko', 'tr', 'it', 'pl', 'zh-CN', 'fa-IR']
CJK = ('ja', 'zh-CN')
def sents(t):
    t = t.replace('p.m.', 'p§m§').replace('p. m.', 'p§ m§')
    ss = re.findall(r'.*?(?:[。！？]+[」”]?|[.!?।]+["»“”」]*(?:\s+|$))|.+$', t)
    return [x.replace('§', '.').strip() for x in ss if x.strip()]
def L(t, lang): return len(t) * (2.3 if lang in CJK else 1)
MAX = 84
def wrap(t, lang):
    if lang in CJK:
        if len(t) <= 18: return t
        ok = [i for i in range(1, len(t)) if not (t[i - 1].isdigit() and t[i].isdigit()) and not (t[i - 1].isascii() and t[i].isascii() and t[i].isalnum())]
        h = min(ok, key=lambda i: abs(i - len(t) / 2))
        return t[:h] + '\n' + t[h:]
    if len(t) <= 42: return t
    w = t.split(); best = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - len(t) / 2))
    return ' '.join(w[:best]) + '\n' + ' '.join(w[best:])
def halve(t, lang):  # split one long sentence at the comma/colon nearest the middle, else at a word
    m = len(t) / 2
    cuts = [i + 1 for i, ch in enumerate(t) if ch in ',:،，：、' and 0.25 < (i + 1) / len(t) < 0.75]
    if cuts:
        c = min(cuts, key=lambda i: abs(i - m)); return [t[:c].strip(), t[c:].strip()]
    if lang in CJK:
        h = len(t) // 2; return [t[:h], t[h:]]
    w = t.split(); h = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - m)); return [' '.join(w[:h]), ' '.join(w[h:])]
def cues_of(t, lang):
    out = []
    for s_ in sents(t):
        stack = [s_]
        while stack:
            x = stack.pop(0)
            if L(x, lang) > MAX: stack = halve(x, lang) + stack
            else: out.append(x)
    merged = []  # glue short neighbours back together while they fit
    for x in out:
        if merged and L(merged[-1] + ' ' + x, lang) <= MAX: merged[-1] = merged[-1] + ('' if lang in CJK else ' ') + x
        else: merged.append(x)
    return merged
ts = lambda s: f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}'
for k in sys.argv[1:]:
    block = tsx.split(f'\n  {k}: {{', 1)[1]
    segs = [(float(a), float(b)) for a, b in re.findall(r'\[([\d.]+), ([\d.]+)\]', block.split('segs:', 1)[1].split('\n', 1)[0])]
    out = f'{R}/videos/v22-shorts/subs-{k}'; os.makedirs(out, exist_ok=True)
    n = 'abcdef'.index(k) + 1
    for lang in ORDER:
        cues, acc = [], 0.0
        for i, (a, b) in enumerate(segs):
            d = b - a; t = SRC[f'{k}{i + 1}'][lang]
            parts = cues_of(t, lang); tot = sum(len(p) for p in parts); c0 = 0
            for p in parts:
                c1 = c0 + len(p)
                cues.append((acc + d * c0 / tot, acc + d * c1 / tot - 0.02, wrap(p, lang))); c0 = c1
            acc += d
        open(f'{out}/short{n}.{lang}.srt', 'w').write('\n'.join(f'{i + 1}\n{ts(s)} --> {ts(e)}\n{t}\n' for i, (s, e, t) in enumerate(cues)))
    with zipfile.ZipFile(f'{R}/videos/v22-shorts/short{n}-subtitles-16.zip', 'w') as z:
        for lang in ORDER: z.write(f'{out}/short{n}.{lang}.srt', f'short{n}.{lang}.srt')
    print(k, len(ORDER), 'langs', f'{acc:.2f}s')
