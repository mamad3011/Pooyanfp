# V22 Roswell: join the owner's ElevenLabs takes (Bill v4, s50/sim75) into one narration with directed pauses -> public/v22/vo.wav + src/v22/vo.json
# Word times: local Whisper (tools/whisper-stt.py uploads/v22/vo-partN.mp3 out/v20/pN.json), aligned to the script text (tags stripped).
# Paragraph text per take: part1.txt, part2-recorded.txt (take 2 stopped at "Not a word."), part3.txt.
import json, re, difflib, subprocess, os
R = '/home/user/Pooyanfp'
LEAD = 0.45
TXT = {1: 'part1.txt', 2: 'part2.txt', 3: 'part3.txt'}
BEAT = {"And the files it leads to.": 0.4, "This is Footnote America.": 0.6, "Drawings.": 0.5, "Roswell Region.\"": 0.4,
        "A weather balloon, he said.": 0.6, "almost eighty years.": 0.8, "had flowers printed on it.": 0.3, "Remember those flowers.": 1.0,
        "either of them.": 1.0, "stop at \"flying disc.\"": 0.3, "borne out this belief.\"": 1.2, "By special plane.": 0.6,
        "being conducted.\"": 1.2, "this time, bodies.": 1.0, "I read every one.": 0.8, "more than a year.": 0.4,
        "on whose authority.": 1.0, "Just not what you think.": 1.5, "could hear them.": 0.8, "Printed with flowers.": 1.0,
        "found his debris.": 0.8, "launching at Alamogordo.\"": 0.8, "pointed at Moscow.": 1.2, "two days in July.": 1.0,
        "black bars on them.": 0.8, "better than the truth.": 1.2, "That file is next.": 0.6, "It's right here.": 0.6, "Brazel ranch.": 0.6, "radioactive dust.": 1.0}
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
clean = lambda p: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', p)).strip()
lines, words, segs, pieces = [], [], [], []
t_out = LEAD
pieces.append(('sil', LEAD))
parts = [p for p in (1, 2, 3) if os.path.exists(f'{R}/out/v22/stt/p{p}.json') and os.path.exists(f'{R}/uploads/v22/vo-part{p}.mp3')]
for part in parts:
    paras = [clean(p) for p in open(f'{R}/videos/22/vo-text/{TXT[part]}').read().split('\n') if p.strip()]
    stt = [w for w in json.load(open(f'{R}/out/v22/stt/p{part}.json'))['words'] if w.get('type', 'word') == 'word']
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
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/uploads/v22/vo-part{part}.mp3']))
    first = [min(times[i][0] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    last = [max(times[i][1] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    cuts = [max(0.0, first[0] - 0.15)] + [(last[L] + first[L + 1]) / 2 for L in range(len(paras) - 1)] + [min(dur, last[-1] + 0.6)]
    for L, p in enumerate(paras):
        a, b = cuts[L], cuts[L + 1]
        off = t_out - a
        n = len(lines) + 1
        lines.append(p)
        segs.append({'n': n, 'sp': 'A', 'start': round(first[L] + off, 3), 'end': round(last[L] + off, 3)})
        for i, (li, w) in enumerate(toks):
            if li == L: words.append({'w': w, 's': round(times[i][0] + off, 3), 'e': round(times[i][1] + off, 3), 'line': n})
        pieces.append(('cut', part, a, b))
        t_out += b - a
        extra = next((v for k, v in BEAT.items() if p.endswith(k)), 0)
        if L == len(paras) - 1: extra = max(extra, 0.8)
        if extra: pieces.append(('sil', extra)); t_out += extra
TAIL = 2.0
pieces.append(('sil', TAIL)); t_out += TAIL
os.makedirs(f'{R}/out/v22/vo', exist_ok=True)
lst = []
for k, pc in enumerate(pieces):
    f = f'{R}/out/v22/vo/p{k:03d}.wav'
    if pc[0] == 'sil':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(pc[1]), f], check=True)
    else:
        _, part, a, b = pc
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/uploads/v22/vo-part{part}.mp3', '-ss', str(a), '-to', str(b), '-ac', '1', '-ar', '44100', '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', f], check=True)
    lst.append(f"file '{f}'")
open(f'{R}/out/v22/vo/list.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{R}/out/v22/vo/list.txt', f'{R}/public/v22/vo.wav'], check=True)
total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/public/v22/vo.wav']))
os.makedirs(f'{R}/src/v22', exist_ok=True)
json.dump({'total': round(total, 3), 'segs': segs, 'words': words}, open(f'{R}/src/v22/vo.json', 'w'))
for s, p in zip(segs, lines): print(s['n'], s['start'], s['end'], p[:60])
print('parts', parts, 'total', total)
