# Provisional src/v42/vo.json from the script text (≈2.35 words/s, sentence and paragraph pauses), so the edit can be
# built and previewed before the narration exists. The real file comes from the recorded voice (Whisper alignment).
import json, re
R = '/home/user/Pooyanfp'
paras = []
for p in range(1, 5):
    paras += [x.strip() for x in open(f'{R}/videos/42/vo-text/part{p}.txt').read().split('\n\n') if x.strip()]
t, words, segs = 0.45, [], []
for n, para in enumerate(paras, 1):
    s0 = t
    for w in para.split():
        d = 0.11 + 0.043 * len(re.sub(r'\W', '', w))
        words.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3), 'line': n}); t += d + 0.06
        if re.search(r'[.?!]["”]?$', w): t += 0.36
        elif w.endswith((',', ':')): t += 0.12
    segs.append({'n': n, 'sp': 'A', 'start': round(s0, 3), 'end': round(words[-1]['e'], 3)}); t += 0.75
json.dump({'total': round(t, 3), 'segs': segs, 'words': words, 'provisional': True}, open(f'{R}/src/v42/vo.json', 'w'))
print(len(paras), 'paragraphs', round(t, 1), 's')
