#!/usr/bin/env node
// NFP Publisher · YouTube — our own connection to the YouTube Data API v3 (no Composio, our own Google Cloud quota).
// Runs in GitHub Actions (.github/workflows/youtube.yml); secrets come from the repository's Actions secrets:
//   YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN  (setup: publisher/SETUP-FA.md)
// Never prints a token. No npm packages (Node 22 fetch).
//
// Commands
//   whoami                                   channel name, id, subscribers, videos (connection test)
//   videos [n]                               the last n uploads (id, privacy, title)
//   stats [n]                                views, likes, comments of the last n uploads + channel totals
//   analytics [days] [metrics] [dims] [filters] [sort]   any YouTube Analytics report (needs yt-analytics.readonly)
//   reach [days]                             impressions + CTR per video (Reporting API; first run creates the job)
//   upload <video.mp4> --meta <meta.json>    resumable upload + thumbnail + captions + playlist from the meta file
//   update <videoId> --meta <meta.json>      change title / description / tags / category / privacy / publishAt only
//   thumb <videoId> <image.png|jpg>          custom thumbnail (channel must be phone-verified)
//   caption <videoId> <lang> <file.srt> [name]
//   playlist <videoId> <playlistId>
//   comments [n]                             viewer comment threads (needsAnswer = channel has not replied)
//   reply <threadId> <file.txt>             answer a comment as the channel
//   privacy <videoId> <private|unlisted|public> [--at 2026-11-20T17:30:00Z]   (--at = scheduled publish, needs private)
//
// meta.json: { "title", "description", "tags": [], "categoryId": "27", "defaultLanguage": "en",
//              "privacy": "private", "publishAt": null, "madeForKids": false,
//              "thumbnail": "videos/05/thumb.png", "playlistId": "PL…",
//              "captions": [{ "lang": "en", "name": "English", "file": "videos/05/subtitles.srt" }] }
// Paths are relative to the repository root. In Actions the repo is a sparse checkout; files are pulled on demand.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const G = process.env.YT_TEST_BASE || "https://www.googleapis.com"; // test hook (local mock server)
const API = `${G}/youtube/v3`;
const UP = `${G}/upload/youtube/v3`;
const TOKEN_URL = process.env.YT_TEST_BASE ? `${G}/token` : "https://oauth2.googleapis.com/token";
const argv = process.argv.slice(2);
const flag = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const pos = argv.filter((x, i) => !x.startsWith("--") && !argv[i - 1]?.startsWith("--"));
const [cmd, ...rest] = pos;
const summary = (s) => { if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + "\n"); };
const out = (o) => { console.log(JSON.stringify(o, null, 2)); };
const die = (m) => { console.error("✗ " + m); summary("✗ " + m); process.exit(1); };

// ── files: pull on demand from a sparse checkout (Actions); plain read elsewhere
function need(p) {
  if (!p) return p;
  if (!fs.existsSync(p) && process.env.GITHUB_ACTIONS) {
    try { execFileSync("git", ["sparse-checkout", "add", p], { stdio: "inherit" }); } catch {}
  }
  if (!fs.existsSync(p)) die(`file not found: ${p}`);
  return p;
}
const readMeta = () => { const m = flag("--meta"); return m ? JSON.parse(fs.readFileSync(need(m), "utf8")) : {}; };

// ── auth
let TOKEN = null;
async function token() {
  if (TOKEN) return TOKEN;
  const clean = (v) => (v || "").replace(/[^A-Za-z0-9_\-\/.]/g, "");
  const id = clean(process.env.YT_CLIENT_ID), secret = clean(process.env.YT_CLIENT_SECRET), refresh = clean(process.env.YT_REFRESH_TOKEN);
  if (!id || !secret || !refresh) die("missing secrets YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN (publisher/SETUP-FA.md)");
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }),
  });
  const j = await r.json();
  if (!j.access_token) die(`token refresh failed: ${j.error || r.status} ${j.error_description || ""} — if "invalid_grant", the refresh token expired or was revoked: make a new one (SETUP-FA.md step 5)`);
  TOKEN = j.access_token;
  return TOKEN;
}
async function call(method, url, body, headers = {}, opts = {}) {
  const h = { authorization: `Bearer ${await token()}`, ...headers };
  if (body && !(body instanceof Uint8Array) && typeof body !== "string") { h["content-type"] = "application/json"; body = JSON.stringify(body); }
  const r = await fetch(url, { method, headers: h, body });
  const text = await r.text();
  let j = null; try { j = text ? JSON.parse(text) : {}; } catch { j = { raw: text.slice(0, 300) }; }
  if (!r.ok) {
    const reason = j?.error?.errors?.[0]?.reason || j?.error?.status || r.status;
    const msg = `${method} ${url.split("?")[0]} → ${r.status} ${reason}: ${j?.error?.message || text.slice(0, 200)}`;
    if (opts.throwOnError) {
      const err = new Error(msg);
      err.status = r.status;
      err.reason = String(reason);
      throw err;
    }
    die(msg);
  }
  return { j, r };
}

