// Footnote America · Video 22 · Declassified, Ep. 4 · "The Roswell File" (FBI 62-HQ-83894, July 1947; USAF reports 1995/1997; GAO 1995)
// V22 (with narration), V22-Silent (picture only, for the chunked render + mix), V22-Look (review stills).
// Picture order (owner's rule): real film first (USAF "The Roswell Reports", 1997, NARA 341-ROSWELL-1, PD),
// then the real documents (FBI file 62-HQ-83894; USAF 1995 report; GAO/NSIAD-95-187) and NASA maps (PD); motion graphics only where neither exists.
// Every cue comes from the narration (W = word onset in vo.json, line = paragraph of videos/22/vo-text/vo-plain.txt).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import geo from "./geo.json";
import { C, COND, Dust, E, FPS, HAVE_ALL, FilmLook, Kicker, S, SANS, SERIF, SERIF_I, Star, Tag, W, clamp01, ease, easeIO, inOut, lerp, missing, ramp } from "./kit";
import land from "../lib/geo/land.json";

export const V22_FPS = FPS;
const LAST = 39;
const END = (HAVE_ALL ? E(LAST) : vo.total - 1.5) + 1.0; // end screen starts
export const V22_TOTAL_SEC = HAVE_ALL ? E(LAST) + 3.5 : vo.total + 0.5; // gate: static screen ≤ 3–4 s after the last word
export const V22_FRAMES = Math.ceil(V22_TOTAL_SEC * FPS);
const w = W;
const FBI = "FBI file 62-HQ-83894 · teletype, Dallas to Director, July 8, 1947";
const CRREL = FBI;
const FILM = "USAF film “The Roswell Reports” (1997) · NARA 341-ROSWELL-1";
const USAF95 = "USAF, “The Roswell Report: Fact vs. Fiction in the New Mexico Desert” (1995)";
const GAO = "GAO/NSIAD-95-187 · Results of a Search for Records Concerning the 1947 Crash Near Roswell (July 1995)";

// ---------- building blocks ----------
type R = (T: number) => React.ReactNode;
type Layer = { a: number; b: number; fi?: number; fo?: number; r: R };

/** archival film clip (graded at cut time, videos/09/cut-clips.sh); slow push-in; the film look on top */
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
        <OffthreadVideo src={staticFile(`v22/clips/${id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
      </Sequence>
      {film ? <FilmLook frame={f} strength={0.8} /> : null}
      {dim ? <AbsoluteFill style={{ background: `rgba(6,9,16,${dim})` }} /> : null}
    </AbsoluteFill>
  );
};
/** a run of clips, each [id, from-second-of-narration] */
const Clips: React.FC<{ T: number; cuts: [string, number][]; end: number; dim?: number; z?: [number, number] }> = ({ T, cuts, end, dim = 0, z = [1.02, 1.08] }) => {
  let i = cuts.length - 1;
  while (i > 0 && T < cuts[i][1]) i--;
  const [id, a] = cuts[i];
  const b = i + 1 < cuts.length ? cuts[i + 1][1] : end;
  return <Clip id={id} T={T} a={a} b={b} dim={dim} z0={z[0]} z1={z[1]} />;
};

/** quality-10 pattern interrupt: a real-film cutaway laid over a long document stretch, with its source tag */
export const CutAway: React.FC<{ T: number; id: string; a: number; b: number; tag: string; from?: number; dim?: number }> = ({ T, id, a, b, tag, from = 0, dim = 0.12 }) => {
  if (T < a - 0.01 || T > b + 0.3) return null;
  const k = inOut(T, a, b, 0.18, 0.25);
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <Clip id={id} T={T} a={a} b={b} from={from} dim={dim} z0={1.04} z1={1.12} />
      <Tag T={T} at={a + 0.1} until={b} top={70}>{tag}</Tag>
    </AbsoluteFill>
  );
};
const Navy: React.FC<{ T: number; dust?: boolean; children?: React.ReactNode }> = ({ T, dust = true, children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 70%)` }}>
    {dust ? <Dust T={T} n={36} o={0.4} /> : null}
    {children}
  </AbsoluteFill>
);
export const Shade: React.FC<{ o?: number; side?: "bottom" | "left" | "right" | "all" | "top" }> = ({ o = 0.7, side = "bottom" }) => {
  const g =
    side === "bottom" ? `linear-gradient(180deg, rgba(6,9,16,0) 40%, rgba(6,9,16,${o}) 100%)`
      : side === "top" ? `linear-gradient(0deg, rgba(6,9,16,0) 45%, rgba(6,9,16,${o}) 100%)`
        : side === "left" ? `linear-gradient(90deg, rgba(6,9,16,${o}) 0%, rgba(6,9,16,${o * 0.6}) 45%, rgba(6,9,16,0) 75%)`
          : side === "right" ? `linear-gradient(270deg, rgba(6,9,16,${o}) 0%, rgba(6,9,16,${o * 0.6}) 45%, rgba(6,9,16,0) 75%)`
            : `rgba(6,9,16,${o})`;
  return <AbsoluteFill style={{ background: g }} />;
};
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
      <Kicker size={size} color={color} style={{ textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>{children}</Kicker>
    </div>
  );
};
/** episode badge, the fixed on-screen signature of this episode (printed page numbers of the plan) */
const PageNo: React.FC<{ T: number; at: number; until: number; n: string }> = ({ T, at, until, n }) => {
  const k = inOut(T, at, until, 0.5, 0.4);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 80, top: 64, opacity: k, display: "flex", alignItems: "center", gap: 14, background: "rgba(10,16,28,0.75)", padding: "10px 18px" }}>
      <Star size={22} />
      <Kicker size={20} color={C.cream} style={{ letterSpacing: "0.24em" }}>Declassified · {n}</Kicker>
    </div>
  );
};

