# V97 · Afshin overtrading reel · gate (full edit v2)

Source: one 78 s vertical take (afshin.mov). Output 71.0 s at 1.1× (voice atempo, pitch kept). Code: `src/v97/Edit.tsx` (V97-Edit).

## Owner notes 2026-11-29, one by one
1. Cream backdrop like ref 7, uniform: colour sampled from ref 7 cream cards (RGB ≈ 241,233,222 centre → 207,192,176 edge) → DONE
2. Person blends, not cut-out: light wrap on edges, soft cast shadow on the wall, skin warmed toward cream, green sweater muted with a smooth mask → DONE
3. Owner SFX used: 3 group files + drone split on silence into 16 sounds; 45 cues on visual peaks; ducked under speech; FX peak 0.41 vs voice 0.79 → DONE
4. Captions = Daricheh box style one size smaller (70–86 px instead of 88–108) → DONE
5. English keyword line kept (serif italic, red accent) → DONE
6. Behind-head words placed high so they read (Overtrading, چرا؟, you., ۹۰٪) → DONE (checked on stills)
7. LIVE badge removed → DONE
8. Loop (loss → revenge trade → bigger loss) in motion: arcs draw, flowing dashes, 3 comets, nodes pop + glow, spin accelerates → DONE
9. Mic kept, no pixel blotches: mic zone never matted; old hue mask replaced by a blurred mask → DONE
10. PiP tone left as is (owner: fix in later videos) → AS ASKED
11. Speed a bit faster: 1.1× → DONE
12. Person centred in the PiP: head centre measured from the matte (x≈484), PiP window centred on it → DONE
13. Owner's 9 AI images used, one per sentence, each moving → DONE

## Pre-render checklist (CLAUDE.md + lock-2026-11-28)
1. No clip twice: s01a, s02a, s03a, s04a ×1 each; ai01–ai09 ×1 each (counted in Edit.tsx) → PASS
2. Contact sheets seen for all 4 clips: no hand, watermark or unrelated headline → PASS
3. No title card; last word ends ≈ 70.5 s, file ends 71.0 s → PASS
4. Vignette soft (0.16) → PASS
5. Small text: captions in a dark box; UI cards on glass; graphic text dark on cream → PASS
6. Document quote: none → n/a
7. Explainer graphics: losses stack, loop, denial mirror, blame board, ۹۰٪ ring → PASS (5)
- Film share: live moving video on screen 100% of the time (speaker full or PiP over every still/graphic); full-frame moving film (speaker + clips) ≈ 58%; AI stills are the owner's explicit choice (ref 7 style) and always carry the live PiP. Noted for the owner.
- Overlap check on 16 + 4 stills: Denial and Blame cards were under the PiP → re-laid out and re-checked → PASS
- AI label: Instagram "AI label" recommended (realistic AI stills).

## Director questions
- Every 3–5 s a new visual: yes (PiP shrink/grow, clip, still, card, punch-in).
- Each image tied to its sentence: mirror = «به خودت», red line = «استاپ‌ها… خودتونی», cracked head = «دردناک‌ترین», cloth over mirror = «فرار… انکار», fist = «ترید انتقامی», blame board = «مقصر ندونه», walk away = «دست از ترید برداره», white flag = «شکست خورده», kneeling = «سخت‌ترین», crowd + ۹۰٪, walking back = «فردا برگردن».

## v3 (2026-11-29, owner review of v2 / 17 s test)
- Blend v3: edge colour decontamination, 1 px erode, light wrap 0.18 (was 0.55), natural skin (no CLAHE), moving camera grain on the backdrop, softer contact shadow.
- Face quality: CLAHE removed (it caused the freckle-like blotches), hqdn3d + light unsharp on speaker layers, punch-ins ≤ 5%, frames at JPEG 100, single x264 encode at CRF 15, audio muxed with -c:v copy.
- Corner box only on explainer cards (losses, loop, denial, blame, ۹۰٪); AI images and footage are full-screen cutaways → 10 box moves instead of 17.
- Loop: glass panel, glass node cards with icons, drawn arrows, flowing light, comet trails, accelerating spin. Blame cards with icons; mirror with gradient silhouette and floor shadow.
- English keywords letter by letter with 3D tilt; behind-head words enter with a 3D tilt.
- Chrome artefacts found and removed: stale layer copy (zero blur filters), tile seams (SVG feTurbulence → baked PNG textures, CSS-rotated SVG → internal rotate).
- QC: 1080×1920, 30 fps, 70.9 s, −14.3 LUFS, −1.4 dBTP, no black stretches. Delivered in chat (GitHub blocked on the owner's phone). Master 105.8 MB kept in the session (over GitHub's 95 MB limit).

## v4 (2026-11-29)
- Background: owner's AI trading-wall photo (uploads/afshin/room_wall_1.jpg) behind the speaker, lens-blurred (σ5), slow drift; ceiling tube light gone with the room.
- Speaker: skin retouch (bilateral on skin mask, eyes/brows/moustache kept sharp), natural warm grade, sweater muted, edge decontamination, light wrap from the monitor glow; corner box keeps the cream version (cross-fade).
- «Over» switched to white for the dark wall.
- QC: 1080×1920, 70.9 s, −14.3 LUFS, −1.4 dBTP. Single encode CRF 15, JPEG 100. Delivered in chat (98 MB).

## v5 (2026-11-29)
- Speaker detail: lighter skin smoothing (keeps 60% texture) + luminance detail boost on the speaker only (hair, ears, lashes, features); no second denoise pass.
- Blend: exposure matched to the room (×0.94), cool fill in the shadows, warm lamp rim (left) and monitor-blue rim (right) on head and hair only.
- Pace 1.15× (owner ok'd «یکم سرعت»), 67.8 s. Two SFX removed (3.58 C1, 23.62 B4) → 43 cues.
- QC: 1080×1920, −14.3 LUFS, −1.4 dBTP, no black stretches. Single encode CRF 15, JPEG 100. Delivered in chat (112 MB).
