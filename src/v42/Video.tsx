// Omitted (@OmittedHQ) · Video 42 · Still Out There, Ep. 5 · "Palomares, 1966" (Jan 17, 1966; DoD 1981; SAC film report Feb–Jul 1966; WHOI; 2015 statement of intent)
// V42 (with narration), V42-Silent (picture only, for the chunked render + mix), V42-Look (review stills).
// Video first (owner lock 2026-11-15): every line on real moving film (NARA SAC film reports 1966, U.S. Navy CURV and Alvin films, USIA "Many Faces of Spain");
// documents/graphics only as short pop-ins; real IGN PNOA aerial and Sentinel-2 maps. Cues come from the narration, found by line text (N), never by guess.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import geo from "./geo.json";
import { C, COND, Dust, E, FPS, FilmLook, Kicker, N, S, SANS, SERIF, SERIF_I, Star, Tag, W, Chapter, clamp01, ease, easeIO, inOut, lerp, missing, ramp } from "./kit";
import land from "../lib/geo/land.json";

export const V42_FPS = FPS;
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
        <OffthreadVideo src={staticFile(`v42/clips/${id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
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
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: italic ? SERIF_I : SERIF, fontSize: size, lineHeight: 1.18, color, opacity: k, transform: `translateY(${(1 - k) * 26}px)`, textShadow: "0 3px 18px rgba(0,0,0,0.95)" }}>
      <span style={{ background: "rgba(5,8,15,0.55)", padding: "6px 26px 10px", borderRadius: 6, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span>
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
        <Img src={staticFile(`v42/img/${id}.jpg`)} style={{ position: "absolute", maxWidth: "none", left: -X0 * PW * kk, top: -Y0 * PH * kk, width: PW * kk, height: PH * kk, filter: "sepia(0.2) contrast(1.12) brightness(1.0)" }} />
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
        <Img src={staticFile(`v42/img/${id}.jpg`)} style={{ width: PW, height: PH, filter: "sepia(0.18) contrast(1.06) brightness(0.96)" }} />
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
      <Img src={staticFile(`v42/img/${id}.jpg`)} style={{ position: "absolute", left: `${(-r[0] / cw) * 100}%`, top: `${(-r[1] / ch) * 100}%`, width: `${100 / cw}%`, height: `${100 / ch}%`, objectFit: "fill", filter: grade }} />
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
          <Img src={staticFile(`v42/geo/${g}.jpg`)} style={{ width: 2400, height: 1350, filter: `saturate(${lerp(0.9, 1.25, gp)}) contrast(1.12) brightness(0.8)` }} />
          {gp > 0 ? <div style={{ position: "absolute", inset: 0, background: "rgba(70,140,60,0.55)", mixBlendMode: "multiply", opacity: gp, maskImage: `url(${staticFile(`v42/geo/${g}.jpg`)})` }} /> : null}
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
        <Img src={staticFile(s.geo ? `v42/geo/${s.geo}.jpg` : `v42/img/${s.id}.jpg`)} style={{ ...style, filter: s.geo ? "contrast(1.05)" : "contrast(1.12) brightness(0.95)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(s.id.includes(":") ? `${s.id.split(":")[0]}/clips/${s.id.split(":")[1]}.mp4` : `v42/clips/${s.id}.mp4`)} muted style={style} />
        </Sequence>
      )}
      <FilmLook frame={f} strength={0.8} />
      {s.dim ? <AbsoluteFill style={{ background: `rgba(4,8,22,${s.dim})`, mixBlendMode: "multiply" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.28) 100%)" }} />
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

// ---------- V42 parts ----------
const FR = "USAF film report “Broken Arrow in Spain”, Feb–Jul 1966 · NARA 342-FR-375 · declassified";
const FR2 = "Strategic Air Command film report, Aug 1965–Jan 1966 · NARA 342-FR-646 · declassified";
const FRB = "Strategic Air Command film report, 1966 · NARA 342-FR-375";
const DROP = "USAF parachute drop test, 1966 (illustrative) · NARA 342-FR-375";
const KC = "USAF film “KC-135 Air Refueling” · NARA, public domain";
const CURV = "U.S. Navy film “A Deep Sea Retriever Called CURV”, 1967 · public domain";
const ALV = "U.S. Navy / Office of Naval Research film, Project Alvin · public domain";
const SPN = "USIA film “Many Faces of Spain”, 1961 · NARA, public domain";
const IVY = "U.S. hydrogen test “Ivy Mike”, 1952 · U.S. government film";
const CAST = "USAF Lookout Mountain Laboratory, Operation Castle, 1954 · public domain";
const TYB = "Tybee Island, Georgia, 2023 · public domain (archive.org)";
const ICE = "U.S. Army film “City Under the Ice”, 1960s · NARA";
const IGN = "PNOA aerial imagery © Instituto Geográfico Nacional de España · CC BY 4.0";
const S2 = "Sentinel-2 cloudless 2016 by EOX · contains modified Copernicus data · CC BY 4.0";
const NIGHT = 0.5;

const has = (k: string) => N(k) > 0;
const SK = (k: string) => S(N(k));
const EK = (k: string) => E(N(k));
const wk = (k: string, word: string, i = 0) => W(N(k), word, i);

/** a hard-hitting term card (kicker + big condensed word) over the film, on a soft dark band so it reads on any frame */
const Term: React.FC<{ T: number; at: number; until?: number; kick?: string; text: string; sub?: string; y?: number; x?: number; color?: string }> = ({ T, at, until = 1e9, kick, text, sub, y = 380, x = 960, color = C.cream }) => {
  const k = inOut(T, at, until, 0.25, 0.4);
  if (k <= 0) return null;
  const s = lerp(1.12, 1, ease(clamp01((T - at) / 0.35)));
  return (
    <div style={{ position: "absolute", left: x - 960, top: y, width: 1920, textAlign: "center", opacity: k, transform: `scale(${s})` }}>
      <div style={{ display: "inline-block", padding: "14px 44px 18px", background: "rgba(5,8,15,0.55)", borderRadius: 6 }}>
        {kick ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: "#FF4A3D", textTransform: "uppercase", textShadow: "0 2px 10px #000" }}>{kick}</div> : null}
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 150, lineHeight: 1.0, color, letterSpacing: "0.03em", textShadow: "0 6px 30px rgba(0,0,0,0.95)" }}>{text}</div>
        {sub ? <div style={{ fontFamily: SANS, fontSize: 30, color: "#F2ECE0", marginTop: 10, letterSpacing: "0.06em", textShadow: "0 2px 10px #000" }}>{sub}</div> : null}
      </div>
    </div>
  );
};
/** small caption on a dark box (lock: every small text on a box) */
const Cap: React.FC<{ T: number; at: number; until?: number; children: React.ReactNode; y?: number; color?: string }> = ({ T, at, until = 1e9, children, y = 930, color = "#F2ECE0" }) => {
  const k = inOut(T, at, until, 0.3, 0.3);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1920, textAlign: "center", opacity: k }}>
      <span style={{ fontFamily: SANS, fontSize: 30, letterSpacing: "0.08em", color, background: "rgba(5,8,15,0.72)", padding: "8px 20px", borderRadius: 6, textTransform: "uppercase" }}>{children}</span>
    </div>
  );
};
/** real aerial / satellite image (EPSG:4326 box) with a camera move that never leaves the image, labelled pins and routes */
type MapK = "village" | "coast" | "spain" | "europe" | "atlantic";
const MAPS: Record<MapK, { lon: [number, number]; lat: [number, number]; src: string }> = {
  village: { lon: [-1.822, -1.772], lat: [37.259, 37.2365], src: IGN },
  coast: { lon: [-1.98, -1.58], lat: [37.325, 37.1], src: S2 },
  spain: { lon: [-10.5, 5.5], lat: [44.0, 35.0], src: S2 },
  europe: { lon: [-12, 40], lat: [63, 34], src: S2 },
  atlantic: { lon: [-85, 5], lat: [60, 25], src: S2 },
};
const mapXY = (m: MapK, lat: number, lon: number): [number, number] => {
  const M = MAPS[m];
  return [((lon - M.lon[0]) / (M.lon[1] - M.lon[0])) * 1920, ((M.lat[0] - lat) / (M.lat[0] - M.lat[1])) * 1080];
};
type Pin = { lat: number; lon: number; at: number; label: string; ring?: number; red?: boolean; left?: boolean; dy?: number };
type Route = { pts: [number, number][]; at: number; dur?: number; red?: boolean };
const MapPan: React.FC<{ T: number; m: MapK; a: number; b: number; from: [number, number, number]; to: [number, number, number]; pins: Pin[]; routes?: Route[]; note?: string }> = ({ T, m, a, b, from, to, pins, routes = [], note }) => {
  const p = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const fz = Math.max(1, lerp(from[2], to[2], p)), h = 0.5 / fz;
  const fx = Math.min(1 - h, Math.max(h, lerp(from[0], to[0], p))), fy = Math.min(1 - h, Math.max(h, lerp(from[1], to[1], p)));
  const tf = `translate(${960 - fx * 1920 * fz}px, ${540 - fy * 1080 * fz}px) scale(${fz})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b1a22" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: tf }}>
        <Img src={staticFile(`v42/img/map-${m}.jpg`)} style={{ width: 1920, height: 1080, filter: "contrast(1.06) saturate(0.9) brightness(0.92)" }} />
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {routes.map((r, i) => {
            const k = clamp01((T - r.at) / (r.dur ?? 2));
            if (k <= 0) return null;
            const xy = r.pts.map(([la, lo]) => mapXY(m, la, lo));
            const len = xy.slice(1).reduce((s, q, j) => s + Math.hypot(q[0] - xy[j][0], q[1] - xy[j][1]), 0);
            return <path key={i} d={"M" + xy.map((q) => q.join(",")).join(" L")} fill="none" stroke={r.red ? "#FF4A3D" : "#F2ECE0"} strokeWidth={5 / fz} strokeDasharray={`${len}`} strokeDashoffset={len * (1 - k)} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(0,0,0,0.8))" }} />;
          })}
        </svg>
        {pins.map((q, i) => {
          const [x, y] = mapXY(m, q.lat, q.lon); const k = ramp(T, q.at, 0.4);
          if (k <= 0) return null;
          const col = q.red ? "#FF4A3D" : "#F2ECE0";
          const sx = 960 + (x - fx * 1920) * fz, sy = 540 + (y - fy * 1080) * fz;
          const off = (q.ring ? q.ring + 14 : 22);
          const side = q.left || sx + off + q.label.length * 27 > 1890 ? { right: off / fz, textAlign: "right" as const } : { left: off / fz };
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, opacity: k }}>
              {q.ring ? <div style={{ position: "absolute", left: -q.ring / fz, top: -q.ring / fz, width: (2 * q.ring) / fz, height: (2 * q.ring) / fz, borderRadius: "50%", border: `${5 / fz}px solid ${col}`, transform: `scale(${lerp(1.4, 1, k)})`, boxShadow: "0 0 30px rgba(0,0,0,0.6)" }} /> : <div style={{ position: "absolute", left: -9 / fz, top: -9 / fz, width: 18 / fz, height: 18 / fz, borderRadius: "50%", background: col, boxShadow: "0 0 0 4px rgba(0,0,0,0.5)" }} />}
              <div style={{ position: "absolute", ...side, top: ((sy < 70 ? 14 : sy > 1030 ? -60 : -22) + (q.dy ?? 0)) / fz, whiteSpace: "nowrap", fontFamily: COND, fontWeight: 700, fontSize: 40 / fz, letterSpacing: "0.08em", color: col, background: "rgba(5,8,15,0.6)", padding: `${2 / fz}px ${10 / fz}px`, borderRadius: 4 / fz }}>{q.label}</div>
            </div>
          );
        })}
      </div>
      <FilmLook frame={Math.round(T * FPS)} strength={0.35} />
      <Tag T={T} at={a + 0.1} until={b} top={70}>{MAPS[m].src}</Tag>
      {note ? <Cap T={T} at={a + 0.6} until={b} y={980}>{note}</Cap> : null}
    </AbsoluteFill>
  );
};
/** explainer 1 · why the bombs did not explode: the explosive lenses must fire at the same instant */
const Implosion: React.FC<{ T: number; at: number; uneven: number }> = ({ T, at, uneven }) => {
  const k = ramp(T, at, 0.5);
  const u = ramp(T, uneven, 0.3);
  const n = 16;
  const fireAt = (i: number) => (u > 0 ? uneven + 0.35 + ((i * 7) % n) * 0.09 : at + 1.0);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(12,20,34,0.92) 0%, rgba(6,9,16,0.98) 75%)" }}>
      <svg width={1920} height={1080} style={{ opacity: k }}>
        {Array.from({ length: n }, (_, i) => {
          const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2 - 0.04;
          const R1 = 230, R0 = 150, cx = 960, cy = 500;
          const pt = (r: number, a: number) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
          const lit = T >= fireAt(i);
          return <path key={i} d={`M${pt(R0, a0)} L${pt(R1, a0)} A${R1},${R1} 0 0 1 ${pt(R1, a1)} L${pt(R0, a1)} A${R0},${R0} 0 0 0 ${pt(R0, a0)} Z`} fill={lit ? "#FF7A3D" : "#3a4658"} stroke="#0b1220" strokeWidth={3} />;
        })}
        <circle cx={960} cy={500} r={120} fill="#c9c2b2" opacity={0.9} />
        <circle cx={960} cy={500} r={44} fill={u > 0 ? "#8a7f6a" : "#ffd7a1"} />
        <text x={960} y={800} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={54} fill="#F2ECE0">{u > 0 ? "ON IMPACT: UNEVEN · NO NUCLEAR BLAST" : "ALL AT ONCE · THE ONLY WAY TO START IT"}</text>
        <text x={960} y={850} textAnchor="middle" fontFamily={SANS} fontSize={28} fill="#c9c2b2">explosive charges around the plutonium core (simplified)</text>
      </svg>
    </AbsoluteFill>
  );
};
/** explainer 2 · the sea floor off Palomares: a steep, muddy slope (schematic, not to scale) */
const Slope: React.FC<{ T: number; at: number; slide: number }> = ({ T, at, slide }) => {
  const k = ramp(T, at, 0.5);
  const s = easeIO(clamp01((T - slide) / 2.2));
  const bx = lerp(980, 1380, s), by = lerp(520, 800, s);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0d2233 0%, #06121c 100%)" }}>
      <svg width={1920} height={1080} style={{ opacity: k }}>
        <path d="M0,300 L520,330 C760,360 900,450 1100,620 C1260,760 1500,860 1920,900 L1920,1080 L0,1080 Z" fill="#3b3326" />
        <path d="M0,300 L520,330 C760,360 900,450 1100,620 C1260,760 1500,860 1920,900" fill="none" stroke="#8a7a5c" strokeWidth={4} />
        <line x1={0} y1={150} x2={1920} y2={150} stroke="#5d8aa8" strokeWidth={3} strokeDasharray="12 10" />
        <g transform={`translate(${bx},${by}) rotate(${lerp(30, 34, s)})`}>
          <rect x={-60} y={-16} width={120} height={32} rx={14} fill="#cfc6b2" />
          <path d="M-60,0 L-110,-40 L-110,40 Z" fill="#e8e0cc" opacity={0.85} />
        </g>
        <text x={120} y={110} fontFamily={COND} fontWeight={700} fontSize={44} fill="#F2ECE0">SEA SURFACE</text>
        <text x={960} y={1010} textAnchor="middle" fontFamily={SANS} fontSize={28} fill="#c9c2b2">schematic · not to scale</text>
      </svg>
    </AbsoluteFill>
  );
};
/** the 2015 U.S.–Spain statement of intent, summarised (not a quotation) on a paper card, the key line marked in red */
const DocCard: React.FC<{ T: number; at: number; until: number }> = ({ T, at, until }) => {
  const k = inOut(T, at, until, 0.35, 0.3);
  if (k <= 0) return null;
  const hl = ease(clamp01((T - at - 1.2) / 0.6));
  return (
    <div style={{ position: "absolute", left: 360, top: 230, width: 1200, opacity: k, transform: `translateY(${(1 - k) * 30}px) rotate(-1deg)` }}>
      <div style={{ background: "#efe6d2", padding: "48px 60px 54px", borderRadius: 4, boxShadow: "0 30px 80px rgba(0,0,0,0.75)", fontFamily: "Courier New, monospace", color: "#1d1a16" }}>
        <div style={{ fontSize: 28, letterSpacing: "0.14em", color: "#8a2a20", marginBottom: 22 }}>U.S. – SPAIN · STATEMENT OF INTENT · OCTOBER 2015 (SUMMARY)</div>
        <div style={{ fontSize: 50, lineHeight: 1.35 }}>
          The United States will{" "}
          <span style={{ backgroundImage: "linear-gradient(rgba(255,74,61,0.42), rgba(255,74,61,0.42))", backgroundRepeat: "no-repeat", backgroundSize: `${hl * 100}% 80%`, backgroundPosition: "0 60%" }}>remove the remaining contaminated soil</span>{" "}
          from Palomares.
        </div>
        <div style={{ fontSize: 28, marginTop: 26, color: "#6b5d48" }}>Signed by U.S. Secretary of State John Kerry and Spain's foreign minister José Manuel García-Margallo.</div>
      </div>
    </div>
  );
};
const Signature: React.FC<{ T: number; at: number; title: string; kick: string }> = ({ T, at, title, kick }) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 260, width: 1920, textAlign: "center", opacity: ramp(T, at, 0.4) }}><Star size={64} /></div>
    <Lbl T={T} at={at + 0.05} y={380} color={C.cream2}>{kick}</Lbl>
    <Big T={T} at={at + 0.1} size={120} y={430}>{title}</Big>
    <Lbl T={T} at={at + 0.35} y={640} color={C.red}>Omitted · The official record ends here</Lbl>
  </Navy>
);

