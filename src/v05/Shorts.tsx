// V05 Goldsboro · vertical Shorts / Reels (1080×1920) in the owner's montage style (2026-11-08):
// full-screen real footage, a hard cut every ~0.8–1.4 s landing on the narration's words, no flashes or whips,
// one small kicker on top, big word-by-word captions. Audio = the finished film's mix, cut at the same points
// (tools in videos/05/shorts.sh). Times below are on the film's narration timeline (src/v05/vo.json).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { C, COND, FPS, clamp01, ease, easeIO, lerp } from "./kit";

type Shot = { t: number; id: string; img?: boolean; from?: number; ox?: number; oy?: number; z?: [number, number] };
type Cfg = { segs: [number, number][]; shots: Shot[]; kicker: string; accent: string[]; end?: number };

const WORDS = (vo as { words: { w: string; s: number; e: number }[] }).words;

export const SHORTS: Record<string, Cfg> = {
  // 1 · "Except one thing" (the film's cold open, re-cut for the phone)
  a: {
    segs: [[0.45, 18.75]],
    kicker: "Goldsboro, North Carolina · 1961",
    accent: ["hydrogen", "1961,", "fell", "parachute", "batteries", "timer", "everything", "Except", "one", "thing."],
    shots: [
      { t: 0.45, id: "w1color", img: true, oy: 0.35, z: [1.0, 1.08] },
      { t: 1.47, id: "w1color", img: true, oy: 0.8, z: [1.25, 1.35] },
      { t: 3.0, id: "jfk_podium", ox: 0.5 },
      { t: 4.47, id: "jfk_crowd", ox: 0.5 },
      { t: 6.0, id: "b52_takeoff_sac", from: 3, ox: 0.5 },
      { t: 6.74, id: "b52_overhead", ox: 0.48 },
      { t: 8.3, id: "w1color", img: true, oy: 0.1, z: [1.15, 1.3] },
      { t: 9.75, id: "b52_takeoff_sac", from: 8, ox: 0.55 },
      { t: 11.45, id: "trajn", img: true, ox: 0.62, oy: 0.4, z: [1.0, 1.1] },
      { t: 12.45, id: "engines", ox: 0.5, z: [1.0, 1.12] },
      { t: 14.0, id: "crews_run", from: 6, ox: 0.4 },
      { t: 14.85, id: "refuel", ox: 0.4 },
      { t: 15.7, id: "b52_fly", ox: 0.42 },
      { t: 16.2, id: "b52_overhead", from: 8, ox: 0.5 },
      { t: 17.08, id: "w1", img: true, oy: 0.5, z: [1.0, 1.12] },
      { t: 18.02, id: "switchgen", img: true, oy: 0.45, z: [1.25, 1.4] },
    ],
  },
  // 2 · "It's on arm" (bomb 2, the sergeant)
  b: {
    segs: [[211.74, 214.35], [221.5, 226.2], [231.72, 242.3]],
    kicker: "H-bomb no. 2 · North Carolina · 1961",
    accent: ["never", "opened.", "Arm/Safe", "arm/safe", "Not", "great.", "arm.\""],
    end: 0.5,
    shots: [
      { t: 211.74, id: "b52_overhead", from: 5, ox: 0.48 },
      { t: 212.74, id: "b52_fly", from: 22, ox: 0.42 },
      { t: 213.5, id: "farm_aerial", ox: 0.5, z: [1.12, 1.0] },
      { t: 221.5, id: "cleanup", img: true, ox: 0.35, z: [1.0, 1.1] },
      { t: 222.66, id: "pit", img: true, ox: 0.55, z: [1.0, 1.1] },
      { t: 223.62, id: "cleanup", img: true, ox: 0.75, z: [1.1, 1.0] },
      { t: 224.62, id: "switchgen", img: true, oy: 0.45, z: [1.0, 1.1] },
      { t: 225.7, id: "sd4", img: true, oy: 0.3, z: [1.0, 1.08] },
      { t: 231.72, id: "crews_run", from: 2, ox: 0.6 },
      { t: 232.62, id: "pit", img: true, ox: 0.4, z: [1.15, 1.25] },
      { t: 234.5, id: "switchgen", img: true, oy: 0.4, z: [1.05, 1.15] },
      { t: 236.42, id: "crews_run", from: 7, ox: 0.45 },
      { t: 237.4, id: "cleanup", img: true, ox: 0.25, z: [1.05, 1.15] },
      { t: 238.34, id: "pit", img: true, ox: 0.62, z: [1.2, 1.3] },
      { t: 239.18, id: "pit", img: true, ox: 0.5, z: [1.35, 1.45] },
      { t: 240.68, id: "switchgen", img: true, oy: 0.33, z: [1.35, 1.6] },
    ],
  },
  // 3 · "Part of it is still down there"
  c: {
    segs: [[130.8, 134.45], [138.82, 141.0], [397.98, 402.6], [403.0, 407.45], [422.1, 426.5]],
    kicker: "B-52 crash · North Carolina · 1961",
    accent: ["two", "hydrogen", "bombs.", "never", "found.", "eighty", "feet", "down.", "ring", "trees"],
    end: 0.6,
    shots: [
      { t: 130.8, id: "b52_overhead", from: 2, ox: 0.48 },
      { t: 131.72, id: "b52_takeoff_sac", from: 10, ox: 0.55 },
      { t: 132.68, id: "w1color", img: true, oy: 0.3, z: [1.0, 1.1] },
      { t: 133.3, id: "w1", img: true, oy: 0.55, z: [1.05, 1.15] },
      { t: 138.82, id: "farm_aerial", ox: 0.45 },
      { t: 139.78, id: "farm_tractor", ox: 0.55 },
      { t: 397.98, id: "pit", img: true, ox: 0.55, z: [1.0, 1.1] },
      { t: 399.45, id: "cleanup", img: true, ox: 0.4, z: [1.0, 1.1] },
      { t: 401.45, id: "pit", img: true, ox: 0.38, z: [1.2, 1.3] },
      { t: 403.0, id: "sd6", img: true, oy: 0.4, z: [1.0, 1.1] },
      { t: 404.8, id: "farm_combine", ox: 0.5 },
      { t: 405.9, id: "traj2", img: true, ox: 0.6, oy: 0.65, z: [1.0, 1.12] },
      { t: 422.1, id: "easement", img: true, ox: 0.5, z: [1.0, 1.08] },
      { t: 423.45, id: "farm_aerial", from: 2, ox: 0.6 },
      { t: 424.55, id: "easement", img: true, ox: 0.5, oy: 0.55, z: [1.25, 1.35] },
      { t: 425.6, id: "easement", img: true, ox: 0.5, oy: 0.6, z: [1.0, 1.06] },
    ],
  },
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
  const local = Math.max(0, Math.round((T - a + (s.from ?? 0)) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {s.img ? (
        <Img src={staticFile(`v05/img/${s.id}.jpg`)} style={{ ...style, filter: "sepia(0.2) saturate(0.75) contrast(1.12) brightness(0.92)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(`v05/clips/${s.id}.mp4`)} muted style={style} />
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
  const shots = cfg.shots.map((s) => ({ s, a: tl.toShort(s.t) }));
  let i = shots.length - 1;
  while (i > 0 && T < shots[i].a) i--;
  const b = i + 1 < shots.length ? shots[i + 1].a : tl.len + 1;
  // words inside the cut, on the short's clock; chunks of ≤ 3, broken after punctuation
  const words = WORDS.filter((w) => cfg.segs.some(([a, bb]) => w.s >= a && w.s < bb)).map((w) => ({ w: w.w, s: tl.toShort(w.s), e: tl.toShort(Math.min(w.e, cfg.segs.find(([a, bb]) => w.s >= a && w.s < bb)![1])) }));
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.,;:!?"”…]$/.test(w.w)) { chunks.push(cur); cur = []; }
  }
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

export const V05ShortA: React.FC = () => <Short k="a" />;
export const V05ShortB: React.FC = () => <Short k="b" />;
export const V05ShortC: React.FC = () => <Short k="c" />;
