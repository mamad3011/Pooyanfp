// Footnote America · Video 20 · Declassified, Ep. 3 · "Project Iceworm" (Camp Century, Greenland, 1959–1967)
// V20 (with narration), V20-Silent (picture only, for the chunked render + mix), V20-Look (review stills).
// Picture order (owner's rule): real film first (U.S. Army "The Big Picture: City Under the Ice", NARA 111-TV-514, PD),
// then the real documents (Army CRREL Technical Report 174, 1965) and NASA images/maps (PD); motion graphics only where neither exists.
// Every cue comes from the narration (W = word onset in vo.json, line = paragraph of videos/20/vo-text/part1–3).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import geo from "./geo.json";
import { C, COND, Dust, E, FPS, HAVE_ALL, FilmLook, Kicker, S, SANS, SERIF, SERIF_I, Star, Tag, W, clamp01, ease, easeIO, inOut, lerp, missing, ramp } from "./kit";
import land from "../lib/geo/land.json";

export const V20_FPS = FPS;
const LAST = 54;
const END = (HAVE_ALL ? E(LAST) : vo.total - 1.5) + 1.0; // end screen starts
export const V20_TOTAL_SEC = HAVE_ALL ? E(LAST) + 3.5 : vo.total + 0.5; // gate: static screen ≤ 3–4 s after the last word
export const V20_FRAMES = Math.ceil(V20_TOTAL_SEC * FPS);
const w = W;
const CRREL = "U.S. Army CRREL Technical Report 174 · Camp Century · Oct. 1965";
const FILM = "U.S. Army film “City Under the Ice” · NARA 111-TV-514";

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
        <OffthreadVideo src={staticFile(`v20/clips/${id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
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
const CutAway: React.FC<{ T: number; id: string; a: number; b: number; tag: string; from?: number; dim?: number }> = ({ T, id, a, b, tag, from = 0, dim = 0.12 }) => {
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
const PH = 1000, PW = (PH * 1275) / 1650;
/** the highlighted line, cut out of the real scan and lifted toward the camera (quality-10 "3D pop-out") */
const PopLine: React.FC<{ id: string; r: Rect; k: number; T: number; at: number }> = ({ id, r, k, T, at }) => {
  const [x0, y0, x1, y1] = r;
  const padX = 0.02, padY = 0.03; // a little of the page around the line, so it reads as torn from the document
  const X0 = Math.max(0, x0 - padX), X1 = Math.min(0.9, x1 + padX), Y0 = Math.max(0, y0 - padY), Y1 = Math.min(1, y1 + padY);
  const CW = 1700, kk = CW / ((X1 - X0) * PW), CH = (Y1 - Y0) * PH * kk;
  const ink = ramp(T, at + 0.1, 0.8, easeIO);
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(6,5,4,${0.55 * k})` }} />
      <div style={{ position: "absolute", left: 960 - CW / 2, top: 540 - CH / 2, width: CW, height: CH, overflow: "hidden", opacity: k, transform: `perspective(1800px) translateZ(${lerp(-160, 0, k)}px) rotateX(${lerp(14, 2, k)}deg) rotateZ(-0.6deg)`, boxShadow: "0 50px 110px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.08)", background: "#ece7dc" }}>
        <Img src={staticFile(`v20/img/${id}.jpg`)} style={{ position: "absolute", left: -X0 * PW * kk, top: -Y0 * PH * kk, width: PW * kk, height: PH * kk, filter: "sepia(0.2) contrast(1.12) brightness(1.0)" }} />
        <div style={{ position: "absolute", left: (x0 - X0) * PW * kk, top: (y0 - Y0) * PH * kk, width: (x1 - x0) * PW * kk * ink, height: (y1 - y0) * PH * kk, background: "rgba(200,42,32,0.22)", mixBlendMode: "multiply", borderBottom: `4px solid ${C.redInk}` }} />
      </div>
    </>
  );
};
/** a real page of the plan on the desk; the camera moves from rect `from` to rect `to`; red ink grows on the highlighted lines */
const Doc: React.FC<{ id: string; T: number; a: number; b: number; from?: Rect; to?: Rect; hl?: HL[]; stamp?: { at: number; text: string; x: number; y: number } ; o?: number; src?: string }> = ({
  id, T, a, b, from = [0, 0, 1, 1], to, hl = [], stamp, o = 1, src = CRREL,
}) => {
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
        <Img src={staticFile(`v20/img/${id}.jpg`)} style={{ width: PW, height: PH, filter: "sepia(0.18) contrast(1.06) brightness(0.96)" }} />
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
      <Img src={staticFile(`v20/img/${id}.jpg`)} style={{ position: "absolute", left: `${(-r[0] / cw) * 100}%`, top: `${(-r[1] / ch) * 100}%`, width: `${100 / cw}%`, height: `${100 / ch}%`, objectFit: "fill", filter: grade }} />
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
type GeoKey = "pole" | "greenland" | "northwest";
type LL = [number, number]; // [lat, lon]
const PLACE: Record<string, LL> = {
  "Camp Century": [77.17, -61.13], Thule: [76.53, -68.7], "Camp Tuto": [76.42, -68.3], Copenhagen: [55.68, 12.57], Moscow: [55.75, 37.62],
  Omaha: [41.26, -95.94], Washington: [38.9, -77.04], "North Pole": [89.9, 0], Denmark: [56.0, 10.0],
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
          <Img src={staticFile(`v20/geo/${g}.jpg`)} style={{ width: 2400, height: 1350, filter: `saturate(${lerp(0.9, 1.25, gp)}) contrast(1.12) brightness(0.8)` }} />
          {gp > 0 ? <div style={{ position: "absolute", inset: 0, background: "rgba(70,140,60,0.55)", mixBlendMode: "multiply", opacity: gp, maskImage: `url(${staticFile(`v20/geo/${g}.jpg`)})` }} /> : null}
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
            const [x, y] = P(p.ll ?? PLACE[p.name]);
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
const TypeQuote: React.FC<{ T: number; at: number; text: string; src: string; head?: string; size?: number; rate?: number }> = ({ T, at: a, text, src, head, size = 50, rate = 26 }) => {
  const n = Math.max(0, Math.floor((T - a) * rate));
  const shown = text.slice(0, n);
  const caret = n < text.length && Math.floor(T * 3) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, #1b1813 0%, #0b0a08 75%)" }}>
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
type MShot = { id: string; t: number; img?: boolean; geo?: GeoKey; from?: number; ox?: number; oy?: number; z?: [number, number] };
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
        <Img src={staticFile(s.geo ? `v20/geo/${s.geo}.jpg` : `v20/img/${s.id}.jpg`)} style={{ ...style, filter: s.geo ? "contrast(1.05)" : "contrast(1.12) brightness(0.95)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(`v20/clips/${s.id}.mp4`)} muted style={style} />
        </Sequence>
      )}
      <FilmLook frame={f} strength={0.8} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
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
const ART = "Illustration from the U.S. Army film “City Under the Ice” · NARA";
const NOCLIP = { ox: 0.5 };

// 1–2 · COLD OPEN: hard cuts on the words (real Army film, NASA radar, the satellite map)
const OPEN: MShot[] = [
  { id: "cu_trenchwide", t: 0, from: 0.5, z: [1.0, 1.12] },
  { id: "cu_arch", t: w(1, "Army") - 0.08, from: 1 },
  { id: "cu_tunnel", t: w(1, "hide") - 0.08, from: 1 },
  { id: "polaris", t: w(1, "six") - 0.08, from: 0.2, z: [1.0, 1.1] },
  { id: "cu_core", t: w(1, "nuclear") - 0.08, from: 2 },
  { id: "cu_radiation", t: w(1, "missiles.") - 0.06, from: 1 },
  { id: "greenland", geo: "greenland", t: w(1, "territory") - 0.08, z: [1.0, 1.08] },
  { id: "cu_flags", t: w(1, "NATO") - 0.08, from: 1, z: [1.05, 1.12] },
  { id: "cu_card", t: w(1, "never") - 0.1, from: 9, z: [1.15, 1.22] },
  { id: "cu_trench", t: w(2, "To") - 0.08, from: 2 },
  { id: "cu_tunnelcar", t: w(2, "city") - 0.06, from: 1, z: [1.05, 1.15] },
  { id: "cu_interior", t: w(2, "inside") - 0.06, from: 1 },
  { id: "cu_vesseltunnel", t: w(2, "reactor.") - 0.08, from: 5 },
  { id: "cu_core2", t: w(2, "reactor.") + 0.6, from: 2 },
  { id: "cu_panel", t: w(2, "called") - 0.08, from: 2 },
  { id: "cu_well", t: w(2, "science.") - 0.06, from: 6 },
];
const o2 = S(3) - 0.2;
add(0, o2, (T) => (
  <>
    <Montage T={T} shots={OPEN} end={o2} />
    <Lbl T={T} at={0.3} until={w(1, "Army") - 0.1} y={120} color={C.cream}>Greenland · 1960</Lbl>
    <Big T={T} at={w(1, "six") - 0.05} until={w(1, "missiles.") + 0.5} size={150} y={380} color={C.cream}>600</Big>
  </>
), 0, 0.2);

// 3 · secret for almost forty years / still down there (NASA radar, 2024)
add(o2, S(4) - 0.2, (T) => (
  <>
    <Photo id="nasa-campcentury_aerial_radar_lrg" T={T} a={o2} b={S(4)} from={[0.0, 0.0, 1.0, 0.92]} to={[0.02, 0.6, 0.55, 1.0]} tag="NASA/JPL-Caltech · UAVSAR radar, April 2024" />
    <DateCard T={T} at={w(3, "secret") - 0.1} until={w(3, "part") - 0.1} text="1959 → 1997" y={160} x={160} />
    <Big T={T} at={w(3, "still") - 0.1} size={110} y={170} color={C.red}>Still down there.</Big>
  </>
), 0.3);

// 4 · signature
add(S(4) - 0.2, S(5) - 0.2, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 260, width: 1920, textAlign: "center", opacity: ramp(T, S(4), 0.5) * (1 - ramp(T, S(4) + 2.1, 0.25)) }}><Star size={64} /></div>
    <Lbl T={T} at={S(4) + 0.1} until={S(4) + 2.3} y={380} color={C.cream2}>Declassified · Episode 3</Lbl>
    <Big T={T} at={S(4) + 0.2} until={S(4) + 2.3} size={130} y={430}>Project Iceworm</Big>
    {T >= S(4) + 2.3 ? <Clip id="cu_trucktunnel" T={T} a={S(4) + 2.3} b={S(5)} from={2} z0={1.0} z1={1.1} dim={0.5} /> : null}
    <Lbl T={T} at={w(4, "Footnote")} y={640} color={C.red}>Footnote America · We read the file</Lbl>
  </Navy>
), 0.35);

