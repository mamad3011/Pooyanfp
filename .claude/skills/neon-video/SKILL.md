---
name: neon-video
description: Drive Neon Video Studio (neon-cli + @neon/motion + omitted-alvana FX Pack) alongside Pooyanfp YouTube & Instagram tools (footage.mjs, Gemini/ElevenLabs TTS, alvana-audio, doc-mix, footnote-showrunner 10/10 gate, and owner locks). Use whenever creating, editing, inspecting, rendering, or publishing videos inside Neon Video Studio on this PC.
---

# Neon Video Studio × Pooyanfp Production Pipeline

همه‌ی قفل‌های صاحب کانال (`CLAUDE.md`، `CHANNEL.md`، `docs/lock-2026-11-28.md`، `footnote-showrunner` 10/10 gate، `alvana-audio`، و `nfp-alvana`) در کنار `neon-cli` اجرا می‌شوند.

## 1. Installed Paths on This Windows PC
- **Desktop App:** `C:\Users\mamadpooya\AppData\Local\Programs\NeonVideoStudio\NeonVideoStudio\bin\launcher.exe`
- **Source & Headless Runtime:** `C:\Users\mamadpooya\AppData\Local\Programs\neon-video-studio-src`
- **CLI Binary:** `neon-cli` (`C:\Users\mamadpooya\bin\neon-cli.cmd`)
- **Custom FX Pack (`omitted-alvana`):** `C:\Users\mamadpooya\.neon-video\packs\omitted-alvana`
  - Templates: `OmittedTitleCard`, `OmittedTag`, `OmittedChapter`, `OmittedStamp`, `OmittedTypeQuote`, `NfpStatCallout`, `NfpPersianTitle`

## 2. Standard Agent Workflow (`neon-cli`)
```bash
# 1. Start headless server (skip if Neon Desktop window is open)
neon-cli serve --detach
neon-cli status --json

# 2. Create or open project and enable our custom pack
neon-cli project new --name MyVideo --fps 30 --width 1920 --height 1080
neon-cli packs add omitted-alvana

# 3. Generate verified CC0/PD assets + audio using Pooyanfp tools
node tools/footage.mjs search "<query>"
node tools/footage.mjs get <NN> <ref> --allow free,credit --as c01_clip
node tools/v43-build-vo.mjs          # or eleven-tts.mjs / doc-build-vo.mjs
node tools/doc-mix.mjs <NN>          # -14 LUFS mix, zero digital silence

# 4. Build Neon project + plan directly from Pooyanfp assets
node tools/neon-bridge.mjs build <NN> MyVideo.neon

# 5. Or drive timeline atomically with a single undo step
neon-cli apply plan.json --dry-run
neon-cli apply plan.json

# 6. Mandatory Visual QA BEFORE final render (owner lock 2026-11-28)
neon-cli sheet --count 12 --out out/neon-sheet.png --width 1920
neon-cli still --at 4s --out out/neon-check.png --width 1280

# 7. Render & inspect
neon-cli render --output videos/<NN>/final.mp4 --preset 1080p30
ffmpeg -i videos/<NN>/final.mp4 -af silencedetect=n=-50dB:d=0.3 -f null -
```

## 3. Non-Negotiable Channel Locks (Do Not Skip)
- **Zero Duplicate Clips:** Never repeat any video asset ID in a long video (`≥70%` moving footage floor).
- **Zero Text Collisions / Watermarks:** Inspect `neon-cli sheet` visually before final render.
- **Zero Digital Silence:** Verify final MP4 with `ffmpeg silencedetect=n=-50dB:d=0.3`.
- **Thumbnails (5-Rule Omitted Lock):** `#0A1120` / `#FFFFFF` / `#E62117`, ≤ 4 words, bottom-right timestamp corner clear (`neon-cli thumbnail`).
- **YouTube Gate (`videos/<NN>/gate.md`):** Never upload publicly until `gate.md` scores 10/10 (`--privacy private --ai-content` first).
- **Windows Notes:** Avoid Apple-Vision-only commands (`ai matte`, `ai reframe`); use `tools/reframe.mjs` + FFmpeg on Windows instead.
