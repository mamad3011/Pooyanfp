// V20 Project Iceworm · vertical Shorts (1080×1920), same montage engine as src/v09/Shorts.tsx (2026-11-13).
// Times are on the film's narration timeline (src/v20/vo.json). Clips = U.S. Army film "City Under the Ice" (NARA 111-TV-514, PD).
// "film" = the finished 16:9 film (public/v20/film.mp4, local copy, gitignored), used for the satellite map shot.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { C, COND, FPS, clamp01, ease, easeIO, lerp } from "./kit";

type Shot = { t: number; id: string; img?: boolean; from?: number; ox?: number; oy?: number; z?: [number, number]; fill?: string[]; tag?: string };
type Cfg = { segs: [number, number][]; shots: Shot[]; kicker: string; accent: string[]; end?: number };

const WORDS = (vo as { words: { w: string; s: number; e: number }[] }).words;

const IMG = new Set(["nasa-campcentury_pho_1966_lrg", "crrel-p04"]);
const CLIPLEN: Record<string, number> = { film: 518, polaris: 11, cu_whiteout: 20, cu_aerial: 22, cu_trench: 10, cu_card: 24, cu_flags: 8, cu_blower: 12, cu_archbuild: 16, cu_tunnel: 8, cu_trenchwide: 6, cu_pm2a: 8, cu_core: 12, cu_tunnelcar: 8, cu_floor: 10, cu_vessel: 10, cu_radiation: 10, cu_lab: 8, cu_xray: 6, cu_mess: 8, cu_lounge: 12, cu_portal: 6, cu_crew: 6, cu_trucktunnel: 12, cu_reactorbox: 12, cu_tank: 10, cu_pipes: 12, cu_well: 16, cu_wind: 6, cu_storm: 14, cu_hole: 6 };
const ARMY = "U.S. Army film \u201cCity Under the Ice\u201d \u00b7 NARA";

