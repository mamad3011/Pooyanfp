#!/usr/bin/env node
// Final surgical zero-text polish for c06, c08, c46, c65, c68, c74, c77 so zero burned-in subtitles or unrelated slates appear.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

const POLISH = [
  { id: "c46_tropics_anim", ref: "@typhoon-hurricane-storm-clouds-space-video:5", in: 8, out: 22, file: 4 },
];

for (const it of POLISH) {
  const slug = it.id.replace(/_/g, "-");
  fs.rmSync(path.join("public/v43/footage", `${slug}.mp4`), { force: true });
  const a = ["tools/footage.mjs", "get", "43", it.ref, "--allow", "free,credit", "--as", it.id, "--shot", it.id, "--in", String(it.in), "--out", String(it.out)];
  if (it.file !== undefined) a.push("--file", String(it.file));
  await new Promise((resolve) => {
    const p = spawn(process.execPath, a, { stdio: ["ignore", "pipe", "pipe"] });
    const t = setTimeout(() => { console.warn(`! timeout ${it.id}`); try { p.kill(); } catch {} }, 360000);
    p.stdout.on("data", (d) => { const s = d.toString().trim(); if (s.includes("✓")) console.log(s); });
    p.stderr.on("data", (d) => { const s = d.toString().trim(); if (s) console.warn(s); });
    p.on("close", () => { clearTimeout(t); resolve(); });
  });
}