// ---------- the scenes (each runs from its line to the next scene) ----------
type Sc = { k: string; r: R };
const SC: Sc[] = [];
const sc = (k: string, r: R) => SC.push({ k, r });
const PAL = { lat: 37.2465, lon: -1.7958 };

// 1 · cold open: four H-bombs on a Spanish village
sc("January seventeenth", (T) => {
  const k = "January seventeenth";
  return (<>
    <Montage T={T} end={SK("Two of them break")} shots={[
      { id: "sp_village", t: SK(k) - 0.3, from: 0.5, z: [1.0, 1.07], tag: SPN },
      { id: "sp_aerial2", t: wk(k, "small") - 0.1, from: 0.5, z: [1.02, 1.1], tag: SPN },
      { id: "kc_b52air", t: wk(k, "Out") - 0.1, from: 0.5, z: [1.0, 1.08], tag: KC },
      { id: "fr_chute1", t: wk(k, "four") - 0.1, from: 0.5, z: [1.0, 1.06], tag: DROP },
    ]} />
    <DateCard T={T} at={SK(k)} until={wk(k, "Out") - 0.1} text="JAN. 17, 1966" sub="Palomares, Spain" x={120} y={720} />
    <Term T={T} at={wk(k, "hydrogen")} until={1e9} kick="Out of a clear sky" text="4 H-BOMBS" y={400} />
  </>);
});
// 2 · two break open, one into the sea
sc("Two of them break", (T) => {
  const k = "Two of them break";
  return (<>
    <Montage T={T} end={SK("Sixty years later")} shots={[
      { id: "fr_impact", t: SK(k) - 0.2, from: 4.0, z: [1.0, 1.08], tag: DROP },
      { id: "fr_field", t: wk(k, "Plutonium") - 0.1, from: 0.5, tag: FR },
      { id: "al_under2", t: wk(k, "One") - 0.1, from: 0.5, dim: 0.2, tag: ALV },
    ]} />
    <Term T={T} at={wk(k, "Plutonium")} until={wk(k, "One") - 0.1} text="PLUTONIUM" sub="across the fields" y={420} color="#FF4A3D" />
  </>);
});
// 3 · still fenced off today (the "still out there" promise)
sc("Sixty years later", (T) => {
  const k = "Sixty years later";
  return (<>
    {T < wk(k, "And") - 0.1
      ? <MapPan T={T} m="village" a={SK(k) - 0.2} b={wk(k, "And")} from={[0.5, 0.5, 1.0]} to={[0.48, 0.62, 1.35]} pins={[{ ...PAL, at: SK(k) + 0.4, label: "PALOMARES" }]} note="Still fenced off · 60 years later" />
      : <Montage T={T} end={SK("How do you lose")} shots={[{ id: "fr_barrels", t: wk(k, "And") - 0.1, from: 0.5, tag: FR }]} />}
    <Term T={T} at={wk(k, "still", 1)} until={1e9} text="STILL OUT THERE" y={420} color="#FF4A3D" />
  </>);
});
// 4 · three questions (payoff promise by 0:20)
sc("How do you lose", (T) => {
  const k = "How do you lose";
  return (<>
    <Montage T={T} end={SK("Today, we read the file")} shots={[
      { id: "fr_wreck1", t: SK(k) - 0.2, from: 0.5, tag: FR },
      { id: "al_cat", t: wk(k, "eighty") - 0.1, from: 1.5, tag: ALV },
      { id: "fr_dig", t: wk(k, "cleanup") - 0.1, from: 0.5, tag: FR },
    ]} />
    <Big T={T} at={SK(k)} until={wk(k, "Why") - 0.1} size={76} y={440}>How do you lose four H-bombs?</Big>
    <Big T={T} at={wk(k, "Why")} until={wk(k, "And") - 0.1} size={76} y={440}>Why 80 days to find the last one?</Big>
    <Big T={T} at={wk(k, "And")} until={1e9} size={76} y={440}>Why is it still not clean?</Big>
  </>);
});
// 5 · signature (≤ 2.5 s)
sc("Today, we read the file", (T) => {
  const a = SK("Today, we read the file");
  return T < a + 2.4 ? <Signature T={T} at={a} kick="Still Out There · Episode 5" title="Palomares, 1966" /> : <Montage T={T} end={SK("To understand Palomares")} shots={[{ id: "f6_secret", t: a + 2.4, from: 2.2, z: [1.14, 1.18], tag: FR2 }]} />;
});
// 6 · Chrome Dome
sc("To understand Palomares", (T) => {
  const k = "To understand Palomares";
  return (<>
    <Montage T={T} end={SK("Why keep bombs")} shots={[
      { id: "f6_takeoff", t: SK(k) - 0.2, from: 0.5, tag: FR2 },
      { id: "f6_b52", t: wk(k, "Strategic") - 0.1, from: 0.5, tag: FR2 },
      { id: "f6_crew", t: wk(k, "clock,") - 0.1, from: 0.5, tag: FR2 },
      { id: "f6_b52b", t: wk(k, "code") - 0.1, from: 0.5, tag: FR2 },
    ]} />
    <Chapter T={T} at={SK(k)} n="I" title="Chrome Dome" />
    <Term T={T} at={wk(k, "Chrome")} until={1e9} kick="Airborne alert · code name" text="CHROME DOME" y={400} />
  </>);
});
// 7 · why bombs in the sky
sc("Why keep bombs", (T) => {
  const k = "Why keep bombs";
  return (<>
    <Montage T={T} end={SK("Why over Spain")} shots={[
      { id: "kc_cells", t: SK(k) - 0.2, from: 0.5, tag: KC },
      { id: "kc_b52gear", t: wk(k, "destroyed") - 0.1, from: 0.5, tag: KC },
      { id: "fr_b52take", t: wk(k, "Cold") - 0.1, from: 0.5, tag: FRB },
      { id: "fr_b52fly", t: wk(k, "strike") - 0.1, from: 0.5, tag: FRB },
    ]} />
    <Big T={T} at={SK(k)} until={wk(k, "Because") - 0.1} size={80} y={440}>Why keep bombs in the sky?</Big>
  </>);
});
// 8 · why over Spain: the 1953 bases deal
sc("Why over Spain", (T) => {
  const k = "Why over Spain";
  return (<>
    {T < wk(k, "In") - 0.1
      ? <MapPan T={T} m="spain" a={SK(k) - 0.2} b={wk(k, "In")} from={[0.5, 0.5, 1.0]} to={[0.55, 0.62, 1.18]} pins={[
          { lat: 40.497, lon: -3.446, at: wk(k, "Since") + 0.0, label: "TORREJÓN" },
          { lat: 41.666, lon: -1.042, at: wk(k, "Since") + 0.1, label: "ZARAGOZA", left: true },
          { lat: 37.175, lon: -5.616, at: wk(k, "Since") + 0.4, label: "MORÓN" },
          { lat: 37.247, lon: -1.796, at: wk(k, "Since") + 0.9, label: "PALOMARES", red: true },
        ]} note="U.S. air bases in Spain, 1960s" />
      : <Montage T={T} end={SK("But a B-52")} shots={[{ id: "sp_town", t: wk(k, "In") - 0.1, from: 1.0, tag: SPN }]} />}
    <Term T={T} at={wk(k, "nineteen")} until={wk(k, "In") - 0.1} kick="Pact of Madrid" text="1953" y={540} x={1560} />
  </>);
});
// 9 · the tanker
sc("But a B-52", (T) => {
  const k = "But a B-52";
  return (<>
    <Montage T={T} end={SK("That morning, at")} shots={[
      { id: "kc_b52run", t: SK(k) - 0.2, from: 0.5, tag: KC },
      { id: "kc_kctake", t: wk(k, "flying") - 0.1, from: 0.5, tag: KC },
      { id: "kc_kcair", t: wk(k, "KC-135") - 0.1, from: 0.5, tag: KC },
      { id: "f6_tanker", t: wk(k, "Morón") - 0.1, from: 0.5, tag: FR2 },
    ]} />
    <Term T={T} at={wk(k, "KC-135")} until={1e9} kick="A flying gas station" text="KC-135" y={400} />
  </>);
});
// 10 · the collision
sc("That morning, at", (T) => {
  const k = "That morning, at";
  const flash = wk(k, "exploded.");
  const fl = clamp01(1 - Math.abs(T - flash - 0.15) / 0.35);
  return (<>
    <Montage T={T} end={SK("All four men")} shots={[
      { id: "kc_boomop", t: SK(k) - 0.2, from: 3.2, tag: KC },
      { id: "kc_boom", t: wk(k, "bomber") - 0.1, from: 0.5, tag: KC },
      { id: "f6_boom", t: wk(k, "hit") - 0.1, from: 0.5, tag: FR2 },
      { id: "fr_wreck2", t: wk(k, "Both") - 0.1, from: 0.5, tag: FR },
    ]} />
    <AbsoluteFill style={{ background: `rgba(255,190,120,${0.75 * fl})` }} />
    <Term T={T} at={SK(k) + 0.6} until={wk(k, "bomber") + 1.2} kick="Over Palomares" text="31,000 FT" y={400} />
  </>);
});
// 11 · the crews (quiet)
sc("All four men", (T) => {
  const k = "All four men";
  return (<>
    <Montage T={T} end={SK("And out of the wreckage")} shots={[
      { id: "fr_wreck3", t: SK(k) - 0.2, from: 0.5, dim: 0.25, tag: FR },
      { id: "fr_crowd", t: wk(k, "Three") - 0.1, from: 0.5, dim: 0.2, tag: FR },
      { id: "fr_coast", t: wk(k, "Four") - 0.1, from: 0.5, tag: FR },
    ]} />
    <Term T={T} at={wk(k, "Three")} until={wk(k, "Four") - 0.1} text="7 KILLED" sub="4 on the tanker · 3 on the bomber" y={420} />
    <Cap T={T} at={wk(k, "Four")} until={1e9}>4 survived</Cap>
  </>);
});
// 12 · where the four bombs came down (map)
sc("And out of the wreckage", (T) => {
  const k = "And out of the wreckage";
  const a = SK(k) - 0.2;
  return (<>
    <MapPan T={T} m="coast" a={a} b={SK("Each one was a B28")} from={[0.5, 0.5, 1.0]} to={[0.54, 0.5, 1.35]} pins={[
      { lat: 37.2385, lon: -1.7782, at: a + 0.8, label: "BOMB 1 · RIVERBED", dy: 34 },
      { ...PAL, at: a + 1.4, label: "BOMBS 2 & 3 · FIELDS", red: true, left: true, dy: -26 },
      { lat: 37.19, lon: -1.70, at: a + 2.0, label: "BOMB 4 · THE SEA", ring: 60, red: true },
    ]} note="Positions approximate" />
  </>);
});
// 13 · B28
sc("Each one was a B28", (T) => {
  const k = "Each one was a B28";
  return (<>
    <Montage T={T} end={SK("The first one floated")} shots={[
      { id: "kc_b52take", t: SK(k) - 0.2, from: 0.5, tag: KC },
      { id: "x41_im_fire", t: wk(k, "weapon") - 0.1, from: 0.5, z: [1.12, 1.16], tag: IVY },
      { id: "x41_ca_cloud2", t: wk(k, "Hiroshima.") - 0.4, from: 0.5, tag: CAST },
    ]} />
    <Chapter T={T} at={SK(k)} n="II" title="The plutonium" />
    <Term T={T} at={wk(k, "B28.")} until={wk(k, "weapon") - 0.1} kick="Thermonuclear bomb" text="B28" y={400} />
    <Term T={T} at={wk(k, "dozens")} until={1e9} text="DOZENS × HIROSHIMA" sub="what the design could release" y={760} />
  </>);
});
// 14 · bomb 1
sc("The first one floated", (T) => {
  const k = "The first one floated";
  return (<>
    <Montage T={T} end={SK("The second and the third")} shots={[
      { id: "fr_chute2", t: SK(k) - 0.2, from: 3.3, tag: DROP },
      { id: "fr_land", t: wk(k, "near") - 0.1, from: 0.5, tag: FR },
      { id: "fr_meter", t: wk(k, "almost") - 0.1, from: 0.5, tag: FR },
    ]} />
    <Cap T={T} at={wk(k, "dry")} until={1e9}>Bomb 1 · near the Almanzora riverbed · almost intact</Cap>
  </>);
});
// 15 · bombs 2 and 3
sc("The second and the third", (T) => {
  const k = "The second and the third";
  return (<>
    <Montage T={T} end={SK("So why is Palomares")} shots={[
      { id: "fr_sheep", t: SK(k) - 0.2, from: 0.5, tag: FR },
      { id: "fr_search", t: wk(k, "parachutes") - 0.1, from: 0.5, tag: FR },
      { id: "f6_drop", t: wk(k, "conventional") - 0.1, from: 3.5, tag: FR2 },
    ]} />
    <Term T={T} at={wk(k, "conventional")} until={1e9} kick="Bombs 2 & 3" text="EXPLOSIVES WENT OFF" y={420} />
  </>);
});
// 16 · why no nuclear blast (explainer)
sc("So why is Palomares", (T) => {
  const k = "So why is Palomares";
  return (<>
    {T < wk(k, "Its") - 0.1 ? <Montage T={T} end={wk(k, "Its")} shots={[{ id: "sp_village2", t: SK(k) - 0.2, from: 0.5, tag: SPN }]} /> : <Implosion T={T} at={wk(k, "Its") - 0.1} uneven={wk(k, "These")} />}
    <Big T={T} at={SK(k)} until={wk(k, "Its") - 0.1} size={76} y={440}>Why is Palomares still on the map?</Big>
  </>);
});
// 17 · the dust
sc("But there was still a problem", (T) => {
  const k = "But there was still a problem";
  return (<>
    <Montage T={T} end={SK("Plutonium. Breathe")} shots={[
      { id: "fr_wall", t: SK(k) - 0.2, from: 0.5, tag: FR },
      { id: "fr_dig2", t: wk(k, "fine") - 0.1, from: 0.5, tag: FR },
      { id: "sp_street", t: wk(k, "village,") - 0.1, from: 3.0, tag: SPN },
      { id: "sp_street2", t: wk(k, "houses.") - 0.3, from: 0.5, tag: SPN },
    ]} />
  </>);
});
// 18 · plutonium card
sc("Plutonium. Breathe", (T) => {
  const k = "Plutonium. Breathe";
  return (<>
    <Montage T={T} end={SK("Palomares grew tomatoes")} shots={[
      { id: "fr_team", t: SK(k) - 0.2, from: 0.5, dim: 0.35, tag: FR },
      { id: "fr_suits2", t: wk(k, "stays") - 0.1, from: 0.5, dim: 0.3, tag: FR },
    ]} />
    <Term T={T} at={SK(k)} until={1e9} kick="Pu-239 · half-life ≈ 24,000 years" text="PLUTONIUM" sub="inhaled, it can lodge in the lungs" y={360} color="#FF4A3D" />
  </>);
});
// 19 · tomatoes
sc("Palomares grew tomatoes", (T) => {
  const k = "Palomares grew tomatoes";
  return (<>
    <Montage T={T} end={SK("Then hundreds of American")} shots={[
      { id: "sp_farmer", t: SK(k) - 0.2, from: 0.5, tag: SPN },
      { id: "sp_aerial", t: wk(k, "crop") - 0.1, from: 4.0, tag: SPN },
    ]} />
    <Cap T={T} at={wk(k, "crop")} until={1e9}>The crop in the contaminated fields was destroyed</Cap>
  </>);
});
// 20 · the airmen
sc("Then hundreds of American", (T) => {
  const k = "Then hundreds of American";
  return (<>
    <Montage T={T} end={SK("Decades later, some")} shots={[
      { id: "fr_walk", t: SK(k) - 0.2, from: 0.5, tag: FR },
      { id: "fr_line", t: wk(k, "ordinary") - 0.1, from: 0.5, tag: FR },
      { id: "fr_dig3", t: wk(k, "masks.") - 0.3, from: 1.0, tag: FR },
      { id: "fr_suits", t: wk(k, "shovels") - 0.1, from: 2.5, tag: FR },
    ]} />
    <Term T={T} at={wk(k, "without")} until={wk(k, "They") - 0.1} text="NO MASKS" y={420} />
  </>);
});
// 21 · later illness (nuance, attributed)
sc("Decades later, some", (T) => {
  const k = "Decades later, some";
  return (<>
    <Montage T={T} end={SK("Three bombs were found")} shots={[
      { id: "f6_crew2", t: SK(k) - 0.2, from: 0.5, dim: 0.3, tag: FR2 },
      { id: "fr_tent", t: wk(k, "Air") - 0.1, from: 0.5, tag: FR },
    ]} />
    <Term T={T} at={wk(k, "New")} until={wk(k, "Air") - 0.1} kick="The New York Times · 2016" text="CANCERS" sub="among the cleanup crews, its investigation found" y={380} />
    <Cap T={T} at={wk(k, "Air")} until={1e9}>U.S. Air Force: tests showed exposure was safe</Cap>
  </>);
});
// 22 · the fourth bomb is gone
sc("Three bombs were found", (T) => {
  const k = "Three bombs were found";
  return (<>
    <Montage T={T} end={SK("But someone had seen it")} shots={[
      { id: "fr_heli", t: SK(k) - 0.2, from: 0.5, tag: FR },
      { id: "fr_coast2", t: wk(k, "fourth") - 0.1, from: 1.5, tag: FR },
      { id: "cu_news", t: wk(k, "weeks,") - 0.1, from: 1, tag: CURV },
    ]} />
    <Chapter T={T} at={SK(k)} n="III" title="The fourth bomb" />
    <Term T={T} at={wk(k, "fourth")} until={wk(k, "weeks,") - 0.1} text="BOMB 4: GONE" y={420} color="#FF4A3D" />
  </>);
});
// 23 · the fisherman
sc("But someone had seen it", (T) => {
  const k = "But someone had seen it";
  return (<>
    <Montage T={T} end={SK("In the village, they")} shots={[
      { id: "sp_sunset", t: SK(k) - 0.2, from: 0.5, tag: SPN },
      { id: "sp_watch", t: wk(k, "Francisco") - 0.1, from: 0.95, tag: SPN },
      { id: "cu_ship", t: wk(k, "He") - 0.3, from: 1.0, tag: CURV },
    ]} />
    <Cap T={T} at={wk(k, "Francisco")} until={wk(k, "parachute") - 0.1} y={880}>Francisco Simó Orts · fisherman</Cap>
  </>);
});
// 24 · Paco de la Bomba
sc("In the village, they", (T) => {
  const k = "In the village, they";
  return (<>
    <Montage T={T} end={SK("The Navy sent dozens")} shots={[{ id: "sp_crowd2", t: SK(k) - 0.2, from: 0.5, tag: SPN }]} />
    <Term T={T} at={wk(k, "Paco")} until={1e9} text="PACO DE LA BOMBA" sub="“Paco of the bomb”" y={400} />
  </>);
});
// 25 · the search fleet
sc("The Navy sent dozens", (T) => {
  const k = "The Navy sent dozens";
  return (<>
    <Montage T={T} end={SK("Why was it so hard")} shots={[
      { id: "cu_fleet", t: SK(k) - 0.2, from: 0.5, tag: CURV },
      { id: "fr_divers", t: wk(k, "Divers.") - 0.1, from: 3.2, tag: FR },
      { id: "cu_sonar", t: wk(k, "Sonar.") - 0.1, from: 0.5, tag: CURV },
      { id: "al_launch", t: wk(k, "two") - 0.1, from: 0.5, tag: ALV },
    ]} />
  </>);
});
// 26 · the slope (explainer)
sc("Why was it so hard", (T) => {
  const k = "Why was it so hard";
  return (<>
    {T < wk(k, "Because") - 0.1 ? <Montage T={T} end={wk(k, "Because")} shots={[{ id: "cu_fleet2", t: SK(k) - 0.2, from: 0.5, tag: CURV }]} /> : <Slope T={T} at={wk(k, "Because") - 0.1} slide={wk(k, "slide")} />}
    <Big T={T} at={SK(k)} until={wk(k, "Because") - 0.1} size={80} y={440}>Why was it so hard?</Big>
  </>);
});
// 27 · why not leave it, like Tybee (callback)
sc("And why not just leave it", (T) => {
  const k = "And why not just leave it";
  return (<>
    <Montage T={T} end={SK("In March, one of those")} shots={[
      { id: "x41_ty_sea", t: SK(k) - 0.2, from: 0.5, tag: TYB },
      { id: "fr_divers2", t: wk(k, "Because") - 0.1, from: 0.5, tag: FR },
      { id: "sp_mass", t: wk(k, "whole") - 0.1, from: 0.3, tag: SPN },
    ]} />
    <Cap T={T} at={wk(k, "Tybee")} until={wk(k, "Because") - 0.1}>Tybee Island, 1958 · still lost · Episode 4</Cap>
  </>);
});
// 28 · Alvin finds it
sc("In March, one of those", (T) => {
  const k = "In March, one of those";
  return (<>
    <Montage T={T} end={SK("They tried to lift it")} shots={[
      { id: "al_dive", t: SK(k) - 0.2, from: 0.5, tag: ALV },
      { id: "al_pilot", t: wk(k, "Alvin,") - 0.1, from: 0.5, tag: ALV },
      { id: "cu_chute", t: wk(k, "parachute") - 0.1, from: 0.5, tag: CURV },
      { id: "cu_chute2", t: wk(k, "Wrapped") - 0.1, from: 0.5, tag: CURV },
    ]} />
    <Term T={T} at={wk(k, "half")} until={wk(k, "Wrapped") - 0.1} text="½ MILE DOWN" y={420} />
  </>);
});
// 29 · lost again
sc("They tried to lift it", (T) => {
  const k = "They tried to lift it";
  return (<>
    <Montage T={T} end={SK("On April seventh")} shots={[
      { id: "cu_crane", t: SK(k) - 0.2, from: 0.5, tag: CURV },
      { id: "cu_under", t: wk(k, "line") - 0.1, from: 0.5, tag: CURV },
      { id: "cu_dark", t: wk(k, "slid") - 0.1, from: 0.5, tag: CURV },
      { id: "al_arm", t: wk(k, "Alvin") - 0.1, from: 0.5, tag: ALV },
    ]} />
  </>);
});
// 30 · April 7: up from the sea
sc("On April seventh", (T) => {
  const k = "On April seventh";
  return (<>
    <Montage T={T} end={SK("The next day, the Navy")} shots={[
      { id: "cu_curv", t: SK(k) - 0.2, from: 0.5, tag: CURV },
      { id: "cu_bomb", t: wk(k, "last") - 0.1, from: 0.5, tag: CURV },
      { id: "cu_ops", t: wk(k, "Near") - 0.1, from: 0.5, tag: CURV },
    ]} />
    <DateCard T={T} at={SK(k)} until={wk(k, "last") - 0.1} text="APRIL 7, 1966" sub="80 days after the crash" x={120} y={720} />
  </>);
});
// 31 · comment prompt
// 31b · the next day: the first H-bomb ever shown to the press
sc("The next day, the Navy", (T) => {
  const k = "The next day, the Navy";
  return (<>
    <Montage T={T} end={SK("If you had been in charge")} shots={[
      { id: "cu_heaqui", t: SK(k) - 0.2, from: 1.0, tag: CURV },
      { id: "cu_deck", t: wk(k, "had") - 0.1, from: 0.0, tag: CURV },
      { id: "fr_petrel", t: wk(k, "Proof,") - 0.1, from: 0.05, tag: FR },
      { id: "al_surface", t: wk(k, "out") - 0.1, from: 3.0, tag: ALV },
    ]} />
    <Term T={T} at={wk(k, "never")} until={wk(k, "It") - 0.1} kick="April 8, 1966" text="NEVER DONE BEFORE" y={400} />
    <Cap T={T} at={wk(k, "reporters")} until={wk(k, "Proof,") - 0.1}>Reporters photograph the recovered bomb · USS Petrel</Cap>
  </>);
});
sc("If you had been in charge", (T) => {
  const k = "If you had been in charge";
  return (<>
    <Montage T={T} end={SK("Now the United States had")} shots={[
      { id: "al_sonar", t: SK(k) - 0.2, from: 0.5, tag: ALV },
      { id: "al_port", t: wk(k, "Tell") - 0.1, from: 0.5, tag: ALV },
    ]} />
    <Big T={T} at={wk(k, "fisherman,")} until={1e9} size={80} y={420}>The fisherman, or the sonar?</Big>
  </>);
});
// 32 · the beach problem
sc("Now the United States had", (T) => {
  const k = "Now the United States had";
  return (<>
    <Montage T={T} end={SK("So in March, while")} shots={[
      { id: "sp_dusk", t: SK(k) - 0.2, from: 1.1, tag: SPN },
      { id: "fr_beach", t: wk(k, "problem.") - 0.1, from: 0.0, tag: FR },
      { id: "al_swim", t: wk(k, "asking") + 0.45, from: 2.4, tag: ALV },
    ]} />
    <Chapter T={T} at={SK(k)} n="IV" title="Still there" />
    <Big T={T} at={wk(k, "is")} until={1e9} size={84} y={440}>Is the sea safe?</Big>
  </>);
});
// 33 · the ambassador's swim
sc("So in March, while", (T) => {
  const k = "So in March, while";
  return (<>
    <Montage T={T} end={SK("It was a performance")} shots={[
      { id: "fr_divers3", t: SK(k) - 0.2, from: 0.5, tag: FR },
      { id: "fr_shore", t: wk(k, "the", 1) - 0.6, from: 1.5, tag: FR },
      { id: "fr_swim", t: wk(k, "Duke,") - 0.1, from: 0.0, z: [1.0, 1.12], tag: FR },
    ]} />
    <DateCard T={T} at={SK(k)} until={wk(k, "went") - 0.1} text="MARCH 8, 1966" sub="Palomares beach" x={120} y={720} />
    <Cap T={T} at={wk(k, "Angier")} until={1e9} y={880}>Ambassador Angier Biddle Duke · Minister Manuel Fraga</Cap>
  </>);
});
// 34 · the photos
sc("It was a performance", (T) => {
  const k = "It was a performance";
  return (<>
    <Montage T={T} end={SK("Spain had its own answer")} shots={[{ id: "cu_foto", t: SK(k) - 0.2, from: 0.6, tag: CURV }]} />
  </>);
});
// 35 · Spain's answer
sc("Spain had its own answer", (T) => {
  const k = "Spain had its own answer";
  return (<>
    <Montage T={T} end={SK("The soil was a different")} shots={[
      { id: "fr_b52land", t: SK(k) - 0.2, from: 0.5, tag: FRB },
      { id: "fr_b52taxi", t: wk(k, "no") - 0.1, from: 0.5, dim: 0.3, tag: FRB },
    ]} />
    <Term T={T} at={wk(k, "no")} until={1e9} kick="Spain to the U.S., 1966" text="NO NUCLEAR FLIGHTS" sub="over Spanish soil" y={400} />
  </>);
});
// 36 · the barrels and the Atlantic route
sc("The soil was a different", (T) => {
  const k = "The soil was a different";
  const mapAt = wk(k, "shipped");
  return (<>
    {T < mapAt - 0.1
      ? <Montage T={T} end={mapAt} shots={[
          { id: "fr_bin", t: SK(k) - 0.2, from: 0.5, tag: FR },
          { id: "fr_barrel", t: wk(k, "scraped") - 0.1, from: 0.5, tag: FR },
          { id: "fr_load", t: wk(k, "sealed") - 0.1, from: 0.5, tag: FR },
          { id: "fr_ship", t: wk(k, "barrels,") - 0.1, from: 0.2, tag: FR },
        ]} />
      : <MapPan T={T} m="atlantic" a={mapAt - 0.2} b={SK("Savannah. If you")} from={[0.5, 0.5, 1.0]} to={[0.5, 0.5, 1.05]} pins={[
          { lat: 37.247, lon: -1.796, at: mapAt, label: "PALOMARES" },
          { lat: 33.25, lon: -81.65, at: mapAt + 2.0, label: "SAVANNAH RIVER PLANT", red: true },
        ]} routes={[{ pts: [[37.2, -1.9], [36.0, -6.0], [36.2, -20], [35.5, -45], [33.5, -70], [32.1, -80.8], [33.25, -81.65]], at: mapAt + 0.2, dur: 2.0, red: true }]} />}
    <Term T={T} at={wk(k, "thousands")} until={mapAt - 0.1} text="THOUSANDS OF BARRELS" y={380} />
  </>);
});
// 37 · Savannah callback
sc("Savannah. If you", (T) => {
  const k = "Savannah. If you";
  return (<>
    <Montage T={T} end={SK("But the cleanup had a limit")} shots={[{ id: "x41_ty_ship", t: SK(k) - 0.2, from: 0.5, tag: "Savannah District, 2014 · U.S. Army Corps of Engineers · CC BY 2.0" }]} />
    <Term T={T} at={SK(k)} until={1e9} kick="Episode 4 · The Tybee Bomb" text="SAVANNAH" y={420} />
  </>);
});
// 38 · the limit of the cleanup
sc("But the cleanup had a limit", (T) => {
  const k = "But the cleanup had a limit";
  return (<>
    <Montage T={T} end={SK("Spain kept measuring")} shots={[
      { id: "sp_field", t: SK(k) - 0.2, from: 0.5, tag: SPN },
      { id: "sp_farmer2", t: wk(k, "plowed") - 0.1, from: 0.5, tag: SPN },
      { id: "sp_farmer3", t: wk(k, "Some") - 0.1, from: 0.5, tag: SPN },
    ]} />
    <Term T={T} at={wk(k, "Some")} until={1e9} text="PLUTONIUM STAYED" y={420} />
  </>);
});
// 39 · fenced off (real aerial)
sc("Spain kept measuring", (T) => {
  const k = "Spain kept measuring";
  return (<>
    <MapPan T={T} m="village" a={SK(k) - 0.2} b={SK("And the people of Palomares")} from={[0.52, 0.6, 1.25]} to={[0.45, 0.45, 1.6]} pins={[{ ...PAL, at: SK(k) + 0.3, label: "PALOMARES" }]} note="Contaminated plots fenced off · CIEMAT" />
    <Term T={T} at={wk(k, "more")} until={wk(k, "Part") - 0.1} kick="Spanish surveys · 2000s" text="MORE THAN EXPECTED" y={130} />
  </>);
});
// 40 · the 2015 promise (document card over film)
// 41b · Project Indalo: the people became part of the file
/** explainer 3 · who paid for the checks: a two-colour timeline, U.S. 1966–2009, Spain alone since */
const Indalo: React.FC<{ T: number; at: number; checks: number; us: number; spain: number }> = ({ T, at, checks, us, spain }) => {
  const k = ramp(T, at, 0.5), kc = ramp(T, checks, 0.5), ku = ramp(T, us, 1.6, easeIO), ks = ramp(T, spain, 1.2, easeIO);
  const x0 = 260, x1 = 1660, yr = (y: number) => x0 + ((y - 1966) / (2026 - 1966)) * (x1 - x0);
  const push = lerp(1.0, 1.05, clamp01((T - at) / 14));
  return (
    <Navy T={T}>
      <div style={{ position: "absolute", inset: 0, opacity: k, transform: `scale(${push})` }}>
        <Lbl T={T} at={at} y={250} color={C.red} size={26}>Palomares residents · 1966 – today</Lbl>
        <Big T={T} at={at + 0.1} size={104} y={300}>Project Indalo</Big>
        <div style={{ position: "absolute", left: 0, width: 1920, top: 470, textAlign: "center", opacity: kc, fontFamily: SANS, fontSize: 40, color: C.cream, textShadow: "0 2px 12px #000" }}>Regular medical checks for plutonium in their bodies</div>
        <div style={{ position: "absolute", left: x0, top: 640, width: x1 - x0, height: 26, background: "rgba(242,236,224,0.12)", borderRadius: 13 }} />
        <div style={{ position: "absolute", left: x0, top: 640, width: (yr(2009) - x0) * ku, height: 26, background: C.cream, borderRadius: "13px 0 0 13px" }} />
        <div style={{ position: "absolute", left: yr(2009), top: 640, width: (x1 - yr(2009)) * ks, height: 26, background: C.red, borderRadius: "0 13px 13px 0" }} />
        <div style={{ position: "absolute", left: x0, top: 690, opacity: ku > 0 ? 1 : 0, fontFamily: COND, fontWeight: 700, fontSize: 46, letterSpacing: "0.06em", color: C.cream }}>U.S. PAID · 1966–2009</div>
        <div style={{ position: "absolute", left: yr(2009) - 300, width: x1 - yr(2009) + 300, textAlign: "right", top: 690, opacity: ks, fontFamily: COND, fontWeight: 700, fontSize: 46, letterSpacing: "0.06em", color: C.red }}>SPAIN, ALONE · SINCE 2009</div>
        <div style={{ position: "absolute", left: x0 - 40, top: 580, fontFamily: SANS, fontSize: 28, color: C.cream2, opacity: kc }}>1966</div>
        <div style={{ position: "absolute", left: x1 - 30, top: 580, fontFamily: SANS, fontSize: 28, color: C.cream2, opacity: kc }}>today</div>
      </div>
    </Navy>
  );
};
sc("And the people of Palomares", (T) => {
  const k = "And the people of Palomares";
  const g = wk(k, "Project") - 0.1;
  return T >= g ? <Indalo T={T} at={g} checks={wk(k, "residents")} us={wk(k, "America")} spain={wk(k, "Since")} /> : (<>
    <Montage T={T} end={g} shots={[
      { id: "sp_man", t: SK(k) - 0.2, from: 0.2, tag: SPN },
      { id: "sp_mother", t: wk(k, "file.") + 0.35, from: 2.0, tag: SPN },
    ]} />
  </>);
});
sc("In twenty fifteen", (T) => {
  const k = "In twenty fifteen";
  return (<>
    <Montage T={T} end={SK("Here's the uncomfortable part")} shots={[
      { id: "fr_load2", t: SK(k) - 0.2, from: 0.5, dim: 0.45, tag: FR },
      { id: "sp_palm", t: wk(k, "It") - 0.1, from: 0.5, tag: SPN },
    ]} />
    <DocCard T={T} at={wk(k, "signed") - 0.2} until={wk(k, "It") - 0.1} />
    <Term T={T} at={wk(k, "still", 1)} until={1e9} text="STILL THERE" y={420} color="#FF4A3D" />
  </>);
});
// 41 · the uncomfortable part
sc("Here's the uncomfortable part", (T) => {
  const k = "Here's the uncomfortable part";
  return (<>
    <Montage T={T} end={SK("Why does it matter today")} shots={[
      { id: "fr_title", t: SK(k) - 0.2, from: 0.8, tag: FR },
      { id: "fr_load3", t: wk(k, "weapons") - 0.1, from: 0.5, tag: FR },
      { id: "fr_secret", t: wk(k, "secrecy.") - 0.3, from: 1.3, tag: FR },
      { id: "fr_load4", t: wk(k, "cleanup.") - 0.3, from: 0.5, tag: FR },
    ]} />
    <Cap T={T} at={wk(k, "parachutes.")} until={wk(k, "secrecy.") - 0.1}>The parachutes</Cap>
    <Cap T={T} at={wk(k, "secrecy.")} until={wk(k, "cleanup.") - 0.1}>The secrecy</Cap>
    <Cap T={T} at={wk(k, "cleanup.")} until={1e9}>The cleanup</Cap>
  </>);
});
// 42 · why it matters today (Europe)
sc("Why does it matter today", (T) => {
  const k = "Why does it matter today";
  const mapEnd = wk(k, "And");
  return (<>
    {T < mapEnd - 0.1
      ? <MapPan T={T} m="europe" a={SK(k) - 0.2} b={mapEnd} from={[0.5, 0.55, 1.0]} to={[0.45, 0.6, 1.15]} pins={[
          { lat: 51.168, lon: 5.47, at: wk(k, "reports"), label: "BELGIUM", left: true, dy: 26 },
          { lat: 51.656, lon: 5.708, at: wk(k, "reports") + 0.3, label: "NETHERLANDS", dy: -26 },
          { lat: 50.174, lon: 7.063, at: wk(k, "reports") + 0.6, label: "GERMANY" },
          { lat: 46.03, lon: 12.596, at: wk(k, "reports") + 0.9, label: "ITALY" },
          { lat: 37.0, lon: 35.425, at: wk(k, "reports") + 1.2, label: "TÜRKIYE" },
        ]} note="Reported U.S. nuclear bomb sites (FAS)" />
      : <Montage T={T} end={SK("So, one question")} shots={[
          { id: "kc_boom3", t: mapEnd - 0.1, from: 0.5, dim: 0.2, tag: KC },
          { id: "cu_splash", t: wk(k, "fence,") - 0.1, from: 0.5, tag: CURV },
        ]} />}
    <Big T={T} at={SK(k)} until={wk(k, "Because") - 0.1} size={80} y={440}>Why does it matter today?</Big>
  </>);
});
// 43 · the question
sc("So, one question", (T) => {
  const k = "So, one question";
  return (<>
    {T < wk(k, "Or") - 0.1
      ? <Montage T={T} end={wk(k, "Or")} shots={[{ id: "sp_crowd", t: SK(k) - 0.2, from: 0.0, tag: SPN }]} />
      : <MapPan T={T} m="coast" a={wk(k, "Or") - 0.2} b={SK("The Cold War ended")} from={[0.55, 0.5, 1.0]} to={[0.54, 0.45, 1.3]} pins={[{ ...PAL, at: wk(k, "Or") + 0.3, label: "PALOMARES" }]} />}
    <Big T={T} at={wk(k, "should")} until={wk(k, "Or") - 0.1} size={76} y={420}>Take the soil home?</Big>
    <Big T={T} at={wk(k, "Or")} until={1e9} size={76} y={780}>Or call it safe?</Big>
  </>);
});
// 44 · hard ending
sc("The Cold War ended", (T) => {
  const k = "The Cold War ended";
  return (<>
    <MapPan T={T} m="village" a={SK(k) - 0.2} b={SK("Two years later")} from={[0.45, 0.42, 1.6]} to={[0.5, 0.5, 1.0]} pins={[]} />
    <Big T={T} at={wk(k, "In")} until={1e9} size={92} y={440}>The fence is still up.</Big>
  </>);
});
// 45 · next file: Thule, Greenland (1968)
/** the "next file" card: a moving folder-stamp beat between the tease and the signature (≤ 4 s) */
const NextCard: React.FC<{ T: number; at: number }> = ({ T, at }) => (
  <Navy T={T}>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${lerp(1.0, 1.06, clamp01((T - at) / 4))})` }}>
      <Lbl T={T} at={at} y={330} color={C.red} size={26}>Next file · Still Out There, Episode 6</Lbl>
      <Big T={T} at={at + 0.1} size={110} y={400}>Thule, Greenland · 1968</Big>
      <Stamp T={T} at={at + 0.7} text="BROKEN ARROW" x={960} y={700} size={64} />
    </div>
  </Navy>
);
sc("Two years later", (T) => {
  const k = "Two years later";
  const card = wk(k, "That") - 0.1;
  return T >= card ? <NextCard T={T} at={card} /> : (<>
    <Montage T={T} end={card} shots={[
      { id: "x20_b52_overhead", t: SK(k) - 0.2, from: 0.5, tag: "USAF film, B-52 · NARA" },
      { id: "x20_cu_aerial", t: wk(k, "Greenland,") - 0.1, from: 0.5, tag: ICE },
    ]} />
    <Term T={T} at={wk(k, "Greenland,")} until={1e9} kick="Next file" text="THULE, GREENLAND · 1968" y={420} />
  </>);
});
// 46 · signature: lock ≤ 2.5 s, ≤ 3 s after the last word
const SIG_AT = wk("We read the file.", "This") - 0.1;
sc("We read the file.", (T) => T < SIG_AT
  ? <NextCard T={T} at={wk("Two years later", "That") - 0.1} />
  : <Signature T={T} at={SIG_AT} kick="Still Out There · Next: Thule" title="Palomares, 1966" />);

// order by start time; each scene lasts until the next one starts
const LIVE = SC.filter((s) => has(s.k)).sort((a, b) => SK(a.k) - SK(b.k));
const LAST_END = EK("We read the file.");
export const V42_TOTAL_SEC = Math.max(LAST_END + 1.0, SIG_AT + 2.5); // lock: signature ≤ 2.5 s, ≤ 3 s after the last word
export const V42_FRAMES = Math.ceil(V42_TOTAL_SEC * FPS);
LIVE.forEach((s, i) => {
  const a = Math.max(0, SK(s.k) - 0.2);
  const b = i + 1 < LIVE.length ? SK(LIVE[i + 1].k) - 0.2 : V42_TOTAL_SEC;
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
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999, background: "radial-gradient(ellipse 78% 72% at 50% 48%, rgba(5,8,15,0) 60%, rgba(5,8,15,0.25) 88%, rgba(5,8,15,0.4) 100%)" }} />
  </AbsoluteFill>
);
export const V42Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V42 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stack T={T} />
      {silent ? null : <Audio src={staticFile("v42/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V42Silent: React.FC = () => <V42Video silent />;
export const V42_LOOK: number[] = Array.from({ length: Math.floor(V42_TOTAL_SEC / 2) }, (_, i) => i * 2 + 1);
export const V42Look: React.FC = () => {
  const frame = useCurrentFrame();
  const T = V42_LOOK[Math.min(frame, V42_LOOK.length - 1)];
  return <Stack T={T} />;
};

void useMemo; void land; void geo; void Dust; void Kicker; void SERIF_I; void E; void vo;
void Clips; void PageNo; void Doc; void Photo; void Foot; void gc; void dkAt; void Geo; void GPX; void Stamp; void Missiles; void Pop;
void TypeQuote; void NIGHT; void DateCard;
