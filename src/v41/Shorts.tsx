// V41 The Tybee Bomb · vertical Short (1080×1920). Same engine idea as src/v22/Shorts.tsx, rebuilt for the 2026-11-28 locks:
// every clip once and checked on a contact sheet, pure-white captions + bright-red keywords, soft vignette, no end card
// (the Short ends on its last line so it loops), the quoted 2001 assessment shown as a document card.
// Times are on the film's narration timeline (src/v41/vo.json); audio is cut from the film mix by videos/v41-shorts/short.py.
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { COND, FPS, clamp01, ease, easeIO, lerp } from "./kit";

type Shot = { t: number; id: string; from?: number; ox?: number; z?: [number, number]; tag: string };
type Cfg = { segs: [number, number][]; shots: Shot[]; kicker: string; accent: string[]; card?: { a: number; b: number }; end: number };

const WORDS = (vo as { words: { w: string; s: number; e: number }[] }).words;
const WHITE = "#FFFFFF", RED = "#FF3B30";
const TYB = "Tybee Island, 2023 · public domain";
const USACE = "Tybee Island, 2014 · U.S. Army Corps of Engineers · CC BY 2.0";
const IVY = "Operation Ivy, 1952 · U.S. government film";
const CAST = "Operation Castle, 1954 · U.S. government film";
const B47 = "USAF film, B-47 Stratojet, 1951 · NARA";
const DIVE = "U.S. Navy divers, 1946 · NARA";
const SALV = "U.S. Navy training film “Submarine Salvage”";
const THUN = "USAF film, 1947 · NARA";

export const SHORTS: Record<string, Cfg> = {
  // 1 · "There's an H-bomb under this water" (lines 1, 27b, 29, 36b) → loops back to "Somewhere under this water…"
  a: {
    segs: [[0.3, 15.55], [330.4, 342.95], [350.6, 357.2], [455.0, 460.25]],
    kicker: "LOST H-BOMB · STILL THERE",
    accent: ["hydrogen", "bomb.", "7,600", "never", "found.", "better", "buried", "silt.", "400", "explosive.", "off.", "best", "course", "action.\"", "your", "beach,", "dig", "leave"],
    card: { a: 353.1, b: 356.95 },
    end: 0.25,
    shots: [
      { t: 0.3, id: "ty_surf", from: 0, ox: 0.5, z: [1.0, 1.06], tag: TYB }, // finger enters at 4 s: only 0–2.6 s used
      { t: 2.85, id: "im_fire", from: 0.5, ox: 0.5, z: [1.0, 1.08], tag: IVY },
      { t: 4.55, id: "b47_lift", from: 0.5, ox: 0.45, z: [1.0, 1.06], tag: B47 },
      { t: 6.9, id: "b47_bank", from: 0.3, ox: 0.5, z: [1.02, 1.1], tag: B47 },
      { t: 10.7, id: "dv_down", from: 0.5, ox: 0.55, z: [1.0, 1.06], tag: DIVE },
      { t: 12.25, id: "dv_surface", from: 0.5, ox: 0.4, z: [1.0, 1.06], tag: DIVE },
      { t: 330.4, id: "ty_mud", from: 0.5, ox: 0.5, z: [1.0, 1.08], tag: USACE },
      { t: 333.0, id: "sv_mud", from: 0.5, ox: 0.5, z: [1.04, 1.12], tag: SALV },
      { t: 335.95, id: "ca_cloud", from: 0.5, ox: 0.5, z: [1.0, 1.06], tag: CAST },
      { t: 339.55, id: "ty_dozer", from: 0.5, ox: 0.55, z: [1.0, 1.06], tag: USACE },
      { t: 341.2, id: "ca_dome", from: 3.2, ox: 0.5, z: [1.0, 1.08], tag: CAST },
      { t: 350.6, id: "th_archive", from: 0.5, ox: 0.45, z: [1.0, 1.06], tag: THUN },
      { t: 353.1, id: "ty_barge", from: 1, ox: 0.5, z: [1.0, 1.06], tag: USACE },
      { t: 455.0, id: "ty_sea", from: 1, ox: 0.5, z: [1.0, 1.06], tag: TYB },
      { t: 456.7, id: "sv_diver", from: 0.5, ox: 0.4, z: [1.0, 1.08], tag: SALV },
      { t: 458.0, id: "dv_bubbles", from: 1, ox: 0.5, z: [1.0, 1.08], tag: DIVE },
    ],
  },
};

