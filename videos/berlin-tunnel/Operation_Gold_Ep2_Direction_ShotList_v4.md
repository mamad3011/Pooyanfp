# OMITTED (@OmittedHQ) — Episode 2 Master Direction & Shot List (`direction.md` — v4.0 LOCK)

**Episode:** Operation Gold: The Berlin Tunnel (`CIA Codename: PBJOINTLY | 1952–1956`) **Source Script:** `Operation_Gold_Ep2_Script_FINAL_30MIN.md` (4,150–4,236 spoken words \-\> **29:39 @ 140 WPM** / **30:44 @ 135 WPM** \+ pauses \= **\~30:30–31:00 final runtime**) **Compliance Lock:** `OMITTED_MASTER_VIDEO_LOCK_v4.md` \+ `pooyanfp-scene-sync-lock` (1-to-1 Topic Sync, 90/10 Visual Ratio, 12-Gate Hard QC) **Target Specs:** `1920x1080` · `24fps` · `avg shot <= 6.5s` · `max shot <= 10.5s` · `~210+ unique clips` · `-14.0 ± 0.5 LUFS` · `TP <= -1.5 dBTP` · `Category 27 (Education)`

---

## 1\. Visual & Color Grading Lock (Act-Based Palette Reset)

| Act | Recalculated Runtime (@140 WPM) | Color Palette & Lighting Lock | Target Cut Cadence | Music Stem (`public/audio/music/`) |
| :---- | :---- | :---- | :---- | :---- |
| **Cold Open** | `00:00–01:07` | Deep Navy `#0A1120` \+ Ice White `#FFFFFF` \+ Crimson `#E62117` | `3–4s` (fast trailer) | Sub-bass `40Hz` \+ `mx_suspense_mystery_bass.wav` \-\> 1.5s Silence Drop @ `00:44` |
| **Act 1** | `01:07–07:04` | Deep Navy `#0A1120` (Mystery / Cold War Berlin & Vienna) | `4–6s` | `dark/game-over-4.mp3` (79 BPM minimalist pulse; never loop \>90s) |
| **Act 2** | `07:04–15:13` | Deep Navy `#0A1120` \-\> Underground Steel & Tungsten Amber `#D99B4E` | `4–7s` | `horror/tension-in-the-air.mp3` (industrial mechanical pulse) |
| **Act 3** | `15:13–21:12` | **MIDPOINT RE-HOOK (1.5s Silence Drop)** \-\> Warm 1950s Tungsten `#EFE6D2` parchment & amber | `4–6s` | `dark/game-over-1.mp3` \+ `mixkit/silent_descent.mp3` |
| **Act 4** | `21:12–25:35` | **CLIMAX CRISIS RESET (1.5s Silence Drop)** \-\> Dark Obsidian `#07090F` \+ Emergency Crimson `#E62117` | `3–5s` | `horror/tragedy-waiting-to-happen.mp3` |
| **Act 5** | `25:35–29:22` | Desaturated Cold Steel / Slate Blue `#8EA0B8` | `5–7s` (reflective) | `sad/cellar-door.mp3` \+ `sad/mixed-signals.mp3` |
| **Binge Bridge** | `29:22–29:39` | Shifts into Deep Ocean Navy `#0A1120` (Zero Farewells \-\> `Project Azorian`) | `3–4s` | `riser_tension_4s.wav` \+ `ocean_waves_bed_1.wav` |

---

## 2\. Audio Engine & M\&E Dubbing Spec (Cinema Voice Engine v2.0)

1. **Voiceover Generation:**

```sh
node --env-file=.env tools/gemini-tts.mjs <act.txt> <act.wav> --preset omitted-doc --master
```

   - Preset `omitted-doc`: Voice `Charon`, `en-US`, `1.02x`, Broadcast Cinema Vocal Chain (`highpass=75Hz`, `+2.5dB @ 125Hz`, `+2dB @ 3.2kHz`, `-1.5dB @ 6.8kHz`, `3:1` optical comp, `-16 LUFS`).  
   - Direct archival quotes (if voiced separately): `--preset omitted-quote` (`Orus`, `1.0x`).  