// ---------- the declassified pages ----------
// rect = [x0, y0, x1, y1] as fractions of the scan (1275 × 1650); measured on the NARA scans (out/v09/g*.jpg grids)
type Rect = [number, number, number, number];
type HL = { r: Rect; at: number; dur?: number; nopop?: boolean };
const PH = 1000;
const ASPECT: Record<string, number> = { "fbi-p002": 1652 / 2165, "fbi-p024": 1652 / 2145, "fbi-p046": 1675 / 2242, "fbi-p052": 1653 / 2211, "fbi-p056": 1686 / 2210, "fbi-p070": 1653 / 2252, "fbi-p099": 1649 / 2062, "fbi-p110": 1657 / 2157, "fbi-p008": 1666 / 1534 };
const pwOf = (id: string) => PH * (ASPECT[id] ?? 1700 / 2200);
/** the highlighted line, cut out of the real scan and lifted toward the camera (quality-10 "3D pop-out") */
const PopLine: React.FC<{ id: string; r: Rect; k: number; T: number; at: number }> = ({ id, r, k, T, at }) => {
  const PW = pwOf(id);
  const [x0, y0, x1, y1] = r;
  const padX = 0.02, padY = 0.03; // a little of the page around the line, so it reads as torn from the document
  const X0 = Math.max(0, x0 - padX), X1 = Math.min(0.99, x1 + padX), Y0 = Math.max(0, y0 - padY), Y1 = Math.min(1, y1 + padY);
  const CW = 1700, kk = CW / ((X1 - X0) * PW), CH = (Y1 - Y0) * PH * kk;
  const ink = ramp(T, at + 0.1, 0.8, easeIO);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(6,5,4,${0.55 * k})` }} />
      <div style={{ position: "absolute", left: 960 - CW / 2, top: 540 - CH / 2, width: CW, height: CH, overflow: "hidden", opacity: k, transform: `perspective(1800px) translateZ(${lerp(-160, 0, k)}px) rotateX(${lerp(14, 2, k)}deg) rotateZ(-0.6deg)`, boxShadow: "0 50px 110px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.08)", background: "#ece7dc" }}>
        <Img src={staticFile(`v22/img/${id}.jpg`)} style={{ position: "absolute", maxWidth: "none", left: -X0 * PW * kk, top: -Y0 * PH * kk, width: PW * kk, height: PH * kk, filter: "sepia(0.2) contrast(1.12) brightness(1.0)" }} />
        <div style={{ position: "absolute", left: (x0 - X0) * PW * kk, top: (y0 - Y0) * PH * kk, width: (x1 - x0) * PW * kk * ink, height: (y1 - y0) * PH * kk, background: "rgba(200,42,32,0.22)", mixBlendMode: "multiply", borderBottom: `4px solid ${C.redInk}` }} />
      </div>
    </>
  );
};
/** a real page of the plan on the desk; the camera moves from rect `from` to rect `to`; red ink grows on the highlighted lines */
const Doc: React.FC<{ id: string; T: number; a: number; b: number; from?: Rect; to?: Rect; hl?: HL[]; stamp?: { at: number; text: string; x: number; y: number } ; o?: number; src?: string }> = ({
  id, T, a, b, from = [0, 0, 1, 1], to, hl = [], stamp, o = 1, src = CRREL,
}) => {
  const PW = pwOf(id);
  const t = easeIO(clamp01((T - a) / Math.max(0.6, b - a)));
  const cam = (r: Rect) => {
    const rw = (r[2] - r[0]) * PW, rh = (r[3] - r[1]) * PH;
    const s = Math.min(3.4, 1640 / rw, 900 / rh);
    return { s, cx: ((r[0] + r[2]) / 2) * PW, cy: ((r[1] + r[3]) / 2) * PH };
  };
  const A = cam(from), B = cam(to ?? from);
  const s = lerp(A.s, B.s, t), cx = lerp(A.cx, B.cx, t), cy = lerp(A.cy, B.cy, t);
  const ent = ease(clamp01((T - a) / 0.8));
  // quality-10: the page never sits flat; a slow 3D camera drift (tilt eases out over the shot, side alternates per page)
  const side = (id.charCodeAt(id.length - 1) % 2) ? 1 : -1;
  const rx = lerp(9, 2.5, t), ry = side * lerp(7, 1.5, t), rz = side * lerp(-1.2, 0.3, t);
  // pop-out: a highlighted line (≥ 30% of the page wide) lifts off the paper toward the camera for ~2 s
  const pops = hl.map((h, i) => ({ h, i, end: Math.min(h.at + 2.6, ...hl.slice(i + 1).map((x) => x.at + 0.2), b - 0.2) })).filter(({ h }) => h.r[2] - h.r[0] >= 0.3 && !h.nopop);
  const live = pops.find(({ h, end }) => T >= h.at + 0.45 && T < end);
  const pk = live ? inOut(T, live.h.at + 0.45, live.end, 0.35, 0.3) : 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, #1a1712 0%, #0b0a08 75%)`, opacity: o, perspective: 2600 }}>
      <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${1 + 0.06 * (1 - t)})` }}>
      <div style={{ position: "absolute", left: 960, top: 540, width: PW, height: PH, transformOrigin: "0 0", transform: `scale(${s}) translate(${-cx}px, ${-cy + (1 - ent) * 12}px)`, boxShadow: "0 40px 120px rgba(0,0,0,0.75)" }}>
        <Img src={staticFile(`v22/img/${id}.jpg`)} style={{ width: PW, height: PH, filter: "sepia(0.18) contrast(1.06) brightness(0.96)" }} />
        {hl.map((h, i) => {
          const p = ramp(T, h.at, h.dur ?? 1.1, easeIO);
          if (p <= 0) return null;
          const [x0, y0, x1, y1] = h.r;
          return (
            <div key={i} style={{ position: "absolute", left: x0 * PW, top: y0 * PH, width: (x1 - x0) * PW * p, height: (y1 - y0) * PH, background: "rgba(200,42,32,0.20)", mixBlendMode: "multiply", borderBottom: `${2.2 / s * 1.6}px solid ${C.redInk}` }} />
          );
        })}
        {stamp && T >= stamp.at ? (
          <div style={{ position: "absolute", left: stamp.x * PW, top: stamp.y * PH, transform: `translate(-50%,-50%) rotate(-9deg) scale(${lerp(1.7, 1, ramp(T, stamp.at, 0.22))})`, opacity: ramp(T, stamp.at, 0.15), fontFamily: COND, fontWeight: 600, fontSize: 44, letterSpacing: "0.1em", color: "rgba(176,30,24,0.88)", border: "4px solid rgba(176,30,24,0.88)", padding: "0 14px", whiteSpace: "nowrap" }}>{stamp.text}</div>
        ) : null}
      </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {live && pk > 0 ? <PopLine id={id} r={live.h.r} k={pk} T={T} at={live.h.at + 0.45} /> : null}
      <Tag T={T} at={a + 0.4} until={b} left>{src}</Tag>
    </AbsoluteFill>
  );
};

// ---------- V20 parts ----------
/** a still photo / scan with a slow Ken Burns move (rects as fractions of the image) */
const Photo: React.FC<{ id: string; T: number; a: number; b: number; from?: Rect; to?: Rect; tag?: string; dim?: number; grade?: string }> = ({ id, T, a, b, from = [0, 0, 1, 1], to, tag, dim = 0, grade = "contrast(1.08)" }) => {
  const f = useCurrentFrame();
  const t = easeIO(clamp01((T - a) / Math.max(0.6, b - a)));
  const r = to ? from.map((v, i) => lerp(v, to[i], t)) : from;
  const cw = r[2] - r[0], ch = r[3] - r[1];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(`v22/img/${id}.jpg`)} style={{ position: "absolute", left: `${(-r[0] / cw) * 100}%`, top: `${(-r[1] / ch) * 100}%`, width: `${100 / cw}%`, height: `${100 / ch}%`, objectFit: "fill", filter: grade }} />
      <FilmLook frame={f} strength={0.5} />
      {dim ? <AbsoluteFill style={{ background: `rgba(6,9,16,${dim})` }} /> : null}
      {tag ? <Tag T={T} at={a + 0.3} until={b} left>{tag}</Tag> : null}
    </AbsoluteFill>
  );
};
/** a clip from public/v20/footage (non-Army sources) */
const Foot: React.FC<{ id: string; T: number; a: number; b: number; from?: number; tag: string }> = ({ id, T, a, b, from = 0, tag }) => (
  <AbsoluteFill>
    <Clip id={id} T={T} a={a} b={b} from={from} />
    <Tag T={T} at={a + 0.2} until={b} left>{tag}</Tag>
  </AbsoluteFill>
);

// ---------- real satellite maps: NASA Blue Marble NG (July 2004), orthographic; overlays use the same projection ----------
type GeoKey = "usa" | "newmexico" | "globe";
type LL = [number, number]; // [lat, lon]
const PLACE: Record<string, LL> = {
  Roswell: [33.39, -104.52], "Fort Worth": [32.75, -97.33], Dallas: [32.78, -96.8], "Wright Field": [39.78, -84.05], Alamogordo: [32.84, -106.08],
  "Foster ranch": [33.95, -105.3], Corona: [34.25, -105.6], "White Sands": [33.0, -106.4], Washington: [38.9, -77.04], Moscow: [55.75, 37.62], USSR: [60, 70],
};
const proj = (g: GeoKey, ll: LL): [number, number, boolean] => {
  const p = (geo as Record<string, { lat0: number; lon0: number; R: number; W: number; H: number }>)[g];
  const d = Math.PI / 180;
  const [la, lo] = ll;
  const cosc = Math.sin(p.lat0 * d) * Math.sin(la * d) + Math.cos(p.lat0 * d) * Math.cos(la * d) * Math.cos((lo - p.lon0) * d);
  const x = p.W / 2 + p.R * Math.cos(la * d) * Math.sin((lo - p.lon0) * d);
  const y = p.H / 2 - p.R * (Math.cos(p.lat0 * d) * Math.sin(la * d) - Math.sin(p.lat0 * d) * Math.cos(la * d) * Math.cos((lo - p.lon0) * d));
  return [x, y, cosc >= 0];
};
const at = (x: LL | string): LL => (typeof x === "string" ? PLACE[x] : x);
/** great-circle points between two places */
const gc = (A: LL, B: LL, n = 64): LL[] => {
  const d = Math.PI / 180;
  const v = (ll: LL) => [Math.cos(ll[0] * d) * Math.cos(ll[1] * d), Math.cos(ll[0] * d) * Math.sin(ll[1] * d), Math.sin(ll[0] * d)];
  const a = v(A), b = v(B);
  const om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
    const q = [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2];
    return [Math.asin(q[2]) / d, Math.atan2(q[1], q[0]) / d] as LL;
  });
};
// Denmark (simplified outline, for scale): Jutland, Funen, Zealand as [lat, lon]
const DK: LL[][] = [
  [[54.9, 8.6], [55.5, 8.1], [56.6, 8.1], [57.1, 8.6], [57.6, 9.9], [57.75, 10.6], [56.9, 10.3], [56.45, 10.9], [56.0, 10.25], [55.6, 9.8], [55.0, 9.6], [54.8, 9.4]],
  [[55.5, 9.8], [55.6, 10.6], [55.1, 10.8], [55.0, 10.0]],
  [[55.7, 11.0], [56.0, 11.8], [56.05, 12.6], [55.35, 12.4], [55.1, 11.9], [55.2, 11.2]],
];
/** Denmark's shape (true area) re-centred at lat/lon c */
const dkAt = (c: LL): LL[][] => DK.map((poly) => poly.map(([la, lo]) => {
  const xkm = (lo - 10.4) * 111.32 * Math.cos(56 * Math.PI / 180), ykm = (la - 56.2) * 110.6;
  return [c[0] + ykm / 110.6, c[1] + xkm / (111.32 * Math.cos(c[0] * Math.PI / 180))] as LL;
}));
type GPin = { name: string; at: number; color?: string; dx?: number; dy?: number; size?: number; ll?: LL };
type GLine = { ps: LL[]; at: number; dur?: number; color?: string; dash?: boolean; width?: number };
const Geo: React.FC<{ T: number; g: GeoKey; cam: [number, number, number][]; mv?: [number, number]; pins?: GPin[]; lines?: GLine[]; polys?: { ps: LL[]; at: number; color?: string; fill?: string }[]; dots?: { ps: LL[]; at: number; dur?: number; color?: string; r?: number; drift?: number }; green?: number; tag?: string; children?: React.ReactNode }> = ({
  T, g, cam, mv, pins = [], lines = [], polys = [], dots, green = -1, tag = "Satellite: NASA Blue Marble · map illustration", children,
}) => {
  // cam: [zoom, x, y] key points (x,y in map pixels of the 2400×1350 base); mv = [t0, t1] for the move from cam[0] to cam[last]
  const k = mv ? easeIO(clamp01((T - mv[0]) / Math.max(0.1, mv[1] - mv[0]))) : 0;
  const seg = (cam.length - 1) * k, i0 = Math.min(cam.length - 2, Math.floor(seg)), kk = cam.length > 1 ? seg - i0 : 0;
  const A = cam[Math.max(0, i0)], B = cam[Math.min(cam.length - 1, i0 + 1)];
  const z = lerp(A[0], B[0], kk), cx = lerp(A[1], B[1], kk), cy = lerp(A[2], B[2], kk);
  const drift = 1 + 0.01 * Math.sin(T * 0.3);
  const s = z * drift;
  const P = (ll: LL) => proj(g, ll);
  const gp = green >= 0 ? ramp(T, green, 2.4, easeIO) : 0;
  const path = (ps: LL[]) => ps.map((ll, i) => { const [x, y] = P(ll); return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`; }).join("");
  return (
    <AbsoluteFill style={{ background: "#080c16", overflow: "hidden", perspective: 2400 }}>
      <AbsoluteFill style={{ transform: `rotateX(${5 + 2 * Math.sin(T * 0.19)}deg)`, transformOrigin: "50% 60%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 2400, height: 1350, transformOrigin: "0 0", transform: `translate(${960 - cx * s}px, ${540 - cy * s}px) scale(${s})` }}>
          <Img src={staticFile(`v22/geo/${g}.jpg`)} style={{ width: 2400, height: 1350, filter: `saturate(${lerp(0.9, 1.25, gp)}) contrast(1.12) brightness(0.8)` }} />
          {gp > 0 ? <div style={{ position: "absolute", inset: 0, background: "rgba(70,140,60,0.55)", mixBlendMode: "multiply", opacity: gp, maskImage: `url(${staticFile(`v22/geo/${g}.jpg`)})` }} /> : null}
          <svg width={2400} height={1350} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {polys.map((p, i) => {
              const q = ramp(T, p.at, 0.8, easeIO);
              if (q <= 0) return null;
              return <path key={i} d={path(p.ps) + "Z"} fill={p.fill ?? "rgba(200,55,45,0.28)"} stroke={p.color ?? C.red} strokeWidth={3 / s} opacity={q} />;
            })}
            {lines.map((l, i) => {
              const q = ramp(T, l.at, l.dur ?? 1.4, easeIO);
              if (q <= 0) return null;
              return <path key={i} d={path(l.ps)} fill="none" stroke={l.color ?? C.red} strokeWidth={(l.width ?? 5) / s} strokeLinecap="round" strokeDasharray={l.dash ? `${14 / s} ${10 / s}` : undefined} pathLength={l.dash ? undefined : 1} style={l.dash ? { opacity: q } : { strokeDasharray: 1, strokeDashoffset: 1 - q }} />;
            })}
            {dots ? dots.ps.map((ll, i) => {
              const q = ramp(T, dots.at + (i / dots.ps.length) * (dots.dur ?? 2), 0.3);
              if (q <= 0) return null;
              const [x, y] = P(ll);
              const blink = dots.drift ? 0.55 + 0.45 * Math.sin(T * 3 + i * 1.7) : 1;
              return <circle key={i} cx={x} cy={y} r={(dots.r ?? 2.2) / s * 0.8 + 0.6} fill={dots.color ?? C.red} opacity={q * blink} />;
            }) : null}
          </svg>
          {pins.map((p, i) => {
            const q = ramp(T, p.at, 0.4);
            if (q <= 0) return null;
            const [x, y] = P(p.ll ?? PLACE[p.name] ?? PLACE[Object.keys(PLACE).find((k) => p.name.startsWith(k) || p.name.includes(k)) ?? "Roswell"]);
            const col = p.color ?? C.cream;
            const pulse = 1 + 0.25 * Math.sin((T - p.at) * 4);
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, opacity: q, transform: `scale(${1 / s})`, transformOrigin: "0 0" }}>
                <div style={{ position: "absolute", left: -9, top: -9, width: 18, height: 18, borderRadius: 18, background: col, boxShadow: `0 0 ${20 * pulse}px ${col}` }} />
                <div style={{ position: "absolute", left: -22 * pulse, top: -22 * pulse, width: 44 * pulse, height: 44 * pulse, borderRadius: 60, border: `2px solid ${col}`, opacity: 0.5 }} />
                <div style={{ position: "absolute", left: 18 + (p.dx ?? 0), top: -20 + (p.dy ?? 0), whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 700, fontSize: p.size ?? 30, color: col, letterSpacing: "0.04em", textShadow: "0 2px 12px rgba(0,0,0,1), 0 0 3px #000" }}>{p.name}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,9,16,0.72) 0%, rgba(6,9,16,0) 26%)", pointerEvents: "none" }} />
      {children}
      <Tag T={T} at={0} until={1e9} left>{tag}</Tag>
    </AbsoluteFill>
  );
};
const GPX = (g: GeoKey, ll: LL | string) => { const [x, y] = proj(g, at(ll)); return [x, y] as [number, number]; };

