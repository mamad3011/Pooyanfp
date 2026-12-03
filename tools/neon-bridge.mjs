#!/usr/bin/env node
// Bridge between Pooyanfp YouTube/Instagram studio tools and Neon Video Studio (`neon-cli`).
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NEON_CMD = path.join(os.homedir(), "bin", "neon-cli.cmd");
const PACK_DIR = path.join(os.homedir(), ".neon-video", "packs", "omitted-alvana");

const runNeon = (args, opts = {}) => {
  const r = spawnSync(NEON_CMD, args, {
    encoding: "utf8",
    shell: true,
    stdio: opts.capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  if (r.status !== 0 && !opts.allowFail) {
    throw new Error(`neon-cli ${args.join(" ")} failed (exit ${r.status}): ${r.stderr || r.stdout || ""}`);
  }
  return r;
};

const [cmd = "check", numArg, outArg] = process.argv.slice(2);

if (cmd === "check") {
  const launcher = path.join(process.env.LOCALAPPDATA || "", "Programs", "NeonVideoStudio", "NeonVideoStudio", "bin", "launcher.exe");
  const bun = path.join(os.homedir(), ".bun", "bin", "bun.exe");
  console.log("Desktop launcher:", fs.existsSync(launcher) ? launcher : "MISSING");
  console.log("Bun runtime     :", fs.existsSync(bun) ? bun : "MISSING");
  console.log("neon-cli        :", fs.existsSync(NEON_CMD) ? NEON_CMD : "MISSING");
  console.log("FX Pack         :", fs.existsSync(path.join(PACK_DIR, "pack.json")) ? PACK_DIR : "MISSING");
  const t = runNeon(["templates", "OmittedTitleCard"], { capture: true, allowFail: true });
  console.log("Pack template   :", t.status === 0 ? "✓ OmittedTitleCard schema loaded" : `✗ ${t.stderr || t.stdout}`);
  process.exit(t.status === 0 ? 0 : 1);
}

if (cmd === "script" || cmd === "plan") {
  if (!numArg) throw new Error("Usage: node tools/neon-bridge.mjs <script|plan> <NN> [outFile]");
  const nn = numArg.padStart(2, "0");
  const linesPath = path.join(ROOT, "videos", nn, "lines.json");
  const voPath = path.join(ROOT, "src", `v${nn}`, "vo.json");
  const lines = JSON.parse(fs.readFileSync(linesPath, "utf8"));
  const vo = fs.existsSync(voPath) ? JSON.parse(fs.readFileSync(voPath, "utf8")) : { segs: [] };

  if (cmd === "script") {
    const sectionsMap = new Map();
    lines.forEach((ln, idx) => {
      const secTitle = ln.act || ln.section || "Main";
      if (!sectionsMap.has(secTitle)) sectionsMap.set(secTitle, { title: secTitle, status: "approved", lines: [] });
      const seg = vo.segs?.[idx];
      sectionsMap.get(secTitle).lines.push({
        say: ln.text || ln.say || "",
        show: ln.visual || ln.show || ln.shot || "",
        ...(seg ? { at: Number(seg.start.toFixed(2)), duration: Number((seg.end - seg.start).toFixed(2)) } : {}),
      });
    });
    const outFile = outArg || path.join(ROOT, "videos", nn, "neon-script.json");
    fs.writeFileSync(outFile, JSON.stringify({ sections: [...sectionsMap.values()] }, null, 2));
    console.log(`✓ Wrote ${outFile}`);
    process.exit(0);
  }

  // cmd === "plan": generates an atomic `neon-cli apply` plan placing voiceover + footage clips + Omitted overlays
  const mixWav = path.join(ROOT, "public", `v${nn}`, "mix.wav");
  const footDir = path.join(ROOT, "public", `v${nn}`, "footage");
  const ops = [];
  const metaPath = path.join(ROOT, "videos", nn, "meta.json");
  const title = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")).title : `Episode ${nn}`;

  ops.push({
    route: "/api/timeline/insert",
    body: {
      kind: "component",
      componentName: "OmittedTitleCard",
      props: { brand: "OMITTED", title: `Episode ${nn}`, subtitle: title, accentColor: "#E62117", bgColor: "#0A1120" },
      at: "0s",
      duration: "2.4s",
    },
  });

  if (fs.existsSync(footDir)) {
    const mp4s = fs.readdirSync(footDir).filter((f) => f.endsWith(".mp4")).sort().slice(0, 20);
    let cursor = 0;
    for (const f of mp4s) {
      const seg = vo.segs?.[ops.length - 1];
      const dur = seg ? Math.max(3, Number((seg.end - seg.start).toFixed(2))) : 6;
      ops.push({
        route: "/api/assets/import",
        body: { path: path.join(footDir, f), at: `${cursor.toFixed(2)}s`, duration: `${dur}s` },
      });
      cursor += dur;
    }
  }
  const outFile = outArg || path.join(ROOT, "videos", nn, "neon-plan.json");
  fs.writeFileSync(outFile, JSON.stringify({ mixAudio: fs.existsSync(mixWav) ? mixWav : null, ops }, null, 2));
  console.log(`✓ Wrote ${outFile} (${ops.length} ops)`);
  process.exit(0);
}

console.error("Unknown command. Use: check | script <NN> | plan <NN>");
process.exit(1);