2. **4-Layer Diegetic Soundscape:**  
   - **Layer 1 (VO):** `-16 to -18 LUFS`, natural `0.4–0.8s` pauses at act shifts.  
   - **Layer 2 (Ambience & Physical Foley):** `-26 to -32 dB` from `public/audio/foley-pack/` \+ continuous `-32 dB` underground room tone (`sub_turbine_hum.wav` / `rain_bed.wav`) so dead silence never triggers Gate 10 (`>0.45s`).  
   - **Layer 3 (Dynamic Score):** `-20 to -26 dB` (auto-ducked `-18 to -25 dB` under VO) with 3 mandatory **1.5s Music Silence Drops** (`00:44`, `15:13`, `21:12`).  
   - **Layer 4 (Transitions):** J-Cuts (`0.5–0.8s`) and L-Cuts (`0.3–0.6s`) on every beat change \+ `40Hz` `cinematic_sub_boom.wav` on major reveals.  
3. **Multi-Language Voice-Free M\&E Stem:** Render `episode2_ME_stem.wav` (Music \+ Ambience \+ Foley only, zero VO) alongside the English master to dub into `es`, `pt-BR`, `de`, `fr`, `hi`.  
4. **Master Limiter Target:** `-14.0 ± 0.5 LUFS`, True Peak `<= -1.5 dBTP` (hard gate `<= -0.5 dBTP`).

---

## 3\. 3D Multi-Angle Diagrams & Peak Metaphors (Strict \~10% Graphic Budget)

All 3D assets must use tilted camera angles (`35–65°`), smooth banking/orbiting, `luma >= 15`, subtitle-safe zone `y+h <= 820`, and synced physical Foley SFX.

| \# | Timestamp | Graphic Type | Visual Spec & Camera Motion | Synced Foley SFX |
| :---- | :---- | :---- | :---- | :---- |
| **M1** | `00:00–00:05` & `14:33–15:13` | **3D Cutaway (Thumb A Match)** | Tilted `45°` cross-section of snowy `Schönefelder Chaussee` asphalt \-\> `27 inches` down to 3 glowing crimson `#E62117` nitrogen-pressurized cables \-\> vertical tap chamber dropping to 6.5 ft steel tunnel below. | `footstep_concrete.wav` \+ `cinematic_sub_boom.wav` |
| **M2** | `01:07–04:02` & `05:31–05:49` | **3D Tactical Maps (Europe \-\> Vienna \-\> Berlin \-\> Rudow)** | Tilted `50°` dark navy `#0A1120` terrain; crimson `#E62117` Iron Curtain line; glowing gold `#FFB703` arc flying north from Vienna to Berlin; zoom-dive into Rudow / Altglienicke border. | `paper_slide.wav` \+ `mx_suspense_mystery_bass.wav` |
| **P1** | `13:05–13:40` | **3D METAPHOR 1 (Peak Moment — Snow Melt)** | Tilted `40°` snowy East Berlin field; thermal amber `#D99B4E` heat bloom rising beneath snowpack, then cooling/sealed by heavy insulation layers. | `arctic_wind.wav` \+ `sub_turbine_hum.wav` |
| **P2** | `17:59–18:57` | **3D METAPHOR 2 (Peak Moment — Book Room)** | Orbiting `55°` camera inside a `10 ft × 15 ft × 8 ft` room rapidly filling floor-to-ceiling with bound parchment books representing `4,000 ft/day` teletype output. | `teletype_print.wav` \+ `paper_page_flip.wav` |
| **P3** | `26:30–28:30` | **3D METAPHOR 3 (Peak Moment — Cold War Scale)** | Minimalist 3D balance scale in cold slate `#8EA0B8` light: glowing crimson Berlin cable bundles on left pan vs. a single brass MI6 key / George Blake dossier on right pan tipping down. | `clock_tick.wav` \+ `metal_latch.wav` |

---

## 4\. Scene-by-Scene Master Shot List (1-to-1 Topic Sync Lock)

> **Rule for Antigravity:** Every Internet Archive film clip MUST pull a **unique, non-overlapping timestamp window** (logged in `manifest.json`) so Gate 8 & Gate 9 (`dHash` repeat scanner) pass at 100%. Every modern stock reconstruction MUST carry the subtle corner tag `RECONSTRUCTION`. Every `Bundesarchiv` photo uses subtle 3D parallax / Ken Burns (`<= 3.5s` max per still, interleaved with moving archival film to hold the `~90%` moving-video ratio).