/** a typed quotation (the words, not a forged document): typewriter reveal + source line */
const TypeQuote: React.FC<{ T: number; at: number; text: string; src: string; head?: string; size?: number; rate?: number; overFilm?: boolean }> = ({ T, at: a, text, src, head, size = 50, rate = 26, overFilm = false }) => {
  const n = Math.max(0, Math.floor((T - a) * rate));
  const shown = text.slice(0, n);
  const caret = n < text.length && Math.floor(T * 3) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: overFilm ? "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 80%)" : "radial-gradient(ellipse 80% 70% at 50% 45%, #1b1813 0%, #0b0a08 75%)" }}>
      <div style={{ position: "absolute", left: 260, top: 250, width: 1400, padding: "60px 70px", background: "#ece4d0", boxShadow: "0 40px 120px rgba(0,0,0,0.8)", transform: `rotate(-0.6deg) translateY(${(1 - ramp(T, a - 0.6, 0.6)) * 20}px)` }}>
        {head ? <div style={{ fontFamily: "Courier New, monospace", fontSize: 24, color: "#5b5245", letterSpacing: "0.08em", marginBottom: 30 }}>{head}</div> : null}
        <div style={{ fontFamily: "Courier New, monospace", fontWeight: 700, fontSize: size, lineHeight: 1.35, color: "#1d1a16" }}>
          {shown}<span style={{ opacity: caret ? 1 : 0 }}>▌</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 260, top: 900, width: 1400, fontFamily: SANS, fontSize: 22, color: C.cream2, letterSpacing: "0.04em" }}>{src}</div>
    </AbsoluteFill>
  );
};
/** year/date cards that type in (foley: typewriter) */
const DateCard: React.FC<{ T: number; at: number; until?: number; text: string; sub?: string; x?: number; y?: number; color?: string }> = ({ T, at: a, until = 1e9, text, sub, x = 160, y = 420, color = C.cream }) => {
  const k = inOut(T, a, until, 0.15, 0.4);
  if (k <= 0) return null;
  const n = Math.floor(clamp01((T - a) / 0.5) * text.length);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k }}>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 150, color, letterSpacing: "0.02em", textShadow: "0 6px 40px rgba(0,0,0,0.9)" }}>{text.slice(0, n)}</div>
      {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: C.cream, letterSpacing: "0.12em", textTransform: "uppercase", opacity: ramp(T, a + 0.4, 0.4), textShadow: "0 2px 16px #000" }}>{sub}</div> : null}
    </div>
  );
};
/** stamp that slams in */
const Stamp: React.FC<{ T: number; at: number; text: string; x: number; y: number; size?: number; rot?: number }> = ({ T, at: a, text, x, y, size = 70, rot = -8 }) => {
  if (T < a) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(1.8, 1, ramp(T, a, 0.18))})`, opacity: ramp(T, a, 0.12), fontFamily: COND, fontWeight: 700, fontSize: size, letterSpacing: "0.12em", color: C.red, border: `${size / 12}px solid ${C.red}`, padding: `0 ${size / 3}px`, background: "rgba(10,16,28,0.45)", whiteSpace: "nowrap", zIndex: 5 }}>{text}</div>
  );
};
/** Minuteman vs Iceman: simple silhouettes (illustration) */
const Missiles: React.FC<{ T: number; at: number; iceAt: number }> = ({ T, at: a, iceAt }) => {
  const k1 = ramp(T, a, 0.7, easeIO), k2 = ramp(T, iceAt, 0.7, easeIO);
  const body = (stages: number[], x: number, label: string, sub: string, k: number, col: string) => {
    let yy = 900;
    return (
      <g opacity={k} transform={`translate(${x},${(1 - k) * 60})`}>
        {stages.map((h, i) => { yy -= h; return <rect key={i} x={-34} y={yy} width={68} height={h - 6} fill={i % 2 ? "#cfc6b2" : "#e9e0cc"} stroke="#0a101c" strokeWidth={2} />; })}
        <path d={`M-34 ${yy} Q0 ${yy - 130} 34 ${yy} Z`} fill={col} />
        <text x={0} y={960} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={56} fill={C.cream}>{label}</text>
        <text x={0} y={1005} textAnchor="middle" fontFamily={SANS} fontSize={24} fill={C.cream2}>{sub}</text>
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ transform: "translateY(-110px)" }}>
        {body([200, 160, 120], 700, "MINUTEMAN", "U.S. Air Force · 3 stages", k1, "#9aa4b0")}
        {body([200, 160], 1220, "ICEMAN", "U.S. Army proposal · 2 stages", k2, C.red)}
      </svg>
      <Tag T={T} at={a} until={1e9} left>Illustration · shapes simplified</Tag>
    </AbsoluteFill>
  );
};

// ---------- the cold open: hard cuts on the words ----------
type MShot = { id: string; t: number; img?: boolean; geo?: GeoKey; from?: number; ox?: number; oy?: number; z?: [number, number]; tag?: string };
const MonShot: React.FC<{ s: MShot; T: number; b: number }> = ({ s, T, b }) => {
  const f = useCurrentFrame();
  const p = easeIO(clamp01((T - s.t) / Math.max(0.4, b - s.t)));
  const [z0, z1] = s.z ?? [1.02, 1.1];
  const pop = 1 + 0.035 * (1 - ease(clamp01((T - s.t) / 0.13)));
  const z = lerp(z0, z1, p) * pop;
  const pos = `${(s.ox ?? 0.5) * 100}% ${(s.oy ?? 0.5) * 100}%`;
  const style: React.CSSProperties = { position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos };
  const local = Math.max(0, Math.round((T - s.t + (s.from ?? 0)) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {s.img || s.geo ? (
        <Img src={staticFile(s.geo ? `v22/geo/${s.geo}.jpg` : `v22/img/${s.id}.jpg`)} style={{ ...style, filter: s.geo ? "contrast(1.05)" : "contrast(1.12) brightness(0.95)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(`v22/clips/${s.id}.mp4`)} muted style={style} />
        </Sequence>
      )}
      <FilmLook frame={f} strength={0.8} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {s.tag ? <Tag T={T} at={s.t + 0.15} until={b} top={70}>{s.tag}</Tag> : null}
    </AbsoluteFill>
  );
};
/** video first: a document line pops out over the film for a moment (≤ 2.5 s), then the film is back */
const Pop: React.FC<{ id: string; r: Rect; T: number; a: number; b: number; src?: string }> = ({ id, r, T, a, b, src = FBI }) => {
  if (T < a - 0.01 || T > b + 0.3) return null;
  const k = inOut(T, a, b, 0.3, 0.3);
  return (
    <AbsoluteFill>
      <PopLine id={id} r={r} k={k} T={T} at={a} />
      <AbsoluteFill style={{ opacity: k }}><Tag T={T} at={a} until={b} left>{src}</Tag></AbsoluteFill>
    </AbsoluteFill>
  );
};
const Montage: React.FC<{ T: number; shots: MShot[]; end: number }> = ({ T, shots, end }) => {
  let i = shots.length - 1;
  while (i > 0 && T < shots[i].t) i--;
  const b = i + 1 < shots.length ? shots[i + 1].t : end;
  return <MonShot key={i} s={shots[i]} T={T} b={b} />;
};

// ---------- the scenes ----------
const L: Layer[] = [];
const add = (a: number, b: number, r: R, fi = 0.45, fo = 0.45) => L.push({ a, b, fi, fo, r });
const NOCLIP = { ox: 0.5 };
const TT = "fbi-p070"; // the teletype, Dallas to Director, 7-8-47 (FBI 62-HQ-83894 p.70)
// teletype lines (fractions of the scan, measured on out/v22/p70grid.jpg)
const TL = {
  head: [0.09, 0.203, 0.71, 0.228] as Rect, // FBI DALLAS 7-8-47 6-17 PM
  urgent: [0.6, 0.234, 0.69, 0.257] as Rect,
  flying: [0.09, 0.264, 0.25, 0.288] as Rect, // FLYING DISC
  curtan: [0.56, 0.264, 0.93, 0.288] as Rect, // MAJOR CURTAN, HEADQUARTERS
  object: [0.09, 0.326, 0.88, 0.349] as Rect, // PURPORTING TO BE A FLYING DISC WAS RECOVERED NEAR ROSWELL, NEW
  hex: [0.33, 0.356, 0.93, 0.379] as Rect, // THE DISC IS HEXAGONAL IN SHAPE AND WAS SUSPENDED
  cable: [0.09, 0.386, 0.84, 0.409] as Rect, // FROM A BALLON BY CABLE, WHICH BALLON WAS APPROXIMATELY TWENTY
  resembles: [0.09, 0.447, 0.85, 0.47] as Rect, // FOUND RESEMBLES A HIGH ALTITUDE WEATHER BALLOON WITH A RADAR
  reflector: [0.09, 0.477, 0.88, 0.5] as Rect, // REFLECTOR, BUT THAT TELEPHONIC CONVERSATION BETWEEN THEIR OFFICE
  borne: [0.09, 0.506, 0.82, 0.529] as Rect, // AND WRIGHT FIELD HAD NOT BORNE OUT THIS BELIEF.
  plane: [0.09, 0.536, 0.98, 0.559] as Rect, // BALLOON BEING TRANSPORTED TO WRIGHT FIELD BY SPECIAL PLANE
  nofurther: [0.48, 0.686, 0.86, 0.709] as Rect, // NO FURTHER INVESTIGATION BEING
  conducted: [0.09, 0.716, 0.23, 0.739] as Rect,
};
const PAGE: Rect = [0.04, 0.03, 0.96, 0.8];

// video-first (owner lock 2026-11-15): every line is carried by real film; documents only pop in for a moment.
const TEL = "“Telephone and Telegraph” (1946) · Prelinger Archives, public domain";
const TGM = "“Telegram for America” (1956) · Prelinger Archives, public domain";
const NEWS = "“Newspaper Story” (1950) · Prelinger Archives, public domain";
const COW = "“American Cowboy” (1950) · Prelinger Archives, public domain";
const TOWN = "“The Town” (1945) · Prelinger Archives, public domain";
const THUN = "USAF film, Project Thunderstorm, 1947 · NARA 341-ROSWELL-8";
const SAM = "Maj. Gen. John Samford on “flying saucers,” Pentagon, 1952 · NARA 111-LC-30875";
const B29 = "Army Air Forces film, B-29 Superfortress · NARA 111-ADC-1808";
const MOS = "May Day parade, Moscow · newsreel, NARA 111-LC-41530";
const WIT = "USAF interview for the Roswell inquiry, 1990s · NARA 341-ROSWELL-19";

// 1 · cold open: 6:17 p.m., a teletype room; the line itself pops out of the real page
add(0, S(2) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(2)} shots={[
      { id: "tt_machines", t: 0, from: 1.2, z: [1.04, 1.12], tag: TEL },
      { id: "tg_key", t: w(1, "Six") - 0.1, from: 1, z: [1.08, 1.0], tag: TGM },
      { id: "tt_room", t: w(1, "FBI") - 0.1, from: 1.5, tag: TEL },
      { id: "tg_ticker", t: w(1, "urgent") - 0.1, from: 1, z: [1.1, 1.2], tag: TGM },
    ]} />
    <Pop id={TT} r={TL.object} T={T} a={w(1, "purporting") - 0.15} b={S(2) - 0.3} />
    <DateCard T={T} at={0.3} until={w(1, "urgent") - 0.1} text="JULY 8, 1947" sub="6:17 p.m. · FBI Dallas" x={120} y={760} />
  </>
), 0, 0.2);

// 2 · public for years; the Pentagon puts it in its 2026 UFO files
add(S(2) - 0.2, S(3) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(3)} shots={[
      { id: "th_archive", t: S(2) - 0.2, from: 1, tag: THUN },
      { id: TT, img: true, t: w(2, "years.") - 0.1, z: [1.0, 1.08], oy: 0.2 },
      { id: "sam_officer", t: w(2, "Pentagon") - 0.15, from: 1, z: [1.02, 1.1], tag: SAM },
    ]} />
    <Stamp T={T} at={w(2, "UFO") - 0.1} text="PENTAGON · UFO FILES · MAY 2026" x={960} y={840} size={64} />
  </>
), 0.3);

// 3 · "proof" for decades → we read all of it
add(S(3) - 0.2, S(4) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(4)} shots={[
      { id: "sam_desk", t: S(3) - 0.2, from: 0.5, z: [1.0, 1.08], tag: SAM },
      { id: "fbi-p088", img: true, t: w(3, "crashed") - 0.08, z: [1.15, 1.25], oy: 0.45, tag: "Photo of a “disc” sent to the FBI, 1947 · FBI file 62-HQ-83894" },
      { id: "tg_rows", t: w(3, "read") - 0.08, from: 1, z: [1.0, 1.1], tag: TGM },
      { id: "tt_room2", t: w(3, "files") - 0.08, from: 2, tag: TEL },
    ]} />
    <Big T={T} at={w(3, "proof") - 0.1} until={w(3, "So") - 0.1} size={96} y={420} italic>“Proof.”</Big>
  </>
), 0.3);

// 4 · signature, title card ≤ 2.3 s, then the presses roll under the tagline
add(S(4) - 0.2, S(5) - 0.2, (T) => (
  <Navy T={T}>
    {T >= S(4) + 2.3 ? <Montage T={T} end={S(5)} shots={[{ id: "np_press", t: S(4) + 2.3, from: 1, tag: NEWS }]} /> : null}
    <div style={{ position: "absolute", left: 0, top: 260, width: 1920, textAlign: "center", opacity: ramp(T, S(4), 0.5) * (1 - ramp(T, S(4) + 2.1, 0.25)) }}><Star size={64} /></div>
    <Lbl T={T} at={S(4) + 0.1} until={S(4) + 2.3} y={380} color={C.cream2}>Declassified · Episode 4</Lbl>
    <Big T={T} at={S(4) + 0.2} until={S(4) + 2.3} size={130} y={430}>The Roswell File</Big>
    <Lbl T={T} at={w(4, "Footnote")} y={640} color={C.red}>Footnote America · We read the file</Lbl>
  </Navy>
), 0.35);

// 5 · summer 1947: discs everywhere; the FBI file fills up
add(S(5) - 0.2, S(6) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(6)} shots={[
      { id: "tw_street", t: S(5) - 0.2, from: 1, tag: TOWN },
      { id: "tw_hill", t: w(5, "everywhere.") - 0.08, from: 2, z: [1.0, 1.08], tag: TOWN },
      { id: "th_pilots", t: w(5, "Pilots.") - 0.08, from: 1, tag: THUN },
      { id: "cw_cattle", t: w(5, "Farmers.") - 0.08, from: 1, tag: COW },
      { id: "tw_porch", t: w(5, "Families") - 0.08, from: 1, tag: TOWN },
      { id: "tt_women", t: w(5, "FBI") - 0.08, from: 1, tag: TEL },
      { id: "tg_envelope", t: w(5, "Letters") - 0.08, from: 1.5, tag: TGM },
      { id: "np_read", t: w(5, "clippings.") - 0.08, from: 1, tag: NEWS },
      { id: "fbi-p092", img: true, t: w(5, "Drawings.") - 0.08, z: [1.05, 1.15], tag: "FBI file 62-HQ-83894 · “Flying discs” · 1947" },
    ]} />
    <DateCard T={T} at={S(5)} until={w(5, "Pilots.") - 0.1} text="SUMMER 1947" x={140} y={120} />
  </>
), 0.3);

// 6 · July 8: the Army (the B-29 base at Roswell) makes it official; the local paper's headline over the presses
add(S(6) - 0.2, S(7) - 0.2, (T) => (
  <>
    {T < w(6, "base") - 0.1 ? (
      <Montage T={T} end={w(6, "base")} shots={[{ id: "b29_ground", t: S(6) - 0.2, from: 1, tag: B29 }]} />
    ) : T < w(6, "afternoon") - 0.1 ? (
      <Geo T={T} g="usa" cam={[[0.85, 1200, 675], [2.6, ...GPX("usa", "Roswell")] as [number, number, number]]} mv={[w(6, "base"), w(6, "announced")]}
        pins={[{ name: "Roswell Army Air Field", at: w(6, "Roswell,"), color: C.red }]} />
    ) : (
      <>
        <Montage T={T} end={S(7)} shots={[
          { id: "np_press2", t: w(6, "afternoon") - 0.1, from: 1, tag: NEWS },
          { id: "np_plate", t: w(6, "front") - 0.1, from: 1, z: [1.05, 1.15], tag: NEWS },
        ]} />
        <AbsoluteFill style={{ background: "rgba(6,9,16,0.35)" }} />
        {T >= w(6, "RAAF") - 0.2 ? <TypeQuote T={T} at={w(6, "RAAF") - 0.2} head="ROSWELL DAILY RECORD · TUESDAY, JULY 8, 1947 · FRONT PAGE" text="RAAF Captures Flying Saucer On Ranch In Roswell Region" src="Headline text as printed (typeset here; the original page is not public domain)" size={88} rate={24} overFilm /> : null}
      </>
    )}
    <DateCard T={T} at={S(6)} until={w(6, "Roswell,") - 0.1} text="JULY 8" x={140} y={140} />
  </>
), 0.3);

// 7 · Fort Worth: "a weather balloon"
add(S(7) - 0.2, S(8) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(8)} shots={[
      { id: "np_paper", t: S(7) - 0.2, from: 0.5, tag: NEWS },
      { id: "b29_taxi", t: w(7, "Fort") - 0.1, from: 1, tag: B29 },
      { id: "rw_launch", t: w(7, "general") - 0.1, tag: FILM },
      { id: "rw_balloon_rise", t: w(7, "weather") - 0.1, tag: FILM },
    ]} />
    <Lbl T={T} at={w(7, "Fort") - 0.1} until={w(7, "general") - 0.1} y={880} color={C.cream} size={44}>Fort Worth · Eighth Air Force HQ</Lbl>
    <Big T={T} at={w(7, "weather") - 0.2} size={110} y={760}>“A weather balloon.”</Big>
  </>
), 0.3);

// 8 · the phone call; one line has kept Roswell alive
add(S(8) - 0.2, S(9) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(9)} shots={[
      { id: "b29_walk", t: S(8) - 0.2, from: 1, tag: B29 },
      { id: "th_phone", t: w(8, "phone") - 0.1, from: 1, z: [1.05, 1.12], tag: THUN },
      { id: "tt_switch", t: w(8, "called") - 0.1, from: 1, tag: TEL },
      { id: "tg_usmap", t: w(8, "FBI.") - 0.1, from: 1, z: [1.0, 1.08], tag: TGM },
      { id: TT, img: true, t: w(8, "What") - 0.1, z: [1.0, 1.1], oy: 0.3, tag: FBI },
      { id: "tg_banks", t: w(8, "line") - 0.25, from: 1, z: [1.06, 1.0], tag: TGM },
    ]} />
    {T >= w(8, "line") - 0.25 ? <AbsoluteFill style={{ background: "rgba(6,9,16,0.4)" }} /> : null}
    <Big T={T} at={w(8, "line") - 0.2} size={120} y={420} color={C.red}>One line.</Big>
  </>
), 0.3);

// 9 · the rancher and the debris list
add(S(9) - 0.2, S(10) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(10)} shots={[
      { id: "nm_desert", t: S(9) - 0.2, from: 1, tag: "New Mexico high desert today · Pixabay (free licence)" },
      { id: "cw_riders", t: w(9, "rancher") - 0.1, from: 1, tag: COW },
      { id: "cw_herd", t: w(9, "scattered") - 0.1, from: 1, tag: COW },
      { id: "np_phone", t: w(9, "told") - 0.1, from: 1, tag: NEWS },
      { id: "cw_valley", t: w(9, "Rubber") - 0.15, from: 1, z: [1.0, 1.06], tag: COW },
    ]} />
    {T >= w(9, "Rubber") - 0.15 ? <Shade o={0.6} side="left" /> : null}
    <DateCard T={T} at={w(9, "June") - 0.1} until={w(9, "told") - 0.1} text="JUNE 14, 1947" sub="Foster ranch, near Corona, New Mexico" x={140} y={160} />
    <Lbl T={T} at={w(9, "Rubber") - 0.1} y={300} x={140} align="left" color={C.cream} size={60}>Rubber strips</Lbl>
    <Lbl T={T} at={w(9, "Tinfoil.") - 0.1} y={390} x={140} align="left" color={C.cream} size={60}>Tinfoil</Lbl>
    <Lbl T={T} at={w(9, "tough") - 0.2} y={480} x={140} align="left" color={C.cream} size={60}>A rather tough paper</Lbl>
    <Lbl T={T} at={w(9, "sticks.") - 0.1} y={570} x={140} align="left" color={C.cream} size={60}>Sticks</Lbl>
  </>
), 0.3);

// 10 · five pounds (the real debris photo, briefly); the flowered tape → the radar target being built
add(S(10) - 0.2, S(11) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(11)} shots={[
      { id: "usaf1995-p-857", img: true, t: S(10) - 0.2, z: [1.15, 1.3], oy: 0.2, tag: `${USAF95} · Mogul radar-target debris` },
      { id: "rw_target", t: w(10, "detail.") - 0.1, from: 1, tag: FILM },
    ]} />
    <DateCard T={T} at={w(10, "five") - 0.1} until={w(10, "detail.") - 0.1} text="≈ 5 LB" x={140} y={160} />
    <Big T={T} at={w(10, "flowers") - 0.3} size={72} y={760} italic>“tape with flowers printed upon it”</Big>
  </>
), 0.3);

// 11 · remember those flowers (open loop 2)
add(S(11) - 0.2, S(12) - 0.2, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 360, width: 1920, textAlign: "center", opacity: ramp(T, S(11), 0.4) }}><Star size={90} /></div>
    <Big T={T} at={S(11)} size={110} y={480}>Remember those flowers.</Big>
  </Navy>
), 0.3, 0.6);

// 12 · "Twice."
add(S(12) - 0.2, S(13) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["rw_launch", S(12) - 0.2], ["rw_balloon_high", w(12, "Twice.") - 0.1]]} end={S(13)} dim={0.2} />
    <Big T={T} at={w(12, "Twice.") - 0.1} until={w(12, "This,") - 0.1} size={140} y={400}>Twice.</Big>
    <Big T={T} at={w(12, "either") - 0.3} size={80} y={760} italic>Not like either of them.</Big>
    <Tag T={T} at={S(12)} until={S(13)} top={70}>{FILM}</Tag>
  </>
), 0.3);

// 13–15 · reading the teletype: film under every sentence, each quoted line pops out of the real page for ≈ 2 s
add(S(13) - 0.2, S(16) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(16)} shots={[
      { id: "tt_machines", t: S(13) - 0.2, from: 3.5, z: [1.1, 1.18], tag: TEL },
      { id: "b29_land", t: w(13, "Major") - 0.15, from: 1, tag: B29 },
      { id: "tg_wallphone", t: w(13, "called") - 0.1, from: 1, tag: TGM },
      { id: "tg_operator", t: w(13, "stop") - 0.1, from: 3, tag: TGM },
      { id: "rw_launch2", t: w(14, "suspended") - 0.1, tag: FILM },
      { id: "th_balloon", t: w(14, "twenty") - 0.15, from: 1, tag: THUN },
      { id: "th_radar", t: S(15) - 0.2, from: 1, z: [1.0, 1.1], tag: THUN },
      { id: "rw_target2", t: w(15, "reflector.") - 0.3, tag: FILM },
      { id: "tg_ticker", t: w(15, "then") - 0.1, from: 3, z: [1.15, 1.25], tag: TGM },
    ]} />
    <Pop id={TT} r={TL.head} T={T} a={w(13, "Dallas,") - 0.1} b={w(13, "Major") - 0.25} />
    <Pop id={TT} r={TL.object} T={T} a={w(13, "flying") - 0.6} b={S(14) - 0.05} />
    <Pop id={TT} r={TL.hex} T={T} a={S(14) - 0.05} b={w(14, "suspended") - 0.15} />
    <Pop id={TT} r={TL.resembles} T={T} a={w(15, "resembles") - 0.2} b={w(15, "reflector.") - 0.35} />
    <Lbl T={T} at={w(14, "twenty") - 0.1} until={S(15) - 0.1} y={880} color={C.cream} size={44}>≈ 20 ft balloon</Lbl>
  </>
), 0.3);
// 16 · THE LINE: the room goes dark, one spotlight (the payoff page, held on purpose)
add(S(16) - 0.2, S(17) - 0.2, (T) => (
  <>
    <Doc id={TT} T={T} a={S(16) - 0.2} b={S(17)} src={FBI} from={[0.05, 0.46, 0.95, 0.56]} to={[0.08, 0.49, 0.85, 0.545]} hl={[{ r: TL.borne, at: w(16, "Wright") - 0.2, dur: 2.0 }]} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 22% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,${0.75 * ramp(T, w(16, "borne") - 0.5, 0.8)}) 100%)` }} />
  </>
), 0.4);
// 17 · Wright Field (Dayton, Ohio); special plane
add(S(17) - 0.2, S(18) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(18)} shots={[
      { id: "th_dayton", t: S(17) - 0.2, from: 1, z: [1.0, 1.1], tag: THUN },
      { id: "th_planes2", t: w(17, "sent") - 0.1, from: 1, tag: THUN },
      { id: "th_lab", t: w(17, "examine.") - 0.3, from: 2, tag: THUN },
      { id: "rw_c47", t: w(17, "special") - 0.3, tag: FILM },
    ]} />
    <Lbl T={T} at={S(17)} until={w(17, "sent") - 0.1} y={880} color={C.cream} size={44}>Wright Field · Dayton, Ohio</Lbl>
    <Pop id={TT} r={TL.plane} T={T} a={w(17, "teletype") - 0.1} b={w(17, "special") - 0.35} />
    <Big T={T} at={w(17, "special") - 0.1} size={96} y={790} color={C.red}>By special plane.</Big>
  </>
), 0.3);
// 18 · the recap over the bombers + "No further investigation being conducted."
add(S(18) - 0.2, S(19) - 0.2, (T) => (
  <>
    {T < w(18, "reaction?") - 0.1 ? (
      <>
        <Montage T={T} end={w(18, "reaction?")} shots={[
          { id: "b29_fly", t: S(18) - 0.2, from: 0.5, tag: B29 },
          { id: "rw_c47", t: w(18, "ships") - 0.1, from: 2, tag: FILM },
        ]} />
        <AbsoluteFill style={{ background: "rgba(6,9,16,0.5)" }} />
        <Lbl T={T} at={w(18, "weather") - 0.2} y={300} color={C.cream} size={64}>1 · “A weather balloon.”</Lbl>
        <Lbl T={T} at={w(18, "experts") - 0.2} y={440} color={C.cream} size={64}>2 · Its own experts aren't so sure.</Lbl>
        <Lbl T={T} at={w(18, "special") - 0.1} y={580} color={C.red} size={64}>3 · Shipped out on a special flight.</Lbl>
      </>
    ) : (
      <>
        <Montage T={T} end={S(19)} shots={[{ id: "tt_room2", t: w(18, "reaction?") - 0.1, from: 3.5, tag: TEL }]} />
        <Pop id={TT} r={TL.nofurther} T={T} a={w(18, "No") - 0.2} b={S(19) - 0.1} />
        <Stamp T={T} at={w(18, "conducted.") + 0.2} text="CASE CLOSED" x={1380} y={760} size={70} />
      </>
    )}
  </>
), 0.3);

