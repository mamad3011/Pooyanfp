// Footnote America · Video 05 · Declassified, Ep. 1 · "America Accidentally Dropped Two H-Bombs on Itself" (Goldsboro, 1961)
// V05 (with narration), V05-Silent (picture only, for the chunked render + mix), V05-Look (review stills).
// Picture order (owner's rule): real film first, then real photos and the declassified documents, motion graphics only where neither exists.
// Every cue comes from the narration (W = word onset in vo.json); nothing is timed by guess.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, COND, Dust, E, FPS, FilmLook, Footnote, Ink, Kicker, Pic, Quote, Ring, S, SERIF, SERIF_I, Star, Tag, W, clamp01, ease, easeIO, inOut, lerp, missing, ramp } from "./kit";
import dims from "./img.json";

const D = dims as Record<string, number[]>;
const has = (id: string) => !!D[id];
export const V05_FPS = FPS;
const END = E(32) + 0.9; // end screen starts
export const V05_TOTAL_SEC = END + 15;
export const V05_FRAMES = Math.ceil(V05_TOTAL_SEC * FPS);

// ---------- building blocks ----------
type R = (T: number) => React.ReactNode;
type Layer = { a: number; b: number; fi?: number; fo?: number; r: R };

/** archival film clip, graded at cut time (ffmpeg); slow push-in; the film look on top */
const Clip: React.FC<{ id: string; T: number; a: number; b: number; from?: number; z0?: number; z1?: number; ox?: number; oy?: number; dim?: number; film?: boolean }> = ({
  id, T, a, b, from = 0, z0 = 1.02, z1 = 1.09, ox = 0.5, oy = 0.5, dim = 0, film = true,
}) => {
  const f = useCurrentFrame();
  const local = Math.max(0, Math.round((T - a + from) * FPS));
  const k = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const z = lerp(z0, z1, k);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Sequence from={f - local} layout="none">
        <OffthreadVideo src={staticFile(`v05/clips/${id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
      </Sequence>
      {film ? <FilmLook frame={f} strength={0.8} /> : null}
      {dim ? <AbsoluteFill style={{ background: `rgba(6,9,16,${dim})` }} /> : null}
    </AbsoluteFill>
  );
};

/** a real photograph shown as an archive print on the navy desk (portrait photos are never cropped to 16:9) */
const Print: React.FC<{ id: string; T: number; a: number; b: number; x?: number; y?: number; h?: number; z0?: number; z1?: number; ox?: number; oy?: number; tilt?: number; children?: React.ReactNode; grade?: string }> = ({
  id, T, a, b, x = 960, y = 540, h = 900, z0 = 1, z1 = 1.12, ox = 0.5, oy = 0.5, tilt = 0, children, grade = "sepia(0.2) saturate(0.75) contrast(1.08) brightness(0.92)",
}) => {
  if (!has(id)) return null;
  const [iw, ih] = D[id];
  const w = (h * iw) / ih;
  const k = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const ent = ease(clamp01((T - a) / 0.9));
  const z = lerp(z0, z1, k);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translateY(${(1 - ent) * 30}px) rotate(${tilt}deg)`, boxShadow: "0 40px 110px rgba(0,0,0,0.65)", outline: `10px solid ${C.paper}`, overflow: "hidden", background: "#111" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }}>
        <Img src={staticFile(`v05/img/${id}.jpg`)} style={{ width: "100%", height: "100%", filter: grade }} />
        {children}
      </div>
    </div>
  );
};

const Navy: React.FC<{ T: number; dust?: boolean; children?: React.ReactNode }> = ({ T, dust = true, children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 70%)` }}>
    {dust ? <Dust T={T} n={36} o={0.4} /> : null}
    {children}
  </AbsoluteFill>
);

/** big serif line that rises in */
const Big: React.FC<{ T: number; at: number; until?: number; children: React.ReactNode; size?: number; y?: number; color?: string; italic?: boolean; x?: number; w?: number; align?: "center" | "left" }> = ({
  T, at, until = 1e9, children, size = 96, y = 470, color = C.cream, italic, x = 160, w = 1600, align = "center",
}) => {
  const k = inOut(T, at, until, 0.7, 0.5);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: italic ? SERIF_I : SERIF, fontSize: size, lineHeight: 1.18, color, opacity: k, transform: `translateY(${(1 - k) * 26}px)`, textShadow: "0 4px 30px rgba(0,0,0,0.75)" }}>
      {children}
    </div>
  );
};
const Lbl: React.FC<{ T: number; at: number; until?: number; children: React.ReactNode; x?: number; y?: number; color?: string; size?: number; align?: "left" | "center" | "right"; w?: number }> = ({
  T, at, until = 1e9, children, x = 160, y = 380, color = C.cream2, size = 22, align = "center", w = 1600,
}) => {
  const k = inOut(T, at, until, 0.6, 0.5);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
      <Kicker size={size} color={color} style={{ textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
        {children}
      </Kicker>
    </div>
  );
};
const Shade: React.FC<{ o?: number; side?: "bottom" | "left" | "right" | "all" }> = ({ o = 0.7, side = "bottom" }) => {
  const g =
    side === "bottom" ? `linear-gradient(180deg, rgba(6,9,16,0) 40%, rgba(6,9,16,${o}) 100%)`
      : side === "left" ? `linear-gradient(90deg, rgba(6,9,16,${o}) 0%, rgba(6,9,16,${o * 0.6}) 45%, rgba(6,9,16,0) 75%)`
        : side === "right" ? `linear-gradient(270deg, rgba(6,9,16,${o}) 0%, rgba(6,9,16,${o * 0.6}) 45%, rgba(6,9,16,0) 75%)`
          : `rgba(6,9,16,${o})`;
  return <AbsoluteFill style={{ background: g }} />;
};

/** the five arming steps of a Mark 39 (simplified from Sandia's trajectory sequence) */
const STEPS = ["Safety pins", "Batteries", "Parachute", "Timer", "Arm/Safe switch"];
const Steps: React.FC<{ T: number; show: number[]; tick: number[]; x?: number; y?: number; scale?: number; hot?: number; lastSafe?: number; o?: number; caption?: string; capAt?: number }> = ({
  T, show, tick, x = 560, y = 250, scale = 1, hot = -1, lastSafe = -1, o = 1, caption, capAt = 0,
}) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale})`, transformOrigin: "0 0", opacity: o }}>
    {STEPS.map((s, i) => {
      const k = ramp(T, show[i], 0.5);
      const t = tick[i] !== undefined ? ramp(T, tick[i], 0.35) : 0;
      const last = i === 4;
      const safe = last && lastSafe >= 0 ? ramp(T, lastSafe, 0.4) : 0;
      const pulse = i === hot ? 0.5 + 0.5 * Math.sin(T * 6) : 0;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 34, height: 118, opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
          <div style={{ width: 74, height: 74, border: `3px solid ${last ? C.red : C.cream}`, position: "relative", boxShadow: pulse ? `0 0 ${30 * pulse}px rgba(200,55,45,0.8)` : undefined }}>
            <svg viewBox="0 0 74 74" style={{ position: "absolute", inset: 0 }}>
              <path d="M14 38 L31 55 L62 18" fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - t)} />
            </svg>
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 54, color: last ? C.cream : t > 0.5 ? C.cream2 : C.cream }}>{s}</div>
          {last && safe > 0 ? (
            <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 52, letterSpacing: "0.12em", color: C.bg, background: C.cream, padding: "2px 22px", opacity: safe, transform: `scale(${lerp(1.4, 1, safe)})` }}>SAFE</div>
          ) : null}
        </div>
      );
    })}
    {caption ? (
      <div style={{ marginTop: 24, opacity: ramp(T, capAt, 0.5) }}>
        <Kicker size={18} color={C.cream2}>{caption}</Kicker>
      </div>
    ) : null}
  </div>
);

