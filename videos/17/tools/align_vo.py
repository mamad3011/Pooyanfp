# script lines → char-level alignment to Whisper words of public/v15/vo.wav → src/v17/vo.json ({total, segs, words:[{w,s,e,line}]})
import json, re, difflib, bisect
LINES = [
 "خلاص کردن تو سرازیری، بنزین ذخیره نمی‌کنه…",
 "بنزین می‌سوزونه.",
 "تا آخر بمون؛ یه عدد نشونت می‌دم که باورت نمی‌شه.",
 "بابام تو هر سرازیری خلاص می‌کرد و می‌گفت: «مفت داریم می‌ریم!»",
 "ولی تو ماشینِ انژکتوری، قضیه برعکسه.",
 "تو دنده که پاتو از رو گاز برداری، کامپیوترِ ماشین تزریقِ بنزین رو قطع می‌کنه.",
 "یعنی مصرف…",
 "صفر.",
 "ولی تو خلاص، موتور باید روشن بمونه…",
 "پس داره بنزین می‌سوزونه.",
 "پس این باور از کجا اومده؟",
 "از زمانِ پیکان و کاربراتور؛",
 "اون موقع قطعِ بنزین در کار نبود.",
 "تازه، تو خلاص ترمزِ موتور نداری.",
 "همه‌ی بار می‌افته رو لنت‌ها…",
 "و لنتِ داغ، کمتر می‌گیره.",
 "تو سرازیری: دنده، نه خلاص.",
 "بابام هنوز قبول نکرده.",
 "بفرستش برای کسی که تو سرازیری خلاص می‌کنه…",
 "تو هم خلاص می‌کردی؟ کامنت کن.",
]
NUM = {"2021": "دوهزاروبیستویک", "6": "شیش", "10": "ده", "0": "صفر", "3": "سه", "1": "یک", "8": "هشت"}
SCRIPTNUM = {"۲۰۲۱.": "دوهزاروبیستویک"}
def norm(w):
    w = w.replace('ي','ی').replace('ك','ک')
    return re.sub(r'[\s‌ً-ْ«»"\'.,،؛:؟!?…()\-ـ]', '', w)
W = json.load(open('out/v17/whisper.json'))
bc, bt = [], []
for w in W:
    t = w['w'].strip(); d = re.sub(r'[^\d]', '', t)
    t = NUM.get(d, t) if d else t
    t = norm(t)
    for k, ch in enumerate(t):
        bc.append(ch); bt.append(w['s'] + (w['e'] - w['s']) * (k + 0.5) / max(1, len(t)))
toks = [(si, w) for si, l in enumerate(LINES) for w in l.split()]
ac, own = [], []
for i, (si, w) in enumerate(toks):
    for ch in norm(SCRIPTNUM.get(w, w)): ac.append(ch); own.append(i)
sm = difflib.SequenceMatcher(None, ''.join(ac), ''.join(bc), autojunk=False)
ct = [None] * len(ac)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): ct[a + k] = bt[b + k]
known = [i for i, t in enumerate(ct) if t is not None]
for i in range(len(ct)):
    if ct[i] is None:
        j = bisect.bisect(known, i); p = known[j-1] if j > 0 else None; q = known[j] if j < len(known) else None
        ct[i] = ct[q] if p is None else ct[p] if q is None else ct[p] + (ct[q] - ct[p]) * (i - p) / (q - p)
words = []
for i, (si, w) in enumerate(toks):
    ts = [ct[k] for k in range(len(ac)) if own[k] == i]
    words.append({'w': w, 's': round(min(ts) - 0.04, 3), 'e': round(max(ts) + 0.04, 3), 'line': si + 1})
segs = [{'n': si + 1, 'sp': 'A', 'start': min(w['s'] for w in words if w['line'] == si + 1), 'end': max(w['e'] for w in words if w['line'] == si + 1)} for si in range(len(LINES))]
json.dump({"total": 52.33, 'segs': segs, 'words': words}, open('src/v17/vo.json', 'w'), ensure_ascii=False)
for s in segs: print(f"{s['n']:2d} {s['start']:6.2f}→{s['end']:6.2f} {LINES[s['n']-1][:40]}")