// 19 · thirty years of silence; the legend returns
add(S(19) - 0.2, S(20) - 0.2, (T) => (
  <>
    {T < w(19, "bodies.") - 0.15 ? (
      <Montage T={T} end={w(19, "bodies.")} shots={[
        { id: "tw_kids", t: S(19) - 0.2, from: 1, tag: TOWN },
        { id: "tw_reader", t: w(19, "Books.") - 0.1, from: 0.5, tag: TOWN },
        { id: "wit_1", t: w(19, "Witnesses.") - 0.1, from: 1, tag: WIT },
      ]} />
    ) : null}
    {T < w(19, "Books.") - 0.1 ? <AbsoluteFill style={{ background: "rgba(6,9,16,0.45)" }} /> : null}
    <DateCard T={T} at={S(19)} until={w(19, "Books.") - 0.1} text="1947 → 1978" sub="almost nobody talks about Roswell" x={560} y={300} />
    <Lbl T={T} at={w(19, "Books.") - 0.1} until={w(19, "Witnesses.") - 0.1} y={880} color={C.cream} size={64}>Books.</Lbl>
    <Lbl T={T} at={w(19, "Witnesses.") - 0.1} until={w(19, "bodies.") - 0.15} y={880} color={C.cream} size={64}>Witnesses.</Lbl>
    {T >= w(19, "bodies.") - 0.15 ? <TypeQuote T={T} at={w(19, "bodies.") - 0.15} text="BODIES." src="The Roswell legend, late 1970s onward" size={140} rate={12} /> : null}
  </>
), 0.3);

