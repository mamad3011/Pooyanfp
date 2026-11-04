// V04 · رمز اسم‌های BMW — vertical reel, official BMW press footage + kinetic code typography (look of uploads/ref.mp4).
// Every time is in seconds and comes from the narration word timings (src/v04/vo.json). Audio is mixed separately.
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";
import SHOTS from "./shots.json";
import CAPS from "./captions.json";

export const V04_FPS = 30;
export const V04_DUR = 83.0;
export const V04_FRAMES = Math.round(V04_DUR * V04_FPS);
export const V04_LOOK = [0.25, 1.9, 3.5, 6.6, 9.9, 12.0, 14.2, 16.6, 19.0, 20.9, 23.9, 26.4, 28.4, 30.2, 31.2, 32.9, 35.4, 36.4, 38.4, 41.2, 43.6, 45.9, 49.9, 51.9, 54.4, 56.6, 58.7, 61.6, 63.5, 65.0, 67.2, 69.5, 71.6, 74.6, 76.9, 77.6, 80.4, 82.2];

// ---------- fonts ----------
const LAT = "V04Lat";   // Inter Display Black Italic (OFL)
const LAT2 = "V04Lat2"; // Inter Display ExtraBold Italic (OFL)
const FA = "V04Fa";     // Vazirmatn Black (OFL)
const FAB = "V04FaB";   // Vazirmatn Bold
const fh = delayRender("v04 fonts");
Promise.all(
  [
    [LAT, "v04/fonts/InterDisplay-BlackItalic.otf"],
    [LAT2, "v04/fonts/InterDisplay-ExtraBoldItalic.otf"],
    [FA, "fonts/Vazirmatn-Black.ttf"],
    [FAB, "fonts/Vazirmatn-Bold.ttf"],
  ].map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f))),
)
  .then(() => continueRender(fh))
  .catch(() => continueRender(fh));

// ---------- palette ----------
const C = { ink: "#FFFFFF", blue: "#2E8BFF", red: "#FF2B3A", dim: "rgba(255,255,255,0.32)", mLight: "#6EB9FF", mDark: "#1B4F9C", mRed: "#E8222E" };
const SH = "0 10px 34px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)";