### COLD OPEN — 60-SECOND MOVIE TRAILER (`00:00–01:07`)

| Beat | Recalc Time | Spoken Focus (Topic Sync) | Primary Visual Source (90% Moving / 10% 3D & FOIA) | Credibility Tag / Overlay | Foley & Audio Cues |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **CO-1** | `00:00–00:14` | Snowy East Berlin highway, Soviet boots overhead, cables `27 inches` below | **3D Cutaway M1** (`00:00–00:05`, exact Thumb A match) \-\> `archive.org/details/gov.archives.arc.68514` (1950s Berlin street/patrol, clip `01:10–01:15`) \-\> `Pixabay/Coverr` dark underground steel pipe (`underground-tunnel-dark-steel-pipe`, tagged `RECONSTRUCTION`) | None (clean frame 0\) | `footstep_concrete.wav` \+ `40Hz` `cinematic_sub_boom.wav` |
| **CO-2** | `00:14–00:30` | CIA & MI6 secret wiretap, spinning tape reels, `11 months` undetected | `archive.org/details/gov.dod.dimoc.30140` (Berlin border guards, `00:45–00:50`) \-\> `archive.org/details/Revoluti1958` (spinning magnetic tape reels, `02:10–02:16`) \-\> `archive.org/details/LivingSt1958` (glowing vacuum tubes, `01:20–01:25`) | `CIA FOIA · CSHP-150` | `teletype_print.wav` \+ `sub_turbine_hum.wav` |
| **CO-3** | `00:30–00:44` | `$6.7M`, `50,000 reels` of Soviet secrets, declassified proof | **DOF Macro FOIA Push-In** on `CIA-RDP07X00001R000100010001-9.pdf` highlighting `50,000 reels` & `$6,700,000` in `#E62117` \-\> `Bundesarchiv_Bild_183-37695-0013` (real Ampex recorder inside tunnel, 3D parallax 3s) | `CIA-RDP07X00001R` | `paper_slide.wav` \+ `marker_highlight.wav` |
| **CO-4** | `00:44–00:52` | The Paradox: KGB knew before the first shovel hit the dirt | **1.5s MUSIC SILENCE DROP** (keep `-32 dB` `sub_turbine_hum.wav`) \-\> `Pixabay/Coverr` London fog night (`london-fog-moscow-kremlin-snow`, `RECONSTRUCTION`) \+ shadowy desk silhouette | `2 CARLTON GARDENS · 1953` | `clock_tick.wav` \+ `heartbeat_slow.wav` |
| **CO-5** | `00:52–01:07` | April 1956 Soviet press raid, flashing cameras, central open loop | `Bundesarchiv_Bild_183-37695-0048` \+ `0051` \+ `0038` (rapid 2.5s flash-cut montage of April 1956 Soviet press tour inside tunnel) \-\> `archive.org/details/gov.archives.arc.49495` (East Berlin patrol, `02:00–02:06`) | `BUNDESARCHIV · APRIL 1956` | `camera_shutter_film.wav` (x3) \+ `mx_big_cinematic_impact.wav` \+ J-Cut `0.6s` |

### ACT 1 — THE BLIND SPOT & THE TWEED SHOP IN VIENNA (`01:07–07:04`)

