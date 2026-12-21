#!/usr/bin/env node
// Pooyanfp Video Studio · Visual Style DNA & Pinterest Reference Moodboard Extractor (Zero Python dependencies!)
// Extracts dominant HEX color palette, contrast/lighting profile, aspect ratio, moodboard palette swatch,
// and (for MP4 reference reels) exact shot cadence & audio hit timestamps via tools/ref-study.mjs.
// Uses official Pinterest oEmbed API for pin URLs (zero bot-check bypass) OR local image/video reference folders.
// Usage:
//   node tools/pinterest-style.mjs <pinterest_pin_url | local_image_or_mp4 | local_folder> <outDir>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [input, outDirArg] = process.argv.slice(2);
if (!input || !outDirArg) {
  console.error("Usage: node tools/pinterest-style.mjs <pinterest_pin_url | local_image_or_mp4 | folder> <outDir>");
  process.exit(1);
}

function findBin(name) {
  for (const c of [
    process.env[name.toUpperCase()],
    `C:\\Users\\mamadpooya\\AppData\\Local\\ffmpeg\\ffmpeg-master-latest-win64-gpl\\bin\\${name}.exe`,
    path.resolve(`node_modules/@remotion/compositor-win32-x64-msvc/${name}.exe`),
  ].filter(Boolean)) {
    if (fs.existsSync(c)) return c;
  }
  return name;
}
const FF = findBin("ffmpeg");
const FP = findBin("ffprobe");

const outDir = path.resolve(outDirArg);
fs.mkdirSync(outDir, { recursive: true });

let images = [];
let videoPath = null;
let meta = { source: input, pins: [] };

if (/^https?:\/\/.*pinterest\./i.test(input)) {
  const oembedUrl = `https://www.pinterest.com/oembed.json?url=${encodeURIComponent(input)}`;
  const r = await fetch(oembedUrl, { headers: { "User-Agent": "PooyanfpStudio/2.0" } });
  if (!r.ok) {
    console.error(`✗ Pinterest oEmbed returned HTTP ${r.status}`);
    process.exit(1);
  }
  const j = await r.json();
  meta.pins.push({ title: j.title || "", author: j.author_name || "", url: input, thumbnail_url: j.thumbnail_url || "" });
  if (j.thumbnail_url) {
    const hiUrl = j.thumbnail_url.replace(/\/236x\//, "/736x/");
    const imgRes = await fetch(hiUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    const dst = path.join(outDir, "pin_01.jpg");
    fs.writeFileSync(dst, imgBuf);
    images.push(dst);
  }
} else {
  const abs = path.resolve(input);
  const st = fs.statSync(abs);
  if (st.isDirectory()) {
    for (const f of fs.readdirSync(abs)) {
      const p = path.join(abs, f);
      if (/\.(jpe?g|png|webp)$/i.test(f)) images.push(p);
      else if (/\.(mp4|mov|webm)$/i.test(f) && !videoPath) videoPath = p;
    }
  } else if (/\.(mp4|mov|webm)$/i.test(abs)) {
    videoPath = abs;
  } else {
    images.push(abs);
  }
}

if (videoPath) {
  const studyDir = path.join(outDir, "ref-study");
  execFileSync("node", [path.resolve("tools/ref-study.mjs"), videoPath, studyDir], { stdio: "inherit" });
  const shotsDir = path.join(studyDir, "shots");
  if (fs.existsSync(shotsDir)) {
    images.push(...fs.readdirSync(shotsDir).filter((f) => f.endsWith("m.jpg")).slice(0, 12).map((f) => path.join(shotsDir, f)));
  }
}

if (!images.length) {
  console.error("✗ No reference images found to analyze.");
  process.exit(1);
}

// Pure Node + FFmpeg quantized color palette & lighting DNA extractor
const buckets = new Map();
let totalPx = 0;
let sumLuma = 0;
let firstAspect = "unknown";

for (const imgPath of images.slice(0, 12)) {
  if (firstAspect === "unknown") {
    try {
      const dim = execFileSync(FP, ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=s=x:p=0", imgPath], { encoding: "utf8" }).trim();
      if (dim) firstAspect = dim;
    } catch {}
  }
  const raw = execFileSync(FF, ["-v", "error", "-i", imgPath, "-vf", "scale=64:64", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  for (let i = 0; i + 2 < raw.length; i += 3) {
    const r = raw[i], g = raw[i + 1], b = raw[i + 2];
    sumLuma += 0.299 * r + 0.587 * g + 0.114 * b;
    totalPx++;
    // Quantize to 24-step color buckets to find dominant distinct swatches
    const qr = Math.min(255, Math.round(r / 24) * 24);
    const qg = Math.min(255, Math.round(g / 24) * 24);
    const qb = Math.min(255, Math.round(b / 24) * 24);
    const key = `${qr},${qg},${qb}`;
    const cur = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    cur.r += r; cur.g += g; cur.b += b; cur.n++;
    buckets.set(key, cur);
  }
}

const sorted = [...buckets.values()].sort((a, b) => b.n - a.n);
const palette = [];
for (const c of sorted) {
  const rgb = [Math.round(c.r / c.n), Math.round(c.g / c.n), Math.round(c.b / c.n)];
  // Keep visually distinct colors (Euclidean distance >= 42)
  if (palette.every((p) => Math.hypot(p.rgb[0] - rgb[0], p.rgb[1] - rgb[1], p.rgb[2] - rgb[2]) >= 42)) {
    const hex = "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
    palette.push({ hex, rgb, pct: +(c.n * 100 / Math.max(1, totalPx)).toFixed(1) });
    if (palette.length >= 6) break;
  }
}

const avgLuma = +(sumLuma / Math.max(1, totalPx)).toFixed(1);
const mood = avgLuma < 85 ? "dark-cinema" : avgLuma > 165 ? "high-key-editorial" : "balanced-editorial";

const dna = {
  ...meta,
  images_analyzed: Math.min(12, images.length),
  sample_aspect: firstAspect,
  avg_luma: avgLuma,
  lighting_mood: mood,
  palette,
  usage_note: "Apply this palette & lighting_mood to Remotion/Cinetic while sourcing 100% licensed HD/4K footage via tools/footage.mjs.",
};
const dnaPath = path.join(outDir, "STYLE_DNA.json");
fs.writeFileSync(dnaPath, JSON.stringify(dna, null, 2), "utf8");
console.log(`✓ STYLE_DNA.json written: aspect=${firstAspect}, mood=${mood} (luma=${avgLuma}), palette=${palette.map((c) => c.hex).join(" ")}`);
