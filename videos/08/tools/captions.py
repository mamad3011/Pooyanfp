# V08 captions: chunks of <=4 words from videos/08/vo/words.json, spoken numbers → digits, keywords red.
import json, re
W = json.load(open("videos/08/vo/words.json"))
MERGE = [(["هشتاد","و","پنج"],"۸۵"),(["هزار","و","هشتصد"],"۱۸۰۰"),(["نود","و","نه"],"۹۹"),(["دوهزار","و","بیست‌وچهار"],"۲۰۲۴"),
         (["بیست‌وپنج"],"۲۵"),(["هشتادونه"],"۸۹"),(["هشتاد"],"۸۰")]
KW = ["۸۵","ترمز","۲۵","سوپراسپرتی","تهران","زانتیا","سایپا","نفس","زنده","نرسید","سوئد","گوزن","کج","مغز","کره","گاز","روغن","بلند","گرون‌تر","فرانسه","خوابید","۲۰۲۴","پورشه","شکست","رکورددار","نبود","نفسش","نفس‌هاش","سودان","۸۹","۱۸۰۰","۹۹","مخروط"]
clean = lambda w: re.sub(r"[،.؛:«»!؟?…\"]", "", w)
out = []
QUOTE = (81.5, 87.2)  # value3 is shown as a quote card, not as captions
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
json.dump(out, open("src/v08/captions.json", "w"), ensure_ascii=False, indent=0)
print(len(out)); print("\n".join(f'{c["a"]:6.2f} ' + " ".join(w["w"] for w in c["words"]) for c in out))
