#!/usr/bin/env node
// Completes all missing clips, repairs corrupt ones, and replaces flagged stock clips with clean verified ones.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

const ITEMS = [
  // Visual quality replacements (remove portrait bars / icebergs / VOA logo / green screen / Telegram overlay / VIIRS label)
  { id: "c06_historic_flood_street", ref: "@storm-flood-disaster-video:7", in: 5, out: 19, file: 2 },
  { id: "c08_swot_river", ref: "@flood-river-muddy-water-video:16", in: 10, out: 24, file: 1 },
  { id: "c43_typhoon_philippines", ref: "@typhoon-hurricane-storm-clouds-space-video:8", in: 4, out: 18 },
  { id: "c46_tropics_anim", ref: "@typhoon-hurricane-storm-clouds-space-video:4", in: 8, out: 22, file: 4 },
  { id: "c74_kakhovka_flood_2", ref: "@flooded-village-houses-water-video:2", in: 10, out: 24, file: 4 },
  { id: "c77_indiana_flooding", ref: "@storm-flood-disaster-video:15", in: 12, out: 26, file: 2 },

  // Fast fixes & HTTP 403 / timeout replacements
  { id: "c18_china_communism_1", ref: "@china-1950s-1960s-1970s-video:4", in: 45, out: 59 },
  { id: "c25_western_china", ref: "@china-1950s-1960s-1970s-video:6", in: 40, out: 54 },
  { id: "c28_hoover_dam_1", ref: "@hydroelectric-dam-reservoir-video:7", in: 120, out: 134, file: 3 },
  { id: "c29_hoover_dam_2", ref: "@hydroelectric-dam-reservoir-video:7", in: 420, out: 434, file: 3 },
  { id: "c30_tva_dam_1", ref: "@water-dam-gate-reservoir-video:4", in: 0, out: 14 },
  { id: "c44_monsoon_life_1", ref: "@flood-river-muddy-water-video:21", in: 18, out: 32, file: 1 },
  { id: "c45_monsoon_repeat_1", ref: "@flood-river-muddy-water-video:22", in: 25, out: 39, file: 2 },
  { id: "c65_storm_noodweer", ref: "@storm-flood-disaster-video:2", in: 8, out: 22, file: 4 },
  { id: "c73_kakhovka_flood_1", ref: "@flood-rescue-boat-aerial-video:1", in: 20, out: 34, file: 4 },
  { id: "c78_nisar_infra", ref: "@water-dam-gate-reservoir-video:10", in: 12, out: 28, file: 3 },
  { id: "c80_retro_typewriter", ref: "@typewriter-typing-document-video:2", in: 0, out: 12 },

  // Remaining Archive byteWindow items
  { id: "c69_flood_agnes_2", ref: "@storm-flood-disaster-video:1", in: 150, out: 164 },
  { id: "c26_here_is_china", ref: "@china-1950s-1960s-1970s-video:1", in: 60, out: 74 },
  { id: "c20_barefoot_1", ref: "@china-1950s-1960s-1970s-video:2", in: 85, out: 99 },
  { id: "c21_barefoot_2", ref: "@china-1950s-1960s-1970s-video:2", in: 220, out: 234 },
  { id: "c22_barefoot_3", ref: "@china-1950s-1960s-1970s-video:2", in: 410, out: 424 },
  { id: "c23_barefoot_4", ref: "@china-1950s-1960s-1970s-video:2", in: 690, out: 704 },
  { id: "c24_barefoot_5", ref: "@china-1950s-1960s-1970s-video:2", in: 950, out: 964 },
  { id: "c16_china_roots_1", ref: "@china-1950s-1960s-1970s-video:0", in: 120, out: 134 },
  { id: "c17_china_roots_2", ref: "@china-1950s-1960s-1970s-video:0", in: 310, out: 324 },
];

const FORCE_REPLACE = new Set([
  "c06_historic_flood_street",
  "c08_swot_river",
  "c43_typhoon_philippines",
  "c46_tropics_anim",
  "c74_kakhovka_flood_2",
  "c77_indiana_flooding",
]);

const pub = "public/v43/footage";
let ok = 0;
for (const it of ITEMS) {
  const slug = it.id.replace(/_/g, "-");
  const target = path.join(pub, `${slug}.mp4`);
  if (fs.existsSync(target)) {
    if (FORCE_REPLACE.has(it.id)) {
      fs.rmSync(target, { force: true });
    } else {
      const pr = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", target], { encoding: "utf8" });
      if (pr.status === 0 && parseFloat(pr.stdout) >= 3) {
        console.log(`= skip ${slug}`);
        ok++;
        continue;
      }
      fs.rmSync(target, { force: true });
    }
  }
  const a = ["tools/footage.mjs", "get", "43", it.ref, "--allow", "free,credit", "--as", it.id, "--shot", it.id, "--in", String(it.in), "--out", String(it.out)];
  if (it.file !== undefined) a.push("--file", String(it.file));
  const success = await new Promise((resolve) => {
    const p = spawn(process.execPath, a, { stdio: ["ignore", "pipe", "pipe"] });
    const t = setTimeout(() => { console.warn(`! timeout ${it.id}`); try { p.kill(); } catch {} }, 420000);
    p.stdout.on("data", (d) => { const s = d.toString().trim(); if (s.includes("✓")) console.log(s); });
    p.stderr.on("data", (d) => { const s = d.toString().trim(); if (s) console.warn(s); });
    p.on("close", (code) => { clearTimeout(t); resolve(code === 0); });
  });
  if (success) ok++;
}
console.log(`Fix-clips finished: ${ok}/${ITEMS.length} succeeded.`);
