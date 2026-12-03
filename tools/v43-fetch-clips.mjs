#!/usr/bin/env node
// Downloads & cuts all curated V43 clips and archival/satellite photos via tools/footage.mjs get (resumable, sequential to prevent .win / footage.json races).
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

const ITEMS = [
  // 1. High-res archival & satellite stills FIRST (enables instant thumbnail & Still QA)
  { id: "i01_three_gorges_nat", ref: "@dam-flood-china-image:0", img: true },
  { id: "i02_yangtze_spill", ref: "@dam-flood-china-image:2", img: true },
  { id: "i03_jpss_china_flood", ref: "@dam-flood-china-image:7", img: true },
  { id: "i04_menufia_canal", ref: "@dam-flood-china-image:11", img: true },
  { id: "i05_flood_dam_max", ref: "@dam-flood-china-image:14", img: true },
  { id: "i06_typhoon_taiwan", ref: "@typhoon-rain-flood-image:9", img: true },
  { id: "i07_typhoon_bavi_bw", ref: "@typhoon-rain-flood-image:6", img: true },
  { id: "i08_earth_obs_storm", ref: "@typhoon-rain-flood-image:10", img: true },

  // 2. Fast stock, NASA, Coverr & Commons video clips
  { id: "c01_oroville_spill", ref: "@dam-spillway-water-overflow-video:0", in: 5, out: 18 },
  { id: "c02_oroville_erosion", ref: "@dam-spillway-water-overflow-video:1", in: 10, out: 23 },
  { id: "c03_muddy_rapids", ref: "@flood-river-muddy-water-video:19", in: 0, out: 12 },
  { id: "c04_gpm_flood_town", ref: "@storm-flood-disaster-video:6", in: 12, out: 26, file: 1 },
  { id: "c05_flash_monsoon_river", ref: "@storm-flood-disaster-video:8", in: 5, out: 19, file: 1 },
  { id: "c06_historic_flood_street", ref: "@flood-rescue-boat-aerial-video:3", in: 0, out: 14 },
  { id: "c07_historic_flood_boat", ref: "@flood-river-muddy-water-video:1", in: 2, out: 14 },
  { id: "c08_swot_river", ref: "@flood-river-muddy-water-video:18", in: 12, out: 26, file: 1 },
  { id: "c09_dam_flow_top", ref: "@water-dam-gate-reservoir-video:2", in: 0, out: 12 },
  { id: "c10_dam_26_gates", ref: "@water-dam-gate-reservoir-video:0", in: 0, out: 14 },
  { id: "c11_medvode_gates", ref: "@hydroelectric-dam-reservoir-video:4", in: 0, out: 11 },
  { id: "c12_dam_aerial_ukr", ref: "@water-dam-gate-reservoir-video:16", in: 0, out: 12 },
  { id: "c13_dam_drone_dike", ref: "@water-dam-gate-reservoir-video:17", in: 0, out: 12 },
  { id: "c14_dam_aerial_river", ref: "@water-dam-gate-reservoir-video:18", in: 0, out: 12 },
  { id: "c15_rotterdam_concrete", ref: "@dam-concrete-river-water-video:1", in: 2, out: 14 },
  { id: "c27_china_flag", ref: "@china-1950s-1960s-1970s-video:14", in: 0, out: 12 },
  { id: "c37_blueprint_pencil", ref: "@blueprint-drafting-engineer-video:0", in: 0, out: 12 },
  { id: "c38_hydro_anim", ref: "@hydroelectric-dam-reservoir-video:0", in: 5, out: 18 },
  { id: "c39_typhoon_rita_78", ref: "@typhoon-hurricane-storm-clouds-space-video:6", in: 0, out: 10 },
  { id: "c40_typhoon_wynne_80", ref: "@typhoon-hurricane-storm-clouds-space-video:7", in: 0, out: 7 },
  { id: "c41_typhoon_sinlaku", ref: "@typhoon-hurricane-storm-clouds-space-video:2", in: 0, out: 8 },
  { id: "c42_typhoon_hagibis", ref: "@typhoon-hurricane-storm-clouds-space-video:1", in: 0, out: 11 },
  { id: "c43_typhoon_philippines", ref: "@typhoon-hurricane-storm-clouds-space-video:17", in: 4, out: 18 },
  { id: "c44_monsoon_life_1", ref: "@flood-river-muddy-water-video:21", in: 18, out: 32, file: 1 },
  { id: "c45_monsoon_repeat_1", ref: "@flood-river-muddy-water-video:22", in: 25, out: 39, file: 1 },
  { id: "c46_tropics_anim", ref: "@typhoon-hurricane-storm-clouds-space-video:10", in: 8, out: 22, file: 1 },
  { id: "c47_earth_orbit_storm", ref: "@typhoon-hurricane-storm-clouds-space-video:11", in: 10, out: 24, file: 1 },
  { id: "c48_noaa_bw_hurricane", ref: "@storm-flood-disaster-video:11", in: 10, out: 24, file: 4 },
  { id: "c49_otis_nolabel", ref: "@storm-flood-disaster-video:14", in: 15, out: 29, file: 3 },
  { id: "c50_hurricane_nicholas", ref: "@heavy-rain-storm-clouds-video:14", in: 8, out: 22 },
  { id: "c51_intense_bw_storms", ref: "@heavy-rain-storm-clouds-video:17", in: 0, out: 10 },
  { id: "c56_dark_clouds_rain", ref: "@dark-storm-clouds-rain-video:0", in: 0, out: 12 },
  { id: "c57_dark_clouds_before", ref: "@dark-storm-clouds-rain-video:2", in: 0, out: 12 },
  { id: "c58_dark_rain_clouds", ref: "@dark-storm-clouds-rain-video:3", in: 0, out: 12 },
  { id: "c59_lightning_clouds", ref: "@heavy-rain-storm-clouds-video:23", in: 0, out: 12 },
  { id: "c60_stormy_waves", ref: "@heavy-rain-storm-clouds-video:22", in: 0, out: 14 },
  { id: "c62_morse_radio_train", ref: "@morse-code-telegraph-video:1", in: 35, out: 49 },
  { id: "c63_typewriter_1", ref: "@typewriter-typing-document-video:0", in: 0, out: 12 },
  { id: "c64_typewriter_2", ref: "@typewriter-typing-document-video:7", in: 0, out: 12 },
  { id: "c67_rescue_heli", ref: "@helicopter-rescue-water-video:2", in: 0, out: 12 },
  { id: "c70_ky_mo_flood", ref: "@flood-rescue-boat-aerial-video:5", in: 12, out: 26, file: 3 },
  { id: "c71_colorado_floodplain", ref: "@water-dam-gate-reservoir-video:9", in: 10, out: 24, file: 1 },
  { id: "c72_lock_dam_6", ref: "@water-dam-gate-reservoir-video:8", in: 5, out: 19 },
  { id: "c73_kakhovka_flood_1", ref: "@hydroelectric-dam-reservoir-video:2", in: 10, out: 24 },
  { id: "c74_kakhovka_flood_2", ref: "@hydroelectric-dam-reservoir-video:3", in: 45, out: 59 },
  { id: "c75_uscg_flood_boat", ref: "@flood-rescue-boat-aerial-video:0", in: 2, out: 16 },
  { id: "c76_rheinwald_flood", ref: "@flooded-village-houses-water-video:0", in: 0, out: 10 },
  { id: "c77_indiana_flooding", ref: "@heavy-rain-storm-clouds-video:2", in: 0, out: 6.5 },
  { id: "c78_nisar_infra", ref: "@water-dam-gate-reservoir-video:10", in: 12, out: 28, file: 1 },
  { id: "c79_timelapse_storm", ref: "@dark-storm-clouds-rain-video:4", in: 0, out: 12 },
  { id: "c80_retro_typewriter", ref: "@typewriter-typing-document-video:1", in: 0, out: 12 },

  // 3. Europeana & short Archive clips
  { id: "c30_tva_dam_1", ref: "@water-dam-gate-reservoir-video:4", in: 0, out: 14 },
  { id: "c31_tva_dam_2", ref: "@water-dam-gate-reservoir-video:5", in: 0, out: 14 },
  { id: "c32_stuwdam_maas", ref: "@dam-concrete-river-water-video:15", in: 2, out: 14 },
  { id: "c33_zuiderzee_dike", ref: "@construction-workers-digging-earth-video:4", in: 5, out: 18 },
  { id: "c34_earthwork_rail", ref: "@construction-workers-digging-earth-video:3", in: 2, out: 14 },
  { id: "c35_excavation_shovel", ref: "@construction-workers-digging-earth-video:5", in: 4, out: 17 },
  { id: "c36_concrete_mixer", ref: "@construction-workers-digging-earth-video:9", in: 2, out: 14 },
  { id: "c52_heavy_rain_arch", ref: "@heavy-rain-storm-clouds-video:7", in: 2, out: 15 },
  { id: "c53_foliage_rain", ref: "@heavy-rain-storm-clouds-video:8", in: 5, out: 18 },
  { id: "c54_mud_puddle_rain", ref: "@heavy-rain-storm-clouds-video:9", in: 2, out: 14 },
  { id: "c55_downspout_rain", ref: "@heavy-rain-storm-clouds-video:10", in: 0, out: 11 },
  { id: "c65_storm_noodweer", ref: "@storm-flood-disaster-video:18", in: 2, out: 14 },
  { id: "c66_storm_europeana", ref: "@dark-storm-clouds-rain-video:8", in: 2, out: 14 },

  // 4. Long archival documentaries (sequential HTTP-window cuts; cached locally when <= 400 MB)
  { id: "c18_china_communism_1", ref: "@china-1950s-1960s-1970s-video:4", in: 45, out: 59 },
  { id: "c19_china_communism_2", ref: "@china-1950s-1960s-1970s-video:4", in: 140, out: 154 },
  { id: "c25_western_china", ref: "@china-1950s-1960s-1970s-video:6", in: 40, out: 54 },
  { id: "c28_hoover_dam_1", ref: "@hydroelectric-dam-reservoir-video:7", in: 120, out: 134, file: 3 },
  { id: "c29_hoover_dam_2", ref: "@hydroelectric-dam-reservoir-video:7", in: 420, out: 434, file: 3 },
  { id: "c68_flood_agnes_1", ref: "@storm-flood-disaster-video:1", in: 30, out: 44 },
  { id: "c69_flood_agnes_2", ref: "@storm-flood-disaster-video:1", in: 150, out: 164 },
  { id: "c61_morse_sending_1", ref: "@morse-code-telegraph-video:0", in: 45, out: 59 },
  { id: "c26_here_is_china", ref: "@china-1950s-1960s-1970s-video:1", in: 60, out: 74 },
  { id: "c20_barefoot_1", ref: "@china-1950s-1960s-1970s-video:2", in: 85, out: 99 },
  { id: "c21_barefoot_2", ref: "@china-1950s-1960s-1970s-video:2", in: 220, out: 234 },
  { id: "c22_barefoot_3", ref: "@china-1950s-1960s-1970s-video:2", in: 410, out: 424 },
  { id: "c23_barefoot_4", ref: "@china-1950s-1960s-1970s-video:2", in: 690, out: 704 },
  { id: "c24_barefoot_5", ref: "@china-1950s-1960s-1970s-video:2", in: 950, out: 964 },
  { id: "c16_china_roots_1", ref: "@china-1950s-1960s-1970s-video:0", in: 120, out: 134 },
  { id: "c17_china_roots_2", ref: "@china-1950s-1960s-1970s-video:0", in: 310, out: 324 },
];

