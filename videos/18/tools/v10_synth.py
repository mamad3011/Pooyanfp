# Self-made V10 engine + tyre-smoke sounds (no third-party audio): firing pulses at rpm/60*5 Hz with uneven
# cylinder amplitudes, combustion noise, exhaust resonance and soft-clip → public/v18/sfx/*.wav
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def engine(rpm_curve, dur, seed=1):
    rng = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    rpm = np.interp(t, *zip(*rpm_curve)); f = rpm / 60 * 5          # V10 four-stroke: 5 firings per rev
    ph = np.cumsum(f) / SR; k = np.floor(ph).astype(int); frac = ph - k
    cyl = np.array([1.0, .82, .95, .76, .9, .86, .99, .79, .92, .84])[k % 10]
    pulse = cyl * np.exp(-frac * 9) * (1 - np.exp(-frac * 120))   # sharp attack, quick decay per firing
    x = pulse - pulse.mean()
    noise = rng.normal(0, 1, n) * (0.25 + 0.5 * (rpm / 8250))
    x = x + 0.12 * bp(noise, 300, 3000) * pulse
    load = np.clip(np.gradient(rpm) * SR / 9000, 0, 1)             # more bite while revving up
    body = bp(x, 40, 900) * 1.0 + bp(x, 900, 4000) * (0.35 + 0.6 * load)
    y = np.tanh(body * 3.2)
    y = lp(y, 7000)
    return y / np.max(np.abs(y)) * 0.9
# 1) burnout: rev-limited scream with bounces (hook 0–4.2 s)
curve = [(0, 3200), (0.25, 7600), (0.6, 8100), (0.9, 7400), (1.2, 8200), (1.6, 7700), (2.0, 8250), (2.4, 7600), (2.8, 8200), (3.2, 7800), (3.7, 8250), (4.2, 6000)]
e = engine(curve, 4.3)
rng = np.random.default_rng(5); n = len(e)
screech = bp(rng.normal(0, 1, n), 1500, 3800, 4) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 7))
burn = 0.8 * e + 0.25 * screech / np.max(np.abs(screech))
fade = np.minimum(1, np.arange(n) / (0.04 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.3 * SR))
sf.write('public/v18/sfx/burnout.wav', (burn * fade / np.max(np.abs(burn)) * 0.9).astype(np.float32), SR)
# 2) single rev blip (for beats)
b = engine([(0, 1500), (0.12, 8250), (0.5, 3500), (1.0, 1500)], 1.0, 2)
sf.write('public/v18/sfx/blip.wav', (b * np.minimum(1, (len(b) - np.arange(len(b))) / (0.2 * SR))).astype(np.float32), SR)
# 3) idle rumble (build section, low and menacing)
i = engine([(0, 950), (2.5, 1000)], 2.5, 3)
sf.write('public/v18/sfx/idle.wav', (lp(i, 1200) * 0.9).astype(np.float32), SR)
# 4) flat-out pull to the limiter (for «8250»)
p = engine([(0, 3000), (1.1, 8250), (1.3, 8100), (1.5, 8250), (1.8, 6000)], 1.8, 4)
sf.write('public/v18/sfx/pull.wav', p.astype(np.float32), SR)
print('ok')
