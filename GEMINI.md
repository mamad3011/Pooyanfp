# Pooyanfp Video Studio — Master v4.0 Bootloader (Gemini 4 Neon, Antigravity & Mobile GitHub)

This repository (`mamad3011/Pooyanfp`) is the complete cinema video & motion-graphics production studio for:
- **`@OmittedHQ`** — English Cold War investigative documentaries & native 9:16 Shorts
- **`@darycheh_`**, **`@blackgarage.media`**, **`@mohammadpooya.fx`** & **`NFP-Alvana`** — Persian Instagram Reels, Carousels & explainers

Whenever working in this repository using **Gemini 4 Neon** (Mobile / Gem / AI Studio), **Antigravity (Desktop)**, or **CLI**, automatically load and enforce these **v4.0 / v2.0 Single-Source-of-Truth Locks** (superseding all older v1/v2/v3 drafts):

## 1. Master Production Locks (Mandatory Auto-Load)
- **`OMITTED_MASTER_VIDEO_LOCK.md` (v4.0)** — Complete `@OmittedHQ` YouTube standard:
  - 90-day Cold War Niche Lock, `Category 27` (Education), High-RPM Tier-1 focus
  - 55/45 Rim-Lit Thumbnail Science, 3 A/B/C Test & Compare variants + 24h/48h CTR Rescue
  - 30s/60s Thriller Hooks, Overlapping Open Loops, 45% Midpoint Re-Hook, Human Anchor, Tangible Scale Metaphors, Depth-of-Field Archival Camera
  - **Binge Session-Time Engine:** Zero farewells; 10–15s End-Screen Bridge Hook + 3-Video Linked Clusters
  - **4-Act Narrative Color Reset** + **90% Real Moving Video / 10% 3D Tilted Maps & Diagrams** (`>=80%` real moving video for Shorts, native `1080×1920`, zero letterbox)
  - **4-Layer Diegetic Soundscape & Foley (`-14 LUFS`, 0 silence >0.45s)** + M&E Stem for Multi-Language Audio Dubbing
  - **12 Hard Automated QC Gates in `publisher/omitted_gate.py`** (including Gate 12: First-30s Zero-Yellow-Dollar Ad Shield & Final-15s Anti-Farewell Bridge Check) + personal **NFP Publisher** (`10k units/day`, `privacy: "private"` default)
- **`INSTAGRAM_REELS_MASTER_LOCK.md` (v2.0)** — Dedicated Persian Instagram standard (`@darycheh_`, `@blackgarage.media`, `@mohammadpooya.fx`):
  - 0–3s visual/emotional hook, 1.5–2.5s visual rhythm, high-contrast 3:4 grid covers, Comment-to-DM Keyword Funnel, 48h Reel + Carousel Double-Hit, Diegetic Foley, Anti-Shadowban Shield, 72h Insights Autopsy
- **`CINETIC_V3_SKILL.md`** — Code-driven 2D/RTL motion design & automated pace QC (`tempo.py`)
- **`.claude/skills/`** — `footnote-showrunner`, `nfp-alvana`, `alvana-audio`, `remotion-best-practices`, `remotion-motion-graphics`, `video-talkcraft`, `video-shotcraft`, `viral-motion-styles`

## 2. Upgraded Cinema Voice, 100-SFX Foley, HD/4K Footage & Pinterest Style Stack
- **Master Cinema Voice Engine v2.0 (`tools/gemini-tts.mjs`):**
  - 7 locked presets (`omitted-doc`, `omitted-short`, `omitted-dark`, `omitted-quote`, `darycheh-fa`, `blackgarage-fa`, `pooya-fx`) + `--master` Broadcast Cinema Vocal Chain (`highpass 75Hz`, `125Hz` chest warmth, `3.2kHz` presence, de-ess, optical compression, `-16 LUFS`).
- **100-SFX Cinema Foley Pack + 16 Music Stems (`public/audio/foley-pack/FOLEY_PACK_INDEX.json` v2.0):**
  - Curated CC0 & Mixkit-Free WAV SFX + Dark/Tension/Documentary stems, expandable live with zero API keys via `node tools/alvana-get.mjs` and **`node tools/mixkit-audio.mjs sfx|music <topic> --wav`**.
- **11-Source HD/4K Footage Hub (`tools/footage.mjs` + `FOOTAGE.md` + `nfp-archive/`):**
  - 8 live zero-key HD/4K sources (`coverr`, `mixkit`, `nasa`, `archive`, `commons`, `cleveland`, `wellcome`, `europeana`) + 3 instant-enable 4K sources (`pexels`, `pixabay`, `unsplash` via `.env`).
  - Always read `.claude/skills/nfp-alvana/FOOTAGE.md` before sourcing real footage or archival photos; starter template in `src/footage-starter/`, components in `src/footage/`, and mandatory caption credits via `node tools/footage.mjs credits NN`.
  - **Local NFP Archive Web App (`nfp-archive/`):** When the owner asks to open the footage archive page («صفحه‌ی آرشیو فوتیج رو باز کن»), launch `node nfp-archive/server.mjs --open` in the background and share `http://127.0.0.1:47821` (also launchable directly via `nfp-archive/start.bat`).
- **Pinterest & Visual Style DNA Extractor (`tools/pinterest-style.mjs` + `tools/ref-study.mjs`):**
  - Extracts dominant 6-color HEX palette, lighting mood, aspect ratio, cut cadence & audio hits (`STYLE_DNA.json`) from any Pinterest pin URL or local reference images/MP4s.

## 3. Non-Negotiable Owner Rules
1. **Language:** Always reply to the owner strictly in concise **Iranian colloquial Persian (Tehrani)**. Keep video narration/captions in each channel's target language (`en` for `@OmittedHQ`, `fa-IR` for Persian Reels).
2. **Real Moving Footage & Zero Repeats:** Prioritize HD/4K real moving video first (`>=90%` long-form, `>=80%` Shorts). Never repeat any clip (`count === 1`). Visually audit contact sheets before final render.
3. **12-Gate Hard Blocker & Privacy Lock:** Every `@OmittedHQ` upload MUST pass `python publisher/omitted_gate.py` with `EXIT=0` and upload first as `privacy: "private"` via personal NFP Publisher. Never publish publicly or delete live videos without explicit owner approval.
