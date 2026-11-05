# V05: join the two ElevenLabs takes into one narration with directed pauses, and write src/v05/vo.json
# (lines = paragraphs of vo-text/half1+half2; word times from ElevenLabs Scribe, aligned to the script text).
import json, re, difflib, subprocess, os
R = '/home/user/Pooyanfp'
LEAD = 0.45
# extra silence (s) after the paragraph that ends with this text: the director's beats
BEAT = {"Except one thing.": 0.9, "fell that night.": 0.35, "buried in that field.": 0.9, "Until the tanker called.": 0.6,
        "never came home.": 1.1, "still down there today.": 0.8, "And it stayed on SAFE.": 1.6, "come back to that answer.": 0.5,
        "vanished into the mud.": 0.9, "It's on arm.\"": 1.3, "was the one set to SAFE.": 1.3, "that was the story.": 0.6,
        "a major catastrophe.\"": 0.9, "crashed in Greenland.": 0.8, "bomb is still down there.": 1.7, "check the footnotes.": 0.5}
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
lines, words, segs, pieces = [], [], [], []
t_out = LEAD
pieces.append(('sil', LEAD))
for part in (1, 2):
    paras = [p.strip() for p in open(f'{R}/videos/05/vo-text/half{part}.txt').read().split('\n') if p.strip()]
    stt = [w for w in json.load(open(f'{R}/out/v05/stt{part}.json'))['words'] if w.get('type') == 'word']
    hyp = [norm(w['text']) for w in stt]
    toks = [(li, w) for li, p in enumerate(paras) for w in p.split()]
    ref = [norm(w) for _, w in toks]
    times = [None] * len(toks)
    for op, a, b, c, d in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes():
        if op == 'equal':
            for k in range(b - a): times[a + k] = (stt[c + k]['start'], stt[c + k]['end'])
        elif d > c:  # replace: spread the hypothesis span over the reference tokens
            s0, e0 = stt[c]['start'], stt[d - 1]['end']
            n = b - a
            for k in range(n): times[a + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
    for i in range(len(times)):
        if times[i] is None: times[i] = times[i - 1]
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/uploads/v05/vo-part{part}.mp3']))
    # cut points: middle of the gap between paragraphs
    first = [min(times[i][0] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    last = [max(times[i][1] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    cuts = [0.0] + [(last[L] + first[L + 1]) / 2 for L in range(len(paras) - 1)] + [dur]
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
        if part == 1 and L == len(paras) - 1: extra = max(extra, 0.9)
        if extra: pieces.append(('sil', extra)); t_out += extra
TAIL = 2.0
pieces.append(('sil', TAIL)); t_out += TAIL
# render audio with ffmpeg concat
os.makedirs(f'{R}/out/v05/vo', exist_ok=True)
lst = []
for k, pc in enumerate(pieces):
    f = f'{R}/out/v05/vo/p{k:03d}.wav'
    if pc[0] == 'sil':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(pc[1]), f], check=True)
    else:
        _, part, a, b = pc
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/uploads/v05/vo-part{part}.mp3', '-ss', str(a), '-to', str(b), '-ac', '1', '-ar', '44100', f], check=True)
    lst.append(f"file '{f}'")
open(f'{R}/out/v05/vo/list.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{R}/out/v05/vo/list.txt', f'{R}/public/v05/vo.wav'], check=True)
total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/public/v05/vo.wav']))
json.dump({'total': round(total, 3), 'segs': segs, 'words': words}, open(f'{R}/src/v05/vo.json', 'w'))
for s, p in zip(segs, lines): print(s['n'], s['start'], s['end'], p[:60])
print('total', total)
