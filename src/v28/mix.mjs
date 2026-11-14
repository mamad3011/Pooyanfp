// V28 «هیرمان» sound: two playful themes (Childhood → Bouncing at the star wipe), foley on every visible event,
// and the family's recordings when they exist (public/v28/vo/<ID>.(wav|m4a|mp3), placed at the LINES times; music ducks under them).
// node src/v28/mix.mjs <silent.mp4> <out.mp4>
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [, , silent, out] = process.argv;
const A = (p) => `public/audio/sfx/${p}.wav`;
const L = (p) => `public/v28/sfx/${p}.wav`;
const F = (fr) => fr / 30;
const DUR = 1860 / 30;

// keep in sync with LINES in Film.tsx
const LINES = [
  ["N1", 20, 110], ["N2", 232, 320], ["H1", 392, 475], ["M1", 560, 690], ["N3", 770, 880], ["N4", 958, 1050], ["M2", 1120, 1230],
  ["N5", 1300, 1372], ["N6", 1392, 1482], ["H1b", 1492, 1552], ["N7", 1572, 1662], ["H2", 1672, 1734], ["H3", 1772, 1840],
];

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

const SFX = [];
const add = (file, fr, g) => SFX.push([file, fr, g]);
// S1: kick + bounces, claps
add(A("impact/soft-thump"), 46, 0.5); add(A("misc/spring-03"), 47, 0.18); add(A("impact/soft-medium-000"), 66, 0.25); add(A("impact/soft-medium-000"), 88, 0.15);
for (let k = 6; k * 10.47 < 178; k++) add(L(`clap-${(k % 3) + 1}`), Math.round(k * 10.47), 0.35);
// S2: uh-oh + bubble + drop
add(A("jingle/pizzicato-05"), 197, 0.45); add(A("pop/pop-3"), 206, 0.45); add(A("notification/notify-ding"), 214, 0.35);
// S3: inhale-call
add(A("whoosh/soft-short"), 386, 0.35); add(A("whoosh/soft-medium"), 372, 0.3);
// S4: mom's steps in, both walk out
for (let k = 1; k * 7.48 < 720; k++) {
  const fr = Math.round(k * 7.48);
  if ((fr >= 520 && fr < 590) || (fr >= 650 && fr < 712)) add(A(k % 2 ? "footsteps/wood-01" : "footsteps/wood-03"), fr, 0.45);
  if (fr >= 652 && fr < 712) add(A("footsteps/carpet-000"), fr + 3, 0.3);
}
add(A("pop/pop-1"), 606, 0.3);
// star wipes
for (const c of [720, 1080]) { add(A("whoosh/fast-bright"), c - 4, 0.45); add(A("magic/sparkle"), c + 4, 0.3); }
// S5: potty sparkles + proud
add(A("magic/sparkle-rise"), 792, 0.3); add(A("magic/sparkle"), 830, 0.25); add(A("jingle/pizzicato-16"), 862, 0.45);
for (let k = 1; k * 8.98 < 930; k++) { const fr = Math.round(k * 8.98); if (fr >= 866 && fr < 926) add(L(`clap-${(k % 3) + 1}`), fr, 0.25); }
// S6: water + bubbles
add(A("water/slime-05"), 945, 0.35); add(A("water/bubble-01"), 962, 0.4); add(A("water/bubble-03"), 990, 0.35); add(A("water/bubble-01"), 1022, 0.35); add(A("water/slime-05"), 1050, 0.3);
for (const fr of [970, 984, 1003, 1015, 1036, 1060]) add(A("pop/bubble-1"), fr, 0.4);
// S7: star sticker, claps, jump landings
add(A("jingle/hit-12"), 1104, 0.5); add(A("magic/sparkle"), 1108, 0.3);
for (let k = 1; k * 9.82 < 1290; k++) { const fr = Math.round(k * 9.82); if (fr >= 1110 && fr < 1286) add(L(`clap-${(k % 3) + 1}`), fr, 0.3); }
for (let fr = 1140; fr < 1290; fr += 36) { add(A("misc/spring-03"), fr + 6, 0.2); add(A("impact/soft-medium-000"), fr + 31, 0.2); }
// S8: hero
add(A("whoosh/cinematic"), 1292, 0.4); add(A("jingle/8bit-09"), 1300, 0.35);
// chorus cards
for (const c0 of [1392, 1572]) for (let i = 0; i < 4; i++) add(A("pop/pop-3"), c0 + i * 12 + 4, 0.35);
add(A("whoosh/soft-medium"), 1560, 0.3);
// bye
add(A("magic/sparkle-rise"), 1744, 0.3); add(A("jingle/pizzicato-16"), 1846, 0.35);

// voices present?
const voFile = (id) => ["wav", "m4a", "mp3", "aac", "ogg"].map((e) => `public/v28/vo/${id.replace("H1b", "H1")}.${e}`).find((p) => fs.existsSync(p));
const VO = LINES.map(([id, a, b]) => ({ id, a, b, file: voFile(id) })).filter((v) => v.file);
const duck = VO.length ? VO.map((v) => `between(t,${F(v.a) - 0.2},${F(v.b) + 0.2})`).join("+") : "0";

const inputs = ["-i", silent, "-i", "public/audio/music/chill/childhood.mp3", "-i", "public/audio/music/upbeat/bouncing.mp3"];
const parts = [];
const labels = [];
const base = VO.length ? 0.42 : 0.5;
const vol = `${base}*(1-0.55*min(1,${duck}))`;
parts.push(`[1:a]atrim=0:${F(1080)},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=${F(1060)}:d=${F(20)},volume='${vol}':eval=frame[mA]`);
parts.push(`[2:a]atrim=0:${DUR - F(1080)},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st=${DUR - F(1080) - 1.5}:d=1.5,adelay=${Math.round(F(1080) * 1000)}|${Math.round(F(1080) * 1000)},volume='${vol}':eval=frame[mB]`);
labels.push("[mA]", "[mB]");
let idx = 3;
SFX.forEach(([file, fr, g], i) => {
  inputs.push("-i", file);
  const ms = Math.max(0, Math.round((F(fr) - peak(file)) * 1000));
  parts.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${g},adelay=${ms}|${ms}[s${i}]`);
  labels.push(`[s${i}]`);
  idx++;
});
VO.forEach((v, i) => {
  inputs.push("-i", v.file);
  const ms = Math.round(F(v.a) * 1000);
  parts.push(`[${idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=80,volume=1.6,adelay=${ms}|${ms}[v${i}]`);
  labels.push(`[v${i}]`);
  idx++;
});
parts.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${DUR},loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.8:level=disabled,aresample=48000[a]`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", parts.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], { stdio: "inherit" });
console.log(`wrote ${out} · sfx ${SFX.length} · voices ${VO.length}/${LINES.length}`);
