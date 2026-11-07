# V08 captions: chunks of <=4 words from videos/10/vo/words.json, spoken numbers → digits, keywords red.
import json, re
W = json.load(open("videos/10/vo/words.json"))
MERGE = [(["سی‌وهفت"],"۳۷"),(["سی‌وچهار"],"۳۴"),(["پنج‌هزار","جی‌تی"],"\u20665000 GT\u2069")]
KW = ["شاه","مازراتی","خاص","بی‌سابقه","مسابقه‌ش","5000","ایران","۳۴","رولزرویس","لامبورگینی","فراری","دنیا","بوگاتی","عروسی","لس‌آنجلسه","مرسدسِ","ضدگلوله‌شون","کرج","محمدرضا","پهلوی","گاراژ","کلاسیکه","ملکه‌ای","عربستان"]
clean = lambda w: re.sub(r"[،.؛:«»!؟?…\"]", "", w)
out = []
QUOTE = (57.0, 60.3)  # value3 is shown as a quote card, not as captions
for si in sorted({w["si"] for w in W}):
    ws = [w for w in W if w["si"] == si]
    shown = []; i = 0
    while i < len(ws):
        hit = False
        for seq, txt in MERGE:
            n = len(seq)
            if [clean(x["w"]) for x in ws[i:i+n]] == seq:
                tail = ws[i+n-1]["w"][len(clean(ws[i+n-1]["w"])):]
                shown.append({"w": txt + tail, "s": ws[i]["s"], "e": ws[i+n-1]["e"]}); i += n; hit = True; break
        if hit: continue
        shown.append(dict(ws[i])); i += 1
    cur = []
    for j, w in enumerate(shown):
        w["kw"] = any(k in clean(w["w"]) for k in KW)
        cur.append({"w": w["w"].replace("…", "").replace("؛", "،"), "s": round(w["s"], 3), "e": round(w["e"], 3), "kw": w["kw"]})
        brk = bool(re.search(r"[،.؛:!؟?…]$", w["w"])) or len(cur) >= 5 or j == len(shown) - 1
        if brk:
            a, b = cur[0]["s"], cur[-1]["e"]
            if not (QUOTE[0] <= a <= QUOTE[1]): out.append({"a": a, "b": b, "words": cur})
            cur = []
for k in range(len(out) - 1):
    out[k]["b"] = min(out[k + 1]["a"], max(out[k]["b"] + 0.25, out[k]["b"]))
json.dump(out, open("src/v10/captions.json", "w"), ensure_ascii=False, indent=0)
print(len(out)); print("\n".join(f'{c["a"]:6.2f} ' + " ".join(w["w"] for w in c["words"]) for c in out))