| Beat | Recalc Time | Spoken Focus (Topic Sync) | Primary Visual Source | Credibility Tag / Overlay | Foley & Audio Cues |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **A1-1** | `01:07–02:11` | Postwar Berlin ruins, divided city, CIA blind spot (`second only to Moscow`) | `archive.org/details/berlin_airlift_TNA` (Berlin ruins, 3 unique 5s clips) \-\> `archive.org/details/gov.archives.arc.68514` (divided checkpoints, 3 unique 5s clips) \-\> **3D Tactical Map M2** (Iron Curtain) \-\> **DOF FOIA** (`CSHP-150`: highlight `second only to Moscow`) | `NARA · BERLIN 1949–53` | `dark/game-over-4.mp3` \+ `paper_page_flip.wav` |
| **A1-2** | `02:11–03:12` | Vienna 1948, Operation Silver, Peter Lunn & the Harris Tweed shop | `archive.org/details/NewsMaga1950_5` (postwar Vienna/Europe streets, 4 unique 5s clips) \-\> `archive.org/details/Townandt1950` (1950s underground cable digging, `03:10–03:20`) \-\> `Pixabay/Coverr` vintage storefront/rain (`RECONSTRUCTION`) | `MI6 · OPERATION SILVER` | Distant tram/street ambience \+ J-Cut `0.6s` |
| **A1-3** | `03:12–04:02` | Vienna audio haul \-\> shifting target north to Berlin | `archive.org/details/Revoluti1958` (tape reels spinning, `04:00–04:12`) \-\> **3D Tactical Map M2** (glowing crimson arc flying Vienna \-\> Berlin) \-\> `archive.org/details/gov.dod.dimoc.26164` (Cold War command, `01:30–01:40`) | `VIENNA -> BERLIN · 1953` | `teletype_print.wav` \+ `riser_tension_4s.wav` |
| **A1-4** | `04:02–05:31` | East Berlin telecom cables, `Schönefelder Chaussee`, Karlshorst HQ | `archive.org/details/CEP430` (East Berlin streets, 4 unique 5s clips) \-\> `archive.org/details/Townandt1950` (telephone linemen & lead cables, `08:15–08:35`) \-\> `Bundesarchiv_Bild_183-37695-0029` (real `Schönefelder Chaussee` highway, 3.5s) \-\> **DOF FOIA** cable map | `BUNDESARCHIV · ALTGLIENICKE` | `foley_metal_clang.wav` \+ `paper_slide.wav` |
| **A1-5** | `05:31–05:49` | **MINUTE 4–5 NATURAL SUBSCRIBE CTA (5s)** \+ Rudow/Altglienicke border | **3D Tactical Map M2** zooming into Rudow/Altglienicke sector \-\> `archive.org/details/gov.archives.arc.49495` (border fence, `04:20–04:30`) | Subtle clean Subscribe badge (no hard stop) | Soft `clock_tick.wav` |
| **A1-6** | `05:49–07:04` | Bill Harvey \+ 2 Carlton Gardens London meeting (**DO NOT NAME BLAKE YET** — silent note-taker silhouette only) | `Pixabay/Coverr` London fog night (`london-fog-moscow-kremlin-snow`, `RECONSTRUCTION`) \-\> `archive.org/details/CEP149` (1950s espionage dossier/desk mood, `02:00–02:15`) \-\> shadowed silhouette writing minutes (zero Blake face\!) | `LONDON · DECEMBER 1953` | `rain_bed.wav` \+ `typewriter_burst.wav` \+ J-Cut `0.6s` |

### ACT 2 — "HARVEY'S HOLE": ENGINEERING THE IMPOSSIBLE (`07:04–15:13`)