// 5 · northwest Greenland (satellite) → darkness, wind
const g5: [number, number, number][] = [[0.82, 1200, 675], [1.6, ...GPX("greenland", "Camp Century")] as [number, number, number]];
add(S(5) - 0.2, S(6) - 0.2, (T) => (
  <>
    <Geo T={T} g="greenland" cam={g5} mv={[S(5), w(5, "boots.") + 0.5]} pins={[{ name: "Camp Century", at: w(5, "Greenland.") + 0.3, color: C.red }]} />
    <Lbl T={T} at={S(5)} until={w(5, "Months")} y={120} color={C.cream}>Northwest Greenland · ice sheet ≈ 1.4 km thick here</Lbl>
    <CutAway T={T} id="cu_storm" a={w(5, "darkness,") - 0.15} b={S(6) - 0.2} tag={FILM} from={1} />
  </>
), 0.4);

// 6 · June 1959: inland along the trail → dig
const g6: [number, number, number][] = [[0.95, ...GPX("northwest", "Thule")] as [number, number, number], [0.8, 1200, 675]];
add(S(6) - 0.2, w(6, "started") - 0.1, (T) => (
  <>
    <Geo T={T} g="northwest" cam={g6} mv={[S(6), w(6, "inland,")]} pins={[{ name: "Thule", at: S(6) + 0.2, dy: 30 }, { name: "Camp Tuto", at: w(6, "Army") , dx: -200, dy: -40, size: 24 }, { name: "Camp Century", at: w(6, "inland,"), color: C.red }]}
      lines={[{ ps: [PLACE["Camp Tuto"], PLACE["Camp Century"]], at: w(6, "hauled"), dur: 2.2 }]} />
    <DateCard T={T} at={S(6) + 0.1} until={w(6, "hauled")} text="JUNE 1959" y={130} x={140} />
    <Lbl T={T} at={w(6, "hundred")} until={w(6, "started")} y={140} color={C.red}>138 miles of ice trail · Army report, p. 25</Lbl>
    <CutAway T={T} id="cu_train" a={w(6, "trail") - 0.1} b={w(6, "started") - 0.1} tag={FILM} from={2} dim={0.05} />
  </>
), 0.4);
add(w(6, "started") - 0.1, S(7) - 0.2, (T) => <Clip id="cu_blower" T={T} a={w(6, "started") - 0.1} b={S(7)} from={1} />, 0.15);

