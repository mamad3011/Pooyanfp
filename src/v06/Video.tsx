// V06 · «هر امیری یه ۲۰۶ داره» — vertical reel for the Persian car page.
// Footage: the owner's three 206 clips (uploads/v06/footage, plates blurred), real 2002 WRC film (Rally Finland, 206 WRC),
// an official Peugeot 206 ad, Tehran street film, two CC0 photos; code graphics in the car-page look (red/black, big italic type).
// Every time is in seconds and comes from the owner's narration (src/v06/vo.json). Audio is mixed separately.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";
import SHOTS from "./shots.json";
import CAPS from "./captions.json";

export const V06_FPS = 30;
export const V06_DUR = 111.0;
export const V06_FRAMES = Math.round(V06_DUR * V06_FPS);
export const V06_LOOK = [0.2, 3.0, 5.3, 7.4, 11.3, 12.4, 13.6, 16.9, 19.4, 20.5, 24.6, 26.0, 30.2, 31.8, 34.8, 37.2, 42.4, 44.4, 46.4, 49.0, 52.8, 58.2, 60.3, 61.9, 65.6, 70.5, 72.8, 75.6, 79.2, 82.0, 85.0, 88.4, 92.9, 96.4, 98.5, 101.1, 103.6, 105.6, 108.6];

// ---------- fonts ----------
const LAT = "V06Lat";   // Inter Display Black Italic (OFL)
const LAT2 = "V06Lat2"; // Inter Display ExtraBold Italic (OFL)
const FA = "V06Fa";     // Vazirmatn Black (OFL)
const FAB = "V06FaB";   // Vazirmatn Bold
const fh = delayRender("v06 fonts");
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
const C = { ink: "#FFFFFF", red: "#FF2B3A", blue: "#2E8BFF", gold: "#FFC23D", dim: "rgba(255,255,255,0.4)", paper: "#F3EEE4", inkD: "#121216" };
const SH = "0 10px 34px rgba(0,0,0,0.6), 0 2px 6px rgba(0,0,0,0.55)";

// ---------- math ----------
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outBack = (x: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (T: number, at: number, out = 1e9, din = 0.22, dout = 0.16) => Math.min(outQ(p(T, at, din)), 1 - p(T, out - dout, dout));
const shake = (T: number, t0: number, amp: number, dur: number, seed = 1) => {
  const k = 1 - p(T, t0, dur);
  if (T < t0 || k <= 0) return [0, 0];
  const n = Math.floor(T * 60);
  return [(random(`x${seed}${n}`) - 0.5) * 2 * amp * k, (random(`y${seed}${n}`) - 0.5) * 2 * amp * k];
};
const fa = (s: string | number) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ---------- shots ([id, start, source, sourceStart, focus, mode]) ----------
type Shot = { id: string; a: number; b: number; mode: string; src: string };
const SH_LIST: Shot[] = (SHOTS as (string | number)[][]).map((r, i, all) => ({
  id: r[0] as string, a: r[1] as number, b: i + 1 < all.length ? (all[i + 1][1] as number) : V06_DUR, src: r[2] as string, mode: r[5] as string,
}));
const BAND_H: Record<string, number> = { c1r: 590, ad_meta: 864, wrc: 720 };
const BAND_Z: Record<string, number> = { c1r: 1.3, ad_meta: 1.0, wrc: 1.0 }; // wide clips shown a little larger (sides cropped)
const OWNER = new Set(["c1r", "c2", "c3"]); // clips by HeAT MEDIA, sent by the channel owner
const WHIP = new Set(["s03", "s05", "s09", "s14", "s17", "s21", "s26", "s29", "s33", "s40", "s43", "s47"]);
const FLASH = new Set(["s01", "s14", "s19", "s45"]);
const SAD = (T: number) => p(T, 85.6, 0.8) * (1 - p(T, 94.6, 0.5)); // desaturated goodbye

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = SH_LIST.findIndex((s) => T >= s.a && T < s.b);
  const s = SH_LIST[Math.max(0, i)];
  const local = Math.max(0, Math.round((T - s.a) * V06_FPS));
  const k = clamp((T - s.a) / (s.b - s.a));
  const ent = outQ(p(T, s.a, 0.2));
  const whip = WHIP.has(s.id);
  const dir = i % 2 ? 1 : -1;
  const z = lerp(1.0, 1.07, k) + (whip ? 0 : (1 - ent) * 0.08);
  const x = whip ? (1 - ent) * 280 * dir : lerp(-10, 10, k) * dir;
  const blur = whip ? (1 - ent) * 24 : (1 - ent) * 3;
  const sat = lerp(1.06, 0.25, SAD(T));
  const grade = `contrast(1.1) saturate(${sat}) brightness(0.96) blur(${blur.toFixed(1)}px)`;
  const isBand = s.mode === "band" || s.mode === "wrc";
  const bh = s.mode === "wrc" ? BAND_H.wrc : BAND_H[s.src] ?? 600;
  const src = staticFile(`v06/clips/${s.id}.mp4`);
  let body: React.ReactNode = null;
  if (s.mode === "photo") {
    const img = staticFile(`v06/img/${s.src}.jpg`);
    // vertical window travelling across a landscape photo (Ken Burns)
    body = (
      <>
        <Img src={img} style={{ position: "absolute", left: -900, top: 0, width: 2880, height: 1920, objectFit: "cover", filter: `blur(40px) brightness(0.35)` }} />
        <div style={{ position: "absolute", left: 0, top: 470, width: 1080, height: 810, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.7)" }}>
          <Img src={img} style={{ width: 1080, height: 810, objectFit: "cover", transform: `scale(${lerp(1.04, 1.16, k)}) translateX(${lerp(14, -14, k)}px)`, filter: grade }} />
        </div>
      </>
    );
  } else if (s.mode === "map" || s.mode === "head" || s.mode === "doc") {
    body = <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 42%, #23232b 0%, #0b0b0e 70%, #050506 100%)" }} />;
  } else if (isBand) {
    const bz = s.mode === "wrc" ? 1 : BAND_Z[s.src] ?? 1;
    const bw = 1080 * bz, bhz = bh * bz;
    const top = 760 - bhz / 2;
    body = (
      <>
        <OffthreadVideo src={src} muted style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", filter: `blur(42px) brightness(0.34) saturate(${sat * 1.2})`, transform: `scale(${1.1 + k * 0.04})` }} />
        <div style={{ position: "absolute", left: 0, top, width: 1080, height: bhz, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.75)" }}>
          <OffthreadVideo src={src} muted style={{ position: "absolute", left: (1080 - bw) / 2, top: 0, width: bw, height: bhz, transform: `translateX(${x}px) scale(${z})`, filter: grade }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: top - 3, width: 1080, height: 3, background: "rgba(255,255,255,0.16)" }} />
        <div style={{ position: "absolute", left: 0, top: top + bhz, width: 1080, height: 3, background: "rgba(255,255,255,0.16)" }} />
      </>
    );
  } else {
    body = <OffthreadVideo src={src} muted style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: `translateX(${x}px) scale(${z})`, filter: grade }} />;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#050506" }}>
      <Sequence from={f - local} layout="none">{body}</Sequence>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 20%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0.78) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 46%, transparent 52%, rgba(0,0,0,0.5) 100%)" }} />
      {OWNER.has(s.src) ? <div style={{ position: "absolute", left: 40, top: 1262, fontFamily: LAT2, fontSize: 22, letterSpacing: 3, color: "rgba(255,255,255,0.55)", direction: "ltr" }}>FILM: HeAT MEDIA</div> : null}
      {FLASH.has(s.id) ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.9), rgba(255,255,255,0) 60%)", opacity: (1 - p(T, s.a, 0.18)) * 0.6 }} /> : null}
    </AbsoluteFill>
  );
};

