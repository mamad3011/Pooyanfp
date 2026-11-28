// Footnote America · Video 41 · Still Out There, Ep. 4 · "The Lost H-Bomb Off Tybee Island" (Feb 5, 1958; DoD 1981; Howard letter 1966; USAF 2001; interagency 2004)
// V41 (with narration), V41-Silent (picture only, for the chunked render + mix), V41-Look (review stills).
// Video first (owner lock 2026-11-15): every line on real moving film (NARA, Prelinger, USAF Lookout Mountain, U.S. Navy, USACE, Tybee 2023);
// documents/graphics only as short pop-ins; real USGS aerial maps. Cues come from the narration, found by line text (N), never by guess.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import geo from "./geo.json";
import { C, COND, Dust, E, FPS, FilmLook, Kicker, N, S, SANS, SERIF, SERIF_I, Star, Tag, W, Chapter, clamp01, ease, easeIO, inOut, lerp, missing, ramp } from "./kit";
import land from "../lib/geo/land.json";

export const V41_FPS = FPS;
const FBI = "";
const CRREL = FBI;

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
        <OffthreadVideo src={staticFile(`v41/clips/${id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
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
        <Img src={staticFile(`v41/img/${id}.jpg`)} style={{ position: "absolute", maxWidth: "none", left: -X0 * PW * kk, top: -Y0 * PH * kk, width: PW * kk, height: PH * kk, filter: "sepia(0.2) contrast(1.12) brightness(1.0)" }} />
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
        <Img src={staticFile(`v41/img/${id}.jpg`)} style={{ width: PW, height: PH, filter: "sepia(0.18) contrast(1.06) brightness(0.96)" }} />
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
      <Img src={staticFile(`v41/img/${id}.jpg`)} style={{ position: "absolute", left: `${(-r[0] / cw) * 100}%`, top: `${(-r[1] / ch) * 100}%`, width: `${100 / cw}%`, height: `${100 / ch}%`, objectFit: "fill", filter: grade }} />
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
          <Img src={staticFile(`v41/geo/${g}.jpg`)} style={{ width: 2400, height: 1350, filter: `saturate(${lerp(0.9, 1.25, gp)}) contrast(1.12) brightness(0.8)` }} />
          {gp > 0 ? <div style={{ position: "absolute", inset: 0, background: "rgba(70,140,60,0.55)", mixBlendMode: "multiply", opacity: gp, maskImage: `url(${staticFile(`v41/geo/${g}.jpg`)})` }} /> : null}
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
type MShot = { id: string; t: number; img?: boolean; geo?: GeoKey; from?: number; ox?: number; oy?: number; z?: [number, number]; tag?: string; dim?: number };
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
        <Img src={staticFile(s.geo ? `v41/geo/${s.geo}.jpg` : `v41/img/${s.id}.jpg`)} style={{ ...style, filter: s.geo ? "contrast(1.05)" : "contrast(1.12) brightness(0.95)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(`v41/clips/${s.id}.mp4`)} muted style={style} />
        </Sequence>
      )}
      <FilmLook frame={f} strength={0.8} />
      {s.dim ? <AbsoluteFill style={{ background: `rgba(4,8,22,${s.dim})`, mixBlendMode: "multiply" }} /> : null}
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

const L: Layer[] = [];
const add = (a: number, b: number, r: R, fi = 0.45, fo = 0.45) => L.push({ a, b, fi, fo, r });

// ---------- V41 parts ----------
const B47 = "USAF film, B-47 Stratojet, 1951 · NARA 111-ADC-10526";
const F86 = "U.S. Air Force film, F-86 Sabre, 1950s · public domain";
const DIVE = "U.S. Navy divers, 1946 · NARA 111-ADC-9978";
const SALV = "U.S. Navy training film “Submarine Salvage” · public domain";
const CAST = "USAF Lookout Mountain Laboratory, Operation Castle, 1954 · public domain";
const IVY = "U.S. hydrogen test “Ivy Mike”, 1952 · U.S. government film";
const NEWS51 = "“The News Magazine of the Screen”, 1951 · Prelinger Archives, public domain";
const TYB = "Tybee Island, July 2023 · public domain (archive.org)";
const USACE = "Tybee Island, 2014 · U.S. Army Corps of Engineers, Savannah District · CC BY 2.0";
const USGS = "USGS National Map aerial imagery · public domain";
const RR = "USAF film “The Roswell Reports” (1997) · NARA";
const EJECT = "USAF ejection test film (illustrative) · NARA";
const THUN = "USAF film, 1947 · NARA 341-ROSWELL-8";
const TGM = "“Telegram for America” (1956) · Prelinger Archives, public domain";
const NEWS = "“Newspaper Story” (1950) · Prelinger Archives, public domain";
const MOS = "May Day parade, Moscow · newsreel, NARA 111-LC-41530";
const GOS = "“Gossip” (1953) · Prelinger Archives, public domain";
const NIGHT = 0.55;

const has = (k: string) => N(k) > 0;
const SK = (k: string) => S(N(k));
const EK = (k: string) => E(N(k));
const wk = (k: string, word: string, i = 0) => W(N(k), word, i);

/** a hard-hitting term card (kicker + big condensed word), over the film */
const Term: React.FC<{ T: number; at: number; until?: number; kick?: string; text: string; sub?: string; y?: number; color?: string }> = ({ T, at, until = 1e9, kick, text, sub, y = 380, color = C.cream }) => {
  const k = inOut(T, at, until, 0.25, 0.4);
  if (k <= 0) return null;
  const s = lerp(1.12, 1, ease(clamp01((T - at) / 0.35)));
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1920, textAlign: "center", opacity: k, transform: `scale(${s})` }}>
      {kick ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: C.red, textTransform: "uppercase", textShadow: "0 2px 14px #000" }}>{kick}</div> : null}
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 150, lineHeight: 1.0, color, letterSpacing: "0.03em", textShadow: "0 6px 40px rgba(0,0,0,0.95)" }}>{text}</div>
      {sub ? <div style={{ fontFamily: SANS, fontSize: 30, color: C.cream2, marginTop: 10, letterSpacing: "0.06em", textShadow: "0 2px 14px #000" }}>{sub}</div> : null}
    </div>
  );
};
/** real USGS aerial photo with a slow camera move and labelled pins (Web Mercator image of a lon/lat box) */
type MapK = "wassaw" | "savannah";
const MAPS: Record<MapK, { lon: [number, number]; lat: [number, number] }> = {
  wassaw: { lon: [-81.13, -81.13 + 0.275 * 0.84], lat: [32.035, 31.875] },
  savannah: { lon: [-81.35, -81.35 + 0.49 * 0.88], lat: [32.14, 31.86] },
};
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const mapXY = (m: MapK, lat: number, lon: number): [number, number] => {
  const M = MAPS[m];
  const x = (lon - M.lon[0]) / (M.lon[1] - M.lon[0]);
  const top = merc(M.lat[0]); const full = merc(M.lat[0]) - merc(M.lat[1]); const crop = m === "wassaw" ? 0.84 : 0.88;
  const y = (top - merc(lat)) / (full * crop);
  return [x * 1920, y * 1080];
};
type Pin = { lat: number; lon: number; at: number; label: string; ring?: number; red?: boolean };
const MapPan: React.FC<{ T: number; m: MapK; a: number; b: number; from: [number, number, number]; to: [number, number, number]; pins: Pin[] }> = ({ T, m, a, b, from, to, pins }) => {
  const p = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const fz = Math.max(1, lerp(from[2], to[2], p)), h = 0.5 / fz;
  // keep the image edge-to-edge: never pan past the map (no empty band)
  const fx = Math.min(1 - h, Math.max(h, lerp(from[0], to[0], p))), fy = Math.min(1 - h, Math.max(h, lerp(from[1], to[1], p)));
  const tf = `translate(${960 - fx * 1920 * fz}px, ${540 - fy * 1080 * fz}px) scale(${fz})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b1a22" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: tf }}>
        <Img src={staticFile(`v41/img/map-${m}.jpg`)} style={{ width: 1920, height: 1080, filter: "contrast(1.08) saturate(0.85) brightness(0.92)" }} />
        {pins.map((q, i) => {
          const [x, y] = mapXY(m, q.lat, q.lon); const k = ramp(T, q.at, 0.4);
          if (k <= 0) return null;
          const col = q.red ? C.red : C.cream;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, opacity: k }}>
              {q.ring ? <div style={{ position: "absolute", left: -q.ring / fz, top: -q.ring / fz, width: (2 * q.ring) / fz, height: (2 * q.ring) / fz, borderRadius: "50%", border: `${5 / fz}px solid ${col}`, transform: `scale(${lerp(1.4, 1, k)})`, boxShadow: "0 0 30px rgba(0,0,0,0.6)" }} /> : <div style={{ position: "absolute", left: -9 / fz, top: -9 / fz, width: 18 / fz, height: 18 / fz, borderRadius: "50%", background: col, boxShadow: "0 0 0 4px rgba(0,0,0,0.5)" }} />}
              <div style={{ position: "absolute", ...(960 + (x - fx * 1920) * fz + (q.ring ? q.ring + 14 : 22) + q.label.length * 27 > 1890 ? { right: (q.ring ? q.ring + 14 : 22) / fz, textAlign: "right" as const } : { left: (q.ring ? q.ring + 14 : 22) / fz }), top: (540 + (y - fy * 1080) * fz < 70 ? 14 : 540 + (y - fy * 1080) * fz > 1030 ? -60 : -22) / fz, whiteSpace: "nowrap", fontFamily: COND, fontWeight: 700, fontSize: 40 / fz, letterSpacing: "0.08em", color: col, textShadow: "0 2px 12px #000, 0 0 4px #000" }}>{q.label}</div>
            </div>
          );
        })}
      </div>
      <FilmLook frame={Math.round(T * FPS)} strength={0.4} />
      <Tag T={T} at={a + 0.1} until={b} top={70}>{USGS}</Tag>
    </AbsoluteFill>
  );
};
/** the two-stage hydrogen bomb, as simple as possible (illustration) */
const TwoStage: React.FC<{ T: number; at: number; s2: number }> = ({ T, at, s2 }) => {
  const k1 = ramp(T, at, 0.4), k2 = ramp(T, s2, 0.4);
  const glow1 = 0.4 + 0.6 * ramp(T, at + 0.6, 0.5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(12,20,34,0.82) 0%, rgba(6,9,16,0.95) 75%)" }}>
      <svg width={1920} height={1080}>
        <rect x={430} y={380} width={1060} height={300} rx={150} fill="none" stroke={C.cream2} strokeWidth={4} opacity={k1} />
        <circle cx={620} cy={530} r={95} fill={C.red} opacity={k1 * glow1} />
        <circle cx={620} cy={530} r={36} fill="#ffd7a1" opacity={k1} />
        <rect x={980} y={440} width={390} height={180} rx={40} fill="#cfc6b2" opacity={k2} />
        <path d={`M 720 530 L ${lerp(720, 970, k2)} 530`} stroke="#ffd7a1" strokeWidth={10} strokeDasharray="22 14" opacity={k2} />
        <text x={620} y={750} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill={C.cream} opacity={k1}>STAGE 1 · ATOMIC (FISSION)</text>
        <text x={620} y={795} textAnchor="middle" fontFamily={SANS} fontSize={26} fill={C.cream2} opacity={k1}>plutonium core = the “capsule”</text>
        <text x={1175} y={750} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill={C.cream} opacity={k2}>STAGE 2 · HYDROGEN (FUSION)</text>
      </svg>
      <Tag T={T} at={at} until={1e9} left>Illustration · simplified</Tag>
    </AbsoluteFill>
  );
};
/** the episode signature card */
const Signature: React.FC<{ T: number; at: number; title: string; kick: string }> = ({ T, at, title, kick }) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 260, width: 1920, textAlign: "center", opacity: ramp(T, at, 0.5) }}><Star size={64} /></div>
    <Lbl T={T} at={at + 0.1} y={380} color={C.cream2}>{kick}</Lbl>
    <Big T={T} at={at + 0.2} size={120} y={430}>{title}</Big>
    <Lbl T={T} at={at + 0.6} y={640} color={C.red}>Footnote America · We read the file</Lbl>
  </Navy>
);