// 7 · trenches, arches, snow over the roofs; 21 tunnels
add(S(7) - 0.2, S(8) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_trench", S(7) - 0.2], ["cu_blower2", w(7, "snow,") - 0.1], ["cu_arch", w(7, "arches") - 0.1], ["cu_archbuild", w(7, "bury") - 0.1], ["cu_aerial", w(7, "Twenty-one") - 0.1]]} end={S(8)} />
    <Tag T={T} at={S(7)} until={w(7, "Twenty-one") - 0.2} top={70}>{FILM}</Tag>
    <Big T={T} at={w(7, "Twenty-one")} size={92} y={140}>21 tunnels · almost 2 miles</Big>
    <Tag T={T} at={w(7, "Twenty-one")} until={S(8)} top={70}>{ART}</Tag>
  </>
), 0.3);

// 8 · the blueprint (Army report p. 27: design criteria)
add(S(8) - 0.2, S(9) - 0.2, (T) => (
  <>
    <Doc id="crrel-p35" T={T} a={S(8) - 0.2} b={S(9)} from={[0.12, 0.1, 0.92, 0.42]} to={[0.18, 0.28, 0.9, 0.58]} hl={[
      { r: [0.17, 0.147, 0.76, 0.163], at: w(8, "hundred") - 0.1 },
      { r: [0.255, 0.338, 0.51, 0.354], at: w(8, "theater.") - 0.2, nopop: true },
      { r: [0.255, 0.365, 0.86, 0.381], at: w(8, "hospital.") - 0.3, nopop: true },
      { r: [0.255, 0.53, 0.32, 0.546], at: w(8, "chapel.") - 0.2, nopop: true },
    ]} />
    <CutAway T={T} id="cu_bunks" a={w(8, "Bunks.") - 0.1} b={w(8, "mess") - 0.1} tag={FILM} />
    <CutAway T={T} id="cu_mess" a={w(8, "mess") - 0.1} b={w(8, "Labs.") - 0.05} tag={FILM} />
    <CutAway T={T} id="cu_lab" a={w(8, "Labs.") - 0.05} b={w(8, "ten-bed") - 0.1} tag={FILM} />
  </>
), 0.3);

// 9 · the name: a hundred miles → Century (Army report p. 25)
add(S(9) - 0.2, S(10) - 0.2, (T) => (
  <>
    <Doc id="crrel-p33" T={T} a={S(9) - 0.2} b={S(10)} from={[0.1, 0.7, 0.95, 0.95]} to={[0.12, 0.8, 0.92, 0.93]} hl={[{ r: [0.17, 0.85, 0.95, 0.89], at: w(9, "Century.") - 0.6, dur: 1.4 }]} />
    <DateCard T={T} at={w(9, "hundred") - 0.1} until={w(9, "Camp") - 0.1} text="100 MILES" sub="from the edge of the ice" y={150} x={150} color={C.red} />
  </>
), 0.3);

// 10 · the reactor, PM-2A
add(S(10) - 0.2, S(11) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_vessel", S(10) - 0.2], ["cu_pm2a", w(10, "PM-2A.") - 0.15], ["cu_ship", w(10, "Shipped") - 0.1], ["cu_haul", w(10, "pieces") - 0.1], ["cu_vesseltunnel", w(10, "assembled") - 0.1], ["cu_core", w(10, "October") - 0.1], ["cu_controlroom", w(10, "Two") - 0.1]]} end={S(11)} />
    <Tag T={T} at={S(10)} until={S(11)} top={70}>{FILM}</Tag>
    <DateCard T={T} at={w(10, "October") - 0.05} until={w(10, "Two") - 0.1} text="OCT. 1960" sub="the reactor goes critical" y={720} x={140} />
    <DateCard T={T} at={w(10, "Two") - 0.05} text="2,000 kW" sub="under the snow · Army report, p. 50" y={720} x={140} color={C.red} />
  </>
), 0.3);

// 11 · radioactive waste water into the ice (Army report p. 50, footnote)
add(S(11) - 0.2, S(12) - 0.2, (T) => (
  <>
    <Doc id="crrel-p58" T={T} a={w(11, "Poured") - 0.3} b={S(12)} from={[0.08, 0.38, 0.95, 0.55]} to={[0.08, 0.42, 0.95, 0.52]} hl={[{ r: [0.09, 0.45, 0.92, 0.495], at: w(11, "Poured"), dur: 1.6 }]} />
    <CutAway T={T} id="cu_radiation" a={S(11) - 0.2} b={w(11, "Poured") - 0.2} tag={FILM} />
  </>
), 0.3);

// 12 · "the City Under the Ice"
add(S(12) - 0.2, S(13) - 0.2, (T) => (
  <>
    <Clip id="cu_aerial" T={T} a={S(12) - 0.2} b={S(13)} from={6} z0={1.0} z1={1.12} />
    <Shade o={0.6} />
    <Big T={T} at={w(12, "called") - 0.1} size={110} y={760} italic>“The City Under the Ice”</Big>
    <Tag T={T} at={S(12)} until={S(13)} top={70}>{ART}</Tag>
  </>
), 0.3);