// ---------- math ----------
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outBack = (x: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const F = 1 / V04_FPS;
// on-screen window: fades in from `at`, out at `out`
const vis = (T: number, at: number, out = 1e9, din = 0.22, dout = 0.16) => Math.min(outQ(p(T, at, din)), 1 - p(T, out - dout, dout));
const shake = (T: number, t0: number, amp: number, dur: number, seed = 1) => {
  const k = 1 - p(T, t0, dur);
  if (T < t0 || k <= 0) return [0, 0];
  const n = Math.floor(T * 60);
  return [(random(`x${seed}${n}`) - 0.5) * 2 * amp * k, (random(`y${seed}${n}`) - 0.5) * 2 * amp * k];
};

// ---------- shots (videos/04/shots.json: [id, start, source, sourceStart, focus, mode?]) ----------
type Shot = { id: string; a: number; b: number; band: boolean };
const SH_LIST: Shot[] = (SHOTS as (string | number)[][]).map((r, i, all) => ({
  id: r[0] as string, a: r[1] as number, b: i + 1 < all.length ? (all[i + 1][1] as number) : V04_DUR, band: r[5] === "band",
}));
// cuts that get a whip-pan (sideways blur) instead of a punch-in
const WHIP = new Set(["s04", "s06", "s11", "s20", "s28", "s36", "s40"]);
const FLASH = new Set(["s01", "s25", "s32"]);

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = SH_LIST.findIndex((s) => T >= s.a && T < s.b);
  const s = SH_LIST[Math.max(0, i)];
  const local = Math.max(0, Math.round((T - s.a) * V04_FPS));
  const k = clamp((T - s.a) / (s.b - s.a));
  const ent = outQ(p(T, s.a, 0.2));
  const whip = WHIP.has(s.id);
  const dir = i % 2 ? 1 : -1;
  const z = lerp(1.0, 1.075, k) + (whip ? 0 : (1 - ent) * 0.07);
  const x = whip ? (1 - ent) * 260 * dir : lerp(-10, 10, k) * dir;
  const blur = whip ? (1 - ent) * 22 : (1 - ent) * 3;
  const src = staticFile(`v04/clips/${s.id}.mp4`);
  const grade = `contrast(1.1) saturate(1.06) brightness(0.94) blur(${blur.toFixed(1)}px)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#050506" }}>
      <Sequence from={f - local} layout="none">
        {s.band ? (
          <>
            <OffthreadVideo src={src} muted style={{ position: "absolute", left: -240, top: 0, width: 1560, height: 1920, objectFit: "cover", filter: "blur(38px) brightness(0.32) saturate(1.2)", transform: `scale(${1.1 + k * 0.04})` }} />
            <div style={{ position: "absolute", left: 0, top: 450, width: 1080, height: 810, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.7)" }}>
              <OffthreadVideo src={src} muted style={{ width: 1080, height: 810, transform: `translateX(${x}px) scale(${z})`, filter: grade }} />
            </div>
            <div style={{ position: "absolute", left: 0, top: 450, width: 1080, height: 3, background: "rgba(255,255,255,0.18)" }} />
            <div style={{ position: "absolute", left: 0, top: 1257, width: 1080, height: 3, background: "rgba(255,255,255,0.18)" }} />
          </>
        ) : (
          <OffthreadVideo src={src} muted style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: `translateX(${x}px) scale(${z})`, filter: grade }} />
        )}
      </Sequence>
      {/* legibility: top for the code type, bottom for the captions */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.42) 22%, rgba(0,0,0,0.12) 36%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.6) 84%, rgba(0,0,0,0.8) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 46%, transparent 52%, rgba(0,0,0,0.55) 100%)" }} />
      {FLASH.has(s.id) ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.9), rgba(255,255,255,0) 60%)", opacity: (1 - p(T, s.a, 0.18)) * 0.65 }} /> : null}
    </AbsoluteFill>
  );
};

// ---------- type ----------
type Part = [string, string?]; // text, colour
// big italic code ("330i"): parts slam in one after another (2 frames apart), idle drift, quick exit
const Code: React.FC<{ T: number; at: number; out?: number; parts: Part[]; y?: number; size?: number; gap?: number; dimAfter?: number; x?: number; sx?: number }> = ({
  T, at, out = 1e9, parts, y = 470, size = 250, gap = 0.06, dimAfter, x = 540,
}) => {
  if (T < at - 0.01 || T > out + 0.2) return null;
  const o = 1 - p(T, out - 0.1, 0.12);
  const drift = 1 + p(T, at, 6) * 0.04;
  const dim = dimAfter !== undefined ? 1 - 0.55 * p(T, dimAfter, 0.25) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${drift})`, display: "flex", alignItems: "baseline", gap: size * 0.05, whiteSpace: "nowrap", opacity: o * dim, direction: "ltr" }}>
      {parts.map(([t, col], j) => {
        const e = outQ(p(T, at + j * gap, 0.2));
        return (
          <span key={j} style={{ fontFamily: LAT, fontSize: size, lineHeight: 1, color: col ?? C.ink, letterSpacing: -size * 0.02, textShadow: SH,
            opacity: clamp(e * 1.6), filter: `blur(${(1 - e) * 14}px)`, transform: `translateY(${(1 - e) * 24}px) scale(${lerp(1.35, 1, e)})`, display: "inline-block" }}>{t}</span>
        );
      })}
    </div>
  );
};

// small spaced Latin tag with a red bar (SERIES, PETROL …) + optional Persian line under it
const Tag: React.FC<{ T: number; at: number; out?: number; text: string; fa?: string; y: number; x?: number; color?: string; size?: number }> = ({ T, at, out = 1e9, text, fa, y, x = 540, color = C.ink, size = 40 }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.25));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 18}px)`, opacity: v, textAlign: "center" }}>
      <div style={{ fontFamily: LAT2, fontSize: size, letterSpacing: size * 0.16, color, textShadow: SH, whiteSpace: "nowrap", direction: "ltr", paddingLeft: size * 0.16 }}>{text}</div>
      <div style={{ height: 5, width: lerp(0, 1, e) * size * 3.2, background: C.red, margin: "10px auto 0", borderRadius: 3 }} />
      {fa ? <div style={{ fontFamily: FA, fontSize: size * 1.25, color: C.ink, direction: "rtl", marginTop: 12, textShadow: SH, whiteSpace: "nowrap" }}>{fa}</div> : null}
    </div>
  );
};

// thin pointer: dot at (x1,y1), elbow line, label at the end (like the "3L" callout of the reference)
const Pointer: React.FC<{ T: number; at: number; out?: number; x1: number; y1: number; x2: number; y2: number; label: string; fa?: boolean; size?: number; color?: string }> = ({
  T, at, out = 1e9, x1, y1, x2, y2, label, fa, size = 46, color = C.ink,
}) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const d = outQ(p(T, at, 0.3));
  const mx = x1 + (x2 - x1) * 0.35;
  const len = Math.hypot(mx - x1, y2 - y1) + Math.abs(x2 - mx);
  const right = x2 >= x1;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={x1} cy={y1} r={9 * d} fill={color} />
        <circle cx={x1} cy={y1} r={9 + 18 * p(T, at, 0.5)} fill="none" stroke={color} strokeWidth={2} opacity={1 - p(T, at, 0.5)} />
        <polyline points={`${x1},${y1} ${mx},${y2} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={3.5} strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
      </svg>
      <div style={{ position: "absolute", top: y2 - size * 1.25, left: right ? x2 - 4 : undefined, right: right ? undefined : 1080 - x2 - 4, fontFamily: fa ? FA : LAT2, fontSize: size, color, whiteSpace: "nowrap", textShadow: SH,
        opacity: p(T, at + 0.18, 0.15), direction: fa ? "rtl" : "ltr", transform: `translateY(${(1 - p(T, at + 0.18, 0.2)) * 10}px)` }}>{label}</div>
    </div>
  );
};