// 20 · soft invite
add(S(20) - 0.2, S(21) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(21)} shots={[{ id: "tg_operator", t: S(20) - 0.2, from: 0.5, z: [1.0, 1.1], tag: TGM }]} />
    <AbsoluteFill style={{ background: "rgba(6,9,16,0.5)" }} />
    <DateCard T={T} at={w(20, "ninety-four,") - 0.3} until={w(20, "what") - 0.1} text="1994" x={140} y={160} />
    <Big T={T} at={w(20, "what") - 0.1} size={92} y={420}>What would you have believed?</Big>
    <Lbl T={T} at={w(20, "comments.") - 0.2} y={600} color={C.red}>Tell me in the comments</Lbl>
  </>
), 0.3);

// 21 · 1994: Schiff asks Congress's auditors (GAO)
add(S(21) - 0.2, S(22) - 0.2, (T) => (
  <>
    {T < w(21, "Schiff,") - 0.1 ? (
      <Montage T={T} end={w(21, "Schiff,")} shots={[{ id: "rw_capitol", t: S(21) - 0.2, tag: FILM }]} />
    ) : T < w(21, "searched") - 0.1 ? (
      <Geo T={T} g="usa" cam={[[1.0, 1200, 675], [2.0, ...GPX("usa", "Washington")] as [number, number, number]]} mv={[w(21, "Schiff,"), w(21, "auditors")]}
        lines={[{ ps: gc(PLACE.Roswell, PLACE.Washington), at: w(21, "Congress's") - 0.2, dur: 1.2, color: C.red, dash: true }]}
        pins={[{ name: "New Mexico · Rep. Steven Schiff", at: w(21, "Schiff,"), color: C.cream }, { name: "Washington · GAO", at: w(21, "auditors"), color: C.red }]} />
    ) : (
      <Clips T={T} cuts={[["rw_archive", w(21, "searched") - 0.1], ["rw_shelves", w(21, "year.") - 0.3]]} end={S(22)} />
    )}
    <DateCard T={T} at={S(21)} until={w(21, "Schiff,") - 0.1} text="1994" x={140} y={140} />
    <Big T={T} at={w(21, "year.") - 0.4} size={84} y={800}>More than a year of searching.</Big>
  </>
), 0.3);

