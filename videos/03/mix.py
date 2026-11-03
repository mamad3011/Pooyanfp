#!/usr/bin/env python3
# V03 audio: music (Drama — HoliznaCC0) + effects on visible events + real engine recordings (Commons, CC BY 3.0) when present.
# Usage: python3 videos/03/mix.py out/v03-silent.mp4 out/v03-final.mp4
import os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = lambda p: os.path.join(ROOT, "public", p)
DUR = 73.0
MUSIC = A("audio/music/synthwave/drama.mp3")
CUT, BURST = 50.076, 50.7

# (event time, file, peak offset in file, gain, [trim start, trim length])
S = "audio/sfx/"
fx = [
    (0.00, S + "impact/cinematic-heavy.wav", 0.146, 0.9),
    (0.00, S + "impact/subdrop-long.wav", 0.002, 0.8),
    (4.151, S + "whoosh/fast-bright.wav", 0.111, 0.6),
    (8.321, S + "impact/cinematic-heavy.wav", 0.146, 0.75),
    (11.36, S + "impact/metallic.wav", 0.242, 0.55),
    (13.55, S + "impact/subdrop-long.wav", 0.002, 0.95),
    (13.55, S + "explosion/explosion.wav", 0.006, 0.45),
    (14.587, S + "whoosh/double.wav", 0.148, 0.55),
    (15.1, S + "mechanical/classic-ticks.wav", 0.0, 0.35),
    (19.2, S + "money/coins-handful.wav", 0.133, 0.6),
    (20.853, S + "whoosh/pass-by.wav", 0.473, 0.6),
    (25.4, S + "mechanical/clock-tick-tock.wav", 0.0, 0.45),
    (29.204, S + "impact/cinematic-heavy.wav", 0.146, 0.75),
    (31.289, S + "impact/subdrop-punch.wav", 0.002, 0.9),
    (33.374, S + "impact/cinematic-heavy.wav", 0.146, 0.75),
    (35.459, S + "whoosh/pass-by.wav", 0.473, 0.55),
    (37.36, S + "glitch/short-2.wav", 0.025, 0.5),
    (39.64, S + "riser/downlifter-dark.wav", 0.055, 0.6),
    (41.725, S + "impact/metallic.wav", 0.242, 0.7),
    (41.725, S + "glitch/long.wav", 0.714, 0.35),
    (43.81, S + "whoosh/fast-bright.wav", 0.111, 0.55),
    (47.11, S + "impact/subdrop-long.wav", 0.002, 0.9),
    (47.98, S + "body/heartbeat-fast.wav", 0.005, 0.7),
    (CUT - 0.02, S + "riser/tonal-3s.wav", 2.426, 0.5),
    (BURST, S + "explosion/explosion.wav", 0.006, 1.0),
    (BURST, S + "impact/subdrop-long.wav", 0.002, 1.0),
    (BURST, S + "impact/glass-heavy-003.wav", 0.001, 0.8),
    (BURST + 0.05, S + "impact/metallic.wav", 0.242, 0.6),
    (54.30, S + "impact/metal-heavy-002.wav", 0.002, 0.5),
    (58.417, S + "impact/subdrop-punch.wav", 0.002, 0.8),
    (62.598, S + "whoosh/soft-medium.wav", 0.32, 0.45),
    (64.683, S + "impact/subdrop-punch.wav", 0.002, 0.8),
    (66.768, S + "whoosh/double.wav", 0.148, 0.5),
    (68.37, S + "camera/shutter-dslr.wav", 0.005, 0.5),
    (70.939, S + "impact/subdrop-long.wav", 0.002, 0.85),
]
# real engine & tyre recordings (archive.org, Public Domain Mark; screech: Pixabay licence via floraphonic)
# (event time, file, start-in-file, length, gain, fade-out)
V = "v03/sfx/"
eng = [
    (0.00, V + "viper-2.mp3", 0.25, 2.6, 0.75, 0.6),
    (29.204, V + "viper-2.mp3", 1.0, 2.0, 0.8, 0.4),
    (33.374, V + "bmw-v10.mp3", 0.0, 2.0, 0.6, 0.4),
    (35.459, V + "audi-v10.ogg", 1.8, 2.2, 0.55, 0.6),
    (43.81, V + "gallardo.mp3", 0.3, 3.3, 0.7, 0.4),
    (45.2, V + "screech-6.mp3", 0.0, 0.9, 0.45, 0.2),
    (47.981, V + "viper-2.mp3", 0.1, 2.09, 0.8, 0.02),
    (48.6, V + "bmw-v10.mp3", 1.6, 1.47, 0.5, 0.02),
    (49.55, V + "screech-5.mp3", 0.0, 0.52, 0.6, 0.02),
    (64.683, V + "viper-2.mp3", 2.0, 2.0, 0.55, 0.6),
    (70.939, V + "viper-2.mp3", 0.25, 2.0, 0.7, 0.8),
    # throttle blips, drifts & donuts on the real footage
    (1.2, V + "screech-5.mp3", 0.0, 1.1, 0.4, 0.3),          # hook: donut smoke
    (2.1, V + "screech-6.mp3", 0.0, 0.9, 0.35, 0.3),
    (2.6, V + "viper-1.ogg", 0.5, 1.5, 0.55, 0.6),            # hook: throttle stab
    (14.587, V + "viper-1.ogg", 1.0, 2.6, 0.45, 0.8),         # fund: donut in the crowd
    (15.0, V + "screech-5.mp3", 0.0, 1.1, 0.3, 0.3),
    (15.9, V + "screech-5.mp3", 0.0, 1.1, 0.28, 0.4),
    (31.289, V + "screech-6.mp3", 0.0, 0.9, 0.5, 0.3),        # spec: drift & smoke
    (31.35, V + "audi-v10.ogg", 0.4, 1.8, 0.5, 0.5),
    (44.3, V + "screech-5.mp3", 0.0, 1.1, 0.4, 0.3),          # lap: drift by the barrier
    (58.417, V + "viper-1.ogg", 0.3, 2.4, 0.6, 0.8),          # legend: donut with spectators
    (58.6, V + "screech-5.mp3", 0.0, 1.1, 0.4, 0.3),
    (59.5, V + "screech-6.mp3", 0.0, 0.9, 0.35, 0.3),
    (60.4, V + "screech-5.mp3", 0.0, 1.1, 0.3, 0.4),
]

