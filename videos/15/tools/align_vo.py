# script lines → char-level alignment to Whisper words of public/v15/vo.wav → src/v15/vo.json ({total, segs, words:[{w,s,e,line}]})
import json, re, difflib, bisect
LINES = [
 "لاستیکت هم مثلِ شیر… تاریخِ انقضا داره.",
 "فقط کسی بهت نگفته کجاش نوشته… آخرِ ویدیو امتحانت می‌کنم.",
 "عموم لاستیک رو با لگد چک می‌کنه.",
 "یه لگد می‌زنه، می‌گه: «سالمه.»",
 "لاستیکش… از نوه‌ش بزرگ‌تره.",
 "لاستیک با سال پیر می‌شه، نه با کیلومتر…",
 "مثلِ پاک‌کنِ کهنه، سفت و ترک‌خورده.",
 "رو دیواره‌ش دنبالِ «دی، اُ، تی» بگرد.",
 "چهار تا عددِ آخرش: دو تای اول هفته، دو تای آخر سال.",
 "دو، سه، دو، یک… یعنی سالِ ۲۰۲۱.",
 "مرسدس و فورد می‌گن: شیش سال.",
 "میشلن می‌گه: ده سال، دیگه تمومه.",
 "لاستیکِ نو هم… شاید دو سال تو انبار خاک خورده باشه.",
 "پولِ نو می‌دی… لاستیکِ کهنه می‌بری.",
 "لاستیک رو با لگد قضاوت نکن… با تاریخش.",
 "امتحان: صفر، سه، یک، هشت.",
 "می‌شه باهاش رفت مسافرت؟ تو کامنت بنویس.",
]
NUM = {"2021": "دوهزاروبیستویک", "6": "شیش", "10": "ده", "0": "صفر", "3": "سه", "1": "یک", "8": "هشت"}
SCRIPTNUM = {"۲۰۲۱.": "دوهزاروبیستویک"}
def norm(w):
    w = w.replace('ي','ی').replace('ك','ک')
    return re.sub(r'[\s‌ً-ْ«»"\'.,،؛:؟!?…()\-ـ]', '', w)
W = json.load(open('out/v15/whisper.json'))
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
json.dump({'total': 51.47, 'segs': segs, 'words': words}, open('src/v15/vo.json', 'w'), ensure_ascii=False)
for s in segs: print(f"{s['n']:2d} {s['start']:6.2f}→{s['end']:6.2f} {LINES[s['n']-1][:40]}")
