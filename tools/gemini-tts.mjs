#!/usr/bin/env node
// Pooyanfp Video Studio · Master Cinema Voice Engine v2.0 (Gemini AI Studio TTS + Broadcast Vocal Chain)
// Usage:
//   node --env-file=.env tools/gemini-tts.mjs --check
//   node --env-file=.env tools/gemini-tts.mjs --list-presets
//   node --env-file=.env tools/gemini-tts.mjs <text.txt> <out.wav> [--preset omitted-doc] [--master] [--tempo 1.04]
//   node --env-file=.env tools/gemini-tts.mjs <text.txt> <out.wav> [--voice Charon] [--style "..."] [--lang en-US] [--master]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { GoogleGenAI } from "@google/genai";

// Owner-locked Cinema Voice Presets across all Pooyanfp channels
const PRESETS = {
  "omitted-doc": {
    voice: "Charon",
    lang: "en-US",
    tempo: 1.02,
    style:
      "Deep, calm, gravelly investigative documentary narrator in the exact register of Lemmino and Johnny Harris. Unhurried authority, crisp articulation on dates and numbers, quiet suspenseful tension, deliberate micro-pauses before revelations, zero news-anchor cheerfulness or commercial hype.",
    desc: "@OmittedHQ long-form Cold War thriller documentary (Charon deep cinema)",
  },
  "omitted-short": {
    voice: "Charon",
    lang: "en-US",
    tempo: 1.07,
    style:
      "Tight, gripping investigative thriller narrator for a 40-second YouTube Short. Immediate intrigue from syllable one, crisp punch on shocking numbers and twists, dark documentary gravitas, zero robotic cadence.",
    desc: "@OmittedHQ 9:16 viral Shorts (Charon punchy thriller)",
  },
  "omitted-dark": {
    voice: "Fenrir",
    lang: "en-US",
    tempo: 1.03,
    style:
      "Low, ominous, weathered archival narrator delivering declassified nuclear and intelligence secrets. Heavy resonant chest tone, controlled dramatic intensity, lingering stillness on final lines.",
    desc: "@OmittedHQ high-tension crisis / nuclear near-miss episodes (Fenrir bass)",
  },
  "omitted-quote": {
    voice: "Orus",
    lang: "en-US",
    tempo: 1.0,
    style:
      "Crisp, formal 1970s government official or declassified briefing officer reading an archival memorandum with restrained Cold War gravity.",
    desc: "@OmittedHQ contrasting secondary voice for declassified FOIA quotes (Orus)",
  },
  "darycheh-fa": {
    voice: "Charon",
    lang: "fa-IR",
    tempo: 1.1,
    style:
      "Natural, warm, intimate Tehrani Iranian Persian storyteller explaining fascinating brain science and psychology to a close friend late at night. Conversational, intriguing, crisp modern pronunciation, zero formal newsreader stiffness.",
    desc: "@darycheh_ Persian neuroscience & psychology Reels (warm Tehrani)",
  },
  "blackgarage-fa": {
    voice: "Fenrir",
    lang: "fa-IR",
    tempo: 1.12,
    style:
      "Bold, confident, adrenaline-charged modern Tehrani Iranian Persian automotive storyteller. Punchy delivery, crisp emphasis on horsepower and engineering feats, cinematic car-culture swagger.",
    desc: "@blackgarage.media Persian automotive & supercar Reels (bold bass)",
  },
  "pooya-fx": {
    voice: "Orus",
    lang: "fa-IR",
    tempo: 1.1,
    style:
      "Sharp, direct, trustworthy Tehrani Iranian Persian mentor speaking with grounded authority about strategy, markets, and high-level craft. Clean pacing, zero cheesy hype.",
    desc: "@mohammadpooya.fx Persian personal/editorial Reels (sharp authority)",
  },
};

function findFfmpeg() {
  const cands = [
    process.env.FFMPEG,
    "C:\\Users\\mamadpooya\\AppData\\Local\\ffmpeg\\ffmpeg-master-latest-win64-gpl\\bin\\ffmpeg.exe",
    path.resolve("node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"),
    "ffmpeg",
  ].filter(Boolean);
  for (const c of cands) {
    if (c === "ffmpeg" || fs.existsSync(c)) return c;
  }
  return null;
}