const timeline = (cfg: Cfg) => {
  let acc = 0;
  const map = cfg.segs.map(([a, b]) => { const m = { a, b, at: acc }; acc += b - a; return m; });
  const toShort = (t: number) => { const m = map.find((x) => t >= x.a - 1e-6 && t <= x.b + 1e-6) ?? map[map.length - 1]; return m.at + (t - m.a); };
  return { toShort, len: acc };
};
export const v41ShortFrames = (k: string) => Math.ceil((timeline(SHORTS[k]).len + SHORTS[k].end) * FPS);

/** spoken numbers → digits, merged into one caption word */
const numerals = (ws: { w: string; s: number; e: number }[]) => {
  const out = ws.map((w) => ({ ...w }));
  const merge = (i: number, n: number, w: string) => { out[i] = { ...out[i], w, e: out[i + n - 1].e }; out.splice(i + 1, n - 1); };
  for (let i = 0; i < out.length; i++) {
    const a = out[i].w.toLowerCase(), b = out[i + 1]?.w.toLowerCase() ?? "";
    if (a === "air" && b.startsWith("force")) merge(i, 2, "Air\u00a0" + out[i + 1].w);
    else if (a === "seventy-six" && b === "hundred") merge(i, 2, "7,600");
    else if (a === "four" && b === "hundred") merge(i, 2, "400");
    else if (a === "nineteen" && b.startsWith("fifty-eight")) merge(i, 2, "1958" + b.replace("fifty-eight", ""));
    else if (a === "two" && b === "thousand" && out[i + 2]?.w === "and" && out[i + 3]?.w.startsWith("one")) merge(i, 4, "2001" + out[i + 3].w.replace("one", ""));
    else if (a === "five" && b === "to" && out[i + 2]?.w === "fifteen") { out[i] = { ...out[i], w: "5" }; out[i + 2] = { ...out[i + 2], w: "15" }; }
  }
  return out;
};

