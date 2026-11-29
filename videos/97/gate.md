# V97 · Afshin overtrading reel · gate (hook sample, 0–17.4 s)

Source: one 78 s vertical take (afshin.mov, 1080×1920 HEVC 30 fps). Refs: 7 editor showcase reels (PiP + footage + bilingual keyword, dark grade).
Owner choices: background option 2 (real room, darkened + blurred), mic stays visible, footage/actions follow the speech, owner supplies the SFX pack.

## Look (done before the first render)
- Matte: Robust Video Matting (ONNX, CPU), 2350/2350 frames. Hair and glasses clean; small noise on the lower sweater edge.
- Speaker grade: green sweater muted (sat ×0.30, value ×0.55), CLAHE, simulated key light from the left, soft rim, room blurred to 30% brightness.
- Cut-out layer (text behind the head) limited to the top half of the frame; removed the edge specks seen in the first test.

## Pre-render checklist (CLAUDE.md, 7 items + lock-2026-11-28)
1. No clip twice: counted in Hook.tsx, s01a ×1, s02a ×1, s03a ×1 → PASS
2. Contact sheet for every clip: s01 (broker at night, 0–20 s), s02 (ticker close-up), s03 (stressed man): no hand, watermark or readable unrelated headline → PASS
3. Signature title card: none in the sample. Last word ~16.9 s, end 17.4 s (≤ 3 s) → PASS
4. Vignette soft (0.38 elliptical, no hard oval) → PASS
5. Small text on dark boxes: kicker on a glass pill, notifications on glass cards, captions with a strong double shadow → PASS (checked at 0.5 scale)
6. Document quote: none in the hook → n/a
7. Explainer graphics: (a) stacked stop-loss notifications + falling balance, (b) loss → revenge trade → bigger loss loop → PASS (2 in 17 s)
- Film share: ~84% of the runtime shows moving film full-frame (speaker or footage); the loop section has the live speaker in the PiP → PASS (≥ 70%)
- Captions white, keyword red (#FF3B4E) → PASS
- First frame not dark, first word at 0.00 s → PASS

## Director questions
- Does each effect make it better? Text behind the head on «Overtrading» and «چرا؟» = the two wow moments; the PiP gives the footage room.
- Tied to the sentence? s01 = trader at a screen (overtrading), losses UI = «ضررهایی», B&W stressed face = «درد و رنج», loop = «رها نکنه».
- Simpler? The LIVE badge on the PiP is decoration; keep it only if the owner likes it.

## Open
- SFX: waiting for the owner's pack (cue points below).
- Credits: `node tools/footage.mjs credits 97`.

## SFX cue sheet (seconds)
0.12 riser→hit on «Overtrading» behind head · 2.62 whoosh (PiP shrink) · 3.58 soft hit on «Overtrading.» · 4.85 UI swipe (balance card) · 5.62 / 6.72 / 7.40 UI notification ticks + low thud · 8.40 whoosh to B&W · 8.60 deep hit on «pain.» · 11.28 reverse whoosh (PiP expands) · 11.94 big bass hit on «چرا؟» · 14.50 whoosh (PiP shrink) · 14.90 / 15.38 / 16.14 three soft clicks on the loop nodes · 16.28 shimmer on «go.»
