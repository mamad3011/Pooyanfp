// Omitted (@OmittedHQ) · Video 43 ("The Secret Flood China Hid for 30 Years" · Banqiao Dam, 1975) — brand kit.
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, Easing, staticFile, random } from "remotion";
import vo from "./vo.json";
import geo from "./geo.json";

export const FPS = 30;
export const TOTAL_SEC = vo.total;
export const TOTAL = Math.ceil(vo.total * FPS);

// ---------- timing ----------
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'-]/g, "");
export const S = (n: number) => vo.segs[n - 1]?.start ?? vo.total + 30 + n * 10;
export const E = (n: number) => vo.segs[n - 1]?.end ?? vo.total + 36 + n * 10;
const lineText: Record<number, string> = {};
for (const w of vo.words) lineText[w.line] = (lineText[w.line] ? lineText[w.line] + " " : "") + w.w;
export const N = (prefix: string): number => {
  const p = norm(prefix.split(" ").join(""));
  for (const k of Object.keys(lineText)) if (norm(lineText[+k].split(" ").join("")).startsWith(p)) return +k;
  return -1;
};
export const missing: string[] = [];
const strip = (s: string) => s.replace(/[^A-Za-z0-9'-]/g, "");
const find = (n: number, word: string) => {
  const exact = vo.words.filter((w) => w.line === n && strip(w.w) === strip(word));
  return exact.length ? exact : vo.words.filter((w) => w.line === n && norm(w.w) === norm(word));
};
export const W = (n: number, word: string, k = 0): number => {
  const ws = find(n, word);
  if (!ws[k]) {
    missing.push(`${n}:${word}:${k}`);
    return S(n);
  }
  return ws[k].s;
};
export const WE = (n: number, word: string, k = 0): number => {
  const ws = find(n, word);
  return ws[k] ? ws[k].e : E(n);
};

// ---------- brand ----------
export const C = {
  bg: "#0a101c",
  bg2: "#111a2b",
  cream: "#efe6d2",
  cream2: "#b8ad96",
  dim: "rgba(239,230,210,0.55)",
  rule: "rgba(239,230,210,0.22)",
  red: "#e62117",
  redSoft: "#c8372d",
  redInk: "rgba(176,30,24,0.9)",
  paper: "#e9dcc0",
};
export const SERIF = "LibreBaskerville";
export const SERIF_I = "LibreBaskervilleItalic";
export const SANS = "InterV43";
export const COND = "OswaldV43";

const fontHandle = typeof window !== "undefined" ? delayRender("v43 fonts") : null;
if (typeof window !== "undefined") {
  const faces: [string, string, FontFaceDescriptors?][] = [
    [SERIF, "fonts/LibreBaskerville.ttf", { weight: "400 700" }],
    [SERIF_I, "fonts/LibreBaskerville-Italic.ttf", { weight: "400 700" }],
    [SANS, "fonts/Inter.ttf", { weight: "100 900" }],
    [COND, "fonts/Oswald.ttf", { weight: "200 700" }],
  ];
  Promise.all(
    faces.map(([fam, file, d]) => new FontFace(fam, `url('${staticFile(file)}') format('truetype')`, d).load().then((f) => document.fonts.add(f))),
  )
    .then(() => fontHandle !== null && continueRender(fontHandle))
    .catch((e) => {
      console.error(e);
      if (fontHandle !== null) continueRender(fontHandle);
    });
}

// ---------- easing ----------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIO = Easing.bezier(0.45, 0, 0.25, 1);
export const ramp = (T: number, a: number, d = 0.6, e = ease) => e(clamp01((T - a) / d));
export const inOut = (T: number, a: number, b: number, di = 0.5, d0 = 0.5) => Math.min(ramp(T, a, di), 1 - ramp(T, b - d0, d0, easeIO));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const wob = (t: number, seed: number) => Math.sin(t * 1.7 + seed) * 0.5 + Math.sin(t * 3.1 + seed * 2.3) * 0.3 + Math.sin(t * 7.3 + seed * 0.7) * 0.2;

export const FilmLook: React.FC<{ frame: number; strength?: number }> = ({ frame, strength = 1 }) => {
  const t = frame / 30;
  const flick = (0.04 + 0.03 * wob(t * 6, 3)) * strength;
  const scratches = [0, 1].map((i) => {
    const life = Math.floor(frame / (16 + i * 11));
    const on = random(`sc43-${i}-${life}`) < 0.45;
    return on ? { x: random(`sx43-${i}-${life}`) * 1920, o: 0.06 + random(`so43-${i}-${life}`) * 0.1 } : null;
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(10,12,18,${Math.max(0, flick)})` }} />
      {scratches.map((sc, i) => (sc ? <div key={i} style={{ position: "absolute", left: sc.x, top: 0, width: 1.5, height: 1080, background: `rgba(240,230,210,${sc.o * strength})` }} /> : null))}
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ frame: number; o?: number }> = ({ frame, o = 0.08 }) => {
  const i = Math.floor(frame / 2) % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o, mixBlendMode: "overlay" }}>
      <Img src={staticFile(`v43/grain/g${String(i + 1).padStart(2, "0")}.jpg`)} style={{ width: 1920, height: 1080 }} />
    </AbsoluteFill>
  );
};

// Soft vignette (half of V41's oval, owner lock 2026-11-28)
export const Vignette: React.FC<{ o?: number }> = ({ o = 0.7 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o, background: "radial-gradient(ellipse 82% 76% at 50% 48%, rgba(5,8,15,0) 60%, rgba(5,8,15,0.42) 88%, rgba(5,8,15,0.68) 100%)" }} />
);

export const Dust: React.FC<{ T: number; n?: number; o?: number }> = ({ T, n = 36, o = 0.45 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(`dx43-${i}`) * 1920, y0 = random(`dy43-${i}`) * 1080, sp = 6 + random(`ds43-${i}`) * 14;
      const y = (((y0 - T * sp) % 1080) + 1080) % 1080;
      const r = 1 + random(`dr43-${i}`) * 2.2;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(T * (0.6 + random(`dt43-${i}`)) + i));
      return <div key={i} style={{ position: "absolute", left: x + Math.sin(T * 0.3 + i) * 18, top: y, width: r, height: r, borderRadius: r, background: C.cream, opacity: tw * 0.5 }} />;
    })}
  </AbsoluteFill>
);

export const Kicker: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.cream2, size = 20, style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: "0.28em", textTransform: "uppercase", color, ...style }}>{children}</div>
);

export const Star: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({ size = 40, color = C.red, style }) => (
  <span style={{ fontFamily: SERIF, color, fontSize: size, lineHeight: 1, ...style }}>✱</span>
);

export const Tag: React.FC<{ T: number; at: number; until: number; children: React.ReactNode; top?: number; left?: boolean }> = ({ T, at, until, children, top, left }) => {
  const right = !left;
  const k = inOut(T, at, until, 0.5, 0.4);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        [right ? "right" : "left"]: 72,
        ...(top !== undefined ? { top } : { bottom: 52 }),
        maxWidth: 820,
        background: "rgba(10,16,28,0.78)",
        padding: "10px 18px",
        borderRadius: 4,
        opacity: k,
        transform: `translateX(${(right ? 1 : -1) * (1 - k) * 20}px)`,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ width: 8, height: 8, background: C.red, borderRadius: 8, flexShrink: 0 }} />
      <Kicker size={18} color={C.cream} style={{ letterSpacing: "0.18em", lineHeight: 1.4, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>
        {children}
      </Kicker>
    </div>
  );
};

export const Chapter: React.FC<{ T: number; at: number; n: string; title: string }> = ({ T, at, n, title }) => {
  const k = inOut(T, at, at + 4.8, 0.6, 0.6);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 72, top: 64, opacity: k, display: "flex", alignItems: "center", gap: 14, background: "rgba(10,16,28,0.72)", padding: "8px 16px", borderRadius: 4 }}>
      <span style={{ fontFamily: SERIF, color: C.red, fontSize: 24 }}>{n}</span>
      <div style={{ width: 32 * k, height: 1.5, background: C.cream2 }} />
      <Kicker size={17} color={C.cream} style={{ textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
        {title}
      </Kicker>
    </div>
  );
};

export type GeoKey = keyof typeof geo;
export type LL = [number, number];
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
export const proj = (g: GeoKey, ll: LL): [number, number, boolean] => {
  const p = geo[g];
  const [la, lo] = ll;
  const x = ((lo - p.lon0) / (p.lon1 - p.lon0)) * p.W;
  const y0 = merc(p.lat1), y1 = merc(p.lat0);
  const y = ((y0 - merc(la)) / (y0 - y1)) * p.H;
  return [x, y, x >= 0 && x <= p.W && y >= 0 && y <= p.H];
};

export { interpolate };