// ---------- the scenes (each runs from its line to the next scene) ----------
type Sc = { k: string; r: R; at?: (k: string) => number };
const SC: Sc[] = [];
const sc = (k: string, r: R) => SC.push({ k, r });
const M = (k: string, shots: MShot[]) => (T: number, end: number) => <Montage T={T} end={end} shots={shots} />;
void M;

// 1 · cold open: the water off Tybee, today; the promise
sc("Somewhere under this water", (T) => {
  const k = "Somewhere under this water";
  return (<>
    <Montage T={T} end={SK("Why would anyone leave")} shots={[
      { id: "ty_surf", t: SK(k) - 0.4, from: 0.5, z: [1.0, 1.08], tag: TYB },
      { id: "ty_sea", t: wk(k, "Seventy-six") - 0.1, from: 0.5, z: [1.04, 1.12], tag: TYB },
      { id: "b47_fly", t: wk(k, "Lost") - 0.1, from: 1, z: [1.0, 1.1], tag: B47 },
      { id: "sv_mud", t: wk(k, "never") - 0.1, from: 0.5, z: [1.05, 1.15], tag: SALV },
      { id: "dv_bubbles", t: wk(k, "decided") - 0.1, from: 0.5, tag: DIVE },
    ]} />
    <Term T={T} at={wk(k, "hydrogen")} until={wk(k, "Lost") - 0.1} kick="Somewhere off Tybee Island, Georgia" text="A HYDROGEN BOMB" />
    <Term T={T} at={wk(k, "Seventy-six")} until={wk(k, "Lost") - 0.1} text="" sub="7,600 lb · Mark 15 · lost Feb. 5, 1958" y={560} />
    <Term T={T} at={wk(k, "never")} until={wk(k, "decided") - 0.1} text="NEVER FOUND" color={C.red} />
  </>);
});
// 2 · the questions (payoff promise by 0:15)
sc("Why would anyone leave", (T) => {
  const k = "Why would anyone leave";
  return (<>
    <Montage T={T} end={SK("Today, we read the file")} shots={[
      { id: "ty_mud", t: SK(k) - 0.2, from: 0.5, z: [1.02, 1.1], tag: USACE },
      { id: "b47_jato", t: wk(k, "dropped.") - 0.1, from: 1, tag: B47 },
      { id: "sv_ship", t: wk(k, "search") - 0.1, from: 1, tag: SALV },
      { id: "cg_capitol", t: wk(k, "Pentagon") - 0.1, from: 1, z: [1.0, 1.1], tag: NEWS51 },
      { id: "cg_chamber", t: wk(k, "Congress") - 0.1, from: 1, tag: NEWS51 },
      { id: "tg_envelope", t: wk(k, "took") - 0.1, from: 1, tag: TGM },
    ]} />
    <Big T={T} at={SK(k)} until={wk(k, "Today,") - 0.1} size={80} y={420}>Why leave it there?</Big>
  </>);
});
// 3 · signature
sc("Today, we read the file", (T) => <Signature T={T} at={SK("Today, we read the file")} kick="Still Out There · Episode 4" title="The Tybee Bomb" />);
// 4 · Feb 5, 1958, night: the drill
sc("February fifth", (T) => {
  const k = "February fifth";
  return (<>
    <Montage T={T} end={SK("In the bomb bay")} shots={[
      { id: "b47_taxi", t: SK(k) - 0.2, from: 0.5, dim: NIGHT, tag: B47 },
      { id: "b47_roll", t: wk(k, "middle") - 0.1, from: 0.5, dim: NIGHT, tag: B47 },
      { id: "b47_lift", t: wk(k, "B-47") - 0.1, from: 0.5, dim: NIGHT, tag: B47 },
      { id: "b47_climb", t: wk(k, "simulated") - 0.1, from: 0.5, dim: NIGHT, tag: B47 },
      { id: "b47_bank", t: wk(k, "drill.") - 0.1, from: 0.5, dim: NIGHT, tag: B47 },
      { id: "b47_high", t: wk(k, "cargo") - 0.1, from: 0.5, dim: NIGHT, tag: B47 },
    ]} />
    <DateCard T={T} at={SK(k)} until={wk(k, "B-47") - 0.1} text="FEB. 5, 1958" sub="Night · over the coast of Georgia" x={120} y={720} />
    <Term T={T} at={wk(k, "simulated")} until={wk(k, "drill.") + 0.6} kick="Simulated combat mission" text="A DRILL" y={420} />
  </>);
});
// 5 · Mark 15
sc("In the bomb bay", (T) => {
  const k = "In the bomb bay";
  return (<>
    <Montage T={T} end={SK("Why carry a hydrogen bomb")} shots={[
      { id: "b47_high", t: SK(k) - 0.2, from: 3.5, dim: 0.4, tag: B47 },
      { id: "ca_flash", t: wk(k, "weapon") - 0.1, from: 1, tag: CAST },
      { id: "ca_fire", t: wk(k, "hundred") - 0.1, from: 0.5, tag: CAST },
      { id: "ca_cloud", t: wk(k, "Hiroshima.") - 0.3, from: 1, tag: CAST },
    ]} />
    <Term T={T} at={wk(k, "Mark")} until={wk(k, "weapon") - 0.1} kick="Thermonuclear bomb" text="MARK 15" sub="7,600 lb" />
    <Term T={T} at={wk(k, "hundred")} until={1e9} text="100× HIROSHIMA" sub="what the design could release" y={760} />
  </>);
});
// 6 · why a real bomb on a drill: SAC
sc("Why carry a hydrogen bomb", (T) => {
  const k = "Why carry a hydrogen bomb";
  return (<>
    <Montage T={T} end={SK("The pilot is Major")} shots={[
      { id: "b47_refuel", t: SK(k) - 0.2, from: 0.5, tag: B47 },
      { id: "b47_tanker", t: wk(k, "Strategic") - 0.1, from: 0.5, tag: B47 },
      { id: "mo_parade", t: wk(k, "Cold") - 0.1, from: 1, tag: MOS },
      { id: "mo_rockets", t: wk(k, "drill") - 0.1, from: 1, tag: MOS },
    ]} />
    <Big T={T} at={SK(k)} until={wk(k, "Because") - 0.1} size={76} y={440}>Why fly a real bomb on a practice run?</Big>
    <Term T={T} at={wk(k, "Strategic")} until={wk(k, "In") - 0.1} kick="The B-47's command" text="STRATEGIC AIR COMMAND" />
  </>);
});
// 7 · the collision
sc("The pilot is Major", (T) => {
  const k = "The pilot is Major";
  return (<>
    <Montage T={T} end={SK("The fighter tears")} shots={[
      { id: "b47_fly", t: SK(k) - 0.2, from: 2, dim: NIGHT, tag: B47 },
      { id: "f86_takeoff", t: wk(k, "F-86") - 0.2, from: 0.5, dim: NIGHT, tag: F86 },
      { id: "f86_cock", t: wk(k, "Clarence") - 0.1, from: 0.5, dim: 0.35, tag: F86 },
      { id: "f86_turn", t: wk(k, "radar.") - 0.3, from: 0.5, dim: NIGHT, tag: F86 },
      { id: "f86_fly2", t: wk(k, "see") - 0.1, from: 0.5, dim: NIGHT, tag: F86 },
      { id: "ca_flash", t: wk(k, "hits") - 0.05, from: 0.2, tag: CAST },
    ]} />
    <Lbl T={T} at={wk(k, "Major")} until={wk(k, "F-86") - 0.2} y={860} size={30} color={C.cream}>Maj. Howard Richardson · B-47 pilot</Lbl>
    <Lbl T={T} at={wk(k, "Clarence") - 0.1} until={wk(k, "radar.")} y={860} size={30} color={C.cream}>Lt. Clarence Stewart · F-86 pilot</Lbl>
  </>);
});
// 8 · eject; the bomber still flying
sc("The fighter tears", (T) => {
  const k = "The fighter tears";
  return (<>
    <Montage T={T} end={SK("So why would a pilot")} shots={[
      { id: "f86_fly", t: SK(k) - 0.2, from: 1, dim: NIGHT, tag: F86 },
      { id: "rw_dummy_fall", t: wk(k, "ejects,") - 0.1, from: 1, tag: EJECT },
      { id: "b47_bank", t: wk(k, "Richardson's") - 0.1, from: 3, dim: NIGHT, tag: B47 },
      { id: "b47_fly", t: wk(k, "Damaged.") - 0.1, from: 4, dim: NIGHT, z: [1.15, 1.05], tag: B47 },
    ]} />
    <Term T={T} at={wk(k, "Damaged.")} until={wk(k, "how") } text="DAMAGED" color={C.red} y={420} />
  </>);
});
// 9 · why drop it: a crippled plane next to a city
sc("So why would a pilot", (T) => {
  const k = "So why would a pilot";
  const mapAt = wk(k, "next") - 0.2;
  return (<>
    {T < mapAt ? <Montage T={T} end={mapAt} shots={[
      { id: "b47_high", t: SK(k) - 0.2, from: 1, dim: NIGHT, tag: B47 },
      { id: "b47_land", t: wk(k, "land") - 0.1, from: 0.5, dim: 0.4, tag: B47 },
    ]} /> : <MapPan T={T} m="savannah" a={mapAt} b={SK("Richardson turns") + 0.5} from={[0.42, 0.42, 1.0]} to={[0.45, 0.45, 1.12]} pins={[
      { lat: 32.0809, lon: -81.0912, at: mapAt + 0.2, label: "SAVANNAH" },
      { lat: 32.0099, lon: -81.1456, at: mapAt + 0.5, label: "HUNTER AIR FORCE BASE" },
    ]} />}
    <Big T={T} at={SK(k)} until={wk(k, "Because") - 0.1} size={80} y={440}>Why throw it away?</Big>
  </>);
});
// 10 · the jettison
sc("Richardson turns", (T) => {
  const k = "Richardson turns";
  const wet = wk(k, "lets") - 0.1;
  return (<>
    {T < wet ? <MapPan T={T} m="wassaw" a={SK(k) - 0.2} b={wet} from={[0.62, 0.5, 1.0]} to={[0.7, 0.62, 1.25]} pins={[
      { lat: 31.985, lon: -80.905, at: wk(k, "Tybee") - 0.1, label: "TYBEE ISLAND →" },
      { lat: 31.935, lon: -80.955, at: wk(k, "Tybee") + 0.6, label: "WASSAW SOUND", ring: 90, red: true },
    ]} /> : <Montage T={T} end={SK("Then he brings")} shots={[
      { id: "dv_bubbles", t: wet, from: 0.5, dim: 0.3, tag: DIVE },
      { id: "dv_swirl", t: wk(k, "No") - 0.1, from: 0.5, dim: 0.3, tag: DIVE },
      { id: "ty_sea", t: wk(k, "splash,") - 0.2, from: 2, dim: 0.45, tag: TYB },
    ]} />}
    <Lbl T={T} at={wk(k, "Tybee") + 1.0} until={wet} y={930} size={22} color={C.cream2}>Presumed area · the exact spot has never been found</Lbl>
  </>);
});
// 11 · landing at Hunter, the medal
sc("Then he brings", (T) => {
  const k = "Then he brings";
  return (<>
    <Montage T={T} end={has("Stewart came down") ? SK("Stewart came down") : SK("Now, if you were")} shots={[
      { id: "b47_taxi", t: SK(k) - 0.2, from: 0.3, dim: 0.35, tag: B47 },
      { id: "b47_chute", t: wk(k, "Hunter") - 0.1, from: 0.5, dim: 0.3, tag: B47 },
      { id: "b47_roll", t: wk(k, "award") - 0.1, from: 3, tag: B47 },
    ]} />
    <Lbl T={T} at={wk(k, "Hunter")} until={wk(k, "award")} y={860} size={30} color={C.cream}>Hunter Air Force Base · Savannah</Lbl>
    <Term T={T} at={wk(k, "Distinguished")} until={1e9} kick="Maj. Howard Richardson" text="DISTINGUISHED FLYING CROSS" y={400} />
  </>);
});
// 11b · (insert) nobody died
sc("Stewart came down", (T) => {
  const k = "Stewart came down";
  return (<>
    <Montage T={T} end={SK("Now, if you were")} shots={[
      { id: "rw_dummy_fall", t: SK(k) - 0.2, from: 4, tag: EJECT },
      { id: "f86_land", t: wk(k, "Two") - 0.1, from: 0.5, tag: F86 },
      { id: "ty_sea", t: wk(k, "only") - 0.1, from: 3, dim: 0.5, tag: TYB },
    ]} />
    <Term T={T} at={wk(k, "no")} until={wk(k, "only") - 0.1} text="NO ONE DIED" y={420} />
  </>);
});
// 12 · the first question: was it armed?
sc("Now, if you were", (T) => {
  const k = "Now, if you were";
  return (<>
    <Montage T={T} end={SK("The military has a code")} shots={[
      { id: "sv_plan", t: SK(k) - 0.2, from: 0.5, tag: SALV },
      { id: "sv_map", t: wk(k, "where") - 0.1, from: 0.5, tag: SALV },
      { id: "ca_dome", t: wk(k, "Whether") - 0.1, from: 0.5, dim: 0.3, tag: CAST },
    ]} />
    <Term T={T} at={wk(k, "Whether")} until={1e9} text="WAS IT ARMED?" color={C.red} />
  </>);
});
// 13 · Broken Arrow (Part 2: the search)
sc("The military has a code", (T) => {
  const k = "The military has a code";
  return (<>
    <Montage T={T} end={has("And Tybee was not a one-off") ? SK("And Tybee was not a one-off") : SK("Navy divers and ships")} shots={[
      { id: "sv_ship", t: SK(k) - 0.2, from: 3, tag: SALV },
      { id: "ca_atoll", t: wk(k, "Broken") - 0.1, from: 0.5, dim: 0.35, tag: CAST },
    ]} />
    <Chapter T={T} at={SK(k)} n="II" title="The search" />
    <Term T={T} at={wk(k, "Broken")} until={1e9} kick="Military code name" text="BROKEN ARROW" sub="a nuclear weapon lost, or in an accident" />
  </>);
});
// 13b · (insert) 32 Broken Arrows
sc("And Tybee was not a one-off", (T) => {
  const k = "And Tybee was not a one-off";
  return (<>
    <Montage T={T} end={SK("Navy divers and ships")} shots={[
      { id: "cg_dc", t: SK(k) - 0.2, from: 4.5, tag: NEWS51 },
      { id: "rw_shelves", t: wk(k, "thirty-two") - 0.1, from: 0.5, tag: RR },
      { id: "cg_house", t: wk(k, "involving") - 0.1, from: 1, tag: NEWS51 },
      { id: "ca_atoll", t: wk(k, "Broken") - 0.1, from: 3, dim: 0.3, tag: CAST },
    ]} />
    <Term T={T} at={wk(k, "thirty-two")} until={1e9} kick="By the Pentagon's own count, 1950–1980" text="32 BROKEN ARROWS" />
  </>);
});
// 14 · the Navy search
sc("Navy divers and ships", (T) => {
  const k = "Navy divers and ships";
  return (<>
    <Montage T={T} end={has("Wassaw Sound is a shallow") ? SK("Wassaw Sound is a shallow") : SK("The water there is murky")} shots={[
      { id: "dv_boat", t: SK(k) - 0.2, from: 0.5, tag: DIVE },
      { id: "dv_helmet", t: wk(k, "ships") - 0.1, from: 0.5, tag: DIVE },
      { id: "dv_down", t: wk(k, "sonar.") - 0.3, from: 0.5, tag: DIVE },
      { id: "dv_under", t: wk(k, "mud") - 0.1, from: 0.5, tag: DIVE },
      { id: "dv_ladder", t: wk(k, "For") - 0.1, from: 0.5, tag: DIVE },
    ]} />
    <DateCard T={T} at={wk(k, "For")} until={1e9} text="WEEKS" sub="Feb.–April 1958" x={120} y={720} />
  </>);
});
// 14b · (insert) the sound, on the real map
sc("Wassaw Sound is a shallow", (T) => {
  const k = "Wassaw Sound is a shallow";
  const out = wk(k, "Shallow") - 0.1;
  return (<>
    {T < out ? <MapPan T={T} m="wassaw" a={SK(k) - 0.2} b={out} from={[0.5, 0.5, 1.0]} to={[0.62, 0.62, 1.3]} pins={[
      { lat: 31.935, lon: -80.955, at: SK(k) + 0.2, label: "WASSAW SOUND", ring: 90, red: true },
      { lat: 31.985, lon: -80.905, at: wk(k, "Tybee") - 0.1, label: "TYBEE ISLAND →" },
      { lat: 32.005, lon: -81.02, at: wk(k, "Wilmington") - 0.1, label: "WILMINGTON RIVER" },
      { lat: 31.91, lon: -80.915, at: wk(k, "Atlantic.") - 0.1, label: "ATLANTIC" },
    ]} /> : <Montage T={T} end={SK("The water there is murky")} shots={[
      { id: "ty_surf", t: out, from: 3, tag: TYB },
      { id: "sv_mud2", t: wk(k, "Deep") - 0.1, from: 0.5, tag: SALV },
    ]} />}
  </>);
});
// 15 · murky
sc("The water there is murky", (T) => {
  const k = "The water there is murky";
  return (<Montage T={T} end={SK("On April sixteenth")} shots={[
    { id: "sv_mud", t: SK(k) - 0.2, from: 3, tag: SALV },
    { id: "dv_swirl", t: wk(k, "bottom") - 0.1, from: 3, tag: DIVE },
    { id: "ty_mud", t: wk(k, "tide") - 0.1, from: 3, tag: USACE },
  ]} />);
});
// 16 · search failed
sc("On April sixteenth", (T) => {
  const k = "On April sixteenth";
  return (<>
    <Montage T={T} end={SK("Then, in nineteen ninety-four")} shots={[
      { id: "dv_surface", t: SK(k) - 0.2, from: 0.5, tag: DIVE },
      { id: "dv_dock", t: wk(k, "failed.") - 0.1, from: 0.5, tag: DIVE },
      { id: "ty_sea", t: wk(k, "decades,") - 0.1, from: 4, dim: 0.35, tag: TYB },
    ]} />
    <DateCard T={T} at={SK(k)} until={wk(k, "irretrievably") - 0.1} text="APRIL 16, 1958" sub="The search is called off" x={120} y={720} />
    <Term T={T} at={wk(k, "irretrievably")} until={wk(k, "decades,") + 0.2} text="“IRRETRIEVABLY LOST”" color={C.red} />
  </>);
});
// 17 · the twist: a letter, declassified 1994
sc("Then, in nineteen ninety-four", (T) => {
  const k = "Then, in nineteen ninety-four";
  return (<>
    <Montage T={T} end={SK("It listed nuclear weapons")} shots={[
      { id: "rw_shelves", t: SK(k) - 0.2, from: 2, tag: RR },
      { id: "rw_archive", t: wk(k, "April,") - 0.1, from: 1, tag: RR },
      { id: "tg_envelope", t: wk(k, "Assistant") - 0.1, from: 2.5, tag: TGM },
      { id: "cg_capitol", t: wk(k, "Joint") - 0.1, from: 3.5, z: [1.08, 1.0], tag: NEWS51 },
    ]} />
    <Chapter T={T} at={SK(k)} n="III" title="The letter" />
    <DateCard T={T} at={wk(k, "declassified.") - 0.2} until={wk(k, "April,") - 0.1} text="1994" sub="A letter is declassified" x={120} y={720} />
    <DateCard T={T} at={wk(k, "April,")} until={1e9} text="APRIL 1966" sub="W. J. Howard → Congress" x={120} y={720} />
  </>);
});
// 18 · complete weapon, with a nuclear capsule
sc("It listed nuclear weapons", (T) => {
  const k = "It listed nuclear weapons";
  return (<>
    <Montage T={T} end={SK("To see why that matters")} shots={[
      { id: "tg_ticker", t: SK(k) - 0.2, from: 3.5, tag: TGM },
      { id: "cg_members", t: wk(k, "complete") - 0.1, from: 3, tag: NEWS51 },
      { id: "ca_dome", t: wk(k, "With") - 0.1, from: 2, dim: 0.35, tag: CAST },
    ]} />
    <Term T={T} at={wk(k, "complete")} until={wk(k, "With") - 0.1} kick="The Tybee bomb, per the 1966 letter" text="A COMPLETE WEAPON" />
    <Term T={T} at={wk(k, "With")} until={1e9} text="WITH A NUCLEAR CAPSULE" color={C.red} />
  </>);
});
// 19 · how an H-bomb works (illustration ≤ 5 s, on film around it)
sc("To see why that matters", (T) => {
  const k = "To see why that matters";
  const g0 = wk(k, "It's"), g1 = wk(k, "No") + 1.0;
  return (<>
    {T < g0 ? <Montage T={T} end={g0} shots={[{ id: "im_cloud", t: SK(k) - 0.2, from: 0.5, dim: 0.3, tag: IVY }]} />
      : T < wk(k, "atomic") - 0.1 || T > g1 ? <Montage T={T} end={SK("The capsule is the heart")} shots={[
        { id: "im_fire", t: g0, from: 0.5, tag: IVY },
        { id: "ca_cloud2", t: g1, from: 1, tag: CAST },
      ]} /> : <TwoStage T={T} at={wk(k, "atomic") - 0.1} s2={wk(k, "second") - 0.1} />}
    <Big T={T} at={SK(k)} until={g0 - 0.1} size={76} y={440}>Why does a capsule matter?</Big>
    <Term T={T} at={g0} until={wk(k, "atomic") - 0.15} text="TWO BOMBS IN ONE" y={420} />
  </>);
});
// 20 · the capsule
sc("The capsule is the heart", (T) => {
  const k = "The capsule is the heart";
  return (<>
    <Montage T={T} end={SK("Howard later said")} shots={[
      { id: "ca_fire", t: SK(k) - 0.2, from: 3, tag: CAST },
      { id: "ca_meter", t: wk(k, "Without") - 0.1, from: 0.5, tag: CAST },
      { id: "ty_beach", t: wk(k, "With") - 0.1, from: 0.5, tag: USACE },
    ]} />
    <Term T={T} at={wk(k, "plutonium")} until={wk(k, "Without") - 0.1} kick="Nuclear capsule" text="PLUTONIUM CORE" />
  </>);
});
// 21 · the retraction and the denial
sc("Howard later said", (T) => {
  const k = "Howard later said";
  return (<>
    <Montage T={T} end={SK("So who do you believe")} shots={[
      { id: "tg_ticker", t: SK(k) - 0.2, from: 0.5, tag: TGM },
      { id: "b47_refuel", t: wk(k, "Air") - 0.1, from: 3.5, tag: B47 },
      { id: "b47_land", t: wk(k, "Richardson") - 0.1, from: 3, tag: B47 },
    ]} />
    <Lbl T={T} at={wk(k, "error.") - 0.3} until={wk(k, "Air") - 0.1} y={860} size={30} color={C.cream}>Howard: the letter was “in error”</Lbl>
    <Lbl T={T} at={wk(k, "Air") + 0.3} until={wk(k, "Richardson")} y={860} size={30} color={C.cream}>USAF: the capsule was never in the bomb</Lbl>
  </>);
});
// 22 · who do you believe? (comment ask)
sc("So who do you believe", (T) => {
  const k = "So who do you believe";
  return (<>
    <Montage T={T} end={SK("In two thousand, a retired")} shots={[
      { id: "cg_chamber", t: SK(k) - 0.2, from: 3, tag: NEWS51 },
      { id: "b47_lift", t: wk(k, "Air") - 0.1, from: 3, tag: B47 },
      { id: "gos_phone", t: wk(k, "Tell") - 0.1, from: 1, tag: GOS },
    ]} />
    <Term T={T} at={SK(k)} until={wk(k, "Tell") - 0.1} text="WHO DO YOU BELIEVE?" />
    <Lbl T={T} at={wk(k, "Tell")} y={860} size={30} color={C.red}>Tell me in the comments</Lbl>
  </>);
});
// 23 · 2000: Duke, Kingston (Part 3: still down there)
sc("In two thousand, a retired", (T) => {
  const k = "In two thousand, a retired";
  return (<>
    <Montage T={T} end={SK("The Air Force answered")} shots={[
      { id: "b47_chute", t: SK(k) - 0.2, from: 3, tag: B47 },
      { id: "th_archive", t: wk(k, "found") - 0.1, from: 4, tag: THUN },
      { id: "cg_capitol", t: wk(k, "congressman,") - 0.2, from: 1, tag: NEWS51 },
      { id: "cg_members", t: wk(k, "Kingston.") - 0.2, from: 1, tag: NEWS51 },
      { id: "th_phone", t: wk(k, "asked") - 0.1, from: 1, tag: THUN },
    ]} />
    <Chapter T={T} at={SK(k)} n="IV" title="Still down there" />
    <DateCard T={T} at={SK(k)} until={wk(k, "congressman,") - 0.2} text="2000" sub="Retired USAF Lt. Col. Derek Duke" x={120} y={720} />
    <Lbl T={T} at={wk(k, "Jack")} until={wk(k, "asked")} y={860} size={30} color={C.cream}>Rep. Jack Kingston · Savannah</Lbl>
  </>);
});
// 24 · 2001 assessment
sc("The Air Force answered", (T) => {
  const k = "The Air Force answered";
  return (<>
    <Montage T={T} end={SK("The same assessment said")} shots={[
      { id: "sv_plan", t: SK(k) - 0.2, from: 3, tag: SALV },
      { id: "sv_mud2", t: wk(k, "buried") - 0.1, from: 3, tag: SALV },
      { id: "ty_mud", t: wk(k, "silt.") - 0.3, from: 1.5, tag: USACE },
      { id: "b47_jato", t: wk(k, "four") - 0.1, from: 3, tag: B47 },
      { id: "ca_flash", t: wk(k, "off.") - 0.25, from: 0.8, tag: CAST },
    ]} />
    <DateCard T={T} at={SK(k)} until={wk(k, "buried") - 0.1} text="2001" sub="USAF search & recovery assessment" x={120} y={720} />
    <Term T={T} at={wk(k, "five")} until={wk(k, "It") - 0.1} kick="Buried under" text="5–15 FT OF SILT" />
    <Term T={T} at={wk(k, "four")} until={wk(k, "trying") - 0.1} kick="Still inside" text="≈ 400 LB OF EXPLOSIVE" color={C.red} />
  </>);
});
// 25 · cost / low chance
sc("The same assessment said", (T) => {
  const k = "The same assessment said";
  return (<>
    <Montage T={T} end={SK("Its conclusion")} shots={[
      { id: "sv_diver", t: SK(k) - 0.2, from: 0.5, tag: SALV },
      { id: "sv_diver2", t: wk(k, "very") - 0.1, from: 0.5, tag: SALV },
    ]} />
    <Term T={T} at={wk(k, "millions,")} until={wk(k, "very") - 0.1} text="$ MILLIONS" />
    <Term T={T} at={wk(k, "very")} until={1e9} text="“VERY LOW” CHANCE" color={C.red} />
  </>);
});
// 26 · the quote
sc("Its conclusion", (T) => {
  const k = "Its conclusion";
  return (<>
    <Montage T={T} end={SK("Duke didn't stop")} shots={[{ id: "ty_sea", t: SK(k) - 0.2, from: 1, dim: 0.2, tag: TYB }]} />
    {T > wk(k, "leaving") - 0.3 ? <TypeQuote T={T} at={wk(k, "leaving") - 0.2} text="Leaving the bomb in place: “the best course of action.”" src="USAF Search & Recovery Assessment of the 1958 Savannah, GA B-47 Accident (2001)" head="U.S. AIR FORCE · 2001" overFilm size={64} rate={30} /> : null}
  </>);
});
// 27 · 2004 radiation
sc("Duke didn't stop", (T) => {
  const k = "Duke didn't stop";
  return (<>
    <Montage T={T} end={SK("Here's the uncomfortable part")} shots={[
      { id: "ty_ship", t: SK(k) - 0.2, from: 0.5, tag: USACE },
      { id: "ca_meter", t: wk(k, "radiation") - 0.1, from: 2, tag: CAST },
      { id: "ty_barge", t: wk(k, "twenty-person") - 0.2, from: 0.5, tag: USACE },
      { id: "sv_diver", t: wk(k, "samples.") - 0.4, from: 3, tag: SALV },
      { id: "ty_surf", t: wk(k, "Not") - 0.1, from: 4, tag: TYB },
    ]} />
    <DateCard T={T} at={wk(k, "two")} until={wk(k, "radiation") + 0.4} text="2004" sub="High radiation readings reported" x={120} y={720} />
    <Term T={T} at={wk(k, "natural")} until={1e9} kick="The verdict" text="NATURAL MINERALS" sub="not a bomb" />
  </>);
});
// 28 · the uncomfortable part
sc("Here's the uncomfortable part", (T) => {
  const k = "Here's the uncomfortable part";
  return (<Montage T={T} end={SK("So here's what's still")} shots={[
    { id: "rw_archive", t: SK(k) - 0.2, from: 4, tag: RR },
    { id: "tg_envelope", t: wk(k, "Howard's") - 0.1, from: 4, tag: TGM },
    { id: "rw_shelves", t: wk(k, "years") - 0.1, from: 3, tag: RR },
    { id: "b47_fly", t: wk(k, "Richardson's") - 0.1, from: 3, dim: NIGHT, tag: B47 },
    { id: "dv_under", t: wk(k, "only") - 0.1, from: 3, tag: DIVE },
    { id: "ty_sea", t: wk(k, "no") - 0.1, from: 5, dim: 0.25, tag: TYB },
  ]} />);
});
// 29 · what's still down there
sc("So here's what's still", (T) => {
  const k = "So here's what's still";
  const film = wk(k, "Seventy-six") - 0.15;
  return (<>
    {T < film ? <MapPan T={T} m="wassaw" a={SK(k) - 0.2} b={film} from={[0.55, 0.62, 1.15]} to={[0.6, 0.7, 1.6]} pins={[
      { lat: 31.935, lon: -80.955, at: SK(k) + 0.3, label: "STILL HERE · SOMEWHERE", ring: 90, red: true },
    ]} /> : <Montage T={T} end={has("Tybee Island today") ? SK("Tybee Island today") : SK("And Tybee is not the only")} shots={[
      { id: "sv_mud2", t: film, from: 1, tag: SALV },
      { id: "ca_meter", t: wk(k, "uranium.") - 0.2, from: 3, tag: CAST },
      { id: "ty_mud", t: wk(k, "Somewhere") - 0.1, from: 4, tag: USACE },
      { id: "ty_beach", t: wk(k, "few") - 0.1, from: 2, tag: USACE },
      { id: "ty_surf", t: wk(k, "families") - 0.1, from: 0.2, tag: TYB },
    ]} />}
    <Term T={T} at={wk(k, "Seventy-six")} until={wk(k, "Somewhere") - 0.1} text="7,600 LB" sub="casing · high explosive · uranium" y={380} />
  </>);
});
// 29b · (insert) the town today
sc("Tybee Island today", (T) => {
  const k = "Tybee Island today";
  return (<Montage T={T} end={SK("And Tybee is not the only")} shots={[
    { id: "ty_dozer", t: SK(k) - 0.2, from: 0.5, tag: USACE },
    { id: "ty_surf", t: wk(k, "summer,") - 0.1, from: 4, tag: TYB },
    { id: "ty_mud", t: wk(k, "mud.") - 0.6, from: 3, tag: USACE },
  ]} />);
});
// 30 · not the only one
sc("And Tybee is not the only", (T) => {
  const k = "And Tybee is not the only";
  return (<>
    <Montage T={T} end={SK("The Air Force's logic")} shots={[
      { id: "cg_dc", t: SK(k) - 0.2, from: 5, tag: NEWS51 },
      { id: "rw_shelves", t: wk(k, "admitted") - 0.1, from: 4, tag: RR },
      { id: "ty_sea", t: wk(k, "Georgia.") - 0.5, from: 2, tag: TYB },
    ]} />
    <Term T={T} at={wk(k, "never")} until={1e9} text="NEVER RECOVERED" color={C.red} />
  </>);
});
// 31 · the logic; 65 years
sc("The Air Force's logic", (T) => {
  const k = "The Air Force's logic";
  return (<>
    <Montage T={T} end={has("So, one more time") ? SK("So, one more time") : SK("The Cold War ended")} shots={[
      { id: "sv_mud", t: SK(k) - 0.2, from: 1, tag: SALV },
      { id: "dv_under", t: wk(k, "dig") - 0.1, from: 1, tag: DIVE },
      { id: "ty_surf", t: wk(k, "means") - 0.1, from: 1, tag: TYB },
      { id: "ty_sea", t: wk(k, "official") - 0.1, from: 3, tag: TYB },
    ]} />
    <Term T={T} at={wk(k, "sixty-five")} until={wk(k, "official") - 0.1} text="65+ YEARS" />
  </>);
});
// 31b · (insert) ask again
sc("So, one more time", (T) => {
  const k = "So, one more time";
  return (<>
    <Montage T={T} end={SK("The Cold War ended")} shots={[{ id: "ty_beach", t: SK(k) - 0.2, from: 3, tag: USACE }]} />
    <Term T={T} at={wk(k, "dig")} until={wk(k, "Or") - 0.1} text="DIG IT UP?" />
    <Term T={T} at={wk(k, "Or")} until={1e9} text="OR LEAVE IT?" color={C.red} />
  </>);
});
// 32 · hard ending
sc("The Cold War ended", (T) => {
  const k = "The Cold War ended";
  const blk = wk(k, "The", 1) - 0.1;
  return (<>
    {T < blk ? <Montage T={T} end={blk} shots={[{ id: "ca_cloud2", t: SK(k) - 0.2, from: 2, tag: CAST }]} /> : <Navy T={T} />}
    <Big T={T} at={SK(k)} until={blk + 0.1} size={96} y={430}>The Cold War ended.</Big>
    <Big T={T} at={blk + 0.1} size={110} y={430} color={C.red}>The bomb didn't.</Big>
  </>);
});
// 33 · next file: Palomares
sc("Eight years later", (T) => {
  const k = "Eight years later";
  return (<>
    <Montage T={T} end={SK("We read the file.")} shots={[
      { id: "b47_tanker", t: SK(k) - 0.2, from: 3, tag: B47 },
      { id: "ca_fire", t: wk(k, "Four") - 0.1, from: 2, tag: CAST },
    ]} />
    <Term T={T} at={wk(k, "That")} until={1e9} kick="Next file" text="PALOMARES, SPAIN · 1966" />
  </>);
});
// 34 · signature out + end screen
sc("We read the file.", (T) => <Signature T={T} at={SK("We read the file.")} kick="Still Out There · Next: Palomares" title="The Tybee Bomb" />);