// 13–14 · how do you hide it? (act break)
add(S(13) - 0.2, S(15) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_lounge", S(13) - 0.2], ["cu_watch", w(13, "story") - 0.1], ["cu_whiteout", S(14) - 0.1]]} end={S(15)} dim={0.15} />
    <Big T={T} at={w(13, "hide") - 0.2} until={S(14) - 0.2} size={84} y={150}>How do you hide a missile base from your own ally?</Big>
    <Tag T={T} at={S(13)} until={S(15)} top={70}>{FILM}</Tag>
  </>
), 0.35, 0.6);

// 15 · Copenhagen, 1957
const g15: [number, number, number][] = [[0.8, 1200, 675], [1.5, ...GPX("pole", "Copenhagen")] as [number, number, number]];
add(S(15) - 0.2, S(16) - 0.2, (T) => (
  <>
    <Geo T={T} g="pole" cam={g15} mv={[S(15), E(15)]} pins={[{ name: "Copenhagen", at: w(15, "Copenhagen.") - 0.2, color: C.red }, { name: "Camp Century", at: S(15) + 0.4, size: 22 }]} />
    <DateCard T={T} at={w(15, "nineteen") - 0.1} text="1957" y={140} x={150} />
  </>
), 0.5);

// 16 · the question
add(S(16) - 0.2, S(17) - 0.2, (T) => (
  <Navy T={T}>
    <Lbl T={T} at={S(16)} y={240} color={C.cream2}>U.S. Ambassador Val Peterson → Prime Minister H. C. Hansen</Lbl>
    <Big T={T} at={w(16, "If") - 0.1} size={70} y={360} italic>If the United States puts nuclear weapons in Greenland…</Big>
    <Big T={T} at={w(16, "does") - 0.1} size={100} y={560} color={C.red}>does Denmark want to be told?</Big>
  </Navy>
), 0.35);

// 17–18 · Hansen's answer, Nov. 18, 1957 (his words, typed; source on screen)
const QSRC = "H. C. Hansen to Ambassador Val Peterson, Nov. 18, 1957 (Danish archives) · quoted in National Security Archive, Briefing Book 895";
add(S(17) - 0.2, S(18) - 0.25, (T) => (
  <>
    <TypeQuote T={T} at={w(17, "You") - 0.1} text="“You did not submit any concrete plan as to such possible storing.”" src={QSRC} head="HANSEN → PETERSON · 18 NOVEMBER 1957" />
    <DateCard T={T} at={S(17) - 0.1} until={w(17, "You") - 0.4} text="NOV. 18, 1957" y={40} x={260} />
  </>
), 0.3);
add(S(18) - 0.25, S(19) - 0.2, (T) => <TypeQuote T={T} at={S(18) - 0.05} text="“I do not think that your remarks give rise to any comments from my side.”" src={QSRC} head="HANSEN → PETERSON · 18 NOVEMBER 1957" />, 0.15);

// 19 · not a yes, not a no
add(S(19) - 0.2, S(20) - 0.2, (T) => (
  <Navy T={T}>
    <Big T={T} at={S(19)} until={w(19, "Washington") - 0.1} size={110} y={380}>Not a yes. Not a no.</Big>
    <Big T={T} at={w(19, "green") - 0.3} until={w(19, "Hansen") - 0.1} size={130} y={380} color={C.red}>A green light.</Big>
    <Big T={T} at={w(19, "publicity.") - 0.2} size={66} y={380} italic>“No publicity of any kind now or later.”</Big>
    <Lbl T={T} at={w(19, "publicity.")} y={520} color={C.cream2}>Ambassador Peterson on Hansen&apos;s wish · National Security Archive</Lbl>
  </Navy>
), 0.35);

// 20 · 1958: four bombs at Thule; Denmark told in 1995
add(S(20) - 0.2, S(21) - 0.2, (T) => (
  <>
    <Geo T={T} g="northwest" cam={[[1.0, ...GPX("northwest", "Thule")] as [number, number, number], [1.25, ...GPX("northwest", "Thule")] as [number, number, number]]} mv={[S(20), S(21)]} pins={[{ name: "Thule Air Base", ll: PLACE.Thule, at: w(20, "Thule") - 0.2, color: C.red }]} />
    <CutAway T={T} id="b52_overhead" a={w(20, "flew") - 0.15} b={w(20, "Thule") - 0.2} tag="U.S. Air Force film · public domain" from={2} />
    <DateCard T={T} at={w(20, "nineteen") - 0.1} until={w(20, "Denmark") - 0.2} text="1958" sub="2 atomic · 2 hydrogen bombs" y={140} x={150} />
    <Stamp T={T} at={w(20, "ninety-five.") - 0.15} text="DENMARK TOLD: 1995" x={960} y={260} />
  </>
), 0.4);

// 21 · without approval; "a dreadful blunder"
add(S(21) - 0.2, S(22) - 0.2, (T) => (
  <>
    <Doc id="crrel-p34" T={T} a={S(21) - 0.2} b={S(22)} from={[0.08, 0.06, 0.95, 0.58]} to={[0.25, 0.12, 0.8, 0.4]} />
    <Shade o={0.55} side="top" />
    <Big T={T} at={w(21, "dreadful") - 0.4} size={96} y={120} color={C.red} italic>“a dreadful blunder”</Big>
    <Lbl T={T} at={w(21, "dreadful")} y={250} color={C.cream}>U.S. Ambassador Val Peterson · per historians K. H. Nielsen &amp; H. Nielsen (Aarhus)</Lbl>
  </>
), 0.3);

// 22 · only the front door (act break)
add(S(22) - 0.2, S(23) - 0.2, (T) => (
  <>
    <Clip id="cu_portal" T={T} a={S(22) - 0.2} b={S(23)} from={1} z0={1.0} z1={1.15} dim={0.2} />
    <Tag T={T} at={S(22)} until={S(23)} top={70}>{FILM}</Tag>
  </>
), 0.3, 0.8);

