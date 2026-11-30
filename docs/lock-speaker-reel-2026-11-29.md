# Lock · talking-head reel (V97 Afshin), 2026-11-29 · «همه‌ی این کارها رو قفل کن»
Everything below was approved by the owner on V97 v10 and is the default for every talking-head reel from now on.
Scripts: `tools/speaker/` (matte, look, composite) and `tools/v97-mix.py` (audio). Code reference: `src/v97/Edit.tsx`.

## 1. Working rules (owner, after the token burn)
- A question («نظرت چیه؟»، «بهتره؟») gets an answer only. Act only on an explicit go («بزن»، «انجام بده»).
- Before any heavy step, ask all open decisions at once, then do one build and one render.
- Show cheap tests first (one frame / a before-after crop); the full render only once, at the end.
- Audio-only changes never re-render video: remix and mux with `-c:v copy`.
- Deliver in chat with SendUserFile (GitHub does not open on the owner's phone). All answers in Iranian Persian.

## 2. Speaker picture
- Matte: Robust Video Matting ONNX on CPU (`tools/speaker/rvm.py`, ~6 fps).
- Face: no CLAHE / local contrast (it caused freckle-like blotches). Skin retouch keeps 60% of its texture; detail boost (fine + mid luminance) on the speaker only, so hair, ears, lashes stay crisp and the background stays soft.
- Green or loud clothing: muted with a blurred hue mask inside the person only (never a hard mask → no blotches).
- Mic stays as shot; never matted (mic zone forced to foreground).
- Background replacement must blend: edge colour decontamination, 1 px erode, light wrap from the room, exposure matched to the room (×0.94), cool fill in the shadows, warm/cool rim from the room's own lights on head and hair only (never the shoulders), camera grain on the background, lens blur σ≈5 and a slow drift.
- Never use a person-masked or blurred-luminance local tone map on the room: it draws a halo around the speaker. Use a per-pixel highlight shoulder.
- Room choice by the owner; a real/AI photo of a trader room beats a code-built room.

## 3. Layout and motion
- Corner box (PiP) only on explainer cards (losses, loop, denial, blame, counters). Images and footage are full-screen cutaways; the speaker steps out and comes back. ≈10 box moves per 70 s, not 17.
- The corner box shows the same background as full screen (no cream switch).
- Speaker centred in the box: measure the head centre from the matte, do not assume the frame centre.
- Words behind the head sit high enough to read; colour chosen for the background behind them (white on dark rooms).
- Cards: glass panels with icons, drawn arrows, flowing light, comet trails, spin that speeds up; English keyword letter-by-letter with a 3D tilt; Daricheh-style caption box one size smaller with the English keyword above it.
- Zoom on the face ≤ 5%. Pace 1.15× for a slow speaker (max 1.17).

## 4. Chrome / Remotion pitfalls (cause → fix)
- Stale copy of a card: `filter: blur(0px)` left on → set `filter` to undefined when blur ≈ 0.
- Tile seams at 512 px: SVG `feTurbulence` (paper/grain) → bake PNG textures and cycle grain PNGs.
- Bands crossing at the rotation centre: CSS `rotate` on a full-frame SVG → rotate inside the SVG (`<g transform>`).
- Global CSS caps video width: add `maxWidth: "none"` to every OffthreadVideo/Img that is larger than its box.
- Render: `render-chunks.mjs … --jpeg-quality=100 --concurrency=4 --crf=15`, total frames = composition length exactly.

## 5. Audio
- Music: CC0 from the Alvana library, chosen by measurement when nobody can listen: low share of energy in the voice band (300–3000 Hz ≲ 25%) and a build that follows the story; reject tracks with ≳ 40% in the voice band.
- While the speaker talks: music ≥ 14 dB under the voice by default (owner chose ≥ 11 dB and +3 dB louder on V97 v12), effects ≥ 6 dB under the voice, with look-ahead gain (music dips before each word). Measure both stems separately and write the numbers in `gate.md`.
- About 20 effects per 70 s, only on real visual hits (big words, punches, notifications, counters, key image entries); every effect cut 0.32 s after its peak with a 90 ms fade; no drone under music.
- Final loudness: two-pass linear `loudnorm` to −14.3 LUFS, true peak ≤ −2.5 dBTP after AAC.
