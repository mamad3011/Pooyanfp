#!/usr/bin/env node
// NFP Publisher · Instagram — our own connection to the Instagram API with Instagram Login (no Composio).
// Runs in GitHub Actions (.github/workflows/instagram.yml). Secret: IG_ACCESS_TOKEN (long-lived, ~60 days; `refresh` extends it).
// Account: Black Garage (@blackgarage.media). Never prints the token. No npm packages (Node 22 fetch).
//
// Commands
//   whoami                                         username, id, followers, posts (connection test)
//   posts [n]                                      last n posts (id, type, date, link)
//   reel <video.mp4> --caption <caption.txt> [--cover-ms 0] [--no-feed] [--comment <first-comment.txt>]
//   story <video.mp4|image.jpg>                    a still image becomes a 7-second video story (ffmpeg)
//   comment <mediaId> <text.txt>                   e.g. hashtags as the first comment
//   insights <mediaId>                             views, reach, likes, comments, saves, shares, avg watch time
//   refresh                                        extend the token by ~60 days (run monthly; workflow does it)
// Text arguments are files in the repo (Persian text and hashtags travel safely that way).
// Image posts and carousels need a public image URL, which a private repo cannot give: use Composio for those.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const V = "v21.0";
const G = process.env.IG_TEST_BASE || "https://graph.instagram.com"; // test hook (local mock server)
const argv = process.argv.slice(2);
const flag = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const pos = argv.filter((x, i) => !x.startsWith("--") && !(argv[i - 1]?.startsWith("--") && !["--no-feed"].includes(argv[i - 1])));
const [cmd, ...rest] = pos;
const summary = (s) => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + "\n"); };
const out = (o) => console.log(JSON.stringify(o, null, 2));
const die = (m) => { console.error("✗ " + m); summary("✗ " + m); process.exit(1); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function need(p) {
  if (!p) return p;
  if (!fs.existsSync(p) && process.env.GITHUB_ACTIONS) { try { execFileSync("git", ["sparse-checkout", "add", p], { stdio: "inherit" }); } catch {} }
  if (!fs.existsSync(p)) die(`file not found: ${p}`);
  return p;
}
const text = (p) => (p ? fs.readFileSync(need(p), "utf8").trim() : "");

const TOKEN = process.env.IG_ACCESS_TOKEN;
if (!TOKEN) die("missing secret IG_ACCESS_TOKEN (publisher/SETUP-INSTAGRAM-FA.md)");
async function api(method, p, params = {}) {
  const url = new URL(`${G}/${V}/${p}`);
  const init = { method, headers: { authorization: `Bearer ${TOKEN}` } };
  if (method === "GET") for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  else { init.headers["content-type"] = "application/json"; init.body = JSON.stringify(params); }
  const r = await fetch(url, init);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) die(`${method} /${p} → ${r.status} ${j.error?.type || ""}: ${j.error?.message || JSON.stringify(j).slice(0, 200)}${j.error?.code === 190 ? " — token expired or revoked: make a new one (SETUP-INSTAGRAM-FA.md step 5)" : ""}`);
  return j;
}
let ME = null;
async function me() { return (ME ||= await api("GET", "me", { fields: "user_id,username,name,followers_count,media_count" })); }

// resumable upload: container (upload_type=resumable) → bytes to rupload → wait FINISHED → publish
async function uploadVideo(file, params) {
  const u = await me();
  const buf = fs.readFileSync(need(file));
  const c = await api("POST", `${u.user_id}/media`, { ...params, upload_type: "resumable" });
  if (!c.uri) die(`no upload uri for container ${c.id}`);
  console.log(`… uploading ${path.basename(file)} (${(buf.length / 1048576).toFixed(1)} MB)`);
  const up = await fetch(process.env.IG_TEST_BASE ? c.uri.replace(/^https?:\/\/[^/]+/, process.env.IG_TEST_BASE) : c.uri, {
    method: "POST",
    headers: { authorization: `OAuth ${TOKEN}`, offset: "0", file_size: String(buf.length), "content-type": "application/octet-stream" },
    body: new Uint8Array(buf),
  });
  const uj = await up.json().catch(() => ({}));
  if (!up.ok || uj.success === false) die(`video upload → ${up.status}: ${JSON.stringify(uj).slice(0, 200)}`);
  for (let i = 0; i < 60; i++) {
    const s = await api("GET", c.id, { fields: "status_code,status" });
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") die(`processing ${s.status_code}: ${s.status || ""}`);
    if (i === 59) die("processing timed out (10 min)");
    await wait(process.env.IG_TEST_BASE ? 10 : 10000);
  }
  const p = await api("POST", `${u.user_id}/media_publish`, { creation_id: c.id });
  const m = await api("GET", p.id, { fields: "permalink,media_type,media_product_type,timestamp" });
  console.log(`✓ published ${m.permalink || p.id}`);
  return { id: p.id, ...m };
}
function stillToVideo(img) {
  const outp = path.join(os.tmpdir(), "story.mp4");
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-loop", "1", "-t", "7", "-i", img, "-f", "lavfi", "-t", "7", "-i", "anullsrc=r=48000:cl=stereo",
    "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x0B0B0C,format=yuv420p",
    "-c:v", "libx264", "-r", "30", "-c:a", "aac", "-shortest", "-movflags", "+faststart", outp]);
  return outp;
}

