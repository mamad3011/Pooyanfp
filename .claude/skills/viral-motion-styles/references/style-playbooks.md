# Style Playbooks & Remotion Recipes (All 6 Pinterest Archetypes)

Detailed visual anatomy + Remotion TSX building blocks for every motif observed across the six source reels.

---

## Style 01: `HUD-120` — Brutalist Code-HUD Showreel (`pin.it/7DwN4idY3`)

### Visual Anatomy
- **Canvas alternation:** High-voltage vermilion `#F2481D` alternating with matte off-black `#111111` (warm `#2A120B` radial core glow).
- **Persistent Viewfinder HUD Overlay (on every scene):**
  - 4 thin `1.5px` corner brackets (`┌ ┐ └ ┘`, `18px` arm length, `28px` inset).
  - Top-left: `SHOWREEL '26` (`10px`, monospace, `+0.1em` tracking).
  - Top-right: real SMPTE timecode computed from `frame` and `fps` (`00:00:SS:FF`).
  - Bottom-left: chapter index (`01/07 TYPE` ... `07/07 RHYTHM`).
  - Bottom-right: pulsing red/orange dot + `120 BPM`.
  - Footer: 8-tick horizontal progress bar where active tick highlights in `#F2481D` or `#ECEAE4`.
- **Signature Scenes to Reuse:**
  1. **`01/07 TYPE`:** Oversized uppercase `BREAK` split diagonally by a `3px` jagged polyline (`clipPath`) + dashed `CAP HEIGHT` / `BASELINE` hairline guides.
  2. **`03/07 SYSTEMS`:** 1,200 Fibonacci-sphere/torus particles projected in 2D canvas with 2 tilted `1px` SVG orbital ellipses (`rotate(-18deg)`).
  3. **`04/07 DEPTH`:** 10-card 3D cylinder (`perspective: 1600px`, `rotateY(angle)`), front card `#ECEAE4`, rear cards fading smoothly via `cos(angle)` opacity.
  4. **`06/07 FLUID`:** 8 `#F2481D` circles orbiting a central core wrapped inside an SVG `<filter>` (`feGaussianBlur stdDeviation="16"` + `feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"`) over faint concentric radar circles.
  5. **`07/07 RHYTHM`:** Counter-scrolling horizontal marquee bands alternating solid sans vs stroke-only hollow sans vs italic serif counterpoint.
  6. **End Card:** Subtle `+` micro-grid background + centered `1px` pill badge (`● OPEN FOR PROJECTS`) + 2-column hairline spec table.

---

## Style 02: `SWISS-CRIMSON` — Swiss Poster Collage + Snap Cuts (`pin.it/4XZ78aUhq`)

### Visual Anatomy
- **Dual Ground Polarity:**
  - Cool studio radial gradient (`radial-gradient(circle at 50% 45%, #D8D8D8 0%, #9A9A9A 100%)`) for editorial poster beats.
  - Abrupt snap cut to `#000000` pitch black for dramatic close-ups & outro lockup.
- **Swiss Crimson Punctuation:** Pure `#D40000` flat geometric shapes — giant background circle (`420px`), `1px` red square border framing monochrome 3D objects, dotted circular orbit (`strokeDasharray="4 8"`), and tilted `+` outline crosses.
- **Typography Hierarchy Trick:** Put two words of the same phrase in starkly contrasting opacity on the **same tight line**:
  - Highlighted word: `#0B0B0B` (on light) or `#FFFFFF` (on dark), `fontWeight: 700`, `letterSpacing: '-0.04em'`.
  - Secondary pronoun/filler: `#9E9E9E` (or `rgba(255,255,255,0.42)`).
  - Background watermark: giant `240px` word cropped off-canvas at `14%` opacity behind the cutout subject.
  - Micro-credits: `7–9px` tracked uppercase editorial metadata tucked inside a `1px` inset page margin (`margin: 36px`), paired with mini barcode/QR elements.
- **Motion Law:** Cuts happen every **1.5–2.5s** cleanly on vocal/beat stresses; subjects use high-contrast desaturated B&W cutouts (`filter: grayscale(1) contrast(1.25)`) + crisp contact shadows.

---

## Style 03: `AGENCY-VIOLET` — Editorial Serif Italic & 3D Grid (`pin.it/74a6I8CJ4`)

### Visual Anatomy
- **Alternating Blueprint Canvas:**
  - Light Beat: `#FFFFFF` background with SVG `1px` dashed `120×120px` grid (`#E5E5E5`).
  - Violet Takeover Beat: `#6E1FB8` background with `#873FD1` dashed grid.
- **Two-Tone Serif Italic Headline:**
  - Single italic serif family (`Instrument Serif` / `Playfair Display`), large `72–96px`, tight leading `0.95`.
  - Line 1 in `#6E1FB8`, Line 2 in `#1E1E1E` (e.g., `stick in` / `your mind?`, `Motion` / `Design`).
  - On violet beats: crisp `#FFFFFF` headline with optional **horizontal directional blur** on the climax action word (`filter: blur(...)` peaking mid-slide and locking sharp at settle).
