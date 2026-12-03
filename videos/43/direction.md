# V43 Production Direction · Banqiao Dam Collapse (1975)

## Format & Standard
- **Channel:** Omitted (`@OmittedHQ`)
- **Title Options:** `The Secret Flood China Hid for 30 Years` / `How 62 Dams Collapsed in a Single Night`
- **Runtime:** 873.035 s (`26,192 frames` @ 30 fps) · 1920×1080 H.264
- **Audio Mix:** `-14.0 LUFS` master (`public/v43/mix.wav`), Gemini AI Studio TTS narration (`Charon`), zero digital silence (`silencedetect -50dB d=0.3` clean; ambient beds under act breaks & 2.6s signature breath).

## Moving Footage vs Graphics Ratio
- **Moving archival & motion clips (`OffthreadVideo`):** `80` unique clips (`c01..c80`), zero duplicate IDs.
- **Calculated Moving Video Share:** `76.8%` (`670.07 s / 873.035 s`, exceeding the `70%` documentary floor).
- **Non-Moving / Data & Geographic Beats (`23.2%`):**
  - Mercator satellite `GeoMap` sequences (`china`, `henan`, `basin`) with animated Typhoon Nina track and Ru River pins (`L8–9`, `L22–23`, `L36–37`, `L57`, `L76`, `L78`)
  - 4 bespoke animated explainers (`DamCrossSection`, `RainfallChart`, `DominoCascade`, `TollChart`)
  - 4 archival `TypeQuote` pop-ins rendered `overFilm` (`L16`, `L49`, `L72`, `L74`)
  - High-resolution still inserts kept ≤ 4.4s with Ken Burns pan (`i01..i05`, `i08`)
  - `Signature` cards (`2.4 s` at L7; `3.5 s + 1.6 s` tail at L80) + `NextCard` (`Thule, Greenland · 1968`)

## Retention & Pacing Architecture (Pattern Interrupts ≤ 20s)
| Range | Beat | Hook / Interrupt |
|---|---|---|
| `0:00–1:25` | Hook (L1–L7) | 3 rapid clips in L1 (`62 DAMS GONE`), `33 FT WAVE`, `12,000 KM²`, crimson `STATE SECRET · 30 YEARS` stamp, 3 crisp thesis questions, `2.4s` Signature |
| `1:26–3:30` | Act I · Iron Dam | Satellite zoom Beijing → Banqiao → Huai basin; 1950s archival China reels; `DamCrossSection` (`24.5 m / 492M m³`); `TypeQuote` #1 |
| `3:31–6:00` | Act II · 5 vs 12 Gates | `CHEN XING`, `MELONS ON A VINE` archival sequence, `basin` map, `DamCrossSection` (`12 → 5` gate cut), `BRANDED A RIGHTIST` crimson stamp |
| `6:01–8:06` | Act III · Typhoon Nina | Satellite cyclone motion + `i06` Taiwan; animated Nina track stalling against Funiu & Tongbai mts; `RainfallChart` (`300 → 1,060 → 1,631 mm`) |
| `8:07–10:01` | Act IV · One Foot Too High | Rain escalation, bureaucratic paralysis `TypeQuote` #2, blackout Morse SOS sequence, `00:30` Shimantan & `01:00` Banqiao live overtopping schematic |
| `10:02–12:22` | Act V · 62 Dams & Epidemics | `basin` valley breach onto Daowencheng (`~9,600`), `DominoCascade` (`62 DAMS`), `10 MILLION` trapped, `TollChart` (`~26,000` vs `85k–230k+`) |
| `12:23–14:33` | Act VI · Code 75·8 & Outro | Concrete rebuild + `CODE NAME: 75·8` stamp, Chen Xing & 2005 declassification `TypeQuote`, 1993 rebuild, modern takeaway, `Thule 1968` NextCard, `Omitted` close |

## AI & Licensing Disclosure
- Narration synthesized with Gemini AI Studio TTS (`tools/v43-build-vo.mjs` & `tools/v43-build-vo-batch.mjs`); labeled as synthetic media (`containsSyntheticMedia: true`) in YouTube metadata & description.
- All 80 video/still assets sourced strictly under Public Domain / CC0 / CC BY from Wikimedia Commons, NASA, Internet Archive, Europeana, Mixkit, Coverr, Wellcome; full attribution table in `videos/43/footage/CREDITS.md`.
