#!/usr/bin/env python
"""«نصفِ راه» score: event-driven, synthesized with numpy (instruments from the lowpoly-island demo, MIT)."""
import json
import os

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DUR = 23.5
N = int(round(DUR * SR))
BEAT = 0.625
BAR = 2.5
G0 = 0.0
SIL0, SIL1 = 13.45, 13.75
FADE_SIL = 0.03
SPLIT = 99.0
RNG = np.random.default_rng(20260925)

CHORDS = ["D", "Bm", "G", "A", "D", "Bm", "G", "D", "D", "Bm", "D", "A",
          "D", "Bm", "G", "D", "D", "D"]
TRIAD = {"D": (62, 66, 69), "Bm": (59, 62, 66), "G": (55, 59, 62), "A": (57, 61, 64),
         "Asus4": (57, 62, 64)}
ROOT_BASS = {"D": 38, "Bm": 47, "G": 43, "A": 45, "Asus4": 45}
PAD_VOICING = {"D": (57, 62, 66), "Bm": (59, 62, 66), "G": (59, 62, 67),
               "A": (57, 61, 64), "Asus4": (57, 62, 64)}

NOTES_LOG = []


def m2f(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def log(t, typ, midi, inst, src="event"):
    NOTES_LOG.append({"t": round(float(t), 5), "type": typ,
                      "midi": None if midi is None else int(midi),
                      "instrument": inst, "src": src})


def harmony(t):
    """Chord at time t (half-bar resolution where the arrangement refines the given map)."""
    if t < G0:
        return "D"
    n = int((t - G0) // BAR)
    n = min(n, len(CHORDS) - 1)
    pos = (t - G0) - n * BAR
    # Day groove refinement: the island-complete chord hit at 21.25 is D major,
    # so bar 6 is played D|G and bar 7 D|A (turnaround into the dusk D at 26.25).
    if n == 6:
        return "D" if pos < BAR / 2 else "G"
    if n == 7:
        return "D" if pos < BAR / 2 else "A"
    if n == 11:
        return "Asus4" if t < 36.0 else "A"
    return CHORDS[n]


# ---------------------------------------------------------------- DSP helpers
def lp(x, fc, order=2, zero_phase=False):
    sos = butter(order, fc, "lowpass", fs=SR, output="sos")
    return sosfiltfilt(sos, x, axis=-1) if zero_phase else sosfilt(sos, x, axis=-1)


def hp(x, fc, order=2, zero_phase=False):
    sos = butter(order, fc, "highpass", fs=SR, output="sos")
    return sosfiltfilt(sos, x, axis=-1) if zero_phase else sosfilt(sos, x, axis=-1)


def bp(x, f1, f2, order=2, zero_phase=False):
    sos = butter(order, [f1, f2], "bandpass", fs=SR, output="sos")
    return sosfiltfilt(sos, x, axis=-1) if zero_phase else sosfilt(sos, x, axis=-1)


def tarr(dur):
    return np.arange(int(dur * SR)) / SR


def auto(points, n=N):
    """Piecewise-linear automation from [(t, value), ...]."""
    ts = np.array([p[0] for p in points]) * SR
    vs = np.array([p[1] for p in points], dtype=float)
    return np.interp(np.arange(n), ts, vs)


def soft_attack(t, att):
    return 1.0 - np.exp(-t / max(att, 1e-5))


def partial_gain(fr):
    """Tame partials above ~6 kHz (no harsh highs) and drop those near Nyquist."""
    if fr > SR * 0.45:
        return 0.0
    return 1.0 if fr < 6000 else (6000.0 / fr) ** 1.6


def noise_burst(dur, f1, f2, tau, seed_amp=1.0):
    t = tarr(dur)
    nz = RNG.standard_normal(len(t))
    nz = bp(nz, f1, min(f2, SR * 0.45))
    return nz * np.exp(-t / tau) * soft_attack(t, 0.0004) * seed_amp


def modal(f, ratios, amps, taus, dur, att=0.002, beat=0.0):
    t = tarr(dur)
    y = np.zeros_like(t)
    for r, a, tau in zip(ratios, amps, taus):
        fr = f * r
        g = partial_gain(fr) * a
        if g <= 0:
            continue
        ph = RNG.uniform(0, 2 * np.pi) * 0  # zero phase: deterministic, clean sine onset
        env = np.exp(-t / tau)
        if beat > 0:
            y += 0.5 * g * env * (np.sin(2 * np.pi * (fr - beat) * t + ph) +
                                  np.sin(2 * np.pi * (fr + beat) * t + ph))
        else:
            y += g * env * np.sin(2 * np.pi * fr * t + ph)
    return y * soft_attack(t, att)


# ---------------------------------------------------------------- instruments
def kalimba(m, v=0.7, tail=1.0, bright=1.0):
    f = m2f(m)
    tau0 = np.clip(1.5 * (440.0 / f) ** 0.35, 0.5, 2.4) * tail
    b = (0.55 + 0.6 * v) * bright
    dur = min(6 * tau0, 9.0)
    y = modal(f, [1.0, 5.4, 12.6], [1.0, 0.26 * b, 0.07 * b], [tau0, 0.16, 0.045], dur, att=0.0018)
    # tiny warm doubling of the tine (slow beating)
    t = tarr(dur)
    y += 0.12 * np.sin(2 * np.pi * f * 1.0012 * t) * np.exp(-t / (tau0 * 0.8)) * soft_attack(t, 0.004)
    # soft attack click
    c = noise_burst(0.012, 1800, 5200, 0.0025, 0.08 * b)
    y[:len(c)] += c
    return y * (v ** 1.1)


def marimba(m, v=0.7, tau_scale=1.0, bright=1.0):
    f = m2f(m)
    tau0 = np.clip(0.55 * (440.0 / f) ** 0.5, 0.22, 1.6) * tau_scale
    b = (0.5 + 0.7 * v) * bright
    dur = min(6 * tau0, 8.0)
    y = modal(f, [1.0, 3.9, 9.2, 2.0], [1.0, 0.38 * b, 0.10 * b, 0.05],
              [tau0, tau0 * 0.16, 0.022, tau0 * 0.5], dur,
              att=0.0022 if f > 200 else 0.0035)
    # soft mallet thump
    c = noise_burst(0.02, 150, 1600, 0.004, 0.06 * b)
    y[:len(c)] += c
    return y * (v ** 1.1)


def woodblock(m, v=0.7):
    f = m2f(m)
    y = modal(f, [1.0, 2.61, 4.3, 6.9], [1.0, 0.5, 0.45, 0.15], [0.055, 0.03, 0.02, 0.01],
              0.35, att=0.0006)
    c = noise_burst(0.02, 1200, 4000, 0.003, 0.25)
    y[:len(c)] += c
    return y * v


BELL_R = [0.56, 0.92, 1.19, 1.71, 2.0, 2.74, 3.0, 3.76, 4.07]
BELL_A = [0.30, 0.16, 0.26, 0.10, 1.00, 0.22, 0.42, 0.12, 0.28]
BELL_T = [7.0, 4.5, 3.6, 2.2, 3.2, 1.5, 1.8, 0.85, 1.0]


def bell(m, v=0.8, decay=1.0, warm=0.0):
    f = m2f(m)
    taus = [x * decay for x in BELL_T]
    amps = list(BELL_A)
    amps[0] *= (1 + warm)       # hum
    amps[2] *= (1 + 0.5 * warm)
    dur = min(max(taus) * 1.3, 9.5)
    y = modal(f, BELL_R, amps, taus, dur, att=0.0012, beat=0.35)
    c = noise_burst(0.02, 2500, 9000, 0.002, 0.10)
    y[:len(c)] += c
    return y * v


def glass(m, v=0.5, dur=1.6):
    f = m2f(m)
    y = modal(f, [1.0, 2.76, 5.4], [1.0, 0.3, 0.08], [0.55, 0.2, 0.06], dur, att=0.0008)
    return y * v


def sub_sine(m, v=0.5, dur=2.5, att=0.02, tau=1.2):
    t = tarr(dur)
    return v * np.sin(2 * np.pi * m2f(m) * t) * np.exp(-t / tau) * soft_attack(t, att)


def bloom_swell(m, v=0.2, dur=2.5):
    """Short soft sine-cluster swell (fifth + octave) — the 'bloom' of big events."""
    t = tarr(dur)
    env = (1 - np.exp(-t / 0.18)) * np.exp(-t / 0.9)
    y = sum(a * np.sin(2 * np.pi * m2f(m + k) * t) for k, a in ((12, 1.0), (19, 0.6), (24, 0.35)))
    return v * env * y


_SHAKER_BUF = None


def shaker(v=0.3):
    global _SHAKER_BUF
    if _SHAKER_BUF is None:
        _SHAKER_BUF = bp(RNG.standard_normal(SR * 2), 3800, 8200, order=2)
    n = int(0.09 * SR)
    o = int(RNG.integers(0, len(_SHAKER_BUF) - n))
    t = np.arange(n) / SR
    env = soft_attack(t, 0.006) * np.exp(-t / 0.028)
    return _SHAKER_BUF[o:o + n] * env * v


def kick(v=0.5):
    t = tarr(0.7)
    f = 55 + 55 * np.exp(-t / 0.025)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.22) * soft_attack(t, 0.002)
    return y * v


def noise_swell(dur=2.5, v=0.05):
    """Soft 'air' after the ignite hit: decays, never builds into the silence."""
    t = tarr(dur)
    nz = bp(RNG.standard_normal(len(t)), 2500, 7000)
    env = soft_attack(t, 0.12) * np.exp(-t / 0.7)
    return nz * env * v


def polyblep_saw(freq):
    dt = freq / SR
    ph = np.cumsum(dt) % 1.0
    y = 2 * ph - 1
    m1 = ph < dt
    x = ph[m1] / dt[m1]
    y[m1] -= x + x - x * x - 1
    m2 = ph > 1 - dt
    x = (ph[m2] - 1) / dt[m2]
    y[m2] -= x * x + x + x + 1
    return y


def pad_note(m, dur, att=0.5, rel=1.0):
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    env = np.ones(n)
    a = t < att
    env[a] = 0.5 - 0.5 * np.cos(np.pi * t[a] / att)
    r = t > dur
    env[r] = 0.5 + 0.5 * np.cos(np.pi * np.minimum((t[r] - dur) / rel, 1.0))
    f = m2f(m)
    out = np.zeros((2, n))
    dets = [(-8.0, 0.0, 7.0), (-6.0, 1.5, 9.0)]
    for ch in range(2):
        for d in dets[ch]:
            rate = RNG.uniform(0.12, 0.33)
            lfo = 3.0 * np.sin(2 * np.pi * rate * t + RNG.uniform(0, 6.28))
            fr = f * 2 ** ((d + lfo) / 1200.0)
            out[ch] += polyblep_saw(fr)
    return out * env / 3.0


# ---------------------------------------------------------------- buses
class Bus:
    def __init__(self, name):
        self.name = name
        self.dry = {w: np.zeros((2, N)) for w in ("pre", "post")}
        self.send = {w: np.zeros((2, N)) for w in ("pre", "post")}
        self.drycheck = np.zeros(N)   # dry mono reference (melody only)

    def place(self, sig, t, gain=1.0, pan=0.0, send=0.2, dry=1.0, check=True):
        world = "pre" if t < SPLIT else "post"
        i0 = int(round(t * SR))
        if sig.ndim == 1:
            sig = sig[None, :]
            th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
            g2 = np.array([[np.cos(th)], [np.sin(th)]]) * np.sqrt(2)
            st = g2 * sig
        else:
            st = sig
        n = min(st.shape[1], N - i0)
        if n <= 0:
            return
        seg = st[:, :n] * gain
        self.dry[world][:, i0:i0 + n] += seg * dry
        self.send[world][:, i0:i0 + n] += seg * send
        if check:
            self.drycheck[i0:i0 + n] += seg.mean(axis=0) * dry


def make_ir(rt=1.8, length=2.6):
    n = int(length * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(7)
    ir = np.zeros((2, n))
    pre = int(0.014 * SR)
    for ch in range(2):
        nz = rng.standard_normal(n)
        lo = lp(nz, 2600, order=2)
        hi = nz - lo
        e = lo * np.exp(-6.91 * t / rt) + 0.45 * hi * np.exp(-6.91 * t / (rt * 0.4))
        e *= soft_attack(t, 0.012)
        ir[ch, pre:] = e[:n - pre]
        # a few early reflections
        for k in range(6):
            d = int(rng.uniform(0.006, 0.045) * SR)
            ir[ch, d] += rng.uniform(0.2, 0.5) * (1 if rng.random() > 0.5 else -1)
    ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
    return ir


IR = make_ir()


def reverb(x):
    out = np.zeros_like(x)
    for ch in range(2):
        out[ch] = fftconvolve(x[ch], IR[ch])[:N]
    out = hp(out, 170, order=2)
    out = lp(out, 7500, order=2)
    return out



# ---------------------------------------------------------------- «نصفِ راه» score (instruments above: from the library's lowpoly-island demo, MIT)
# 96 BPM, D major pentatonic. The picture writes the melody: every tile that rises is a note (hers kalimba high, his marimba low),
# the middle tile is both voices + a bell, the blooms are a cascade that resolves on D. Silence 1: mallets stop when she stops
# (2.75 s, pad only); silence 2: digital zero on the music bus just before the middle tile (13.45–13.75 s).
def main():
    E = json.load(open(os.path.join(HERE, "..", "events.json")))
    ev = E["ev"]
    mel, back, perc = Bus("melody"), Bus("backing"), Bus("perc")
    # pad: one chord per bar (2.5 s), voiced low and soft
    bars = ["D", "Bm", "G", "A", "D", "Bm", "G", "D", "D", "D"]
    for i, ch in enumerate(bars):
        t0 = i * BAR
        if t0 >= DUR - .5: break
        g = 0.05 if i != 5 else 0.035
        for m in PAD_VOICING[ch]:
            back.place(lp(pad_note(m, BAR + .05, att=.6, rel=1.2), 2400), t0, gain=g, send=.5, check=False)
        back.place(sub_sine(ROOT_BASS[ch], v=.12, dur=BAR + .5, att=.3, tau=2.0), t0, gain=1, send=.1, check=False)
    # the bell motif: one D5 at the start, echoed at the end
    mel.place(bell(74, v=.5, decay=.9), 0.02, gain=.5, send=.5)
    mel.place(bell(74, v=.45, decay=1.1, warm=.4), 21.25, gain=.5, send=.6)
    # event notes
    for e in ev:
        t, ty = e["t"], e["type"]
        if ty == "rise":
            n = e["note"]
            if e["who"] == "g": mel.place(kalimba(n, v=.78), t, gain=.55, pan=-.25, send=.35); log(t, ty, n, "kalimba")
            elif e["who"] == "b": mel.place(marimba(n, v=.85), t, gain=.7, pan=.25, send=.3); log(t, ty, n, "marimba")
            else:
                for m, inst in ((50, marimba), (62, marimba), (74, kalimba), (86, kalimba)):
                    mel.place(inst(m, v=.8), t, gain=.5, send=.45); log(t, ty, m, inst.__name__)
                mel.place(bell(74, v=.6, warm=.5), t, gain=.45, send=.6)
                back.place(bloom_swell(50, v=.25), t, gain=1, send=.6, check=False)
        elif ty == "pop" and e.get("note"):
            n = e["note"]
            mel.place(kalimba(n, v=.6, tail=.8), t, gain=.42, pan=float(np.sin(t * 3)) * .4, send=.4); log(t, ty, n, "kalimba")
            if e.get("kind") == "lamp": mel.place(glass(n + 12, v=.25), t, gain=.5, send=.5)
    # ostinato: soft marimba eighths during the duet (7.5–12.5 s), thinned to one voice in the breath (12.5–13.45)
    pat = [50, 57, 62, 57]
    for i in range(int((12.5 - 7.5) / (BEAT / 2))):
        t = 7.5 + i * BEAT / 2
        back.place(marimba(pat[i % 4] if t < 10 else [50, 57, 62, 64][i % 4], v=.35, tau_scale=.6), t, gain=.32, send=.25, check=False)
    for i in range(3):
        back.place(marimba(57, v=.25, tau_scale=.7), 12.5 + i * BEAT, gain=.25, send=.3, check=False)
    # after the middle tile: light shaker + soft kick under the blooms (13.75–20 s)
    for i in range(int((20.0 - 13.75) / (BEAT / 2))):
        t = 13.75 + i * BEAT / 2
        perc.place(shaker(.22 if i % 2 else .14), t, gain=1, send=.1, check=False)
        if i % 4 == 0 and t < 19.4: perc.place(kick(.35), t, gain=1, send=.05, check=False)
    # final chord on D, long tail
    for m in (50, 57, 62, 66, 69):
        back.place(lp(pad_note(m, 2.2, att=.4, rel=1.6), 2600), 20.0, gain=.05, send=.6, check=False)
    mel.place(marimba(50, v=.7, tau_scale=1.4), 20.0, gain=.5, send=.4)
    # sum + reverb
    out = np.zeros((2, N))
    for B in (mel, back, perc):
        d = B.dry["pre"] + B.dry["post"]; s = B.send["pre"] + B.send["post"]
        out += d + reverb(s) * .55
    # silences: the mallets stop when she stops (pad only), and digital zero right before the middle tile
    tt = np.arange(N) / SR
    gate = np.ones(N)
    gate[(tt >= SIL0) & (tt < SIL1)] = 0.0
    k = int(FADE_SIL * SR); a0 = int(SIL0 * SR)
    gate[a0 - k:a0] = np.linspace(1, 0, k)
    out *= gate
    pk = np.abs(out).max(); out = out / pk * 10 ** (-3 / 20)
    sf.write(os.path.join(HERE, "score.wav"), out.T.astype(np.float32), SR, subtype="PCM_24")
    json.dump({"notes": NOTES_LOG}, open(os.path.join(HERE, "score.json"), "w"), indent=1)
    print("score.wav", round(DUR, 2), "s, notes:", len(NOTES_LOG))


if __name__ == "__main__":
    main()
