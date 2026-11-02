// Subtitles file (SRT) from the narration timing, for YouTube / Instagram uploads (closed captions, auto-translate,
// search). The kit's styles burn captions into the picture; this is the separate text track the platforms index.
//   vo.json      (tools/doc-build-vo.mjs: { words: [{ w, s, e, line }] })  → cues of ≤ --max words, broken at punctuation
//   captions.json (tools/captions.mjs: [{ words, s, e }])                   → one cue per caption card (shown words, digits)
// Usage: node tools/srt.mjs <vo.json|captions.json> <out.srt> [--max 7] [--offset 0]
//   --offset shifts every cue (seconds), e.g. when the final video has an intro before the narration.
import fs from "node:fs";
import path from "node:path";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? +a[i + 1] : d; };
const [src, out] = a.filter((x, i) => !x.startsWith("--") && !a[i - 1]?.startsWith("--"));
if (!src || !out) { console.error("usage: node tools/srt.mjs <vo.json|captions.json> <out.srt> [--max 7] [--offset 0]"); process.exit(1); }
const MAX = opt("--max", 7), OFF = opt("--offset", 0);
const J = JSON.parse(fs.readFileSync(src, "utf8"));

/** @type {{s:number,e:number,text:string}[]} */
let cues = [];
if (Array.isArray(J)) {
  // captions.json: already chunked, shown words (digits instead of spelled numbers)
  cues = J.map((c) => ({ s: c.words[0].s, e: c.words[c.words.length - 1].e, text: c.words.map((w) => w.w).join(" ") }));
} else if (J.words) {
  const strip = (w) => w.replace(/\[[^\]]*\]/g, "").trim();
  let cur = [];
  const flush = () => {
    if (cur.length) cues.push({ s: cur[0].s, e: cur[cur.length - 1].e, text: cur.map((w) => w.w).join(" ") });
    cur = [];
  };
  let line = null;
  for (const w0 of J.words) {
    const w = { ...w0, w: strip(w0.w) };
    if (!w.w) continue;
    if (line !== null && w.line !== line) flush();
    line = w.line;
    cur.push(w);
    // break after sentence/clause punctuation once the cue has a few words, or at the word limit
    if (cur.length >= MAX || (cur.length >= 3 && /[.!?؟،؛:…]$/.test(w.w))) flush();
  }
  flush();
} else throw new Error("unknown input: expected vo.json ({ words }) or captions.json ([…])");

// a cue stays at least 0.8 s and never overlaps the next one
cues.forEach((c, i) => {
  const next = cues[i + 1];
  c.e = Math.max(c.e, c.s + 0.8);
  if (next) c.e = Math.min(c.e, next.s - 0.04);
});
const ts = (t) => {
  t = Math.max(0, t + OFF);
  const ms = Math.round(t * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
};
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
// RLE (U+202B … U+202C) keeps mixed Persian/Latin lines in the right order on players that ignore the language tag
// (only for right-to-left text: an English line wrapped in RLE would show its punctuation on the wrong side)
const rtl = (t) => /[\u0590-\u08FF]/.test(t);
fs.writeFileSync(out, cues.map((c, i) => `${i + 1}\n${ts(c.s)} --> ${ts(c.e)}\n${rtl(c.text) ? `\u202b${c.text}\u202c` : c.text}\n`).join("\n"));
console.log(`${cues.length} cues → ${out}`);
