# V42 Palomares: join the owner's Gemini TTS takes (Charon, 4 parts) into one narration with directed pauses -> public/v42/vo.wav + src/v42/vo.json
# Word times: local Whisper (tools/whisper-stt.py uploads/v42/vo-partN.wav out/v42/stt/pN.json), aligned to the script text (videos/42/vo-text).
import json, re, difflib, subprocess, os
R = '/home/user/Pooyanfp'
LEAD = 0.45
TXT = {1: 'part1.txt', 2: 'part2.txt', 3: 'part3.txt', 4: 'part4.txt', 5: 'part5.txt'}
BEAT = {"disappears into the sea.": 1.0, "still out there.": 0.8, "still not finished?": 0.6, "This is Footnote America.": 0.6, "Chrome Dome.": 0.6,
        "strike back.": 0.4, "the Western world.": 0.5, "Morón Air Base.": 0.4, "broke apart in the sky.": 1.2, "under their parachutes.": 1.0,
        "to fall on Palomares.": 1.6, "destroyed Hiroshima.": 0.5, "almost intact.": 0.6, "inside them went off.": 0.9, "no nuclear explosion.": 0.8,
        "and the houses.": 0.6, "thousands of years.": 0.8, "was destroyed.": 0.5, "and their hands.": 0.5, "exposure was safe.": 1.5,
        "it was looking for.": 0.6, "he remembered where.": 0.8, "Paco of the bomb.": 0.8, "two small submarines.": 0.5, "slide down and vanish.": 0.6,
        "world was watching.": 0.6, "was the bomb.": 0.9, "all over again.": 0.6, "from the start.": 0.8, "I read every one.": 1.5,
        "is the sea safe?": 0.6, "Manuel Fraga.": 0.5, "around the world.": 0.6, "over Spanish soil.": 0.6, "in South Carolina.": 0.8,
        "know that name.": 1.0, "stayed in the ground.": 0.6, "was fenced off.": 0.6, "The soil is still there.": 1.0, "The cleanup.": 0.8,
        "soil nobody wants.": 0.8, "to call it safe?": 1.4, "the fence is still up.": 2.0, "That file is next.": 0.8, "really out of the sea.": 0.8, "has paid alone.": 1.0}
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
clean = lambda p: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', p)).strip()
lines, words, segs, pieces = [], [], [], []
ITEMS = {}
t_out = LEAD
pieces.append(('sil', LEAD))
parts = [p for p in (1, 2, 3, 4, 5) if os.path.exists(f'{R}/out/v42/stt/p{p}.json') and os.path.exists(f'{R}/uploads/v42/vo-part{p}.wav')]
for part in parts:
    paras = [clean(p) for p in open(f'{R}/videos/42/vo-text/{TXT[part]}').read().split('\n') if p.strip()]
    stt = [w for w in json.load(open(f'{R}/out/v42/stt/p{part}.json'))['words'] if w.get('type', 'word') == 'word']
    hyp = [norm(w['text']) for w in stt]
    toks = [(li, w) for li, p in enumerate(paras) for w in p.split()]
    ref = [norm(w) for _, w in toks]
    times = [None] * len(toks)
    for op, a, b, c, d in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes():
        if op == 'equal':
            for k in range(b - a): times[a + k] = (stt[c + k]['start'], stt[c + k]['end'])
        elif d > c:
            s0, e0 = stt[c]['start'], stt[d - 1]['end']
            n = b - a
            for k in range(n): times[a + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
    for i in range(len(times)):
        if times[i] is None: times[i] = times[i - 1] if i else (0.0, 0.1)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/uploads/v42/vo-part{part}.wav']))
    first = [min(times[i][0] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    last = [max(times[i][1] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    cuts = [max(0.0, first[0] - 0.15)] + [(last[L] + first[L + 1]) / 2 for L in range(len(paras) - 1)] + [min(dur, last[-1] + 0.6)]
    for L, p in enumerate(paras):
        ITEMS[(part, L)] = (p, cuts[L], cuts[L + 1], first[L], last[L], [(w, times[i]) for i, (li, w) in enumerate(toks) if li == L], L == len(paras) - 1)
ORDER = [(1, i) for i in range(12)] + [(2, i) for i in range(9)] + [(3, i) for i in range(9)] + [(5, 0), (3, 9)] + [(4, i) for i in range(8)] + [(5, 1)] + [(4, i) for i in range(8, 15)]
ORDER = [o for o in ORDER if o in ITEMS] + [o for o in ITEMS if o not in ORDER]
for part, L in ORDER:
    if True:
        p, a, b, f0, l0, wl, lastp = ITEMS[(part, L)]
        off = t_out - a
        n = len(lines) + 1
        lines.append(p)
        segs.append({'n': n, 'sp': 'A', 'start': round(f0 + off, 3), 'end': round(l0 + off, 3)})
        for w, tt in wl: words.append({'w': w, 's': round(tt[0] + off, 3), 'e': round(tt[1] + off, 3), 'line': n})
        pieces.append(('cut', part, a, b))
        t_out += b - a
        extra = next((v for k, v in BEAT.items() if p.endswith(k)), 0)
        if lastp and part not in (4, 5): extra = max(extra, 0.8)
        if extra: pieces.append(('sil', extra)); t_out += extra
TAIL = 2.0
pieces.append(('sil', TAIL)); t_out += TAIL
os.makedirs(f'{R}/out/v42/vo', exist_ok=True)
lst = []
for k, pc in enumerate(pieces):
    f = f'{R}/out/v42/vo/p{k:03d}.wav'
    if pc[0] == 'sil':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(pc[1]), f], check=True)
    else:
        _, part, a, b = pc
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/uploads/v42/vo-part{part}.wav', '-ss', str(a), '-to', str(b), '-ac', '1', '-ar', '44100', '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', f], check=True)
    lst.append(f"file '{f}'")
open(f'{R}/out/v42/vo/list.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{R}/out/v42/vo/list.txt', f'{R}/public/v42/vo.wav'], check=True)
total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/public/v42/vo.wav']))
os.makedirs(f'{R}/src/v42', exist_ok=True)
json.dump({'total': round(total, 3), 'segs': segs, 'words': words}, open(f'{R}/src/v42/vo.json', 'w'))
for s, p in zip(segs, lines): print(s['n'], s['start'], s['end'], p[:60])
print('parts', parts, 'total', total)