const Strike: React.FC<{ T: number; at: number; out?: number; x: number; y: number; w: number; rot?: number }> = ({ T, at, out = 1e9, x, y, w, rot = -14 }) => {
  const v = vis(T, at, out, 0.05);
  if (v <= 0) return null;
  const d = outQ(p(T, at, 0.14));
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w * d, height: 16, background: C.red, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", boxShadow: "0 0 30px rgba(255,43,58,0.7)", opacity: v, borderRadius: 4 }} />;
};

// Latin text that "decodes": random glyphs settle into the real letters, left to right
const GLY = "ABCDEFGHKLMNPRSTUVXZ0123456789";
const Decode: React.FC<{ T: number; at: number; out?: number; text: string; y: number; size?: number; hi?: [number, number, string][] }> = ({ T, at, out = 1e9, text, y, size = 150, hi = [] }) => {
  const v = vis(T, at, out, 0.08);
  if (v <= 0) return null;
  const n = Math.floor(T * 30);
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: "translate(-50%,-50%)", whiteSpace: "pre", direction: "ltr", opacity: v, fontFamily: LAT, fontSize: size, color: C.ink, textShadow: SH, letterSpacing: -size * 0.01 }}>
      {text.split("").map((ch, j) => {
        const settle = at + 0.12 + j * 0.045;
        const show = T >= settle || ch === " " ? ch : GLY[Math.floor(random(`g${j}${n}`) * GLY.length)];
        const h = hi.find(([a, b]) => j >= a && j < b);
        const col = T < settle ? "rgba(255,255,255,0.55)" : h && T >= +h[2].split("@")[1] ? (h[2].split("@")[0]) : C.ink;
        return <span key={j} style={{ color: col }}>{show}</span>;
      })}
    </div>
  );
};

// odd / even series grid (reference: "CLASSIC | COUPE")
const Grid: React.FC<{ T: number; at: number; even: number; out: number; hot: [string, number][] }> = ({ T, at, even, out, hot }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const cell = (t: string, j: number, col: string, x: number, t0: number) => {
    const e = outQ(p(T, t0 + j * 0.07, 0.22));
    const h = hot.find(([k]) => k === t);
    const isHot = h && T >= h[1];
    return (
      <div key={t} style={{ position: "absolute", left: x, top: 330 + j * 132, transform: `translate(-50%,0) scale(${lerp(0.6, 1, e) * (isHot ? 1.18 : 1)})`, opacity: e * (isHot || !hot.length ? 1 : 0.55),
        fontFamily: LAT, fontSize: 132, lineHeight: 1, color: col, textShadow: isHot ? `0 0 40px ${col}, ${SH}` : SH }}>{t}</div>
    );
  };
  const lv = outQ(p(T, at, 0.4));
  const ev = outQ(p(T, even, 0.4));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      <div style={{ position: "absolute", left: 540 - 2, top: 250, width: 4, height: 560 * lv, background: "rgba(255,255,255,0.85)" }} />
      <div style={{ position: "absolute", left: 540 - 300 * lv, top: 300, width: 600 * lv, height: 4, background: "rgba(255,255,255,0.85)" }} />
      <div style={{ position: "absolute", left: 390, top: 232, transform: "translate(-50%,0)", fontFamily: LAT2, fontSize: 44, letterSpacing: 5, color: C.ink, opacity: lv, textShadow: SH }}>SEDAN</div>
      <div style={{ position: "absolute", left: 690, top: 232, transform: "translate(-50%,0)", fontFamily: LAT2, fontSize: 44, letterSpacing: 5, color: C.blue, opacity: ev, textShadow: SH }}>COUPE</div>
      {["1", "3", "5", "7"].map((t, j) => cell(t, j, C.ink, 390, at + 0.1))}
      {T >= even ? ["2", "4", "6", "8"].map((t, j) => cell(t, j, C.blue, 690, even)) : null}
    </div>
  );
};

