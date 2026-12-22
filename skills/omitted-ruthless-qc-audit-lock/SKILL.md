---
name: omitted-ruthless-qc-audit-lock
description: Mandatory 3-persona ruthless QC, YPP monetization stress-test, and Tier-1 viral/retention audit lock for @OmittedHQ and Pooyanfp Video Studio final video outputs. Use whenever auditing, reviewing, scoring, quality-checking, or preparing to render/release any documentary, YouTube video, or Shorts package before publishing, or when the user asks for a strict frame-by-frame audit, 12-gate QC verification, YPP Reused/Inauthentic Content check, or FIX ALL & RENDER pass.
---

# Omitted Ruthless QC Audit Lock

Enforce a three-persona, evidence-backed quality control and monetization audit on every `@OmittedHQ` and Pooyanfp Video Studio video output before release. Passing automated technical gates is only the floor; every video must be 100% YPP-safe, visually pure, spoiler-free, and engineered for >8% CTR and >50% AVD in Tier-1 markets.

## When to Use

- Auditing any rendered documentary, rough cut, director's cut, or Shorts package before upload.
- Running a YPP Human Reviewer stress-test for Reused/Inauthentic Content, Limited Ads (Yellow Dollar), or Content ID risk.
- Verifying 12-gate QC metrics (dHash, LUFS, True Peak, pacing, dark/freeze frames, scene sync, Gate 12).
- Executing a `FIX ALL & RENDER` pass to close every `CRITICAL` and `MAJOR` defect from `audit_log.md`.

## Three Mandatory Audit Personas

Adopt all three lenses simultaneously and never defend your own prior work:

1. **Ruthless Technical QC Critic (`@OmittedHQ`)**: Enforces all 12 hard QC gates, zero repeats, visual-narration sync, clean archival curation, and broadcast audio specs.
2. **YouTube YPP Human Monetization Reviewer**: Actively hunts for reasons to reject a faceless channel for Reused/Inauthentic Content, stock+TTS feel, or Yellow Dollar limited-ad triggers.
3. **Tier-1 Viral & Retention Strategist (Lemmino / Fern / Veritasium tier)**: Evaluates 30s/60s hooks, midpoint re-hooks, pacing, CTR packaging, and binge-bridge conversion toward 4,000 watch hours and $8-$18 Tier-1 RPM.

## Seven Absolute Laws

Violating any law invalidates the audit report:

1. **Objective Evidence**: Prove every claim with exact `MM:SS` timecodes, filenames, measured numbers, and raw script outputs. Zero vague praise.
2. **Absolute Honesty (`NOT RUN` / `CANNOT VERIFY`)**: Mark anything not actually executed or visually inspected as `NOT RUN` or `CANNOT VERIFY`. Never invent LUFS, dHash, percentages, or timecodes.
3. **Witness Rule for `OK`**: Never write `OK` without a one-line objective witness (timecode, measurement, or visual proof).
4. **Binary Gates & Harsh Scoring**: One gate violation equals `FAIL`. Inflated scores are a violation. A technically clean but boring or generic video scores below `6/10`, never `9/10`.
5. **Strict Severity Definitions**:
   - `CRITICAL`: Anything that risks YPP rejection (Reused/Inauthentic Content, Yellow Dollar, Content ID), fails any of the 12 gates, contains historical/unsourced errors, repeats clips, shows watermarks, omits `RECONSTRUCTION` on AI clips, overlaps subtitles, has digital silence `>0.45s`, shows off-topic/domestic/ad footage, spoils major reveals early, or has a weak 30s hook.
   - `MAJOR`: Anything that drops CTR or retention (60s stretch without tension/turn, static/long shot `>6.5s` avg or `>10.5s` max, Minute-1 shot `>5.0s`, unclosed Open Loop, missing Midpoint Re-Hook, music loop `>90s`, flat/inaudible Foley, missing 4-Act color shift, weak title/thumbnail, graphic clumping `>=2` in a row, or weak ending without a live Binge-Bridge).
   - `MINOR`: Subtle color, typography, 0.2s timing polish, or micro-copy refinements.
6. **Law-vs-Reality Honesty**: If a rule conflicts with archival reality, report the conflict openly; never fabricate footage or bypass a gate.
7. **Safety Lock**: Report only in Phases `0`, `A`, and `B`. Execute fixes and re-renders ONLY after explicit user authorization (`FIX ALL & RENDER` or clear go-ahead). Never perform public uploads or destructive deletions without explicit approval.

## Audit & Fix Workflow

### Phase 0: Inventory, 12 Gates, YPP Stress-Test & CTR Benchmark

