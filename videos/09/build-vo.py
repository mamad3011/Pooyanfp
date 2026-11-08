# V09: join the two ElevenLabs takes into one narration with directed pauses, and write src/v09/vo.json
# (lines = paragraphs of vo-text/half1+half2; word times from ElevenLabs Scribe, aligned to the script text).
# Steps: node --env-file=.env tools/eleven-stt.mjs uploads/v09/vo-partN.mp3 out/v09/sttN.json eng   (N = 1, 2), then python3 videos/09/build-vo.py
import json, re, difflib, subprocess, os
R = '/home/user/Pooyanfp'
LEAD = 0.45
# extra silence (s) after the paragraph that ends with this text: the director's beats
BEAT = {"poison gas.": 1.0, "strike first.": 0.6, "It has a color.": 0.7, "Hold on to that.": 0.8, "Crimson.": 0.6, "closest ally?": 0.5,
        "equals are rivals.": 0.5, "the sideshow.": 0.4, "was Canada.": 0.5, "split in two.": 0.3, "cut in two.": 0.4, "a few months earlier.": 0.8,
        "is authorized.\"": 1.0, "for fifty years.": 1.2, "Here it is.": 1.4, "allied with RED.\"": 1.2, "holding that Dominion.\"": 1.0,
        "What do you do?": 1.6, "not a defense.": 0.8, "planned a short one.": 0.4, "until the British arrive.": 0.6, "It was Canadian.": 1.4,
        "approved Red.": 0.8, "around both of them.": 0.5, "stand idly by.": 0.9, "Together.": 0.9, "Not against it.": 0.6, "defended twice.": 1.6}
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
lines, words, segs, pieces = [], [], [], []
t_out = LEAD
pieces.append(('sil', LEAD))
for part in [p for p in (1, 2) if os.path.exists(f'{R}/out/v09/stt{p}.json')]:
    paras = [p.strip() for p in open(f'{R}/videos/09/vo-text/half{part}.txt').read().split('\n') if p.strip()]
    stt = [w for w in json.load(open(f'{R}/out/v09/stt{part}.json'))['words'] if w.get('type') == 'word']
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
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/uploads/v09/vo-part{part}.mp3']))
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
os.makedirs(f'{R}/out/v09/vo', exist_ok=True)
lst = []
for k, pc in enumerate(pieces):
    f = f'{R}/out/v09/vo/p{k:03d}.wav'
    if pc[0] == 'sil':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(pc[1]), f], check=True)
    else:
        _, part, a, b = pc
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/uploads/v09/vo-part{part}.mp3', '-ss', str(a), '-to', str(b), '-ac', '1', '-ar', '44100', f], check=True)
    lst.append(f"file '{f}'")
open(f'{R}/out/v09/vo/list.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{R}/out/v09/vo/list.txt', f'{R}/public/v09/vo.wav'], check=True)
total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/public/v09/vo.wav']))
json.dump({'total': round(total, 3), 'segs': segs, 'words': words}, open(f'{R}/src/v09/vo.json', 'w'))
for s, p in zip(segs, lines): print(s['n'], s['start'], s['end'], p[:60])
print('total', total)
