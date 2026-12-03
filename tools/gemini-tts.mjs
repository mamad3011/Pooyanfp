#!/usr/bin/env node
// Omitted (@OmittedHQ) · Gemini AI Studio TTS (gemini-3.8-flash-tts / gemini-3.8-flash-lite-tts).
// Usage:
//   node --env-file=.env tools/gemini-tts.mjs --check
//   node --env-file=.env tools/gemini-tts.mjs <text.txt> <out.wav> [--voice Charon] [--style "..."] [--model gemini-3.8-flash-tts] [--lang en-US]
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const args = process.argv.slice(2);
const flag = (k, d = null) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const hasFlag = (k) => args.includes(k);
const pos = args.filter((x, i) => !x.startsWith("--") && !args[i - 1]?.startsWith("--"));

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
  console.error('usage: node --env-file=.env tools/gemini-tts.mjs <text.txt> <out.wav> [--voice Charon] [--style "authoritative documentary narrator"] [--model gemini-3.8-flash-tts] [--lang en-US]');
  process.exit(1);
}

const text = fs.readFileSync(textFile, "utf8").trim();
const voice = flag("--voice", "Charon");
const style = flag("--style", "measured, authoritative investigative documentary narrator");
const model = flag("--model", "gemini-3.8-flash-tts");
const lang = flag("--lang");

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
fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
const buf = Buffer.from(interaction.output_audio.data, "base64");
fs.writeFileSync(outPath, buf);
console.log(`✓ wrote ${outPath} (${buf.length} bytes, voice=${voice}, model=${model})`);