function applyCinemaMaster(inWav, outWav, tempo = 1.0) {
  const ff = findFfmpeg();
  if (!ff) {
    console.warn("⚠ ffmpeg not found — skipping cinema vocal mastering");
    return false;
  }
  const tmp = outWav + ".raw.wav";
  fs.renameSync(inWav, tmp);
  const filters = [
    "highpass=f=75",
    "equalizer=f=125:t=q:w=1.2:g=2.5",   // Lemmino/cinema chest resonance
    "equalizer=f=3200:t=q:w=1.4:g=2.0",  // Vocal clarity & cut through Foley/music
    "equalizer=f=6800:t=q:w=2.0:g=-1.5", // Smooth de-essing
    "acompressor=threshold=-18dB:ratio=3:attack=8:release=110:makeup=2",
    ...(Math.abs(tempo - 1.0) > 0.005 ? [`atempo=${tempo.toFixed(3)}`] : []),
    "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-42dB,areverse",
    "loudnorm=I=-16.0:TP=-1.5:LRA=7:linear=true",
  ];
  execFileSync(ff, [
    "-y", "-v", "error", "-i", tmp,
    "-af", filters.join(","),
    "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
    outWav,
  ]);
  fs.rmSync(tmp, { force: true });
  return true;
}

const args = process.argv.slice(2);
const flag = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const hasFlag = (k) => args.includes(k);
const pos = args.filter((x, i) => !x.startsWith("--") && !["--voice", "--style", "--model", "--lang", "--preset", "--tempo"].includes(args[i - 1]));

if (hasFlag("--list-presets")) {
  console.log("Pooyanfp Master Cinema Voice Presets:");
  for (const [k, v] of Object.entries(PRESETS)) {
    console.log(`  ${k.padEnd(16)} voice=${v.voice.padEnd(8)} lang=${v.lang.padEnd(6)} tempo=${v.tempo}x · ${v.desc}`);
  }
  process.exit(0);
}

const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
if (!apiKey) {
  console.error("✗ GEMINI_API_KEY is missing in .env (get one at https://aistudio.google.com/apikey)");
  process.exit(1);
}

const client = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });

if (hasFlag("--check")) {
  const model = flag("--model", "gemini-3.8-flash-tts");
  const res = await client.interactions.create({
    model,
    input: [{ type: "user_input", content: [{ type: "text", text: "Connection check.", annotations: [{ type: "speech_metadata", style: "neutral and clear" }] }] }],
    response_format: { type: "audio" },
    generation_config: { speech_config: [{ voice: flag("--voice", "Charon") }] },
  });
  if (!res.output_audio?.data) { console.error("✗ Gemini TTS returned no audio"); process.exit(1); }
  console.log(`✓ Gemini AI Studio TTS ready (${res.output_audio.mime_type || "audio/wav"}, ${Buffer.from(res.output_audio.data, "base64").length} bytes)`);
  process.exit(0);
}

const [textFile, outPath] = pos;
if (!textFile || !outPath) {
  console.error('usage: node --env-file=.env tools/gemini-tts.mjs <text.txt> <out.wav> [--preset omitted-doc] [--master] [--voice Charon] [--style "..."]');
  process.exit(1);
}

const presetName = flag("--preset");
const preset = presetName ? PRESETS[presetName] : null;
if (presetName && !preset) {
  console.error(`✗ Unknown preset "${presetName}". Run with --list-presets.`);
  process.exit(1);
}

const text = fs.readFileSync(textFile, "utf8").trim();
const voice = flag("--voice", preset?.voice || "Charon");
const style = flag("--style", preset?.style || PRESETS["omitted-doc"].style);
const model = flag("--model", "gemini-3.8-flash-tts");
const lang = flag("--lang", preset?.lang || null);
const tempo = Number(flag("--tempo", preset?.tempo ?? 1.0));
const master = hasFlag("--master");

const speechCfg = lang ? [{ voice, language: lang }] : [{ voice }];
const interaction = await client.interactions.create({
  model,
  input: [{
    type: "user_input",
    content: [{
      type: "text",
      text,
      annotations: [{ type: "speech_metadata", style }],
    }],
  }],
  response_format: { type: "audio" },
  generation_config: { speech_config: speechCfg },
});

if (!interaction.output_audio?.data) {
  console.error("✗ No audio returned from Gemini TTS");
  process.exit(1);
}
const absOut = path.resolve(outPath);
fs.mkdirSync(path.dirname(absOut), { recursive: true });
fs.writeFileSync(absOut, Buffer.from(interaction.output_audio.data, "base64"));

let mastered = false;
if (master) mastered = applyCinemaMaster(absOut, absOut, tempo);

const finalSize = fs.statSync(absOut).size;
console.log(`✓ wrote ${outPath} (${finalSize} bytes, preset=${presetName || "custom"}, voice=${voice}, cinema_master=${mastered}, tempo=${tempo}x)`);
