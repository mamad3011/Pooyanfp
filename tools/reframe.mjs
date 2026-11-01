// Repurpose: cut a moment out of a finished video and turn it into a vertical 1080×1920 clip (YouTube Shorts,
// Instagram Reels) — or a 1080×1350 feed post. Picture only + the original audio; no re-design.
//   --mode blur  (default) the full 16:9 frame in the middle over a blurred, darkened copy of itself
//   --mode crop  a 9:16 window cut from the frame; --x 0..1 picks where (0.5 = centre; the subject's position)
//   --mode fit   the frame on a flat --bg colour
// For the best result re-render the scenes vertically from the code instead (every style has a vertical layout or can
// be given one); use this tool for quick cut-downs of a horizontal film.
// Usage: node tools/reframe.mjs <in.mp4> <out.mp4> [--from s] [--to s] [--mode blur|crop|fit] [--x 0.5] [--y 0.42]
//        [--size 1080x1920] [--bg #0e0e10] [--fade 0.25]
//   --y: where the fitted frame sits vertically (0..1); default 0.42 keeps it above the caption/UI zone of a reel.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [inp, out] = a.filter((x, i) => !x.startsWith("--") && !a[i - 1]?.startsWith("--"));
if (!inp || !out) { console.error("usage: node tools/reframe.mjs <in.mp4> <out.mp4> [--from s] [--to s] [--mode blur|crop|fit] [--x 0.5]"); process.exit(1); }
const from = +opt("--from", 0), to = opt("--to", null), mode = opt("--mode", "blur");
const [W, H] = opt("--size", "1080x1920").split("x").map(Number);
const X = Math.min(1, Math.max(0, +opt("--x", 0.5))), Y = Math.min(1, Math.max(0, +opt("--y", 0.42)));
const BG = opt("--bg", "#0e0e10").replace("#", "0x"), FADE = +opt("--fade", 0.25);
const dur = to !== null ? +to - from : +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", inp]).toString() - from;
if (!(dur > 0)) throw new Error("empty range");

let vf;
if (mode === "crop") {
  // crop the widest window with the target aspect, centred on --x, then scale
  vf = `crop='min(iw,ih*${W}/${H})':'min(ih,iw*${H}/${W})':'(iw-min(iw,ih*${W}/${H}))*${X}':'(ih-min(ih,iw*${H}/${W}))/2',scale=${W}:${H}:flags=lanczos,setsar=1`;
} else if (mode === "fit") {
  vf = `scale=${W}:-2:flags=lanczos,pad=${W}:${H}:0:'(oh-ih)*${Y}':${BG},setsar=1`;
} else {
  vf = `split[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=28:2,eq=brightness=-0.12:saturation=0.85[bg];` +
    `[b]scale=${W}:-2:flags=lanczos[fg];[bg][fg]overlay=0:'(H-h)*${Y}',setsar=1`;
}
// picture: fade out only — the first frame must never be dark (it is the feed preview and the default cover);
// sound: a short fade in and out so the cut does not click
if (FADE > 0) vf += `,fade=t=out:st=${Math.max(0, dur - FADE).toFixed(3)}:d=${FADE}`;
const af = FADE > 0 ? `afade=t=in:d=${FADE},afade=t=out:st=${Math.max(0, dur - FADE).toFixed(3)}:d=${FADE}` : "anull";
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(from), "-t", dur.toFixed(3), "-i", inp,
  "-filter_complex", `[0:v]${vf}[v]`, "-map", "[v]", "-map", "0:a?", "-af", af,
  "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30",
  "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`${mode} ${W}x${H} · ${dur.toFixed(1)} s → ${out}`);
