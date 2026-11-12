// F21 mix: music bed (Earth, drop on the «۹۶» reveal) + effects on visible events → public/v21/mix.m4a
import { execFileSync } from "node:child_process";
const A = "public/audio/";
const fx = [
  // [file, event time (s), gain, peak offset (s)]
  ["sfx/whoosh/soft-short.wav", 0.05, 0.35, 0.184],
  ["sfx/pop/pop-1.wav", 1.57, 0.5, 0.002],
  ["sfx/whoosh/swish-thin.wav", 3.55, 0.4, 0.111],
  ["sfx/pop/pop-3.wav", 4.18, 0.4, 0.001],
  ["sfx/whoosh/fast-bright.wav", 7.05, 0.4, 0.111],
  ["sfx/impact/punchy-short.wav", 7.15, 0.45, 0.01],
  ["sfx/notification/error-buzz.wav", 8.67, 0.25, 0.132],
  ["sfx/notification/error-buzz.wav", 9.62, 0.25, 0.132],
  ["sfx/notification/error-buzz.wav", 10.52, 0.25, 0.132],
  ["sfx/whoosh/soft-short.wav", 12.0, 0.4, 0.184],
  ["sfx/pop/pop-1.wav", 13.24, 0.45, 0.002],
  ["sfx/whoosh/double.wav", 15.05, 0.4, 0.148],
  ["sfx/whoosh/swish-thin.wav", 18.65, 0.4, 0.111],
  ["sfx/pop/pop-3.wav", 19.24, 0.5, 0.001],
  ["sfx/riser/noise-2s.wav", 21.65, 0.35, 1.608],
  ["sfx/impact/cinematic-heavy.wav", 21.85, 0.55, 0.146],
  ["sfx/impact/punchy-short.wav", 23.0, 0.5, 0.01],
  ["sfx/misc/spring-04.wav", 24.35, 0.45, 0.028],
  ["sfx/whoosh/fast-bright.wav", 26.45, 0.4, 0.111],
  ["sfx/whoosh/soft-short.wav", 28.4, 0.35, 0.184],
  ["sfx/whoosh/double.wav", 30.45, 0.4, 0.148],
  ["sfx/impact/subdrop-short.wav", 35.65, 0.6, 0.002],
  ["sfx/notification/notify-ding.wav", 35.7, 0.4, 0.137],
  ["sfx/impact/glass-shimmer.wav", 36.9, 0.4, 0.476],
];
// counting ticks while the bags fill (21.85 → 23.0): one texture of 12 ticks
for (let i = 0; i < 12; i++) fx.push(["sfx/ui/tick-001.wav", 21.9 + i * 0.092, 0.35, 0.001]);
const END = 39.5, MOFF = 6.0;
const args = ["-y", "-loglevel", "error", "-ss", String(MOFF), "-t", String(END + 0.2), "-i", A + "music/upbeat/earth.mp3"];
fx.forEach(([f]) => args.push("-i", A + f));
// music: 0.55, dip before the reveal (silence before the surprise), drop back at 21.85, fade 37 → 39.5
const vol = "if(lt(t,20.7),0.55,if(lt(t,21.25),0.55-0.47*(t-20.7)/0.55,if(lt(t,21.83),0.08,if(lt(t,37),0.6,0.6*max(0,(39.5-t)/2.5)))))";
let fc = `[0:a]volume='${vol}':eval=frame,afade=t=in:d=0.05[m];`;
fx.forEach(([, t, g, pk], i) => { const d = Math.max(0, Math.round((t - pk) * 1000)); fc += `[${i + 1}:a]aresample=48000,volume=${g},adelay=${d}|${d}[e${i}];`; });
fc += `[m]${fx.map((_, i) => `[e${i}]`).join("")}amix=inputs=${fx.length + 1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.7:level=false:attack=1:release=40[out]`;
args.push("-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-t", String(END), "public/v21/mix.m4a");
execFileSync("ffmpeg", args, { stdio: "inherit" });
console.log("✓ public/v21/mix.m4a");