// ── pieces
async function thumb(videoId, file, opts = {}) {
  const buf = fs.readFileSync(need(file));
  const type = /\.png$/i.test(file) ? "image/png" : "image/jpeg";
  if (buf.length > 2 * 1024 * 1024) die(`thumbnail over 2 MB (${(buf.length / 1048576).toFixed(1)} MB): export a JPG`);
  await call("POST", `${UP}/thumbnails/set?videoId=${videoId}&uploadType=media`, new Uint8Array(buf), { "content-type": type }, opts);
  console.log(`✓ thumbnail ${file}`);
}
async function caption(videoId, lang, file, name = lang, opts = {}) {
  const body = fs.readFileSync(need(file));
  const B = "nfp" + Date.now();
  const meta = JSON.stringify({ snippet: { videoId, language: lang, name, isDraft: false } });
  const parts = Buffer.concat([
    Buffer.from(`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${B}\r\nContent-Type: application/octet-stream\r\n\r\n`),
    body, Buffer.from(`\r\n--${B}--`),
  ]);
  await call("POST", `${UP}/captions?part=snippet&uploadType=multipart`, new Uint8Array(parts), { "content-type": `multipart/related; boundary=${B}` }, opts);
  console.log(`✓ caption ${lang} (${name})`);
}
async function captionUpdate(videoId, lang, file, name = lang) {
  const { j: cl } = await call("GET", `${API}/captions?part=snippet&videoId=${videoId}`);
  const match = (cl.items || []).find((x) => x.snippet.language === lang && x.snippet.trackKind !== "asr");
  if (!match) { await caption(videoId, lang, file, name); return; }
  const body = fs.readFileSync(need(file));
  const B = "nfp" + Date.now();
  const meta = JSON.stringify({ id: match.id, snippet: { isDraft: false } });
  const parts = Buffer.concat([
    Buffer.from(`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${B}\r\nContent-Type: application/octet-stream\r\n\r\n`),
    body, Buffer.from(`\r\n--${B}--`),
  ]);
  await call("PUT", `${UP}/captions?part=snippet&uploadType=multipart`, new Uint8Array(parts), { "content-type": `multipart/related; boundary=${B}` });
  console.log(`✓ caption UPDATED ${lang} (${match.id})`);
}
async function captionDel(videoId, lang) {
  const { j: cl } = await call("GET", `${API}/captions?part=snippet&videoId=${videoId}`);
  const matches = (cl.items || []).filter((x) => x.snippet.language === lang && x.snippet.trackKind !== "asr");
  for (const m of matches) {
    await call("DELETE", `${API}/captions?id=${m.id}`);
    console.log(`✓ caption DELETED ${lang} (${m.id})`);
  }
}
async function captionGet(videoId, lang = "en", kind = "asr") {
  const { j: cl } = await call("GET", `${API}/captions?part=snippet&videoId=${videoId}`);
  const match = (cl.items || []).find((x) => x.snippet.language === lang && x.snippet.trackKind === kind);
  if (!match) die(`caption ${lang}:${kind} not found on ${videoId}`);
  const r = await fetch(`${API}/captions/${match.id}?tfmt=srt`, { headers: { authorization: `Bearer ${await token()}` } });
  const text = await r.text();
  if (!r.ok) die(`GET captions/${match.id} → ${r.status}: ${text.slice(0, 300)}`);
  console.log("===CAPTION_START===");
  console.log(text);
  console.log("===CAPTION_END===");
}
const CAPTION_PRIORITY = ["en", "fa", "es", "pt-BR", "de", "fr", "hi", "id", "ar", "ru", "ja", "ko", "it", "tr", "zh-Hans"];
const capRank = (lang) => { const i = CAPTION_PRIORITY.indexOf(lang); return i >= 0 ? i : 99; };

async function thumbBulk(dir) {
  need(dir);
  const files = fs.readdirSync(dir)
    .filter((f) => /\.(jpg|jpeg|png)$/i.test(f))
    .sort();
  let ok = 0, skipped = 0;
  for (const f of files) {
    const videoId = path.parse(f).name;
    try {
      await thumb(videoId, path.join(dir, f), { throwOnError: true });
      ok++;
    } catch (e) {
      console.warn(`⚠ SKIPPED thumbnail ${videoId} (${e.message || e})`);
      skipped++;
    }
  }
  console.log(`thumbbulk summary: ok=${ok}, skipped=${skipped}`);
}

