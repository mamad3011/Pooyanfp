// Footnote America · Video 41 (Still Out There · The Lost H-Bomb Off Tybee Island) — brand kit: timing from vo.json, fonts, colours and the shared on-screen parts.
// Every time on screen comes from the narration (S = line start, E = line end, W = word onset), never a guess.
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, Easing, staticFile, random, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import dims from "./img.json";

export const FPS = 30;
export const TOTAL_SEC = vo.total;
export const TOTAL = Math.ceil(vo.total * FPS);

// ---------- timing ----------
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'-]/g, "");
// lines not recorded yet (part 2 pending) sit after the end of the narration, so a part-1 render still works
export const S = (n: number) => vo.segs[n - 1]?.start ?? vo.total + 30 + n * 10;
export const E = (n: number) => vo.segs[n - 1]?.end ?? vo.total + 36 + n * 10;
export const HAVE_ALL = true;
/** line number of the narration paragraph that starts with `prefix` (lines are found by text, so inserted takes keep every cue right); -1 = not recorded */
const lineText: Record<number, string> = {};
for (const w of vo.words) lineText[w.line] = (lineText[w.line] ? lineText[w.line] + " " : "") + w.w;
export const N = (prefix: string): number => {
  const p = norm(prefix.split(" ").join("")); 
  for (const k of Object.keys(lineText)) if (norm(lineText[+k].split(" ").join("")).startsWith(p)) return +k;
  return -1;
};
export const missing: string[] = [];
/** onset (s) of the k-th occurrence of `word` in line n */
const strip = (s: string) => s.replace(/[^A-Za-z0-9'-]/g, "");
const find = (n: number, word: string) => {
  const exact = vo.words.filter((w) => w.line === n && strip(w.w) === strip(word)); // case-sensitive first ("In" ≠ "in")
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
  red: "#c8372d",
  redInk: "rgba(176,30,24,0.9)",
  paper: "#e9dcc0",
};
export const SERIF = "LibreBaskerville";
export const SERIF_I = "LibreBaskervilleItalic";
export const SANS = "InterV09";
export const COND = "OswaldV09";

const fontHandle = typeof window !== "undefined" ? delayRender("v20 fonts") : null;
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
export const ease = Easing.bezier(0.16, 1, 0.3, 1); // fast in, soft landing
export const easeIO = Easing.bezier(0.45, 0, 0.25, 1);
/** 0→1 over [a, a+d] with ease */
export const ramp = (T: number, a: number, d = 0.6, e = ease) => e(clamp01((T - a) / d));
/** in at a, out at b */
export const inOut = (T: number, a: number, b: number, di = 0.5, d0 = 0.5) => Math.min(ramp(T, a, di), 1 - ramp(T, b - d0, d0, easeIO));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- picture with camera move ----------
export type View = [number, number, number]; // focus x, focus y (0..1 of the image), zoom (1 = image height fills the frame)
export type Grade = "doc" | "paint" | "photo" | "map" | "print";
const GRADE: Record<Grade, string> = {
  doc: "sepia(0.18) saturate(0.9) contrast(1.06) brightness(0.93)",
  paint: "sepia(0.12) saturate(0.82) contrast(1.06) brightness(0.9)",
  photo: "sepia(0.14) saturate(0.78) contrast(1.08) brightness(0.88)",
  map: "sepia(0.22) saturate(0.85) contrast(1.05) brightness(0.92)",
  print: "sepia(0.35) saturate(0.7) contrast(1.12) brightness(0.95)",
};

/** an archival image in a 1920×1080 frame; the camera eases from `from` to `to` over k (0..1). Children are overlays in image space (0..1). */
export type Seg = [number, View, View?]; // [start time (s), from, to]: the camera cuts to a new framing at each start

/** smooth pseudo-random wobble in [-1, 1] (film gate weave, flicker) */
const wob = (t: number, seed: number) => Math.sin(t * 1.7 + seed) * 0.5 + Math.sin(t * 3.1 + seed * 2.3) * 0.3 + Math.sin(t * 7.3 + seed * 0.7) * 0.2;

/** archival film look laid over a picture: flicker, a couple of scratches, dust (cheap DOM, no blend modes) */
export const FilmLook: React.FC<{ frame: number; strength?: number }> = ({ frame, strength = 1 }) => {
  const t = frame / 30;
  const flick = (0.05 + 0.04 * wob(t * 6, 3)) * strength;
  const scratches = [0, 1].map((i) => {
    const life = Math.floor(frame / (14 + i * 9));
    const on = random(`sc${i}-${life}`) < 0.55;
    return on ? { x: random(`sx${i}-${life}`) * 1920, o: 0.08 + random(`so${i}-${life}`) * 0.12 } : null;
  });
  const specks = Array.from({ length: 5 }).map((_, i) => ({ x: random(`dx${frame}-${i}`) * 1920, y: random(`dy${frame}-${i}`) * 1080, r: 1.5 + random(`dr${frame}-${i}`) * 2.5, on: random(`do${frame}-${i}`) < 0.5 }));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(12,9,6,${Math.max(0, flick)})` }} />
      {scratches.map((sc, i) => (sc ? <div key={i} style={{ position: "absolute", left: sc.x, top: 0, width: 1.5, height: 1080, background: `rgba(240,230,210,${sc.o * strength})` }} /> : null))}
      {specks.map((d, i) => (d.on ? <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: d.r, height: d.r, borderRadius: d.r, background: `rgba(20,14,8,${0.35 * strength})` }} /> : null))}
    </AbsoluteFill>
  );
};

/** an archival image in a frame; the camera eases from `from` to `to` over k (0..1). Children are overlays in image space (0..1).
 *  segs: several framings of the same picture, hard cuts with a small punch-in at each start (detail shots, reference rhythm).
 *  fly: start time of a paper-card entrance (the print flies in tilted and small, then fills the frame).
 *  Archival grades get a gentle gate weave and the film look; photos stay still and clean. */
export const Pic: React.FC<{
  id: keyof typeof dims;
  from: View;
  to?: View;
  k: number;
  grade?: Grade;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  fw?: number;
  fh?: number;
  contain?: boolean; // allow the frame to show beyond the image (documents shown whole)
  T?: number;
  segs?: Seg[];
  end?: number;
  fly?: number;
  film?: boolean;
}> = ({ id, from, to, k, grade = "doc", children, style, fw = 1920, fh = 1080, contain, T, segs, end, fly, film }) => {
  const frame = useCurrentFrame();
  const [iw, ih] = (dims as Record<string, number[]>)[id as string];
  let f0 = from, f1 = to ?? from, kk0 = k, punch = 1;
  if (segs && T !== undefined) {
    let i = 0;
    while (i + 1 < segs.length && T >= segs[i + 1][0]) i++;
    const a = segs[i][0], b = i + 1 < segs.length ? segs[i + 1][0] : end ?? a + 6;
    f0 = segs[i][1];
    f1 = segs[i][2] ?? segs[i][1];
    kk0 = (T - a) / Math.max(0.1, b - a);
    if (i > 0) punch = 1 + 0.045 * (1 - ease(clamp01((T - a) / 0.4)));
  }
  const kk = easeIO(clamp01(kk0));
  let fx = lerp(f0[0], f1[0], kk), fy = lerp(f0[1], f1[1], kk), z = Math.exp(lerp(Math.log(f0[2]), Math.log(f1[2]), kk)) * punch;
  if (!contain) z = Math.max(z, (fw / fh) / (iw / ih), 1); // smallest zoom that still covers the frame
  const s = (fh / ih) * z;
  const w = iw * s, h = ih * s;
  if (!contain) {
    // keep the picture covering the frame: clamp the focus so no edge shows
    fx = Math.min(Math.max(fx, fw / 2 / w), 1 - fw / 2 / w);
    fy = Math.min(Math.max(fy, fh / 2 / h), 1 - fh / 2 / h);
  }
  const archival = film ?? grade !== "photo";
  const tt = frame / 30;
  const wx = archival ? wob(tt * 9, 1) * 1.6 : 0, wy = archival ? wob(tt * 8, 5) * 1.2 : 0;
  const x = fw / 2 - fx * w + wx, y = fh / 2 - fy * h + wy;
  // paper-card entrance
  let cardStyle: React.CSSProperties = {};
  if (fly !== undefined && T !== undefined) {
    const c = ease(clamp01((T - fly) / 1.15));
    if (c < 1) {
      cardStyle = {
        transform: `perspective(2200px) translateY(${lerp(70, 0, c)}px) rotateX(${lerp(9, 0, c)}deg) rotateY(${lerp(-17, 0, c)}deg) rotateZ(${lerp(-2.5, 0, c)}deg) scale(${lerp(0.58, 1, c)})`,
        boxShadow: `0 ${lerp(50, 0, c)}px ${lerp(90, 0, c)}px rgba(0,0,0,${lerp(0.7, 0, c)})`,
        outline: `${lerp(10, 0, c)}px solid rgba(233,220,192,${lerp(0.9, 0, c)})`,
      };
    }
  }
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...cardStyle, ...style }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
        <Img src={staticFile(`v22/img/${id as string}.jpg`)} style={{ width: "100%", height: "100%", filter: GRADE[grade] }} />
        {children}
      </div>
      {archival && fw >= 1000 ? <FilmLook frame={frame} strength={grade === "paint" ? 0.6 : 1} /> : null}
    </div>
  );
};

/** red ink mark on a phrase in image space: underline sweep + soft wash. p = 0..1 */
export const Ink: React.FC<{ x0: number; y0: number; x1: number; y1: number; p: number; wash?: number; line?: boolean }> = ({ x0, y0, x1, y1, p, wash = 0.28, line = true }) => {
  const pp = clamp01(p);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: `${x0 * 100}%`,
          top: `${y0 * 100}%`,
          width: `${(x1 - x0) * 100 * pp}%`,
          height: `${(y1 - y0) * 100}%`,
          background: `rgba(200,40,30,${wash})`,
          mixBlendMode: "multiply",
          borderRadius: 4,
        }}
      />
      {line ? (
        <div
          style={{
            position: "absolute",
            left: `${x0 * 100}%`,
            top: `${y1 * 100}%`,
            width: `${(x1 - x0) * 100 * pp}%`,
            height: "0.18%",
            minHeight: 3,
            background: C.red,
            boxShadow: "0 0 6px rgba(200,55,45,0.6)",
            borderRadius: 3,
          }}
        />
      ) : null}
    </>
  );
};

/** a red ring drawn around a point (image space), r in image-width units */
export const Ring: React.FC<{ x: number; y: number; rx: number; ry: number; p: number; stroke?: number }> = ({ x, y, rx, ry, p, stroke = 5 }) => {
  const L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1000;
  return (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      <ellipse
        cx={x * 1000}
        cy={y * 1000}
        rx={rx * 1000}
        ry={ry * 1000}
        fill="none"
        stroke={C.red}
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
        strokeDasharray={L}
        strokeDashoffset={L * (1 - clamp01(p))}
        transform={`rotate(-8 ${x * 1000} ${y * 1000})`}
        strokeLinecap="round"
      />
    </svg>
  );
};

// ---------- texture ----------
export const Grain: React.FC<{ frame: number; o?: number }> = ({ frame, o = 0.09 }) => {
  // pre-rendered film grain (12 noise frames, 15 fps) — an SVG turbulence filter was 3.5× slower to render
  const i = Math.floor(frame / 2) % 12;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o, mixBlendMode: "overlay" }}>
      <Img src={staticFile(`v01/grain/g${String(i + 1).padStart(2, "0")}.jpg`)} style={{ width: 1920, height: 1080 }} />
    </AbsoluteFill>
  );
};
export const Vignette: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o, background: "radial-gradient(ellipse 75% 70% at 50% 48%, rgba(5,8,15,0) 50%, rgba(5,8,15,0.55) 85%, rgba(5,8,15,0.85) 100%)" }} />
);
/** slow drifting dust motes over dark cards (the 'always alive' layer) */
export const Dust: React.FC<{ T: number; n?: number; o?: number }> = ({ T, n = 40, o = 0.5 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = random(`dx${i}`) * 1920, y0 = random(`dy${i}`) * 1080, sp = 6 + random(`ds${i}`) * 14;
      const y = (((y0 - T * sp) % 1080) + 1080) % 1080;
      const r = 1 + random(`dr${i}`) * 2.2;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(T * (0.6 + random(`dt${i}`)) + i));
      return <div key={i} style={{ position: "absolute", left: x + Math.sin(T * 0.3 + i) * 18, top: y, width: r, height: r, borderRadius: r, background: C.cream, opacity: tw * 0.5 }} />;
    })}
  </AbsoluteFill>
);

// ---------- type ----------
export const Kicker: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.cream2, size = 20, style }) => (
  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: "0.32em", textTransform: "uppercase", color, ...style }}>{children}</div>
);

export const Star: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({ size = 40, color = C.red, style }) => (
  <span style={{ fontFamily: SERIF, color, fontSize: size, lineHeight: 1, ...style }}>✱</span>
);

/** words appear one by one on their spoken onsets (times = absolute seconds per word) */
export const Words: React.FC<{ T: number; words: [string, number][]; style?: React.CSSProperties; accent?: number[]; accentColor?: string; block?: boolean }> = ({ T, words, style, accent = [], accentColor = C.red, block }) => (
  <div style={style}>
    {words.map(([w, t], i) => {
      const k = ramp(T, t - 0.05, 0.45);
      return (
        <span key={i} style={{ display: block ? "block" : "inline-block", opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: `blur(${(1 - k) * 6}px)`, color: accent.includes(i) ? accentColor : undefined, marginRight: block ? 0 : "0.28em" }}>
          {w}
        </span>
      );
    })}
  </div>
);

/** footnote: red superscript number + source line, bottom left, with a hairline rule */
export const Footnote: React.FC<{ T: number; at: number; until: number; n: string; children: React.ReactNode }> = ({ T, at, until, n, children }) => {
  const k = inOut(T, at, until, 0.7, 0.6);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 80, bottom: 56, maxWidth: 960, opacity: k, transform: `translateY(${(1 - k) * 22}px)`, background: "rgba(10,16,28,0.78)", padding: "14px 20px 16px" }}>
      <div style={{ width: 260 * k, height: 1.5, background: C.red, marginBottom: 16 }} />
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <span style={{ fontFamily: SERIF, color: C.red, fontSize: 34, lineHeight: 1, marginTop: -6 }}>{n}</span>
        <span style={{ fontFamily: SANS, fontWeight: 500, color: C.cream, fontSize: 25, lineHeight: 1.35, textShadow: "0 2px 12px rgba(0,0,0,0.85)" }}>{children}</span>
      </div>
    </div>
  );
};

/** small caption tag that sits on a picture: 'JOHN MITCHELL · 1755 · LIBRARY OF CONGRESS' */
export const Tag: React.FC<{ T: number; at: number; until: number; children: React.ReactNode; right?: boolean; top?: number; left?: boolean }> = ({ T, at, until, children, right: _r, top, left }) => {
  const right = !left;
  const k = inOut(T, at, until, 0.6, 0.5);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        [right ? "right" : "left"]: 80,
        ...(top !== undefined ? { top } : { bottom: 56 }),
        maxWidth: 760,
        background: "rgba(10,16,28,0.72)",
        padding: "10px 16px",
        opacity: k,
        transform: `translateX(${(right ? 1 : -1) * (1 - k) * 24}px)`,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div style={{ width: 8, height: 8, background: C.red, borderRadius: 8 }} />
      <Kicker size={19} color={C.cream} style={{ letterSpacing: "0.2em", lineHeight: 1.45 }}>
        {children}
      </Kicker>
    </div>
  );
};

/** transcription card: the exact words of a document, set in serif, with a red underline on the key phrase */
export const Quote: React.FC<{
  T: number;
  at: number;
  until: number;
  pre?: string;
  key_: string;
  post?: string;
  src: string;
  inkAt: number;
  x?: number;
  y?: number;
  w?: number;
  size?: number;
}> = ({ T, at, until, pre = "", key_, post = "", src, inkAt, x = 1000, y = 300, w = 760, size = 44 }) => {
  const k = inOut(T, at, until, 0.7, 0.6);
  if (k <= 0) return null;
  const ink = ramp(T, inkAt, 1.1, easeIO);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        padding: "44px 50px 38px",
        background: "rgba(10,16,28,0.88)",
        border: `1px solid ${C.rule}`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
        opacity: k,
        transform: `translateY(${(1 - k) * 30}px)`,
        backdropFilter: "blur(6px)",
      }}
    >
      <Kicker size={16} color={C.cream2} style={{ marginBottom: 22 }}>
        Transcription
      </Kicker>
      <div style={{ fontFamily: SERIF_I, fontSize: size, lineHeight: 1.42, color: C.cream }}>
        <span style={{ color: C.red, fontFamily: SERIF }}>“</span>
        {pre}
        <span style={{ position: "relative", display: "inline" }}>
          <span
            style={{
              backgroundImage: `linear-gradient(${C.red}, ${C.red})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${ink * 100}% 3px`,
              backgroundPosition: "0 92%",
              paddingBottom: 4,
            }}
          >
            {key_}
          </span>
        </span>
        {post}
        <span style={{ color: C.red, fontFamily: SERIF }}>”</span>
      </div>
      <div style={{ marginTop: 26, fontFamily: SANS, fontSize: 21, color: C.cream2, letterSpacing: "0.04em" }}>{src}</div>
    </div>
  );
};

/** chapter title that sits at the top left for a few seconds when a chapter opens */
export const Chapter: React.FC<{ T: number; at: number; n: string; title: string }> = ({ T, at, n, title }) => {
  const k = inOut(T, at, at + 5, 0.8, 0.8);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 96, top: 74, opacity: k, display: "flex", alignItems: "baseline", gap: 18 }}>
      <span style={{ fontFamily: SERIF, color: C.red, fontSize: 26 }}>{n}</span>
      <div style={{ width: 48 * k, height: 1.5, background: C.cream2, transform: "translateY(-6px)" }} />
      <Kicker size={18} color={C.cream} style={{ textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
        {title}
      </Kicker>
    </div>
  );
};

export const Illustration: React.FC<{ o?: number; text?: string }> = ({ o = 1, text = "Illustration" }) => (
  <div style={{ position: "absolute", right: 96, top: 74, opacity: o, border: `1px solid ${C.rule}`, padding: "8px 14px", background: "rgba(10,16,28,0.65)" }}>
    <Kicker size={18} color={C.cream2}>
      {text}
    </Kicker>
  </div>
);

/** dark card background used for the quick beats */
export const Card: React.FC<{ T: number; children?: React.ReactNode; tone?: string }> = ({ T, children, tone = C.bg }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${tone} 70%)` }}>
    <Dust T={T} />
    {children}
  </AbsoluteFill>
);

export { interpolate };