| Beat | Recalc Time | Spoken Focus (Topic Sync) | Primary Visual Source | Credibility Tag / Overlay | Foley & Audio Cues |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **A2-1** | `07:04–09:03` | Rudow border watchtowers, East German Volkspolizei, the "radar warehouse" cover story | `archive.org/details/1953_anniversary_of_1953_East_Berlin_uprising` (East German police/border, 4 unique 5s clips) \-\> `archive.org/details/OnGuard1956` (1956 U.S. radar antennas & dome, `01:05–01:25`) \-\> `archive.org/details/gov.dod.dimoc.30140` (border watchtowers, `03:10–03:25`) | `U.S. ARMY SIGNAL CORPS · 1954` | `horror/tension-in-the-air.mp3` \+ `arctic_wind.wav` |
| **A2-2** | `09:03–10:00` | Warehouse construction, massive basement (`"dig a hole and put the dirt in it"`), `3,100 tonnes` earth | `Pixabay/Coverr` industrial steel warehouse construction (`industrial-excavation-construction`, `RECONSTRUCTION`) \-\> `archive.org/details/Townandt1950` (heavy trucks & earthmoving, `12:00–12:15`) \-\> **DOF FOIA** (`CSHP-150`: highlight `3,100 tonnes`) | `CSHP-150 · RUDOW SITE` | `foley_metal_clang.wav` \+ `ship_machinery_bed.wav` |
| **A2-3** | `10:00–12:03` | 6 months of excavation (Aug 28, 1954 – Feb 28, 1955), `1,476 feet`, `6.5 ft` diameter, `125 tons` steel liner | `Pixabay/Coverr` dark underground steel pipe (`underground-tunnel-dark-steel-pipe`, `RECONSTRUCTION`) \-\> `archive.org/details/Townandt1950` (underground trench work, `15:20–15:40`) \-\> `Bundesarchiv_Bild_183-37695-0028` (tunnel interior steel rings, 3.5s) | `AUG 1954 – FEB 1955` | `mixkit-audio.mjs` digging/shovel SFX \+ `sub_turbine_hum.wav` |
| **A2-4** | `12:03–13:05` | Cesspool flood crisis, muddy seepage, electric water pumps | `Pixabay/Coverr` dark rushing water/rain (`RECONSTRUCTION`) \-\> `Bundesarchiv_Bild_183-37695-0019` & `0035` (actual electric water pumps inside the tunnel, 3s each) \-\> `archive.org/details/Townandt1950` (pumping water out of trench, `18:00–18:10`) | `BUNDESARCHIV · PUMP ROOM` | `ocean_waves_bed_1.wav` (filtered) \+ `ship_machinery_bed.wav` |
| **A2-5** | `13:05–13:40` | Heat signature crisis: vacuum tubes melting East Berlin snow above | **3D METAPHOR 1 (Peak Moment P1)** — tilted snowy East Berlin ground with rising thermal amber glow \-\> `Pixabay/Coverr` snow winter night (`snow-winter-night-fog-street`, `RECONSTRUCTION`) \-\> `Bundesarchiv_Bild_183-37695-0012` (amplifier rack) | `THERMAL SIGNATURE RISK` | `arctic_wind.wav` \+ `sub_turbine_hum.wav` |
| **A2-6** | `13:40–14:33` | Heavy steel anti-personnel door, warning sign (`German/Russian`), demolition charges | `Bundesarchiv_Bild_183-37695-0015` (real steel door), `0032` (real warning sign), `0034` (real alarm system) — 3s each interleaved with `Pixabay/Coverr` dark steel corridor (`RECONSTRUCTION`) | `BUNDESARCHIV · SECURITY LOCK` | `metal_latch.wav` \+ `foley_metal_clang.wav` \+ `heartbeat_slow.wav` |
| **A2-7** | `14:33–15:13` | Vertical tap chamber rising to `27 inches` below `Schönefelder Chaussee` | **3D Cutaway M1** (zooming up shaft to 27 inches below tires) \-\> `Bundesarchiv_Bild_183-37695-0004` (real exposed 27-inch tap chamber, 3.5s) \-\> `archive.org/details/gov.archives.arc.68514` (East Berlin truck traffic, `06:15–06:25`) | `27 INCHES BELOW ASPHALT` | `footstep_concrete_2.wav` \+ `cinematic_sub_boom.wav` |

### ACT 3 — THE RIVER OF SECRETS (`15:13–21:12`)

