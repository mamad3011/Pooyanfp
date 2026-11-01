// YouTube chapters from the narration timing: you name the sections, the times come from vo.json (never guessed).
// chapters.json: [{ "at": "S:1", "title": "قلاب: چرا شب تاریک است؟" }, { "at": "W:7:نیوتن", "title": "…" }, …]
//   at = "S:n" line start · "W:n:word" word onset ("W:n:word:1" = 2nd occurrence) · or seconds; ± offset ("S:9-0.5")
// YouTube's rules (checked here): the first chapter starts at 0:00, at least 3 chapters, each at least 10 s long.
// Usage: node tools/chapters.mjs <vo.json> <chapters.json> [--offset 0] [--length <video seconds>]
//   prints the block to paste into the description and writes <chapters.json>.txt next to it.
import fs from "node:fs";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? +a[i + 1] : d; };
const [voPath, chPath] = a.filter((x, i) => !x.startsWith("--") && !a[i - 1]?.startsWith("--"));
if (!voPath || !chPath) { console.error("usage: node tools/chapters.mjs <vo.json> <chapters.json> [--offset 0] [--length s]"); process.exit(1); }
const VO = JSON.parse(fs.readFileSync(voPath, "utf8"));
const CH = JSON.parse(fs.readFileSync(chPath, "utf8"));
const OFF = opt("--offset", 0), LEN = opt("--length", (VO.total ?? 0) + OFF);
const clean = (w) => w.replace(/[،.؛:«»!؟?…"]/g, "").replace(/[ً-ْ]/g, "");
function T(v) {
  if (typeof v === "number") return v;
  const m = /^(.*?)([+-]\d*\.?\d+)?$/.exec(String(v).trim());
  const base = m[1], off = m[2] ? +m[2] : 0;
  if (/^\d*\.?\d+$/.test(base)) return +base + off;
  const [kind, n, word, occ] = base.split(":");
  const seg = VO.segs?.find((s) => s.n === +n);
  if (kind === "S") { if (!seg) throw new Error(`no line ${n}`); return seg.start + off; }
  if (kind === "W") {
    const ws = VO.words.filter((w) => w.line === +n);
    let hits = ws.filter((w) => clean(w.w) === clean(word));
    if (!hits.length) hits = ws.filter((w) => clean(w.w).startsWith(clean(word)));
    const h = hits[+(occ ?? 0)];
    if (!h) throw new Error(`word "${word}" not in line ${n}`);
    return h.s + off;
  }
  throw new Error("bad time " + v);
}
const rows = CH.map((c) => ({ t: Math.max(0, T(c.at) + OFF), title: c.title })).sort((x, y) => x.t - y.t);
rows[0].t = 0; // YouTube requires the first chapter at 0:00
const fmt = (t) => {
  const s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};
const problems = [];
if (rows.length < 3) problems.push("fewer than 3 chapters (YouTube ignores them)");
rows.forEach((r, i) => {
  const end = rows[i + 1]?.t ?? LEN;
  if (end - r.t < 10) problems.push(`"${r.title}" is ${(end - r.t).toFixed(1)} s (minimum 10 s)`);
});
const block = rows.map((r) => `${fmt(r.t)} ${r.title}`).join("\n");
fs.writeFileSync(chPath + ".txt", block + "\n");
console.log(block);
if (problems.length) { console.log("\n⚠ " + problems.join("\n⚠ ")); process.exitCode = 2; }