// power ladder 20 · 30 · 40 · 50 (the two digits today = power class)
const Ladder: React.FC<{ T: number; at: number; out: number; hotAt: number }> = ({ T, at, out, hotAt }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const vals = ["20", "30", "40", "50"];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      {vals.map((t, j) => {
        const e = outQ(p(T, at + j * 0.08, 0.25));
        const hot = t === "30" && T >= hotAt;
        const hgt = 70 + j * 62;
        return (
          <div key={t} style={{ position: "absolute", left: 255 + j * 190, top: 760 - hgt * e, width: 120, height: hgt * e, background: hot ? C.blue : "rgba(255,255,255,0.22)", border: "2px solid rgba(255,255,255,0.6)", borderBottom: "none", boxShadow: hot ? `0 0 50px ${C.blue}` : "none" }}>
            <div style={{ position: "absolute", top: -78, left: 60, transform: "translateX(-50%)", fontFamily: LAT, fontSize: 64, color: hot ? C.ink : "rgba(255,255,255,0.8)", textShadow: SH }}>{t}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 230, top: 762, width: 760 * outQ(p(T, at, 0.4)), height: 4, background: "rgba(255,255,255,0.85)" }} />
      <Tag T={T} at={at + 0.3} out={out} text="POWER CLASS" fa="رده‌ی قدرت" y={800} />
    </div>
  );
};

// top view of a car, wheels light up (xDrive: 4, sDrive: rear 2)
const Wheels: React.FC<{ T: number; at: number; out: number; four: boolean; lit: number }> = ({ T, at, out, four, lit }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const l = outQ(p(T, lit, 0.25));
  const pulse = 0.75 + 0.25 * Math.sin(T * 9);
  const wheel = (x: number, y: number, on: boolean) => (
    <rect x={x - 22} y={y - 48} width={44} height={96} rx={12} fill={on ? C.blue : "rgba(255,255,255,0.18)"} stroke={on ? "#BFE0FF" : "rgba(255,255,255,0.5)"} strokeWidth={3}
      style={{ filter: on ? `drop-shadow(0 0 ${22 * l * pulse}px ${C.blue})` : "none", opacity: on ? lerp(0.35, 1, l) : 1 }} />
  );
  const d = outQ(p(T, at, 0.4));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: v }}>
      <g transform={`translate(540 ${760}) scale(${lerp(0.85, 1, d)}) translate(-540 -760)`}>
        <path d="M470 560 Q540 520 610 560 L640 640 L645 880 Q640 960 610 980 L470 980 Q440 960 435 880 L440 640 Z" fill="rgba(10,12,16,0.55)" stroke="rgba(255,255,255,0.85)" strokeWidth={3} />
        <path d="M455 690 L625 690 M455 860 L625 860" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        <line x1={540} y1={630} x2={540} y2={930} stroke={four ? C.blue : "rgba(255,255,255,0.35)"} strokeWidth={4} strokeDasharray="10 8" opacity={four ? l : 1} />
        <line x1={420} y1={890} x2={660} y2={890} stroke={C.blue} strokeWidth={4} opacity={l} />
        <line x1={420} y1={650} x2={660} y2={650} stroke={four ? C.blue : "rgba(255,255,255,0.3)"} strokeWidth={4} opacity={four ? l : 1} />
        {wheel(412, 650, four)}{wheel(668, 650, four)}{wheel(412, 890, true)}{wheel(668, 890, true)}
      </g>
    </svg>
  );
};

// BMW M colour stripes sweeping through (light blue, dark blue, red)
const MStripes: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out, 0.05, 0.2);
  if (v <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v, overflow: "hidden" }}>
      {[C.mLight, C.mDark, C.mRed].map((c, j) => {
        const e = outQ(p(T, at + j * 0.05, 0.35));
        return <div key={j} style={{ position: "absolute", left: lerp(-900, 120 + j * 120, e), top: -200, width: 95, height: 2400, background: c, transform: "skewX(-18deg)", boxShadow: `0 0 60px ${c}`, opacity: 0.9 }} />;
      })}
    </div>
  );
};