// ---------- type ----------
type Part = [string, string?, string?]; // text, colour, font
const Code: React.FC<{ T: number; at: number; out?: number; parts: Part[]; y?: number; size?: number; gap?: number; dimAfter?: number; x?: number; rtl?: boolean }> = ({
  T, at, out = 1e9, parts, y = 330, size = 230, gap = 0.07, dimAfter, x = 540, rtl,
}) => {
  if (T < at - 0.01 || T > out + 0.2) return null;
  const o = 1 - p(T, out - 0.1, 0.12);
  const drift = 1 + p(T, at, 6) * 0.04;
  const dim = dimAfter !== undefined ? 1 - 0.55 * p(T, dimAfter, 0.25) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${drift})`, display: "flex", alignItems: "center", gap: size * 0.08, whiteSpace: "nowrap", opacity: o * dim, direction: rtl ? "rtl" : "ltr" }}>
      {parts.map(([t, col, font], j) => {
        const e = outQ(p(T, at + j * gap, 0.2));
        const isFa = font === "fa";
        return (
          <span key={j} style={{ fontFamily: isFa ? FA : LAT, fontSize: isFa ? size * 0.8 : size, lineHeight: 1.1, color: col ?? C.ink, letterSpacing: isFa ? 0 : -size * 0.02, textShadow: SH,
            opacity: clamp(e * 1.6), filter: `blur(${(1 - e) * 14}px)`, transform: `translateY(${(1 - e) * 24}px) scale(${lerp(1.35, 1, e)})`, display: "inline-block" }}>{t}</span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ T: number; at: number; out?: number; text: string; fa?: string; y: number; x?: number; color?: string; size?: number }> = ({ T, at, out = 1e9, text, fa: faText, y, x = 540, color = C.ink, size = 40 }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.25));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 18}px)`, opacity: v, textAlign: "center" }}>
      <div style={{ fontFamily: LAT2, fontSize: size, letterSpacing: size * 0.16, color, textShadow: SH, whiteSpace: "nowrap", direction: "ltr", paddingLeft: size * 0.16 }}>{text}</div>
      <div style={{ height: 5, width: e * size * 3.2, background: C.red, margin: "10px auto 0", borderRadius: 3 }} />
      {faText ? <div style={{ fontFamily: FA, fontSize: size * 1.25, color: C.ink, direction: "rtl", marginTop: 12, textShadow: SH, whiteSpace: "nowrap" }}>{faText}</div> : null}
    </div>
  );
};

const Pointer: React.FC<{ T: number; at: number; out?: number; x1: number; y1: number; x2: number; y2: number; label: string; isFa?: boolean; size?: number; color?: string }> = ({
  T, at, out = 1e9, x1, y1, x2, y2, label, isFa = true, size = 54, color = C.ink,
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
        <circle cx={x1} cy={y1} r={10 * d} fill={color} />
        <circle cx={x1} cy={y1} r={10 + 22 * p(T, at, 0.5)} fill="none" stroke={color} strokeWidth={2.5} opacity={1 - p(T, at, 0.5)} />
        <polyline points={`${x1},${y1} ${mx},${y2} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
      </svg>
      <div style={{ position: "absolute", top: y2 - size * 1.35, left: right ? x2 - 6 : undefined, right: right ? undefined : 1080 - x2 - 6, fontFamily: isFa ? FA : LAT2, fontSize: size, color, whiteSpace: "nowrap", textShadow: SH,
        opacity: p(T, at + 0.18, 0.15), direction: isFa ? "rtl" : "ltr", transform: `translateY(${(1 - p(T, at + 0.18, 0.2)) * 10}px)` }}>{label}</div>
    </div>
  );
};

const Strike: React.FC<{ T: number; at: number; out?: number; x: number; y: number; w: number; rot?: number }> = ({ T, at, out = 1e9, x, y, w, rot = -14 }) => {
  const v = vis(T, at, out, 0.05);
  if (v <= 0) return null;
  const d = outQ(p(T, at, 0.14));
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w * d, height: 18, background: C.red, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%", boxShadow: "0 0 30px rgba(255,43,58,0.7)", opacity: v, borderRadius: 4 }} />;
};

const GLY = "ABCDEFGHKLMNPRSTUVXZ0123456789";
const Decode: React.FC<{ T: number; at: number; out?: number; text: string; y: number; size?: number; color?: string }> = ({ T, at, out = 1e9, text, y, size = 150, color = C.ink }) => {
  const v = vis(T, at, out, 0.08);
  if (v <= 0) return null;
  const n = Math.floor(T * 30);
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: "translate(-50%,-50%)", whiteSpace: "pre", direction: "ltr", opacity: v, fontFamily: LAT, fontSize: size, color, textShadow: SH }}>
      {text.split("").map((ch, j) => {
        const settle = at + 0.1 + j * 0.04;
        return <span key={j} style={{ color: T < settle ? "rgba(255,255,255,0.55)" : color }}>{T >= settle || ch === " " ? ch : GLY[Math.floor(random(`g${j}${n}`) * GLY.length)]}</span>;
      })}
    </div>
  );
};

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

// dark glass card used by most graphics
const card: React.CSSProperties = { background: "rgba(10,10,13,0.78)", border: "2px solid rgba(255,255,255,0.14)", borderRadius: 26, boxShadow: "0 30px 80px rgba(0,0,0,0.6)" };

// Iranian number plate: IR strip, «۲۰۶», letter, «امیر» in the province box
const Plate: React.FC<{ T: number; at: number; out?: number; y: number; name?: string; scale?: number }> = ({ T, at, out = 1e9, y, name = "امیر", scale = 1 }) => {
  const v = vis(T, at, out, 0.25);
  if (v <= 0) return null;
  const e = outBack(p(T, at, 0.4));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${e * scale}) rotate(${lerp(-6, -2, p(T, at, 0.6))}deg)`, opacity: v, display: "flex", direction: "ltr", height: 170, background: "#FAFAF6",
      border: "6px solid #111", borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.65)" }}>
      <div style={{ width: 66, background: "#1D4FB8", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: 14 }}>
        <div style={{ width: 40, height: 26, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, background: "#239f40" }} /><div style={{ flex: 1, background: "#fff" }} /><div style={{ flex: 1, background: "#da0000" }} />
        </div>
        <div style={{ fontFamily: LAT2, fontSize: 18, color: "#fff", marginTop: 6 }}>I.R.</div>
        <div style={{ fontFamily: LAT2, fontSize: 18, color: "#fff" }}>IRAN</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "0 30px", fontFamily: FA, fontSize: 112, color: "#111", direction: "rtl" }}>
        <span>{fa(206)}</span><span style={{ color: C.red }}>ب</span><span>{fa(1401)}</span>
      </div>
      <div style={{ borderLeft: "5px solid #111", width: 170, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FAB, fontSize: 34, color: "#111" }}>ایران</div>
        <div style={{ fontFamily: FA, fontSize: 64, color: C.red, lineHeight: 1.1 }}>{name}</div>
      </div>
    </div>
  );
};

