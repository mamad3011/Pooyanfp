// ذهن‌آباد ۱ sound: lofi bed + foley on every visible event.  node src/zehn/mix01.mjs <silent> <out> [<out-nomusic>]
import { execFileSync } from "node:child_process";
const [, , silent, out, outNo] = process.argv;
const A = (p) => `public/audio/sfx/${p}.wav`;
const F = (fr) => fr / 30;
const DUR = 330 / 30;
const steps = (list, g) => list.map((fr, i) => [A(`footsteps/concrete-00${[0, 2, 4][i % 3]}`), fr, g, 0.001]);
const SFX = [
  ...steps([8, 23, 38, 53], 0.55),
  [A("impact/soft-thump"), 90, 0.45, 0.011],
  [A("foley-v09/marker"), 101, 0.4, 0.02], [A("ui/click-soft"), 118, 0.45, 0.001], [A("pop/pop-1"), 141, 0.4, 0.002],
  [A("ui/tick-001"), 122, 0.35, 0.001], [A("ui/tick-001"), 150, 0.35, 0.001], [A("ui/tick-001"), 214, 0.3, 0.001], [A("ui/tick-001"), 246, 0.3, 0.001],
  ...steps([118, 131], 0.3),
  ...steps([147, 152, 158, 163], 0.6),
  [A("whoosh/fast-bright"), 168, 0.6, 0.111],
  [A("impact/classic-thud"), 198, 0.65, 0.007], [A("impact/soft-thump"), 198, 0.5, 0.011],
  ...steps([212, 218, 224, 230, 236, 242, 248], 0.35),
  ...[160, 190, 218, 242, 266, 290].map((fr, i) => [A(`paper/paper-0${i % 2 ? 4 : 2}`), fr, 0.4, 0.13]),
  [A("whoosh/soft-short"), 246, 0.3, 0.184], [A("magic/sparkle"), 268, 0.25, 0.565],
];
function build(withMusic, o, lufs) {
  const inputs = ["-i", silent];
  const parts = [];
  const labels = [];
  let idx = 1;
  if (withMusic) {
    inputs.push("-i", "public/audio/music/lofi/2-hour-delay.mp3");
    parts.push(`[1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,afade=t=in:d=0.2,afade=t=out:st=${DUR - 1.5}:d=1.5,volume=0.5[m]`);
    labels.push("[m]");
    idx = 2;
  }
  SFX.forEach(([file, fr, g, peak], i) => {
    inputs.push("-i", file);
    const ms = Math.max(0, Math.round((F(fr) - peak) * 1000));
    parts.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${g},adelay=${ms}|${ms}[s${i}]`);
    labels.push(`[s${i}]`);
    idx++;
  });
  parts.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${DUR},loudnorm=I=${lufs}:TP=-1.5:LRA=11,alimiter=limit=0.72:level=disabled,aresample=48000[a]`);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", parts.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", o], { stdio: "inherit" });
  console.log("wrote", o);
}
build(true, out, -14);
if (outNo) build(false, outNo, -19);
