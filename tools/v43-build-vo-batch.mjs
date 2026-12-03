#!/usr/bin/env node
// Synthesizes remaining V43 lines with gemini-3.8-flash-lite-tts in 7 batched calls (quota-safe),
// splits cleanly at detected pauses/energy valleys, normalizes all 80 lines, and writes vo.wav + vo.json.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

const VOICE = "Charon", MODEL = "gemini-3.8-flash-lite-tts", LEAD = 0.25, TAIL = 1.6, TARGET = -22, SR = 48000;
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
const durOf = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim();
const meanDb = (f) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-v", "info", "-i", f, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" });
  const m = /mean_volume:\s*(-?[\d.]+)/.exec(r.stderr || "");
  return m ? +m[1] : -22;
};

async function synthBatch(batchName, text, style) {
  const out = path.join(voDir, batchName);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) return out;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await client.interactions.create({
        model: MODEL,
        input: [{
          type: "user_input",
          content: [{ type: "text", text, annotations: [{ type: "speech_metadata", style }] }],
        }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: VOICE, language: "en-US" }] },
      });
      if (!res.output_audio?.data) throw new Error("empty audio");
      fs.writeFileSync(out, Buffer.from(res.output_audio.data, "base64"));
      console.log(`✓ batch ${batchName} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
      return out;
    } catch (e) {
      const msg = String(e?.message || e);
      const m = /retry in (\d+)s/i.exec(msg);
      const waitMs = m ? (+m[1] + 2) * 1000 : 25000 * attempt;
      console.warn(`retry ${batchName} (${attempt}/5) waiting ${Math.round(waitMs / 1000)}s: ${msg.slice(0, 140)}`);
      if (attempt === 5) throw e;
      await sleep(waitMs);
    }
  }
}

// Find missing lines and group them into <= 7 batches
const missing = lines.filter((l) => !(fs.existsSync(path.join(voDir, `${pad(l.n)}.wav`)) && fs.statSync(path.join(voDir, `${pad(l.n)}.wav`)).size > 2000));
if (missing.length) {
  // Group contiguous runs
  const runs = [];
  for (const l of missing) {
    if (!runs.length || runs.at(-1).at(-1).n + 1 !== l.n || runs.at(-1).length >= 10) runs.push([l]);
    else runs.at(-1).push(l);
  }
  console.log(`Synthesizing ${missing.length} missing lines in ${runs.length} batch(es):`, runs.map((r) => `${r[0].n}-${r.at(-1).n}`).join(", "));
  for (let bi = 0; bi < runs.length; bi++) {
    const group = runs[bi];
    const bFile = `batch_${pad(group[0].n)}_${pad(group.at(-1).n)}.wav`;
    const promptText = group.map((x) => x.text).join(" <long pause> ");
    const wavPath = await synthBatch(bFile, promptText, group[0].style);
    if (group.length === 1) {
      fs.copyFileSync(wavPath, path.join(voDir, `${pad(group[0].n)}.wav`));
    } else {
      // Split wavPath into group.length segments using energy-valley search around character-weighted cuts
      const pcm = execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-i", wavPath, "-ac", "1", "-ar", "1000", "-f", "s16le", "-"], { maxBuffer: 1 << 26 });
      const N = pcm.length / 2;
      const env = new Float32Array(N);
      for (let i = 0; i < N; i++) env[i] = Math.abs(pcm.readInt16LE(i * 2));
      // Find speech bounds (trim leading/trailing silence)
      let s0 = 0, s1 = N - 1;
      while (s0 < N && env[s0] < 250) s0++;
      while (s1 > s0 && env[s1] < 250) s1--;
      s0 = Math.max(0, s0 - 40);
      s1 = Math.min(N - 1, s1 + 80);
      const totalSpan = s1 - s0;
      const weights = group.map((g) => g.text.length + 18);
      const sumW = weights.reduce((a, b) => a + b, 0);
      const cuts = [s0];
      let accW = 0;
      for (let k = 0; k < group.length - 1; k++) {
        accW += weights[k];
        const approx = s0 + Math.round((totalSpan * accW) / sumW);
        const win = Math.min(2800, Math.round(totalSpan / group.length * 0.42));
        const lo = Math.max(cuts.at(-1) + 400, approx - win);
        const hi = Math.min(s1 - 400, approx + win);
        // 160ms sliding energy average to find cleanest pause valley
        let bestIdx = approx, bestScore = Infinity;
        for (let idx = lo; idx <= hi; idx += 10) {
          let sum = 0;
          for (let d = -80; d < 80; d++) sum += env[Math.min(N - 1, Math.max(0, idx + d))];
          // Prefer closer to approx if equally quiet
          const score = sum + Math.abs(idx - approx) * 2.5;
          if (score < bestScore) { bestScore = score; bestIdx = idx; }
        }
        cuts.push(bestIdx);
      }
      cuts.push(s1);
      for (let k = 0; k < group.length; k++) {
        const aSec = (cuts[k] / 1000).toFixed(3);
        const dSec = ((cuts[k + 1] - cuts[k]) / 1000).toFixed(3);
        const outLine = path.join(voDir, `${pad(group[k].n)}.wav`);
        execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-ss", aSec, "-t", dSec, "-i", wavPath, "-c:a", "pcm_s16le", outLine]);
      }
      console.log(`  split ${bFile} -> lines ${group[0].n}..${group.at(-1).n}`);
    }
    if (bi + 1 < runs.length) await sleep(22000);
  }
}

// 2. Clean, normalize, and assemble all 80 lines
const dbs = lines.map((l) => meanDb(path.join(voDir, `${pad(l.n)}.wav`)));
const avgDb = dbs.reduce((a, b) => a + b, 0) / dbs.length;
const baseGain = +(TARGET - avgDb).toFixed(2);
console.log(`global voice gain ${baseGain} dB (avg raw ${avgDb.toFixed(1)} dB)`);

const cleanFiles = [];
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  const raw = path.join(voDir, `${pad(l.n)}.wav`);
  const clean = path.join(voDir, `${pad(l.n)}_clean.wav`);
  const localDelta = Math.max(-5, Math.min(5, TARGET - dbs[i] - baseGain));
  const gain = (baseGain + localDelta * 0.7).toFixed(2);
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

const sil = (sec, name) => {
  const f = path.join(voDir, name);
  execFileSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", "-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`, "-t", sec.toFixed(3), "-c:a", "pcm_s16le", f]);
  return f;
};
const concatList = [sil(LEAD, "sil_lead.wav")];
const segs = [], words = [];
let t = LEAD;
const weight = (w) => Math.max(1.5, w.replace(/[^A-Za-z0-9]/g, "").length) + (/[.?!]$/.test(w) ? 4.5 : /[—,;:]/.test(w) ? 2.2 : 0);

for (const { l, clean, dur } of cleanFiles) {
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
