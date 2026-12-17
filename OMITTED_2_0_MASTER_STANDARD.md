# 🔒 OMITTED 2.0 MASTER PRODUCTION STANDARD (FEDERAL-RESERVE VAULT LOCK)
**Channel:** Omitted (`@OmittedHQ` · `UC6huBoCqiXejfi2OZKjyQlg`)
**Repo:** `mamad3011/Pooyanfp`
**Drive Folder:** `OmittedHQ-AutoPublish` (`1iRE_U6ruq6CgVw_RKMIV-KxcOpug8ojY`)
**Enforced by Code:** `publisher/omitted_gate.py` (automatically executed by `publisher/drive_youtube_autopublish.py` before upload!)
**Benchmark:** Lemmino · Fern · Imperial · Johnny Harris

---

## LAW 1 — ZERO-MISMATCHED & ZERO-REPEATED B-ROLL VAULT (HARD CODE GATE)
- **Zero Repeats:** NO clip may appear more than ONCE in the entire video (not even at a different offset `ss=`). `clips[i % len(clips)]` modulo looping is STRICTLY BANNED.
- **Automated Forensic Enforcement (`publisher/omitted_gate.py`):**
  1. Checks `shotlist.json` / `edit_manifest.json` (if present in bundle) for any duplicate `clip_id`/`source`/`url` -> **INSTANT REJECT**.
  2. Runs video-level **perceptual dHash repeat detection** across the rendered MP4: if ≥3 consecutive 2s windows (≥6s) match an earlier scene >30s away (`hamming <= 4`), **GitHub Actions REJECTS the upload** and logs the exact repeating timestamps to `gate_report.json` and `upload_status.json`.
- **100% Vision Audit:** Every clip MUST be visually verified (first, middle, last frame) against the spoken sentence. Unrelated stock (teacups, wrong-era title cards like `Operation Crossroads`, contradictory archive labels) = **INSTANT REJECT**.

## LAW 2 — VISUAL STORYTELLING RATIO (45 / 35 / 20 Anti-Wallpaper Lock)
- **40–45% Custom Motion Graphics & Data Cinema (Remotion + Three.js):** Tactical maps with coordinates/distances, 3D cutaways/diagrams, FOIA document zoom-ins with `#E62117` crimson highlights, evidence timelines.
- **30–35% Vision-Audited Authentic Archival Film:** Exact era, exact subject, zero repeats.
- **15–25% Dark-Mood Cinematic Reconstructions:** `#0A1120` / `#E62117` moody dark renders with subtle camera push/parallax.
- **Cadence:** Visual change every **6–12 seconds**; custom map/diagram/document graphic every **25–35 seconds**.

## LAW 3 — PACKAGING-FIRST & THUMBNAIL-TO-FIRST-FRAME CONTINUITY
- Lock **1) Evergreen Topic, 2) Title (<58 chars, curiosity + number, zero demonetization triggers), 3) 10/10 Thumbnail (3-color lock `#0A1120`/`#FFFFFF`/`#E62117`, max 4 words, verified at 360px + A/B/C <1.95 MB)** BEFORE writing the full script.
- `00:00–00:05` must visually match the Thumbnail. **BANNED in first 30s:** slow brand logo cards (`00:08 DECLASSIFIED · OMITTED`).

## LAW 4 — OPEN-LOOP THRILLER SCRIPTING (Zero Wikipedia Intros)
- `00:00–00:08`: Open *in media res* on paradox/lie/shock. No textbook intros.
- `00:08–00:35`: Visual proof + central question that resolves only in the final act.
- **Re-hook every 3–4 minutes** before closing the previous chapter.
- Keep Title, first 2 lines of Description, and first 30s monetization-safe & clear for Western audiences (`Tehran`, not `Pasteur`; `removing`/`cover-up`, not graphic triggers).

## LAW 5 — CINEMA-GRADE SOUND & VOICE ARCHITECTURE
- **HARD BAN:** Looping one music beat >90s; flat monotone TTS; >0.4s 0dB digital silence (`silencedetect`).
- **Mandatory:** 3–5 musical act stems + Silence Drops + 40 Hz Sub-Bass + Foley SFX (`alvana-audio`) + 0.4–0.8s dramatic vocal pauses before reveals.

## LAW 6 — RUNTIME, NICHE DISCIPLINE & NATIVE 3-SHORTS FUNNEL
- **Target Runtime (Owner Lock, 2026-12-17):** **Minimum 25 minutes** (target **25–35 minutes**) of 10/10 visual density — ZERO repeated or mismatched clips.
- **Niche Lock:** 100% **Evergreen Military / Intelligence / Nuclear / Cold War / Declassified Cover-Ups & Engineering Disasters** (NO breaking geopolitical news, NO 1776/general history).
- **Mandatory Full Bundle:** 15-lang `.srt` + A/B/C compressed thumbnails + Pinned Comment + `▶ WATCH NEXT` backlinks via `channel_ops.json` + **3 Native 9:16 Shorts** (24h apart at `22:30 Tehran` = `19:00 UTC`, `#FFFFFF` + `#FF3B30` safe-area captions, Related Video linked in YouTube Studio).
- **Brand & Quota Lock:** Brand is strictly **`Omitted` (`@OmittedHQ`)** (never `OmittedFiles` or `Footnote America`). Uploads use `mamad3011/Pooyanfp` (`privacy: "private"` default).

## LAW 7 — ODYSSEY-GRADE ASSET SCALE, HUMAN IMMERSION & COMPILATION FLYWHEEL
1. **Multi-Source Zero-Repeat Asset Pool:** Pull unique moving clips from **Pixabay + Mixkit + Coverr + NARA + Wikimedia Commons** (**180–250+ unique visual assets** per 25–35 min episode; **300–400+** per 60-min compilation) + **Natural Earth custom maps** + explicitly labeled **`RECONSTRUCTION`** dark cinematic scenes. Enforced automatically by `publisher/omitted_gate.py`.
2. **Second-Person Human Stakes ("YOU" Immersion):** Open every episode with a concrete human protagonist and second-person immersion (*"Imagine..."* / *"You are..."*) instead of dry third-person textbook intros.
3. **55/45 Clean Thumbnail Composition:** Keep Omitted's `#0A1120` / `#FFFFFF` / `#E62117` palette with **55% one massive iconic focal scene on the LEFT + 45% massive 2-line bold text over clean dark negative space on the RIGHT** (zero clutter, dark bottom-right timestamp corner).
4. **Original Scene-Matched Score:** Distinct custom per-act musical stems (ElevenLabs / Gemini Music) — never one repetitive free loop.
5. **25+ Min Episodes -> 60+ Min Mega-Compilation Flywheel:** Ship **1 ultra-polished 25–35 min episode/week** + 3 native Shorts; after every 2–3 related episodes, compile them into one seamless **60–90 minute TV/Binge mega-documentary** with a unifying narrative bridge for Watch Hours & Session Time.