| Beat | Recalc Time | Spoken Focus (Topic Sync) | Primary Visual Source | Credibility Tag / Overlay | Foley & Audio Cues |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **A3-1** | `15:13–17:14` | **MIDPOINT RE-HOOK** — Dollis Hill Post Office lab, John Wyke & John Taylor, tapping nitrogen-pressurized lead cables (May 11, May 21, Aug 2, 1955\) | **1.5s MUSIC SILENCE DROP** \-\> Color Shift to Warm 1950s Tungsten `#EFE6D2` \-\> `archive.org/details/Townandt1950` (macro lead cable splicing & pressure gauge work, 5 unique 5s clips `20:00–22:30`) \-\> `Bundesarchiv_Bild_183-37695-0036` (real soldered Soviet cable extensions, 3.5s) | `DOLLIS HILL LAB · MAY 1955` | `dark/game-over-1.mp3` \+ `clock_tick.wav` \+ `metal_latch.wav` |
| **A3-2** | `17:14–17:59` | Hundreds of Ampex magnetic tape recorders spinning simultaneously, `50,000 reels` (`25 tons`) | `archive.org/details/Revoluti1958` (walls of spinning 1950s tape reels, 4 unique 5s clips `06:00–08:00`) \-\> `archive.org/details/LivingSt1958` (glowing vacuum tubes & tape decks, `03:10–03:25`) \-\> `Bundesarchiv_Bild_183-37695-0013` (real Ampex inside tunnel, 3s) | `BUNDESARCHIV · AMPEX DECK` | `teletype_print.wav` \+ `sub_turbine_hum.wav` |
| **A3-3** | `17:59–18:57` | Tangible Scale: `4,000 ft/day` teletype filling a `10 × 15 × 8 ft` room floor-to-ceiling | **3D METAPHOR 2 (Peak Moment P2)** (`10×15×8 ft` room filling with bound books) \-\> **DOF FOIA** (`CSHP-150`: highlight `4,000 feet` & `10 × 15 × 8`) \-\> `archive.org/details/OnGuard1956` (1956 teletype & data room, `05:10–05:25`) | `CSHP-150 · DAILY HAUL` | `teletype_print.wav` \+ `paper_page_flip.wav` |
| **A3-4** | `18:57–20:33` | `317` London \+ `350` Washington analysts (`REGAL`), `368,000` Soviet \+ `75,000` German calls, `1,750` reports | `archive.org/details/OnGuard1956` (analysts with headphones & consoles, 4 unique 5s clips `07:00–09:00`) \-\> `Pixabay/Coverr` vintage typewriter & headphones (`vintage-tape-recorder-headphones`, `RECONSTRUCTION`) \-\> **DOF FOIA** (`CSHP-150`: highlight `1,750 reports` & `368,000`) | `OPERATION REGAL · 1955–58` | `mixkit/silent_descent.mp3` \+ `typewriter_burst.wav` \+ `stamp_hit.wav` |
| **A3-5** | `20:33–21:12` | Real military intel: Soviet airfields, MiG deployments, Red Army troop movements, zero imminent invasion | `archive.org/details/gov.dod.dimoc.26164` (Cold War jets & airfields, `05:00–05:15`) \-\> `archive.org/details/U.s.AirForceFilmReport103developmentOfTheSovietBallisticMissile` (Soviet military/missiles, `02:10–02:25`) \-\> `archive.org/details/Communis1952` (Red Army tanks/parade, `03:00–03:12`) | `U.S. DOD · 1955–56` | `riser_tension_4s.wav` \+ J-Cut rainstorm `0.8s` |

### ACT 4 — THE RAID & THE MAN IN CARLTON GARDENS (`21:12–25:35`)