// formula «هر امیری = ۲۰۶»
const Formula: React.FC<{ T: number; at: number; out: number; q?: boolean }> = ({ T, at, out, q }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = (k: number) => outQ(p(T, at + k * 0.12, 0.25));
  return (
    <div style={{ position: "absolute", left: 540, top: 300, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: 34, direction: "rtl", opacity: v, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: FA, fontSize: 150, color: C.ink, textShadow: SH, opacity: e(0), transform: `translateY(${(1 - e(0)) * 30}px)` }}>امیر</span>
      <span style={{ fontFamily: LAT, fontSize: 130, color: C.dim, opacity: e(1) }}>=</span>
      <span style={{ fontFamily: LAT, fontSize: 190, color: C.red, textShadow: SH, opacity: e(2), transform: `scale(${lerp(1.4, 1, e(2))})`, direction: "ltr" }}>206</span>
      {q ? <span style={{ fontFamily: LAT, fontSize: 170, color: C.ink, opacity: e(3), transform: `rotate(${lerp(30, 8, e(3))}deg)` }}>?</span> : null}
    </div>
  );
};

// sound rings from the exhaust («ضبطی که قبل از خودش می‌رسه»)
const Bass: React.FC<{ T: number; at: number; out: number; x: number; y: number }> = ({ T, at, out, x, y }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: v }}>
      {[0, 1, 2, 3].map((j) => {
        const k = ((T - at) * 1.6 + j / 4) % 1;
        return <circle key={j} cx={x} cy={y} r={60 + k * 520} fill="none" stroke={j % 2 ? C.red : C.ink} strokeWidth={10 * (1 - k)} opacity={(1 - k) * 0.85} />;
      })}
    </svg>
  );
};

// three race lights that never turn green
const Lights: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 540, top: 300, transform: "translate(-50%,-50%)", display: "flex", gap: 34, padding: "26px 40px", ...card, opacity: v }}>
      {[0, 1, 2, 3].map((j) => {
        const on = T > at + 0.12 + j * 0.16;
        return <div key={j} style={{ width: 92, height: 92, borderRadius: 46, background: on ? C.red : "#2a1214", boxShadow: on ? "0 0 40px rgba(255,43,58,0.9)" : "none" }} />;
      })}
    </div>
  );
};

// horsepower bars: rally 300 vs street 75
const HP: React.FC<{ T: number; at: number; at2: number; out: number }> = ({ T, at, at2, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const a = outQ(p(T, at, 0.6)), b = outQ(p(T, at2, 0.5));
  const row = (lbl: string, n: number, w: number, col: string, k: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 22, direction: "ltr", opacity: clamp(k * 3) }}>
      <div style={{ width: 230, fontFamily: LAT2, fontSize: 34, color: C.ink, letterSpacing: 4 }}>{lbl}</div>
      <div style={{ width: 640 * w * k, height: 64, background: col, borderRadius: 8, boxShadow: `0 0 30px ${col}66` }} />
      <div style={{ fontFamily: LAT, fontSize: 76, color: col }}>{Math.round(n * k)}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 40, top: 150, width: 1000, padding: "30px 30px", ...card, display: "flex", flexDirection: "column", gap: 24, opacity: v }}>
      <div style={{ fontFamily: LAT2, fontSize: 30, letterSpacing: 10, color: C.dim, direction: "ltr" }}>HORSEPOWER</div>
      {row("206 WRC", 300, 1, C.red, a)}
      {row("206 TIP 2", 75, 0.25, C.ink, b)}
    </div>
  );
};

// spec rows: Latin token — Persian meaning
const Rows: React.FC<{ T: number; out: number; rows: [string, string, number][]; y?: number; col?: string }> = ({ T, out, rows, y = 150, col = C.red }) => (
  <>
    {rows.map(([tok, faText, at], j) => {
      const v = vis(T, at, out);
      if (v <= 0) return null;
      const e = outQ(p(T, at, 0.25));
      return (
        <div key={tok + j} style={{ position: "absolute", left: 540, top: y + j * 116, transform: `translate(-50%,0) translateX(${(1 - e) * -60}px)`, opacity: v, display: "flex", alignItems: "center", gap: 24, direction: "ltr", whiteSpace: "nowrap",
          background: "rgba(6,6,8,0.7)", borderRadius: 14, padding: "4px 28px 8px", borderLeft: `7px solid ${col}` }}>
          <span style={{ fontFamily: LAT, fontSize: 68, color: col, textShadow: SH }}>{tok}</span>
          <span style={{ width: 50 * e, height: 4, background: "rgba(255,255,255,0.8)" }} />
          <span style={{ fontFamily: FA, fontSize: 54, color: C.ink, direction: "rtl", textShadow: SH }}>{faText}</span>
        </div>
      );
    })}
  </>
);

