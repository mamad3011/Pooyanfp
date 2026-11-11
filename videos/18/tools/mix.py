# V18 mix: Hard Mode (CC0, 100 BPM) placed so its drop lands at 7.0 s; reference-style pre-drop built by hand:
# intro + synthesized V10 burnout (0–4.2) → bass stutter (4.2–5.0) → high-pass sweep riser, bass gone (5.0–6.88) →
# 0.12 s of silence → DROP. Beat hits and engine blips on the visual hits. Loud and dense (−14 LUFS, small LRA).
import numpy as np, soundfile as sf, subprocess, sys
from scipy.signal import butter, sosfilt
R = "/home/user/Pooyanfp/"; SR = 48000; DUR = 18.6; N = int(DUR * SR)
def load(f):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f, "-ac", "2", "-ar", str(SR), "/tmp/_m.wav"], check=True)
    a, _ = sf.read("/tmp/_m.wav"); return a
def at(buf, x, t, g_db):
    i = int(t * SR); x = x[: max(0, min(len(x), N - i))]; buf[i:i + len(x)] += x * 10 ** (g_db / 20)
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x, axis=0)
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x, axis=0)
NOMUSIC = "--nomusic" in sys.argv
mus = load(R + "public/audio/music/hiphop/hard-mode.mp3")
off = 9.588 - 7.0
m = mus[int(off * SR): int(off * SR) + N].copy()
t = np.arange(len(m)) / SR
# stutter 4.2–5.0: three chops
gate = np.ones(len(m))
for a0 in (4.2, 4.47, 4.74):
    gate[(t >= a0 + 0.13) & (t < a0 + 0.27)] = 0.08
# sweep 5.0–6.88: high-pass rising 150 → 2200 Hz, in 0.1 s blocks
out = m * gate[:, None]
for k in range(19):
    a0 = 5.0 + k * 0.1; i0, i1 = int(a0 * SR), int(min(a0 + 0.1, 6.88) * SR)
    fc = 150 * (2200 / 150) ** (k / 18)
    out[i0:i1] = hp(m[i0 - 2400:i1], fc)[2400:] * (0.8 + 0.4 * k / 18)
out[int(6.88 * SR):int(7.0 * SR)] = 0                       # the held breath before the drop
out[:int(4.2 * SR)] = lp(out[:int(4.2 * SR)], 2500) * 0.8    # intro sits under the engine
music = out * (0 if NOMUSIC else 1)
bed = np.zeros((N, 2)); bed[:len(music)] += music * 10 ** (-3 / 20)
S = R + "public/audio/sfx/"; V = R + "public/v18/sfx/"
def mono(f): a = load(f); return a
fx = np.zeros((N, 2))
at(fx, mono(V + "burnout.wav"), 0.0, -11)
at(fx, mono(V + "idle.wav"), 4.6, -13)
at(fx, mono(S + "riser/tension-4s.wav")[: int(2.3 * SR)], 4.6, -10)
at(fx, mono(S + "impact/subdrop-long.wav"), 7.0, -2)
at(fx, mono(S + "impact/cinematic-heavy.wav"), 7.0, -5)
at(fx, mono(V + "blip.wav"), 7.05, -12)
at(fx, mono(S + "impact/punch-medium-001.wav"), 8.2, -6)
at(fx, mono(V + "pull.wav"), 9.4, -10)
at(fx, mono(S + "impact/punch-medium-002.wav"), 10.6, -6)
at(fx, mono(S + "mechanical/clock-tick-tock.wav")[: int(0.8 * SR)], 10.65, -14)
at(fx, mono(S + "riser/quick-1s.wav"), 11.2, -9)
at(fx, mono(S + "transition/whoosh-hit-1.wav"), 12.1, -6)
for k in range(6):
    at(fx, mono(S + "impact/punchy-short.wav"), 12.4 + k * 0.6, -9)
at(fx, mono(V + "blip.wav"), 13.6, -15); at(fx, mono(V + "blip.wav"), 14.8, -15)
at(fx, mono(S + "impact/subdrop-punch.wav"), 15.6, -5)
at(fx, mono(V + "burnout.wav")[: int(1.2 * SR)], 17.4, -15)
mix = bed + fx
sf.write("/tmp/_mix.wav", np.clip(mix, -4, 4).astype(np.float32), SR)
OUT = R + ("out/v18/mix_nomusic.wav" if NOMUSIC else "out/v18/mix.wav")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "/tmp/_mix.wav", "-af",
                "acompressor=threshold=-18dB:ratio=3:attack=5:release=80:makeup=3,alimiter=limit=0.85,loudnorm=I=-14:TP=-1.5:LRA=5",
                "-ar", "48000", "-c:a", "pcm_s16le", OUT], check=True)
print("mix ok", OUT)