// order by start time; each scene lasts until the next one starts
const LIVE = SC.filter((s) => has(s.k)).sort((a, b) => SK(a.k) - SK(b.k));
const LAST_END = EK("We read the file.");
export const V41_TOTAL_SEC = LAST_END + 4.0;
export const V41_FRAMES = Math.ceil(V41_TOTAL_SEC * FPS);
LIVE.forEach((s, i) => {
  const a = Math.max(0, SK(s.k) - 0.2);
  const b = i + 1 < LIVE.length ? SK(LIVE[i + 1].k) - 0.2 : V41_TOTAL_SEC;
  add(a, b, s.r, i === 0 ? 0 : 0.25, 0.25);
});

// ---------- assembly ----------
export const Stack: React.FC<{ T: number }> = ({ T }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    {L.map((l, i) => {
      const next = L[i + 1];
      const until = next ? next.a + (next.fi ?? 0.45) + 0.03 : l.b;
      if (T < l.a - 0.001 || T >= until) return null;
      const fi = l.fi ?? 0.45;
      const inK = fi <= 0.01 ? 1 : clamp01((T - l.a) / fi);
      return (<AbsoluteFill key={i} style={{ opacity: inK, zIndex: i }}>{l.r(T)}</AbsoluteFill>);
    })}
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999, background: "radial-gradient(ellipse 78% 72% at 50% 48%, rgba(5,8,15,0) 55%, rgba(5,8,15,0.5) 88%, rgba(5,8,15,0.8) 100%)" }} />
  </AbsoluteFill>
);
export const V41Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V41 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stack T={T} />
      {silent ? null : <Audio src={staticFile("v41/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V41Silent: React.FC = () => <V41Video silent />;
export const V41_LOOK: number[] = Array.from({ length: Math.floor(V41_TOTAL_SEC / 2) }, (_, i) => i * 2 + 1);
export const V41Look: React.FC = () => {
  const frame = useCurrentFrame();
  const T = V41_LOOK[Math.min(frame, V41_LOOK.length - 1)];
  return <Stack T={T} />;
};

void useMemo; void land; void geo; void Dust; void Kicker; void SERIF_I; void E; void vo;
void Clips; void PageNo; void Doc; void Photo; void Foot; void gc; void dkAt; void Geo; void GPX; void Stamp; void Missiles; void Pop;
void NEWS;
