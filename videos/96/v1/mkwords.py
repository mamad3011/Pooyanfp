import json, re, difflib, subprocess
S=[l.strip() for l in open('videos/96/v1/sentences.txt') if l.strip()]
W=json.load(open('videos/96/v1/whisper.json'))
norm=lambda s: re.sub(r'[^؀-ۿ0-9a-zA-Z]','',s.replace('‌','')).replace('ي','ی').replace('ك','ک')
# script tokens
T=[]
for si,s in enumerate(S):
    for wi,w in enumerate(s.split()):
        T.append(dict(si=si,wi=wi,w=w))
a=[norm(t['w']) for t in T]; b=[norm(w['text']) for w in W]
# DP alignment with char-similarity
n,m=len(a),len(b); INF=1e9
sim=lambda x,y: difflib.SequenceMatcher(None,x,y).ratio()
D=[[INF]*(m+1) for _ in range(n+1)]; P=[[None]*(m+1) for _ in range(n+1)]
D[0][0]=0
for i in range(n+1):
    for j in range(m+1):
        if D[i][j]>=INF: continue
        c=D[i][j]
        if i<n and j<m:
            v=c+(1-sim(a[i],b[j]))
            if v<D[i+1][j+1]: D[i+1][j+1]=v;P[i+1][j+1]=(i,j,'m')
        if i<n and c+0.9<D[i+1][j]: D[i+1][j]=c+0.9;P[i+1][j]=(i,j,'a')
        if j<m and c+0.9<D[i][j+1]: D[i][j+1]=c+0.9;P[i][j+1]=(i,j,'b')
i,j=n,m; pairs={}
while (i,j)!=(0,0):
    pi,pj,k=P[i][j]
    if k=='m': pairs[pi]=pj
    i,j=pi,pj
# assign times; interpolate unmatched
for k,t in enumerate(T):
    if k in pairs: t['s']=W[pairs[k]]['start']; t['e']=W[pairs[k]]['end']
for k,t in enumerate(T):
    if 's' not in t:
        p=next((T[x] for x in range(k-1,-1,-1) if 's' in T[x]),None); q=next((T[x] for x in range(k+1,n) if 's' in T[x]),None)
        s0=p['e'] if p else 0; s1=q['s'] if q else s0+0.4
        t['s']=s0; t['e']=max(s0+0.05,s1); print('interp',t['w'])
# snap sentence boundaries to silences
out=subprocess.run(['ffmpeg','-hide_banner','-i','videos/96/v1/take2.wav','-af','silencedetect=noise=-40dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',out)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',out)]
sil=list(zip(st,en))
for si in range(len(S)-1):
    last=[t for t in T if t['si']==si][-1]; first=[t for t in T if t['si']==si+1][0]
    lo,hi=last['s']+0.1, first['e']
    cands=[(x,y) for x,y in sil if x>=lo-0.05 and x<=hi+0.3 and y<=first['e']+0.05]
    if cands:
        x,y=min(cands,key=lambda z:abs(z[0]-last['e']))
        last['e']=round(x,3); first['s']=round(y,3)
    else: print('no silence after',si)
json.dump(T,open('videos/96/v1/words.json','w'),ensure_ascii=False)
for si in range(len(S)):
    ws=[t for t in T if t['si']==si]; print(si, ws[0]['s'], ws[-1]['e'], S[si][:30])