// vertical ladder of M levels (M SPORT → M PERFORMANCE → M) or peak (COMPETITION → CS → CSL)
const Steps: React.FC<{ T: number; at: number; out: number; items: [string, number, string?][]; y?: number }> = ({ T, at, out, items, y = 250 }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const active = items.reduce((k, it, j) => (T >= it[1] ? j : k), -1);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      {items.map(([t, t0, fa], j) => {
        const e = outQ(p(T, t0, 0.25));
        if (T < t0) return null;
        const on = j === active;
        const yy = y + (items.length - 1 - j) * 150;
        return (
          <div key={t} style={{ position: "absolute", left: 540, top: yy, transform: `translate(-50%,0) translateX(${(1 - e) * 120}px) scale(${on ? 1 : 0.78})`, opacity: e * (on ? 1 : 0.42), display: "flex", alignItems: "center", gap: 22, whiteSpace: "nowrap" }}>
            <div style={{ width: 14, height: 70, background: on ? C.red : "rgba(255,255,255,0.6)", transform: "skewX(-14deg)" }} />
            <div style={{ fontFamily: LAT, fontSize: on ? 112 : 96, color: on ? C.ink : "rgba(255,255,255,0.9)", textShadow: SH, direction: "ltr" }}>{t}</div>
            {fa && on ? <div style={{ fontFamily: FA, fontSize: 44, color: C.ink, direction: "rtl", textShadow: SH, opacity: p(T, t0 + 0.2, 0.2) }}>{fa}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

const Counter: React.FC<{ T: number; at: number; out: number; to: number; y: number }> = ({ T, at, out, to, y }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const k = outQ(p(T, at, 0.8));
  const [sx, sy] = shake(T, at + 0.8, 8, 0.25, 7);
  return (
    <div style={{ position: "absolute", left: 540 + sx, top: y + sy, transform: "translate(-50%,-50%)", opacity: v, display: "flex", alignItems: "baseline", gap: 18, direction: "ltr", whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: LAT, fontSize: 230, color: C.ink, textShadow: SH }}>−{Math.round(to * k)}</span>
      <span style={{ fontFamily: LAT, fontSize: 110, color: C.blue, textShadow: SH }}>KG</span>
    </div>
  );
};

// traffic light (red on) for «پشت چراغ قرمز»
const Light: React.FC<{ T: number; at: number; out: number; red: number }> = ({ T, at, out, red }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const r = outQ(p(T, red, 0.15));
  return (
    <div style={{ position: "absolute", left: 540, top: 470, transform: `translate(-50%,-50%) scale(${lerp(0.8, 1, outQ(p(T, at, 0.3)))})`, opacity: v }}>
      <div style={{ width: 150, height: 400, borderRadius: 34, background: "rgba(8,8,10,0.85)", border: "3px solid rgba(255,255,255,0.4)", display: "flex", flexDirection: "column", justifyContent: "space-evenly", alignItems: "center" }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: r > 0 ? `rgba(255,40,40,${lerp(0.25, 1, r)})` : "rgba(255,255,255,0.12)", boxShadow: `0 0 ${80 * r}px rgba(255,30,30,${0.9 * r})` }} />
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "rgba(255,255,255,0.1)" }} />
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "rgba(255,255,255,0.1)" }} />
      </div>
    </div>
  );
};

const Bolt: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outBack(p(T, at, 0.3));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: v }}>
      <g transform={`translate(860 440) scale(${e}) rotate(${(1 - e) * -30})`}>
        <path d="M10 -70 L-34 8 L-4 8 L-14 70 L34 -14 L4 -14 Z" fill={C.blue} stroke="#D6EBFF" strokeWidth={3} style={{ filter: `drop-shadow(0 0 24px ${C.blue})` }} />
      </g>
    </svg>
  );
};

const Warn: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out, 0.05);
  if (v <= 0) return null;
  const blink = Math.floor(T * 8) % 2 ? 1 : 0.55;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: v * blink }}>
      <g transform="translate(540 300)">
        <path d="M0 -70 L74 58 L-74 58 Z" fill="none" stroke={C.red} strokeWidth={9} strokeLinejoin="round" />
        <rect x={-6} y={-28} width={12} height={46} fill={C.red} /><rect x={-6} y={30} width={12} height={12} fill={C.red} />
      </g>
    </svg>
  );
};

// coupe roofline drawn over the X6
const Roof: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const d = outQ(p(T, at, 0.6));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: v }}>
      <path d="M150 1020 Q420 760 700 800 Q860 830 980 1000" fill="none" stroke={C.blue} strokeWidth={8} strokeLinecap="round" strokeDasharray={1100} strokeDashoffset={1100 * (1 - d)} style={{ filter: `drop-shadow(0 0 18px ${C.blue})` }} />
    </svg>
  );
};

// glitch: sideways jitter + colour bars
const Glitch: React.FC<{ T: number; at: number; dur?: number }> = ({ T, at, dur = 0.3 }) => {
  if (T < at || T > at + dur) return null;
  const n = Math.floor(T * 30);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1, 2, 3, 4].map((j) => (
        <div key={j} style={{ position: "absolute", left: (random(`gl${n}${j}`) - 0.5) * 200, top: random(`gt${n}${j}`) * 1900, width: 1300, height: 14 + random(`gh${n}${j}`) * 70,
          background: j % 2 ? "rgba(255,40,60,0.45)" : "rgba(40,200,255,0.4)", mixBlendMode: "screen" }} />
      ))}
    </AbsoluteFill>
  );
};

// decoded rows under the name: token (blue) — Persian meaning
const Rows: React.FC<{ T: number; out: number; rows: [string, string, number][] }> = ({ T, out, rows }) => (
  <>
    {rows.map(([tok, fa, at], j) => {
      const v = vis(T, at, out);
      if (v <= 0) return null;
      const e = outQ(p(T, at, 0.25));
      return (
        <div key={tok} style={{ position: "absolute", left: 540, top: 500 + j * 128, transform: `translate(-50%,0) translateX(${(1 - e) * -60}px)`, opacity: v, display: "flex", alignItems: "center", gap: 26, direction: "ltr", whiteSpace: "nowrap",
          background: "rgba(6,6,8,0.62)", borderRadius: 14, padding: "6px 30px 10px", borderLeft: `6px solid ${C.blue}` }}>
          <span style={{ fontFamily: LAT, fontSize: 72, color: C.blue, textShadow: SH }}>{tok}</span>
          <span style={{ width: 60 * e, height: 4, background: "rgba(255,255,255,0.8)" }} />
          <span style={{ fontFamily: FA, fontSize: 58, color: C.ink, direction: "rtl", textShadow: SH }}>{fa}</span>
        </div>
      );
    })}
  </>
);

