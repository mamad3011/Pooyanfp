# V41 Tybee sound plan -> videos/41/audio.json. Cues are written against line TEXT (prefix), resolved to the line numbers of
# src/v41/vo.json, so re-running after inserting new takes keeps every cue on its word. Alvana Audio CC0 music/sfx.
import json, re
R = '/home/user/Pooyanfp'
vo = json.load(open(f'{R}/src/v41/vo.json'))
norm = lambda s: re.sub(r"[^a-z0-9'-]", "", s.lower())
txt = {}
for w in vo['words']: txt[w['line']] = txt.get(w['line'], '') + w['w']
def N(prefix):
    p = norm(prefix.replace(' ', ''))
    for n, t in txt.items():
        if norm(t).startswith(p): return n
    return None
def T(kind, key, word=None, off=0.0):
    n = N(key)
    if n is None: return None
    if kind == 'W': return f'W:{n}:{word}' + (f'{off:+g}' if off else '')
    return f'{kind}:{n}' + (f'{off:+g}' if off else '')
M = 'public/audio/music/'
X = 'public/audio/sfx/'
music = [  # [file, start, fade-in, end, fade-out]; a new theme + a beat of silence at every act break
    [M + 'horror/tragedy-waiting-to-happen.mp3', 0, 0.3, T('E', 'Why would anyone leave', off=0.5), 1.4],
    [M + 'intro/beginning-7.mp3', T('S', 'Today, we read the file', off=-0.3), 0.8, T('E', 'Today, we read the file', off=0.4), 1.0],
    [M + 'horror/tension-in-the-air.mp3', T('S', 'February fifth', off=-0.3), 1.2, T('E', 'Then he brings', off=0.5), 1.4],
    [M + 'ambient/cave-2.mp3', T('S', 'Stewart came down') or T('S', 'Now, if you were'), 1.0, T('E', 'Now, if you were', off=0.6), 1.2],
    [M + 'ambient/cave-4.mp3', T('S', 'The military has a code', off=-0.3), 1.4, T('E', 'On April sixteenth', off=0.6), 1.6],
    [M + 'horror/nocturnal.mp3', T('S', 'Then, in nineteen ninety-four', off=-0.3), 1.2, T('E', 'So who do you believe', off=0.6), 1.4],
    [M + 'ambient/cave-5.mp3', T('S', 'In two thousand, a retired', off=-0.3), 1.4, T('E', "Duke didn't stop", off=0.5), 1.2],
    [M + 'horror/between-life-and-death.mp3', T('S', "Here's the uncomfortable part", off=-0.3), 1.2, T('E', "The Air Force's logic", off=0.4) if not N('So, one more time') else T('E', 'So, one more time', off=0.4), 1.4],
    [M + 'intro/beginning-6.mp3', T('S', 'Eight years later', off=-0.3), 1.2, 'end', 2.0],
]
sfx = [  # [file, time, gain, peak offset]
    [X + 'water/splash-09.wav', T('W', 'Somewhere under this water', 'water,'), 0.35, 0.05],
    [X + 'impact/subdrop-short.wav', T('W', 'Somewhere under this water', 'hydrogen'), 0.6, 0.002],
    [X + 'impact/classic-stamp.wav', T('W', 'Somewhere under this water', 'never'), 0.6, 0.012],
    [X + 'impact/punchy-short.wav', T('W', 'Today, we read the file', 'This'), 0.55, 0.01],
    [X + 'data/typing-terminal.wav', T('W', 'February fifth', 'February'), 0.45, 0.01],
    [X + 'impact/soft-thump.wav', T('W', 'February fifth', 'drill.'), 0.5, 0.01],
    [X + 'impact/cinematic-heavy.wav', T('W', 'In the bomb bay', 'Mark'), 0.6, 0.146],
    [X + 'explosion/explosion.wav', T('W', 'In the bomb bay', 'hundred'), 0.35, 0.05],
    [X + 'transition/whoosh-hit-1.wav', T('W', 'The pilot is Major', 'F-86'), 0.45, 0.2],
    [X + 'riser/tension-4s.wav', T('W', 'The pilot is Major', 'hits'), 0.4, 3.9],
    [X + 'impact/metal-heavy-002.wav', T('W', 'The pilot is Major', 'hits'), 0.75, 0.02],
    [X + 'impact/subdrop-punch.wav', T('W', 'The pilot is Major', 'hits'), 0.6, 0.002],
    [X + 'transition/whoosh-hit-1.wav', T('W', 'The fighter tears', 'ejects,'), 0.4, 0.2],
    [X + 'impact/classic-stamp.wav', T('W', 'The fighter tears', 'Damaged.'), 0.55, 0.012],
    [X + 'transition/whoosh-hit-1.wav', T('W', 'So why would a pilot', 'next'), 0.35, 0.2],
    [X + 'riser/downlifter-dark.wav', T('W', 'Richardson turns', 'lets'), 0.5, 0.055],
    [X + 'water/splash-10.wav', T('W', 'Richardson turns', 'splash,'), 0.7, 0.05],
    [X + 'impact/cinematic-heavy.wav', T('W', 'Then he brings', 'Distinguished'), 0.5, 0.146],
    [X + 'impact/subdrop-short.wav', T('W', 'Now, if you were', 'Whether'), 0.7, 0.002],
    [X + 'impact/classic-stamp.wav', T('W', 'The military has a code', 'Broken'), 0.65, 0.012],
    [X + 'impact/classic-stamp.wav', T('W', 'And Tybee was not a one-off', 'thirty-two'), 0.6, 0.012],
    [X + 'water/bubble-02.wav', T('W', 'Navy divers and ships', 'sonar.'), 0.4, 0.02],
    [X + 'data/typing-terminal.wav', T('W', 'Navy divers and ships', 'For'), 0.45, 0.01],
    [X + 'transition/whoosh-hit-1.wav', T('S', 'Wassaw Sound is a shallow', off=-0.2), 0.35, 0.2],
    [X + 'data/typing-terminal.wav', T('W', 'On April sixteenth', 'April'), 0.45, 0.01],
    [X + 'impact/classic-stamp.wav', T('W', 'On April sixteenth', 'irretrievably'), 0.65, 0.012],
    [X + 'riser/tension-4s.wav', T('W', 'Then, in nineteen ninety-four', 'declassified.'), 0.4, 3.9],
    [X + 'paper/slide.wav', T('W', 'Then, in nineteen ninety-four', 'declassified.'), 0.5, 0.05],
    [X + 'data/typing-terminal.wav', T('W', 'Then, in nineteen ninety-four', 'April,'), 0.45, 0.01],
    [X + 'impact/subdrop-punch.wav', T('W', 'It listed nuclear weapons', 'complete'), 0.6, 0.002],
    [X + 'impact/cinematic-heavy.wav', T('W', 'It listed nuclear weapons', 'With'), 0.6, 0.146],
    [X + 'ui/click-tonal.wav', T('W', 'To see why that matters', 'atomic'), 0.4, 0.01],
    [X + 'transition/swell-bell.wav', T('W', 'To see why that matters', 'second'), 0.35, 0.3],
    [X + 'impact/soft-thump.wav', T('W', 'The capsule is the heart', 'plutonium'), 0.5, 0.01],
    [X + 'impact/punchy-short.wav', T('W', 'So who do you believe', 'So'), 0.5, 0.01],
    [X + 'data/typing-terminal.wav', T('W', 'In two thousand, a retired', 'In'), 0.45, 0.01],
    [X + 'data/typing-terminal.wav', T('W', 'The Air Force answered', 'The'), 0.45, 0.01],
    [X + 'impact/classic-stamp.wav', T('W', 'The Air Force answered', 'four'), 0.6, 0.012],
    [X + 'impact/distant-boom.wav', T('W', 'The Air Force answered', 'off.'), 0.6, 0.388],
    [X + 'foley-v09/type-burst.wav', T('W', 'Its conclusion', 'leaving'), 0.5, 0.01],
    [X + 'data/typing-terminal.wav', T('W', "Duke didn't stop", 'two'), 0.45, 0.01],
    [X + 'data/beeps-fast.wav', T('W', "Duke didn't stop", 'radiation'), 0.35, 0.01],
    [X + 'impact/classic-stamp.wav', T('W', "Duke didn't stop", 'natural'), 0.55, 0.012],
    [X + 'transition/whoosh-hit-1.wav', T('S', "So here's what's still", off=-0.2), 0.35, 0.2],
    [X + 'impact/classic-stamp.wav', T('W', 'And Tybee is not the only', 'never'), 0.6, 0.012],
    [X + 'impact/subdrop-short.wav', T('W', 'The Cold War ended', 'The', 1) if False else T('W', 'The Cold War ended', 'bomb'), 0.75, 0.002],
    [X + 'impact/cinematic-heavy.wav', T('W', 'Eight years later', 'That'), 0.55, 0.146],
    [X + 'impact/punchy-short.wav', T('W', 'We read the file.', 'This'), 0.55, 0.01],
]
beds = [[X + 'ambience/room-tone.wav', 'S:1', 'end', 0.18],
        [X + 'ambience/wind.wav', T('S', 'February fifth'), T('E', 'Then he brings'), 0.26],
        [X + 'ambience/wind.wav', T('S', "So here's what's still"), T('E', "The Air Force's logic"), 0.22]]
cfg = {'_note': 'Footnote America · V41 The Tybee Bomb sound plan (generated by videos/41/audio-gen.py). Owner locks: music always under the voice, '
        'silence + new theme between acts, audible foley on visual events, continuous ambient bed.',
       'vo': 'public/v41/vo.wav', 'voJson': 'src/v41/vo.json', 'musicBase': 0.1, 'musicLift': 0.19, 'sfxGain': 0.32,
       'fxDuck': {'threshold': 0.05, 'ratio': 2.5, 'attack': 20, 'release': 300},
       'music': [m for m in music if m[1] is not None and m[3] is not None],
       'beds': [b for b in beds if b[1] and b[2]],
       'sfx': [s for s in sfx if s[1]]}
json.dump(cfg, open(f'{R}/videos/41/audio.json', 'w'), indent=1)
print(len(cfg['music']), 'music', len(cfg['sfx']), 'sfx')
