#!/usr/bin/env node
// All-in-one V43 finalization: polish clips -> ffprobe verify all 80 -> single bundle -> chunked 1080p render -> audio mux -> cleanup.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

const run = (cmd, args, envExtra = {}) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", env: { ...process.env, ...envExtra } });
  if (r.status !== 0) throw new Error(`Failed: ${cmd} ${args.join(" ")} (exit ${r.status})`);
};

const skipPrep = process.argv.includes("--skip-prep");
if (!skipPrep) {
  console.log("=== 1/5 POLISHING ZERO-TEXT CLIPS ===");
  run(process.execPath, ["tools/v43-polish-clips.mjs"]);

  console.log("=== 2/5 VERIFYING ALL 80 VIDEO CLIPS + 8 STILLS ===");
  const vsrc = fs.readFileSync("src/v43/Video.tsx", "utf8");
  const usedIds = [...new Set([...vsrc.matchAll(/(?:id:\s*|id=)"([a-z0-9_]+)"/g)].map((m) => m[1]))].sort();
  for (const cid of usedIds) {
    const slug = cid.replace(/_/g, "-");
    const p = path.join("public/v43/footage", `${slug}.mp4`);
    if (!fs.existsSync(p)) throw new Error(`Missing clip: ${p}`);
    const pr = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,duration", "-of", "csv=p=0", p], { encoding: "utf8" });
    const [w, h, d] = (pr.stdout || "").trim().split(",").map(Number);
    if (pr.status !== 0 || !(d >= 3) || !(w >= h)) throw new Error(`Invalid clip ${p}: ${pr.stdout.trim()}`);
  }
  console.log(`✓ Verified ${usedIds.length}/80 MP4 clips cleanly.`);

  console.log("=== 3/5 BUNDLING V43 ONCE & GENERATING LOOK CONTACT SHEET ===");
  fs.rmSync("out/v43-bundle", { recursive: true, force: true });
  run(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", "bundle", "src/v43/entry.tsx", "--out-dir", "out/v43-bundle", "--public-dir", "public"]);
  run(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", "render", "out/v43-bundle", "V43-Look", "out/v43-look.mp4", "--muted", "--concurrency=4", "--log=error"]);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", "out/v43-look.mp4", "-vf", "scale=384:216,tile=7x6", "-frames:v", "1", "videos/43/look-contact.jpg"], { stdio: "inherit" });
  fs.rmSync("out/v43-look.mp4", { force: true });
} else {
  console.log("=== SKIPPING PREP (reusing verified clips & out/v43-bundle) ===");
}

console.log("=== 4/5 RENDERING V43-SILENT (26192 FRAMES IN CHUNKS OF 900) ===");
const vo = JSON.parse(fs.readFileSync("src/v43/vo.json", "utf8"));
const totalFrames = Math.ceil(vo.total * 30);
run(
  process.execPath,
  ["tools/render-chunks.mjs", "V43-Silent", String(totalFrames), "out/v43-chunks", "out/v43-silent.mp4", "900", "--muted", "--scale=0.75", "--jpeg-quality=75", "--crf=18", "--x264-preset=ultrafast", "--concurrency=4"],
  { REMOTION_ENTRY: "out/v43-bundle" },
);

fs.rmSync("out/v43-chunks", { recursive: true, force: true });
fs.rmSync("out/v43-bundle", { recursive: true, force: true });

console.log("=== 5/5 MUXING AUDIO (-af apad -t) & CLEANING UP ===");
const finalOut = "videos/43/V43-Banqiao-1975-YouTube-810p.mp4";
execFileSync("ffmpeg", [
  "-y", "-v", "error",
  "-i", "out/v43-silent.mp4",
  "-i", "public/v43/mix.wav",
  "-map", "0:v:0", "-map", "1:a:0",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
  "-af", "apad", "-t", vo.total.toFixed(3),
  "-movflags", "+faststart",
  finalOut,
], { stdio: "inherit" });

fs.rmSync("out/v43-silent.mp4", { force: true });
fs.rmSync("videos/43/footage/cache", { recursive: true, force: true });
console.log(`✓ DONE -> ${finalOut}`);