// CTA choice cards
const Choice: React.FC<{ T: number; at: number; text: string; y: number; from: number; col: string }> = ({ T, at, text, y, from, col }) => {
  if (T < at) return null;
  const e = outQ(p(T, at, 0.3));
  const pulse = 1 + 0.03 * Math.sin((T - at) * 6);
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) translateX(${(1 - e) * from}px) scale(${pulse})`, opacity: e, padding: "18px 46px", border: `4px solid ${col}`, background: "rgba(0,0,0,0.55)", borderRadius: 16,
      fontFamily: LAT, fontSize: 92, color: C.ink, letterSpacing: 2, textShadow: SH, direction: "ltr", whiteSpace: "nowrap" }}>{text}</div>
  );
};

const Bubble: React.FC<{ T: number; at: number }> = ({ T, at }) => {
  if (T < at) return null;
  const e = outBack(p(T, at, 0.35));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(540 300) scale(${e})`}>
        <path d="M-90 -60 H90 Q110 -60 110 -40 V40 Q110 60 90 60 H-20 L-60 100 L-56 60 H-90 Q-110 60 -110 40 V-40 Q-110 -60 -90 -60 Z" fill="rgba(0,0,0,0.5)" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <text x={0} y={30} textAnchor="middle" fontFamily={LAT} fontSize={96} fill={C.red}>?</text>
      </g>
    </svg>
  );
};

