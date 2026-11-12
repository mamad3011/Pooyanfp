# V19: line spans from the paced segment marks (exact speech edges) + per-word times from Whisper, clamped into each line → src/v19/vo.json
import json, re
LINES = ["یه کارگرِ آلمانی، با پنج ماه حقوق… یه ماشینِ صفر می‌خره.","یه کارگرِ ایرانی، برای یه دویست‌وهفت… ده سال.",
 "باور نمی‌کنی؟ بیا عددها رو با هم ببینیم.","ارزون‌ترین دویست‌وهفت، امروز تو بازار: دو میلیارد و ششصد و پنجاه میلیون تومن.",
 "حداقلِ حقوقِ یه کارگر، با همه‌ی مزایا: حدودِ بیست و دو میلیون.","یعنی صد و بیست ماه حقوق… بدونِ اینکه یه ریال خرج کنی.",
 "حالا آلمان. ارزون‌ترین ماشینِ صفرش، داچیا ساندرو: دوازده هزار و هشتصد یورو.","حداقلِ حقوقِ ماهانه اونجا: حدودِ دو هزار و سیصد یورو.",
 "یعنی… پنج ماه و نیم.",
 "آمریکا چی؟ ارزون‌ترین ماشینِ صفر، هیوندای وِنیو: حدودِ بیست و دو هزار دلار.",
 "با حداقلِ حقوقِ فدرال… حدودِ هفده ماه. ولی تو کالیفرنیا، حدودِ هشت ماه.",
 "دبی؟ کیا پگاس: حدودِ پنجاه هزار درهم.",
 "حداقلِ حقوقِ یه اماراتی: شش هزار درهم. یعنی حدودِ هشت ماه.",
 "ولی کارگرِ خارجی تو دبی… اصلاً حداقلِ حقوق نداره.",
 "آلمان پنج ماه و نیم. آمریکا و دبی، زیرِ دو سال… ایران؟ ده سال.",
 "تو اگه حقوقت رو کنار بذاری، چند سال طول می‌کشه ماشین‌دار شی؟ تو کامنت بنویس."]
GROUP = [[0,1],[2,3,4],[5,6],[7],[8],[9,10],[11,12],[13],[14,15],[16,17,18,19],[20,21],[22,23],[24,25],[26,27],[28,29,30,31],[32,33]]
M = {i:(s,e) for i,s,e in json.load(open('out/v19/marks.json'))}
segs = [{'n':k+1,'sp':'A','start':M[g[0]][0],'end':M[g[-1]][1]} for k,g in enumerate(GROUP)]
W = json.load(open('out/v19/whisper.json'))
NUM = {"207": "دویستوهفت", "17": "هفده", "8": "هشت", "50": "پنجاه", "6": "شش"}
def norm(w):
    w = w.replace('ي','ی').replace('ك','ک')
    return re.sub(r'[\s\u200c\u064b-\u0652«»"\'.,،؛:؟!?…()\-ـ]', '', w)
import difflib, bisect
bc, bt = [], []
for w in W:
    t = norm(NUM.get(w['w'].strip(), w['w'].strip()))
    for k, ch in enumerate(t): bc.append(ch); bt.append(w['s'] + (w['e'] - w['s']) * (k + 0.5) / max(1, len(t)))
toks = [(si, w) for si, l in enumerate(LINES) for w in l.split()]
ac, own = [], []
for i, (si, w) in enumerate(toks):
    for ch in norm(w): ac.append(ch); own.append(i)
sm = difflib.SequenceMatcher(None, ''.join(ac), ''.join(bc), autojunk=False)
ct = [None] * len(ac)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): ct[a + k] = bt[b + k]
known = [i for i, t in enumerate(ct) if t is not None]
for i in range(len(ct)):
    if ct[i] is None:
        j = bisect.bisect(known, i); p = known[j-1] if j > 0 else None; q = known[j] if j < len(known) else None
        ct[i] = ct[q] if p is None else ct[p] if q is None else ct[p] + (ct[q] - ct[p]) * (i - p) / (q - p)
# speech spans (marks) → a word whose first char falls in a pause snaps to the next span's start
SP = sorted(M.values())
def snap(t):
    for a, b in SP:
        if a - 0.02 <= t <= b: return t
        if t < a: return a
    return t
words = []
for i, (si, w) in enumerate(toks):
    ts = [ct[k] for k in range(len(ac)) if own[k] == i]
    s0, e0 = segs[si]['start'], segs[si]['end']
    a = min(max(snap(min(ts) - 0.03), s0), e0 - 0.1); b = min(max(max(ts) + 0.04, a + 0.1), e0)
    words.append({'w': w, 's': round(a, 3), 'e': round(b, 3), 'line': si + 1})
total = round(segs[-1]['end']+0.8,2)
json.dump({'total':total,'segs':segs,'words':words}, open('src/v19/vo.json','w'), ensure_ascii=False)
for s in segs: print(f"{s['n']:2d} {s['start']:6.2f}→{s['end']:6.2f} " + ' '.join(f"{w['w']}{w['s']:.2f}" for w in words if w['line']==s['n']))
