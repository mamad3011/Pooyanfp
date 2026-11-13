// V09 War Plan Red · vertical Shorts (1080×1920), same montage engine as src/v05/Shorts.tsx (2026-11-12).
// Times are on the film's narration timeline (src/v09/vo.json). Docs = vertical stills of the real NARA pages (public/v09/sh).
// "film" = the finished 16:9 film itself (public/v09/film.mp4, a local symlink), used for the map shots.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { C, COND, FPS, clamp01, ease, easeIO, lerp } from "./kit";

type Shot = { t: number; id: string; img?: boolean; from?: number; ox?: number; oy?: number; z?: [number, number]; fill?: string[]; tag?: string };
type Cfg = { segs: [number, number][]; shots: Shot[]; kicker: string; accent: string[]; end?: number };

const WORDS = (vo as { words: { w: string; s: number; e: number }[] }).words;

const IMG = new Set(["sh_p7", "sh_p7a", "sh_p7b", "sh_plan", "sh_gas1", "sh_gas2", "sh_gas3", "nara001", "nara002", "nara096", "nara012"]);
const CLIPLEN: Record<string, number> = { film: 505, cws_billow: 14, cws_soldier: 8, cws_squad: 10, cws_masks: 10, cws_burst: 10, cws_shells: 10, cws_field: 14, cws_line: 12, cws_throw: 6, cws_grenades: 10, cws_wall: 10, cws_burn: 8, cws_candles: 14, d_conference: 16, d_conference2: 12, d_admirals: 10, rt_troop: 10, rt_rifles: 10, rt_parliament: 10, rt_crowds: 10, rt_ottawa: 5, rt_guards: 10, dc_capitol: 10, ar_admiral: 3.5 };
const CWS = "U.S. Chemical Warfare Service film · NARA";
const MAP = "Map: illustration";
const RT = "Canada, 1939 \u00b7 Universal Newsreel";
const OTT = "Ottawa, 1939 \u00b7 Universal Newsreel";