def main(vin, vout):
    inputs = ["-i", vin, "-i", MUSIC]
    parts = []
    # music: full bed, cut to silence at the burst, back in the track's own break, fade out at the end
    parts.append(
        f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,"
        f"volume='if(between(t,{CUT},{BURST+0.9}),0,if(between(t,{BURST+0.9},{BURST+2.4}),(t-{BURST+0.9})/1.5,1))':eval=frame,"
        f"afade=t=out:st={DUR-2.2}:d=2.2,volume=0.85[mus]"
    )
    labels = ["[mus]"]
    n = 2
    for i, (t, f, peak, g) in enumerate(fx):
        inputs += ["-i", A(f)]
        start = max(0.0, t - peak)
        ms = int(start * 1000)
        parts.append(f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g},adelay={ms}|{ms}[f{i}]")
        labels.append(f"[f{i}]"); n += 1
    for j, (t, f, s0, ln, g, fo) in enumerate(eng):
        inputs += ["-i", A(f)]
        ms = int(t * 1000)
        parts.append(f"[{n}:a]atrim={s0}:{s0+ln},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.03,afade=t=out:st={ln-fo}:d={fo},volume={g},adelay={ms}|{ms}[e{j}]")
        labels.append(f"[e{j}]"); n += 1
    # ear ring after the burst
    ms = int((BURST + 0.15) * 1000)
    parts.append(f"sine=f=3700:d=3.2:sample_rate=48000,aformat=channel_layouts=stereo,volume=0.05,afade=t=in:d=0.2,afade=t=out:st=1.2:d=2.0,adelay={ms}|{ms}[ring]")
    labels.append("[ring]")
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{DUR},volume='if(between(t,{CUT+0.01},{BURST-0.02}),0,1)':eval=frame,alimiter=limit=0.84,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", vout]
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