async function captionBulk(videoId, dir) {
  need(dir);
  const names = {
    en: "English", fa: "Persian", es: "Spanish", pt: "Portuguese", "pt-BR": "Portuguese (Brazil)",
    de: "German", fr: "French", hi: "Hindi", id: "Indonesian", ar: "Arabic", nl: "Dutch",
    ru: "Russian", ja: "Japanese", ko: "Korean", it: "Italian", tr: "Turkish", "zh-Hans": "Chinese (Simplified)",
  };
  const files = fs.readdirSync(dir)
    .filter((f) => f.endsWith(".srt") && !f.includes("asr") && !f.includes("SYNCED"))
    .sort((a, b) => {
      const ma = a.match(/_([a-z]{2}(?:-[A-Za-z]{2,4})?)\.srt$/);
      const mb = b.match(/_([a-z]{2}(?:-[A-Za-z]{2,4})?)\.srt$/);
      return capRank(ma?.[1] || "") - capRank(mb?.[1] || "") || a.localeCompare(b);
    });
  for (const f of files) {
    const m = f.match(/_([a-z]{2}(?:-[A-Za-z]{2,4})?)\.srt$/);
    if (!m) continue;
    const lang = m[1];
    await captionUpdate(videoId, lang, path.join(dir, f), names[lang] || lang);
  }
}
async function addToPlaylist(videoId, playlistId) {
  const { j: has } = await call("GET", `${API}/playlistItems?part=id&maxResults=1&playlistId=${playlistId}&videoId=${videoId}`);
  if (has.items?.length) { console.log(`= playlist ${playlistId} (already in it)`); return; }
  await call("POST", `${API}/playlistItems?part=snippet`, { snippet: { playlistId, resourceId: { kind: "youtube#video", videoId } } });
  console.log(`✓ playlist ${playlistId}`);
}
function snippetFrom(m, base = {}) {
  const s = { ...base };
  for (const k of ["title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage"]) if (m[k] !== undefined) s[k] = m[k];
  if (!s.categoryId) s.categoryId = "27"; // Education
  return s;
}
function statusFrom(m, base = {}) {
  const st = { ...base };
  if (m.privacy) st.privacyStatus = m.privacy;
  if (m.publishAt) { st.privacyStatus = "private"; st.publishAt = m.publishAt; }
  if (m.madeForKids !== undefined) st.selfDeclaredMadeForKids = !!m.madeForKids;
  return st;
}
async function extras(videoId, m) {
  if (m.thumbnail) {
    try { await thumb(videoId, m.thumbnail); }
    catch (e) { console.warn(`⚠ thumbnail skipped: ${e.message}`); }
  }
  if (m.playlistId) {
    try { await addToPlaylist(videoId, m.playlistId); }
    catch (e) { console.warn(`⚠ playlist skipped: ${e.message}`); }
  }
  const deferredCaptions = [];
  if (m.captions?.length) {
    let have = new Set();
    try {
      const { j: cl } = await call("GET", `${API}/captions?part=snippet&videoId=${videoId}`, null, {}, { throwOnError: true });
      have = new Set((cl.items || []).filter((x) => x.snippet.trackKind !== "asr").map((x) => x.snippet.language));
    } catch (e) {
      console.warn(`⚠ captions list skipped (${e.reason || e.status}): ${e.message}`);
    }
    const ordered = [...m.captions].sort((a, b) => capRank(a.lang) - capRank(b.lang));
    let quotaHit = false;
    for (const c of ordered) {
      if (have.has(c.lang)) { console.log(`= caption ${c.lang} (already there)`); continue; }
      if (quotaHit) { deferredCaptions.push(c.lang); continue; }
      try {
        await caption(videoId, c.lang, c.file, c.name || c.lang, { throwOnError: true });
      } catch (e) {
        if (e.status === 403 && /quota/i.test(e.reason + " " + e.message)) {
          quotaHit = true;
          deferredCaptions.push(c.lang);
          console.warn(`⚠ YouTube daily quota reached on caption '${c.lang}' — video upload succeeded; remaining captions deferred for next quota reset.`);
        } else {
          console.warn(`⚠ caption '${c.lang}' failed (${e.status || ""}): ${e.message}`);
          deferredCaptions.push(c.lang);
        }
      }
    }
    if (deferredCaptions.length) {
      console.log(`ℹ deferred captions (${deferredCaptions.length}): ${deferredCaptions.join(", ")}`);
      summary(`⚠ deferred captions (quota): ${deferredCaptions.join(", ")}`);
    }
  }
  return { deferredCaptions };
}