// ---------- captions (word by word, keyword red, progress line above) ----------
type CapW = { w: string; kw: boolean; s: number; e: number };
type Cap = { words: CapW[]; s: number; e: number };
const CAP: Cap[] = CAPS as Cap[];
const isLat = (w: string) => /^[A-Za-z0-9 .،؛؟:!?*-]+$/.test(w);
// consecutive Latin words read left-to-right as one group inside the RTL line
const groups = (ws: CapW[]) => ws.reduce<CapW[][]>((acc, w) => {
  const prev = acc[acc.length - 1];
  if (prev && isLat(w.w) && isLat(prev[prev.length - 1].w) && !/[.،؛؟:!?]$/.test(prev[prev.length - 1].w.replace(/\*/g, ""))) prev.push(w);
  else acc.push([w]);
  return acc;
}, []);
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const i = CAP.findIndex((c, j) => T >= c.s - 0.05 && T < (j + 1 < CAP.length ? CAP[j + 1].s - 0.05 : c.e + 0.6));
  if (i < 0) return null;
  const c = CAP[i];
  const end = i + 1 < CAP.length ? CAP[i + 1].s : c.e + 0.6;
  const prog = clamp((T - c.s) / (end - c.s));
  const e = outQ(p(T, c.s - 0.05, 0.12));
  return (
    <div style={{ position: "absolute", left: 540, top: 1330, transform: `translate(-50%,0) scale(${lerp(0.92, 1, e)})`, opacity: e, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ width: 300, height: 5, background: "rgba(255,255,255,0.85)", borderRadius: 3, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, height: 5, width: 300 * prog, background: C.red }} />
      </div>
      <div style={{ direction: "rtl", background: "rgba(8,8,10,0.82)", borderRadius: 12, padding: "8px 24px 14px", display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", maxWidth: 860 }}>
        {groups(c.words).map((g, j) => {
          const on = T >= g[0].s - 0.04;
          const we = outQ(p(T, g[0].s - 0.04, 0.1));
          const raws = g.map((w) => w.w.replace(/\*/g, ""));
          const latin = /^[A-Za-z0-9]/.test(raws[0]) && isLat(g[0].w);
          const last = /^(.*?)([.،؛؟:!?]*)$/.exec(raws[raws.length - 1])!;
          const st: React.CSSProperties = { lineHeight: 1.35, color: g.some((w) => w.kw) ? C.red : C.ink };
          return (
            <span key={j} style={{ opacity: on ? 1 : 0.36, transform: `scale(${on ? lerp(0.9, 1, we) : 0.96})`, display: "inline-flex", flexDirection: "row", direction: "rtl", alignItems: "baseline" }}>
              {latin ? (
                <>
                  <span style={{ ...st, fontFamily: LAT2, fontSize: 50, direction: "ltr", unicodeBidi: "isolate" }}>{[...raws.slice(0, -1), last[1]].join(" ")}</span>
                  {last[2] ? <span style={{ ...st, fontFamily: FA, fontSize: 54 }}>{last[2].replace(".", "")}</span> : null}
                </>
              ) : (
                <span style={{ ...st, fontFamily: FA, fontSize: 54 }}>{raws[0]}</span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Grain: React.FC<{ T: number }> = ({ T }) => {
  const n = Math.floor(T * 30) % 6;
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='" + n + "'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")" }} />
  );
};

// ---------- the overlay score (word times from src/v04/vo.json) ----------
const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    {/* 1 · 330i — "you think 3 litres?" — "BMW fooled you" */}
    <Code T={T} at={0.18} out={4.95} parts={[["3"], ["30", C.blue], ["i"]]} />
    <Pointer T={T} at={1.45} out={4.95} x1={560} y1={380} x2={800} y2={250} label="3.0 L ?" />
    <Strike T={T} at={3.82} out={4.95} x={540} y={460} w={640} />
    <Tag T={T} at={3.85} out={4.95} text="WRONG" y={640} color={C.red} />
    {/* 2 · every number and letter is a secret */}
    {([["330i", 5.44, 280, 300], ["X6", 6.56, 760, 360], ["i4", 6.97, 300, 560], ["xDrive", 7.36, 730, 640], ["CSL", 7.57, 420, 820]] as [string, number, number, number][]).map(([t, at, x, y], j) => (
      <Code key={t} T={T} at={at} out={8.5} parts={[[t, j % 2 ? C.blue : C.ink]]} size={120} x={x} y={y} />
    ))}
    <Decode T={T} at={9.0} out={10.6} text="M340i xDrive" y={470} size={150} />
    {/* 3 · first digit = series; odd sedan, even coupe */}
    <Code T={T} at={11.6} out={12.55} parts={[["3", C.blue], ["30", C.dim], ["i", C.dim]]} size={260} />
    <Tag T={T} at={11.7} out={12.55} text="SERIES" fa="سری" y={640} />
    <Grid T={T} at={12.6} even={15.08} out={17.55} hot={[["3", 13.65], ["5", 13.93], ["4", 16.09], ["8", 16.43]]} />
    {/* 4 · two digits used to be displacement */}
    <Code T={T} at={17.7} out={21.7} parts={[["3", C.dim], ["30", C.blue], ["i", C.dim]]} size={260} />
    <Tag T={T} at={18.66} out={20.2} text="ENGINE SIZE" fa="حجم موتور" y={640} />
    <Pointer T={T} at={20.26} out={21.7} x1={560} y1={380} x2={800} y2={250} label="3.0 L" color={C.ink} />
    <Tag T={T} at={20.3} out={21.7} text="330i · 2000" y={640} size={36} />
    {/* 5 · today it is a 2.0 turbo — just a power class */}
    <Code T={T} at={22.05} out={25.0} parts={[["3"], ["30", C.blue], ["i"]]} size={200} y={330} dimAfter={23.5} />
    <Code T={T} at={23.53} out={25.0} parts={[["2.0", C.blue], ["L"]]} size={240} y={590} />
    <Tag T={T} at={24.16} out={25.0} text="TURBO" y={760} color={C.red} size={48} />
    <Ladder T={T} at={25.07} out={27.25} hotAt={26.07} />
    {/* 6 · last letter = fuel */}
    <Code T={T} at={27.36} out={28.75} parts={[["330", C.dim], ["i", C.blue]]} size={250} />
    <Code T={T} at={28.82} out={29.75} parts={[["i", C.blue]]} size={330} y={430} />
    <Tag T={T} at={28.9} out={29.75} text="PETROL" fa="بنزینی" y={640} />
    <Code T={T} at={29.82} out={30.7} parts={[["d", C.blue]]} size={330} y={430} />
    <Tag T={T} at={29.9} out={30.7} text="DIESEL" fa="دیزلی" y={640} />
    <Code T={T} at={30.76} out={31.7} parts={[["e", C.blue]]} size={330} y={430} />
    <Tag T={T} at={30.84} out={31.7} text="PLUG-IN HYBRID" fa="هیبرید شارژی" y={640} />
    {/* 7 · the i trap: in front = full electric */}
    <Glitch T={T} at={31.7} dur={0.35} />
    <Warn T={T} at={32.36} out={33.6} />
    <Code T={T} at={32.36} out={33.6} parts={[["i", C.red]]} size={360} y={560} />
    <Tag T={T} at={32.71} out={33.6} text="TRAP" fa="تله" y={790} color={C.red} />
    <Code T={T} at={33.62} out={37.1} parts={[["i", C.blue], ["4"]]} size={280} gap={0.5} />
    <Tag T={T} at={35.7} out={37.1} text="100% ELECTRIC" fa="تمام‌برقی" y={650} />
    <Bolt T={T} at={36.05} out={37.1} />
    {/* 8 · X = SUV, even X = coupe roof */}
    <Code T={T} at={37.22} out={38.95} parts={[["X"]]} size={360} />
    <Tag T={T} at={38.04} out={38.95} text="SUV" fa="شاسی‌بلند" y={660} />
    <Code T={T} at={40.0} out={42.0} parts={[["X"], ["6", C.blue]]} size={260} />
    <Tag T={T} at={40.72} out={42.0} text="COUPE ROOF" fa="سقف کوپه‌ای" y={640} />
    <Roof T={T} at={40.72} out={42.0} />
    {/* 9 · xDrive / sDrive */}
    <Code T={T} at={42.11} out={44.42} parts={[["x", C.blue], ["Drive"]]} size={170} y={330} />
    <Wheels T={T} at={42.3} out={44.42} four lit={43.15} />
    <Tag T={T} at={43.2} out={44.42} text="AWD" fa="چهارچرخ‌محرک" y={1060} />
    <Code T={T} at={44.47} out={46.5} parts={[["s", C.blue], ["Drive"]]} size={170} y={330} />
    <Wheels T={T} at={44.5} out={46.5} four={false} lit={45.79} />
    <Tag T={T} at={45.85} out={46.5} text="2WD" fa="دو چرخ" y={1060} />
    {/* 10 · the scariest letter: M */}
    <MStripes T={T} at={49.72} out={50.6} />
    <Code T={T} at={49.77} out={50.55} parts={[["M"]]} size={520} y={700} />
    {/* 11–12 · M Sport → M Performance → M */}
    <Steps T={T} at={50.6} out={57.5} y={240} items={[["M SPORT", 50.62, "ظاهری"], ["M340i", 52.49, "یه پله قوی‌تر"], ["M3", 55.59, "M واقعی"]]} />
    <Pointer T={T} at={51.76} out={52.45} x1={560} y1={1000} x2={820} y2={760} label="LOOK" />
    <Tag T={T} at={53.88} out={55.2} text="M PERFORMANCE" y={720} size={36} />
    <Code T={T} at={57.54} out={60.0} parts={[["S58", C.blue]]} size={220} y={420} />
    <Tag T={T} at={58.1} out={60.0} text="BY BMW M" fa="موتور مخصوص M" y={600} />
    {/* 13–14 · Competition → CS → CSL; −100 kg */}
    <Steps T={T} at={60.1} out={64.15} y={220} items={[["COMPETITION", 60.59], ["CS", 61.4], ["CSL", 63.1]]} />
    <Code T={T} at={64.21} out={65.9} parts={[["C", C.blue], ["S"], ["L", C.blue]]} size={220} y={300} />
    <Tag T={T} at={64.49} out={65.9} text="COUPÉ · SPORT · LEICHTBAU" fa="کوپه‌ی اسپرت سبک" y={470} size={30} />
    <Counter T={T} at={66.37} out={68.45} to={100} y={300} />
    <Tag T={T} at={67.41} out={68.45} text="VS M4 COMPETITION" y={470} size={30} />
    {/* 15 · at the red light … read it yourself */}
    <Light T={T} at={68.63} out={70.1} red={69.12} />
    <Decode T={T} at={70.16} out={73.3} text="M340i xDrive" y={470} size={150} />
    <Tag T={T} at={72.25} out={73.3} text="DECODE" fa="خودت بخونش" y={620} color={C.red} />
    {/* 16 · decoded: 3 series · sedan · M40 power · i petrol · xDrive */}
    <Decode T={T} at={73.3} out={78.3} text="M340i xDrive" y={330} size={140} hi={[[1, 2, `${C.blue}@73.36`], [0, 1, `${C.red}@75.0`], [2, 4, `${C.red}@75.31`], [4, 5, `${C.blue}@76.25`], [6, 12, `${C.blue}@76.81`]]} />
    <Rows T={T} out={78.3} rows={[["3", "سری سه · سدان", 73.36], ["M 40", "نسخه‌ی پرقدرت", 75.0], ["i", "بنزینی", 76.25], ["xDrive", "چهارچرخ‌محرک", 76.81]]} />
    {/* 17 · CTA */}
    <Bubble T={T} at={78.45} />
    <Choice T={T} at={80.12} text="MERCEDES" y={560} from={500} col={C.ink} />
    <Choice T={T} at={81.23} text="PORSCHE" y={760} from={-500} col={C.red} />
  </>
);

export const V04Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V04_FPS;
  const [sx, sy] = shake(T, 49.77, 22, 0.45, 3);
  const [ax, ay] = shake(T, 3.82, 10, 0.25, 5);
  return (
    <AbsoluteFill style={{ background: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx + ax}px, ${sy + ay}px)` }}>
        <Footage T={T} />
        <Overlays T={T} />
      </AbsoluteFill>
      <Captions T={T} />
      <Grain T={T} />
    </AbsoluteFill>
  );
};
export const V04Look: React.FC = () => <V04Video times={V04_LOOK} />;
export const V04_FRAME_DT = F;