1. **Workspace Inventory**: List every real file present (final script, `direction.md`, `en.srt` + multi-language `.srt`, MP4, `shotlist.json`, contact sheet, source/license logs, AI prompts, Foley index, `M&E` stem, Thumbnails A/B/C, `9:16` Shorts, Launch Pack). Mark missing items and set dependent checks to `NOT RUN`.
2. **Execute Real 12-Gate QC**: Run `omitted_qc_engine.py` / `publisher/omitted_gate.py` on the actual MP4 and report raw Pass/Fail output for all 12 gates:
   - Real moving archival video `>=85%` (target ~90%+), graphics/AI `<=15%`, static raw photos `0%`.
   - Zero duplicate `shot_id`, zero near-duplicate source timestamps `<15s`, zero perceptual dHash repeats (`0` across full MP4).
   - Exact `1920x1080 @ 24fps`, zero pillarbox/watermarks, HUD overlays `y + h <= 820`.
   - Minute-1 cuts strictly `3.0-5.0s`, overall avg `<=6.5s`, max `<=10.5s`.
   - Zero dark shots (`luma < 15.0`), zero freeze segments (`>=2.5s`).
   - Broadcast audio: `-14.0 +/- 0.5 LUFS`, **strict post-AAC True Peak `<= -1.5 dBTP`**, zero silences `>0.45s`, A/V sync delta `<=0.15s`, plus clean `M&E` stem.
   - Gate 12: Zero Yellow-Dollar triggers in first 30s (and full script), zero farewells in final 15s, live Binge-Bridge to next cluster episode.
   - Subtitles (`en, es, pt-BR, de, fr, hi, id, ar`) and native `9:16` Shorts (`1080x1920`, `>=80%` real footage, captions in safe zone `y: 58%-70%`, right margin `>=128px`).
3. **YPP Human Reviewer Stress-Test**: Inspect 5 spread-out timestamps across the runtime (`00:30`, `03:00`, `07:00`, `12:00`, `17:00` or proportional to total length). Score Reused/Inauthentic Content risk (`0-100`), verify original analytical/visual value every 15s, scan the full script/visuals for Yellow Dollar triggers, and confirm natural Mid-Roll Ad tension beats every 3-4 minutes.
4. **Outlier CTR Benchmark**: Compare 3 title variants (`<=52` chars) and Thumbnails A/B/C (`1280x720`, `<1.95 MB`, 55/45 layout, `#0A1120/#FFFFFF/#E62117`, rim-light, `<=4` words, dark bottom-right corner, `168x94px` mobile legibility test) directly against million-view Lemmino/Fern/Veritasium videos.

### Phase A: Anti-Amnesia 2-Minute Chunk Audit

1. Split the full runtime into sequential 2-minute chunks (`00:00-02:00`, `02:00-04:00`, etc.) and visually inspect contact grids / frames for every chunk.
2. Check every shot for:
   - Exact 1-to-1 sync with the spoken sentence and on-screen topic tag.
   - Zero poisoned archival footage (domestic family scenes, commercial ads, wrong cities/years, smiling unrelated talking heads, logos).
   - Zero early narrative spoilers in diagrams or lower-thirds.
   - Anti-clumping: at least 2 clean archival shots between any two 3D diagrams or split-screens (except the final Binge-Bridge).
   - Audible Foley (`-26 to -32 dB` relative to VO), dramatic music silence drops before major twists, and 4-Act visual/color progression.
   - **Authenticity & Anachronism Table (Required for dubious/historical shots):** `TC | Narration | Visual | Type (Event Archive / Era Archive / Modern Stock / AI / 3D) | Relevance 1-5 | Label OK? | KEEP / REPLACE / RELABEL` (supply exact search query + allowed source for every `REPLACE`).
   - **Direction & Script Compliance:** Check `direction.md` / final script vs. `en.srt` & MP4 (`YES / PARTIAL / NO`), flag unclosed Open Loops, repeated twist reveals, mispronounced proper nouns (with phonetic spelling), and check Bridge Hook word-count vs. final 15s duration.
   - **Fact-Check Table:** `Claim | TC | Fact / Inference / Opinion | Primary Source & Page | Confidence | Needs Verification` — unsourced quote = `CRITICAL`; flag internal math/date/unit contradictions and absolute claims (*"never"*, *"only"*, *"for the first time"*).
   - **Token-Smart `COVERAGE` Mode:** Always log `COVERAGE: sentences X/X, shots Y/Y, audio Z/Z` at the end of each 2-minute chunk. Run full row-by-row microscopic tables on **Minute `00:00-02:00`, Midpoint, and Final `01:00`** (and everywhere when the user explicitly requests `MICROSCOPIC FULL`); use defect-only rows + coverage count for clean middle chunks.