// ── commands
async function whoami() {
  const { j } = await call("GET", `${API}/channels?part=snippet,statistics&mine=true`);
  const c = j.items?.[0];
  if (!c) die("no channel on this Google account (pick the channel when you authorize)");
  const o = { channel: c.snippet.title, id: c.id, handle: c.snippet.customUrl, subscribers: c.statistics.subscriberCount, videos: c.statistics.videoCount };
  out(o); summary(`✓ connected: **${o.channel}** (${o.handle}) · ${o.subscribers} subscribers · ${o.videos} videos`);
}
async function videos(n = 10) {
  const { j: ch } = await call("GET", `${API}/channels?part=contentDetails&mine=true`);
  const up = ch.items[0].contentDetails.relatedPlaylists.uploads;
  const { j } = await call("GET", `${API}/playlistItems?part=snippet,status&maxResults=${n}&playlistId=${up}`);
  const rows = j.items.map((x) => ({ id: x.snippet.resourceId.videoId, privacy: x.status.privacyStatus, title: x.snippet.title }));
  out(rows); summary(rows.map((r) => `- ${r.id} · ${r.privacy} · ${r.title}`).join("\n"));
}
async function stats(n = 12) {
  const { j: ch } = await call("GET", `${API}/channels?part=contentDetails,statistics&mine=true`);
  const up = ch.items[0].contentDetails.relatedPlaylists.uploads;
  const { j: pl } = await call("GET", `${API}/playlistItems?part=snippet&maxResults=${n}&playlistId=${up}`);
  const ids = pl.items.map((x) => x.snippet.resourceId.videoId).join(",");
  const { j } = await call("GET", `${API}/videos?part=snippet,statistics,contentDetails,status&id=${ids}`);
  const rows = j.items.map((v) => ({ id: v.id, published: (v.status.publishAt || v.snippet.publishedAt || "").slice(0, 16), privacy: v.status.privacyStatus, duration: v.contentDetails.duration, views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comments: +v.statistics.commentCount || 0, title: v.snippet.title }));
  out({ channel: ch.items[0].statistics, videos: rows });
  summary(rows.map((r) => `- ${r.id} · ${r.published} · ${r.views} views · ${r.likes} likes · ${r.title}`).join("\n"));
}
// ── analytics (needs scope yt-analytics.readonly on the refresh token, and YouTube Analytics + Reporting APIs enabled)
const YA = process.env.YT_TEST_BASE ? `${G}/ya` : "https://youtubeanalytics.googleapis.com/v2";
const YR = process.env.YT_TEST_BASE ? `${G}/yr` : "https://youtubereporting.googleapis.com/v1";
const day = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
/** analytics [days=7] [metrics] [dimensions] [filters] [sort] → any YouTube Analytics report, e.g.
 *  analytics 28 views,averageViewPercentage,averageViewDuration video "" -views */
async function analytics(days = 7, metrics = "views,estimatedMinutesWatched,subscribersGained,averageViewPercentage", dimensions = "", filters = "", sort = "") { // use "-" to skip a positional argument
  const q = new URLSearchParams({ ids: "channel==MINE", startDate: day(days), endDate: day(0), metrics });
  if (dimensions) q.set("dimensions", dimensions);
  if (filters) q.set("filters", filters);
  if (sort) q.set("sort", sort);
  if (dimensions === "video") q.set("maxResults", "50");
  const { j } = await call("GET", `${YA}/reports?${q}`);
  const cols = (j.columnHeaders || []).map((c) => c.name);
  const rows = (j.rows || []).map((r) => Object.fromEntries(r.map((v, i) => [cols[i], v])));
  out({ from: day(days), to: day(0), rows });
  summary([`| ${cols.join(" | ")} |`, `|${cols.map(() => "---").join("|")}|`, ...(j.rows || []).map((r) => `| ${r.join(" | ")} |`)].join("\n"));
}
/** reach: impressions + click-through rate per video from the YouTube Reporting API (bulk report channel_reach_basic_a1).
 *  The first run creates the daily job; Google fills the reports ~2 days later. */
