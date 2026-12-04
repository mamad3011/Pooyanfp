# Pooyanfp Video Studio — Gemini 4 Neon (`gemini-4-neon`) & Mobile GitHub Instructions

This repository is a complete video & motion-graphics production studio (`@OmittedHQ` English documentaries + `@daricheh.story` / `NFP-Alvana` Persian reels & explainers).

Whenever working in this repository using **Gemini 4 Neon** (`gemini-4-neon`, Google AI Studio, Gemini CLI, Antigravity, or GitHub Copilot / Mobile), read and follow **all** rules in [`CLAUDE.md`](./CLAUDE.md) and these skills located in `.claude/skills/`:

## Video Direction, Audio & Channel Gate Skills
- `.claude/skills/footnote-showrunner/SKILL.md` — **@OmittedHQ 10/10 Master Gate** (hook ≤3s, 5-rule thumbnails `#0A1120`/`#FFFFFF`/`#E62117`, ≥70% moving film, 0 duplicate clip IDs, 0 digital silence, `videos/NN/gate.md` before upload)
- `.claude/skills/nfp-alvana/SKILL.md` — Persian / Farsi motion-graphics & documentary kit
- `.claude/skills/alvana-audio/SKILL.md` — Free CC0/CC BY music & SFX library placement + `-14 LUFS` mastering (`tools/doc-mix.mjs`)

## Top Motion-Graphics Skills (Remotion)
- `.claude/skills/remotion-best-practices/SKILL.md` — Official Remotion architecture, layouts, maps, captions, rendering rules
- `.claude/skills/remotion-motion-graphics/SKILL.md` — `spring()` / `interpolate()` craft laws, layering & polish (`references/design-rules.md`, `references/motion-patterns.md`)
- `.claude/skills/video-talkcraft/SKILL.md` — Voiceover-synced explainer directing + 109 motion recipe cards (`references/cards/`)
- `.claude/skills/video-shotcraft/SKILL.md` — 124 cinematic shot recipe cards (`references/cards/`), beat sync & SFX alignment
- `.claude/skills/viral-motion-styles/SKILL.md` — 6 curated viral Reels/documentary style presets & Remotion playbooks (`HUD-120`, `SWISS-CRIMSON`, `AGENCY-VIOLET`, `SAAS-BENTO`, `GLASS-STUDIO`, `MUSEUM-25D`) in `references/presets.ts` & `references/style-playbooks.md`

## Owner-Locked Rules (Summary — Full Text in `CLAUDE.md`)
1. **Language:** Reply to the owner strictly in **Iranian colloquial Persian** (فارسی محاوره‌ای ایرانی/تهرانی). Keep video narration/captions in each channel's language (`en` for `@OmittedHQ`, `fa` for NFP-Alvana/Daricheh).
2. **Video First (`≥70%` moving footage):** Cover narration with real PD/CC0 moving video first (`node tools/footage.mjs`, attribution in `videos/NN/footage/CREDITS.md`). Never reuse the same clip ID twice in a long video (`count === 1`).
3. **Visual & Audio QA:** Visually inspect contact sheets before final render; verify zero digital silence (`ffmpeg silencedetect=n=-50dB:d=0.3`); log all checks in `videos/NN/gate.md`.
4. **No Unsolicited Uploads:** Never upload publicly to YouTube or delete live videos without explicit approval. First uploads stay `private` with `containsSyntheticMedia: true`.