export const SHORTS: Record<string, Cfg> = {
  // 1 · "The Army called it science": hook (line 1) + the city and its reactor (line 2) + the newsreels (line 12)
  //     → ends on the open question "So how do you hide a missile base from your own ally?" (line 13, first sentence)
  a: {
    segs: [[0.4, 9.99], [11.39, 18.59], [102.63, 106.61], [107.15, 109.95]],
    kicker: "600 NUKES \u00b7 UNDER THE ICE",
    accent: ["ice,", "600", "nuclear", "missiles.", "never", "asked.", "city", "reactor.", "science.", "Ice.\"", "hide", "ally?"],
    end: 0.35,
    shots: [
      { t: 0.4, id: "cu_tunnelcar", from: 1, ox: 0.42, z: [1.0, 1.1], tag: ARMY },
      { t: 1.9, id: "cu_trench", from: 1, ox: 0.5, tag: ARMY },
      { t: 3.1, id: "cu_trenchwide", from: 0.5, ox: 0.45 },
      { t: 4.05, id: "polaris", from: 0.2, ox: 0.5, z: [1.0, 1.08], tag: "Universal Newsreel, 1960 \u00b7 PD" },
      { t: 5.85, id: "film", from: 6.0, ox: 0.55, z: [1.05, 1.14], tag: "Satellite: NASA Blue Marble" },
      { t: 7.2, id: "cu_flags", from: 1, ox: 0.5, tag: ARMY },
      { t: 8.6, id: "cu_card", from: 6, ox: 0.5, oy: 0.5, z: [1.0, 1.06], tag: ARMY },
      { t: 11.39, id: "cu_blower", from: 2, ox: 0.55, tag: ARMY },
      { t: 12.55, id: "cu_archbuild", from: 3, ox: 0.5 },
      { t: 13.3, id: "cu_trucktunnel", from: 2, ox: 0.5, z: [1.0, 1.12] },
      { t: 14.45, id: "cu_floor", from: 2, ox: 0.5, z: [1.05, 1.15] },
      { t: 14.95, id: "cu_pm2a", from: 1, ox: 0.5, tag: ARMY },
      { t: 15.95, id: "cu_vessel", from: 3, ox: 0.5 },
      { t: 17.0, id: "cu_lab", from: 1, ox: 0.45, tag: ARMY },
      { t: 17.95, id: "cu_xray", from: 1, ox: 0.5 },
      { t: 102.63, id: "cu_mess", from: 1, ox: 0.5, tag: ARMY },
      { t: 103.85, id: "cu_crew", from: 1, ox: 0.5 },
      { t: 104.4, id: "cu_aerial", from: 9, ox: 0.5, z: [1.0, 1.12], tag: ARMY },
      { t: 107.15, id: "cu_lounge", from: 2, ox: 0.5, tag: ARMY },
      { t: 108.3, id: "cu_reactorbox", from: 4, ox: 0.5 },
      { t: 109.1, id: "cu_tunnel", from: 2, ox: 0.5, z: [1.0, 1.1] },
    ],
  },
  // 2 · "Denmark was never asked" → ends: "WOULD YOU WANT TO KNOW?" (lines 28, 29, 16, 30)
  b: {
    segs: [[235.41, 242.75], [243.77, 245.85], [123.37, 134.05], [247.47, 257.15]],
    kicker: "600 NUKES \u00b7 DENMARK'S ICE",
    accent: ["three", "Denmark.", "never", "asked.", "nuclear", "told?", "missile", "know?", "ice..."],
    end: 0.35,
    shots: [
      { t: 235.41, id: "film", from: 237.2, ox: 0.6, z: [1.0, 1.1], tag: "Satellite: NASA Blue Marble \u00b7 layout = illustration" },
      { t: 241.3, id: "cu_trenchwide", from: 1, ox: 0.45, tag: ARMY },
      { t: 243.77, id: "cu_flags", from: 1, ox: 0.5, tag: ARMY },
      { t: 123.37, id: "cu_map", from: 1, ox: 0.55, z: [1.0, 1.1], tag: ARMY },
      { t: 127.0, id: "polaris", from: 0.2, ox: 0.5, z: [1.0, 1.08], tag: "Universal Newsreel, 1960 \u00b7 PD" },
      { t: 131.0, id: "cu_card", from: 6, ox: 0.5, oy: 0.5, z: [1.0, 1.06], tag: ARMY },
      { t: 247.47, id: "cu_aerial", from: 9, ox: 0.5, z: [1.0, 1.12], tag: ARMY },
      { t: 250.2, id: "film", from: 239.8, ox: 0.6, z: [1.08, 1.16], tag: "Satellite: NASA Blue Marble \u00b7 layout = illustration" },
      { t: 253.6, id: "cu_tunnel", from: 2, ox: 0.5, z: [1.0, 1.1], tag: ARMY },
      { t: 255.6, id: "cu_crevasse", from: 1, ox: 0.5, z: [1.05, 1.15] },
    ],
  },
  // 3 · "Still down there": the waste under the ice, 2090, NASA radar (lines 48, 49, 50) → ends: "SO WHO CLEANS IT UP?"
  c: {
    segs: [[429.67, 444.23], [445.65, 459.15], [460.17, 472.01]],
    kicker: "NUCLEAR WASTE \u00b7 UNDER THE ICE",
    accent: ["still", "diesel.", "radioactive", "coolant.", "ninety.", "melt", "radar.", "accident.", "pops"],
    end: 0.35,
    // video-first rebuild (2026-11-24): Army film on every line; NASA's 2024 flight footage is real film too; graphics only as two pop-ins (2090 card 1.7 s, radar profile 1.5 s)
    shots: [
      { t: 429.67, id: "cu_tunnelcar", from: 0.5, ox: 0.5, z: [1.0, 1.1], tag: ARMY },
      { t: 431.9, id: "cu_tunnel", from: 0.5, ox: 0.5, z: [1.05, 1.15], tag: ARMY },
      { t: 435.2, id: "cu_tank", from: 1, ox: 0.5, z: [1.0, 1.1], tag: ARMY },
      { t: 437.3, id: "cu_pipes", from: 1, ox: 0.45, z: [1.05, 1.12], tag: ARMY },
      { t: 439.6, id: "cu_well", from: 2, ox: 0.5, z: [1.0, 1.08], tag: ARMY },
      { t: 441.55, id: "cu_reactorbox", from: 1, ox: 0.5, z: [1.0, 1.08], tag: ARMY },
      { t: 442.9, id: "cu_radiation", from: 1, ox: 0.5, z: [1.05, 1.15], tag: ARMY },
      { t: 445.65, id: "cu_whiteout", from: 1, ox: 0.5, tag: ARMY },
      { t: 448.3, id: "cu_wind", from: 1, ox: 0.5, tag: ARMY },
      { t: 451.3, id: "film", from: 453.5, ox: 0.3, z: [1.0, 1.04], tag: "Colgan et al., GRL 2016 \u00b7 business-as-usual climate scenario" },
      { t: 453.0, id: "cu_storm", from: 1, ox: 0.5, tag: ARMY },
      { t: 456.0, id: "cu_hole", from: 0.5, ox: 0.5, z: [1.05, 1.15], tag: ARMY },
      { t: 460.17, id: "film", from: 462.0, ox: 0.5, z: [1.0, 1.08], tag: "NASA JPL / Caltech, April 2024" },
      { t: 463.85, id: "film", from: 431.0, ox: 0.18, z: [1.05, 1.12], tag: "NASA/JPL-Caltech radar of Camp Century, 2024" },
      { t: 465.35, id: "film", from: 464.0, ox: 0.6, z: [1.0, 1.06], tag: "NASA JPL / Caltech, April 2024" },
      { t: 466.4, id: "cu_aerial", from: 2, ox: 0.5, z: [1.0, 1.08], tag: ARMY },
      { t: 470.4, id: "cu_portal", from: 0.5, ox: 0.5, z: [1.0, 1.1], tag: ARMY },
    ],
  },
};

