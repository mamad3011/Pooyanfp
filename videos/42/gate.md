# V42 · Palomares, 1966 · 10/10 gate (pre-render + final)

Status: pre-render checks PASSED on 2026-11-30, before the one full render. Final-file checks are added below after QC.

## Facts
- 25 claims in `facts.md`, each with 2+ sources or phrased with caution. The two new paragraphs (USS Petrel press photos, Project Indalo) are rows 24–25.

## Length
- Narration: owner's Charon takes, 5 parts, aligned by Whisper to the script. There were 0 missing script words; the only differences were number formats.
- File length 493.5 s (8:13.5). The last word ends at 492.27 s, so the tail is 1.24 s (lock ≤ 3 s).

## Lock 2026-11-28, item by item (checked on the code and on Look frames, not on one scene)
1. **No clip twice: PASS.**
   - 118 distinct clip ids, each used once. Counted across all of `src/v42/Video.tsx`, and render-chunks enforces the same rule.
   - Shared source films were also checked by source time, so no frame is shown twice:
     - CURV 804–830: cu_bomb, cu_heaqui, cu_foto and cu_deck.
     - FR-375 449–465: fr_divers3, fr_petrel, fr_shore and fr_swim.
     - FR-375 377–388: fr_coast, fr_beach and fr_coast2.
     - Spain 155–162: sp_dusk and sp_watch.
2. **Contact sheets: PASS.**
   - Every new clip (sp_mass, sp_dusk, fr_petrel, sp_man, sp_mother, sp_watch, fr_beach, fr_swim) was seen frame by frame.
   - Rejected:
     - al_under: blank teal frame.
     - cu_tv: murky monitor.
     - sp_doctor: a priest, not a doctor, so wrong for "medical checks".
     - sp_sea: same sunset take as sp_sunset.
   - A frozen last frame in al_swim (the scene was longer than the clip) was found and fixed.
3. **Enough shots: PASS.** 118 shots plus 13 maps and graphics over 8:13.
4. **Explainer graphics: PASS (3).** Implosion (bombs 2 and 3), slope (bomb 4), and the new Project Indalo payer timeline. There is also the 2015 document card.
5. **Signature: PASS.** The open card lasts 2.4 s. The end signature lasts 2.5 s from "This is Footnote America", with 1.24 s after the last word.
6. **Vignette: PASS.** Soft, about half of V41 (0.25 / 0.4 stack; MonShot 0.28).
7. **Small text on dark boxes: PASS.** Fixed this round:
   - Coast-map labels overlapped; the bombs 2 & 3 label now sits on the left.
   - Europe labels: Belgium moved left of its pin.
   - "1953" sat on the base labels; moved to the open sea.
   - "Or call it safe?" sat on the Palomares pin; moved down.
   - "The fence is still up." was low-contrast red on the map; now cream.
   - Zaragoza label was under the source tag; moved left.
8. **Document card: PASS.** The 2015 statement of intent is shown with "remove the remaining contaminated soil" highlighted, as a short pop-in over film.
9. **Maps: PASS.** Full frame, MapPan clamp, labels inside the frame.
10–12. Shorts: not part of this file.
13. **Master: PASS (rule).** The master is `out/v42/V42-Palomares-master.mp4`. The phone copy gets a separate name, so deliver never overwrites the master.
14. **Audio mux: PASS (rule).** Muxed with `-c:v copy -af apad -t <len>`, never `-shortest`.
15. **Disk: PASS.** Remotion bundles are cleaned before every render pass (render.sh).
16. **Honest gate: PASS.** This file lists exactly what was checked.
17. **One build, one render: PASS.** A single full render after all fixes were verified on Look frames.

## Other locks
- **Film share: 81.3% moving film (PASS, ≥ 70%).** Maps and graphics total 92.4 s of 493.5 s; the interval list is in the build notes.
- **Visual change every 3–5 s: PASS.** Long beats:
  - The Indalo graphic (13.9 s) has 4 animated beats at title, checks, U.S. bar and Spain bar.
  - The Implosion (11.8 s) has 2 phases.
  - The maps pan and zoom.
- **Sound: PASS.**
  - 11 music themes, with silence and a new theme at each act break.
  - Music always under the voice.
  - 81 foley/sfx on visual events, plus room tone and wind beds.
  - Loudness −14 LUFS.
- **Brand keywords in narration, on screen and in the title/description: PASS.** "declassified", "the file", "Cold War", "still out there".
- **Hook closes: PASS.** All three cold-open questions are answered: how they were lost, why 80 days, why still not clean.
- **"Why it matters today": PASS.** Five European countries host U.S. bombs.
- **Comment question: PASS.** "Fisherman or sonar?" mid-video and "take it home or call it safe?" at the end.
- **Subtitles: PASS.** 16 languages built from the final 48 lines (`subs/V42-Palomares.<lang>.srt`).
- **Chapters: PASS.** 8 chapters from real line times, in `meta.json`.

## Render settings (quality lock)
- `--crf=14 --jpeg-quality=100 --concurrency=4`.
- Video is encoded once; audio is muxed with `-c:v copy`.

## Final file (after QC)
- Master 8:13.5 (493.53 s), crf 14, audio −14.4 LUFS. Tail 1.24 s after the last word. Spot frames at 0:05, 2:05, 4:05, 5:10, 6:50 and 8:12 are clean.
- The chat limit is 400 MiB, so the YouTube copy `V42-Palomares-YT.mp4` (crf 16, max 6.4 Mbps, 370 MiB) is a second encode. The crf 14 master stays in out/v42 and was not overwritten.