export const SHORTS: Record<string, Cfg> = {
  // 1 · the hook + the 1934 gas amendment + 50 years to ratify → ends on the open question "who was planning to strike first?" (≈ 38 s + end card)
  a: {
    segs: [[0.45, 8.55], [218.77, 231.55], [233.45, 245.29], [16.85, 19.51]],
    kicker: "War Plan Red · 1930–1934",
    accent: ["invade", "Canada.", "poison", "gas.", "chemical", "warfare,", "toxic", "agents,", "authorized.\"", "ratify", "fifty", "years.", "strike", "first."],
    end: 0.35,
    shots: [
      { t: 0.45, id: "d_admirals", from: 1, ox: 0.5, z: [1.0, 1.08] },
      { t: 1.95, id: "sh_plan", ox: 0.45, oy: 0.55, z: [1.55, 1.7] },
      { t: 3.55, id: "film", from: 151.2, ox: 0.6, z: [1.0, 1.06], tag: MAP },
      { t: 4.85, id: "rt_troop", from: 2, ox: 0.5 },
      { t: 5.65, id: "film", from: 156.5, ox: 0.68, z: [1.05, 1.12], tag: MAP },
      { t: 6.9, id: "cws_soldier", from: 1, ox: 0.5 },
      { t: 7.55, id: "cws_billow", from: 2, ox: 0.4, tag: CWS },
      { t: 218.77, id: "sh_gas3", ox: 0.72, oy: 0.5, z: [1.9, 2.0] },
      { t: 220.75, id: "cws_masks", from: 1, ox: 0.5, tag: CWS },
      { t: 222.5, id: "sh_gas1", ox: 0.3, oy: 0.5, z: [1.6, 1.75] },
      { t: 224.1, id: "cws_wall", from: 1, ox: 0.5, tag: CWS },
      { t: 225.0, id: "sh_gas1", ox: 0.62, oy: 0.5, z: [2.0, 2.15] },
      { t: 226.5, id: "cws_grenades", from: 1, ox: 0.5, tag: CWS },
      { t: 227.55, id: "sh_gas2", ox: 0.35, oy: 0.5, z: [2.0, 2.15] },
      { t: 229.0, id: "cws_line", from: 2, ox: 0.5, tag: CWS },
      { t: 230.55, id: "sh_gas2", ox: 0.7, oy: 0.5, z: [2.1, 2.25] },
      { t: 233.45, id: "cws_burst", from: 4, ox: 0.6, tag: CWS },
      { t: 235.1, id: "cws_shells", from: 1, ox: 0.4, tag: CWS },
      { t: 236.9, id: "d_conference", from: 3, ox: 0.45 },
      { t: 238.2, id: "d_conference2", from: 2, ox: 0.5 },
      { t: 240.05, id: "sh_gas1", ox: 0.5, oy: 0.5, z: [1.5, 1.6] },
      { t: 241.35, id: "cws_billow", from: 9, ox: 0.55, tag: CWS },
      { t: 243.0, id: "dc_capitol", from: 2, ox: 0.5 },
      { t: 244.3, id: "cws_soldier", from: 4, ox: 0.45, tag: CWS },
      { t: 16.85, id: "film", from: 156.5, ox: 0.66, z: [1.1, 1.2], tag: MAP },
      { t: 17.85, id: "rt_rifles", from: 2, ox: 0.5 },
      { t: 18.7, id: "sh_plan", ox: 0.45, oy: 0.55, z: [1.7, 1.85] },
    ],
  },
  // 2 · page 7: "advantageous for CRIMSON to be allied with RED" → ends on the open question "Ottawa, 1930. You find this page. What do you do?"
  //     (lines 25, 26, 27, 29 only; Short 3 = Canada's own plan, lines 31–36)
  b: {
    segs: [[291.33, 293.45], [276.31, 279.95], [281.87, 288.0], [289.91, 290.8], [293.89, 302.1], [320.09, 325.55]],
    kicker: "War Plan Red \u00b7 page 7",
    accent: ["enemy.", "allied", "RED.\"", "overrunning", "CRIMSON,", "Dominion.\"", "What", "do?"],
    end: 0.35,
    shots: [
      { t: 291.33, id: "rt_troop", from: 3, ox: 0.5, z: [1.0, 1.1], tag: RT },
      { t: 292.3, id: "sh_p7b", ox: 0.5, oy: 0.5, z: [1.5, 1.65] },
      { t: 276.31, id: "rt_parliament", from: 1, ox: 0.5, tag: OTT },
      { t: 277.45, id: "rt_crowds", from: 2, ox: 0.5, tag: RT },
      { t: 279.0, id: "sh_p7", ox: 0.5, oy: 0.5, z: [1.15, 1.4] },
      { t: 281.87, id: "sh_p7a", ox: 0.3, oy: 0.5, z: [1.8, 1.95] },
      { t: 283.6, id: "d_conference", from: 4, ox: 0.5 },
      { t: 284.55, id: "sh_p7a", ox: 0.72, oy: 0.5, z: [2.0, 2.15] },
      { t: 286.0, id: "d_admirals", from: 4, ox: 0.5 },
      { t: 286.75, id: "sh_p7a", ox: 0.5, oy: 0.5, z: [1.6, 1.75] },
      { t: 289.91, id: "sh_p7", ox: 0.5, oy: 0.5, z: [1.25, 1.45] },
      { t: 293.89, id: "d_admirals", from: 7, ox: 0.45 },
      { t: 294.8, id: "dc_capitol", from: 4, ox: 0.5 },
      { t: 295.85, id: "sh_p7b", ox: 0.3, oy: 0.5, z: [1.8, 1.95] },
      { t: 297.45, id: "rt_rifles", from: 4, ox: 0.5, tag: RT },
      { t: 298.75, id: "sh_p7b", ox: 0.68, oy: 0.5, z: [2.0, 2.15] },
      { t: 300.3, id: "rt_guards", from: 2, ox: 0.5, tag: OTT },
      { t: 301.25, id: "sh_p7b", ox: 0.45, oy: 0.5, z: [1.9, 2.0] },
      { t: 320.09, id: "rt_parliament", from: 5, ox: 0.5, z: [1.0, 1.1], tag: OTT },
      { t: 321.55, id: "rt_ottawa", from: 0.5, ox: 0.5, tag: OTT },
      { t: 323.0, id: "sh_p7", ox: 0.5, oy: 0.5, z: [1.05, 1.25] },
      { t: 324.75, id: "rt_guards", from: 6, ox: 0.5, z: [1.0, 1.1], tag: OTT },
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
        <Img src={staticFile(s.id.startsWith("sh_") ? `v09/sh/${s.id}.jpg` : `v09/img/${s.id}.jpg`)} style={{ ...style, filter: "sepia(0.2) saturate(0.75) contrast(1.12) brightness(0.92)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(s.id === "film" ? "v09/film.mp4" : `v09/clips/${s.id}.mp4`)} muted style={s.id === "film" ? style : { ...style, filter: s.id.startsWith("cws_") ? "contrast(1.35) brightness(1.32)" : "contrast(1.18) brightness(1.12)" }} />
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
  const kick = clamp01(T / 0.3);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ShotView key={i} s={shots[i].s} T={T} a={shots[i].a} b={b} />
      <VFilm frame={f} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.2) 100%)" }} />
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: kick }}>
        <div style={{ display: "inline-block", padding: "16px 28px 14px", background: "rgba(5,7,12,0.62)", borderRadius: 8 }}>
        <div style={{ width: 64, height: 4, background: C.red, margin: "0 auto 18px" }} />
        <div style={{ fontFamily: COND, fontWeight: 500, fontSize: 46, letterSpacing: "0.14em", color: C.cream, textTransform: "uppercase", textShadow: "0 3px 16px rgba(0,0,0,0.9)" }}>{cfg.kicker}</div>
        </div>
      </div>
      {shots[i].s.tag ? (
        <div style={{ position: "absolute", top: 318, left: 0, right: 0, textAlign: "center" }}>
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

export const V09ShortA: React.FC = () => <Short k="a" />;
export const V09ShortB: React.FC = () => <Short k="b" />;