/** typed memo (transcription; the 1969 original is not reproduced here) */
const Memo: React.FC<{ T: number; at: number; typeAt: number; o?: number }> = ({ T, at, typeAt, o = 1 }) => {
  const k = ramp(T, at, 0.9);
  const title = "GOLDSBORO REVISITED, OR: HOW I LEARNED TO MISTRUST THE H-BOMB";
  const n = Math.floor(clamp01((T - typeAt) / 3.6) * title.length);
  const stamp = ramp(T, at + 0.9, 0.25);
  return (
    <div style={{ position: "absolute", left: 470, top: 120, width: 980, height: 900, background: C.paper, opacity: k * o, transform: `translateY(${(1 - k) * 40}px) rotate(-1.2deg)`, boxShadow: "0 50px 120px rgba(0,0,0,0.7)", padding: "80px 90px", fontFamily: "Courier New, monospace", color: "#1b1712" }}>
      <div style={{ position: "absolute", right: 70, top: 46, fontFamily: COND, fontWeight: 600, fontSize: 64, letterSpacing: "0.1em", color: "rgba(176,30,24,0.85)", border: "5px solid rgba(176,30,24,0.85)", padding: "0 18px", transform: `rotate(-8deg) scale(${lerp(1.6, 1, stamp)})`, opacity: stamp }}>SECRET</div>
      <div style={{ fontSize: 26, lineHeight: 1.7 }}>
        <div>SANDIA CORPORATION</div>
        <div>ALBUQUERQUE, NEW MEXICO</div>
        <div style={{ marginTop: 34 }}>DATE:&nbsp;&nbsp;&nbsp;October 22, 1969</div>
        <div>FROM:&nbsp;&nbsp;&nbsp;P. F. Jones</div>
        <div style={{ marginTop: 34 }}>SUBJECT:</div>
        <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.4, minHeight: 150 }}>
          {title.slice(0, n)}
          <span style={{ opacity: n < title.length && Math.floor(T * 3) % 2 ? 1 : 0 }}>▌</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 90, bottom: 60 }}>
        <Kicker size={16} color="rgba(27,23,18,0.6)">Transcription · title and date as released in 2013</Kicker>
      </div>
    </div>
  );
};

/** dialogue on black, one line per speaker (ReVelle's recollection) */
const Line: React.FC<{ T: number; at: number; who: string; children: React.ReactNode; y: number; until?: number; red?: boolean }> = ({ T, at, who, children, y, until = 1e9, red }) => {
  const k = inOut(T, at, until, 0.5, 0.4);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 300, top: y, width: 1320, display: "flex", gap: 40, alignItems: "baseline", opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
      <div style={{ width: 230, textAlign: "right" }}>
        <Kicker size={20} color={C.cream2}>{who}</Kicker>
      </div>
      <div style={{ fontFamily: SERIF_I, fontSize: 60, color: red ? C.red : C.cream, lineHeight: 1.25 }}>{children}</div>
    </div>
  );
};

/** two bombs falling into the dark (illustration) */
const Falling: React.FC<{ T: number; a: number }> = ({ T, a }) => {
  const t = T - a;
  const bomb = (x: number, chute: boolean, label: string, delay: number) => {
    const tt = Math.max(0, t - delay);
    const y = chute ? 120 + Math.min(tt, 3.2) * 150 : 120 + tt * tt * 90;
    return (
      <div style={{ position: "absolute", left: x, top: Math.min(y, 900), textAlign: "center", width: 240, marginLeft: -120 }}>
        {chute ? (
          <svg width="160" height="110" viewBox="0 0 160 110" style={{ display: "block", margin: "0 auto", opacity: ramp(T, a + delay + 0.6, 0.6) }}>
            <path d="M10 60 Q80 -20 150 60" fill="none" stroke={C.cream} strokeWidth="3" />
            <path d="M10 60 L80 108 M150 60 L80 108 M45 30 L80 108 M115 30 L80 108" stroke={C.cream2} strokeWidth="1.5" />
          </svg>
        ) : <div style={{ height: 110 }} />}
        <div style={{ width: 34, height: 120, margin: "0 auto", borderRadius: "17px 17px 6px 6px", background: C.cream, boxShadow: "0 0 30px rgba(239,230,210,0.25)" }} />
        <div style={{ marginTop: 20 }}><Kicker size={18} color={C.cream2}>{label}</Kicker></div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ transform: "scale(1.45)", transformOrigin: "50% 30%" }}>
      {bomb(760, true, "Weapon No. 1", 0)}
      {bomb(1160, false, "Weapon No. 2", 0.25)}
    </AbsoluteFill>
  );
};

/** cross-section of the field: the ring of trees and the estimated depth of the lost secondary (illustration) */
const Depth: React.FC<{ T: number; a: number }> = ({ T, a }) => {
  const k = ramp(T, a + 0.3, 2.4, easeIO);
  const gy = 330;
  const dy = gy + 560 * k;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: gy, width: 1920, height: 1080 - gy, background: "linear-gradient(180deg, #2a2117 0%, #1b150f 60%, #120e0a 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: gy - 2, width: 1920, height: 3, background: C.cream2 }} />
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 780 + i * 45, top: gy - 70 - (i % 3) * 10, width: 44, height: 70 + (i % 3) * 10, borderRadius: "50% 50% 8px 8px", background: "#3a4a35", opacity: 0.9 }} />
      ))}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <line x1="960" y1={gy} x2="960" y2={dy} stroke={C.red} strokeWidth="3" strokeDasharray="12 10" />
      </svg>
      <div style={{ position: "absolute", left: 960 - 22, top: dy - 10, width: 44, height: 44, borderRadius: 22, border: `3px solid ${C.red}`, opacity: ramp(T, a + 2.6, 0.5) }} />
      <div style={{ position: "absolute", left: 1010, top: dy - 30, opacity: ramp(T, a + 2.7, 0.6) }}>
        <div style={{ fontFamily: SERIF, fontSize: 70, color: C.cream }}>≈ 180 ft</div>
        <Kicker size={18} color={C.cream2}>Estimated depth of the secondary · UNC Chapel Hill</Kicker>
      </div>
      <div style={{ position: "absolute", left: 930, top: gy + 155, width: 60, height: 3, background: C.cream2, opacity: ramp(T, a + 0.8, 0.6) }} />
      <div style={{ position: "absolute", left: 1010, top: gy + 140, opacity: ramp(T, a + 0.8, 0.6) }}>
        <Kicker size={18} color={C.cream2}>Excavation, 1961</Kicker>
      </div>
    </AbsoluteFill>
  );
};

// ---------- the film, layer by layer ----------
const w = W;
const L: Layer[] = [];
const add = (a: number, b: number, r: R, fi = 0.45, fo = 0.45) => L.push({ a, b, fi, fo, r });