// 22 · exactly two documents (each shown for a moment)
add(S(22) - 0.2, S(23) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(23)} shots={[
      { id: "th_archive", t: S(22) - 0.2, from: 3, z: [1.08, 1.16], tag: GAO },
      { id: "usaf1995-p-853", img: true, t: w(22, "short") - 0.1, z: [1.0, 1.08], oy: 0.15, tag: "Combined History, 509th Bomb Group & Roswell AAF, 1947 · USAF 1995 report" },
      { id: TT, img: true, t: w(22, "teletype.") - 0.1, z: [1.0, 1.08], oy: 0.25, tag: FBI },
    ]} />
    <Big T={T} at={w(22, "two") - 0.15} until={w(22, "short") - 0.1} size={220} y={330} color={C.red}>2</Big>
  </>
), 0.3);

// 23 · destroyed: who, when, on whose authority
add(S(23) - 0.2, S(24) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(24)} shots={[
      { id: "tg_rows", t: S(23) - 0.2, from: 3, tag: TGM },
      { id: "th_archive", t: w(23, "administrative") - 0.2, from: 0.3, z: [1.0, 1.06], tag: THUN },
      { id: "tg_banks", t: w(23, "outgoing") - 0.2, from: 3, tag: TGM },
      { id: "rw_shelves", t: w(23, "Nobody") - 0.1, from: 2.5, z: [1.1, 1.2], tag: FILM },
    ]} />
    <AbsoluteFill style={{ background: "rgba(6,9,16,0.55)" }} />
    <Lbl T={T} at={w(23, "administrative") - 0.2} y={200} color={C.cream} size={40}>Administrative records · 1945–49</Lbl>
    <Lbl T={T} at={w(23, "outgoing") - 0.2} y={270} color={C.cream} size={40}>Outgoing messages · 1946–49</Lbl>
    <Stamp T={T} at={w(23, "destroyed.") - 0.05} text="DESTROYED" x={960} y={470} size={110} />
    <Lbl T={T} at={w(23, "who") - 0.1} y={690} x={260} w={400} align="left" color={C.red} size={56}>WHO? ____</Lbl>
    <Lbl T={T} at={w(23, "when.") - 0.1} y={690} x={760} w={400} align="left" color={C.red} size={56}>WHEN? ____</Lbl>
    <Lbl T={T} at={w(23, "authority.") - 0.3} y={690} x={1260} w={500} align="left" color={C.red} size={56}>AUTHORITY? ____</Lbl>
    <Tag T={T} at={S(23)} until={S(24)} left>{GAO}</Tag>
  </>
), 0.3);

// 24 · "yes. Just not what you think." (1.5 s of silence is in the VO before the last sentence)
add(S(24) - 0.2, S(25) - 0.2, (T) => (
  <>
    {T < w(24, "Just") - 0.1 ? (
      <Montage T={T} end={w(24, "Just")} shots={[
        { id: "sam_close", t: S(24) - 0.2, from: 1, z: [1.0, 1.06], tag: SAM },
        { id: "sam_map", t: w(24, "Air") - 0.1, from: 1, tag: SAM },
      ]} />
    ) : <Navy T={T} />}
    {T < w(24, "Just") - 0.1 ? <AbsoluteFill style={{ background: "rgba(6,9,16,0.45)" }} /> : null}
    <Big T={T} at={S(24)} until={w(24, "Air") - 0.1} size={84} y={420} italic>Was the government hiding something?</Big>
    <Big T={T} at={w(24, "yes.") - 0.1} until={w(24, "Just") - 0.1} size={180} y={380} color={C.red}>Yes.</Big>
    <Big T={T} at={w(24, "Just") - 0.1} size={110} y={420}>Just not what you think.</Big>
  </>
), 0.3);