const run = {
  async whoami() {
    const u = await me();
    out(u); summary(`✓ connected: **@${u.username}** · ${u.followers_count} followers · ${u.media_count} posts`);
  },
  async posts() {
    const n = +rest[0] || 10;
    const j = await api("GET", "me/media", { fields: "id,media_type,media_product_type,timestamp,permalink,caption", limit: String(n) });
    const rows = (j.data || []).map((m) => ({ id: m.id, type: m.media_product_type || m.media_type, date: m.timestamp?.slice(0, 10), link: m.permalink, caption: (m.caption || "").split("\n")[0].slice(0, 60) }));
    out(rows); summary(rows.map((r) => `- ${r.date} · ${r.type} · ${r.link} · ${r.caption}`).join("\n"));
  },
  async reel() {
    const file = rest[0];
    const caption = text(flag("--caption"));
    const params = { media_type: "REELS", caption, share_to_feed: !has("--no-feed") };
    if (flag("--cover-ms") !== null) params.thumb_offset = +flag("--cover-ms");
    const m = await uploadVideo(file, params);
    const first = flag("--comment");
    if (first) { await api("POST", `${m.id}/comments`, { message: text(first) }); console.log("✓ first comment"); }
    out(m); summary(`✓ reel → ${m.permalink}`);
  },
  async story() {
    let file = need(rest[0]);
    if (/\.(jpe?g|png|webp)$/i.test(file)) file = stillToVideo(file);
    const m = await uploadVideo(file, { media_type: "STORIES" });
    out(m); summary(`✓ story published (${m.id})`);
  },
  async comment() {
    const c = await api("POST", `${rest[0]}/comments`, { message: text(rest[1]) });
    console.log(`✓ comment ${c.id}`); summary(`✓ comment on ${rest[0]}`);
  },
  async insights() {
    const id = rest[0];
    const base = await api("GET", id, { fields: "permalink,like_count,comments_count,media_product_type" });
    const metrics = base.media_product_type === "REELS" ? "views,reach,saved,shares,total_interactions,ig_reels_avg_watch_time" : "views,reach,saved,shares,total_interactions";
    const j = await api("GET", `${id}/insights`, { metric: metrics });
    const o = { ...base, ...Object.fromEntries((j.data || []).map((m) => [m.name, m.values?.[0]?.value])) };
    out(o); summary("```\n" + JSON.stringify(o, null, 2) + "\n```");
  },
  async refresh() {
    const url = new URL(`${G}/refresh_access_token`);
    url.searchParams.set("grant_type", "ig_refresh_token");
    url.searchParams.set("access_token", TOKEN);
    const r = await fetch(url); const j = await r.json().catch(() => ({}));
    if (!j.access_token) die(`refresh failed: ${j.error?.message || r.status}`);
    const days = Math.round((j.expires_in || 0) / 86400);
    const same = j.access_token === TOKEN;
    console.log(`✓ token refreshed · valid ~${days} days${same ? "" : " · NOTE: Instagram returned a different token string; update IG_ACCESS_TOKEN"}`);
    summary(`✓ Instagram token refreshed (~${days} days)${same ? "" : " — **update the IG_ACCESS_TOKEN secret** (new token string)"}`);
  },
}[cmd];
if (!run) die(`unknown command "${cmd || ""}". Commands: whoami posts reel story comment insights refresh`);
await run();