// three Persian chips (ساده · کم‌مصرف · قطعه همه‌جا)
const Chips: React.FC<{ T: number; out: number; items: [string, number][]; y: number }> = ({ T, out, items, y }) => (
  <div style={{ position: "absolute", left: 540, top: y, transform: "translate(-50%,0)", display: "flex", gap: 18, direction: "rtl" }}>
    {items.map(([t, at], j) => {
      const v = vis(T, at, out);
      const e = outBack(p(T, at, 0.3));
      return <div key={j} style={{ opacity: v, transform: `scale(${e})`, fontFamily: FA, fontSize: 46, color: C.inkD, background: C.ink, borderRadius: 40, padding: "6px 30px 12px", whiteSpace: "nowrap", boxShadow: SH }}>{t}</div>;
    })}
  </div>
);

// speed camera HUD
const Radar: React.FC<{ T: number; at: number; out: number; hot: number }> = ({ T, at, out, hot }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const n = Math.floor(T * 30);
  const sp = Math.round(lerp(40, 148, outQ(p(T, at, 1.6))) + (random(`sp${n}`) - 0.5) * 3);
  const rec = Math.floor(T * 2) % 2 === 0;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} fill="none" stroke={C.ink} strokeWidth={6}>
        <path d="M70 590 V520 H140" />
        <path d="M1010 590 V520 H940" /><path d="M70 1150 V1220 H140" /><path d="M1010 1150 V1220 H940" />
      </svg>
      <div style={{ position: "absolute", left: 90, top: 440, display: "flex", alignItems: "center", gap: 14, direction: "ltr" }}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: rec ? C.red : "transparent", border: `3px solid ${C.red}` }} />
        <div style={{ fontFamily: LAT2, fontSize: 34, color: C.ink, letterSpacing: 6 }}>SPEED CAM · TEHRAN</div>
      </div>
      <div style={{ position: "absolute", right: 80, top: 1240, direction: "ltr", textAlign: "right", ...card, padding: "8px 26px" }}>
        <span style={{ fontFamily: LAT, fontSize: 96, color: T > hot ? C.red : C.ink }}>{sp}</span>
        <span style={{ fontFamily: LAT2, fontSize: 34, color: C.dim, marginLeft: 10 }}>KM/H</span>
      </div>
    </div>
  );
};

// Persian headline block + small source line
const Head: React.FC<{ T: number; at: number; out: number; text: string; src?: string; y?: number; col?: string; size?: number }> = ({ T, at, out, text, src, y = 300, col = C.red, size = 92 }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.3));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 26}px)`, opacity: v, textAlign: "center", width: 1000 }}>
      <div style={{ fontFamily: FA, fontSize: size, color: col, lineHeight: 1.25, direction: "rtl", textShadow: SH }}>{text}</div>
      {src ? <div style={{ fontFamily: FAB, fontSize: 34, color: C.dim, direction: "rtl", marginTop: 10 }}>{src}</div> : null}
    </div>
  );
};

// parking sign
const Park: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outBack(p(T, at, 0.35));
  return (
    <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) scale(${e})`, opacity: v, display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ width: 210, height: 210, background: "#1F5FD6", border: "10px solid #fff", borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LAT, fontSize: 170, color: "#fff", boxShadow: SH }}>P</div>
      <div style={{ ...card, padding: "6px 26px", direction: "ltr" }}>
        <span style={{ fontFamily: LAT, fontSize: 96, color: C.ink }}>12</span><span style={{ fontFamily: LAT2, fontSize: 32, color: C.dim, marginLeft: 8 }}>KM/H</span>
      </div>
    </div>
  );
};

// thought bubble «تیپ ۵»
const Dream: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out, 0.4);
  if (v <= 0) return null;
  const bob = Math.sin((T - at) * 2.4) * 8;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(160,190,255,0.22), transparent 70%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 540, top: 330 + bob, transform: "translate(-50%,-50%)", background: "rgba(255,255,255,0.94)", borderRadius: 120, padding: "26px 70px 34px", boxShadow: "0 0 80px rgba(170,200,255,0.6)", direction: "rtl", textAlign: "center" }}>
        <div style={{ fontFamily: FA, fontSize: 92, color: C.inkD, lineHeight: 1.1 }}>تیپ ۵ …</div>
      </div>
      {[0, 1, 2].map((j) => <div key={j} style={{ position: "absolute", left: 610 + j * 34, top: 470 + j * 50 + bob, width: 46 - j * 12, height: 46 - j * 12, borderRadius: 30, background: "rgba(255,255,255,0.9)" }} />)}
    </div>
  );
};

// automatic gear selector that «thinks» before every gear
const Gear: React.FC<{ T: number; at: number; think: number; out: number }> = ({ T, at, think, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const dots = T > think ? ".".repeat(1 + (Math.floor((T - think) * 4) % 3)) : "";
  const active = T < think ? "N" : T < think + 1.0 ? "N" : "D";
  return (
    <div style={{ position: "absolute", left: 540, top: 430, transform: "translate(-50%,-50%)", opacity: v, display: "flex", alignItems: "center", gap: 36, direction: "ltr" }}>
      <div style={{ ...card, padding: "18px 26px", display: "flex", flexDirection: "column", gap: 4 }}>
        {["P", "R", "N", "D"].map((g) => (
          <div key={g} style={{ fontFamily: LAT, fontSize: 70, lineHeight: 1.05, color: g === active ? (g === "D" ? C.red : C.ink) : "rgba(255,255,255,0.25)", textShadow: g === active ? "0 0 24px rgba(255,255,255,0.6)" : "none" }}>{g}</div>
        ))}
      </div>
      <div style={{ fontFamily: LAT, fontSize: 130, color: C.ink, width: 200, textShadow: SH }}>{dots}</div>
    </div>
  );
};

// chrome «V8» badge
const Badge: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outBack(p(T, at, 0.35));
  const sheen = ((T - at) * 0.6) % 1;
  return (
    <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) scale(${e})`, opacity: v, fontFamily: LAT, fontSize: 280, lineHeight: 1, direction: "ltr",
      backgroundImage: `linear-gradient(100deg, #8a8f99 0%, #f4f6fa ${20 + sheen * 60}%, #6d727c ${35 + sheen * 60}%, #c9ced6 100%)`, WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.7))" }}>V8</div>
  );
};

