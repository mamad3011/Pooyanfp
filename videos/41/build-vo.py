# V41 Tybee: join the owner's ElevenLabs takes (Bill v4, s50/sim75) into one narration with directed pauses -> public/v41/vo.wav + src/v41/vo.json
# Word times: local Whisper (tools/whisper-stt.py uploads/v41/vo-partN.mp3 out/v41/stt/pN.json), aligned to the script text (tags stripped).
# Paragraph text per take: part1.txt, part2-recorded.txt (take 2 stopped at "Not a word."), part3.txt.
import json, re, difflib, subprocess, os
R = '/home/user/Pooyanfp'
LEAD = 0.45
TXT = {1: 'part1.txt', 2: 'part2.txt', 3: 'part3.txt', 4: 'part4.txt'}
BEAT = {"better that way.": 1.0, "and then took back.": 0.6, "This is Footnote America.": 0.8, "The cargo is not.": 0.8,
        "destroyed Hiroshima.": 0.5, "look a lot like a war.": 0.6, "Until he hits it.": 0.9, "how long it will hold.": 0.6,
        "next to a city.": 0.6, "somewhere in the dark.": 1.4, "Distinguished Flying Cross.": 0.6, "Whether it was armed.": 1.5,
        "in an accident.": 0.6, "For weeks.": 0.6, "moves the silt.": 0.6, "the story went quiet.": 1.4, "Joint Committee on Atomic Energy.": 0.5,
        "With a nuclear capsule.": 1.2, "no hydrogen bomb.": 0.6, "off a beach town.": 0.8, "always said the same.": 0.8,
        "I read every one.": 1.5, "to look again.": 0.5, "set that explosive off.": 0.6, "the best course of action.\"": 1.0,
        "Not a bomb.": 0.8, "And no one is looking.": 1.2, "swim every summer.": 1.0, "off the coast of Georgia.": 0.6,
        "to leave it there.": 1.2, "The bomb didn't.": 2.0, "That file is next.": 0.8, "was a hydrogen bomb.": 1.0, "hide a bomb for good.": 0.8, "called them Broken Arrows.": 0.7, "under the mud.": 1.0, "leave it where it is?": 1.6}
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
clean = lambda p: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', p)).strip()
lines, words, segs, pieces = [], [], [], []
ITEMS = {}
t_out = LEAD
pieces.append(('sil', LEAD))
parts = [p for p in (1, 2, 3, 4) if os.path.exists(f'{R}/out/v41/stt/p{p}.json') and os.path.exists(f'{R}/uploads/v41/vo-part{p}.mp3')]
for part in parts:
    paras = [clean(p) for p in open(f'{R}/videos/41/vo-text/{TXT[part]}').read().split('\n') if p.strip()]
    stt = [w for w in json.load(open(f'{R}/out/v41/stt/p{part}.json'))['words'] if w.get('type', 'word') == 'word']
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
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/uploads/v41/vo-part{part}.mp3']))
    first = [min(times[i][0] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    last = [max(times[i][1] for i, (li, _) in enumerate(toks) if li == L) for L in range(len(paras))]
    cuts = [max(0.0, first[0] - 0.15)] + [(last[L] + first[L + 1]) / 2 for L in range(len(paras) - 1)] + [min(dur, last[-1] + 0.6)]
    for L, p in enumerate(paras):
        ITEMS[(part, L)] = (p, cuts[L], cuts[L + 1], first[L], last[L], [(w, times[i]) for i, (li, w) in enumerate(toks) if li == L], L == len(paras) - 1)
ORDER = [(1, L) for L in range(11)] + [(4, 0), (1, 11), (2, 0), (4, 2), (2, 1), (4, 1)] + [(2, L) for L in range(2, 10)] + \
        [(3, L) for L in range(7)] + [(4, 3), (3, 7), (3, 8), (4, 4)] + [(3, L) for L in range(9, 12)]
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
        if lastp and part != 4: extra = max(extra, 0.8)
        if extra: pieces.append(('sil', extra)); t_out += extra
TAIL = 2.0
pieces.append(('sil', TAIL)); t_out += TAIL
os.makedirs(f'{R}/out/v41/vo', exist_ok=True)
lst = []
for k, pc in enumerate(pieces):
    f = f'{R}/out/v41/vo/p{k:03d}.wav'
    if pc[0] == 'sil':
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(pc[1]), f], check=True)
    else:
        _, part, a, b = pc
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/uploads/v41/vo-part{part}.mp3', '-ss', str(a), '-to', str(b), '-ac', '1', '-ar', '44100', '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', f], check=True)
    lst.append(f"file '{f}'")
open(f'{R}/out/v41/vo/list.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{R}/out/v41/vo/list.txt', f'{R}/public/v41/vo.wav'], check=True)
total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/public/v41/vo.wav']))
os.makedirs(f'{R}/src/v41', exist_ok=True)
json.dump({'total': round(total, 3), 'segs': segs, 'words': words}, open(f'{R}/src/v41/vo.json', 'w'))
for s, p in zip(segs, lines): print(s['n'], s['start'], s['end'], p[:60])
print('parts', parts, 'total', total)