// 23 · why Greenland: the globe from the top
const route = gc(PLACE.Omaha, PLACE.Moscow);
add(S(23) - 0.2, S(24) - 0.2, (T) => (
  <>
    <Geo T={T} g="pole" cam={[[1.15, 1200, 675], [1.45, ...GPX("pole", [72, -40])] as [number, number, number]]} mv={[w(23, "shortest"), E(23)]} lines={[{ ps: route, at: w(23, "shortest") + 0.1, dur: 2.2, width: 6 }]}
      pins={[{ name: "U.S.", ll: PLACE.Omaha, at: w(23, "America"), size: 34 }, { name: "U.S.S.R.", ll: PLACE.Moscow, at: w(23, "Soviet"), size: 34, color: C.red }, { name: "Greenland", ll: [74, -42], at: w(23, "Greenland", 1) - 0.1, color: C.cream, size: 36 }]} />
    <CutAway T={T} id="cu_globe" a={S(23) - 0.2} b={w(23, "top.") - 0.1} tag={FILM} />
  </>
), 0.3);

// 24 · Air Force bombers, Navy submarines, the Army?
add(S(24) - 0.2, S(25) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_officer", S(24) - 0.2], ["b52_takeoff_sac", w(24, "Air") - 0.1], ["polaris", w(24, "Navy") - 0.1], ["cu_briefing", w(24, "Army", 1) - 0.1]]} end={S(25)} />
    <Lbl T={T} at={w(24, "Air")} until={w(24, "Navy") - 0.1} y={130} color={C.cream}>Air Force · bombers</Lbl>
    <Lbl T={T} at={w(24, "Navy")} until={w(24, "Army", 1) - 0.1} y={130} color={C.cream}>Navy · Polaris, first submerged launch, July 1960</Lbl>
    <Lbl T={T} at={w(24, "Army", 1)} y={130} color={C.red}>Army · ?</Lbl>
    <Tag T={T} at={w(24, "Navy")} until={w(24, "Army", 1)} top={70}>Universal Newsreel, July 21, 1960 · public domain</Tag>
  </>
), 0.3);

// 25 · Iceworm
add(S(25) - 0.2, S(26) - 0.2, (T) => (
  <Navy T={T}>
    <Big T={T} at={w(25, "Iceworm.") - 0.15} size={180} y={360}>ICEWORM</Big>
    <Stamp T={T} at={w(25, "Iceworm.") + 0.35} text="CODE NAME" x={960} y={330} size={54} />
  </Navy>
), 0.3);

// 26 · Iceman, a shortened Minuteman
add(S(26) - 0.2, S(27) - 0.2, (T) => (
  <Navy T={T} dust={false}>
    <Missiles T={T} at={S(26)} iceAt={w(26, "Iceman.") - 0.1} />
  </Navy>
), 0.3);

// 27–28 · 600 missiles, 4 miles apart, moved around; three Denmarks under the ice
const ICE_C: LL = [76.6, -53];
const grid: LL[] = (() => {
  const ps: LL[] = []; const n = 24, m = 25; // 600 firing positions (illustration)
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) ps.push([ICE_C[0] + (i - n / 2) * 0.11, ICE_C[1] + (j - m / 2) * 0.42]);
  return ps;
})();
const dkPolys = [[78.6, -43], [75.3, -37], [71.9, -43]].flatMap((c) => dkAt(c as LL));
add(S(27) - 0.2, S(29) - 0.2, (T) => (
  <>
    <Geo T={T} g="greenland" cam={[[1.1, ...GPX("greenland", ICE_C)] as [number, number, number], [0.8, 1200, 520]]} mv={[S(28), w(28, "Denmark.") + 0.3]}
      dots={{ ps: grid, at: S(27) - 0.1, dur: 2.4, drift: T > w(27, "moved") ? 1 : 0, r: 2.4 }}
      polys={dkPolys.map((p) => ({ ps: p, at: w(28, "three") - 0.1, fill: "rgba(10,16,28,0.42)", color: C.red }))}
      pins={[{ name: "Camp Century", at: S(27), size: 24 }]} tag="Satellite: NASA Blue Marble · Iceworm layout = illustration · Denmark drawn to scale" />
    <Lbl T={T} at={w(27, "four")} until={w(27, "So") - 0.1} y={120} color={C.cream}>Up to 600 missiles · launch sites 4 miles apart</Lbl>
    <Big T={T} at={w(27, "never") - 0.2} until={S(28) - 0.1} size={70} y={110} italic>So Moscow would never know where they were.</Big>
    <Lbl T={T} at={w(28, "three") - 0.1} y={120} color={C.red}>≈ 52,000 sq mi · three times Denmark</Lbl>
  </>
), 0.4);

// 29 · and Denmark was never asked (the Army film's own opening card)
add(S(29) - 0.2, S(30) - 0.2, (T) => (
  <>
    <Clip id="cu_card" T={T} a={S(29) - 0.2} b={S(30)} from={9} z0={1.1} z1={1.22} film />
    <Tag T={T} at={S(29)} until={S(30)} top={70}>Opening card of the Army film, c. 1961 · NARA 111-TV-514</Tag>
  </>
), 0.3);

// 30 · would you want to know? (the soft invite)
add(S(30) - 0.2, S(31) - 0.2, (T) => (
  <>
    <Clip id="cu_aerial" T={T} a={S(30) - 0.2} b={S(31)} from={14} z0={1.05} z1={1.2} dim={0.25} />
    <Big T={T} at={w(30, "planning") - 0.2} until={w(30, "Would") - 0.2} size={66} y={160} italic>A missile field three times the size of your country… under your ice.</Big>
    <Big T={T} at={w(30, "Would") - 0.1} size={120} y={420} color={C.red}>Would you want to know?</Big>
  </>
), 0.35, 0.8);

// 31–32 · the enemy: the ice itself
add(S(31) - 0.2, S(33) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_crevasse", S(31) - 0.2], ["cu_wind", w(31, "Moscow.") - 0.1], ["cu_hole", w(31, "ice", 0) - 0.1], ["cu_wall", S(32) - 0.1], ["cu_saw", w(32, "flows.") - 0.1], ["cu_interior", w(32, "heat") - 0.1]]} end={S(33)} />
    <Big T={T} at={w(31, "itself.") - 0.4} until={S(32) - 0.1} size={110} y={760}>The ice itself.</Big>
    <Lbl T={T} at={w(32, "honey.")} until={S(33)} y={130} color={C.cream}>Ice sheets flow · heat makes snow deform several times faster (Army report, p. 41)</Lbl>
    <Tag T={T} at={S(31)} until={S(33)} top={70}>{FILM}</Tag>
  </>
), 0.4);

