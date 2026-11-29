# Tybee Short 1 subtitles (16 languages) from the long film's translations (videos/41/subs/src/<lang>.txt).
# Segments = src/v41/Shorts.tsx "a": line 1, line 27 minus its first sentence, line 29, line 36 minus "So, one more time:".
import importlib.util, os, re, sys
R = '/home/user/Pooyanfp'
sys.argv = ['x', 'en']
spec = importlib.util.spec_from_file_location('bs', f'{R}/videos/41/subs/build-subs.py'); bs = importlib.util.module_from_spec(spec); spec.loader.exec_module(bs)
SEGS = [(0.3, 15.55, 1, 0), (330.4, 342.95, 27, 1), (350.6, 357.2, 29, 0), (455.0, 460.25, 36, 'colon')]
OUT = f'{R}/videos/v41-shorts/subs-1'; os.makedirs(OUT, exist_ok=True)
langs = sorted(f[:-4] for f in os.listdir(f'{R}/videos/41/subs/src') if f.endswith('.txt'))
for lang in langs:
    src = [l for l in open(f'{R}/videos/41/subs/src/{lang}.txt', encoding='utf-8').read().split('\n') if l.strip()]
    cues, at = [], 0.0
    for a, b, line, drop in SEGS:
        text = src[line - 1]
        if drop == 'colon':
            m = re.search(r'[:：]\s*|。', text); text = text[m.end():] if m else text
        if lang == 'en':
            for x, y in (('Seventy-six hundred', '7,600'), ('nineteen fifty-eight', '1958'), ('five to fifteen', '5 to 15'), ('four hundred', '400')): text = text.replace(x, y)
        tr = bs.sentences(text, lang)
        if isinstance(drop, int) and drop: tr = tr[drop:]
        ens = [e for e in bs.en_sent[line] if e['s'] >= a - 0.05 and e['s'] < b]
        s0, e0 = (ens[0]['s'], ens[-1]['e']) if ens else (a, b)
        spans = [(e['s'], e['e'], t) for e, t in zip(ens, tr)] if len(ens) == len(tr) else None
        if spans is None:
            tot = sum(len(t) for t in tr) or 1; spans, t0 = [], s0
            for t in tr: d = (e0 - s0) * len(t) / tot; spans.append((t0, t0 + d, t)); t0 += d
        for s, e, t in spans:
            cs = bs.chunks(t, lang); tot = sum(len(c) for c in cs) or 1; t0 = s
            for c in cs:
                d = (e - s) * len(c) / tot
                cues.append({'s': max(0, t0 - a) + at, 'e': min(b, t0 + d) - a + at, 'text': c}); t0 += d
        at += b - a
    m = []
    for c in cues:  # a cue shorter than 0.5 s joins the one before it
        if m and c['e'] - c['s'] < 0.5 and c['s'] - m[-1]['e'] < 0.3: m[-1]['text'] += ' ' + c['text']; m[-1]['e'] = c['e']
        else: m.append(c)
    cues = m
    for i, c in enumerate(cues):
        c['e'] = max(c['e'], c['s'] + 0.7)
        if i + 1 < len(cues): c['e'] = min(c['e'], cues[i + 1]['s'] - 0.04)
    rtl = lang in ('ar', 'fa-IR')
    body = '\n'.join(f"{i+1}\n{bs.ts(c['s'])} --> {bs.ts(c['e'])}\n{chr(0x202B)+c['text']+chr(0x202C) if rtl else c['text']}\n" for i, c in enumerate(cues))
    open(f'{OUT}/tybee-short-1.{lang}.srt', 'w', encoding='utf-8').write(body)
    print(lang, len(cues), end=' · ')