async function reach(days = 14) {
  const TYPE = "channel_reach_basic_a1";
  const { j: jobs } = await call("GET", `${YR}/jobs`);
  let job = (jobs.jobs || []).find((x) => x.reportTypeId === TYPE);
  if (!job) {
    const { j } = await call("POST", `${YR}/jobs`, { reportTypeId: TYPE, name: "nfp-reach" });
    job = j; console.log(`✓ created reporting job ${job.id} (${TYPE}); first reports appear in ~2 days`);
    summary(`✓ reach job created (${TYPE}); data in ~2 days`); return;
  }
  const { j: rep } = await call("GET", `${YR}/jobs/${job.id}/reports?startTimeAtOrAfter=${day(days)}T00:00:00Z`);
  const list = (rep.reports || []).sort((a, b) => a.startTime.localeCompare(b.startTime));
  if (!list.length) { console.log("no reach reports yet (Google needs ~2 days after the job was created)"); summary("reach: no reports yet"); return; }
  const agg = {};
  for (const r of list) {
    const res = await fetch(r.downloadUrl, { headers: { authorization: `Bearer ${await token()}` } });
    const csv = (await res.text()).trim().split("\n");
    const h = csv[0].split(",");
    const iv = h.indexOf("video_id"), ii = h.indexOf("video_thumbnail_impressions"), ic = h.indexOf("video_thumbnail_impressions_ctr");
    for (const line of csv.slice(1)) {
      const c = line.split(","); const v = c[iv]; if (!v) continue;
      const imp = +c[ii] || 0, ctr = +c[ic] || 0;
      agg[v] ??= { video: v, impressions: 0, clicks: 0 };
      agg[v].impressions += imp; agg[v].clicks += imp * ctr;
    }
  }
  const rows = Object.values(agg).map((a) => ({ ...a, clicks: Math.round(a.clicks), ctr: a.impressions ? +(100 * a.clicks / a.impressions).toFixed(2) : 0 })).sort((a, b) => b.impressions - a.impressions);
  out({ reports: list.length, from: list[0].startTime, to: list.at(-1).endTime, rows });
  summary(rows.map((r) => `- ${r.video} · ${r.impressions} impressions · CTR ${r.ctr}%`).join("\n"));
}
/** channel: read the channel's branding (description, keywords, trailer, country) and its home-page sections */
async function channel() {
  const { j } = await call("GET", `${API}/channels?part=brandingSettings,snippet&mine=true`);
  const c = j.items[0]; const b = c.brandingSettings.channel || {};
  const { j: sec } = await call("GET", `${API}/channelSections?part=snippet,contentDetails&mine=true`);
  out({ id: c.id, title: c.snippet.title, description: b.description ?? c.snippet.description, keywords: b.keywords, unsubscribedTrailer: b.unsubscribedTrailer, country: b.country, defaultLanguage: b.defaultLanguage,
    sections: (sec.items || []).map((x) => ({ id: x.id, type: x.snippet.type, position: x.snippet.position, title: x.snippet.title, playlists: x.contentDetails?.playlists })) });
}
/** channelset <json>: { description?, keywords?, unsubscribedTrailer?, country?, defaultLanguage? } → merged into brandingSettings.channel */
async function channelset(file) {
  const m = JSON.parse(fs.readFileSync(need(file), "utf8"));
  const { j } = await call("GET", `${API}/channels?part=brandingSettings&mine=true`);
  const c = j.items[0]; const ch = { ...(c.brandingSettings.channel || {}) };
  for (const k of ["description", "keywords", "unsubscribedTrailer", "country", "defaultLanguage"]) if (m[k] !== undefined) ch[k] = m[k];
  await call("PUT", `${API}/channels?part=brandingSettings`, { id: c.id, brandingSettings: { ...c.brandingSettings, channel: ch } });
  console.log("✓ channel branding updated: " + Object.keys(m).join(", ")); summary("✓ channel updated");
}
/** a video over GitHub's 100 MB file limit is committed as <file>.part00, .part01, …: join them here */
function readVideo(f) {
  need(f);
  if (fs.existsSync(f)) return fs.readFileSync(f);
  const dir = path.dirname(f), base = path.basename(f) + ".part";
  need(dir);
  const ps = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.startsWith(base)).sort() : [];
  if (!ps.length) die(`missing ${f} (and no ${base}NN parts)`);
  console.log(`joining ${ps.length} parts of ${f}`);
  return Buffer.concat(ps.map((n) => fs.readFileSync(path.join(dir, n))));
}
async function upload(file) {
  const m = readMeta();
  if (!m.title) die("meta needs a title");
  const buf = readVideo(file);
  const body = { snippet: snippetFrom(m), status: statusFrom({ privacy: "private", ...m }) };
  const t = await token();
  const init = await fetch(`${UP}/videos?uploadType=resumable&part=snippet,status`, {
    method: "POST",
    headers: { authorization: `Bearer ${t}`, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/*", "x-upload-content-length": String(buf.length) },
    body: JSON.stringify(body),
  });
  if (!init.ok) { const e = await init.text(); die(`upload start → ${init.status}: ${e.slice(0, 300)}`); }
  const loc = init.headers.get("location");
  console.log(`… uploading ${path.basename(file)} (${(buf.length / 1048576).toFixed(1)} MB)`);
  const put = await fetch(loc, { method: "PUT", headers: { "content-type": "video/*", "content-length": String(buf.length) }, body: new Uint8Array(buf) });
  const v = await put.json().catch(() => ({}));
  if (!put.ok || !v.id) die(`upload → ${put.status}: ${JSON.stringify(v).slice(0, 300)}`);
  console.log(`✓ uploaded https://youtu.be/${v.id} · ${v.status?.privacyStatus}${v.status?.publishAt ? " · publishAt " + v.status.publishAt : ""}`);
  if (v.status?.uploadStatus === "rejected") die(`rejected: ${v.status.rejectionReason}`);
  await extras(v.id, m);
  summary(`✓ **${m.title}** → https://youtu.be/${v.id} (${v.status?.privacyStatus})`);
  out({ id: v.id, url: `https://youtu.be/${v.id}`, privacy: v.status?.privacyStatus });
}
async function update(videoId, meta) {
  const m = meta || readMeta();
  const { j } = await call("GET", `${API}/videos?part=snippet,status&id=${videoId}`);
  const cur = j.items?.[0];
  if (!cur) die(`video ${videoId} not found on this channel`);
  const snippet = snippetFrom(m, { title: cur.snippet.title, description: cur.snippet.description, tags: cur.snippet.tags, categoryId: cur.snippet.categoryId, defaultLanguage: cur.snippet.defaultLanguage });
  // keep embeddable / publicStatsViewable / license: a status PUT without them resets them to false
  const status = statusFrom(m, { privacyStatus: cur.status.privacyStatus, selfDeclaredMadeForKids: cur.status.selfDeclaredMadeForKids, embeddable: cur.status.embeddable ?? true, publicStatsViewable: cur.status.publicStatsViewable ?? true, license: cur.status.license || "youtube" });
  await call("PUT", `${API}/videos?part=snippet,status`, { id: videoId, snippet, status });
  console.log(`✓ updated ${videoId}`);
  await extras(videoId, m);
  summary(`✓ updated https://youtu.be/${videoId}`);
}
/** updates <json>: one file, many videos — [{ "id": "…", …same fields as --meta }] (one Actions run for a whole repackage) */
/** inspect <id>: what the watch page has now (title, description, tags, thumbnail, captions, playlists) */
async function inspect(videoId) {
  const { j } = await call("GET", `${API}/videos?part=snippet,status,contentDetails&id=${videoId}`);
  const v = j.items?.[0]; if (!v) die(`video ${videoId} not found`);
  const { j: cl } = await call("GET", `${API}/captions?part=snippet&videoId=${videoId}`);
  const o = { id: videoId, privacy: v.status.privacyStatus, publishAt: v.status.publishAt, publishedAt: v.snippet.publishedAt, duration: v.contentDetails.duration,
    title: v.snippet.title, descriptionChars: (v.snippet.description || "").length, descriptionStart: (v.snippet.description || "").slice(0, 160),
    tags: v.snippet.tags || [], categoryId: v.snippet.categoryId, defaultLanguage: v.snippet.defaultLanguage, defaultAudioLanguage: v.snippet.defaultAudioLanguage,
    madeForKids: v.status.selfDeclaredMadeForKids, thumbnails: Object.keys(v.snippet.thumbnails || {}), thumbUrl: v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url,
    captions: (cl.items || []).map((x) => `${x.snippet.language}:${x.snippet.trackKind}`) };
  out(o); summary("```json\n" + JSON.stringify(o, null, 1) + "\n```");
}
/** studio: full channel review in one run (channel totals, every video, 28/7-day analytics, traffic, geography, audience, CTR) */
async function studio() {
  const sec = (t) => console.log(`\n===== ${t} =====`);
  sec("channel"); await whoami();
  sec("videos (lifetime)"); await stats(40);
  sec("28d totals"); await analytics(28, "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost,likes,comments,shares");
  sec("28d per video"); await analytics(28, "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,likes,shares", "video", "", "-views");
  sec("28d daily"); await analytics(28, "views,subscribersGained", "day", "", "day");
  sec("28d traffic"); await analytics(28, "views,estimatedMinutesWatched", "insightTrafficSourceType", "", "-views");
  sec("28d countries"); await analytics(28, "views", "country", "", "-views");
  sec("28d age/gender"); await analytics(28, "viewerPercentage", "ageGroup,gender", "", "");
  sec("28d subscribed vs not"); await analytics(28, "views,averageViewPercentage", "subscribedStatus", "", "");
  sec("28d devices"); await analytics(28, "views", "deviceType", "", "-views");
  sec("reach (CTR)"); await reach(28);
}
async function updates(file) {
  const list = JSON.parse(fs.readFileSync(need(file), "utf8"));
  for (const { id, ...m } of list) await update(id, m);
}
async function rebrand() {
  const { j: ch } = await call("GET", `${API}/channels?part=contentDetails&mine=true`);
  const up = ch.items[0].contentDetails.relatedPlaylists.uploads;
  const { j: pl } = await call("GET", `${API}/playlistItems?part=snippet&maxResults=50&playlistId=${up}`);
  const ids = pl.items.map((x) => x.snippet.resourceId.videoId);
  const { j } = await call("GET", `${API}/videos?part=snippet,status&id=${ids.join(",")}`);
  const cleanText = (s) => (s || "")
    .replace(/@FootnoteAmericaTruth|@footnote_america/gi, "@OmittedHQ")
    .replace(/History has an official story\.\s*We read the footnotes\./gi, "The official record ends here.")
    .replace(/This is Footnote America\./gi, "This is Omitted.")
    .replace(/Subscribe to Footnote America/gi, "Subscribe to Omitted (@OmittedHQ)")
    .replace(/Footnote\s*America/gi, "Omitted");
  const cleanTags = (tags = []) => {
    const seen = new Set();
    const outTags = [];
    for (const raw of tags) {
      const t = /^@?footnote\s*america(truth)?$/i.test(raw.trim()) ? "Omitted" : cleanText(raw);
      const key = t.toLowerCase();
      if (t && !seen.has(key)) { seen.add(key); outTags.push(t); }
    }
    return outTags;
  };
  const changed = [];
  for (const v of j.items || []) {
    const title = cleanText(v.snippet.title);
    const description = cleanText(v.snippet.description);
    const tags = cleanTags(v.snippet.tags || []);
    const sameTags = JSON.stringify(tags) === JSON.stringify(v.snippet.tags || []);
    if (title === v.snippet.title && description === v.snippet.description && sameTags) continue;
    const snippet = { title, description, tags, categoryId: v.snippet.categoryId || "27", ...(v.snippet.defaultLanguage ? { defaultLanguage: v.snippet.defaultLanguage } : {}), ...(v.snippet.defaultAudioLanguage ? { defaultAudioLanguage: v.snippet.defaultAudioLanguage } : {}) };
    const status = { privacyStatus: v.status.privacyStatus, ...(v.status.publishAt ? { publishAt: v.status.publishAt } : {}), selfDeclaredMadeForKids: v.status.selfDeclaredMadeForKids, embeddable: v.status.embeddable ?? true, publicStatsViewable: v.status.publicStatsViewable ?? true, license: v.status.license || "youtube" };
    await call("PUT", `${API}/videos?part=snippet,status`, { id: v.id, snippet, status });
    changed.push({ id: v.id, title });
    console.log(`✓ rebranded ${v.id} · ${title}`);
  }
  out({ checked: (j.items || []).length, updated: changed.length, videos: changed });
  summary(changed.length ? changed.map((c) => `- ✓ ${c.id} · ${c.title}`).join("\n") : "no videos needed rebranding");
}
async function privacy(videoId, p) {
  const { j } = await call("GET", `${API}/videos?part=status&id=${videoId}`);
  const cur = j.items?.[0]; if (!cur) die(`video ${videoId} not found`);
  const at = flag("--at");
  const status = { privacyStatus: at ? "private" : p, selfDeclaredMadeForKids: cur.status.selfDeclaredMadeForKids, embeddable: cur.status.embeddable ?? true, publicStatsViewable: cur.status.publicStatsViewable ?? true, license: cur.status.license || "youtube" };
  if (at) status.publishAt = at;
  await call("PUT", `${API}/videos?part=status`, { id: videoId, status });
  console.log(`✓ ${videoId} → ${at ? "scheduled " + at : p}`);
  summary(`✓ https://youtu.be/${videoId} → ${at ? "scheduled " + at : p}`);
}

async function diag() {
  // shape checks only: never prints a secret, only lengths and safe markers
  const shape = (name, v) => {
    if (!v) return `${name}: MISSING`;
    const t = v.trim();
    const notes = [];
    if (t !== v) notes.push("has spaces/newlines at the ends");
    if (/["'\s]/.test(t)) notes.push("contains quotes or spaces inside");
    const odd = [...t].map((ch, i) => [ch, i]).filter(([ch]) => !/[A-Za-z0-9_\-\/.]/.test(ch));
    if (odd.length) notes.push(`${odd.length} unusual char(s): ` + odd.slice(0, 5).map(([ch, i]) => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")} at ${i}/${t.length}`).join(", "));
    return `${name}: length ${t.length}${notes.length ? " · " + notes.join(", ") : ""}`;
  };
  const { YT_CLIENT_ID: id = "", YT_CLIENT_SECRET: sec = "", YT_REFRESH_TOKEN: rt = "" } = process.env;
  const cl = (v) => v.replace(/[^A-Za-z0-9_\-\/.]/g, "");
  const lines = [
    shape("YT_CLIENT_ID", id) + (id.trim().endsWith(".apps.googleusercontent.com") ? " · ends with .apps.googleusercontent.com ✓" : " · ✗ should end with .apps.googleusercontent.com") + (id.trim().startsWith("982876488708-") ? " · project 982876488708 ✓" : " · ✗ not the NFP Publisher client"),
    shape("YT_CLIENT_SECRET", sec) + (sec.trim().startsWith("GOCSPX-") ? " · starts GOCSPX- ✓" : " · ✗ should start with GOCSPX-"),
    shape("YT_REFRESH_TOKEN", rt) + (rt.trim().startsWith("1//") ? " · starts 1// ✓" : rt.trim().startsWith("ya29.") ? " · ✗ this is an ACCESS token (ya29.), not the refresh token" : rt.trim().startsWith("4/") ? " · ✗ this is the AUTHORIZATION CODE (4/…), not the refresh token" : " · ✗ should start with 1//"),
  ];
  try {
    const r = await fetch(TOKEN_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: cl(id), client_secret: cl(sec), refresh_token: cl(rt), grant_type: "refresh_token" }) });
    const j = await r.json().catch(() => ({}));
    lines.push(`token endpoint (after removing unusual chars): ${r.status} ${j.access_token ? "OK ✓" : (j.error || "") + " · " + (j.error_description || "")}`);
  } catch (e) { lines.push(`token endpoint: network error ${e.message}`); }
  console.log(lines.join("\n")); summary(lines.map((l) => "- " + l).join("\n"));
}

// ── comments: viewer threads on the whole channel, flagged when the channel has not answered yet
async function comments(n = 30) {
  const { j: ch } = await call("GET", `${API}/channels?part=id&mine=true`);
  const me = ch.items[0].id;
  const { j } = await call("GET", `${API}/commentThreads?part=snippet,replies&allThreadsRelatedToChannelId=${me}&maxResults=${Math.min(100, n)}&order=time`);
  const rows = (j.items || []).map((t) => {
    const c = t.snippet.topLevelComment.snippet;
    const reps = (t.replies?.comments || []).map((r) => ({ by: r.snippet.authorChannelId?.value === me ? "CHANNEL" : r.snippet.authorDisplayName, text: r.snippet.textOriginal, at: r.snippet.publishedAt.slice(0, 16) }));
    const mine = c.authorChannelId?.value === me;
    const last = reps.length ? reps[reps.length - 1].by : (mine ? "CHANNEL" : c.authorDisplayName);
    return { thread: t.id, video: t.snippet.videoId, at: c.publishedAt.slice(0, 16), by: mine ? "CHANNEL" : c.authorDisplayName, text: c.textOriginal, replies: reps, needsAnswer: last !== "CHANNEL" };
  });
  out(rows);
  summary(rows.filter((r) => r.needsAnswer).map((r) => `- **${r.by}** on ${r.video}: ${r.text}`).join("\n") || "no unanswered comments");
}
// reply <threadId> <file.txt>: answer a viewer comment as the channel (text from a committed file)
async function reply(parentId, file) {
  const text = fs.readFileSync(need(file), "utf8").trim();
  const { j } = await call("POST", `${API}/comments?part=snippet`, { snippet: { parentId, textOriginal: text } });
  console.log(`✓ replied ${j.id}`); summary(`✓ replied to ${parentId}`);
}
// comment <videoId> <file.txt>: post a top-level comment on a video as the channel
async function comment(videoId, file) {
  const text = fs.readFileSync(need(file), "utf8").trim();
  const { j } = await call("POST", `${API}/commentThreads?part=snippet`, { snippet: { videoId, topLevelComment: { snippet: { textOriginal: text } } } });
  console.log(`✓ commented ${j.id} on ${videoId}`); summary(`✓ commented on https://youtu.be/${videoId}`);
}

const run = {
  whoami, diag, videos: () => videos(+rest[0] || 10), stats: () => stats(+rest[0] || 12), analytics: () => { const o = (x) => (x && x !== "-" && x !== '""' ? x : undefined); return analytics(+rest[0] || 7, o(rest[1]), o(rest[2]), o(rest[3]), o(rest[4])); }, reach: () => reach(+rest[0] || 14), upload: () => upload(rest[0]), update: () => update(rest[0]), inspect: () => inspect(rest[0]), studio, updates: () => updates(rest[0]), rebrand, channel, channelset: () => channelset(rest[0]),
  thumb: () => thumb(rest[0], rest[1]), caption: () => caption(rest[0], rest[1], rest[2], rest[3]),
  captionupdate: () => captionUpdate(rest[0], rest[1], rest[2], rest[3]),
  captiondel: () => captionDel(rest[0], rest[1]),
  captionget: () => captionGet(rest[0], rest[1] || "en", rest[2] || "asr"),
  captionbulk: () => captionBulk(rest[0], rest[1]),
  thumbbulk: () => thumbBulk(rest[0]),
  playlist: () => addToPlaylist(rest[0], rest[1]), privacy: () => privacy(rest[0], rest[1]),
  comments: () => comments(+rest[0] || 30), reply: () => reply(rest[0], rest[1]), comment: () => comment(rest[0], rest[1]),
}[cmd];
if (!run) die(`unknown command "${cmd || ""}". Commands: ${"whoami videos inspect studio stats analytics reach comments reply channel channelset upload update updates thumb caption playlist privacy"}`);
await run();