// 33 · 30 inches a year; 20,000 cubic yards a year
add(S(33) - 0.2, S(34) - 0.2, (T) => (
  <>
    <Doc id="crrel-p44" T={T} a={S(33) - 0.2} b={w(33, "Every") - 0.1} from={[0.08, 0.06, 0.95, 0.3]} to={[0.1, 0.1, 0.9, 0.22]} hl={[{ r: [0.09, 0.154, 0.75, 0.17], at: w(33, "thirty") - 0.2, dur: 1.2, nopop: true }]} />
    {T >= w(33, "Every") - 0.1 ? <Doc id="crrel-p49" T={T} a={w(33, "Every") - 0.1} b={S(34)} from={[0.08, 0.5, 0.95, 0.72]} to={[0.12, 0.56, 0.9, 0.68]} hl={[{ r: [0.09, 0.62, 0.84, 0.636], at: w(33, "twenty") - 0.2, dur: 1.2 }]} /> : null}
    <CutAway T={T} id="cu_saw" a={w(33, "crews") - 0.1} b={w(33, "twenty") - 0.3} tag={FILM} from={2} />
  </>
), 0.3);

// 34 · fatal
add(S(34) - 0.2, S(35) - 0.2, (T) => (
  <>
    <Clip id="cu_tunnel" T={T} a={S(34) - 0.2} b={S(35)} from={2} z0={1.0} z1={1.16} dim={0.3} />
    <Big T={T} at={w(34, "fatal.") - 0.3} size={140} y={400} color={C.red}>Fatal.</Big>
  </>
), 0.3);

// 35 · 1963 shut down, 1964 removed (radiation higher than expected), 1967 abandoned
add(S(35) - 0.2, S(36) - 0.2, (T) => (
  <>
    <Doc id="crrel-p55" T={T} a={S(35) - 0.2} b={w(35, "Year-round") - 0.1} from={[0.08, 0.5, 0.95, 0.7]} to={[0.1, 0.56, 0.9, 0.66]} hl={[{ r: [0.09, 0.606, 0.92, 0.621], at: w(35, "July") - 0.1, dur: 1.2 }]} />
    <CutAway T={T} id="cu_radiation" a={w(35, "found") - 0.1} b={w(35, "Year-round") - 0.1} tag={FILM} from={3} />
    <DateCard T={T} at={w(35, "July") - 0.1} until={w(35, "summer") - 0.2} text="JULY 1963" sub="reactor shut down" y={130} x={140} />
    <DateCard T={T} at={w(35, "summer") - 0.1} until={w(35, "Year-round") - 0.2} text="1964" sub="reactor removed · radiation higher than expected" y={130} x={140} color={C.red} />
    {T >= w(35, "Year-round") - 0.1 ? <Clip id="cu_whiteout" T={T} a={w(35, "Year-round") - 0.1} b={S(36)} from={2} /> : null}
    <DateCard T={T} at={w(35, "sixty-seven,") - 0.1} text="1967" sub="abandoned" y={130} x={140} />
  </>
), 0.3);

// 36 · they left everything else
add(S(36) - 0.2, S(37) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_tunnelcar2", S(36) - 0.2], ["cu_sledtrain", w(36, "assumption") - 0.1]]} end={S(37)} />
    <Big T={T} at={w(36, "snow") - 0.3} size={78} y={760} italic>“The snow would bury it forever.”</Big>
    <Tag T={T} at={S(36)} until={S(37)} top={70}>{FILM}</Tag>
  </>
), 0.3);

// 37 · the Army report mentions missiles once (p. 1); Iceworm, not a word
add(S(37) - 0.2, S(38) - 0.2, (T) => (
  <>
    <Doc id="crrel-p04" T={T} a={S(37) - 0.2} b={w(37, "once.") - 0.2} from={[0.1, 0.05, 0.9, 0.6]} to={[0.15, 0.1, 0.85, 0.45]} />
    {T >= w(37, "once.") - 0.2 ? <Doc id="crrel-p09" T={T} a={w(37, "once.") - 0.2} b={S(38)} from={[0.06, 0.15, 0.55, 0.35]} to={[0.08, 0.2, 0.45, 0.3]} hl={[{ r: [0.09, 0.236, 0.25, 0.252], at: w(37, "paragraph,") - 0.2, dur: 1.0 }]} /> : null}
    <Stamp T={T} at={w(37, "word.") - 0.2} text="ICEWORM: NOT A WORD" x={960} y={180} size={64} />
  </>
), 0.3);

// 38 · thirty years
add(S(38) - 0.2, S(39) - 0.2, (T) => (
  <>
    <Clip id="cu_husky" T={T} a={S(38) - 0.2} b={S(39)} from={0} z0={1.0} z1={1.1} dim={0.35} />
    <DateCard T={T} at={w(38, "thirty") - 0.1} text="30 YEARS" y={400} x={160} />
  </>
), 0.4);

// 39 · Jan. 1968: the Thule B-52 crash; "There are no nuclear weapons in Greenland."
add(S(39) - 0.2, S(40) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["b52_overhead", S(39) - 0.2], ["engines", w(39, "four") - 0.1]]} end={w(39, "crashed") - 0.1} />
    {T >= w(39, "crashed") - 0.1 ? <Geo T={T} g="northwest" cam={[[1.25, ...GPX("northwest", [76.53, -69.3])] as [number, number, number]]} pins={[{ name: "B-52 crash · Jan. 21, 1968", ll: [76.53, -69.35], at: w(39, "crashed"), color: C.red }]} /> : null}
    <DateCard T={T} at={S(39) - 0.1} until={w(39, "carrying") - 0.2} text="JAN. 1968" y={140} x={140} />
    {T >= w(39, "There") - 0.3 ? (
      <Navy T={T}>
        <Big T={T} at={w(39, "There") - 0.3} size={86} y={330} italic>“There are no nuclear weapons in Greenland.”</Big>
        <Lbl T={T} at={w(39, "There")} y={600} color={C.cream2}>Danish Foreign Ministry, Jan. 22, 1968 · U.S. Embassy telegram 2835 · National Security Archive</Lbl>
      </Navy>
    ) : null}
    <Tag T={T} at={S(39)} until={w(39, "crashed")} top={70}>U.S. Air Force B-52 film · public domain</Tag>
  </>
), 0.3);

