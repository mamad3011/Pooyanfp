---
name: cinetic-v3
description: Code-driven 2D motion design, kinetic typography, explainer sequences, contact-sheet effect previews, and automated edit-pace QC (tempo.py) via Leonxlnx/cinetic for Pooyanfp Video Studio (@OmittedHQ, @darycheh_, @blackgarage.media, @mohammadpooya.fx). Supports Persian RTL via uharfbuzz + skia-python + Vazirmatn TTF.
---

# Cinetic v3 Studio & Pace QC (`Leonxlnx/cinetic`)

## Purpose
Code-driven 2D motion design, kinetic typography, HUD overlays, explainer sequences, contact-sheet effect previews, and automated edit-pace QC (`tempo.py`) across Pooyanfp Video Studio (`@OmittedHQ`, `@darycheh_`, `@blackgarage.media`, `@mohammadpooya.fx`).

## Source & Environment
- **Upstream Repo:** `https://github.com/Leonxlnx/cinetic` (MIT License, v3.0.0)
- **Owner Fork:** `https://github.com/pooyamohammad2-del/cinetic`
- **Mobile Colab Notebook:** `04_Notebooks/cinetic_studio_and_qc_colab.ipynb`
- **Stack:** Python 3.10+, full FFmpeg (`libx264`, `ffprobe`), `numpy`, `scipy`, `skia-python`, `uharfbuzz`, `opencv-python-headless`. Also bundles Cinetic 2 Remotion kit.

## Key Commands
1. **Effect Preview & Contact Sheet:**
   ```bash
   python skills/cinetic-studio/scripts/fx_preview.py --sheet out/FX.png --movie out/FX.mp4
   ```
2. **Edit Pace & Slow-Section QC (`tempo.py`):**
   ```bash
   python skills/cinetic-studio/scripts/tempo.py <video.mp4> --out out/pace.json --tail 1
   ```

## Studio Routing Guardrails
- **Use for:** Kinetic typography, graphic hooks, technical/data explainers, HUD overlays, Remotion motion-design complement, and automated pace QC (`tempo.py`) across all channels.
- **Do NOT use for:** Photorealistic moving footage (`@OmittedHQ` ~90% real moving video rule), realistic human motion (`Wan 2.2`, `Kling 4.0`), or painterly 3D scenes (`Hamgah` / `Tripo 3D`).
- **Persian (RTL):** Supported via `uharfbuzz` + `skia-python` with `Vazirmatn` TTF font (see Cell 4 of `cinetic_studio_and_qc_colab.ipynb`).
