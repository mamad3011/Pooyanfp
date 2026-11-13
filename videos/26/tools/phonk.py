# V26 self-made drift-phonk (no third-party audio): 130 bpm, A minor. 808 cowbell riff, distorted 808 bass with glides,
# kick, half-time clap, 16th hats with rolls. Form (bars of 1.846 s): 1–2 intro (filtered riff + hats, riser), stop,
# 3–6 DROP, 7 break (riff only + riser), 8–10 full, final 808 hit. → public/v26/phonk.wav
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; BPM = 130; BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4
NB = 10; DUR = NB * BAR + 1.2; N = int(DUR * SR)
rng = np.random.default_rng(7)
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def add(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x)); buf[i:j] += g * x[:j - i]
def hz(semi, base=440.0): return base * 2 ** (semi / 12)
# ── instruments
def cowbell(semi, d=0.22):
    n = int(0.5 * SR); t = np.arange(n) / SR; r = 2 ** (semi / 12)
    x = np.sign(np.sin(2 * np.pi * 540 * r * t)) + np.sign(np.sin(2 * np.pi * 800 * r * t))
    x = filt(x, 'band', [400 * r, 3500 * r if 3500 * r < 20000 else 19000], 2)
    return np.tanh(2.2 * x * env(n, 0.001, d)) * 0.6
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t * 35); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env(n, 0.001, 0.18) + 0.3 * filt(rng.normal(0, 1, n), 'high', 3000) * env(n, 0.0005, 0.004)
    return np.tanh(2.5 * x) * 0.9
def b808(f0, f1, dur, glide=0.08):
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.where(t < glide, f0 * (f1 / f0) ** (t / glide), f1) if f0 != f1 else np.full(n, f1)
    f = f * (1 + 1.0 * np.exp(-t * 40))           # punchy pitch drop at the attack
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.003) * np.exp(-t / max(0.6, dur * 0.8))
    x = np.tanh(4.0 * x)                           # phonk distortion
    return filt(x, 'low', 2200) * 0.85
def clap():
    n = int(0.3 * SR); x = np.zeros(n)
    for k, o in enumerate([0, 0.011, 0.023]): seg = filt(rng.normal(0, 1, n), 'band', [900, 4000]) * env(n, 0.0005, 0.012 if k < 2 else 0.11); x[int(o * SR):] += seg[:n - int(o * SR)]
    return np.tanh(1.8 * x) * 0.55
def hat(d=0.03): n = int(0.12 * SR); return filt(rng.normal(0, 1, n), 'high', 7500) * env(n, 0.0005, d) * 0.15
def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n)
    out = np.zeros(n); seg = int(0.05 * SR)
    for i in range(0, n, seg):
        fc = 500 + 9000 * (i / n) ** 2; out[i:i + seg] = filt(x[i:i + seg], 'band', [fc * 0.7, min(fc * 1.3, 20000)])
    return out * (t / dur) ** 2 * 0.5
# ── patterns
RIFF = [[0, None, 0, 3, None, 5, 3, 0], [0, None, 0, 3, None, 7, 5, 3]]          # 8ths, semitones from A
BASS = [[(0, 1.5), (3, 0.5), (0, 1.0), (-2, 1.0)], [(0, 1.5), (5, 0.5), (3, 1.0), (-5, 1.0)]]   # (semi, beats)
A1 = 55.0
cow = np.zeros(N); drums = np.zeros(N); bass = np.zeros(N); fx = np.zeros(N)
DROP_BAR = 2; BREAK_BAR = 6
for b in range(NB):
    t0 = b * BAR; full = b >= DROP_BAR and b != BREAK_BAR
    for i, s in enumerate(RIFF[b % 2]):
        if s is not None: add(cow, cowbell(s - 9 + 12), t0 + i * BEAT / 2, 1.0)          # A5-ish register
    for i in range(16):                                                                # hats
        if b == 1 and i >= 14: continue                                                # leave the stop clean
        add(drums, hat(0.02 if i % 2 else 0.035), t0 + i * S16, 0.9 if i % 4 == 0 else 0.6)
    if b % 2 == 1 and b != 1:                                                          # 32nd roll into next bar
        for k in range(8): add(drums, hat(0.012), t0 + BAR - BEAT + k * BEAT / 8, 0.4 + 0.07 * k)
    if full:
        for kb in [0, 2.5]: add(drums, kick(), t0 + kb * BEAT, 1.0)
        add(drums, clap(), t0 + 2 * BEAT, 1.0)                                         # half-time clap on 3
        pos = 0.0; prev = None
        for semi, ln in BASS[b % 2]:
            f1 = A1 * 2 ** (semi / 12); f0 = prev if prev else f1
            add(bass, b808(f0, f1, ln * BEAT + 0.05), t0 + pos * BEAT, 1.0); prev = f1; pos += ln
# intro: filtered riff (lowpass opens), stop before the drop, riser into it; break filtered too
t = np.arange(N) / SR
def sweep(x, a, b, f0, f1):
    i, j = int(a * SR), int(b * SR); seg = x[i:j].copy(); out = np.zeros_like(seg); step = int(0.04 * SR)
    for k in range(0, len(seg), step):
        fc = f0 * (f1 / f0) ** (k / len(seg)); out[k:k + step] = filt(seg[k:k + step], 'low', fc, 1)
    x[i:j] = out
sweep(cow, 0, DROP_BAR * BAR, 700, 6000)
sweep(cow, BREAK_BAR * BAR, (BREAK_BAR + 1) * BAR, 900, 5000)
add(fx, riser(BAR * 1.0), DROP_BAR * BAR - BAR * 1.0 - 0.12, 0.8)
add(fx, riser(BAR * 0.9), (BREAK_BAR + 1) * BAR - BAR * 0.9, 0.7)
stop = (t >= DROP_BAR * BAR - 0.23) & (t < DROP_BAR * BAR)                            # dead air before the drop
for x in (cow, drums, fx): x[stop] *= 0.0
add(bass, b808(A1 * 2, A1, 2.2, 0.25), NB * BAR, 1.1)                                 # last big 808 dive
add(drums, kick(), NB * BAR, 1.0)
# sidechain: cowbell and hats dip under the kick
duck = np.ones(N)
for b in range(NB):
    if b >= DROP_BAR and b != BREAK_BAR:
        for kb in [0, 2.5]:
            i = int((b * BAR + kb * BEAT) * SR); L = int(0.18 * SR); duck[i:i + L] = np.minimum(duck[i:i + L], 0.35 + 0.65 * np.linspace(0, 1, L))
mix = 0.55 * cow * duck + 0.9 * drums + 0.95 * bass + 0.5 * fx
mix = np.tanh(1.4 * mix) / np.tanh(1.4)
mix = mix / np.max(np.abs(mix)) * 0.95
st = np.stack([mix, mix], 1)
# a little width on cowbell/hats via a short delay on the right channel
d = int(0.012 * SR); side = 0.25 * (cow * duck * 0.55 + drums * 0.2); st[d:, 1] += side[:-d]; st[:, 0] -= 0.0
sf.write('public/v26/phonk.wav', (st / np.max(np.abs(st)) * 0.95).astype(np.float32), SR)
print('phonk', round(DUR, 2), 's · drop at', round(DROP_BAR * BAR, 3), '· break', round(BREAK_BAR * BAR, 3), '· end hit', round(NB * BAR, 3))