// 40 · 1997: the inquiry
add(S(40) - 0.2, S(41) - 0.2, (T) => (
  <Navy T={T}>
    <Lbl T={T} at={S(40)} until={w(40, "nineteen") - 0.1} y={300} color={C.cream}>Danish Parliament orders an inquiry</Lbl>
    <DateCard T={T} at={w(40, "nineteen") - 0.1} text="1997" sub="“Greenland during the Cold War” · DUPI" y={300} x={560} />
    <Stamp T={T} at={w(40, "Iceworm") - 0.1} text="ICEWORM · DECLASSIFIED" x={960} y={760} size={72} />
  </Navy>
), 0.35);

// 41–42 · the cover story; the scientists did real science
add(S(41) - 0.2, S(43) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cu_control", S(41) - 0.2], ["cu_xray", S(42) - 0.1], ["cu_well", w(42, "scientists") - 0.1]]} end={S(43)} />
    <Big T={T} at={w(41, "cover") - 0.3} until={S(42) - 0.1} size={96} y={760} italic>The cover story.</Big>
    <Tag T={T} at={S(41)} until={S(43)} top={70}>{FILM}</Tag>
  </>
), 0.4);

// 43 · 1966: the ice core, nearly a mile; 15 feet of dirt
add(S(43) - 0.2, S(44) - 0.2, (T) => (
  <>
    <Photo id="nasa-campcentury_pho_1966_lrg" T={T} a={S(43) - 0.2} b={S(44)} from={[0.0, 0.05, 1.0, 0.8]} to={[0.15, 0.35, 0.85, 0.85]} tag="Ice-core drilling trench, Camp Century, 1966 · U.S. Army CRREL, via NASA" grade="contrast(1.1)" />
    <DateCard T={T} at={S(43) - 0.1} until={w(43, "mile") - 0.2} text="1966" y={130} x={140} />
    <DateCard T={T} at={w(43, "mile") - 0.1} until={w(43, "tube") - 0.2} text="4,560 FT" sub="of ice, to the bottom" y={130} x={140} />
    <DateCard T={T} at={w(43, "fifteen") - 0.1} text="15 FT" sub="of dirt from under the ice" y={130} x={140} color={C.red} />
  </>
), 0.3);

// 44 · freezers; forgotten for half a century
add(S(44) - 0.2, S(45) - 0.2, (T) => (
  <Navy T={T}>
    <Lbl T={T} at={S(44)} y={300} color={C.cream}>Army freezer → Buffalo, 1970s → Copenhagen, 1990s</Lbl>
    <Stamp T={T} at={w(44, "forgotten.") - 0.2} text="FORGOTTEN" x={960} y={520} size={110} rot={-6} />
    <Lbl T={T} at={w(44, "half") - 0.1} y={700} color={C.cream2}>University of Vermont, 2021</Lbl>
  </Navy>
), 0.35);

// 45–46 · 2017 found; 2019 under the microscope: twigs, leaves
add(S(45) - 0.2, S(47) - 0.2, (T) => (
  <>
    <Clip id="cu_lab" T={T} a={S(45) - 0.2} b={S(47)} from={3} z0={1.05} z1={1.25} dim={0.3} />
    <DateCard T={T} at={S(45) - 0.1} until={w(45, "Two") - 0.2} text="2017" sub="found again" y={130} x={140} />
    <DateCard T={T} at={w(45, "Two") - 0.1} until={S(46) - 0.2} text="2019" sub="Andrew Christ, University of Vermont" y={130} x={140} />
    <Big T={T} at={w(46, "twigs.") - 0.2} until={w(46, "leaves.") - 0.1} size={150} y={420}>Twigs.</Big>
    <Big T={T} at={w(46, "leaves.") - 0.1} size={150} y={420} color={C.red}>Leaves.</Big>
    <Tag T={T} at={S(45)} until={S(47)} top={70}>Army lab film, 1960s (illustrative) · {FILM}</Tag>
  </>
), 0.3);

// 47 · Greenland was actually green
add(S(47) - 0.2, S(48) - 0.2, (T) => (
  <>
    <Geo T={T} g="greenland" cam={[[1.4, ...GPX("greenland", "Camp Century")] as [number, number, number], [0.8, 1200, 675]]} mv={[S(47), w(47, "green.")]} green={w(47, "gone.") - 0.2}
      pins={[{ name: "Camp Century", at: S(47), color: C.red }]} tag="Satellite: NASA Blue Marble · green tint = illustration" />
    <Lbl T={T} at={w(47, "million") - 0.2} until={w(47, "Greenland") - 0.1} y={130} color={C.cream}>Ice-free within the last million years · Christ et al., PNAS 2021</Lbl>
    <Big T={T} at={w(47, "Greenland") - 0.1} size={110} y={130}>Greenland was actually green.</Big>
  </>
), 0.4);

// 48 · what's still down there (NASA radar) + the inventory (Colgan et al. 2016)
add(S(48) - 0.2, S(49) - 0.2, (T) => (
  <>
    <Photo id="nasa-campcentury_aerial_radar_lrg" T={T} a={S(48) - 0.2} b={S(49)} from={[0.02, 0.62, 0.36, 0.98]} to={[0.05, 0.68, 0.3, 0.95]} dim={0.35} tag="NASA/JPL-Caltech UAVSAR · inventory: Colgan et al., Geophysical Research Letters, 2016" />
    <DateCard T={T} at={w(48, "hundred") - 0.1} until={w(48, "tunnels.") + 0.3} text="≈ 100 FT" sub="under the snow" y={120} x={140} />
    <Lbl T={T} at={w(48, "diesel.") - 0.4} y={380} x={140} align="left" color={C.cream} size={34}>200,000 liters · diesel</Lbl>
    <Lbl T={T} at={w(48, "sewage.") - 0.6} y={460} x={140} align="left" color={C.cream} size={34}>240,000 liters · waste water and sewage</Lbl>
    <Lbl T={T} at={w(48, "coolant.") - 0.6} y={540} x={140} align="left" color={C.red} size={34}>Radioactive coolant · amount unknown</Lbl>
  </>
), 0.3);

