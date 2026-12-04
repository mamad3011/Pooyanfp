---
name: viral-motion-styles
description: Six high-impact Remotion & motion-graphics production styles extracted from curated viral Pinterest reels (HUD-120 Brutalist Showreel, Swiss Crimson Collage, Agency Violet 3D Grid, SaaS Dark-Navy Bento Explainer, High-Key Studio to 3D Glass Mobile UI, and 2.5D Tactile Museum Documentary). Use whenever creating vertical Reels/Shorts (1080x1920), YouTube hooks, brand edits, UI explainers, or art-history/documentary motion graphics in Remotion, NFP-Alvana, or @OmittedHQ.
---

# Viral Motion Styles — 6-Archetype Remotion Design & Choreography System

Extracted directly from deep frame-by-frame visual & timing audits of six flagship motion-graphics reels. Every style below translates into **pure Remotion code (`React` + `spring()` + `interpolate()` + SVG/CSS 3D)** with exact palettes, typography pairings, camera rigs, and beat-locked pacing — **zero generic flat fades**.

> **Always combine with:**
> - `.claude/skills/remotion-motion-graphics/SKILL.md` (non-negotiable spring, stagger, layer-stack, and still-frame QA rules)
> - `.claude/skills/alvana-audio/SKILL.md` (beat-grid SFX + `-14 LUFS` mix)
> - For Persian (`NFP-Alvana`) videos: map geometric/editorial Latin font pairings to equivalent clean Persian faces (`Vazirmatn` / `Peyda` / `Lalezar` / `Naskh` serif accents) while keeping RTL typography crisp and zero letter-spacing breakage.

---

## 1. Style Selector Matrix (Choose 1 Primary or a 2-Beat Pivot)

| ID | Archetype | Visual Mood & Best Use Case | Core Palette | Pacing / Beat Grid |
| :--- | :--- | :--- | :--- | :--- |
| **`HUD-120`** | Brutalist Code-HUD Showreel | Tech intros, portfolio trailers, AI/dev hooks, creative-coding kinetic edits | `#111111`, `#F2481D`, `#ECEAE4`, `#7A7A7A` | **120 BPM** (every 15f @ 30fps), 1.7–2.2s/chapter |
| **`SWISS-CRIMSON`** | Swiss Poster Collage + Snap Cuts | Commentary hooks, bold manifestos, designer essays, rhythmic "banger" edits | `#D8D8D8`→`#9A9A9A`, `#000000`, `#D40000`, `#0B0B0B` | **Snap-Cut** 1.5–2.5s posters, expo-out slams |
| **`AGENCY-VIOLET`** | Editorial Serif Italic + 3D Grid | Brand strategy reels, SaaS positioning, hook-to-metaphor agency edits | `#FFFFFF` (`#E5E5E5` grid) ↔ `#6E1FB8` (`#873FD1` grid), `#00D8FF` | **2–4s Narrative Beats** + starburst transitions |
| **`SAAS-BENTO`** | Character Hook → Dark Browser Bento | Product explainers, tutorial/template promos, conversion CTA reels | `#D9CEBE`/`#148F77` → `#0F1726`, `#FFFFFF`, `#F5B841`, `#E85A34` | **Story Pivot** (0–10s hook → 11–33s UI → pill CTA) |
| **`GLASS-STUDIO`** | High-Key Studio → 3D Glass Mobile | Conceptual metaphor hooks, app/social metrics launches, ultra-clean AI 3D reels | `#F7F7F7`, `#141414`, `#D6C926`, `#6BFF1A` → `#030305` glass | **3-Beat Loop** (crowd reveal → clear → 3D cut) |
| **`MUSEUM-25D`** | Tactile 2.5D Museum Documentary | History, art, psychology, mystery (`@OmittedHQ` Shorts & `NFP-Alvana` stories) | `#2A1B12`, `#F5A242`, `#D91E18`, `#E6E9EC`, `#101A21` | **Measured 5–8s** chapters, slow 2.5D push-in |

---

## 2. Shared Craft Laws Across All 6 Styles

1. **9:16 Safe-Zone Lock (`1080×1920`):** Keep hero typography and primary callouts inside the **middle 72% vertically (`y: 260..1640`)** and `x: 80..1000` so Instagram/YouTube/Pinterest overlays never clip headlines or captions.
2. **Tri-Depth Layering on Every Frame:**
   - **Back:** Subtle structural anchor (`#E5E5E5` dashed grid, radial studio spotlight, ghosted giant `15%` watermark type, or wainscot/ribbed paper texture).
   - **Mid:** Framed hero card/canvas (`1px` inset border, soft ambient drop shadow, browser window, crooked gold frame, or 3D cutout).
   - **Front:** Kinetic typography + crisp vector pointers/arrows/starbursts/HUD crop brackets (`┌ ┐ └ ┘`) + final subtle atmospheric grade/vignette.
3. **Typography Contrast Rule (Pick One):**
   - *Pair A (`HUD-120` / `SWISS-CRIMSON`):* Heavy ultra-tight geometric sans (`tracking: -0.03em`) contrasted against editorial **italic serif** OR `8–10px` **uppercase monospace telemetry (`tracking: +0.08em`)** OR inline opacity split (`100%` `#0B0B0B` vs `45%` `#9E9E9E`).
   - *Pair B (`AGENCY-VIOLET` / `MUSEUM-25D`):* Classic italic editorial serif with **two-tone line split** (`violet` + `black`, or `white` + `#D91E18` crimson hook word) and giant ghosted echo behind.
   - *Pair C (`SAAS-BENTO`):* Bold rounded geometric captions in the lower third with dark stroke/shadow + **1 gold keyword highlight (`#F5B841`)** per phrase.
4. **No Floaty Linear Motion:**
   - Use **snappy expo-out (`cubicBezier(0.16, 1, 0.3, 1)`)** for `SWISS-CRIMSON`, `HUD-120`, and `AGENCY-VIOLET` slams.
   - Use **controlled spring (`damping: 18–22, stiffness: 220, mass: 0.9`)** for browser cards, crooked `-6°` picture frames, and comment CTA pills.
   - Use **slow 2.5D continuous push-in (`1.00 -> 1.07`)** on `MUSEUM-25D` and `GLASS-STUDIO` scenes so frames never go static.
5. **Mandatory Visual Verification:**
   - Before marking any render done, inspect stills with `npx remotion still` (start, transition, climax, CTA frames) and verify zero overlap, crisp contrast, and exact typography hierarchy.

---

## 3. Quick Implementation Files

- **Exact Theme Tokens, Palettes & Motion Curves (TypeScript):** read [`references/presets.ts`](./references/presets.ts) and import into `src/theme.ts`.
- **Component & Scene Recipes (Remotion TSX blueprints for every visual motif):** read [`references/style-playbooks.md`](./references/style-playbooks.md).
