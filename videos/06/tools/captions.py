# Word-by-word captions for V06 from src/v06/vo.json. Spoken numbers are shown as digits («دویست و شیش» → ۲۰۶),
# technical names in Latin (TU3, V8). Keywords are red. Chunks of ≤4 shown words, broken at punctuation.
import json, re
V = json.load(open("src/v06/vo.json"))
MERGE = [  # spoken token sequence (cleaned) → shown text
    (["دویست", "و", "شیش‌ها"], "۲۰۶ها"), (["دویست", "و", "شیشیه"], "۲۰۶ـیه"), (["دویست", "و", "شیشه"], "۲۰۶ـه"), (["دویست", "و", "شیشِ"], "۲۰۶ِ"), (["دویست", "و", "شیش"], "۲۰۶"),
    (["هفتاد", "و", "پنج"], "۷۵"), (["هزار", "و", "چهارصد", "و", "یک"], "۱۴۰۱"), (["هزار", "و", "چهارصد"], "۱۴۰۰"), (["دوهزار", "و", "دوازده"], "۲۰۱۲"),
    (["سیصد"], "۳۰۰"), (["تی‌یو‌تری"], "TU3"), (["تی‌یو‌فایو"], "TU5"), (["وی‌هشت"], "V8"), (["شونزده"], "۱۶"), (["صد"], "۱۰۰"),
]
NUM_AFTER_TIP = {"دو": "۲", "پنج": "۵", "شیش": "۶"}
SIMPLE_NUM = {"هشت": "۸", "سه": "۳", "ده": "۱۰"}
KW = ["امیر", "۲۰۶", "رالی", "۳۰۰", "۷۵", "پلیس", "پارکینگ", "V8", "فنلاند", "تحریمی", "خداحافظی", "فروخت", "تگ", "قهرمان", "اسپرت", "دودی", "ضبط", "نانوشته", "۲۰۱۲", "۱۴۰۱", "اتومات", "خوابش", "سفر", "نمی‌میرن", "تند"]
clean = lambda w: re.sub(r"[،.؛:«»!؟?…\"]", "", w)
out = []
for si in sorted({w["si"] for w in V["words"]}):
    ws = [w for w in V["words"] if w["si"] == si]
    shown = []; i = 0
    while i < len(ws):
        done = False
        for seq, txt in MERGE:
            n = len(seq)
            if [clean(x["w"]) for x in ws[i:i + n]] == seq:
                tail = re.sub(r"^[^،.؛:«»!؟?…\"]*", "", ws[i + n - 1]["w"])
                shown.append({"w": txt + tail, "s": ws[i]["s"], "e": ws[i + n - 1]["e"]}); i += n; done = True; break
        if done: continue
        w = ws[i]; c = clean(w["w"]); tail = w["w"][len(c):] if w["w"].startswith(c) else ""
        prev = clean(shown[-1]["w"]) if shown else ""
        if prev == "تیپ" and c in NUM_AFTER_TIP: shown.append({"w": NUM_AFTER_TIP[c] + tail, "s": w["s"], "e": w["e"]})
        elif c in SIMPLE_NUM: shown.append({"w": SIMPLE_NUM[c] + tail, "s": w["s"], "e": w["e"]})
        else: shown.append({"w": w["w"], "s": w["s"], "e": w["e"]})
        i += 1
    for w in shown:
        w["kw"] = any(k in w["w"] for k in KW)
        w["w"] = w["w"].replace("…", "").replace("«", "").replace("»", "")
    cur = []
    for j, w in enumerate(shown):
        cur.append(w)
        left = 0
        for k in range(j + 1, len(shown)):
            left += 1
            if re.search(r"[،.؛:!؟?]$", shown[k]["w"]): break
        full = len(cur) >= 4 and left != 1 and clean(w["w"]) != "تیپ"
        if full or len(cur) >= 6 or re.search(r"[،.؛:!؟?]$", w["w"]) or j == len(shown) - 1:
            out.append({"words": cur, "s": cur[0]["s"], "e": cur[-1]["e"], "line": si}); cur = []
json.dump(out, open("src/v06/captions.json", "w"), ensure_ascii=False)
print(len(out), "chunks"); print(" | ".join(" ".join(w["w"] for w in c["words"]) for c in out[:14]))