// 49 · 2090
add(S(49) - 0.2, S(50) - 0.2, (T) => (
  <Navy T={T}>
    <DateCard T={T} at={w(49, "twenty", 1) - 0.1} text="2090" sub="melt could overtake snowfall · business-as-usual climate" y={160} x={560} color={C.red} />
    <Big T={T} at={w(49, "matter") - 0.6} size={70} y={560} italic>“it&apos;s only a matter of time before the wastes melt out.”</Big>
    <Lbl T={T} at={w(49, "matter")} y={770} color={C.cream2}>William Colgan, lead author · AGU, Aug. 2016</Lbl>
  </Navy>
), 0.35);

// 50 · 2024: NASA radar, by accident
add(S(50) - 0.2, S(51) - 0.2, (T) => (
  <>
    <Photo id="nasa-campcentury_aerial_radar_lrg" T={T} a={S(50) - 0.2} b={S(51)} from={[0.0, 0.0, 1.0, 0.7]} to={[0.0, 0.45, 0.7, 0.98]} tag="NASA/JPL-Caltech · UAVSAR radar, April 2024" />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 420, opacity: ramp(T, w(50, "We") - 0.5, 0.5), background: "linear-gradient(180deg, rgba(6,10,18,0.88) 0%, rgba(6,10,18,0.7) 60%, rgba(6,10,18,0) 100%)" }} />
    <Big T={T} at={w(50, "We") - 0.2} size={62} y={110} italic>“We were looking for the bed of the ice, and out pops Camp Century.”</Big>
    <Lbl T={T} at={w(50, "We") + 0.5} y={300} color={C.cream}>Alex Gardner, NASA Jet Propulsion Laboratory</Lbl>
  </>
), 0.3);

// 51 · the ice is forever / it isn't (screenshot line)
add(S(51) - 0.2, S(52) - 0.2, (T) => (
  <>
    <Geo T={T} g="greenland" cam={[[1.2, 1200, 600], [0.8, 1200, 675]]} mv={[S(51), E(51)]} />
    <Shade o={0.55} side="all" />
    <Big T={T} at={w(51, "ice") - 0.2} until={w(51, "memory") - 0.6} size={80} y={410} x={60} w={1800} italic>The Army bet that the ice is forever.</Big>
    <Big T={T} at={w(51, "memory") - 0.5} size={80} y={410} x={60} w={1800}>The ice&apos;s own memory says <span style={{ color: C.red }}>it isn&apos;t.</span></Big>
  </>
), 0.4);

// 52 · why it matters today
add(S(52) - 0.2, S(53) - 0.2, (T) => (
  <>
    <Geo T={T} g="pole" cam={[[1.3, ...GPX("pole", [72, -42])] as [number, number, number], [1.0, 1200, 675]]} mv={[S(52), E(52)]} pins={[{ name: "Greenland", ll: [74, -42], at: S(52), size: 34 }, { name: "Washington", ll: PLACE.Washington, at: w(52, "Washington") - 0.1, color: C.red, size: 30 }]} />
    <DateCard T={T} at={w(52, "twenty") - 0.1} until={w(52, "Washington") - 0.2} text="≈ 20 FT" sub="of global sea level in Greenland's ice" y={130} x={140} />
  </>
), 0.35);

// 53 · signature close
add(S(53) - 0.2, S(54) - 0.2, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 300, width: 1920, textAlign: "center", opacity: ramp(T, S(53), 0.5) }}><Star size={70} /></div>
    <Big T={T} at={S(53)} size={110} y={420}>We read the file.</Big>
    <Lbl T={T} at={w(53, "Footnote")} y={600} color={C.red}>Footnote America</Lbl>
  </Navy>
), 0.35);

// 54 · next: Goldsboro
add(S(54) - 0.2, END, (T) => (
  <Navy T={T}>
    <Lbl T={T} at={S(54)} y={170} color={C.cream2}>Next on Declassified</Lbl>
    <div style={{ position: "absolute", left: 560, top: 260, width: 800, height: 450, opacity: ramp(T, w(54, "wait") - 0.3, 0.5), boxShadow: "0 30px 90px rgba(0,0,0,0.8)", border: `3px solid ${C.cream}` }}>
      <Img src={staticFile("v20/img/next-goldsboro.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <Big T={T} at={w(54, "North") - 0.2} size={50} y={770} x={60} w={1800}>The H-Bomb That Almost Went Off in North Carolina</Big>
  </Navy>
), 0.3);
add(END, V20_TOTAL_SEC, (T) => (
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
    {T > S(5) && T < S(53) - 0.3 ? <div style={{ position: "absolute", zIndex: 998, right: 0, bottom: 0, width: 1920, height: 1080, pointerEvents: "none", transform: "translateY(930px)", opacity: 0.85 }}><PageNo T={T} at={S(5)} until={S(53)} n="Ep. 3 · Iceworm" /></div> : null}
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999, background: "radial-gradient(ellipse 78% 72% at 50% 48%, rgba(5,8,15,0) 55%, rgba(5,8,15,0.5) 88%, rgba(5,8,15,0.8) 100%)" }} />
  </AbsoluteFill>
);

export const V20Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V20 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stack T={T} />
      {silent ? null : <Audio src={staticFile("v20/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V20Silent: React.FC = () => <V20Video silent />;
export const V20_LOOK: number[] = (() => {
  const t = L.map((l) => l.a + Math.min(1.6, (l.b - l.a) * 0.4));
  return t.filter((x) => x < vo.total).sort((a, b) => a - b);
})();
export const V20Look: React.FC = () => {
  const frame = useCurrentFrame();
  const T = V20_LOOK[Math.min(frame, V20_LOOK.length - 1)];
  return <Stack T={T} />;
};
void Foot; void NOCLIP; void Dust; void Kicker; void useMemo; void land; void lerp;