// fill: between a key shot and the next one, add hard cuts on narration words ≥ 1 s apart, cycling the listed shots
const VAR: { ox: number; oy: number; z: [number, number] }[] = [
  { ox: 0.35, oy: 0.4, z: [1.0, 1.1] },
  { ox: 0.65, oy: 0.6, z: [1.12, 1.02] },
  { ox: 0.5, oy: 0.3, z: [1.2, 1.3] },
  { ox: 0.45, oy: 0.7, z: [1.05, 1.15] },
];
const expand = (cfg: Cfg): Shot[] => {
  const base = [...cfg.shots].sort((x, y) => x.t - y.t);
  const out: Shot[] = [];
  const onsets = WORDS.map((w) => w.s).filter((s) => cfg.segs.some(([a, b]) => s >= a && s < b));
  base.forEach((s, i) => {
    out.push(s);
    if (!s.fill) return;
    const next = base[i + 1]?.t ?? cfg.segs[cfg.segs.length - 1][1];
    let last = s.t, j = 0;
    for (const o of onsets) {
      if (o - 0.08 > last + 1.0 && o < next - 0.8) {
        const id = s.fill[j % s.fill.length];
        const v = VAR[(j + 1) % VAR.length];
        out.push({ t: o - 0.08, id, from: (s.from ?? 0) + 1.5 + j * 2.2, ox: v.ox, oy: v.oy, z: v.z, tag: s.tag });
        last = o - 0.08;
        j++;
      }
    }
  });
  return out.map((s) => ({ ...s, img: IMG.has(s.id) }));
};

const timeline = (cfg: Cfg) => {
  let acc = 0;
  const map = cfg.segs.map(([a, b]) => {
    const m = { a, b, at: acc };
    acc += b - a;
    return m;
  });
  const toShort = (t: number) => {
    const m = map.find((x) => t >= x.a - 1e-6 && t <= x.b + 1e-6) ?? map[map.length - 1];
    return m.at + (t - m.a);
  };
  return { map, toShort, len: acc };
};
export const shortFrames = (k: string) => Math.ceil((timeline(SHORTS[k]).len + (SHORTS[k].end ?? 0.3)) * FPS);