// 25 · 1947: the fear is a Soviet bomb; the Soviet Union is sealed off; maybe you can hear them
add(S(25) - 0.2, S(26) - 0.2, (T) => (
  <>
    {T < w(25, "maybe,") - 0.1 ? (
      <Montage T={T} end={w(25, "maybe,")} shots={[
        { id: "rw_nuke", t: S(25) - 0.2, tag: FILM },
        { id: "mo_square", t: w(25, "Soviet") - 0.1, from: 1, tag: MOS },
        { id: "mo_kremlin", t: w(25, "sealed") - 0.1, from: 1, z: [1.0, 1.08], tag: MOS },
        { id: "mo_rockets", t: w(25, "test") - 0.1, from: 1, tag: MOS },
      ]} />
    ) : (
      <Geo T={T} g="globe" cam={[[1.0, 1200, 675], [1.4, ...GPX("globe", "USSR")] as [number, number, number]]} mv={[w(25, "maybe,"), E(25)]}
        pins={[{ name: "New Mexico", ll: PLACE.Alamogordo, at: w(25, "maybe,"), color: C.cream }, { name: "Soviet Union", ll: PLACE.USSR, at: w(25, "maybe,") + 0.3, color: C.red }]} />
    )}
    <DateCard T={T} at={S(25)} until={w(25, "Soviet") - 0.1} text="1947" x={140} y={140} />
    <Big T={T} at={w(25, "hear") - 0.3} size={110} y={800} italic>Maybe you could hear them.</Big>
  </>
), 0.3);

// ---------- part 3 · video-first (owner lock 2026-11-15) ----------
const SEIS = "“Men, Steel and Earthquakes” (1960) · Prelinger Archives, public domain";
const GOS = "“Gossip” (1953) · Prelinger Archives, public domain";
const ICEF = "U.S. Army film “City Under the Ice” · NARA, public domain";

// 26 · Project Mogul: balloon trains with microphones; Top Secret
add(S(26) - 0.2, S(27) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(27)} shots={[
      { id: "rw_launch", t: S(26) - 0.2, tag: FILM },
      { id: "rw_launch2", t: w(26, "Strings") - 0.1, tag: FILM },
      { id: "rw_balloon_high", t: w(26, "microphones,") - 0.2, tag: FILM },
      { id: "th_lab", t: w(26, "listening") - 0.1, from: 1, tag: THUN },
      { id: "rw_nuke", t: w(26, "blast") - 0.15, tag: FILM },
      { id: "rw_mogul_letter", t: w(26, "classified") - 0.1, from: 2.5, z: [1.05, 1.15], tag: FILM },
      { id: "th_balloon", t: w(26, "Most") - 0.1, from: 1, tag: THUN },
    ]} />
    <Big T={T} at={w(26, "Mogul.") - 0.3} until={w(26, "Strings") - 0.1} size={150} y={380}>PROJECT MOGUL</Big>
    <Lbl T={T} at={w(26, "hundreds") - 0.1} until={w(26, "listening") - 0.1} y={880} color={C.cream} size={44}>Balloon trains · up to ~650 ft long</Lbl>
    {T >= w(26, "Top") - 0.1 ? <Stamp T={T} at={w(26, "Top") - 0.1} text="TOP SECRET" x={1300} y={300} size={100} /> : null}
    <Lbl T={T} at={w(26, "weather") - 0.2} y={900} color={C.cream}>Most of the crew were told: weather research</Lbl>
  </>
), 0.3);

// 27 · the radar reflectors: balsa, foil, pink tape printed with flowers (loop 2 closed)
add(S(27) - 0.2, S(28) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(28)} shots={[
      { id: "rw_target", t: S(27) - 0.2, tag: FILM },
      { id: "rw_target2", t: w(27, "balsa") - 0.1, tag: FILM },
      { id: "usaf1995-p-878", img: true, t: w(27, "toy") - 0.1, z: [1.1, 1.22], oy: 0.35, tag: `${USAF95} · Mogul radar targets` },
      { id: "rw_radar_truck", t: w(27, "pink") - 0.25, tag: FILM },
    ]} />
    {T >= w(27, "pink") - 0.25 ? <AbsoluteFill style={{ background: "rgba(6,9,16,0.4)" }} /> : null}
    <Big T={T} at={w(27, "pink") - 0.2} until={w(27, "flowers.") - 0.2} size={110} y={760} color={C.red}>Pink tape.</Big>
    <Big T={T} at={w(27, "flowers.") - 0.3} size={110} y={760}>Printed with flowers.</Big>
  </>
), 0.3);

// 28 · Flight 4: launched June 4 at Alamogordo, lost; ten days later, Brazel's debris
add(S(28) - 0.2, S(29) - 0.2, (T) => (
  <>
    {T < w(28, "Alamogordo,") - 0.1 ? (
      <Montage T={T} end={w(28, "Alamogordo,")} shots={[{ id: "rw_launch3", t: S(28) - 0.2, tag: FILM }]} />
    ) : T < w(28, "Ten") - 0.1 ? (
      <Geo T={T} g="newmexico" cam={[[0.8, 1200, 675], [1.15, ...GPX("newmexico", "White Sands")] as [number, number, number]]} mv={[w(28, "Alamogordo,"), w(28, "lost")]}
        lines={[{ ps: gc(PLACE.Alamogordo, PLACE["Foster ranch"], 24), at: w(28, "lost") - 0.1, dur: 1.6, color: C.red, dash: true }]}
        pins={[{ name: "Alamogordo · Flight 4 launch", at: w(28, "Alamogordo,") - 0.1, color: C.red }, { name: "Foster ranch (approx.)", at: w(28, "never") - 0.1, color: C.cream }]} />
    ) : (
      <Montage T={T} end={S(29)} shots={[{ id: "cw_herd", t: w(28, "Ten") - 0.1, from: 2.5, tag: COW }]} />
    )}
    <DateCard T={T} at={w(28, "June") - 0.1} until={w(28, "lost") - 0.1} text="JUNE 4" sub="Flight No. 4" x={140} y={140} />
    <DateCard T={T} at={w(28, "Ten") - 0.1} text="JUNE 14" sub="ten days later" x={140} y={140} color={C.red} />
  </>
), 0.3);

// 29 · not everyone accepts it: critics vs. Charles Moore's wind analysis (fact: disputed, both sides shown)
add(S(29) - 0.2, S(30) - 0.2, (T) => (
  <>
    {T < w(29, "conclusion:") - 0.1 ? (
      <Montage T={T} end={w(29, "conclusion:")} shots={[
        { id: "th_archive", t: S(29) - 0.2, from: 1, tag: THUN },
        { id: "nm_desert", t: w(29, "winds") - 0.1, from: 3, tag: "New Mexico high desert today · Pixabay (free licence)" },
        { id: "tg_operator", t: w(29, "diary") - 0.15, from: 2, tag: TGM },
        { id: "rw_launch", t: w(29, "Charles") - 0.1, from: 2.5, tag: FILM },
        { id: "th_balloon", t: w(29, "worked") - 0.1, from: 3, tag: THUN },
      ]} />
    ) : (
      <Geo T={T} g="newmexico" cam={[[1.15, ...GPX("newmexico", "White Sands")] as [number, number, number], [1.0, 1200, 675]]} mv={[w(29, "conclusion:"), E(29)]}
        lines={[{ ps: gc(PLACE.Alamogordo, PLACE["Foster ranch"], 24), at: w(29, "conclusion:"), dur: 1.4, color: C.red }]}
        pins={[{ name: "Alamogordo", at: w(29, "conclusion:"), color: C.red }, { name: "Foster ranch", at: w(29, "Brazel") - 0.2, color: C.cream }]} />
    )}
    {T < w(29, "conclusion:") - 0.1 ? <AbsoluteFill style={{ background: "rgba(6,9,16,0.35)" }} /> : null}
    <Lbl T={T} at={w(29, "Critics") - 0.1} until={w(29, "But") - 0.1} y={880} color={C.cream} size={44}>Critics: the winds that week · Albert Crary's field diary</Lbl>
    <Lbl T={T} at={w(29, "Charles") - 0.1} until={w(29, "conclusion:") - 0.1} y={880} color={C.cream} size={44}>Charles B. Moore · Mogul engineer (NYU)</Lbl>
    <Lbl T={T} at={w(29, "Flight", 0) + 0.2} y={160} color={C.red} size={48}>Moore: Flight 4 could have come down near the ranch</Lbl>
  </>
), 0.3);

// 30 · the Wright Field line was right
add(S(30) - 0.2, S(31) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(31)} shots={[{ id: "rw_target2", t: S(30) - 0.2, from: 1, tag: FILM }, { id: "rw_balloon_rise", t: w(30, "It") - 0.1, from: 1, tag: FILM }]} />
    <Pop id={TT} r={TL.borne} T={T} a={w(30, "Wright") - 0.2} b={w(30, "It") - 0.15} />
    <Big T={T} at={w(30, "ordinary") - 0.3} size={84} y={820}>It wasn't an ordinary weather balloon.</Big>
  </>
), 0.3);

// 31 · the sworn account: "it sure looks like some of the stuff you've been launching at Alamogordo"
add(S(31) - 0.2, S(32) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(32)} shots={[
      { id: "th_phone", t: S(31) - 0.2, from: 1, tag: THUN },
      { id: "tt_switch", t: w(31, "colleague") - 0.1, from: 2, tag: TEL },
      { id: "th_dayton", t: w(31, "Wright") - 0.1, from: 2, z: [1.05, 1.12], tag: THUN },
      { id: "rw_target", t: w(31, "He") - 0.1, from: 4, tag: FILM },
    ]} />
    {T >= w(31, "He") - 0.1 ? <TypeQuote T={T} at={w(31, "He") - 0.1} head="COL. ALBERT TRAKOWSKI, PROJECT MOGUL · SWORN INTERVIEW, 1994" text="“It sure looks like some of the stuff you've been launching at Alamogordo.”" src={`Recalling a call from Col. Marcellus Duffy at Wright Field, July 1947 · ${USAF95}, p. 27`} size={56} overFilm /> : null}
  </>
), 0.3);