// 01 · COLD OPEN, kinetic (owner's request, 2026-11-07, after a reference edit): a cut every ~1–1.4 s on the narration,
// every shot moving (punch-in or push), whip-in transitions, flash on the big beats, slammed titles. Real film and photos only.
type Shot = { kind: "clip" | "img"; id: string; a: number; ox?: number; oy?: number; z?: [number, number]; flash?: boolean; from?: number };
const t1 = E(1) + 0.15;
const KIN: Shot[] = [
  { kind: "img", id: "w1color", a: 0, oy: 0.45, z: [1.32, 1.1] },
  { kind: "img", id: "w1", a: w(1, "is") + 0.25, oy: 0.6, z: [1.15, 1.32] },
  { kind: "clip", id: "b52_takeoff_sac", a: w(1, "On") - 0.05, flash: true, z: [1.18, 1.04], from: 3 },
  { kind: "clip", id: "crews_run", a: w(1, "1961,") - 0.1, z: [1.12, 1.0] },
  { kind: "clip", id: "b52_overhead", a: w(1, "fell") - 0.1, z: [1.0, 1.16] },
  { kind: "clip", id: "cockpit", a: w(1, "Carolina.") + 0.35, z: [1.2, 1.05] },
  { kind: "img", id: "w1color", a: w(1, "parachute") - 0.2, oy: 0.18, z: [1.45, 1.2], flash: true },
  { kind: "clip", id: "engines", a: w(1, "batteries") - 0.2, z: [1.1, 1.25] },
  { kind: "img", id: "sd3", a: w(1, "timer") - 0.2, oy: 0.35, z: [1.3, 1.55] },
  { kind: "clip", id: "hs_takeoff", a: w(1, "ran") + 0.45, z: [1.15, 1.0] },
  { kind: "clip", id: "refuel", a: w(1, "did") - 0.1, z: [1.0, 1.14] },
  { kind: "clip", id: "b52_fly", a: w(1, "everything") - 0.05, z: [1.15, 1.02] },
  { kind: "clip", id: "b52_overhead", a: w(1, "built") - 0.05, z: [1.05, 1.22], from: 7 },
  { kind: "img", id: "switch2", a: w(1, "Except") - 0.08, oy: 0.5, z: [1.12, 1.0], flash: true },
];
const KinShot: React.FC<{ s: Shot; T: number; b: number }> = ({ s, T, b }) => {
  const f = useCurrentFrame();
  const p = easeIO(clamp01((T - s.a) / Math.max(0.4, b - s.a)));
  const punch = 1 - ease(clamp01((T - s.a) / 0.35));
  const [z0, z1] = s.z ?? [1.12, 1.02];
  const z = lerp(z0, z1, p) * (1 + 0.06 * punch);
  const whip = 1 - ease(clamp01((T - s.a) / 0.16));
  const shake = Math.sin(T * 37) * 2.2 + Math.sin(T * 23) * 1.6;
  const style: React.CSSProperties = { position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", objectPosition: `${(s.ox ?? 0.5) * 100}% ${(s.oy ?? 0.5) * 100}%`, transform: `translate(${whip * 140 + shake}px, ${shake * 0.6}px) scale(${z})`, filter: `blur(${whip * 14}px)` };
  const local = Math.max(0, Math.round((T - s.a + (s.from ?? 0)) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {s.kind === "clip" ? (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(`v05/clips/${s.id}.mp4`)} muted style={style} />
        </Sequence>
      ) : (
        <Img src={staticFile(`v05/img/${s.id}.jpg`)} style={{ ...style, filter: `${style.filter} sepia(0.2) saturate(0.75) contrast(1.12) brightness(0.92)` }} />
      )}
      <FilmLook frame={f} strength={0.9} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
      {s.flash ? <AbsoluteFill style={{ background: "#fff", opacity: 0.85 * (1 - clamp01((T - s.a) / 0.12)) }} /> : null}
    </AbsoluteFill>
  );
};
/** slammed title: scales down from 1.4 with a hard stop, holds, cuts out */
const Slam: React.FC<{ T: number; at: number; until: number; children: React.ReactNode; size?: number; y?: number; color?: string; x?: number; align?: "left" | "center" }> = ({ T, at, until, children, size = 140, y = 420, color = C.cream, x = 0, align = "center" }) => {
  if (T < at || T >= until) return null;
  const k = ease(clamp01((T - at) / 0.14));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: align === "center" ? 1920 : 1700, textAlign: align, fontFamily: COND, fontWeight: 600, fontSize: size, letterSpacing: "0.04em", lineHeight: 1, color, transform: `scale(${lerp(1.4, 1, k)})`, transformOrigin: align === "center" ? "50% 50%" : "0 50%", opacity: k, textShadow: "0 6px 40px rgba(0,0,0,0.85)" }}>{children}</div>
  );
};
const Tick: React.FC<{ T: number; at: number; label: string; y: number }> = ({ T, at, label, y }) => {
  if (T < at) return null;
  const k = ease(clamp01((T - at) / 0.18));
  return (
    <div style={{ position: "absolute", left: 120, top: y, display: "flex", alignItems: "center", gap: 22, opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
      <div style={{ width: 74, height: 74, border: `4px solid ${C.cream}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg viewBox="0 0 74 74" width={62} height={62}><path d="M14 38 L31 55 L62 18" fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 84, letterSpacing: "0.06em", color: C.cream, textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>{label}</div>
    </div>
  );
};
add(0, t1, (T) => {
  let i = KIN.length - 1;
  while (i > 0 && T < KIN[i].a) i--;
  const b = i + 1 < KIN.length ? KIN[i + 1].a : t1;
  const ticking = T >= w(1, "parachute") - 0.2 && T < w(1, "did") - 0.1;
  return (
    <>
      <KinShot s={KIN[i]} T={T} b={b} />
      {ticking ? <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,9,16,0.75) 0%, rgba(6,9,16,0.35) 40%, rgba(6,9,16,0) 65%)" }} /> : null}
      <Slam T={T} at={w(1, "hydrogen") - 0.05} until={w(1, "On") - 0.05} size={120} y={800}>A HYDROGEN BOMB</Slam>
      <Slam T={T} at={w(1, "January") - 0.05} until={w(1, "fell") - 0.1} size={170} y={430}>JAN. 24, 1961</Slam>
      <Slam T={T} at={w(1, "North") - 0.05} until={w(1, "Carolina.") + 0.35} size={130} y={450}>NORTH CAROLINA</Slam>
      {ticking ? (
        <>
          <Tick T={T} at={w(1, "opened.") - 0.05} label="PARACHUTE" y={290} />
          <Tick T={T} at={w(1, "fired.") - 0.05} label="BATTERIES" y={420} />
          <Tick T={T} at={w(1, "down.") - 0.05} label="TIMER" y={550} />
        </>
      ) : null}
      <Slam T={T} at={w(1, "almost") - 0.05} until={w(1, "Except") - 0.08} size={110} y={460}>ALMOST <span style={{ color: C.cream2 }}>EVERYTHING</span></Slam>
      <Slam T={T} at={w(1, "Except") - 0.05} until={t1} size={130} y={820} color={C.red}>EXCEPT ONE THING.</Slam>
      <Tag T={T} at={w(1, "Except") + 0.2} until={t1} left>The arm/safe switch, recovered 1961 · USAF / Sandia</Tag>
    </>
  );
}, 0, 0.05);
// beat: black, red star
add(t1, S(2) - 0.1, (T) => (
  <AbsoluteFill style={{ background: "#05070c", alignItems: "center", justifyContent: "center", display: "flex" }}>
    <Star size={120} style={{ opacity: ramp(T, t1 + 0.1, 0.25) }} />
  </AbsoluteFill>
), 0, 0.05);

// 02 · STAKES
add(S(2) - 0.1, S(3) - 0.3, (T) => (
  <>
    <Clip id="b52_overhead" T={T} a={S(2) - 0.1} b={S(3)} dim={0.45} />
    <Big T={T} at={S(2)} until={w(2, "times") - 0.1} size={150} y={380}>3.8 megatons</Big>
    <Big T={T} at={w(2, "times")} until={w(2, "It", 1) - 0.1} size={130} y={390}>≈ 250 × Hiroshima</Big>
    <Big T={T} at={w(2, "It", 1)} until={w(2, "And")} size={74} y={400} italic>American farmland. An American plane.</Big>
    <Big T={T} at={w(2, "only")} size={110} y={400}>Bomb <span style={{ color: C.red }}>1</span> of 2</Big>
    <Footnote T={T} at={S(2) + 0.6} until={S(3) - 0.4} n="¹">Mark 39 yield 3.8 megatons, “250 times” Hiroshima · National Archives, <i>Prologue</i> (2021)</Footnote>
    <Tag T={T} at={S(2) + 0.6} until={S(3) - 0.4} top={74}>B-52 · Strategic Air Command film</Tag>
  </>
));

// 03 · PROMISE: official story vs the files
const p3 = S(3) - 0.3;
add(p3, E(3) + 0.1, (T) => {
  const split = ramp(T, w(3, "Then"), 0.8);
  const both = ramp(T, w(3, "Both"), 0.6);
  const files = ramp(T, w(3, "So"), 0.6);
  return (
    <Navy T={T}>
      <div style={{ position: "absolute", left: 0, top: 0, width: lerp(1920, 960, split), height: 1080, borderRight: split > 0 ? `1px solid ${C.rule}` : undefined, opacity: 1 - files }}>
        <Lbl T={T} at={p3 + 0.2} x={80} y={330} w={lerp(1760, 800, split)} color={C.cream2}>The official story</Lbl>
        <div style={{ position: "absolute", left: 80, top: 400, width: lerp(1760, 800, split), textAlign: "center", fontFamily: SERIF_I, fontSize: lerp(92, 64, split), color: C.cream, opacity: ramp(T, w(3, "there"), 0.5) * (1 - both * 0.5) }}>
          “There was never any danger.”
        </div>
      </div>
      {split > 0 ? (
        <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, opacity: split * (1 - files) }}>
          <Lbl T={T} at={w(3, "Then")} x={80} y={330} w={800} color={C.red}>A secret memo · released 2013</Lbl>
          <div style={{ position: "absolute", left: 80, top: 400, width: 800, textAlign: "center", fontFamily: SERIF_I, fontSize: 60, color: C.cream, opacity: ramp(T, w(3, "said"), 0.5) * (1 - both * 0.5) }}>
            One switch “stood between the United States and a major catastrophe.”
          </div>
        </div>
      ) : null}
      <Big T={T} at={w(3, "Both")} until={w(3, "So")} size={64} y={760} color={C.red} italic>Both can’t be entirely true.</Big>
      {files > 0 ? (
        <>
          <Lbl T={T} at={w(3, "So")} y={170} color={C.cream2}>We read the files</Lbl>
          <Print id="sd1" T={T} a={w(3, "crash")} b={E(3)} x={480} y={560} h={560} z1={1.04} tilt={-2} />
          <Lbl T={T} at={w(3, "crash")} x={230} y={880} w={500} color={C.cream}>1961 · The crash reports</Lbl>
          <div style={{ position: "absolute", left: 790, top: 280, width: 360, height: 560, background: C.paper, opacity: ramp(T, w(3, "memo", 1), 0.6), transform: `rotate(1.5deg) translateY(${(1 - ramp(T, w(3, "memo", 1), 0.8)) * 30}px)`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", padding: 36, fontFamily: "Courier New, monospace", fontSize: 19, color: "#1b1712", lineHeight: 1.6 }}>
            <div style={{ color: "rgba(176,30,24,0.85)", fontFamily: COND, fontSize: 40, border: "4px solid rgba(176,30,24,0.85)", display: "inline-block", padding: "0 10px", transform: "rotate(-7deg)" }}>SECRET</div>
            <div style={{ marginTop: 30 }}>SANDIA CORPORATION</div>
            <div>Oct. 22, 1969</div>
            <div style={{ marginTop: 20, fontWeight: 700 }}>GOLDSBORO REVISITED</div>
          </div>
          <Lbl T={T} at={w(3, "memo", 1)} x={720} y={880} w={500} color={C.cream}>1969 · The memo</Lbl>
          <Print id={has("easement") ? "easement" : "pit"} T={T} a={w(3, "And")} b={E(3) + 1} x={1450} y={560} h={430} z1={1.06} tilt={1.5} />
          <Lbl T={T} at={w(3, "And")} x={1200} y={880} w={500} color={C.cream}>Today · The field</Lbl>
        </>
      ) : null}
    </Navy>
  );
});
// title: the declassified film card + series title
const tt0 = E(3) + 0.1;
add(tt0, S(4) - 0.2, (T) => (
  <>
    {T < tt0 + 0.55 ? <Clip id="declass2" T={T} a={tt0} b={tt0 + 0.55} from={2} film /> : (
      <Navy T={T} dust={false}>
        <Big T={T} at={tt0 + 0.55} size={130} y={380}>Declassified</Big>
        <Lbl T={T} at={tt0 + 0.8} y={560} color={C.red}>Episode 1 · Goldsboro, 1961</Lbl>
      </Navy>
    )}
  </>
), 0, 0.2);

// 04 · CONTEXT
const a4 = S(4) - 0.2;
add(a4, w(4, "Off") - 0.1, (T) => (
  <>
    <Clip id="jfk_oath" T={T} a={a4} b={w(4, "Off")} from={8} z0={1.05} z1={1.12} />
    <Shade o={0.6} />
    <Lbl T={T} at={a4 + 0.3} x={96} y={74} w={900} align="left" color={C.cream}>01 · The mission</Lbl>
    <Big T={T} at={w(4, "three") - 0.1} until={w(4, "Off")} size={84} y={800}>Day 3</Big>
    <Tag T={T} at={a4 + 0.6} until={w(4, "Off") - 0.2}>Kennedy sworn in · Jan. 20, 1961 · Universal Newsreel</Tag>
  </>
), 0.3);
add(w(4, "Off") - 0.1, w(4, "loaded"), (T) => (
  <>
    <Clip id="b52_takeoff_sac" T={T} a={w(4, "Off") - 0.1} b={w(4, "loaded")} from={0} />
    <Tag T={T} at={w(4, "Off")} until={w(4, "loaded") - 0.2}>Strategic Air Command · B-52 alert launch · USAF film</Tag>
  </>
), 0.25);
add(w(4, "loaded"), w(4, "If") - 0.05, (T) => (
  <>
    <Clip id="alert_map" T={T} a={w(4, "loaded")} b={w(4, "If")} from={14} z0={1.0} z1={1.05} />
    <Tag T={T} at={w(4, "loaded") + 0.2} until={w(4, "If") - 0.2}>Airborne alert routes · USAF Film Report 33, 1959</Tag>
  </>
), 0.25);
add(w(4, "If") - 0.05, S(5) - 0.2, (T) => (
  <>
    <Clip id="crews_run" T={T} a={w(4, "If") - 0.05} b={S(5)} from={1} />
    <Tag T={T} at={w(4, "If") + 0.2} until={S(5) - 0.4}>Alert crews scramble · Strategic Air Command film</Tag>
  </>
), 0.15);

// 05 · KEEP 19: dossier over the real takeoff
const a5 = S(5) - 0.2;
add(a5, S(6) - 0.15, (T) => {
  const rows: [string, string, number][] = [
    ["Base", "Seymour Johnson AFB · Goldsboro, N.C.", w(5, "Seymour")],
    ["Call sign", "Keep 19", w(5, "Call")],
    ["Crew", "8", w(5, "Eight")],
    ["Payload", "2 × Mark 39 Mod 2", w(5, "Two")],
  ];
  return (
    <>
      <Clip id="hs_takeoff" T={T} a={a5} b={S(6)} from={6} dim={0.25} />
      <Shade side="left" o={0.85} />
      <div style={{ position: "absolute", left: 110, top: 300 }}>
        <Kicker size={20} color={C.red}>B-52G · 4241st Strategic Wing</Kicker>
        {rows.map(([k, v, at], i) => {
          const kk = ramp(T, at - 0.1, 0.45);
          return (
            <div key={i} style={{ marginTop: 34, opacity: kk, transform: `translateX(${(1 - kk) * -24}px)` }}>
              <Kicker size={17} color={C.cream2}>{k}</Kicker>
              <div style={{ fontFamily: SERIF, fontSize: i === 1 ? 76 : 50, color: C.cream, marginTop: 6 }}>{v}</div>
            </div>
          );
        })}
      </div>
      <Footnote T={T} at={w(5, "Call")} until={S(6) - 0.4} n="²">National Archives, <i>Prologue</i> (2021) · Sandia Corp., SCDR 101-61 (1961)</Footnote>
      <Tag T={T} at={a5 + 0.4} until={S(6) - 0.4} top={74}>B-52 takeoff · USAF Film Report 33, 1959</Tag>
    </>
  );
}, 0.3);

// 06 · routine … until the tanker called
add(S(6) - 0.15, w(6, "Until") - 0.05, (T) => <Clip id="b52_fly" T={T} a={S(6) - 0.15} b={w(6, "Until")} from={27} />, 0.3);
add(w(6, "Until") - 0.05, S(7) + 3.2, (T) => (
  <>
    <Clip id="refuel" T={T} a={w(6, "Until") - 0.05} b={S(7) + 3.2} from={2.4} />
    <Tag T={T} at={w(6, "Until") + 0.3} until={S(7) + 3} top={74}>KC-135 tanker refuels a B-52 · USAF film, 1959</Tag>
  </>
), 0.1);
// 07 · the warning
add(S(7) + 3.2, w(7, "In") - 0.05, (T) => (
  <>
    <Clip id="pilot_radio" T={T} a={S(7) + 3.2} b={w(7, "In")} from={0.5} z0={1.05} z1={1.12} />
    <Shade o={0.75} />
    <Big T={T} at={w(7, "your") - 0.1} size={64} y={820} italic>“Your right wing is leaking fuel.”</Big>
  </>
), 0.15);
add(w(7, "In") - 0.05, S(8) - 0.1, (T) => {
  const a = w(7, "lost") - 0.2;
  const v = Math.round(37000 * easeIO(clamp01((T - a) / 2.2)) / 100) * 100;
  return (
    <>
      <Clip id="refuel" T={T} a={w(7, "In") - 0.05} b={S(8)} from={11.5} dim={0.35} />
      <div style={{ position: "absolute", right: 140, top: 360, textAlign: "right", opacity: ramp(T, w(7, "In"), 0.5) }}>
        <Kicker size={22} color={C.cream2}>Fuel lost · under 3 minutes</Kicker>
        <div style={{ fontFamily: SERIF, fontSize: 150, color: C.red, marginTop: 10 }}>−{v.toLocaleString("en-US")}</div>
        <Kicker size={22} color={C.cream}>pounds</Kicker>
      </div>
      <Footnote T={T} at={w(7, "In")} until={S(8) - 0.3} n="³">National Archives, <i>Prologue</i> (2021) · Sandia SCDR 101-61</Footnote>
    </>
  );
}, 0.1);

// 08 · ordered home · broke apart (training-film footage, labelled)
add(S(8) - 0.1, w(8, "The") - 0.05, (T) => <Clip id="landing" T={T} a={S(8) - 0.1} b={w(8, "The")} from={3} />, 0.3);
add(w(8, "The") - 0.05, S(9) - 0.1, (T) => (
  <>
    <Clip id="smoke" T={T} a={w(8, "The") - 0.05} b={S(9)} from={0.3} z0={1.0} z1={1.1} />
    <Tag T={T} at={w(8, "The") + 0.2} until={S(9) - 0.3} top={74}>USAF training film “Broken Arrow Procedures,” 1962 · re-enactment</Tag>
  </>
), 0.05);

// 09 · the crew
add(S(9) - 0.1, w(9, "Three") - 0.15, (T) => (
  <>
    <Clip id="cockpit" T={T} a={S(9) - 0.1} b={w(9, "Three")} from={0} />
    <Shade o={0.8} />
    <Big T={T} at={w(9, "Five")} until={w(9, "The")} size={70} y={830}>5 ejected</Big>
    <Big T={T} at={w(9, "Lieutenant")} until={w(9, "Three") - 0.2} size={56} y={800}>Lt. Adam Mattocks · no ejection seat</Big>
    <Lbl T={T} at={w(9, "climbed")} until={w(9, "Three") - 0.2} y={900} color={C.cream}>Out through the top hatch</Lbl>
    <Tag T={T} at={S(9) + 0.3} until={w(9, "Three") - 0.3} top={74}>B-52 crew, 1959 · USAF film (not the Keep 19 crew)</Tag>
  </>
), 0.2);
add(w(9, "Three") - 0.15, S(10) - 0.2, (T) => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <Lbl T={T} at={w(9, "Three")} y={360} color={C.cream2}>Killed · January 24, 1961</Lbl>
    <Big T={T} at={w(9, "Three") + 0.2} size={66} y={440}>Maj. Shelton · Maj. Richards · Sgt. Barnish</Big>
    <Footnote T={T} at={w(9, "Three") + 0.4} until={S(10) - 0.4} n="⁴">National Archives, <i>Prologue</i> (2021); Mattocks: Wikipedia citing Yancy (1961), WSET interview</Footnote>
  </AbsoluteFill>
), 0.35);

// 10 · open loop
const a10 = S(10) - 0.2;
add(a10, w(10, "By") - 0.1, (T) => (
  <Navy T={T}>
    <Falling T={T} a={a10} />
    <Lbl T={T} at={a10 + 0.3} x={96} y={74} w={900} align="left" color={C.cream}>02 · Two bombs</Lbl>
    <Tag T={T} at={a10 + 0.5} until={w(10, "By") - 0.3}>Illustration</Tag>
  </Navy>
), 0.3);
add(w(10, "By") - 0.1, w(10, "other") - 0.1, (T) => (
  <Navy T={T}>
    <Print id="w1color" T={T} a={w(10, "By") - 0.1} b={w(10, "other") + 1} h={900} z0={1.0} z1={1.15} oy={0.3} />
    <Tag T={T} at={w(10, "By")} until={w(10, "other") - 0.3}>Weapon No. 1 · hanging from its parachute in the trees · USAF</Tag>
  </Navy>
), 0.3);
add(w(10, "other") - 0.1, S(11) - 0.3, (T) => (
  <Navy T={T}>
    <Print id="pit" T={T} a={w(10, "other") - 0.1} b={S(11)} h={760} z0={1.0} z1={1.14} />
    <Big T={T} at={w(10, "still")} size={60} y={930} color={C.red} italic>Still down there.</Big>
    <Tag T={T} at={w(10, "other")} until={w(10, "still") - 0.2} top={74}>Weapon No. 2 · the excavation, 1961 · USAF</Tag>
  </Navy>
), 0.3);

// 11 · how a Mark 39 arms itself
const a11 = S(11) - 0.3;
add(a11, S(12) - 0.2, (T) => (
  <Navy T={T}>
    <Lbl T={T} at={a11 + 0.2} x={96} y={74} w={900} align="left" color={C.cream}>03 · The arming sequence</Lbl>
    <Print id="trajn" T={T} a={a11} b={S(12)} x={520} y={560} h={720} z0={1.0} z1={1.06} grade="sepia(0.25) saturate(0.6) contrast(1.05) brightness(0.95)" />
    <Steps T={T} x={1000} y={250} scale={0.86} show={[w(11, "Safety"), w(11, "Batteries"), w(11, "parachute"), w(11, "timer"), w(11, "switch")]} tick={[]} caption="Simplified · Sandia Corp., Mk 39 Mod 2 normal trajectory sequence, 1961" capAt={a11 + 1} />
    <Big T={T} at={w(11, "On")} size={46} y={890} color={C.cream2} italic>On a real mission: started by the crew.</Big>
  </Navy>
), 0.3);

// 12 · the crash did it: Sandia's report, Weapon No. 1
const a12 = S(12) - 0.2;
add(a12, w(12, "Here's") - 0.1, (T) => (
  <>
    <Clip id="ba_fire" T={T} a={a12} b={w(12, "Here's")} from={6} />
    <Big T={T} at={w(12, "crash")} size={90} y={420}>The crash did.</Big>
    <Tag T={T} at={a12 + 0.3} until={w(12, "Here's") - 0.2} top={74}>“Broken Arrow Procedures,” USAF, 1962 · re-enactment</Tag>
  </>
), 0.2);
const a12b = w(12, "Here's") - 0.1;
add(a12b, w(12, "timer") - 0.1, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd4" T={T} grade="doc" k={0} from={[0.5, 0.5, 1.0]} contain segs={[[a12b, [0.5, 0.5, 0.98], [0.5, 0.52, 1.05]], [w(12, "As") - 0.2, [0.42, 0.76, 2.3], [0.43, 0.78, 2.45]]]} end={w(12, "timer")} fly={a12b}>
      <Ink x0={0.205} y0={0.792} x1={0.482} y1={0.803} p={ramp(T, w(12, "safety"), 0.8)} />
      <Ink x0={0.205} y0={0.837} x1={0.577} y1={0.848} p={ramp(T, w(12, "batteries"), 0.8)} />
      <Ink x0={0.213} y0={0.712} x1={0.542} y1={0.723} p={ramp(T, w(12, "parachute"), 0.8)} />
    </Pic>
    <Footnote T={T} at={w(12, "footnote")} until={w(12, "timer") - 0.3} n="⁵">H. D. Bickelman, Sandia Corp., “Accident Report of B52G Aircraft Crash near Seymour Johnson AFB,” SCDR 101-61, Feb. 1961 · declassified 2014</Footnote>
  </Navy>
), 0.3);
const a12c = w(12, "timer") - 0.1;
add(a12c, S(13) - 0.15, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd6" T={T} grade="doc" k={0} from={[0.5, 0.5, 1.0]} contain segs={[[a12c, [0.45, 0.2, 2.4], [0.46, 0.21, 2.5]], [w(12, "From") - 0.2, [0.55, 0.3, 2.3], [0.57, 0.305, 2.45]]]} end={S(13)}>
      <Ink x0={0.221} y0={0.196} x1={0.679} y1={0.206} p={ramp(T, w(12, "timer"), 0.8)} />
      <Ink x0={0.48} y0={0.297} x1={0.87} y1={0.309} p={ramp(T, w(12, "went"), 1.4)} />
    </Pic>
  </Navy>
), 0.2);

// 13 · every step done … SAFE (then silence)
const a13 = S(13) - 0.15;
add(a13, w(13, "The") - 0.1, (T) => (
  <Navy T={T}>
    <Steps T={T} x={600} y={230} show={[a13, a13, a13, a13, a13]} tick={[a13, a13 + 0.12, a13 + 0.24, a13 + 0.36]} hot={4} />
  </Navy>
), 0.2);
add(w(13, "The") - 0.1, w(13, "SAFE") + 0.2, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd6" T={T} grade="doc" k={0} from={[0.42, 0.265, 2.5]} to={[0.43, 0.266, 2.7]} contain>
      <Ink x0={0.2} y0={0.259} x1={0.62} y1={0.271} p={ramp(T, w(13, "Arm/Safe"), 1.2)} />
    </Pic>
  </Navy>
), 0.15);
add(w(13, "SAFE") + 0.2, S(14) - 0.15, (T) => (
  <Navy T={T}>
    <Print id="switchgen" T={T} a={w(13, "SAFE") + 0.2} b={S(14)} x={760} h={820} z0={1.0} z1={1.1} />
    <Big T={T} at={w(13, "SAFE", 1) - 0.1} size={120} y={420} x={1180} w={600} align="left">SAFE.</Big>
    <Tag T={T} at={w(13, "SAFE") + 0.5} until={S(14) - 0.3}>MC-772 Arm/Safe switch · Sandia National Laboratories</Tag>
  </Navy>
), 0.15);

// 14 · the question (debate prompt)
add(S(14) - 0.15, S(15) - 0.2, (T) => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <Lbl T={T} at={S(14)} y={330} color={C.cream2}>4 steps done · 1 left</Lbl>
    <Big T={T} at={w(14, "would")} size={92} y={420} italic>Would you call that “no danger”?</Big>
    <Lbl T={T} at={w(14, "Tell")} y={640} color={C.red}>Tell me in the comments</Lbl>
  </AbsoluteFill>
), 0);

// 15 · the second bomb
const a15 = S(15) - 0.2;
add(a15, w(15, "It") - 0.1, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd6" T={T} grade="doc" k={0} from={[0.48, 0.46, 2.2]} to={[0.49, 0.465, 2.35]} contain fly={a15}>
      <Ink x0={0.158} y0={0.436} x1={0.378} y1={0.447} p={ramp(T, a15 + 0.6, 0.8)} />
      <Ink x0={0.158} y0={0.471} x1={0.7} y1={0.481} p={ramp(T, w(15, "parachute"), 1.0)} />
    </Pic>
  </Navy>
), 0.3);
add(w(15, "It") - 0.1, S(16) + 4.8, (T) => (
  <Navy T={T}>
    <Print id="pit" T={T} a={w(15, "It") - 0.1} b={S(16) + 5} h={780} z0={1.06} z1={1.22} ox={0.45} />
    <Big T={T} at={w(15, "seven")} until={w(15, "vanished") + 0.6} size={84} y={50}>700+ mph</Big>
    <Footnote T={T} at={w(15, "It")} until={S(16) + 4.5} n="¹">“slammed into a muddy field at over 700 miles per hour” · National Archives, <i>Prologue</i> (2021)</Footnote>
  </Navy>
), 0.3);
add(S(16) + 4.8, w(16, "His") - 0.1, (T) => (
  <Navy T={T}>
    <Print id="cleanup" T={T} a={S(16) + 4.8} b={w(16, "His")} h={560} z0={1.0} z1={1.1} />
    <Big T={T} at={w(16, "Lieutenant")} size={58} y={880}>Lt. Jack ReVelle · bomb disposal</Big>
    <Tag T={T} at={S(16) + 5} until={w(16, "His") - 0.3} top={74}>Recovery at the crash site · Jan. 1961 · USAF</Tag>
  </Navy>
), 0.3);
// 16 · the dialogue on black
add(w(16, "His") - 0.1, E(16) + 0.45, (T) => (
  <AbsoluteFill style={{ background: "#05070c" }}>
    <Line T={T} at={w(16, "Lieutenant", 1) - 0.1} who="Sergeant" y={330}>“Lieutenant, we found the arm/safe switch.”</Line>
    <Line T={T} at={w(16, "Great") - 0.05} who="ReVelle" y={470}>“Great.”</Line>
    <Line T={T} at={w(16, "Not") - 0.05} who="Sergeant" y={610}>“Not great. <span style={{ color: C.red }}>It’s on arm.</span>”</Line>
    <Footnote T={T} at={w(16, "Lieutenant", 1)} until={E(16) + 0.3} n="⁶">Jack ReVelle’s recollection · Eric Schlosser, <i>Command and Control</i> (2013)</Footnote>
  </AbsoluteFill>
), 0.2, 0);
// the switch itself: ARM
add(E(16) + 0.45, S(17) + 2.6, (T) => (
  <Navy T={T}>
    <Print id="switch2" T={T} a={E(16) + 0.45} b={S(17) + 3} h={960} z0={1.0} z1={1.1} oy={0.4} />
    <Tag T={T} at={E(16) + 0.7} until={S(17) + 2.4}>Weapon No. 2 · its Arm/Safe switch as recovered · AEC photo, 1961</Tag>
  </Navy>
), 0, 0.2);
// 17 · what the files say about it
add(S(17) + 2.6, S(18) - 0.2, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd6" T={T} grade="doc" k={0} from={[0.5, 0.71, 2.2]} contain segs={[[S(17) + 2.6, [0.5, 0.71, 2.2], [0.51, 0.715, 2.32]], [w(17, "and") - 0.2, [0.5, 0.68, 2.3], [0.51, 0.685, 2.4]]]} end={S(18)}>
      <Ink x0={0.198} y0={0.711} x1={0.576} y1={0.721} p={ramp(T, S(17) + 2.7, 0.8)} />
      <Ink x0={0.158} y0={0.722} x1={0.89} y1={0.747} p={ramp(T, w(17, "smashed"), 1.0)} line={false} />
      <Ink x0={0.198} y0={0.675} x1={0.871} y1={0.687} p={ramp(T, w(17, "timer"), 0.9)} />
    </Pic>
    <Big T={T} at={w(17, "That")} size={66} y={900} color={C.cream}>It could not have exploded.</Big>
  </Navy>
), 0.2);

// 18 · the twist
add(S(18) - 0.2, S(19) - 0.3, (T) => {
  const close = ramp(T, w(18, "came"), 0.6);
  return (
    <Navy T={T}>
      <div style={{ opacity: 1 }}>
        <Print id="w1color" T={T} a={S(18) - 0.2} b={S(19)} x={560} y={500} h={700} z1={1.04} />
        <Print id="switch2" T={T} a={S(18) - 0.2} b={S(19)} x={1360} y={500} h={700} z0={1.0} z1={1.04} oy={0.4} grade={`sepia(0.2) saturate(0.7) contrast(1.05) brightness(${lerp(0.92, 0.45, close)})`} />
      </div>
      <Lbl T={T} at={S(18)} x={260} y={890} w={600} color={C.cream}>Weapon No. 1 · switch: safe</Lbl>
      <Lbl T={T} at={S(18) + 0.3} x={1060} y={890} w={600} color={C.cream2}>Weapon No. 2 · switch: “arm”</Lbl>
      <div style={{ position: "absolute", left: 560 - 300, top: 500 - 380, width: 600, height: 760, opacity: close }}>
        <Ring x={0.5} y={0.5} rx={0.52} ry={0.5} p={ramp(T, w(18, "came"), 0.9)} stroke={6} />
      </div>
      <Big T={T} at={w(18, "set") - 0.05} size={70} y={40} color={C.red} x={160}>Closest: the one set to SAFE.</Big>
      <Footnote T={T} at={S(18) + 0.3} until={S(19) - 0.5} n="⁵">Sandia SCDR 101-61 · “it was ‘Weapon No. 1’ that was the truly close call”: National Security Archive, EBB 475 (2014)</Footnote>
    </Navy>
  );
}, 0.35);

// 19 · the official story: real film, then the report's own words
const a19 = S(19) - 0.3;
add(a19, w(19, "the") - 0.1, (T) => <Clip id="ba_official" T={T} a={a19} b={w(19, "the")} from={0.2} z0={1.0} z1={1.04} />, 0.3);
add(w(19, "the") - 0.1, w(19, "and") - 0.1, (T) => (
  <>
    <Clip id="ba_phones" T={T} a={w(19, "the") - 0.1} b={w(19, "and")} from={8} />
    <Tag T={T} at={w(19, "the")} until={w(19, "and") - 0.2} top={74}>“Broken Arrow Procedures,” USAF, 1962</Tag>
  </>
), 0.15);
add(w(19, "and") - 0.1, S(20) - 0.2, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd1" T={T} grade="doc" k={0} from={[0.52, 0.715, 2.2]} to={[0.53, 0.72, 2.35]} contain>
      <Ink x0={0.209} y0={0.711} x1={0.48} y1={0.72} p={ramp(T, w(19, "and"), 0.9)} />
      <Ink x0={0.493} y0={0.711} x1={0.889} y1={0.72} p={ramp(T, w(19, "For"), 0.8)} line={false} />
      <Ink x0={0.17} y0={0.727} x1={0.41} y1={0.736} p={ramp(T, w(19, "For") + 0.6, 0.8)} line={false} />
    </Pic>
    <Footnote T={T} at={w(19, "and")} until={S(20) - 0.4} n="⁵">Sandia SCDR 101-61, abstract, Feb. 1961</Footnote>
  </Navy>
), 0.2);

// 20–23 · the 1969 memo
const a20 = S(20) - 0.2;
add(a20, w(20, "In") - 0.1, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd3" T={T} grade="doc" k={0} from={[0.5, 0.3, 1.0]} to={[0.5, 0.36, 1.15]} contain />
    <Shade side="all" o={0.55} />
    <Lbl T={T} at={a20 + 0.3} x={96} y={74} w={900} align="left" color={C.cream}>04 · The memo</Lbl>
    <Big T={T} at={w(20, "one")} size={70} y={470}>One engineer kept coming back.</Big>
  </Navy>
), 0.3);
add(w(20, "In") - 0.1, w(20, "wrote") - 0.1, (T) => (
  <Navy T={T}>
    <Big T={T} at={w(20, "In")} size={200} y={300} color={C.red}>1969</Big>
    <Big T={T} at={w(20, "Parker")} size={74} y={580}>Parker F. Jones</Big>
    <Lbl T={T} at={w(20, "head")} y={690} color={C.cream2}>Head of nuclear weapons safety · Sandia</Lbl>
  </Navy>
), 0.25);
add(w(20, "wrote") - 0.1, S(21) - 0.2, (T) => (
  <Navy T={T}>
    <Memo T={T} at={w(20, "wrote") - 0.1} typeAt={w(20, "Goldsboro")} />
    <Footnote T={T} at={w(20, "called")} until={S(21) - 0.3} n="⁷">P. F. Jones, Sandia, Oct. 22, 1969 · released 2013 to Eric Schlosser (FOIA) · NPR, NBC News (2013)</Footnote>
  </Navy>
), 0.3);
add(S(21) - 0.2, S(22) - 0.2, (T) => (
  <Navy T={T}>
    <Memo T={T} at={S(21) - 1} typeAt={S(21) - 1e3} o={0.25} />
    <Quote T={T} at={S(21) - 0.2} until={1e9} x={260} y={300} w={1400} size={58} pre="one simple, dynamo-technology, low voltage switch " key_="stood between the United States and a major catastrophe." src="P. F. Jones, “Goldsboro Revisited,” 1969" inkAt={w(21, "stood")} />
  </Navy>
), 0.3);
add(S(22) - 0.2, S(23) - 0.2, (T) => (
  <Navy T={T}>
    <Big T={T} at={S(22)} until={w(22, "The") - 0.2} size={66} y={440} italic>A single electrical short could have thrown that switch.</Big>
    <Quote T={T} at={w(22, "The") - 0.1} until={1e9} x={260} y={300} w={1400} size={58} pre="The Mk 39 Mod 2 bomb " key_="did not possess adequate safety" post=" for the airborne alert role in the B-52." src="P. F. Jones, “Goldsboro Revisited,” 1969 · as quoted by NPR (2013)" inkAt={w(22, "did")} />
  </Navy>
), 0.3);
add(S(23) - 0.2, S(24) - 0.2, (T) => {
  const k = ramp(T, w(23, "secret"), 2.6, easeIO);
  return (
    <Navy T={T}>
      <div style={{ position: "absolute", left: 300, top: 520, width: 1320 * k, height: 3, background: C.red }} />
      <div style={{ position: "absolute", left: 270, top: 560, fontFamily: SERIF, fontSize: 60, color: C.cream }}>1969</div>
      <div style={{ position: "absolute", left: 1500, top: 560, fontFamily: SERIF, fontSize: 60, color: C.cream, opacity: ramp(T, w(23, "until"), 0.5) }}>2013</div>
      <Big T={T} at={w(23, "forty-four") - 0.1} size={110} y={340}>44 years secret</Big>
      <Lbl T={T} at={w(23, "Freedom")} y={700} color={C.cream2}>Released under the Freedom of Information Act</Lbl>
    </Navy>
  );
}, 0.3);

// 24 · McNamara (real newsreel film of him, 1965, labelled)
add(S(24) - 0.2, S(25) - 0.2, (T) => (
  <>
    <Clip id="mcnamara" T={T} a={S(24) - 0.2} b={S(25)} from={0} ox={0.3} />
    <Shade side="right" o={0.92} />
    <Lbl T={T} at={w(24, "Defense")} x={960} y={190} w={860} align="left" color={C.cream2}>Robert McNamara · Secretary of Defense, 1961–68</Lbl>
    <Quote T={T} at={w(24, "by") - 0.2} until={1e9} x={940} y={260} w={880} size={46} pre="by the slightest margin of chance, " key_="literally the failure of two wires to cross," post=" a nuclear explosion was averted." src="Declassified 1963 record · National Security Archive, EBB 475; Schlosser (2013)" inkAt={w(24, "literally")} />
    <Tag T={T} at={S(24) + 0.3} until={S(25) - 0.4} left>McNamara, 1965 · Universal Newsreel</Tag>
  </>
), 0.3);

// 25 · the full record
const a25 = S(25) - 0.2;
add(a25, w(25, "The", 1) - 0.1, (T) => {
  const m = ramp(T, w(25, "The"), 0.8, easeIO);
  return (
    <Navy T={T}>
      <Lbl T={T} at={a25 + 0.2} x={96} y={74} w={900} align="left" color={C.cream}>05 · The full record</Lbl>
      <div style={{ position: "absolute", left: lerp(160, 560, m), top: 440, width: 800, textAlign: "center", fontFamily: SERIF_I, fontSize: 80, color: C.cream, opacity: ramp(T, w(25, "no"), 0.4) * (1 - m * 0.85) }}>“No danger”</div>
      <div style={{ position: "absolute", left: lerp(960, 560, m), top: 440, width: 800, textAlign: "center", fontFamily: SERIF_I, fontSize: 80, color: C.red, opacity: ramp(T, w(25, "one"), 0.4) * (1 - m * 0.85) }}>“One switch”</div>
      <Big T={T} at={w(25, "simple") - 0.2} size={100} y={430}>Both too simple.</Big>
    </Navy>
  );
}, 0.3);
add(w(25, "The", 1) - 0.1, w(25, "But") - 0.1, (T) => (
  <Navy T={T}>
    <Print id="switchgen" T={T} a={w(25, "The", 1) - 0.1} b={w(25, "But")} y={460} h={680} z0={1.0} z1={1.08} />
    <Big T={T} at={w(25, "exactly")} size={56} y={900} italic>It did exactly what it was built to do.</Big>
  </Navy>
), 0.3);
add(w(25, "But") - 0.1, w(25, "And") - 0.1, (T) => (
  <>
    <Clip id="ba_wreck" T={T} a={w(25, "But") - 0.1} b={w(25, "And")} from={12} />
    <Shade o={0.8} />
    <Big T={T} at={w(25, "accident")} size={66} y={860} italic>By accident, almost everything a crew does on purpose.</Big>
    <Tag T={T} at={w(25, "But")} until={w(25, "And") - 0.2} top={74}>“Broken Arrow Procedures,” USAF, 1962 · re-enactment</Tag>
  </>
), 0.25);
add(w(25, "And") - 0.1, S(26) - 0.2, (T) => {
  const a = w(25, "And") - 0.1;
  return (
    <Navy T={T}>
      <Steps T={T} x={600} y={200} show={[a, a, a, a, a]} tick={[a, a, a, a]} hot={4} />
      <Big T={T} at={w(25, "has")} size={58} y={850} color={C.red} italic>Every single time.</Big>
    </Navy>
  );
}, 0.3);

// 26 · what changed · always/never · Greenland
const a26 = S(26) - 0.2;
add(a26, w(26, "And") - 0.1, (T) => (
  <Navy T={T} dust={false}>
    <Pic id="sd4" T={T} grade="doc" k={0} from={[0.52, 0.632, 2.3]} to={[0.53, 0.635, 2.45]} contain>
      <Ink x0={0.7} y0={0.62} x1={0.91} y1={0.631} p={ramp(T, w(26, "lanyards"), 0.8)} line={false} />
      <Ink x0={0.16} y0={0.633} x1={0.415} y1={0.644} p={ramp(T, w(26, "lanyards") + 0.5, 0.8)} />
    </Pic>
    <Footnote T={T} at={a26 + 0.4} until={w(26, "And") - 0.3} n="⁵">Sandia analysis, Feb. 1961 (de Montmollin & Hoagland): remove the lanyards · National Security Archive, EBB 475</Footnote>
  </Navy>
), 0.3);
add(w(26, "And") - 0.1, w(26, "Airborne") - 0.1, (T) => (
  <Navy T={T}>
    <Big T={T} at={w(26, "always") - 0.1} size={150} y={260}>Always.</Big>
    <Big T={T} at={w(26, "never") - 0.05} size={150} y={440} color={C.red}>Never.</Big>
    <Lbl T={T} at={w(26, "always", 1)} y={700} color={C.cream}>Always work when ordered · never when not</Lbl>
    <Footnote T={T} at={w(26, "always")} until={w(26, "Airborne") - 0.3} n="⁹">“Always/Never”: Sandia National Laboratories’ nuclear weapon safety principle</Footnote>
  </Navy>
), 0.3);
add(w(26, "Airborne") - 0.1, S(27) - 0.2, (T) => (
  <>
    <Clip id="thule" T={T} a={w(26, "Airborne") - 0.1} b={S(27)} from={13} dim={0.2} />
    <Big T={T} at={w(26, "1968") - 0.1} until={w(26, "when", 2) - 0.1} size={120} y={420}>1968</Big>
    <Lbl T={T} at={w(26, "crashed")} y={880} color={C.cream}>Thule, Greenland · January 21, 1968</Lbl>
    <Tag T={T} at={w(26, "Airborne")} until={S(27) - 0.4} top={74}>Project Crested Ice: the Thule clean-up · SAC Film Report, 1968</Tag>
  </>
), 0.3);

// 27 · the dig and the depth
const a27 = S(27) - 0.2;
add(a27, w(27, "But") - 0.1, (T) => (
  <Navy T={T}>
    <Print id="pit" T={T} a={a27} b={w(27, "But")} h={760} z0={1.2} z1={1.0} />
    <Lbl T={T} at={a27 + 0.2} x={96} y={74} w={900} align="left" color={C.cream}>06 · Still buried</Lbl>
    <Big T={T} at={w(27, "recovered")} size={56} y={900}>Nuclear core: recovered</Big>
  </Navy>
), 0.3);
add(w(27, "But") - 0.1, S(28) - 0.2, (T) => (
  <Navy T={T} dust={false}>
    <Depth T={T} a={w(27, "But") - 0.1} />
    <Big T={T} at={w(27, "secondary")} until={w(27, "Researchers")} size={66} y={120}>The secondary: never found</Big>
    <Big T={T} at={w(27, "On")} size={52} y={150} italic color={C.cream2}>On its own, it cannot explode.</Big>
    <Tag T={T} at={w(27, "But")} until={S(28) - 0.3} top={74}>Illustration · depths approximate</Tag>
  </Navy>
), 0.3);

// 28–29 · the easement today
const a28 = S(28) - 0.2;
add(a28, S(30) - 0.3, (T) => {
  const id = has("easement") ? "easement" : "pit";
  return (
    <Navy T={T}>
      <Print id={id} T={T} a={a28} b={S(30)} x={960} y={575} h={790} z0={1.0} z1={1.18} oy={0.5} grade="sepia(0.12) saturate(0.85) contrast(1.05) brightness(0.9)">
        <Ring x={0.5} y={0.55} rx={0.3} ry={0.2} p={ramp(T, w(28, "circle"), 1.2)} stroke={4} />
      </Print>
      <Lbl T={T} at={w(28, "1962")} until={w(28, "Today")} x={160} y={78} color={C.cream}>1962 · $1,000 · a circle 400 feet across</Lbl>
      <Lbl T={T} at={w(28, "no")} until={w(28, "Today")} y={1000} color={C.red}>No digging without permission</Lbl>
      <Lbl T={T} at={w(28, "Today")} y={1000} color={C.cream}>Faro, North Carolina · today</Lbl>
      <Footnote T={T} at={w(28, "easement")} until={w(28, "no") - 0.1} n="¹⁰">Easement deed, Oct. 13, 1962, Wayne County Deed Book 581 · NCpedia; <i>Our State</i></Footnote>
      <Tag T={T} at={w(28, "Today") + 0.3} until={S(30) - 0.6} top={74}>{id === "easement" ? "The easement, 2025 · photo: Pithon314, CC0" : "USAF photo, 1961"}</Tag>
    </Navy>
  );
}, 0.4, 0.6);

// 30–31 · close
const a30 = S(30) - 0.3;
add(a30, S(31) - 0.2, (T) => {
  const strike = ramp(T, w(30, "footnotes"), 0.6);
  return (
    <Navy T={T}>
      <Print id="w1color" T={T} a={a30} b={S(31)} x={560} y={540} h={880} z0={1.0} z1={1.08} />
      <div style={{ position: "absolute", left: 1040, top: 340, width: 760, fontFamily: SERIF_I, fontSize: 60, color: C.cream, opacity: ramp(T, w(30, "there"), 0.5) }}>
        <span style={{ position: "relative" }}>
          “There was never any danger.”
          <span style={{ position: "absolute", left: 0, top: "52%", height: 4, width: `${strike * 100}%`, background: C.red }} />
        </span>
      </div>
      <Big T={T} at={w(30, "one")} size={64} x={1040} w={760} y={600} align="left" color={C.red}>One switch said no.</Big>
    </Navy>
  );
}, 0.3);
add(S(31) - 0.2, S(32) - 0.3, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 360, width: 1920, textAlign: "center", opacity: ramp(T, S(31), 0.5) }}>
      <Star size={70} />
    </div>
    <Big T={T} at={w(31, "check") - 0.1} size={96} y={470} italic>Check the footnotes.</Big>
  </Navy>
), 0.3);
// 32 · next episode
add(S(32) - 0.3, END, (T) => (
  <Navy T={T}>
    <Lbl T={T} at={S(32)} y={330} color={C.cream2}>Next on Declassified</Lbl>
    <Big T={T} at={w(32, "plan") - 0.1} size={110} y={400}>Operation Northwoods</Big>
    <Lbl T={T} at={w(32, "stage")} y={580} color={C.red}>1962 · signed by the Joint Chiefs</Lbl>
  </Navy>
), 0.3);
// end screen (kept clear for YouTube elements)
add(END, V05_TOTAL_SEC, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 150, width: 1920, textAlign: "center", opacity: ramp(T, END + 0.2, 0.6) }}>
      <div style={{ fontFamily: SERIF, fontSize: 64, color: C.cream }}>Footnote America <Star size={52} /></div>
      <div style={{ fontFamily: SERIF_I, fontSize: 34, color: C.cream2, marginTop: 14 }}>We read the footnotes. Sources in the description.</div>
    </div>
  </Navy>
), 0.6, 0);

// ---------- assembly ----------
export const Stack: React.FC<{ T: number }> = ({ T }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    {L.map((l, i) => {
      const next = L[i + 1];
      const until = next ? next.a + (next.fi ?? 0.45) + 0.03 : l.b;
      if (T < l.a - 0.001 || T >= until) return null;
      const fi = l.fi ?? 0.45;
      const inK = fi <= 0.01 ? 1 : clamp01((T - l.a) / fi);
      return (
        <AbsoluteFill key={i} style={{ opacity: inK, zIndex: i }}>
          {l.r(T)}
        </AbsoluteFill>
      );
    })}
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999, background: "radial-gradient(ellipse 78% 72% at 50% 48%, rgba(5,8,15,0) 55%, rgba(5,8,15,0.5) 88%, rgba(5,8,15,0.8) 100%)" }} />
  </AbsoluteFill>
);

export const V05Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V05 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stack T={T} />
      {silent ? null : <Audio src={staticFile("v05/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V05Silent: React.FC = () => <V05Video silent />;

/** review stills: frame i = moment LOOK[i] (s) */
export const V05_LOOK: number[] = [
  0.1, 9.0, 16.5, 18.9, 21.0, 26.5, 31.0, 36.0, 44.0, 47.0, 57.5, 59.6, 62.0, 68.5, 71.0, 75.0, 82.0, 88.5, 91.0, 93.5, 97.0, 100.0, 104.0, 107.0, 111.0, 116.5, 119.5, 129.0,
  132.0, 136.5, 141.5, 152.0, 158.5, 165.5, 170.0, 176.5, 179.0, 185.5, 189.0, 192.5, 196.5, 203.0, 208.0, 213.0, 218.0, 224.0, 228.5, 237.0, 240.8, 242.5, 248.0, 252.0,
  261.5, 263.8, 266.0, 268.0, 272.5, 278.0, 283.0, 286.0, 293.0, 303.0, 310.0, 318.0, 325.0, 340.0, 347.0, 352.0, 355.0, 359.0, 365.0, 371.0, 378.0, 380.5, 387.0,
  395.0, 402.0, 407.0, 415.0, 421.0, 429.0, 438.0, 444.0, 448.5, 455.0, 465.0,
];
export const V05Look: React.FC = () => {
  const frame = useCurrentFrame();
  const T = V05_LOOK[Math.min(frame, V05_LOOK.length - 1)];
  return <Stack T={T} />;
};
