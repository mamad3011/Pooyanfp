// Final technical check of a finished video before it is published — the measurable half of the pre-publish audit
// (the content half is the checklist in .claude/skills/nfp-alvana/PUBLISH.md §5).
// Checks: size/aspect for the target, fps, duration, audio present, integrated loudness and true peak (EBU R128),
// a dark or black first frame, black stretches, long silences, file size for phone delivery.
// Usage: node tools/qc.mjs <video.mp4> [--for reel|short|youtube|post]
//   exit 0 = all ✓ · 2 = warnings (⚠) · 1 = a blocking problem (✗)
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";

const a = process.argv.slice(2);
const file = a.find((x) => !x.startsWith("--"));
const fi = a.indexOf("--for");
if (!file || !fs.existsSync(file)) { console.error("usage: node tools/qc.mjs <video.mp4> [--for reel|short|youtube|post]"); process.exit(1); }
const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file]).toString());
const v = probe.streams.find((s) => s.codec_type === "video"), au = probe.streams.find((s) => s.codec_type === "audio");
const W = v?.width ?? 0, H = v?.height ?? 0, dur = +probe.format.duration, mb = +probe.format.size / 1e6;
const [fn, fd] = (v?.avg_frame_rate ?? "0/1").split("/").map(Number);
const fps = fd ? fn / fd : 0;
const target = fi >= 0 ? a[fi + 1] : H > W ? "reel" : "youtube";
const rows = [];
const add = (lvl, item, detail) => rows.push({ lvl, item, detail });

// ── picture
const SPEC = {
  reel: { w: 1080, h: 1920, max: 180, label: "Instagram Reel 9:16" },
  short: { w: 1080, h: 1920, max: 180, label: "YouTube Short 9:16" },
  youtube: { w: 1920, h: 1080, max: Infinity, label: "YouTube 16:9" },
  post: { w: 1080, h: 1350, max: 60, label: "Instagram feed 4:5" },
}[target] ?? { w: W, h: H, max: Infinity, label: target };
const ratioOk = Math.abs(W / H - SPEC.w / SPEC.h) < 0.01;
add(ratioOk && W >= SPEC.w ? "ok" : ratioOk ? "warn" : "fail", "size", `${W}×${H} (${SPEC.label} wants ${SPEC.w}×${SPEC.h})`);
add(fps >= 23.9 && fps <= 60.1 ? "ok" : "warn", "fps", fps.toFixed(2));
// platform length limits change; these were the published ones when this tool was written — check before relying on them
add(dur <= SPEC.max ? "ok" : "warn", "length", `${dur.toFixed(1)} s${SPEC.max < Infinity ? ` (limit for ${target}: ${SPEC.max} s — check the platform's current rule)` : ""}`);
add(v?.codec_name === "h264" && v?.pix_fmt === "yuv420p" ? "ok" : "warn", "codec", `${v?.codec_name} ${v?.pix_fmt} (h264 yuv420p plays everywhere)`);

// first frame: thumbnails/feeds show it; the kit's rule is "first frame never dark"
const yavg = (t) => {
  const r = spawnSync("ffmpeg", ["-v", "info", "-ss", String(t), "-i", file, "-frames:v", "1", "-vf", "signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"]).stderr.toString();
  const m = /YAVG=([\d.]+)/.exec(r);
  return m ? +m[1] : null;
};
const y0 = yavg(0);
add(y0 === null ? "warn" : y0 > 40 ? "ok" : y0 > 18 ? "warn" : "fail", "first frame", y0 === null ? "not measured" : `brightness ${y0.toFixed(0)}/255${y0 <= 40 ? " — dark first frame (feeds and the cover show it)" : ""}`);
const bd = spawnSync("ffmpeg", ["-v", "info", "-i", file, "-vf", "blackdetect=d=0.5:pix_th=0.06", "-an", "-f", "null", "-"]).stderr.toString();
const blacks = [...bd.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
add(blacks.length ? "warn" : "ok", "black stretches", blacks.length ? blacks.map(([s, e]) => `${s.toFixed(1)}–${e.toFixed(1)} s`).join(", ") : "none ≥ 0.5 s");

// ── sound
if (!au) add(target === "post" ? "warn" : "fail", "audio", "no audio track");
else {
  const r = spawnSync("ffmpeg", ["-nostdin", "-v", "info", "-i", file, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.toString();
  const I = +(/I:\s+(-?[\d.]+) LUFS/.exec(r.slice(r.lastIndexOf("Summary")))?.[1] ?? NaN);
  const TP = +(/Peak:\s+(-?[\d.]+) dBFS/.exec(r.slice(r.lastIndexOf("Summary")))?.[1] ?? NaN);
  add(Math.abs(I + 14) <= 1.5 ? "ok" : Math.abs(I + 14) <= 3 ? "warn" : "fail", "loudness", `${I.toFixed(1)} LUFS (kit target −14)`);
  add(TP <= -1 ? "ok" : TP <= 0 ? "warn" : "fail", "true peak", `${TP.toFixed(1)} dBTP (≤ −1)`);
  const sd = spawnSync("ffmpeg", ["-nostdin", "-v", "info", "-i", file, "-vn", "-af", "silencedetect=n=-45dB:d=2.5", "-f", "null", "-"]).stderr.toString();
  const sil = [...sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  add(sil.length ? "warn" : "ok", "silences", sil.length ? sil.map(([s, e]) => `${s.toFixed(1)}–${e.toFixed(1)} s`).join(", ") : "none ≥ 2.5 s");
}
add(mb <= 45 ? "ok" : "warn", "file size", `${mb.toFixed(1)} MB${mb > 45 ? " (deliver.mjs makes a phone copy)" : ""}`);

const ICON = { ok: "✓", warn: "⚠", fail: "✗" };
for (const r of rows) console.log(`${ICON[r.lvl]} ${r.item}: ${r.detail}`);
process.exitCode = rows.some((r) => r.lvl === "fail") ? 1 : rows.some((r) => r.lvl === "warn") ? 2 : 0;
