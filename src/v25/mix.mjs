// V25 «طناب» sound: foley on every visible event + two music themes with a silence between them.
// node src/v25/mix.mjs <silent.mp4> <out-music.mp4> <out-nomusic.mp4>
import { execFileSync } from "node:child_process";

const [, , silent, outMusic, outNoMusic] = process.argv;
const A = (p) => `public/audio/sfx/${p}.wav`;
const L = (p) => `public/v25/sfx/${p}.wav`;
const F = (fr) => fr / 30;

// [file, frame of the visible event, gain, peak offset s]
const SFX = [
  // hook: tension, snip, rope falls
  [A("foley/creak-3"), 10, 0.55, 0.05], [A("foley/creak-3"), 32, 0.5, 0.05],
  [A("foley/knife-slice"), 46, 0.75, 0.08], [A("mechanical/metal-click"), 45, 0.5, 0.02],
  [A("foley/cloth-2"), 55, 0.6, 0.05], [A("foley/cloth-4"), 61, 0.6, 0.05], [A("impact/soft-thump"), 68, 0.55, 0.01],
  [A("foley-v09/marker"), 81, 0.45, 0.02], [A("whoosh/soft-long"), 105, 0.55, 0.573],
  // climb, labels lit (chalk ticks on each bolt)
  [L("chalk-tap"), 112, 0.6, 0], [A("foley/creak-3"), 150, 0.35, 0.05], [L("chalk-tap"), 248, 0.6, 0], [A("foley/creak-3"), 262, 0.35, 0.05], [L("chalk-tap"), 318, 0.6, 0],
  // slip + yank
  [A("whoosh/soft-short"), 332, 0.5, 0.184], [A("foley/stones-02"), 334, 0.7, 0.007], [A("foley/stones-02"), 344, 0.45, 0.007],
  [A("impact/classic-thud"), 349, 0.55, 0.007], [A("foley/creak-3"), 350, 0.7, 0.05], [A("body/heartbeat"), 360, 0.6, 0.005], [A("body/heartbeat"), 375, 0.5, 0.005],
  // bangle
  [A("magic/sparkle"), 410, 0.35, 0.565], [A("foley/bell-02"), 432, 0.35, 0.02], [A("whoosh/soft-medium"), 466, 0.5, 0.32],
  [A("foley/bell-02"), 497, 0.4, 0.02], [A("magic/sparkle"), 507, 0.3, 0.565],
  // to the top
  [A("whoosh/deep"), 541, 0.4, 0.371], [L("chalk-tap"), 580, 0.55, 0], [L("chalk-tap"), 606, 0.6, 0],
  [A("money/coins-handful"), LANDf(650), 0.5, 0.133], [A("money/coins-handful"), LANDf(662), 0.4, 0.133],
  [A("impact/classic-thud"), 676, 0.6, 0.007], [A("impact/soft-thump"), 692, 0.7, 0.011], [A("impact/classic-thud"), 692, 0.45, 0.007], [A("money/coin-drop"), 702, 0.3, 0.05],
  // the cut
  [A("riser/downlifter-short"), 742, 0.45, 0.098], [A("foley/cloth-4"), 745, 0.45, 0.05], [A("mechanical/metal-click"), 756, 0.45, 0.02],
  [A("foley/knife-slice"), 778, 0.9, 0.08], [A("mechanical/metal-click"), 777, 0.6, 0.02], [A("whoosh/soft-short"), 780, 0.45, 0.184],
  // her
  [A("foley/cloth-2"), 806, 0.6, 0.05], [A("foley/cloth-4"), 812, 0.6, 0.05], [A("impact/soft-thump"), 818, 0.5, 0.011],
  // her own cliff, throw, climb, final words
  [L("chalk-scrape"), 928, 0.5, 0], [L("chalk-scrape"), 950, 0.45, 0], [A("foley-v09/marker"), 971, 0.45, 0.02], [A("magic/sparkle"), 984, 0.35, 0.565],
  [A("whoosh/soft-medium"), 996, 0.55, 0.32], [A("mechanical/metal-click"), 1010, 0.6, 0.02], [A("foley/creak-3"), 1016, 0.55, 0.05],
  [A("foley/stones-02"), 1046, 0.3, 0.007], [A("foley/stones-02"), 1092, 0.3, 0.007], [A("foley/stones-02"), 1140, 0.3, 0.007],
  [L("chalk-squeak"), 1058, 0.3, 0], [L("chalk-squeak"), 1084, 0.3, 0], [L("chalk-squeak"), 1108, 0.3, 0],
];
function LANDf(f) {
  return f;
}

const DUR = 1170 / 30;
function build(withMusic, out, lufs) {
  const inputs = ["-i", silent, "-i", A("ambience/wind")];
  const parts = [];
  const labels = [];
  // wind bed: low, rises in the silence after the cut
  parts.push(`[1:a]aloop=loop=-1:size=2e9,atrim=0:${DUR},volume='if(between(t,${F(770)},${F(930)}),0.3,0.16)':eval=frame,afade=t=in:d=0.5[wind]`);
  labels.push("[wind]");
  let idx = 2;
  if (withMusic) {
    inputs.push("-i", "public/audio/music/sad/mixed-signals.mp3", "-i", "public/audio/music/lofi/something-in-the-air.mp3");
    // theme A: 0 → fades out as he looks down (≈24 s → 25.6 s)
    parts.push(`[2:a]atrim=0:${F(772)},asetpts=PTS-STARTPTS,afade=t=in:d=0.25,afade=t=out:st=${F(718)}:d=${F(772) - F(718)},volume=0.55[mA]`);
    // theme B: enters on her decision (30.5 s) to the end
    const bStart = F(915);
    parts.push(`[3:a]atrim=0:${DUR - bStart},asetpts=PTS-STARTPTS,afade=t=in:d=1.2,afade=t=out:st=${DUR - bStart - 1.6}:d=1.6,volume=0.5,adelay=${Math.round(bStart * 1000)}|${Math.round(bStart * 1000)}[mB]`);
    labels.push("[mA]", "[mB]");
    idx = 4;
  }
  SFX.forEach(([file, fr, g, peak], i) => {
    inputs.push("-i", file);
    const ms = Math.max(0, Math.round((F(fr) - peak) * 1000));
    parts.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${g},adelay=${ms}|${ms}[s${i}]`);
    labels.push(`[s${i}]`);
    idx++;
  });
  parts.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${DUR},loudnorm=I=${lufs}:TP=-1.5:LRA=11,alimiter=limit=0.72:level=disabled,aresample=48000[a]`);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", parts.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], { stdio: "inherit" });
  console.log("wrote", out);
}
build(true, outMusic, -14);
if (outNoMusic) build(false, outNoMusic, -19);
