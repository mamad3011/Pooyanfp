# V42 Palomares sound plan -> videos/42/audio.json. Cues keyed to line TEXT (prefix) -> line numbers of src/v42/vo.json.
# Alvana Audio CC0 music/sfx. Owner locks: music always under the voice, silence + new theme between acts, foley on visual events.
import json, re
R = '/home/user/Pooyanfp'
vo = json.load(open(f'{R}/src/v42/vo.json'))
norm = lambda s: re.sub(r"[^a-z0-9'-]", "", s.lower())
txt = {}
for w in vo['words']: txt[w['line']] = txt.get(w['line'], '') + w['w']
def N(prefix):
    p = norm(prefix.replace(' ', ''))
    hit = [n for n, t in txt.items() if norm(t).startswith(p)]
    assert len(hit) == 1, (prefix, hit)
    return hit[0]
def T(kind, key, word=None, off=0.0, occ=0):
    n = N(key)
    if kind == 'W':
        ws = [w for w in vo['words'] if w['line'] == n and norm(w['w']).strip("'-") == norm(word).strip("'-")]
        assert len(ws) > occ, (key, word)
        return f'W:{n}:{word}' + (f':{occ}' if occ else '') + (f'{off:+g}' if off else '')
    return f'{kind}:{n}' + (f'{off:+g}' if off else '')