const pub = "public/v43/footage";
const runGet = (item) => new Promise((resolve) => {
  const slugName = item.id.replace(/_/g, "-");
  const target = path.join(pub, `${slugName}.${item.img ? "jpg" : "mp4"}`);
  if (fs.existsSync(target) && fs.statSync(target).size > 4000) {
    console.log(`= skip ${slugName}`);
    return resolve({ id: item.id, ok: true });
  }
  const a = ["tools/footage.mjs", "get", "43", item.ref, "--allow", "free,credit", "--as", item.id, "--shot", item.id];
  if (item.file !== undefined) a.push("--file", String(item.file));
  if (!item.img && item.in !== undefined && item.out !== undefined) a.push("--in", String(item.in), "--out", String(item.out));
  const p = spawn(process.execPath, a, { stdio: ["ignore", "pipe", "pipe"] });
  const timer = setTimeout(() => {
    console.warn(`! timeout ${item.id}, killing`);
    try { p.kill(); } catch {}
  }, 180000);
  let err = "";
  p.stdout.on("data", (d) => { const s = d.toString().trim(); if (s.includes("✓")) console.log(s); });
  p.stderr.on("data", (d) => { err += d.toString(); });
  p.on("close", (code) => {
    clearTimeout(timer);
    if (code !== 0) console.warn(`✗ ${item.id} (${item.ref}): ${err.trim().slice(0, 140)}`);
    resolve({ id: item.id, ok: code === 0 });
  });
});

const results = [];
for (const it of ITEMS) {
  results.push(await runGet(it));
}
const ok = results.filter((r) => r.ok).length;
console.log(`Done: ${ok}/${ITEMS.length} assets ready in ${pub}`);