// Instagram-like poll
const Poll: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const opts: [string, number][] = [["تیپ ۲", 0.46], ["تیپ ۵", 0.27], ["تیپ ۶", 0.1], ["صندوق‌دار", 0.17]];
  return (
    <div style={{ position: "absolute", left: 90, top: 330, width: 900, background: "#fff", borderRadius: 34, padding: "34px 40px", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", opacity: v,
      transform: `scale(${outBack(p(T, at, 0.35))})`, direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 56, color: C.inkD, textAlign: "center", marginBottom: 24 }}>ماشین اولت کدوم بود؟</div>
      {opts.map(([t, w], j) => {
        const k = outQ(p(T, at + 0.5 + j * 0.12, 0.6));
        return (
          <div key={t} style={{ position: "relative", height: 86, borderRadius: 20, background: "#EFEFF2", marginBottom: 16, overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${w * 100 * k}%`, background: j === 0 ? "linear-gradient(90deg,#ff2b3a,#ff6a4a)" : "#d7d7de" }} />
            <div style={{ position: "absolute", right: 26, top: 8, fontFamily: FA, fontSize: 48, color: j === 0 ? "#fff" : C.inkD }}>{t}</div>
            <div style={{ position: "absolute", left: 26, top: 12, fontFamily: LAT2, fontSize: 44, color: C.inkD, direction: "ltr" }}>{Math.round(w * 100 * k)}%</div>
          </div>
        );
      })}
    </div>
  );
};

// route Iran → Russia → Finland
const MapRoute: React.FC<{ T: number; at: number; out: number; ru: number; fi: number; sale: number }> = ({ T, at, out, ru, fi, sale }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const P = { ir: [720, 1180], ru: [620, 640], fi: [330, 380] };
  const k1 = outQ(p(T, ru - 0.4, 0.9)), k2 = outQ(p(T, fi - 0.4, 0.9));
  const at1 = [lerp(P.ir[0], P.ru[0], k1), lerp(P.ir[1], P.ru[1], k1)];
  const car = k2 > 0 ? [lerp(P.ru[0], P.fi[0], k2), lerp(P.ru[1], P.fi[1], k2)] : at1;
  const node = (q: number[], name: string, faName: string, t: number, col: string) => {
    const e = outBack(p(T, t, 0.35));
    return (
      <div style={{ position: "absolute", left: q[0], top: q[1], transform: `translate(-50%,-50%) scale(${e})` }}>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: col, boxShadow: `0 0 0 ${10 + 8 * Math.sin(T * 5)}px ${col}33` }} />
        <div style={{ position: "absolute", left: 50, top: -26, whiteSpace: "nowrap" }}>
          <div style={{ fontFamily: LAT2, fontSize: 30, color: C.dim, letterSpacing: 6, direction: "ltr" }}>{name}</div>
          <div style={{ fontFamily: FA, fontSize: 60, color: C.ink, direction: "rtl", textShadow: SH }}>{faName}</div>
        </div>
      </div>
    );
  };
  const se = outBack(p(T, sale, 0.35));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 22 }).map((_, j) => <line key={`h${j}`} x1={0} x2={1080} y1={j * 90} y2={j * 90} stroke="rgba(255,255,255,0.05)" />)}
        {Array.from({ length: 13 }).map((_, j) => <line key={`v${j}`} y1={0} y2={1920} x1={j * 90} x2={j * 90} stroke="rgba(255,255,255,0.05)" />)}
        <path d={`M${P.ir[0]} ${P.ir[1]} Q 780 900 ${P.ru[0]} ${P.ru[1]}`} stroke={C.red} strokeWidth={8} fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - k1)} strokeLinecap="round" />
        <path d={`M${P.ru[0]} ${P.ru[1]} Q 470 420 ${P.fi[0]} ${P.fi[1]}`} stroke={C.red} strokeWidth={8} fill="none" strokeDasharray="900" strokeDashoffset={900 * (1 - k2)} strokeLinecap="round" />
      </svg>
      {node(P.ir, "IRAN", "ایران", at, C.ink)}
      {node(P.ru, "RUSSIA", "روسیه", ru, C.ink)}
      {node(P.fi, "FINLAND", "فنلاند", fi, C.red)}
      <div style={{ position: "absolute", left: car[0], top: car[1], transform: "translate(-50%,-50%)", fontFamily: LAT, fontSize: 40, color: C.inkD, background: C.ink, borderRadius: 12, padding: "2px 14px", boxShadow: SH }}>206</div>
      {T > sale ? (
        <div style={{ position: "absolute", left: 250, top: 160, transform: `scale(${se}) rotate(-8deg)`, background: C.gold, color: C.inkD, fontFamily: FA, fontSize: 64, padding: "8px 34px 16px", borderRadius: 14, boxShadow: SH, direction: "rtl" }}>
          آگهی فروش · <span style={{ fontFamily: LAT }}>€</span>
        </div>
      ) : null}
    </div>
  );
};

// quote card for the American headline
const Quote: React.FC<{ T: number; at: number; fa: number; out: number }> = ({ T, at, fa: faAt, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.35)), f = outQ(p(T, faAt, 0.3));
  return (
    <div style={{ position: "absolute", left: 70, top: 330, width: 940, opacity: v, transform: `translateY(${(1 - e) * 40}px) rotate(-1.5deg)` }}>
      <div style={{ background: C.paper, borderRadius: 10, padding: "40px 46px", boxShadow: "0 40px 100px rgba(0,0,0,0.65)" }}>
        <div style={{ fontFamily: LAT2, fontSize: 26, letterSpacing: 6, color: "#8b8378", direction: "ltr" }}>HEADLINE · THE AUTOPIAN</div>
        <div style={{ fontFamily: LAT, fontSize: 70, lineHeight: 1.05, color: C.inkD, marginTop: 16, direction: "ltr" }}>“The most sanctionable vehicle imaginable”</div>
        <div style={{ height: 6, width: 300 * f, background: C.red, margin: "26px 0 18px" }} />
        <div style={{ fontFamily: FA, fontSize: 76, color: C.red, direction: "rtl", opacity: f }}>«تحریمی‌ترین ماشینِ دنیا»</div>
      </div>
    </div>
  );
};

// passport stamps
const Stamps: React.FC<{ T: number; out: number; items: [string, string, number, number, number, number][] }> = ({ T, out, items }) => (
  <>
    {items.map(([t, sub, at, x, y, rot], j) => {
      const v = vis(T, at, out, 0.05);
      if (v <= 0) return null;
      const e = p(T, at, 0.12);
      return (
        <div key={j} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(1.8, 1, outQ(e))})`, opacity: v * 0.92, border: `7px solid ${C.red}`, borderRadius: 20,
          padding: "6px 26px", color: C.red, textAlign: "center", mixBlendMode: "normal", background: "rgba(255,255,255,0.06)" }}>
          <div style={{ fontFamily: LAT, fontSize: 64, letterSpacing: 4, direction: "ltr" }}>{t}</div>
          <div style={{ fontFamily: LAT2, fontSize: 26, letterSpacing: 4, direction: "ltr" }}>{sub}</div>
        </div>
      );
    })}
  </>
);