M = 'public/audio/music/'
X = 'public/audio/sfx/'
music = [  # [file, start, fade-in, end, fade-out]
    [M + 'horror/abducted.mp3', 0, 0.4, T('E', 'How do you lose', off=0.5), 1.4],                                        # cold open
    [M + 'intro/beginning-7.mp3', T('S', 'Today, we read the file', off=-0.3), 0.8, T('E', 'Today, we read the file', off=0.4), 1.0],  # signature
    [M + 'horror/tension-in-the-air.mp3', T('S', 'To understand Palomares', off=-0.3), 1.2, T('E', 'And out of the wreckage', off=0.6), 1.5],  # act I
    [M + 'horror/haunted-houses.mp3', T('S', 'Each one was a B28', off=-0.3), 1.2, T('E', 'So why is Palomares', off=0.4), 1.2],   # act II a
    [M + 'ambient/cave-5.mp3', T('S', 'But there was still a problem', off=-0.4), 1.6, T('E', 'Decades later, some of them', off=0.6), 1.6],  # act II b (grief)
    [M + 'horror/nocturnal.mp3', T('S', 'Three bombs were found', off=-0.3), 1.2, T('E', 'And why not just leave it', off=0.4), 1.2],  # act III search
    [M + 'ambient/cave-2.mp3', T('S', 'In March, one of those', off=-0.3), 1.2, T('E', 'If you had been in charge', off=0.6), 1.4],  # act III discovery
    [M + 'intro/beginning-5.mp3', T('S', 'Now the United States had', off=-0.3), 1.2, T('E', 'Spain had its own answer', off=0.4), 1.2],  # act IV swim
    [M + 'ambient/cave-3.mp3', T('S', 'The soil was a different', off=-0.3), 1.4, T('E', 'In twenty fifteen', off=0.5), 1.4],  # act IV soil
    [M + 'horror/between-life-and-death.mp3', T('S', "Here's the uncomfortable part", off=-0.3), 1.2, T('E', 'The Cold War ended', off=0.4), 1.6],
    [M + 'intro/beginning-6.mp3', T('S', 'Two years later', off=-0.3), 1.0, T('E', 'We read the file.', off=1.2), 1.4],
]
S = lambda f, t, g, p: [X + f, t, g, p]
sfx = [
    S('data/typing-terminal.wav', T('W', 'January seventeenth', 'January'), 0.4, 0.01),
    S('transition/whoosh-hit-1.wav', T('W', 'January seventeenth', 'Out'), 0.35, 0.2),
    S('impact/subdrop-short.wav', T('W', 'January seventeenth', 'hydrogen'), 0.6, 0.002),
    S('explosion/explosion.wav', T('W', 'Two of them break', 'break'), 0.35, 0.05),
    S('impact/classic-stamp.wav', T('W', 'Two of them break', 'Plutonium'), 0.55, 0.012),
    S('water/splash-09.wav', T('W', 'Two of them break', 'sea'), 0.4, 0.05),
    S('ui/click-tonal.wav', T('S', 'Sixty years later', off=0.4), 0.4, 0.01),
    S('impact/classic-stamp.wav', T('W', 'Sixty years later', 'still', occ=1), 0.6, 0.012),
    S('impact/punchy-short.wav', T('W', 'How do you lose', 'Why'), 0.45, 0.01),
    S('impact/punchy-short.wav', T('W', 'How do you lose', 'And'), 0.45, 0.01),
    S('impact/punchy-short.wav', T('W', 'Today, we read the file', 'This'), 0.55, 0.01),
    S('impact/cinematic-heavy.wav', T('W', 'To understand Palomares', 'Chrome'), 0.5, 0.146),
    S('transition/whoosh-hit-1.wav', T('W', 'Why keep bombs', 'Because'), 0.3, 0.2),
    S('ui/click-tonal.wav', T('W', 'Why over Spain', 'air'), 0.35, 0.01),
    S('ui/click-tonal.wav', T('W', 'Why over Spain', 'air', off=0.9), 0.4, 0.01),
    S('impact/classic-stamp.wav', T('W', 'Why over Spain', 'nineteen'), 0.5, 0.012),
    S('mechanical/metal-click.wav', T('W', 'But a B-52', 'KC-135'), 0.45, 0.01),
    S('riser/tension-4s.wav', T('W', 'That morning, at', 'hit'), 0.4, 3.9),
    S('impact/metal-heavy-002.wav', T('W', 'That morning, at', 'hit'), 0.7, 0.02),
    S('explosion/explosion.wav', T('W', 'That morning, at', 'exploded'), 0.55, 0.05),
    S('impact/subdrop-punch.wav', T('W', 'That morning, at', 'exploded'), 0.6, 0.002),
    S('impact/distant-boom.wav', T('W', 'That morning, at', 'Both'), 0.45, 0.388),
    S('impact/classic-stamp.wav', T('W', 'All four men', 'Three'), 0.5, 0.012),
    S('riser/downlifter-dark.wav', T('W', 'And out of the wreckage', 'four'), 0.5, 0.055),
    S('impact/cinematic-heavy.wav', T('W', 'Each one was a B28', 'B28'), 0.55, 0.146),
    S('impact/subdrop-short.wav', T('W', 'Each one was a B28', 'dozens'), 0.6, 0.002),
    S('impact/soft-thump.wav', T('W', 'The first one floated', 'landed'), 0.5, 0.01),
    S('impact/classic-boom.wav', T('W', 'The second and the third', 'hit'), 0.5, 0.02),
    S('explosion/shot-03.wav', T('W', 'The second and the third', 'off'), 0.4, 0.01),
    S('ui/click-tonal.wav', T('W', 'So why is Palomares', 'Its'), 0.35, 0.01),
    S('impact/punch-medium-001.wav', T('W', 'So why is Palomares', 'Unevenly'), 0.5, 0.01),
    S('impact/subdrop-short.wav', T('W', 'So why is Palomares', 'no'), 0.55, 0.002),
    S('ambience/wind.wav', T('W', 'But there was still a problem', 'wind'), 0.0, 0.0),  # placeholder removed below
    S('impact/classic-stamp.wav', T('S', 'Plutonium. Breathe'), 0.55, 0.012),
    S('impact/soft-thump.wav', T('W', 'Palomares grew tomatoes', 'destroyed'), 0.45, 0.01),
    S('foley-v09/marker.wav', T('W', 'Then hundreds of American', 'without'), 0.5, 0.01),
    S('paper/page-flip.wav', T('W', 'Decades later, some of them', 'New'), 0.5, 0.05),
    S('impact/classic-stamp.wav', T('W', 'Decades later, some of them', 'cancers'), 0.55, 0.012),
    S('impact/cinematic-heavy.wav', T('W', 'Three bombs were found', 'fourth'), 0.55, 0.146),
    S('water/splash-10.wav', T('W', 'But someone had seen it', 'sea'), 0.45, 0.05),
    S('impact/classic-stamp.wav', T('W', 'In the village, they', 'Paco'), 0.55, 0.012),
    S('data/beeps-fast.wav', T('W', 'The Navy sent dozens', 'Sonar'), 0.35, 0.01),
    S('water/bubble-02.wav', T('W', 'The Navy sent dozens', 'Divers'), 0.4, 0.02),
    S('riser/downlifter-short.wav', T('W', 'Why was it so hard', 'slide'), 0.45, 0.05),
    S('transition/whoosh-hit-1.wav', T('W', 'And why not just leave it', 'Tybee'), 0.35, 0.2),
    S('water/bubble-01.wav', T('W', 'In March, one of those', 'Alvin'), 0.4, 0.02),
    S('impact/subdrop-short.wav', T('W', 'In March, one of those', 'Wrapped'), 0.6, 0.002),
    S('mechanical/gear-ratchet.wav', T('W', 'They tried to lift it', 'lift'), 0.4, 0.05),
    S('impact/metal-heavy-002.wav', T('W', 'They tried to lift it', 'broke'), 0.55, 0.02),
    S('riser/downlifter-dark.wav', T('W', 'They tried to lift it', 'slid'), 0.45, 0.055),
    S('data/typing-terminal.wav', T('W', 'On April seventh', 'April'), 0.4, 0.01),
    S('transition/swell-bell.wav', T('W', 'On April seventh', 'came'), 0.4, 0.3),
    S('impact/classic-stamp.wav', T('W', 'The next day, the Navy', 'never'), 0.5, 0.012),
    S('mechanical/metal-click.wav', T('W', 'The next day, the Navy', 'photograph'), 0.5, 0.01),
    S('mechanical/metal-click.wav', T('W', 'The next day, the Navy', 'photograph', off=0.35), 0.4, 0.01),
    S('water/bubble-03.wav', T('W', 'The next day, the Navy', 'out'), 0.35, 0.02),
    S('paper/page-flip.wav', T('W', 'And the people of Palomares', 'file'), 0.45, 0.05),
    S('data/beeps-fast.wav', T('W', 'And the people of Palomares', 'checks'), 0.3, 0.01),
    S('transition/whoosh-hit-1.wav', T('W', 'And the people of Palomares', 'America'), 0.3, 0.2),
    S('impact/soft-thump.wav', T('W', 'And the people of Palomares', 'alone'), 0.5, 0.01),
    S('impact/punchy-short.wav', T('W', 'If you had been in charge', 'Tell'), 0.4, 0.01),
    S('impact/cinematic-heavy.wav', T('W', 'Now the United States had', 'beach'), 0.5, 0.146),
    S('data/typing-terminal.wav', T('W', 'So in March, while', 'March'), 0.4, 0.01),
    S('water/splash-09.wav', T('W', 'So in March, while', 'swimming'), 0.45, 0.05),
    S('mechanical/metal-click.wav', T('W', 'It was a performance', 'photos'), 0.45, 0.01),
    S('impact/classic-stamp.wav', T('W', 'Spain had its own answer', 'no'), 0.6, 0.012),
    S('impact/soft-thump.wav', T('W', 'The soil was a different', 'sealed'), 0.45, 0.01),
    S('transition/whoosh-hit-1.wav', T('W', 'The soil was a different', 'shipped'), 0.35, 0.2),
    S('impact/punchy-short.wav', T('S', 'Savannah. If you'), 0.5, 0.01),
    S('impact/classic-stamp.wav', T('W', 'But the cleanup had a limit', 'Some'), 0.55, 0.012),
    S('data/beeps-fast.wav', T('W', 'Spain kept measuring', 'measuring'), 0.35, 0.01),
    S('paper/slide.wav', T('W', 'In twenty fifteen', 'signed', off=-0.2), 0.5, 0.05),
    S('foley-v09/marker.wav', T('W', 'In twenty fifteen', 'remaining'), 0.5, 0.01),
    S('impact/classic-stamp.wav', T('W', 'In twenty fifteen', 'still', occ=1), 0.6, 0.012),
    S('impact/punch-medium-000.wav', T('W', "Here's the uncomfortable part", 'parachutes'), 0.4, 0.01),
    S('impact/punch-medium-002.wav', T('W', "Here's the uncomfortable part", 'secrecy'), 0.4, 0.01),
    S('impact/punch-medium-003.wav', T('W', "Here's the uncomfortable part", 'cleanup'), 0.45, 0.01),
    S('ui/click-tonal.wav', T('W', 'Why does it matter today', 'reports'), 0.35, 0.01),
    S('ui/click-tonal.wav', T('W', 'Why does it matter today', 'reports', off=1.2), 0.35, 0.01),
    S('impact/subdrop-short.wav', T('W', 'The Cold War ended', 'fence'), 0.7, 0.002),
    S('impact/cinematic-heavy.wav', T('W', 'Two years later', 'Another'), 0.55, 0.146),
    S('impact/punchy-short.wav', T('W', 'We read the file.', 'This'), 0.55, 0.01),
]
sfx = [s for s in sfx if s[2] > 0]
beds = [[X + 'ambience/room-tone.wav', 'S:1', T('E', 'We read the file.', off=1.2), 0.18],
        [X + 'ambience/wind.wav', T('S', 'But there was still a problem'), T('E', 'Palomares grew tomatoes'), 0.26],
        [X + 'ambience/wind.wav', T('S', 'So in March, while'), T('E', 'It was a performance'), 0.2],
        [X + 'ambience/wind.wav', T('S', 'The Cold War ended'), T('E', 'The Cold War ended', off=0.4), 0.24]]
cfg = {'_note': 'Footnote America · V42 Palomares sound plan (generated by videos/42/audio-gen.py). Owner locks: music always under the voice, '
        'silence + new theme between acts, audible foley on visual events, continuous ambient bed.',
       'vo': 'public/v42/vo.wav', 'voJson': 'src/v42/vo.json', 'musicBase': 0.1, 'musicLift': 0.19, 'sfxGain': 0.32,
       'fxDuck': {'threshold': 0.05, 'ratio': 2.5, 'attack': 20, 'release': 300},
       'music': music, 'beds': beds, 'sfx': sfx}
json.dump(cfg, open(f'{R}/videos/42/audio.json', 'w'), indent=1)
print(len(music), 'music', len(sfx), 'sfx')
