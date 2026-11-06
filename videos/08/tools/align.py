# Character-level alignment of script words (videos/08/vo/lines.txt) to Whisper words of the final VO.
import json, re, difflib
NUM={'85':'هشتادوپنج','25':'بیستوپنج','80':'هشتاد','1800':'هزاروهشتصد','99':'نودونه','2024':'دوهزاروبیستوچهار'}
def norm(w):
    w=w.replace('ي','ی').replace('ك','ک')
    w=re.sub(r'[\s‌ً-ْ«»"\'.,،؛:؟!?…()\-ـ]','',w)
    return w
lines=[l.strip() for l in open('videos/08/vo/lines.txt',encoding='utf8') if l.strip()]
W=json.load(open('out/v08/whisper-words.json'))
bc=[];bt=[]
for w in W:
    t=w['w'].strip(); t=NUM.get(re.sub(r'[^\d]','',t),t) if re.search(r'\d',t) else t
    t=norm(t)
    for k,ch in enumerate(t):
        bc.append(ch); bt.append(w['s']+(w['e']-w['s'])*(k+0.5)/max(1,len(t)))
toks=[(si,wi,w) for si,l in enumerate(lines) for wi,w in enumerate(l.split())]
ac=[];own=[]
for i,(si,wi,w) in enumerate(toks):
    for ch in norm(w): ac.append(ch); own.append(i)
sm=difflib.SequenceMatcher(None,''.join(ac),''.join(bc),autojunk=False)
ct=[None]*len(ac)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): ct[a+k]=bt[b+k]
# interpolate unmatched chars
known=[i for i,t in enumerate(ct) if t is not None]
import bisect
for i in range(len(ct)):
    if ct[i] is None:
        j=bisect.bisect(known,i); p=known[j-1] if j>0 else None; q=known[j] if j<len(known) else None
        if p is None: ct[i]=ct[q]
        elif q is None: ct[i]=ct[p]
        else: ct[i]=ct[p]+(ct[q]-ct[p])*(i-p)/(q-p)
out=[]
for i,(si,wi,w) in enumerate(toks):
    ts=[ct[k] for k in range(len(ac)) if own[k]==i]
    s=min(ts)-0.04 if ts else 0; e=max(ts)+0.04 if ts else 0
    out.append({'si':si,'wi':wi,'w':w,'s':round(s,3),'e':round(e,3)})
json.dump(out,open('videos/08/vo/words.json','w'),ensure_ascii=False)
for si,l in enumerate(lines):
    ws=[o for o in out if o['si']==si]; print(f"{si:2d} {ws[0]['s']:6.2f}→{ws[-1]['e']:6.2f} | {l[:50]}")
