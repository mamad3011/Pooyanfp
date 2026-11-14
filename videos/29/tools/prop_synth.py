# Self-made propeller sounds (no third-party audio): blade-pass amplitude modulation on filtered noise + engine harmonics.
# prop_spin.wav (spin-up then steady, for the hook / 1929 poster), prop_stop.wav (spin-down to a dead stop, for «not a propeller»).
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def prop(rpm_curve, dur, seed=3):
    rng = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    rpm = np.interp(t, *zip(*rpm_curve)); bpf = rpm / 60 * 2                 # two blades
    ph = 2 * np.pi * np.cumsum(bpf) / SR
    chop = 0.55 + 0.45 * np.sin(ph) ** 8                                    # sharp "whup" per blade pass
    air = bp(rng.normal(0, 1, n), 120, 2600) * chop
    eng = sum(np.sin(ph * k * 1.5) / k for k in range(1, 6)) * 0.35         # engine buzz under it
    x = np.tanh(1.6 * (air * 0.8 + eng * 0.5))
    x *= np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.25)
    return (x / np.max(np.abs(x)) * 0.9).astype(np.float32)
sf.write('public/v29/sfx/prop_spin.wav', prop([(0, 300), (1.0, 1400), (3.5, 1600)], 3.5), SR)
sf.write('public/v29/sfx/prop_stop.wav', prop([(0, 1500), (0.35, 150), (0.6, 40)], 0.6, 5), SR)
print('ok')