| Beat | Recalc Time | Spoken Focus (Topic Sync) | Primary Visual Source | Credibility Tag / Overlay | Foley & Audio Cues |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **A4-1** | `21:12–22:51` | **CLIMAX CRISIS RESET** — Night of April 21–22, 1956: torrential rain ("According to the CIA's own initial account..."), Soviet repair crew digging, midnight standoff & demolition-charge decision | **1.5s MUSIC SILENCE DROP** (keep `rain_bed.wav`) \-\> Hard Color Shift to Dark Obsidian `#07090F` \+ `#E62117` \-\> `Pixabay/Coverr` heavy rain night cobblestone (`heavy-rain-night-snow-storm`, `RECONSTRUCTION`) \-\> `Bundesarchiv_Bild_183-37695-0015` (steel bulkhead door) & `0004` (exposed tap chamber) \-\> `archive.org/details/gov.archives.arc.49495` (night patrol, `07:10–07:20`) | `APRIL 21–22, 1956 · 01:00` | `mx_rain_and_thunder_storm.wav` \+ `horror/tragedy-waiting-to-happen.mp3` \+ `heartbeat_slow.wav` |
| **A4-2** | `22:51–23:33` | Soviet propaganda tour inside tunnel: Western journalists, flashbulbs, `Time` & `NYT` applause | Real `Bundesarchiv` April 1956 press tour sequence: `0003` (Soviet officer in tunnel) \-\> `0018` (international press) \-\> `0038` \-\> `0045` \-\> `0048` (photographers) \-\> `0051` \-\> `37896-0001` (public tour) interleaved with `archive.org/details/CEP430` (press/Berlin crowd, `04:00–04:10`) | `BUNDESARCHIV · APRIL 1956` | `camera_shutter_film.wav` \+ `camera_shutter_dslr.wav` \+ `mx_big_cinematic_impact.wav` |
| **A4-3** | `23:33–24:15` | CIA spin (`unfortunate circumstances`) vs. 1961 Polish defector Michał Goleniewski warning of a mole inside MI6 | **DOF FOIA** (`CSHP-150`: highlight `unfortunate circumstances` in `#E62117`) \-\> `archive.org/details/CEP149` (Cold War counterintelligence/files, `05:30–05:45`) \-\> `archive.org/details/Challeng1961` (Cold War Europe 1961, `06:10–06:22`) | `CIA FOIA · 1961 DEFECTION` | `marker_highlight.wav` \+ `stamp_hit.wav` |
| **A4-4** | `24:15–24:39` | The Reveal: Back to 2 Carlton Gardens, Dec 1953 — **George Blake** photographed the blueprints | `Pixabay/Coverr` London fog night (`RECONSTRUCTION`) \-\> **THE REVEAL:** `commons.wikimedia.org/wiki/File:George_Blake_1953.jpg` (exact 1953 portrait, slow crimson vignette push-in) \-\> `archive.org/details/CEP149` (microfilm/spy gear, `07:00–07:10`) | `GEORGE BLAKE · MI6 (1953)` | `cinematic_sub_boom.wav` \+ `camera_shutter_film.wav` |
| **A4-5** | `24:39–25:35` | How Blake turned in Korea (1950–1953), 42-year sentence (1961) | `archive.org/details/gov.dod.dimoc.26164` (1950s Cold War/Korea archival, `08:20–08:40`) \-\> `commons.wikimedia.org/wiki/File:George_Blake_(headshot).jpg` & `George_Blake_spy.jpg` \-\> `archive.org/details/Challeng1961` (1961 Cold War footage, `11:00–11:15`) | `OLD BAILEY · MAY 1961` | `mx_tick_tock_clock_close_up.wav` \+ L-Cut `0.5s` |

### ACT 5 — THE COLDEST CALCULATION OF THE COLD WAR (`25:35–29:39`)

| Beat | Recalc Time | Spoken Focus (Topic Sync) | Primary Visual Source | Credibility Tag / Overlay | Foley & Audio Cues |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **A5-1** | `25:35–26:30` | The Paradox: Why did the KGB let the CIA listen for 11 months and 11 days? Protecting their crown-jewel mole | `Pixabay/Coverr` Moscow Kremlin snow night (`london-fog-moscow-kremlin-snow`, `RECONSTRUCTION`) \-\> `archive.org/details/Communis1952` (Moscow/Red Square, `06:10–06:25`) \-\> `archive.org/details/Challeng1961` (Moscow winter, `14:00–14:15`) | `KGB HEADQUARTERS · MOSCOW` | `sad/cellar-door.mp3` \+ `arctic_wind.wav` |
| **A5-2** | `26:30–28:30` | CIA post-mortem audit: Was it fake disinformation? No — KGB kept Red Army in the dark \+ **Thesis Line** | **3D METAPHOR 3 (Peak Moment P3)** (3D balance scale: Berlin cables vs. Blake key) \-\> **DOF FOIA** (`CSHP-150` audit conclusions) \-\> `archive.org/details/Revoluti1958` (slowed tape reel winding down, `11:00–11:15`) \-\> Split-screen ironic juxtaposition (Soviet generals vs. Blake 1953 portrait) | `CIA POST-MORTEM AUDIT` | `sad/mixed-signals.mp3` \+ `clock_tick.wav` |
| **A5-3** | `28:30–28:59` | Brief 30s epilogue: Blake's 1966 Wormwood Scrubs rope-ladder escape & Moscow exile | `Pixabay/Coverr` misty brick wall / dark English Channel night (`RECONSTRUCTION`) \-\> `commons.wikimedia.org/wiki/File:George_Blake_spy.jpg` (3s) \-\> `Pixabay/Coverr` snowy Moscow night (`RECONSTRUCTION`) | `WORMWOOD SCRUBS · OCT 1966` | `rain_bed.wav` \+ `footstep_concrete_3.wav` |
| **A5-4** | `28:59–29:22` | Allied Museum Berlin (7-meter ring) \+ International Spy Museum Washington \+ *"The official record ends here. This is Omitted."* | `commons.wikimedia.org/wiki/File:2012-07_AlliiertenMuseum_Berlin_Berliner_Spionagetunnel_anagoria.JPG` (slow push-in into dark steel ring, 5s) \-\> `Pixabay/Coverr` dark empty tunnel fading to black (`RECONSTRUCTION`) | `ALLIED MUSEUM · BERLIN` | `sub_turbine_hum.wav` fading clean |
| **BB** | `29:22–29:39` | **MANDATORY 12–15s BINGE BRIDGE (ZERO FAREWELLS)** \-\> `Project Azorian` (CIA stealing a sunken Soviet submarine 3 miles down) | Color shift to Deep Ocean Navy `#0A1120` \-\> `Pixabay/Coverr` dark Pacific ocean waves (`RECONSTRUCTION`) \+ NARA/CIA `Hughes Glomar Explorer` archival footage/photo \-\> **YouTube End-Screen Card** pointing directly to `Project Azorian` (`HDOizgENbAI`) | End-Screen Overlay (`y <= 820` clear) | `ocean_waves_bed_1.wav` \+ `riser_tension_4s.wav` (hard cut at end, zero fade-out farewell) |