// 32 · no order to lie; the secret was real, pointed at Moscow
add(S(32) - 0.2, S(33) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(33)} shots={[
      { id: "sam_officer", t: S(32) - 0.2, from: 2, tag: SAM },
      { id: "th_lab", t: w(32, "engineer") - 0.1, from: 3, tag: THUN },
      { id: "rw_launch3", t: w(32, "Either") - 0.1, from: 3, tag: FILM },
      { id: "mo_square", t: w(32, "pointed") - 0.3, from: 2, tag: MOS },
    ]} />
    <AbsoluteFill style={{ background: "rgba(6,9,16,0.3)" }} />
    <Lbl T={T} at={S(32)} until={w(32, "engineer") - 0.1} y={160} color={C.cream} size={44}>No order to lie was ever found</Lbl>
    <Lbl T={T} at={w(32, "engineer") - 0.1} until={w(32, "Either") - 0.1} y={160} color={C.cream} size={44}>Mogul's engineer: “some type of umbrella cover story”</Lbl>
    <Big T={T} at={w(32, "pointed") - 0.3} size={110} y={820} color={C.red}>It was pointed at Moscow.</Big>
  </>
), 0.3);

// 33 · the irony: Mogul cancelled early 1949; Joe-1 (Aug 29, 1949) caught by a WB-29 air-sampling flight (Sept 3, 1949)
add(S(33) - 0.2, S(34) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(34)} shots={[
      { id: "rw_balloon_rise", t: S(33) - 0.2, from: 2, tag: FILM },
      { id: "th_archive", t: w(33, "Too") - 0.1, from: 3, tag: THUN },
      { id: "seis_man", t: w(33, "seismic") - 0.1, from: 1, tag: SEIS },
      { id: "b29_fly", t: w(33, "planes") - 0.1, from: 2, tag: B29 },
      { id: "mo_parade", t: w(33, "Soviet") - 0.1, from: 1, tag: MOS },
      { id: "rw_balloon_high", t: w(33, "microphone") - 0.2, from: 2, tag: FILM },
      { id: "b29_land", t: w(33, "caught") - 0.1, from: 1, tag: B29 },
      { id: "rw_nuke", t: w(33, "radioactive") - 0.2, from: 2, tag: FILM },
    ]} />
    <AbsoluteFill style={{ background: "rgba(6,9,16,0.25)" }} />
    <DateCard T={T} at={w(33, "shut") - 0.1} until={w(33, "Cheaper") - 0.1} text="EARLY 1949" sub="Project Mogul cancelled" x={140} y={140} />
    <DateCard T={T} at={w(33, "Soviet") - 0.1} until={w(33, "caught") - 0.1} text="AUG 29, 1949" sub="first Soviet atomic test" x={140} y={140} color={C.red} />
    <DateCard T={T} at={w(33, "caught") - 0.1} text="SEPT 3, 1949" sub="detected by a WB-29 air-sampling flight" x={140} y={140} />
  </>
), 0.3);

// 34 · the bodies: 67 dummies, 1954–59; the 1956 KC-97 crash
add(S(34) - 0.2, S(35) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["rw_dummy_lab", S(34) - 0.2], ["rw_dummy_fall", w(34, "dropped") - 0.1], ["rw_dummy_ground", w(34, "dummies") - 0.1], ["rw_recovery", w(34, "Mexico.") - 0.1], ["rw_kc97", w(34, "tanker") - 0.1], ["rw_dummy_airmen", w(34, "Years") - 0.1]]} end={S(35)} />
    <Big T={T} at={w(34, "sixty-seven") - 0.1} until={w(34, "Plus") - 0.1} size={150} y={760}>67 dummies</Big>
    <Lbl T={T} at={w(34, "sixty-seven") + 0.4} until={w(34, "Plus") - 0.1} y={900} color={C.cream}>1954–1959 · high-altitude balloons over New Mexico</Lbl>
    <Big T={T} at={w(34, "tanker") - 0.1} until={w(34, "Years") - 0.1} size={110} y={780} color={C.red}>1956 · 11 killed</Big>
    <Big T={T} at={w(34, "July.") - 0.4} size={72} y={800} italic>Remembered as two days in July.</Big>
    <Tag T={T} at={S(34)} until={S(35)} top={70}>{FILM}</Tag>
  </>
), 0.3);

// 35 · 2026: the Pentagon opens its UFO files again; black bars
add(S(35) - 0.2, S(36) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(36)} shots={[
      { id: "sam_desk", t: S(35) - 0.2, from: 2, tag: SAM },
      { id: "th_pilots", t: w(35, "Pilots,") - 0.1, from: 1, tag: THUN },
      { id: "sam_radar", t: w(35, "orbs,") - 0.1, from: 2, tag: SAM },
      { id: "tg_rows", t: w(35, "Cases") - 0.1, from: 2, tag: TGM },
    ]} />
    <AbsoluteFill style={{ background: `rgba(6,9,16,${T > w(35, "black") - 0.3 ? 0.6 : 0.3})` }} />
    <Lbl T={T} at={S(35)} y={150} color={C.cream2}>Pentagon UFO files · 2026</Lbl>
    <Big T={T} at={w(35, "Seven") - 0.1} until={w(35, "Pilots,") - 0.1} size={120} y={230}>7 batches</Big>
    <Lbl T={T} at={w(35, "Seven") + 0.4} until={w(35, "Pilots,") - 0.1} y={380} color={C.cream}>May 8 – Oct 23, 2026 · more “on a rolling basis”</Lbl>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: 420 + (i % 2) * 90, top: 520 + i * 70, width: lerp(0, 980 - (i % 3) * 160, ramp(T, w(35, "black") - 0.2 + i * 0.12, 0.35)), height: 44, background: "#050505", boxShadow: "0 0 0 2px rgba(255,255,255,0.05)" }} />
    ))}
    <Lbl T={T} at={w(35, "black") - 0.1} y={900} color={C.cream2} size={26}>Redaction bars recreated for illustration · archive film: Pentagon briefing on “flying saucers,” 1952</Lbl>
  </>
), 0.3);

// 36–37 · the screenshot line, over people talking
add(S(36) - 0.2, S(38) - 0.2, (T) => (
  <>
    <Montage T={T} end={S(38)} shots={[
      { id: "rw_balloon_high", t: S(36) - 0.2, from: 3.5, tag: FILM },
      { id: "gos_phone", t: S(37) - 0.1, from: 1, tag: GOS },
      { id: "gos_whisper", t: w(37, "People") - 0.1, from: 1, tag: GOS },
      { id: "gos_women", t: w(37, "story") - 0.1, from: 1, tag: GOS },
    ]} />
    <AbsoluteFill style={{ background: "rgba(6,9,16,0.5)" }} />
    <Big T={T} at={S(36)} until={S(37) - 0.2} size={72} y={420}>None of it, so far, proves anyone is visiting us.</Big>
    <Big T={T} at={S(37)} until={w(37, "People") - 0.1} size={80} y={380} italic>When a government keeps a real secret, the silence doesn't stay empty.</Big>
    <Big T={T} at={w(37, "People") - 0.1} size={92} y={400}>People fill it. <span style={{ color: C.red }}>And the story is usually better than the truth.</span></Big>
  </>
), 0.4);

// 38 · bridge to Ep. 3 (Iceworm, already on the channel)
add(S(38) - 0.2, END, (T) => (
  <>
    {T < w(38, "We") - 0.1 ? (
      <Montage T={T} end={w(38, "We")} shots={[
        { id: "cu_tunnelcar", t: S(38) - 0.2, from: 1, tag: ICEF },
        { id: "cu_aerial", t: w(38, "Greenland,") - 0.2, from: 9, z: [1.0, 1.1], tag: ICEF },
      ]} />
    ) : (
      <Navy T={T}>
        <Lbl T={T} at={w(38, "We")} y={170} color={C.cream2}>Declassified · Episode 3</Lbl>
        <div style={{ position: "absolute", left: 560, top: 260, width: 800, height: 450, opacity: ramp(T, w(38, "We") - 0.1, 0.4), boxShadow: "0 30px 90px rgba(0,0,0,0.8)", border: `3px solid ${C.cream}` }}>
          <Img src={staticFile("v22/img/next-iceworm.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <Big T={T} at={w(38, "We") + 0.2} size={50} y={770} x={60} w={1800}>Project Iceworm: The Forgotten U.S. Nuclear Base Under Greenland's Ice</Big>
      </Navy>
    )}
  </>
), 0.3);
add(END, V22_TOTAL_SEC, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 150, width: 1920, textAlign: "center", opacity: ramp(T, END + 0.2, 0.6) }}>
      <div style={{ fontFamily: SERIF, fontSize: 64, color: C.cream }}>Footnote America <Star size={52} /></div>
      <div style={{ fontFamily: SERIF_I, fontSize: 34, color: C.cream2, marginTop: 14 }}>We read the file. Sources in the description.</div>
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
    {T > S(5) && T < S(36) - 0.3 ? <div style={{ position: "absolute", zIndex: 998, right: 0, bottom: 0, width: 1920, height: 1080, pointerEvents: "none", transform: "translateY(930px)", opacity: 0.85 }}><PageNo T={T} at={S(5)} until={S(36)} n="Ep. 4 · Roswell" /></div> : null}
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999, background: "radial-gradient(ellipse 78% 72% at 50% 48%, rgba(5,8,15,0) 55%, rgba(5,8,15,0.5) 88%, rgba(5,8,15,0.8) 100%)" }} />
  </AbsoluteFill>
);

export const V22Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V22 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stack T={T} />
      {silent ? null : <Audio src={staticFile("v22/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V22Silent: React.FC = () => <V22Video silent />;
export const V22_LOOK: number[] = (() => {
  // QC sheet: one frame every 2 s of the cut (video-first audit)
  return Array.from({ length: Math.floor(vo.total / 2) }, (_, i) => i * 2 + 1);
})();
export const V22Look: React.FC = () => {
  const frame = useCurrentFrame();
  const T = V22_LOOK[Math.min(frame, V22_LOOK.length - 1)];
  return <Stack T={T} />;
};
void Photo; void PAGE; void Foot; void NOCLIP; void dkAt; void Missiles; void USAF95; void GAO; void FILM; void Dust; void Kicker; void useMemo; void land; void lerp;
