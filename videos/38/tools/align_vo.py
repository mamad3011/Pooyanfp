# V38: line spans from the paced marks + per-word times from Whisper (raw read, mapped through the pacing) → src/v38/vo.json
import json, re, difflib, bisect
R='/home/user/Pooyanfp/'
LINES=[re.sub(r'\[[^\]]*\]','',l).replace('…',' ').strip() for l in open(R+'videos/38/vo-text.txt',encoding='utf8') if l.strip()]
LINES=[re.sub(r'\s+',' ',l) for l in LINES]
M=json.load(open(R+'out/v38/marks.json'))            # (line, pstart, pend, rawS, rawE, tempo)
segs=[]
for n in range(1,len(LINES)+1):
    ms=[m for m in M if m[0]==n]; segs.append({'n':n,'sp':'A','start':ms[0][1],'end':ms[-1][2]})
def r2p(t):                                           # raw time → paced time
    best=None
    for ln,ps,pe,s,e,tp in M:
        e=e if e is not None else 1e9
        if s-0.04<=t<=e+0.06: return ps+(t-(s-0.04))/tp
        if t<s-0.04: return ps if best is None else best
        best=pe
    return best
W=[{'text':w['w'],'start':w['s'],'end':w['e']} for w in json.load(open(R+'out/v38/whisper.json'))]
def norm(w): return re.sub(r'[\s‌ً-ْ«»"\'.,،؛:؟!?…()\-ـ]','',w.replace('ي','ی').replace('ك','ک').replace('آ','ا'))
bc,bt=[],[]
for w in W:
    t=norm(w['text']); 
    for k,ch in enumerate(t): bc.append(ch); bt.append(w['start']+(w['end']-w['start'])*(k+0.5)/max(1,len(t)))
toks=[(si,w) for si,l in enumerate(LINES) for w in l.split()]
ac,own=[],[]
for i,(si,w) in enumerate(toks):
    for ch in norm(w): ac.append(ch); own.append(i)
sm=difflib.SequenceMatcher(None,''.join(ac),''.join(bc),autojunk=False); ct=[None]*len(ac)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): ct[a+k]=bt[b+k]
known=[i for i,t in enumerate(ct) if t is not None]
for i in range(len(ct)):
    if ct[i] is None:
        j=bisect.bisect(known,i); p=known[j-1] if j>0 else None; q=known[j] if j<len(known) else None
        ct[i]=ct[q] if p is None else ct[p] if q is None else ct[p]+(ct[q]-ct[p])*(i-p)/(q-p)
SP=sorted((m[1],m[2]) for m in M)
def snap(t):
    for a,b in SP:
        if a-0.02<=t<=b: return t
        if t<a: return a
    return t
words=[]
for i,(si,w) in enumerate(toks):
    ts=[r2p(ct[k]) for k in range(len(ac)) if own[k]==i]
    s0,e0=segs[si]['start'],segs[si]['end']
    a=min(max(snap(min(ts)-0.03),s0),e0-0.1); b=min(max(max(ts)+0.04,a+0.1),e0)
    g=next((k for k,(x,y) in enumerate(SP) if x-0.02<=a<=y+0.02),0)
    words.append({'w':w,'s':round(a,3),'e':round(b,3),'line':si+1,'g':g})
for k in range(1,len(words)):                          # keep words monotonic
    if words[k]['s']<words[k-1]['s']: words[k]['s']=words[k-1]['s']; words[k]['e']=max(words[k]['e'],words[k]['s']+0.1)
json.dump({'total':round(segs[-1]['end']+0.8,2),'segs':segs,'words':words},open(R+'src/v38/vo.json','w'),ensure_ascii=False)
for s in segs: print(f"{s['n']:2d} {s['start']:6.2f}→{s['end']:6.2f} "+' '.join(f"{w['w']}{w['s']:.1f}" for w in words if w['line']==s['n']))