---

## 5\. Legal Attribution & Copyright Safety Ledger (`CREDITS.md` Ready)

1. **Public Domain (No Attribution Required, Recommended for Credibility):**  
   - CIA FOIA `CSHP-150` (`CIA-RDP07X00001R000100010001-9.pdf`) — U.S. Government Public Domain.  
   - Internet Archive NARA / DoD / Prelinger 16 films listed in `SOURCES_AND_FOOTAGE_PACK.md` — verify `Public Domain` license tag on each item page prior to download; download only official Archive.org MP4/MPEG2 files.  
2. **CC-BY-SA 3.0 DE (MANDATORY Credit in YouTube Description \+ `CREDITS.md` \+ On-Screen Tag):**  
   - `Bundesarchiv, Bild 183-37695-0003, 0004, 0012, 0013, 0015, 0018, 0019, 0028, 0029, 0032, 0034, 0035, 0036, 0038, 0045, 0048, 0051 & 183-37896-0001 / CC-BY-SA 3.0` (via Wikimedia Commons).  
   - Allied Museum photo: `anagoria / CC-BY-SA 3.0` (`2012-07_AlliiertenMuseum_Berlin_Berliner_Spionagetunnel_anagoria.JPG`).  
3. **Commercial Free Stock (`Pixabay` / `Coverr` / `Mixkit`):**  
   - Used strictly for atmospheric/recreation shots; always display subtle corner tag `RECONSTRUCTION` and never mislabel as archival footage.  
4. **Hard Ban:** Zero ripping from YouTube, British Pathé, AP/Movietone, or Getty without paid commercial license.

---

## 6\. Pre-Production 12-Gate Hard QC Scorecard (`omitted_gate.py` v4.0)

| Gate | Requirement | Status |
| :---- | :---- | :---- |
| **G1–G4** | Category `27`, Brand Hygiene, Title `<= 52 chars`, Cold War Niche & Monetization Clean | **PASS** (Titles: 47, 43, 43 chars; Cold War 1952–56) |
| **G5** | 3 A/B/C Thumbnails (`1280x720`, `<1.95 MB`, 55/45 Rim-Light, `#0A1120/#FFFFFF/#E62117`) | **NEXT STEP (Step 2\)** |
| **G6–G7** | Anti-fake captions \+ Native 9:16 Shorts (`>=80%` moving video) | **READY** (Shorts 1–3 mapped to NARA/Prelinger \+ 4K) |
| **G8–G9** | Zero duplicate clips (`manifest.json` \+ `dHash` scanner), `avg <= 6.5s`, `max <= 10.5s` | **LOCKED IN SHOT LIST** (\~210+ unique slots) |
| **G10–G11** | Audio `-14 ± 0.5 LUFS`, `TP <= -1.5 dBTP`, no silence `>0.45s`, no freeze `>=2.5s`, `luma >= 15` | **LOCKED IN SPEC** (`-32 dB` continuous bed) |
| **G12** | Zero Yellow-Dollar words in first 30s \+ Zero Farewells in last 15s \+ Binge Bridge | **PASS (0 hits verified)** |