const SoftFilm: React.FC<{ frame: number }> = ({ frame }) => {
  const flick = 0.04 + 0.03 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  const life = Math.floor(frame / 15);
  const sc = random(`v41s-${life}`) < 0.4 ? random(`v41x-${life}`) * 1080 : null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(12,9,6,${flick})` }} />
      {sc !== null ? <div style={{ position: "absolute", left: sc, top: 0, width: 2, height: 1920, background: "rgba(240,230,210,0.10)" }} /> : null}
      {/* soft vignette (half of V41's): lock 2026-11-28 */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 80% at 50% 48%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.3) 100%)" }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ s: Shot; T: number; a: number; b: number }> = ({ s, T, a, b }) => {
  const f = useCurrentFrame();
  const p = easeIO(clamp01((T - a) / Math.max(0.4, b - a)));
  const [z0, z1] = s.z ?? [1.0, 1.06];
  const pop = 1 + 0.03 * (1 - ease(clamp01((T - a) / 0.13)));
  const z = lerp(z0, z1, p) * pop;
  const pos = `${(s.ox ?? 0.5) * 100}% 50%`;
  const local = Math.max(0, Math.round((T - a + (s.from ?? 0)) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Sequence from={f - local} layout="none">
        <OffthreadVideo src={staticFile(`v41/clips/${s.id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos, filter: "contrast(1.08) brightness(1.04)" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** the 2001 Air Force assessment, quoted line highlighted (document card, ≤ 4 s over film) */
const DocCard: React.FC<{ T: number; a: number; b: number }> = ({ T, a, b }) => {
  const k = clamp01((T - a) / 0.3) * clamp01((b - T) / 0.25);
  if (k <= 0) return null;
  const hl = ease(clamp01((T - a - 1.9) / 0.5));
  return (
    <div style={{ position: "absolute", top: 520, left: 70, right: 70, opacity: k, transform: `translateY(${(1 - k) * 30}px) rotate(-1.2deg)` }}>
      <div style={{ background: "#efe6d2", padding: "34px 40px 38px", borderRadius: 4, boxShadow: "0 24px 60px rgba(0,0,0,0.7)", fontFamily: "Courier New, monospace", color: "#1d1a16" }}>
        <div style={{ fontSize: 30, letterSpacing: "0.12em", color: "#8a2a20", marginBottom: 18 }}>U.S. AIR FORCE · 2001 ASSESSMENT</div>
        <div style={{ fontSize: 58, lineHeight: 1.25 }}>
          Leaving the weapon in place is{" "}
          <span style={{ backgroundImage: "linear-gradient(rgba(255,59,48,0.42), rgba(255,59,48,0.42))", backgroundRepeat: "no-repeat", backgroundSize: `${hl * 100}% 78%`, backgroundPosition: "0 60%", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>&ldquo;the best course of action.&rdquo;</span>
        </div>
      </div>
    </div>
  );
};

const Short: React.FC<{ k: string }> = ({ k }) => {
  const cfg = SHORTS[k];
  const f = useCurrentFrame();
  const T = f / FPS;
  const tl = timeline(cfg);
  const shots = cfg.shots.map((s) => ({ s, a: tl.toShort(s.t) })).sort((x, y) => x.a - y.a);
  let i = shots.length - 1;
  while (i > 0 && T < shots[i].a) i--;
  const b = i + 1 < shots.length ? shots[i + 1].a : tl.len + 1;
  const words = numerals(WORDS.filter((w) => cfg.segs.some(([a, bb]) => w.s >= a && w.s < bb)))
    .map((w) => { const sg = cfg.segs.findIndex(([a, bb]) => w.s >= a && w.s < bb); return { w: w.w, s: tl.toShort(w.s), e: tl.toShort(Math.min(w.e, cfg.segs[sg][1])), sg }; })
    .sort((x, y) => x.s - y.s);
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  const PUNCT = /[.,;:!?"”…]$/;
  words.forEach((w, n) => {
    if (cur.length && cur[0].sg !== w.sg) { chunks.push(cur); cur = []; }
    cur.push(w);
    const nx = words[n + 1];
    const orphan = cur.length >= 3 && nx && nx.sg === w.sg && !PUNCT.test(w.w) && PUNCT.test(nx.w);
    if ((cur.length >= 3 && !orphan) || PUNCT.test(w.w) || cur.length >= 4) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  const ci = chunks.findIndex((c, n) => T >= c[0].s - 0.08 && T < (chunks[n + 1]?.[0].s ?? 1e9) - 0.08 && T < c[c.length - 1].e + 0.9);
  const chunk = ci >= 0 ? chunks[ci] : null;
  const card = cfg.card ? { a: tl.toShort(cfg.card.a), b: tl.toShort(cfg.card.b) } : null;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ShotView key={i} s={shots[i].s} T={T} a={shots[i].a} b={b} />
      <SoftFilm frame={f} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 80%, rgba(0,0,0,0.15) 100%)" }} />
      {/* headline from frame 0, inside the 9:16 safe area */}
      <div style={{ position: "absolute", top: 200, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "16px 28px 14px", background: "rgba(5,7,12,0.66)", borderRadius: 8 }}>
          <div style={{ width: 64, height: 4, background: RED, margin: "0 auto 16px" }} />
          <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, letterSpacing: "0.06em", color: WHITE, textTransform: "uppercase" }}>
            {cfg.kicker.split(" · ").map((part, n) => <span key={n} style={{ color: n === 0 ? RED : WHITE }}>{n ? " " : ""}{part}</span>)}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 348, left: 60, right: 60, textAlign: "center" }}>
        <span style={{ fontFamily: COND, fontSize: 28, letterSpacing: "0.06em", color: WHITE, background: "rgba(5,7,12,0.66)", padding: "6px 14px", borderRadius: 6, textTransform: "uppercase" }}>{shots[i].s.tag}</span>
      </div>
      {card ? <DocCard T={T} a={card.a} b={card.b} /> : null}
      {chunk ? (
        <div style={{ position: "absolute", top: 1150, left: 60, right: 60, textAlign: "center" }}>
          <div style={{ display: "inline-block", padding: "14px 18px 18px", background: "rgba(5,7,12,0.7)", borderRadius: 12, fontFamily: COND, fontWeight: 700, fontSize: 108, lineHeight: 1.06, textTransform: "uppercase", letterSpacing: "0.01em" }}>
            {chunk.map((w, n) => {
              const on = T >= w.s - 0.05;
              const acc = cfg.accent.includes(w.w);
              const pop = on ? 1 + 0.12 * (1 - ease(clamp01((T - w.s + 0.05) / 0.16))) : 1;
              return (
                <span key={n} style={{ display: "inline-block", margin: "0 12px", color: acc ? RED : WHITE, transform: `scale(${pop})`, textShadow: "0 4px 18px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,1)" }}>
                  {w.w === "U.S." ? "U.S." : w.w.replace(/^["“]|["”]$/g, "").replace(/[.,:;]$/, "").replace(/[.,:;]["”]$/, "")}
                </span>
              );
            })}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const V41ShortA: React.FC = () => <Short k="a" />;
