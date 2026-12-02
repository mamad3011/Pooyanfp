// Shorts / Reels from a horizontal film, designed for the phone screen (not a letterboxed 16:9 strip):
//   • the picture zoomed to fill most of the 9:16 frame (centre crop, --zoom), over a blurred dark copy of itself
//   • a hook title on top for the whole clip (kicker line in serif italic + big uppercase hook, *word* = accent colour)
//   • word-by-word captions under the picture, the spoken word in the accent colour (from vo.json / captions.json)
// The first frame is never dark (feed preview). Brand defaults = Omitted / @OmittedHQ (CHANNEL.md); change with flags.
// Usage:
//   node tools/shortify.mjs <in.mp4> <out.mp4> --from 222 --to 265 --words src/v05/vo.json \
//        --kicker "Goldsboro, 1961" --hook "It's on *arm*" [--offset 0] [--zoom 1.6] [--x 0.5]
//        [--accent #E0312B] [--text #F2EBDD] [--max 4] [--fade 0.25]
//   --words: vo.json ({words:[{w,s,e}]}) or captions.json ([{words:[{w,s,e}]}]); times on the film's timeline
//            (--offset shifts them, e.g. when the film has an intro before the narration)
//   --x: which part of the frame to keep when zoomed (0 = left, 0.5 = centre, 1 = right)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [inp, out] = a.filter((x, i) => !x.startsWith("--") && !a[i - 1]?.startsWith("--"));
if (!inp || !out || !a.includes("--from") || !a.includes("--to")) {
  console.error('usage: node tools/shortify.mjs <in.mp4> <out.mp4> --from s --to s [--words vo.json] [--kicker "…"] [--hook "… *word* …"]');
  process.exit(1);
}
const FROM = +opt("--from"), TO = +opt("--to"), DUR = TO - FROM, OFF = +opt("--offset", 0);
const ZOOM = +opt("--zoom", 1.45), X = Math.min(1, Math.max(0, +opt("--x", 0.5))), MAX = +opt("--max", 4), FADE = +opt("--fade", 0.25);
const hex = (h) => h.replace("#", ""); // RRGGBB → ASS &HBBGGRR&
const ass = (h) => { const c = hex(h); return `&H${c.slice(4, 6)}${c.slice(2, 4)}${c.slice(0, 2)}&`; };
const ACC = opt("--accent", "#E0312B"), TXT = opt("--text", "#F2EBDD");
const W = 1080, H = 1920;
// picture box: zoomed 16:9 frame, cropped to the full width; sits between the hook (top) and the captions (bottom)
const FH = Math.round((W * ZOOM * 9) / 16 / 2) * 2, FW = Math.round((FH * 16) / 9 / 2) * 2, FY = 360;
const CAP_Y = FY + FH + 130; // caption baseline, inside the reel safe zone (~1290–1400)

// ── words in the clip
let words = [];
const wf = opt("--words", null);
if (wf) {
  const J = JSON.parse(fs.readFileSync(wf, "utf8"));
  const all = Array.isArray(J) ? J.flatMap((c) => c.words) : J.words;
  words = all
    .map((w) => ({ w: String(w.w).replace(/\[[^\]]*\]/g, "").trim(), s: w.s + OFF - FROM, e: w.e + OFF - FROM }))
    .filter((w) => w.w && w.e > 0 && w.s < DUR);
}
// chunks of ≤ MAX words, broken after punctuation
const chunks = [];
let cur = [];
for (const w of words) {
  cur.push(w);
  if (cur.length >= MAX || /[.,;:!?"”)]$/.test(w.w)) { chunks.push(cur); cur = []; }
}
if (cur.length) chunks.push(cur);

const t = (s) => {
  s = Math.max(0, Math.min(DUR, s));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${sec.toFixed(2).padStart(5, "0")}`;
};
const esc = (s) => s.replace(/[{}]/g, "").replace(/\\/g, "");
const hookAss = esc(opt("--hook", "")).toUpperCase().replace(/\*([^*]+)\*/g, `{\\c${ass(ACC)}}$1{\\c${ass(TXT)}}`);
const lines = [];
const kicker = opt("--kicker", "");
if (kicker) lines.push(`Dialogue: 0,${t(0)},${t(DUR)},Kicker,,0,0,0,,${esc(kicker)}`);
if (hookAss) lines.push(`Dialogue: 0,${t(0)},${t(DUR)},Hook,,0,0,0,,${hookAss}`);
chunks.forEach((c, ci) => {
  const end = ci + 1 < chunks.length ? Math.min(chunks[ci + 1][0].s, c[c.length - 1].e + 0.6) : Math.min(DUR, c[c.length - 1].e + 0.6);
  c.forEach((w, wi) => {
    const s = wi === 0 ? c[0].s : w.s, e = wi + 1 < c.length ? c[wi + 1].s : end;
    if (e <= s) return;
    const txt = c.map((x, k) => (k === wi ? `{\\c${ass(ACC)}}${esc(x.w)}{\\c${ass(TXT)}}` : esc(x.w))).join(" ");
    lines.push(`Dialogue: 1,${t(s)},${t(e)},Cap,,0,0,0,,${txt}`);
  });
});
const ASS = `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Kicker,Libre Baskerville,46,${ass(TXT)},${ass(TXT)},&H00000000&,&H80000000&,0,1,0,0,100,100,0,0,1,0,2,8,60,60,110,1
Style: Hook,Oswald,128,${ass(TXT)},${ass(TXT)},&H00000000&,&H80000000&,1,0,0,0,100,100,1,0,1,0,3,8,50,50,175,1
Style: Cap,Oswald,88,${ass(TXT)},${ass(TXT)},&H00101010&,&HA0000000&,1,0,0,0,100,100,1,0,1,4,2,2,70,70,${H - CAP_Y},1
`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shortify-"));
const assFile = path.join(tmp, "subs.ass");
fs.writeFileSync(assFile, ASS + "\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n" + lines.join("\n") + "\n");

const fontsDir = path.resolve("public/fonts");
const cropX = `(iw-${W})*${X}`;
let vf =
  `[0:v]split[a][b];` +
  `[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:2,eq=brightness=-0.28:saturation=0.7[bg];` +
  `[b]scale=${FW}:${FH}:flags=lanczos,crop=${W}:${FH}:${cropX}:0[fg];` +
  `[bg][fg]overlay=0:${FY},` +
  `drawbox=x=0:y=${FY - 3}:w=${W}:h=3:color=0x${hex(ACC)}@0.9:t=fill,` +
  `drawbox=x=0:y=${FY + FH}:w=${W}:h=3:color=0x${hex(ACC)}@0.9:t=fill,` +
  `ass=${assFile.replace(/:/g, "\\:")}:fontsdir=${fontsDir.replace(/:/g, "\\:")},setsar=1`;
if (FADE > 0) vf += `,fade=t=out:st=${Math.max(0, DUR - FADE).toFixed(3)}:d=${FADE}`;
vf += "[v]";
const af = FADE > 0 ? `afade=t=in:d=${FADE},afade=t=out:st=${Math.max(0, DUR - FADE).toFixed(3)}:d=${FADE}` : "anull";
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(FROM), "-t", String(DUR), "-i", inp,
  "-filter_complex", vf, "-map", "[v]", "-map", "0:a?", "-af", af,
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30",
  "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
console.log(`✓ ${out} · ${DUR.toFixed(1)}s · ${chunks.length} caption chunks · picture ${W}×${FH} at y=${FY}`);