// production timeline FRANCE 2012 → IRAN 2023
const Years: React.FC<{ T: number; at: number; at2: number; out: number }> = ({ T, at, at2, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const a = outQ(p(T, at, 0.4)), b = outQ(p(T, at2, 1.0));
  return (
    <div style={{ position: "absolute", left: 60, top: 170, width: 960, opacity: v, direction: "ltr" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: a }}>
        <div style={{ display: "flex", width: 60, height: 40 }}><div style={{ flex: 1, background: "#0055A4" }} /><div style={{ flex: 1, background: "#fff" }} /><div style={{ flex: 1, background: "#EF4135" }} /></div>
        <div style={{ fontFamily: LAT2, fontSize: 40, color: C.ink, letterSpacing: 6 }}>FRANCE</div>
        <div style={{ fontFamily: LAT, fontSize: 92, color: C.ink, marginLeft: "auto" }}>2012</div>
      </div>
      <div style={{ height: 10, width: 960 * b, background: `linear-gradient(90deg, ${C.ink}, ${C.red})`, margin: "18px 0", borderRadius: 5 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: clamp(b * 2) }}>
        <div style={{ display: "flex", flexDirection: "column", width: 60, height: 40 }}><div style={{ flex: 1, background: "#239f40" }} /><div style={{ flex: 1, background: "#fff" }} /><div style={{ flex: 1, background: "#da0000" }} /></div>
        <div style={{ fontFamily: LAT2, fontSize: 40, color: C.ink, letterSpacing: 6 }}>IRAN</div>
        <div style={{ fontFamily: FA, fontSize: 60, color: C.red, marginLeft: 20 }}>+۱۰ سال</div>
        <div style={{ fontFamily: LAT, fontSize: 92, color: C.red, marginLeft: "auto" }}>2023</div>
      </div>
    </div>
  );
};

// end-of-production card «۲۴ بهمن ۱۴۰۱»
const Goodbye: React.FC<{ T: number; at: number; stamp: number; out: number }> = ({ T, at, stamp, out }) => {
  const v = vis(T, at, out, 0.5);
  if (v <= 0) return null;
  const s = p(T, stamp, 0.14);
  return (
    <div style={{ position: "absolute", left: 540, top: 330, transform: "translate(-50%,-50%)", opacity: v, textAlign: "center" }}>
      <div style={{ fontFamily: FA, fontSize: 120, color: C.ink, direction: "rtl", textShadow: SH, whiteSpace: "nowrap" }}>۲۴ بهمن ۱۴۰۱</div>
      {T > stamp ? (
        <div style={{ display: "inline-block", marginTop: 12, border: `8px solid ${C.red}`, borderRadius: 16, padding: "4px 40px 14px", fontFamily: FA, fontSize: 80, color: C.red, transform: `rotate(-7deg) scale(${lerp(1.7, 1, outQ(s))})`, opacity: s }}>
          پایان تولید
        </div>
      ) : null}
    </div>
  );
};

// «فروشی» sign on the window
const ForSale: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outBack(p(T, at, 0.4));
  return (
    <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) rotate(${lerp(-12, -4, e)}deg) scale(${e})`, opacity: v, background: "#FFF6D8", border: `10px solid ${C.red}`, borderRadius: 12, padding: "10px 60px 22px", textAlign: "center", boxShadow: SH }}>
      <div style={{ fontFamily: FA, fontSize: 130, color: C.red, lineHeight: 1.2 }}>فروشی</div>
      <div style={{ fontFamily: FAB, fontSize: 46, color: C.inkD, direction: "ltr" }}>۰۹۱۲ ••• •• ••</div>
    </div>
  );
};

// sale contract: buyer's name types in, red seal
const Contract: React.FC<{ T: number; at: number; name: number; out: number }> = ({ T, at, name, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.4));
  const nm = outQ(p(T, name, 0.18));
  const seal = p(T, name + 0.12, 0.14);
  const line = (k: string, val: React.ReactNode) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 24, borderBottom: "3px dashed #b9ad97", padding: "18px 0", direction: "rtl" }}>
      <div style={{ fontFamily: FAB, fontSize: 46, color: "#7a705f", width: 220 }}>{k}</div>
      <div style={{ fontFamily: FA, fontSize: 64, color: C.inkD }}>{val}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 90, top: 280, width: 900, opacity: v, transform: `translateY(${(1 - e) * 60}px) rotate(1.2deg)` }}>
      <div style={{ background: C.paper, borderRadius: 8, padding: "44px 56px 60px", boxShadow: "0 50px 120px rgba(0,0,0,0.7)", position: "relative" }}>
        <div style={{ fontFamily: FA, fontSize: 84, color: C.inkD, textAlign: "center", direction: "rtl" }}>قولنامه</div>
        <div style={{ fontFamily: LAT2, fontSize: 26, letterSpacing: 6, color: "#8b8378", textAlign: "center", direction: "ltr", marginBottom: 14 }}>PEUGEOT 206 · TIP 2</div>
        {line("فروشنده:", "رفیقم")}
        {line("خریدار:", <span style={{ display: "inline-block", color: C.red, fontSize: 96, opacity: nm, transform: `scale(${lerp(1.6, 1, nm)})` }}>امیر</span>)}
        {T > name + 0.12 ? (
          <div style={{ position: "absolute", left: 60, bottom: 40, width: 190, height: 190, borderRadius: 95, border: `9px solid ${C.red}`, display: "flex", alignItems: "center", justifyContent: "center",
            transform: `rotate(-14deg) scale(${lerp(1.8, 1, outQ(seal))})`, opacity: seal * 0.9, fontFamily: FA, fontSize: 40, color: C.red, whiteSpace: "nowrap" }}>
            فروخته شد
          </div>
        ) : null}
      </div>
    </div>
  );
};

// keys passed from Amir to Amir
const Chain: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 540, top: 320, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: 18, direction: "rtl", opacity: v }}>
      {["امیر", "امیر", "امیر"].map((t, j) => {
        const e = outBack(p(T, at + j * 0.28, 0.3));
        return (
          <React.Fragment key={j}>
            {j > 0 ? <div style={{ fontFamily: LAT, fontSize: 70, color: C.red, opacity: clamp(e), transform: "scaleX(-1)" }}>→</div> : null}
            <div style={{ ...card, padding: "6px 30px 16px", fontFamily: FA, fontSize: 70, color: C.ink, transform: `scale(${e})`, opacity: clamp(e) }}>{t}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// tag a friend chip + tap
const TagUI: React.FC<{ T: number; at: number; out: number }> = ({ T, at, out }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outBack(p(T, at, 0.35));
  const tap = p(T, at + 0.9, 0.3);
  return (
    <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) scale(${e * (1 - 0.06 * Math.sin(tap * Math.PI))})`, opacity: v, background: "#fff", borderRadius: 60, padding: "16px 50px 24px", display: "flex", alignItems: "center", gap: 22, boxShadow: SH }}>
      <span style={{ fontFamily: LAT, fontSize: 80, color: C.red }}>@</span>
      <span style={{ fontFamily: FA, fontSize: 64, color: C.inkD, direction: "rtl", whiteSpace: "nowrap" }}>رفیقت که ۲۰۶ داره</span>
    </div>
  );
};