const VFilm: React.FC<{ frame: number }> = ({ frame }) => {
  const flick = 0.05 + 0.04 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  const life = Math.floor(frame / 15);
  const sc = random(`vs-${life}`) < 0.5 ? random(`vx-${life}`) * 1080 : null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(12,9,6,${flick})` }} />
      {sc !== null ? <div style={{ position: "absolute", left: sc, top: 0, width: 2, height: 1920, background: "rgba(240,230,210,0.12)" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ s: Shot; T: number; a: number; b: number }> = ({ s, T, a, b }) => {
  const f = useCurrentFrame();
  const p = easeIO(clamp01((T - a) / Math.max(0.4, b - a)));
  const [z0, z1] = s.z ?? [1.0, 1.07];
  const pop = 1 + 0.035 * (1 - ease(clamp01((T - a) / 0.13)));
  const z = lerp(z0, z1, p) * pop;
  const pos = `${(s.ox ?? 0.5) * 100}% ${(s.oy ?? 0.5) * 100}%`;
  const style: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos };
  const len = CLIPLEN[s.id] ?? 99;
  const fromS = (s.from ?? 0) % Math.max(0.5, len - Math.max(1.5, b - a) - 0.2);
  const local = Math.max(0, Math.round((T - a + fromS) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {s.img ? (
        <Img src={staticFile(s.id.startsWith("sh_") ? `v20/img/${s.id}.jpg` : `v20/img/${s.id}.jpg`)} style={{ ...style, filter: "sepia(0.2) saturate(0.75) contrast(1.12) brightness(0.92)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(s.id === "film" ? "v20/film.mp4" : `v20/clips/${s.id}.mp4`)} muted style={s.id === "film" ? style : { ...style, filter: s.id.startsWith("cu_") ? "contrast(1.22) brightness(1.15)" : "contrast(1.1) brightness(1.05)" }} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const Short: React.FC<{ k: string }> = ({ k }) => {
  const cfg = SHORTS[k];
  const f = useCurrentFrame();
  const T = f / FPS;
  const tl = timeline(cfg);
  // segments can run out of film order (v2 cold opens): keep shots inside a segment, ordered on the Short clock
  const shots = expand(cfg).filter((s) => cfg.segs.some(([a, bb]) => s.t >= a - 1e-6 && s.t < bb)).map((s) => ({ s, a: tl.toShort(s.t) })).sort((x, y) => x.a - y.a);
  let i = shots.length - 1;
  while (i > 0 && T < shots[i].a) i--;
  const b = i + 1 < shots.length ? shots[i + 1].a : tl.len + 1;
  // words inside the cut, on the short's clock; chunks of ≤ 3, broken after punctuation
  const words = WORDS.filter((w) => cfg.segs.some(([a, bb]) => w.s >= a && w.s < bb)).map((w) => { const sg = cfg.segs.findIndex(([a, bb]) => w.s >= a && w.s < bb); return { w: w.w, s: tl.toShort(w.s), e: tl.toShort(Math.min(w.e, cfg.segs[sg][1])), sg }; }).sort((x, y) => x.s - y.s);
  for (let i = 0; i + 1 < words.length; i++) if (words[i].w === "six" && words[i + 1].w === "hundred") { words[i] = { ...words[i], w: "600", e: words[i + 1].e }; words.splice(i + 1, 1); }
  // spoken years as digits ("nineteen thirty." → "1930.")
  const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70 };
  const ONES: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
  for (let i = 0; i + 1 < words.length; i++) {
    if (words[i].w.toLowerCase() !== "nineteen") continue;
    const m = words[i + 1].w.match(/^([a-z]+)(?:-([a-z]+))?([.,;:!?]*)$/i);
    if (!m || !(m[1].toLowerCase() in TENS)) continue;
    const yy = 1900 + TENS[m[1].toLowerCase()] + (m[2] ? ONES[m[2].toLowerCase()] ?? 0 : 0);
    words[i] = { ...words[i], w: `${yy}${m[3]}`, e: words[i + 1].e };
    words.splice(i + 1, 1);
  }
  // spoken numbers that split badly across caption chunks ("…hundred | and eighty feet") are shown as digits
  for (let i = 0; i + 2 < words.length; i++) {
    if (words[i].w === "hundred" && words[i + 1].w === "and" && words[i + 2].w === "eighty") {
      if (i > 0 && words[i - 1].w === "a") { words[i - 1] = { ...words[i - 1], w: "180", e: words[i + 2].e }; words.splice(i, 3); }
      else { words[i] = { ...words[i], w: "180", e: words[i + 2].e }; words.splice(i + 1, 2); }
    }
  }
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  const PUNCT = /[.,;:!?"”…]$/;
  words.forEach((w, n) => {
    if (cur.length && cur[0].sg !== w.sg) { chunks.push(cur); cur = []; } // never across a cut
    cur.push(w);
    const nx = words[n + 1];
    // break after punctuation or 3 words, but never leave one orphan word before the sentence ends ("What do you | do?")
    const orphan = cur.length >= 3 && nx && nx.sg === w.sg && !PUNCT.test(w.w) && PUNCT.test(nx.w);
    if ((cur.length >= 3 && !orphan) || PUNCT.test(w.w) || cur.length >= 4) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  const ci = chunks.findIndex((c, n) => T >= c[0].s - 0.08 && T < (chunks[n + 1]?.[0].s ?? 1e9) - 0.08 && T < c[c.length - 1].e + 0.9);
  const chunk = ci >= 0 ? chunks[ci] : null;
  const kick = 1; // headline visible from frame 0 (Shorts first-frame rule)
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ShotView key={i} s={shots[i].s} T={T} a={shots[i].a} b={b} />
      <VFilm frame={f} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.2) 100%)" }} />
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: kick }}>
        <div style={{ display: "inline-block", padding: "16px 28px 14px", background: "rgba(5,7,12,0.62)", borderRadius: 8 }}>
        <div style={{ width: 64, height: 4, background: C.red, margin: "0 auto 18px" }} />
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, letterSpacing: "0.06em", color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 3px 16px rgba(0,0,0,0.9)" }}>
          {cfg.kicker.split(" \u00b7 ").map((part, n) => <span key={n} style={{ color: n === 0 ? "#E62117" : "#FFFFFF" }}>{n ? " " : ""}{part}</span>)}
        </div>
        </div>
      </div>
      {shots[i].s.tag ? (
        <div style={{ position: "absolute", top: 346, left: 0, right: 0, textAlign: "center" }}>
          <span style={{ fontFamily: COND, fontSize: 30, letterSpacing: "0.08em", color: C.cream2, background: "rgba(5,7,12,0.6)", padding: "6px 14px", borderRadius: 6, textTransform: "uppercase" }}>{shots[i].s.tag}</span>
        </div>
      ) : null}
      {chunk ? (
        <div style={{ position: "absolute", top: 1150, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "14px 18px 18px", background: "rgba(5,7,12,0.66)", borderRadius: 12, fontFamily: COND, fontWeight: 700, fontSize: 112, lineHeight: 1.06, textTransform: "uppercase", letterSpacing: "0.01em" }}>
          {chunk.map((w, n) => {
            const on = T >= w.s - 0.05;
            const acc = cfg.accent.includes(w.w);
            const pop = on ? 1 + 0.12 * (1 - ease(clamp01((T - w.s + 0.05) / 0.16))) : 1;
            return (
              <span key={n} style={{ display: "inline-block", margin: "0 14px", color: acc ? C.red : C.cream, opacity: on ? 1 : 0.35, transform: `scale(${pop})`, textShadow: "0 4px 24px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)" }}>
                {w.w.replace(/^["“]|["”]$/g, "").replace(/[.,:;]$/, "")}
              </span>
            );
          })}
        </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const V20ShortA: React.FC = () => <Short k="a" />;
export const V20ShortB: React.FC = () => <Short k="b" />;
export const V20ShortC: React.FC = () => <Short k="c" />;
