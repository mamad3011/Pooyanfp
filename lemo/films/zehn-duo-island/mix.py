"""«نصفِ راه» mix: foley on every visible event + water/wind/gull bed + the score → mix.wav (then core/render/mux.sh → −14 LUFS).
Foley follows the material (STYLE.md §7): bubble sweep + splash for each rising tile (his lower and bigger, the middle one biggest with
a low whump), soft steps on sand-stone, cloth for the reach and the grip, a glass tink for her «؟», pops for the blooms.
Usage (from lemo/): .venv/bin/python -I films/zehn-duo-island/mix.py
Synthesis helpers adapted from the library's lowpoly-island demo mix (MIT)."""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, norm, add, limit, brown

rng = np.random.default_rng(1405)
E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur'] + 1.0; N = int(DUR * SR)
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
nz = lambda d: rng.standard_normal(len(t_(d)))
db = lambda x: 10 ** (x / 20)

def bubble_rise(d=.32, f0=170, f1=560):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 23 * tt))
def splash(d=.45, size=1.0):
    tt = t_(d); body = bp(nz(d), 700, 5200) * env_exp(d, .06 + .04 * size)
    drops = np.zeros(len(tt))
    for k in range(int(6 + 8 * size)):
        s = int(rng.uniform(.02, d * .85) * SR); f = rng.uniform(1400, 3600); dd = .035
        g = np.sin(2 * np.pi * f * t_(dd) * (1 + 1.5 * t_(dd) / dd)) * env_exp(dd, .008)
        drops[s:s + len(g)] += g[:len(drops) - s] * rng.uniform(.2, .6)
    low = lp(nz(d), 400) * env_exp(d, .05) * .6 * size
    return norm(body * .8 + drops * .5 + low)
def whump(v=1.0):
    d = 1.4; tt = t_(d)
    return norm(np.sin(2 * np.pi * 52 * tt) * (1 - np.exp(-tt / .02)) * env_exp(d, .45) + lp(nz(d), 900) * env_exp(d, .12) * .5) * v
def step(v=1.0, f=180):   # bare foot / soft shoe on sun-warm stone: a short low tap + grit
    d = .12; tt = t_(d)
    return norm(np.sin(2 * np.pi * f * tt) * env_exp(d, .018) + bp(nz(d), 1500, 5000) * env_exp(d, .012) * .35 + lp(nz(d), 500) * env_exp(d, .02) * .6) * v
def cloth(d=.35, v=1.0):
    tt = t_(d); return norm(bp(nz(d), 1200, 6500) * np.sin(np.pi * tt / d) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 31 * tt))) * v
def glass_tink(v=1.0):
    d = .6; tt = t_(d)
    return norm(sum(a * np.sin(2 * np.pi * f * tt) * env_exp(d, tau) for f, a, tau in [(3520, 1, .18), (5270, .5, .1), (7900, .25, .05)])) * v
def leaf_pop(v=1.0):
    d = .16; tt = t_(d); f = 380 + 900 * tt / d
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .035) + bp(nz(d), 3000, 8000) * env_exp(d, .03) * .35) * v
def whoosh(d=.5, v=1.0):
    tt = t_(d); return norm(bp(nz(d), 500, 4000) * np.sin(np.pi * tt / d) ** 2) * v
def gull(v=1.0):
    d = rng.uniform(.28, .45); tt = t_(d); f = 1900 - 700 * (tt / d) ** .7
    ph = 2 * np.pi * np.cumsum(f * (1 + .02 * np.sin(2 * np.pi * 28 * tt))) / SR
    x = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)
    return norm(bp(x, 900, 6000) * np.sin(np.pi * tt / d) ** 1.5) * v

for e in E['ev']:
    t, ty = e['t'], e['type']
    if ty == 'rise':
        who = e['who']; big = who == 'both'
        pan = -.35 if who == 'g' else .35 if who == 'b' else 0
        add(fx, bubble_rise(f0=120 if who == 'b' else 200, f1=420 if who == 'b' else 700), t - .45, db(-28) * (1.5 if big else 1), pan)
        add(fx, splash(.55 + .3 * big, (.9 if who == 'b' else .7) + .6 * big), t - .13, db(-19) * (1.5 if big else 1), pan)
        if big: add(fx, whump(1), t - .1, db(-21), 0)
    elif ty == 'step':
        add(fx, step(1, 150 if e['who'] == 'b' else 210), t, db(-31 if e['who'] == 'b' else -33), -.3 if e['who'] == 'g' else .3)
    elif ty == 'q': add(fx, glass_tink(), t, db(-31), -.3)
    elif ty == 'antic': add(fx, cloth(.3), t, db(-33), .3)
    elif ty == 'grip': add(fx, cloth(.45), t - .3, db(-30), 0); add(fx, step(1, 260), t, db(-34), 0)
    elif ty == 'hop': add(fx, whoosh(.35), t, db(-32), -.2)
    elif ty == 'land': add(fx, step(1, 190), t, db(-28), -.2); add(fx, cloth(.25), t, db(-36), -.2)
    elif ty == 'pop': add(fx, leaf_pop(), t, db(-29), float(rng.uniform(-.5, .5)))
    elif ty == 'title': add(fx, whoosh(.6), t - .2, db(-36), 0)
    elif ty == 'title2': add(fx, whoosh(.5), t - .15, db(-38), 0)

# —— ambience: water bed with slow swells, a breeze, a few gulls by day; the water swells in the breath before the middle tile ——
tt = t_(DUR)
w, w2 = lp(brown(DUR), 650), lp(brown(DUR), 650)
swell = .6 + .4 * np.sin(2 * np.pi * tt / 6.3) * np.sin(2 * np.pi * tt / 9.1 + 1)
wl = np.interp(tt, [0, 2.6, 5.0, 12.0, 13.4, 13.75, 16, DUR], [.9, 1.05, .8, .7, 1.1, .6, .65, .5])
amb[:, 0] += norm(w) * swell * wl * db(-23); amb[:, 1] += norm(w2) * swell[::-1] * wl * db(-23)
breeze = bp(nz(DUR), 300, 1800); amb[:, 0] += norm(breeze) * db(-42); amb[:, 1] += norm(breeze[::-1]) * db(-42)
for s in [3.6, 6.2, 9.0]: add(amb, lp(gull(1), 3200), s + rng.uniform(-.2, .2), db(-36), float(rng.uniform(-.8, .8)))
for s in [16.4, 18.1]: add(amb, gull(1), s, db(-38), float(rng.uniform(-.8, .8)))

m, msr = sf.read(os.path.join(HERE, 'music', 'score.wav'), always_2d=True)
m = m[:N] if len(m) >= N else np.pad(m, ((0, N - len(m)), (0, 0)))
m = m + np.stack([hp(m[:, c], 3000) for c in range(2)], 1) * .4
mus = m * db(-5)
mix = fx + amb + mus
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(HERE, 'mix.wav'), mix[:int(E['dur'] * SR)].astype(np.float32), SR)
rms = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12), 1)
print('mix.wav', round(E['dur'], 2), 's  peak', round(20 * np.log10(np.abs(mix).max()), 2), 'dB  RMS music', rms(mus), ' fx', rms(fx), ' amb', rms(amb))