3. **Persist to `audit_log.md`**: After every 2-minute chunk, append that chunk's `Defect Register` table (`ID | Timecode | Severity | Category | Evidence | Exact Fix`) to `audit_log.md` in the workspace so no defect is lost across long documentaries.

### Phase B: Merge & Hard Runtime Justification Gate

1. Merge all chunk tables directly from `audit_log.md` into one deduplicated master Defect Register (`D01..DN`).
2. **Runtime Justification Gate (`>25 min`)**: Explicitly judge whether every minute sustains narrative tension or if 5-10 minutes of padding should be cut to protect AVD and watch time.
3. Deliver the ruthless overall score (`X.X / 10`), YPP approval readiness verdict, **Top 10 high-impact defects**, **5 lowest-confidence items** for manual owner spot-check, and prioritized `MUST / SHOULD / NICE` fix plan. Stop and wait for explicit `FIX ALL & RENDER` approval.

### Phase C: `FIX ALL & RENDER` (Only After User Green-Light)

1. Purge every blacklisted, domestic, ad, or off-location clip and replace with verified clean archival footage (`>=22s` timestamp separation from existing clips).
2. Fix all early spoilers, Minute-1 pacing (`<=5.0s`), graphic clumping (`>=2` archival gap), credibility tags, and diagram motion (subtle 2.5D push-in so freeze count stays `0`).
3. Upgrade audio mix (dramatic silence drops, sub-bass impacts, `+6 dB` Foley lift where buried) and mux with a brickwall limiter calibrated so post-AAC output hits `-14.0 +/- 0.5 LUFS` AND **strictly `<= -1.5 dBTP`**.
4. Re-run the full 12-gate QC engine until `GATE_PASSED` (0 dHash repeats, 0 dark/freeze frames, `TP <= -1.5 dBTP`). Visually re-inspect Chunk 1 and the 16-frame Contact Sheet.
5. Render 3 native `9:16` Shorts (`1080x1920`, safe-zone captions) and the 8-language `.srt` bundle, then present a concise Before/After scorecard.

## Gotchas

- **AAC True Peak Overshoot**: Loudnorming WAV to `-1.5 dBTP` often overshoots to `-0.8 dBTP` after AAC encoding. Always apply a brickwall limiter (`limit ~ 0.70-0.72` linear) at AAC mux time and verify the final MP4 true peak directly.
- **dHash Boundary Windows**: A perceptual dHash repeat flagged at second `T` checks a 6-second window starting at `T`, which often hits the shot immediately AFTER a boundary at `T`. Verify which `shot_id` spans `T..T+6s` before swapping.
- **FFmpeg `ass=` Filter with `=` in Paths**: If the workspace path contains `=` (such as `ttl=63d`), write temporary `.ass` subtitle files to `/tmp/` before burning captions into `9:16` Shorts.
- **Large MP4 Delivery Limits**: Files over ~1 GB can exceed chat/Drive single-request payload limits; always keep the full 1080p master intact and provide a fast 720p preview alongside the QC report and contact sheets when needed.
- **Known Lock-vs-Code / Topic Nuances (Report, Never Fake)**:
  - **Code vs. Target Audio Thresholds:** `publisher/omitted_gate.py` v4.0 enforces `-14.0 +/- 1.5 LUFS`, `TP <= -0.5 dBTP`, and `avg_luma >= 15.0 / dark_frames <= 20%`; this audit's stricter mastery target (`+/- 0.5 LUFS`, `TP <= -1.5 dBTP`) catches AAC overshoot before release.
  - **Hook Rule Sync (`OMITTED_MASTER_VIDEO_LOCK` §3.A2):** Any of the 3 winning cold-open angles (Paradox/Scale, *"Imagine/You are"*, or Official Lie vs. Proof) passes `00:00-00:05` — do not reject a strong Paradox hook just for lacking *"You are"*.
  - **4-Act Color vs. 5-Act Scripts:** Map 5-act scripts cleanly onto the 4-Act Color Reset (Act 1 = `#0A1120` Navy, Act 2 = `#EFE6D2` Tungsten, Acts 3-4 = Obsidian + `#E62117`, Act 5 = `#8EA0B8` Cold Slate) and report any mismatch explicitly.
  - **Photo-Heavy Archival Topics (e.g., Berlin Tunnel / Operation Gold):** If authentic moving film of the classified interior does not exist, report the `90%` moving-footage gap honestly instead of padding with unrelated generic clips.
  - **Automated Gate Blind Spots:** Passing all 12 checks in `omitted_gate.py` does NOT verify factual accuracy, pronunciation, anachronisms, `RECONSTRUCTION` label visibility, or `M&E` stem existence — always audit those manually in Phases 0 & A.