- **Motifs:**
  - **Pointer Click Beat:** Sharp purple SVG cursor arrow slides diagonally onto the headline word, scales `1 -> 0.86 -> 1` (click pulse) triggering background echo scale + prop entrance.
  - **4-Point Corner Starbursts:** Crisp `#FFFFFF` 4-point star spikes snapping in at the 4 frame corners during purple takeover transitions.
  - **Floating Metaphor Card:** Rounded `#07071A` card with `perspective(900px) rotateY(-8deg) rotateX(4deg)` + heavy ambient drop shadow (`0 28px 64px rgba(15,15,35,0.24)`) + glowing `#00D8FF` animated SVG path line chart.

---

## Style 04: `SAAS-BENTO` — Story Hook → Dark-Navy Browser Bento (`pin.it/HmBb77FjD`)

### Visual Anatomy
- **3-Act Reel Structure:**
  1. **Relatable Hook:** Warm interior or creator scene (`#D9CEBE` wall / `#148F77` accent) + hand-drawn curved white bezier arrow (`stroke-dashoffset` draw-on over 8 frames) pointing to subject + word-by-word lower-third captions.
  2. **Dark-Navy UI Stage (`#0F1726` + `#1D2B44` radial spotlight):** Centered floating light-mode browser window (`borderRadius: 16`, `#E6E9EE` top bar) showing overwhelm (12+ colorful tiny dot tabs) → zoom-out (expo-out scale `1.35 -> 1.0`) revealing a structured **3×2 Bento Grid** of crisp product cards that stagger in by 4 frames each.
  3. **High-Contrast Comment Pill CTA:** White pill (`borderRadius: 9999`, `padding: 16px 28px`, subtle shadow) with avatar badge + bold dark keyword (`SELL` / keyword) + coral-orange `#E85A34` circular send button.
- **Caption Rule:** Heavy geometric sans (`fontWeight: 800`), crisp `2px` dark outline/drop-shadow, highlighting **1 key number or action word per line** in warm gold `#F5B841`.

---

## Style 05: `GLASS-STUDIO` — High-Key Studio → 3D Glass Mobile (`pin.it/e9W3KKNvq`)

### Visual Anatomy
- **Scene A (Conceptual High-Key Cyclorama):**
  - Clean `#F7F7F7` cyclorama with subtle CSS mirror reflection (`transform: scaleY(-1)` + gradient fade mask) beneath central mechanical graphic (e.g., 8-wedge monochrome wheel where winning slot flashes neon lime `#6BFF1A` glow).
  - Layered matte-black foreground human silhouettes scaling up along Z-depth with vertical bottom fade masks (`maskImage: linear-gradient(to top, transparent, black 45%)`).
- **Scene B (Hard Cut to `#030305` Dark Glass 3D):**
  - Frameless 3D tilted smartphone card (`rotateY(-18deg) rotateX(10deg) rotateZ(-4deg)`) made of translucent `#141418` glass + `1px solid rgba(255,255,255,0.28)` specular rim + frosted card placeholders + animated metric counter (`75429`) + soft out-of-focus drifting circular bokeh orbs in `#18181D`.

---

## Style 06: `MUSEUM-25D` — Chiaroscuro 2.5D Tactile Museum Documentary (`pin.it/1fsolkOyw`)

### Visual Anatomy
- **Lighting & Surface Depth:**
  - Never flat dark: layer subtle linen/wood/ribbed archival texture at low opacity (`6–12%`), warm tungsten overhead sconce bloom (`radial-gradient` `#F5A242` at top center), and heavy corner vignette (`0.55`).
- **Signature Shot Sequence (Ideal for History/Art/Mystery Docs):**
  1. **Crimson Italic Hook:** White editorial italic serif over dim 2.5D parallax room, isolating **one dramatic emotion word** in oversized `#D91E18` crimson italic (`"Fear"` / `"Lies"` / `"Midnight"`).
  2. **Crooked Gallery Wall + Chunky Artifact Title:** Gold-framed artwork tilted **`-6deg`** (settled gently with spring) under a warm sconce above bold stacked cream display type (`#E6DDD0`) on dark `#2A1B12` wainscot.
  3. **Archival Paper Contrast Cut:** Crisp cut to `#E6E9EC` ribbed gallery wall where 4 framed historical variants glide horizontally (`translateX`) with soft realistic directional shadows (`#8F959B`) and giant faint cropped serif watermark behind.
  4. **Volumetric Spotlight Climax:** Cut lights to `#101A21` Prussian slate-navy and reveal an angled **SVG volumetric light cone** (`linear-gradient(to bottom, rgba(255,255,255,0.45), rgba(184,204,214,0.03))` clipped as a trapezoid beam) illuminating the centered mystery artifact + subtle bokeh motes.
  5. **Modern Clean Outro Pill:** Frosted glass search bar (`rgba(255,255,255,0.18)` + `2px` white border + magnifying glass icon) centered over dark slate, framed by 4 angled project/source cards sliding inward from edges.
