#!/usr/bin/env node
// Pooyanfp Video Studio · Zero-Key Mixkit Free Sound Effects & Cinematic Stock Music Engine
// License: Mixkit Sound Effects & Stock Music Free License (commercial YouTube/Instagram allowed, no attribution required).
// Usage:
//   node tools/mixkit-audio.mjs sfx <query> [--n 12] [--get 0,2] [--to public/audio/foley-pack] [--wav]
//   node tools/mixkit-audio.mjs music <mood> [--n 12] [--get 0,1] [--to public/audio/music/mixkit]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const mode = args[0]; // "sfx" | "music"
const query = args[1];
const flag = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const hasFlag = (k) => args.includes(k);

if (!mode || !query || !["sfx", "music"].includes(mode)) {
  console.error("Usage:\n  node tools/mixkit-audio.mjs sfx <topic> [--n 12] [--get 0,1] [--to public/audio/foley-pack] [--wav]\n  node tools/mixkit-audio.mjs music <mood> [--n 12] [--get 0,1] [--to public/audio/music/mixkit]");
  process.exit(1);
}

const slug = query.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const url = mode === "sfx"
  ? `https://mixkit.co/free-sound-effects/${slug}/`
  : `https://mixkit.co/free-stock-music/${slug}/`;

const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
if (!res.ok) {
  console.error(`✗ Mixkit returned HTTP ${res.status} for ${url}`);
  process.exit(1);
}
const html = await res.text();

const urlRe = mode === "sfx"
  ? /https:\/\/assets\.mixkit\.co\/active_storage\/sfx\/\d+\/\d+-preview\.mp3/g
  : /https:\/\/assets\.mixkit\.co\/music\/\d+\/\d+\.mp3/g;

const audioUrls = [...new Set([...html.matchAll(urlRe)].map((m) => m[0]))];
const titles = [...html.matchAll(/item-grid-card__title[^>]*>([^<]+)</g)].map((m) => m[1].trim());

const limit = Number(flag("--n", "12"));
const items = audioUrls.map((u, i) => ({
  idx: i,
  title: titles[i] || `${slug}-${i}`,
  url: u,
  safeName: (titles[i] || `${slug}-${i}`).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 48),
}));

if (!items.length) {
  console.log(`No Mixkit ${mode} results for "${query}". Try a broader single word (e.g. car, rain, thunder, cinematic, suspense, horror, riser, ocean, sci-fi).`);
  process.exit(0);
}

console.log(`Mixkit ${mode.toUpperCase()} "${query}" (${items.length} found, showing ${Math.min(limit, items.length)}):`);
for (const it of items.slice(0, limit)) {
  console.log(`  [${String(it.idx).padStart(2, " ")}] ${it.title.padEnd(44)} ${it.url}`);
}

const getArg = flag("--get");
if (!getArg) process.exit(0);

const outDir = path.resolve(flag("--to", mode === "sfx" ? "public/audio/foley-pack" : "public/audio/music/mixkit"));
fs.mkdirSync(outDir, { recursive: true });
const toWav = hasFlag("--wav");

function findFfmpeg() {
  for (const c of [
    process.env.FFMPEG,
    "C:\\Users\\mamadpooya\\AppData\\Local\\ffmpeg\\ffmpeg-master-latest-win64-gpl\\bin\\ffmpeg.exe",
    path.resolve("node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"),
  ].filter(Boolean)) {
    if (fs.existsSync(c)) return c;
  }
  return "ffmpeg";
}

const indices = getArg.split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n) && items[n]);
for (const idx of indices) {
  const it = items[idx];
  const r = await fetch(it.url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) { console.error(`✗ failed ${it.url}`); continue; }
  const buf = Buffer.from(await r.arrayBuffer());
  const prefix = mode === "sfx" ? "mx_" : "";
  const mp3Path = path.join(outDir, `${prefix}${it.safeName}.mp3`);
  fs.writeFileSync(mp3Path, buf);
  if (toWav) {
    const wavPath = path.join(outDir, `${prefix}${it.safeName}.wav`);
    execFileSync(findFfmpeg(), ["-y", "-v", "error", "-i", mp3Path, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", wavPath]);
    fs.unlinkSync(mp3Path);
    console.log(`✓ saved WAV: ${path.relative(process.cwd(), wavPath)} (${fs.statSync(wavPath).size} bytes)`);
  } else {
    console.log(`✓ saved MP3: ${path.relative(process.cwd(), mp3Path)} (${buf.length} bytes)`);
  }
}
