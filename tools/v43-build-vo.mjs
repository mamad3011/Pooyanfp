#!/usr/bin/env node
// Builds V43 narration via Gemini 3.8 Flash TTS (resumable per-line WAVs -> trimmed, leveled 48 kHz vo.wav + vo.json).
// Usage: node --env-file=.env tools/v43-build-vo.mjs [--voice Charon] [--concurrency 3]
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

const args = process.argv.slice(2);
const flag = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const VOICE = flag("--voice", "Charon");
const CONC = Number(flag("--concurrency", "3"));
const LEAD = 0.25, TAIL = 1.6, TARGET = -22, SR = 48000;

const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
if (!apiKey) { console.error("✗ GEMINI_API_KEY missing in .env"); process.exit(1); }
const client = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });

const lines = JSON.parse(fs.readFileSync("videos/43/lines.json", "utf8"));
const voDir = "videos/43/vo";
fs.mkdirSync(voDir, { recursive: true });
fs.mkdirSync("public/v43", { recursive: true });
fs.mkdirSync("src/v43", { recursive: true });

const pad = (n) => String(n).padStart(2, "0");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthLine(item) {
  const raw = path.join(voDir, `${pad(item.n)}.wav`);
  if (fs.existsSync(raw) && fs.statSync(raw).size > 2000) return;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await client.interactions.create({
        model: "gemini-3.8-flash-tts",
        input: [{
          type: "user_input",
          content: [{
            type: "text",
            text: item.text,
            annotations: [{ type: "speech_metadata", style: item.style }],
          }],
        }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: VOICE, language: "en-US" }] },
      });
      if (!res.output_audio?.data) throw new Error("empty audio");
      fs.writeFileSync(raw, Buffer.from(res.output_audio.data, "base64"));
      console.log(`✓ synth ${pad(item.n)}/${lines.length}`);
      return;
    } catch (e) {
      const msg = String(e?.message || e);
      console.warn(`retry ${pad(item.n)} (${attempt}/5): ${msg.slice(0, 120)}`);
      if (attempt === 5) throw e;
      await sleep(1500 * attempt);
    }
  }
}

// 1. Synthesize all lines with bounded concurrency
let idx = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (idx < lines.length) {
    const cur = lines[idx++];
    await synthLine(cur);
  }
}));

// 2. Clean, trim, normalize each line and measure pauses for word timing
const meanDb = (f) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-v", "info", "-i", f, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" });
  const m = /mean_volume:\s*(-?[\d.]+)/.exec(r.stderr || "");
  return m ? +m[1] : -22;
};
const durOf = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim();

const dbs = lines.map((l) => meanDb(path.join(voDir, `${pad(l.n)}.wav`)));
const avgDb = dbs.reduce((a, b) => a + b, 0) / dbs.length;
const baseGain = +(TARGET - avgDb).toFixed(2);
console.log(`global voice gain ${baseGain} dB (avg raw ${avgDb.toFixed(1)} dB)`);

const cleanFiles = [];
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  const raw = path.join(voDir, `${pad(l.n)}.wav`);
  const clean = path.join(voDir, `${pad(l.n)}_clean.wav`);
  // Trim leading & trailing silence, apply gentle fade & uniform voice level
  const localDelta = Math.max(-4, Math.min(4, TARGET - dbs[i] - baseGain));
  const gain = (baseGain + localDelta * 0.5).toFixed(2);
  execFileSync("ffmpeg", [
    "-hide_banner", "-v", "error", "-y", "-i", raw,
    "-af", `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,volume=${gain}dB,aresample=${SR},afade=t=in:d=0.012`,
    "-ac", "1", "-ar", String(SR), "-c:a", "pcm_s16le", clean,
  ]);
  const d = durOf(clean);
  execFileSync("ffmpeg", [
    "-hide_banner", "-v", "error", "-y", "-i", clean,
    "-af", `afade=t=out:st=${Math.max(0, d - 0.05).toFixed(3)}:d=0.05`,
    "-ac", "1", "-ar", String(SR), "-c:a", "pcm_s16le", clean + ".tmp.wav",
  ]);
  fs.renameSync(clean + ".tmp.wav", clean);
  cleanFiles.push({ l, clean, dur: durOf(clean) });
}

// 3. Build silence-padded track & word timings (syllable + punctuation weighted)
const sil = (sec, name) => {
  const f = path.join(voDir, name);
  execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`, "-t", sec.toFixed(3), "-c:a", "pcm_s16le", f]);
  return f;
};
const concatList = [];
concatList.push(sil(LEAD, "sil_lead.wav"));

const segs = [];
const words = [];
let t = LEAD;
const weight = (w) => {
  const base = Math.max(1.5, w.replace(/[^A-Za-z0-9]/g, "").length);
  const punc = /[.?!]$/.test(w) ? 4.5 : /[—,;:]/.test(w) ? 2.2 : 0;
  return base + punc;
};

for (let i = 0; i < cleanFiles.length; i++) {
  const { l, clean, dur } = cleanFiles[i];
  const gap = l.n === 7 ? 0.8 : l.n === lines.at(-1).n ? TAIL : (l.gap ?? 0.38);
  segs.push({ n: l.n, start: +t.toFixed(3), end: +(t + dur).toFixed(3) });
  const ws = l.text.trim().split(/\s+/);
  const wts = ws.map(weight);
  const totW = wts.reduce((a, b) => a + b, 0);
  let cur = t;
  for (let k = 0; k < ws.length; k++) {
    const wDur = (dur * wts[k]) / totW;
    const speakDur = Math.max(0.08, wDur - (/[.?!—,;:]/.test(ws[k]) ? 0.12 : 0.02));
    words.push({ w: ws[k], s: +cur.toFixed(3), e: +(cur + speakDur).toFixed(3), line: l.n });
    cur += wDur;
  }
  concatList.push(clean);
  t += dur;
  concatList.push(sil(gap, `sil_${pad(l.n)}.wav`));
  t += gap;
}

const listTxt = path.join(voDir, "concat.txt");
fs.writeFileSync(listTxt, concatList.map((f) => `file '${path.resolve(f).replace(/\\/g, "/")}'`).join("\n"));
execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listTxt, "-af", "highpass=f=65", "-c:a", "pcm_s16le", "public/v43/vo.wav"]);
fs.writeFileSync("src/v43/vo.json", JSON.stringify({ total: +t.toFixed(3), segs, words }));
console.log(`✓ built public/v43/vo.wav (${t.toFixed(2)} s = ${(t / 60).toFixed(2)} min) & src/v43/vo.json (${words.length} words, ${segs.length} segs)`);