const Follow: React.FC<{ T: number; at: number; at2: number }> = ({ T, at, at2 }) => {
  if (T < at) return null;
  const e = outBack(p(T, at, 0.35)), f = outBack(p(T, at2, 0.35));
  const pressed = T > at2 + 0.7;
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 250, transform: `scale(${e})`, transformOrigin: "0 100%", background: "#fff", borderRadius: "40px 40px 40px 6px", padding: "18px 40px 26px", boxShadow: SH, direction: "rtl" }}>
        <div style={{ fontFamily: FA, fontSize: 62, color: C.inkD }}>ماشین بعدی چی باشه؟ 👇</div>
      </div>
      {T > at2 ? (
        <div style={{ position: "absolute", left: 540, top: 560, transform: `translate(-50%,-50%) scale(${f})`, background: pressed ? "#2a2a30" : "#0095F6", borderRadius: 22, padding: "14px 80px 22px", fontFamily: FA, fontSize: 64, color: "#fff", boxShadow: SH }}>
          {pressed ? "دنبال می‌کنید ✓" : "دنبال کردن"}
        </div>
      ) : null}
    </>
  );
};

// ---------- captions (word by word, keyword red, progress line above) ----------
type CapW = { w: string; kw: boolean; s: number; e: number };
type Cap = { words: CapW[]; s: number; e: number };
const CAP: Cap[] = CAPS as Cap[];
const isLat = (w: string) => /^[A-Za-z0-9 .،؛؟:!?-]+$/.test(w);
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const i = CAP.findIndex((c, j) => T >= c.s - 0.05 && T < (j + 1 < CAP.length ? CAP[j + 1].s - 0.05 : c.e + 0.6));
  if (i < 0) return null;
  const c = CAP[i];
  const end = i + 1 < CAP.length ? CAP[i + 1].s : c.e + 0.6;
  const prog = clamp((T - c.s) / (end - c.s));
  const e = outQ(p(T, c.s - 0.05, 0.12));
  return (
    <div style={{ position: "absolute", left: 540, top: 1350, transform: `translate(-50%,0) scale(${lerp(0.92, 1, e)})`, opacity: e, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ width: 300, height: 5, background: "rgba(255,255,255,0.85)", borderRadius: 3, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, height: 5, width: 300 * prog, background: C.red }} />
      </div>
      <div style={{ direction: "rtl", background: "rgba(8,8,10,0.82)", borderRadius: 12, padding: "8px 24px 14px", display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", maxWidth: 900 }}>
        {c.words.map((w, j) => {
          const on = T >= w.s - 0.04;
          const we = outQ(p(T, w.s - 0.04, 0.1));
          const raw = w.w;
          const latin = isLat(raw);
          return (
            <span key={j} style={{ opacity: on ? 1 : 0.36, transform: `scale(${on ? lerp(0.9, 1, we) : 0.96})`, display: "inline-block", lineHeight: 1.35, color: w.kw ? C.red : C.ink,
              fontFamily: latin ? LAT2 : FA, fontSize: latin ? 50 : 56, direction: latin ? "ltr" : "rtl", unicodeBidi: "isolate" }}>{raw}</span>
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

// source credit for third-party film
const Credit: React.FC<{ T: number; at: number; out: number; text: string }> = ({ T, at, out, text }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  return <div style={{ position: "absolute", left: 40, top: 1250, fontFamily: LAT2, fontSize: 22, letterSpacing: 3, color: "rgba(255,255,255,0.6)", direction: "ltr", opacity: v }}>{text}</div>;
};

// ---------- the overlay score (word times from src/v06/vo.json) ----------
const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    {/* 0 · hook: هر امیری… یه ۲۰۶ داره */}
    <Tag T={T} at={0.0} out={2.65} text="UNWRITTEN RULE" fa="قانونِ نانوشته" y={200} size={44} />
    <Formula T={T} at={2.69} out={4.8} />
    {/* 1 · چرا؟ → رفیقم */}
    <Code T={T} at={4.84} out={6.8} parts={[["?", C.red]]} size={320} y={330} />
    <Pointer T={T} at={7.76} out={8.85} x1={560} y1={760} x2={300} y2={360} label="رفیقم" size={70} />
    {/* 2 · tip 2, rims, tint, stereo */}
    <Tag T={T} at={10.02} out={10.9} text="TIP 2" fa="۲۰۶ تیپ ۲" y={230} size={46} />
    <Pointer T={T} at={10.96} out={11.85} x1={640} y1={780} x2={300} y2={380} label="رینگ اسپرت" />
    <Pointer T={T} at={11.89} out={12.85} x1={620} y1={640} x2={360} y2={380} label="شیشه دودی" />
    <Bass T={T} at={13.0} out={14.95} x={300} y={1000} />
    <Tag T={T} at={13.0} out={14.95} text="SUBWOOFER" fa="ضبط" y={230} size={42} />
    {/* 3 · «این ۲۰۶ـه» */}
    <Code T={T} at={16.6} out={17.55} parts={[["206", C.red]]} size={300} y={330} />
    {/* 4 · «رالیه» */}
    <Decode T={T} at={19.05} out={20.1} text="RALLY CAR" y={330} size={150} />
    <Lights T={T} at={20.14} out={21.3} />
    {/* 5 · three titles in a row */}
    <Credit T={T} at={21.36} out={27.3} text="FILM: WRC · RALLY FINLAND 2002 · PEUGEOT 206 WRC" />
    <Code T={T} at={24.33} out={25.6} parts={[["2000"], ["2001"], ["2002", C.red]]} size={94} y={300} gap={0.12} />
    <Tag T={T} at={25.62} out={27.3} text="WORLD RALLY CHAMPION" fa="قهرمان جهان" y={210} size={40} color={C.gold} />
    {/* 6 · 300 vs 75 */}
    <HP T={T} at={29.89} at2={31.5} out={32.7} />
    {/* 7 · tip 2 spec */}
    <Rows T={T} out={38.75} rows={[["TU3", "موتور", 33.36], ["1400cc", "حجم", 34.24], ["8V", "سوپاپ", 35.47]]} />
    <Chips T={T} out={38.75} y={1180} items={[["ساده", 36.22], ["کم‌مصرف", 36.78], ["قطعه همه‌جا", 37.41]]} />
    {/* 8 · police */}
    <Radar T={T} at={40.67} out={45.1} hot={41.6} />
    <Head T={T} at={41.58} out={45.1} text="بیشترین سرعتِ غیرمجاز پایتخت" src="به گفته‌ی پلیس راهور تهران" y={260} size={78} />
    {/* 9 · parking */}
    <Park T={T} at={46.15} out={47.1} />
    {/* 10 · tip 5 + dream */}
    <Rows T={T} out={50.7} rows={[["TIP 5", "تیپ ۵", 47.16], ["TU5 · 16V", "موتور", 47.94], ["100+ HP", "قدرت", 49.33]]} />
    <Dream T={T} at={51.44} out={53.75} />
    {/* 11 · automatic */}
    <Tag T={T} at={53.81} out={56.2} text="TIP 6 · AUTO" fa="گیربکس اتومات" y={200} size={44} />
    <Gear T={T} at={56.3} think={57.58} out={59.15} />
    {/* 12 · «V8» */}
    <Badge T={T} at={60.11} out={62.6} />
    <Strike T={T} at={60.8} out={62.6} x={540} y={320} w={520} />
    <Code T={T} at={61.4} out={62.6} parts={[["4", C.red], ["CYL"]]} size={110} y={520} />
    <Head T={T} at={62.67} out={64.4} text="«V8» فقط اسم تیپه" y={300} col={C.ink} size={96} />
    {/* 13 · poll */}
    <Poll T={T} at={64.51} out={66.45} />
    {/* 14 · Finland */}
    <MapRoute T={T} at={66.55} out={73.45} ru={70.84} fi={71.62} sale={72.36} />
    {/* 15 · headline */}
    <Quote T={T} at={73.62} fa={75.14} out={76.95} />
    {/* 16 · passport */}
    <Stamps T={T} out={80.35} items={[["IRAN", "EXIT · 1404", 77.55, 360, 420, -12], ["RUSSIA", "ENTRY", 78.27, 720, 560, 9], ["FINLAND", "HELSINKI", 78.93, 470, 1120, -6]]} />
    {/* 17 · France → Iran */}
    <Years T={T} at={81.24} at2={84.18} out={85.7} />
    {/* 18 · goodbye */}
    <Goodbye T={T} at={86.0} stamp={88.47} out={90.7} />
    {/* 19 · the unwritten law? */}
    <Formula T={T} at={91.09} out={94.6} q />
    {/* 20 · sold */}
    <ForSale T={T} at={96.2} out={96.95} />
    {/* 21 · «اسمش امیر بود» */}
    <Contract T={T} at={97.06} name={98.27} out={98.95} />
    {/* 22 · hand to hand */}
    <Chain T={T} at={100.84} out={102.05} />
    {/* 23 · loop: the plate */}
    <Plate T={T} at={103.5} out={104.35} y={330} />
    {/* 24–25 · CTA */}
    <TagUI T={T} at={104.4} out={106.6} />
    <Follow T={T} at={106.69} at2={108.73} />
    <Glitch T={T} at={19.0} dur={0.25} />
    <Glitch T={T} at={45.15} dur={0.2} />
    <Glitch T={T} at={66.45} dur={0.2} />
  </>
);

export const V06Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V06_FPS;
  const [ax, ay] = shake(T, 13.0, 14, 0.5, 3);   // stereo bass
  const [bx, by] = shake(T, 19.05, 18, 0.4, 5);  // rally smash
  const [cx, cy] = shake(T, 98.27, 24, 0.5, 7);  // «امیر»
  const [dx, dy] = shake(T, 24.33, 8, 0.3, 9);
  return (
    <AbsoluteFill style={{ background: "#050506", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${ax + bx + cx + dx}px, ${ay + by + cy + dy}px)` }}>
        <Footage T={T} />
        <Overlays T={T} />
      </AbsoluteFill>
      <Captions T={T} />
      <Grain T={T} />
    </AbsoluteFill>
  );
};
export const V06Look: React.FC = () => <V06Video times={V06_LOOK} />;
