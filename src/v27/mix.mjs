// V27 «بادگیر» sound: two music themes with a silence before the twist, wind bed, foley on every visible event.
// node src/v27/mix.mjs <silent.mp4> <out-music.mp4> [<out-nomusic.mp4>]
import { execFileSync } from "node:child_process";

const [, , silent, outMusic, outNoMusic] = process.argv;
const A = (p) => `public/audio/sfx/${p}.wav`;
const F = (fr) => fr / 30;
const DUR = 630 / 30;

// peak time of a file (s): loudest 10 ms window
const peakCache = {};
function peak(file) {
  if (peakCache[file] != null) return peakCache[file];
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 });
  const a = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  let best = 0, bi = 0;
  for (let i = 0; i < a.length; i += 80) {
    let s = 0;
    for (let j = i; j < Math.min(a.length, i + 80); j++) s += a[j] * a[j];
    if (s > best) { best = s; bi = i; }
  }
  return (peakCache[file] = bi / 8000);
}
const dur = (file) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());

// [file, frame of the visible event, gain, mode] mode "peak" = align loudest point; "end" = file ends on the frame
const SFX = [
  [A("whoosh/swish-thin"), 6, 0.22], [A("whoosh/swish-thin"), 20, 0.18], [A("whoosh/swish-thin"), 34, 0.15],
  [A("pop/pop-1"), 27, 0.45], [A("ui/tick-002"), 29, 0.3], [A("ui/tick-002"), 31, 0.3], [A("ui/tick-002"), 33, 0.3],
  [A("impact/punchy-short"), 34, 0.5],
  [A("misc/spring-04"), 66, 0.3], [A("pop/pop-3"), 72, 0.35],
  [A("magic/sparkle"), 86, 0.28],
  [A("whoosh/fast-bright"), 104, 0.5],
  [A("misc/spring-07"), 146, 0.3], [A("impact/punch-medium-000"), 150, 0.45],
  [A("whoosh/cinematic"), 189, 0.45],
  [A("whoosh/soft-medium"), 246, 0.35],
  [A("water/bubble-02"), 288, 0.4], [A("pop/bubbles-cluster"), 300, 0.3],
  [A("whoosh/pass-by"), 331, 0.45],
  [A("magic/sparkle-rise"), 336, 0.3], [A("water/splash-09"), 350, 0.2],
  [A("ui/click-soft"), 382, 0.4],
  [A("whoosh/soft-short"), 416, 0.4],
  [A("foley/cloth-2"), 438, 0.45],
  [A("riser/noise-2s"), 496, 0.35, "end"],
  [A("misc/spring-05"), 494, 0.3], [A("impact/subdrop-punch"), 497, 0.65], [A("impact/soft-thump"), 497, 0.4],
  [A("whoosh/double"), 521, 0.45],
  [A("pop/pop-3"), 536, 0.3], [A("magic/sparkle"), 576, 0.3],
];

function build(withMusic, out, lufs) {
  const inputs = ["-i", silent, "-i", A("ambience/wind")];
  const parts = [];
  const labels = [];
  // wind: in with the badgir (128), gone when "the wind stops" (424→440)
  parts.push(`[1:a]aloop=loop=-1:size=2e9,atrim=0:${DUR},volume='0.32*min(1,max(0,(t-${F(124)})/0.8))*(1-min(1,max(0,(t-${F(424)})/${F(16)})))':eval=frame[wind]`);
  labels.push("[wind]");
  let idx = 2;
  if (withMusic) {
    inputs.push("-i", "public/audio/music/chiptune/sunny-afternoon.mp3", "-i", "public/audio/music/lofi/new-shoes.mp3");
    // theme A: 0 → fades to silence as the wind stops (≈14.1–14.7 s)
    parts.push(`[2:a]atrim=0:${F(446)},asetpts=PTS-STARTPTS,afade=t=out:st=${F(420)}:d=${F(446) - F(420)},volume=0.5[mA]`);
    // theme B: enters on the twist hit (16.6 s) to the end
    const b = F(497);
    parts.push(`[3:a]atrim=0:${DUR - b},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st=${DUR - b - 1.4}:d=1.4,volume=0.5,adelay=${Math.round(b * 1000)}|${Math.round(b * 1000)}[mB]`);
    labels.push("[mA]", "[mB]");
    idx = 4;
  }
  SFX.forEach(([file, fr, g, mode], i) => {
    inputs.push("-i", file);
    const off = mode === "end" ? dur(file) : peak(file);
    const ms = Math.max(0, Math.round((F(fr) - off) * 1000));
    parts.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${g},adelay=${ms}|${ms}[s${i}]`);
    labels.push(`[s${i}]`);
    idx++;
  });
  parts.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${DUR},loudnorm=I=${lufs}:TP=-1.5:LRA=11,alimiter=limit=0.8:level=disabled,aresample=48000[a]`);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", parts.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], { stdio: "inherit" });
  console.log("wrote", out);
}
build(true, outMusic, -14);
if (outNoMusic) build(false, outNoMusic, -19);
