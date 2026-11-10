// Footnote America · Video 09 · Declassified, Ep. 2 · "War Plan Red" (the 1930 Joint Army and Navy Basic War Plan – Red)
// V09 (with narration), V09-Silent (picture only, for the chunked render + mix), V09-Look (review stills).
// Picture order (owner's rule): real film first, then the real declassified pages and photos, motion graphics only where neither exists.
// Every cue comes from the narration (W = word onset in vo.json, line = paragraph of videos/09/vo-text); nothing is timed by guess.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { C, COND, Dust, E, FPS, HAVE_ALL, FilmLook, Footnote, Kicker, Quote, S, SANS, SERIF, SERIF_I, Star, Tag, W, clamp01, ease, easeIO, inOut, lerp, missing, ramp } from "./kit";
import land from "../lib/geo/land.json";

export const V09_FPS = FPS;
const END = E(45) + 1.0; // end screen starts
export const V09_TOTAL_SEC = HAVE_ALL ? END + 15 : vo.total + 0.5; // part-1 preview: stop after the narration
export const V09_FRAMES = Math.ceil(V09_TOTAL_SEC * FPS);
const w = W;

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
        <OffthreadVideo src={staticFile(`v09/clips/${id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }} />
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
/** "PAGE n" counter, the fixed on-screen signature of this episode (printed page numbers of the plan) */
const PageNo: React.FC<{ T: number; at: number; until: number; n: string }> = ({ T, at, until, n }) => {
  const k = inOut(T, at, until, 0.5, 0.4);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 80, top: 64, opacity: k, display: "flex", alignItems: "center", gap: 14, background: "rgba(10,16,28,0.75)", padding: "10px 18px" }}>
      <Star size={22} />
      <Kicker size={20} color={C.cream} style={{ letterSpacing: "0.24em" }}>War Plan Red · {n}</Kicker>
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
        <Img src={staticFile(`v09/img/${id}.jpg`)} style={{ position: "absolute", left: -X0 * PW * kk, top: -Y0 * PH * kk, width: PW * kk, height: PH * kk, filter: "sepia(0.2) contrast(1.12) brightness(1.0)" }} />
        <div style={{ position: "absolute", left: (x0 - X0) * PW * kk, top: (y0 - Y0) * PH * kk, width: (x1 - x0) * PW * kk * ink, height: (y1 - y0) * PH * kk, background: "rgba(200,42,32,0.22)", mixBlendMode: "multiply", borderBottom: `4px solid ${C.redInk}` }} />
      </div>
    </>
  );
};
/** a real page of the plan on the desk; the camera moves from rect `from` to rect `to`; red ink grows on the highlighted lines */
const Doc: React.FC<{ id: string; T: number; a: number; b: number; from?: Rect; to?: Rect; hl?: HL[]; stamp?: { at: number; text: string; x: number; y: number } ; o?: number }> = ({
  id, T, a, b, from = [0, 0, 1, 1], to, hl = [], stamp, o = 1,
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
        <Img src={staticFile(`v09/img/${id}.jpg`)} style={{ width: PW, height: PH, filter: "sepia(0.18) contrast(1.06) brightness(0.96)" }} />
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
      <Tag T={T} at={a + 0.4} until={b} left>NARA · Joint Board 325, Serial 435 · declassified Feb. 4, 1974</Tag>
    </AbsoluteFill>
  );
};

// ---------- maps (illustration; land outlines: Natural Earth via src/lib/geo, border drawn by hand, approximate) ----------
type P = [number, number];
type Proj = { lon: number; lat: number; k: number; wrap?: boolean };
const project = (pr: Proj, lon: number, lat: number): P => {
  let L = lon;
  if (pr.wrap && L < 0) L += 360;
  const kx = pr.k * Math.cos((pr.lat * Math.PI) / 180);
  return [960 + (L - pr.lon) * kx, 540 - (lat - pr.lat) * pr.k];
};
const landPath = (pr: Proj) => {
  const polys = (land as { coordinates: number[][][][] }).coordinates;
  let d = "";
  for (const poly of polys) for (const ring of poly) {
    let prev: P | null = null;
    ring.forEach((pt, i) => {
      const q = project(pr, pt[0], pt[1]);
      const jump = prev && Math.abs(q[0] - prev[0]) > 900;
      d += `${i === 0 || jump ? "M" : "L"}${q[0].toFixed(1)},${q[1].toFixed(1)}`;
      prev = q;
    });
    d += "Z";
  }
  return d;
};
// US–Canada border, simplified (lon, lat)
const BORDER: P[] = [[-123.3, 49], [-110, 49], [-95.15, 49], [-95.15, 49.38], [-89.6, 48.0], [-88.4, 48.3], [-84.8, 46.9], [-84.35, 46.5], [-83.6, 46.1], [-82.4, 45.3], [-82.4, 43.0], [-83.1, 42.3], [-82.5, 41.7], [-79.0, 42.8], [-79.2, 43.4], [-76.4, 44.1], [-74.7, 45.0], [-71.5, 45.0], [-71.0, 45.3], [-70.3, 45.9], [-70.0, 46.7], [-69.2, 47.4], [-68.2, 47.35], [-67.8, 47.07], [-67.8, 45.7], [-67.2, 45.2], [-66.95, 44.8]];
const CANADA_EAST: P[] = [[-52, 47], [-56, 53], [-60, 60], [-64, 63], [-72, 67], [-78, 73], [-80, 78]];
const ALASKA: P[] = [[-141, 69.6], [-141, 60.3], [-139.2, 60.0], [-137.5, 59.0], [-135.5, 59.8], [-133, 57.5], [-130, 55.9]];
const PLACES: Record<string, P> = {
  Halifax: [-63.57, 44.65], "Saint John": [-66.06, 45.27], Montreal: [-73.57, 45.5], Quebec: [-71.21, 46.81], Ottawa: [-75.7, 45.42], Toronto: [-79.38, 43.65], Niagara: [-79.07, 43.08],
  Winnipeg: [-97.14, 49.9], Vancouver: [-123.12, 49.28], Victoria: [-123.37, 48.43], "Sault Ste. Marie": [-84.33, 46.52], Detroit: [-83.05, 42.33], "Welland Canal": [-79.2, 43.0],
  Churchill: [-94.17, 58.77], "The Pas": [-101.25, 53.82], Seattle: [-122.33, 47.61], Spokane: [-117.43, 47.66], Portland: [-122.68, 45.52], Fargo: [-96.79, 46.88], "Great Falls": [-111.3, 47.5],
  Minneapolis: [-93.27, 44.98], Albany: [-73.75, 42.65], Maine: [-69.4, 45.2], Kingston: [-76.48, 44.23], Ogdensburg: [-75.49, 44.69], Washington: [-77.04, 38.9],
  Bermuda: [-64.78, 32.3], Bahamas: [-77.35, 25.06], Jamaica: [-76.79, 17.97], "Panama Canal": [-79.68, 9.08], Philippines: [120.98, 14.6], Guam: [144.79, 13.44], Samoa: [-170.7, -14.28], Hawaii: [-157.86, 21.31],
};
const pts = (pr: Proj, ps: P[]) => ps.map((p) => project(pr, p[0], p[1]).map((v) => v.toFixed(1)).join(",")).join(" ");
type Pin = { name: string; at: number; color?: string; dx?: number; dy?: number; size?: number };
type Arrow = { from: P | string; to: P | string; at: number; dur?: number; color?: string; bend?: number; back?: number };
const Map: React.FC<{ T: number; pr: Proj; pr2?: Proj; mv?: [number, number]; border?: number; crimson?: number; pins?: Pin[]; arrows?: Arrow[]; children?: React.ReactNode; lines?: { ps: P[]; at: number; color?: string; dash?: boolean }[] }> = ({
  T, pr, pr2, mv, border = -1, crimson = -1, pins = [], arrows = [], children, lines = [],
}) => {
  const k = pr2 && mv ? easeIO(clamp01((T - mv[0]) / (mv[1] - mv[0]))) : 0;
  const P: Proj = pr2 ? { lon: lerp(pr.lon, pr2.lon, k), lat: lerp(pr.lat, pr2.lat, k), k: lerp(pr.k, pr2.k, k), wrap: pr.wrap } : pr;
  const d = useMemo(() => landPath(P), [P.lon, P.lat, P.k, P.wrap]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = (x: P | string) => (typeof x === "string" ? PLACES[x] : x);
  const bp = ramp(T, border, 1.6, easeIO);
  const cr = crimson >= 0 ? ramp(T, crimson, 0.9) : 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 80% at 50% 45%, #13202f 0%, #0a101c 75%)", perspective: 2400 }}>
      <AbsoluteFill style={{ transform: `rotateX(${6 + 3 * Math.sin(T * 0.21)}deg) rotateZ(${0.6 * Math.sin(T * 0.13)}deg) scale(${1.05 + 0.012 * Math.sin(T * 0.17)})`, transformOrigin: "50% 60%" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(200,55,45,0.55)" strokeWidth="3" />
          </pattern>
          <clipPath id="canada"><polygon points={pts(P, [[-141, 75], [-141, 60.3], ...ALASKA.slice(2), [-130, 55.9], [-130, 54.5], [-123.3, 49], ...BORDER, ...CANADA_EAST, [-141, 78]])} /></clipPath>
        </defs>
        <defs>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="rgba(239,230,210,0.06)" strokeWidth="1" /></pattern>
        </defs>
        <rect x={-200} y={-200} width={2320} height={1480} fill="url(#grid)" />
        <path d={d} fill="#2a2e2f" stroke="rgba(239,230,210,0.35)" strokeWidth={1.2} />
        {cr > 0 ? <path d={d} clipPath="url(#canada)" fill="url(#hatch)" opacity={cr} /> : null}
        {cr > 0 ? <path d={d} clipPath="url(#canada)" fill="rgba(140,20,40,0.38)" opacity={cr} /> : null}
        {bp > 0 ? (
          <>
            <polyline points={pts(P, BORDER)} fill="none" stroke={C.cream} strokeWidth={2.4} strokeDasharray="9 7" pathLength={1000} style={{ strokeDashoffset: 0 }} opacity={bp} />
            <polyline points={pts(P, ALASKA)} fill="none" stroke={C.cream} strokeWidth={2.4} strokeDasharray="9 7" opacity={bp} />
          </>
        ) : null}
        {lines.map((l, i) => {
          const p = ramp(T, l.at, 1.4, easeIO);
          if (p <= 0) return null;
          return <polyline key={i} points={pts(P, l.ps)} fill="none" stroke={l.color ?? C.red} strokeWidth={4} strokeDasharray={l.dash ? "14 10" : undefined} pathLength={1} style={l.dash ? {} : { strokeDasharray: 1, strokeDashoffset: 1 - p }} opacity={l.dash ? p : 1} />;
        })}
        {arrows.map((a, i) => {
          const p = ramp(T, a.at, a.dur ?? 1.1, easeIO);
          const back = a.back !== undefined ? ramp(T, a.back, 1.0, easeIO) : 0;
          if (p <= 0) return null;
          const [x0, y0] = project(P, ...at(a.from));
          const [x1, y1] = project(P, ...at(a.to));
          const mx = (x0 + x1) / 2 - (y1 - y0) * (a.bend ?? 0.18), my = (y0 + y1) / 2 + (x1 - x0) * (a.bend ?? 0.18);
          const q = p * (1 - back);
          const bx = (1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * mx + q * q * x1, by = (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * my + q * q * y1;
          const tx = 2 * (1 - q) * (mx - x0) + 2 * q * (x1 - mx), ty = 2 * (1 - q) * (my - y0) + 2 * q * (y1 - my);
          const ang = Math.atan2(ty, tx);
          const col = a.color ?? C.red;
          return (
            <g key={i} opacity={q > 0.01 ? 1 : 0}>
              <path d={`M${x0},${y0} Q${mx},${my} ${x1},${y1}`} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - q }} />
              <polygon points="0,-11 22,0 0,11" fill={col} transform={`translate(${bx},${by}) rotate(${(ang * 180) / Math.PI})`} />
            </g>
          );
        })}
      </svg>
      {pins.map((p, i) => {
        const k2 = ramp(T, p.at, 0.4);
        if (k2 <= 0) return null;
        const [x, y] = project(P, ...PLACES[p.name]);
        const col = p.color ?? C.cream;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: k2 }}>
            <div style={{ position: "absolute", left: -8, top: -8, width: 16, height: 16, borderRadius: 16, background: col, boxShadow: `0 0 ${18 * k2}px ${col}` }} />
            <div style={{ position: "absolute", left: 14 + (p.dx ?? 0), top: -18 + (p.dy ?? 0), whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 600, fontSize: p.size ?? 26, color: col, letterSpacing: "0.04em", textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>{p.name}</div>
          </div>
        );
      })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
      {children}
      <Tag T={T} at={0} until={1e9} left>Map: illustration · borders simplified</Tag>
    </AbsoluteFill>
  );
};
const NA: Proj = { lon: -95, lat: 47, k: 27 };
const EAST: Proj = { lon: -78, lat: 46, k: 52 };
const ATL: Proj = { lon: -72, lat: 26, k: 24 };
const PAC: Proj = { lon: 205, lat: 18, k: 9.5, wrap: true };

/** the four colour cards of the plans */
const Colors: React.FC<{ T: number; at: [number, number, number, number] }> = ({ T, at }) => {
  const items: [string, string, string][] = [["ORANGE", "Japan", "#d9822b"], ["RED", "British Empire", "#b3261e"], ["BLUE", "United States", "#2d5fa8"], ["CRIMSON", "Canada", "#8c1430"]];
  return (
    <div style={{ position: "absolute", left: 160, top: 300, width: 1600, display: "flex", gap: 40, justifyContent: "center" }}>
      {items.map(([c, n, col], i) => {
        const k = ramp(T, at[i], 0.6);
        const hot = i === 3 ? ramp(T, at[3] + 0.4, 0.6) : 0;
        return (
          <div key={i} style={{ width: 350, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${1 + hot * 0.08})` }}>
            <div style={{ height: 300, background: col, boxShadow: i === 3 ? `0 0 ${60 * hot}px rgba(200,40,60,0.7)` : "0 20px 50px rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", padding: 24 }}>
              <div style={{ fontFamily: COND, fontWeight: 600, fontSize: 64, letterSpacing: "0.08em", color: "rgba(255,255,255,0.92)" }}>{c}</div>
            </div>
            <div style={{ marginTop: 20, fontFamily: SERIF, fontSize: 40, color: C.cream, textAlign: "center" }}>{n}</div>
          </div>
        );
      })}
    </div>
  );
};

/** typed card for Canada's 1921 scheme (motion graphic: no image of the original exists in the public record) */
const Scheme: React.FC<{ T: number; at: number; stampAt?: number }> = ({ T, at, stampAt = 1e9 }) => {
  const k = ramp(T, at, 0.8);
  const st = ramp(T, stampAt, 0.22);
  return (
    <div style={{ position: "absolute", left: 520, top: 150, width: 880, height: 780, background: C.paper, opacity: k, transform: `translateY(${(1 - k) * 40}px) rotate(1deg)`, boxShadow: "0 50px 120px rgba(0,0,0,0.7)", padding: "80px 90px", fontFamily: "Courier New, monospace", color: "#1b1712" }}>
      <div style={{ fontSize: 26, lineHeight: 1.75 }}>
        <div>DEPARTMENT OF NATIONAL DEFENCE · OTTAWA</div>
        <div style={{ marginTop: 30 }}>DATE:&nbsp;&nbsp;&nbsp;April 12, 1921</div>
        <div>BY:&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Lt.-Col. J. Sutherland Brown</div>
        <div style={{ marginTop: 40, fontSize: 52, fontWeight: 700, lineHeight: 1.25 }}>DEFENCE SCHEME<br />No. 1</div>
      </div>
      {st > 0 ? <div style={{ position: "absolute", right: 70, bottom: 120, fontFamily: COND, fontWeight: 600, fontSize: 66, letterSpacing: "0.1em", color: "rgba(176,30,24,0.88)", border: "5px solid rgba(176,30,24,0.88)", padding: "0 18px", transform: `rotate(-10deg) scale(${lerp(1.6, 1, st)})`, opacity: st }}>CANCELLED 1928</div> : null}
      <div style={{ position: "absolute", left: 90, bottom: 56 }}>
        <Kicker size={16} color="rgba(27,23,18,0.6)">Illustration · after R. A. Preston, The Defence of the Undefended Border (1977)</Kicker>
      </div>
    </div>
  );
};

// ---------- the film, layer by layer ----------
const L: Layer[] = [];
const add = (a: number, b: number, r: R, fi = 0.45, fo = 0.45) => L.push({ a, b, fi, fo, r });
const RED_PAGE = "nara012";

// 1–2 · COLD OPEN, montage (owner's rule since V05, 2026-11-08): hard cuts only, a new real shot every ~0.5–1.3 s landing on
// the narration's words and getting faster, almost no text. Documents = the real NARA scans; film = NARA / Universal Newsreel.
type MShot = { id: string; t: number; img?: boolean; from?: number; ox?: number; oy?: number; z?: [number, number] };
const MON9: MShot[] = [
  { id: "nara121", img: true, t: 0, oy: 0.18, z: [1.0, 1.1] },
  { id: "dc_capitol", t: w(1, "the") - 0.08, from: 4 },
  { id: "nara117", img: true, t: w(1, "approved") - 0.1, oy: 0.3, z: [1.2, 1.3] },
  { id: "d_admirals", t: w(1, "plan") - 0.08 },
  { id: "d_cavalry", t: w(1, "invade") - 0.08, from: 2 },
  { id: "rt_parliament", t: w(1, "Canada.") - 0.06, from: 2 },
  { id: "rt_rifles", t: w(1, "Canada.") + 0.55, from: 1 },
  { id: "wg_fleet", t: w(1, "Four") - 0.08 },
  { id: "ar_smoke", t: w(1, "later,") - 0.06, from: 2 },
  { id: "cws_masks", t: w(1, "someone") - 0.08, from: 1 },
  { id: "cws_wall", t: w(1, "poison") - 0.08, from: 2 },
  { id: "cws_billow", t: w(1, "gas.") - 0.06, from: 2 },
  { id: "nara096", img: true, t: w(1, "gas.") + 0.75, oy: 0.33, z: [1.15, 1.25] },
  { id: "nara117", img: true, t: w(2, "It") - 0.08, oy: 0.18, z: [1.35, 1.45] },
  { id: "d_tophats", t: w(2, "secret") - 0.06 },
  { id: "dc_whitehouse", t: w(2, "forty-four") - 0.06, from: 2 },
  { id: "dc_capitol", t: w(2, "years.") + 0.2, from: 7, z: [1.2, 1.3] },
  { id: "nara008", img: true, t: w(2, "Today,") - 0.08, oy: 0.2, z: [1.0, 1.08] },
  { id: "nara009", img: true, t: w(2, "read") - 0.06, oy: 0.5, z: [1.15, 1.08] },
  { id: "nara012", img: true, t: w(2, "Every") - 0.06, oy: 0.4, z: [1.05, 1.15] },
  { id: "nara014", img: true, t: w(2, "page.") - 0.04, oy: 0.65, z: [1.2, 1.1] },
  { id: "wg_bow", t: w(2, "find") - 0.08 },
  { id: "wg_spray", t: w(2, "who") - 0.06 },
  { id: "ar_battleship", t: w(2, "planning") - 0.06, from: 1 },
  { id: "cws_burst", t: w(2, "strike") - 0.06, from: 1 },
];
const MonShot9: React.FC<{ s: MShot; T: number; b: number }> = ({ s, T, b }) => {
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
      {s.img ? (
        <Img src={staticFile(`v09/img/${s.id}.jpg`)} style={{ ...style, filter: "sepia(0.25) contrast(1.15) brightness(0.9)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(`v09/clips/${s.id}.mp4`)} muted style={style} />
        </Sequence>
      )}
      <FilmLook frame={f} strength={0.85} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
const m9 = S(3) - 0.2;
add(0, m9, (T) => {
  let i = MON9.length - 1;
  while (i > 0 && T < MON9[i].t) i--;
  const b = i + 1 < MON9.length ? MON9[i + 1].t : m9;
  return (
    <>
      <MonShot9 key={i} s={MON9[i]} T={T} b={b} />
      <Lbl T={T} at={0.25} until={w(1, "the") - 0.1} y={960} color={C.cream}>May 10, 1930 · The Joint Board · Washington</Lbl>
      <Tag T={T} at={w(1, "someone") - 0.05} until={w(1, "gas.") + 0.7}>U.S. Chemical Warfare Service training film · NARA 111-M-138</Tag>
      <Lbl T={T} at={w(1, "gas.") + 0.8} until={w(2, "It") - 0.1} y={960} color={C.red} size={34}>November 1934 · chemical warfare authorized</Lbl>
      <Lbl T={T} at={w(2, "secret") - 0.05} until={w(2, "Today,") - 0.1} y={960} color={C.cream}>Secret · 1930–1974</Lbl>
      <Lbl T={T} at={w(2, "Today,")} until={w(2, "find") - 0.1} y={80} color={C.cream}>Declassified · Episode 2 · War Plan Red</Lbl>
      <Big T={T} at={w(2, "strike") - 0.05} size={72} y={880} italic>Who was planning to strike first?</Big>
    </>
  );
}, 0, 0.3);

// 3–4 · VALUE 1: the friendly border → a colour
add(m9, S(4) - 0.1, (T) => (
  <>
    <Clips T={T} cuts={[["ford_street2", S(3) - 0.2], ["ford_traffic", w(3, "passport")], ["ford_cars", w(3, "More")]]} end={S(4)} dim={0.15} />
    <Lbl T={T} at={w(3, "passport")} until={w(3, "More")} y={960} color={C.cream}>A passport · a smile · a few questions</Lbl>
    <Tag T={T} at={S(3)} until={w(3, "More")} top={70}>Street film, 1918 · Ford Educational Library · NARA</Tag>
    {T >= w(3, "More") - 0.2 ? (
      <AbsoluteFill style={{ opacity: ramp(T, w(3, "More") - 0.2, 0.5) }}>
        <Map T={T} pr={NA} border={w(3, "More")}>
          <Big T={T} at={w(3, "thousand")} size={78} y={860}>5,000+ miles · mostly no fence</Big>
        </Map>
      </AbsoluteFill>
    ) : null}
  </>
), 0.3);
add(S(4) - 0.1, S(5) - 0.2, (T) => (
  <Map T={T} pr={NA} border={0} crimson={w(4, "color")}>
    <Big T={T} at={w(4, "name")} until={w(4, "color")} size={70} y={150} italic>Canada doesn’t have a name…</Big>
    <Big T={T} at={w(4, "color")} size={150} y={130} color="#c0324a">CRIMSON</Big>
  </Map>
), 0.35);

// 5 · OPEN LOOP 1: page seven, blurred
add(S(5) - 0.2, S(6) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["rt_ottawa", S(5) - 0.2], ["rt_parliament", w(5, "What") - 0.1]]} end={S(6)} dim={0.62} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,12,22,0.92) 0%, rgba(8,12,22,0.75) 45%, rgba(8,12,22,0.2) 100%)" }} />
    <Img src={staticFile(`v09/img/${RED_PAGE}.jpg`)} style={{ position: "absolute", left: 1060, top: 90, height: 900, filter: `blur(${lerp(14, 6, ramp(T, w(5, "page"), 1.2))}px) sepia(0.3) brightness(0.8)`, transform: "rotate(2deg)", opacity: ramp(T, S(5), 0.6) }} />
    <Big T={T} at={w(5, "What")} until={w(5, "Their")} size={74} x={140} w={880} y={360} align="left">What if Canada refused to fight?</Big>
    <Big T={T} at={w(5, "page")} size={120} x={140} w={880} y={330} align="left" color={C.red}>Page 7</Big>
    <Lbl T={T} at={w(5, "Hold")} x={140} w={880} y={520} align="left" color={C.cream}>Hold on to that</Lbl>
    <Tag T={T} at={S(5)} until={S(6) - 0.4} top={70}>Ottawa, 1939 · Universal Newsreel</Tag>
  </>
), 0.3);

// 6 · THE COLOURS
add(S(6) - 0.2, S(7) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["d_tophats", S(6) - 0.2], ["ar_steam", w(6, "Japan") - 0.1], ["rt_guards", w(6, "British") - 0.1], ["dc_capitol", w(6, "States") - 0.1], ["rt_parliament", w(6, "Crimson") - 0.1]]} end={S(7)} dim={0.72} />
    <Lbl T={T} at={S(6)} y={180} color={C.cream2}>U.S. color-coded war plans · 1920s–1930s</Lbl>
    <Colors T={T} at={[w(6, "Japan"), w(6, "British"), w(6, "States"), w(6, "Crimson")]} />
  </>
), 0.3);

// 7 · APPROVED, MAY 10, 1930 (the real letters)
add(S(7) - 0.2, S(8) - 0.2, (T) => (
  <>
    <Doc id="nara116" T={T} a={S(7) - 0.2} b={w(7, "Navy")} from={[0.1, 0.1, 0.95, 0.75]} to={[0.12, 0.28, 0.82, 0.42]} hl={[{ r: [0.16, 0.315, 0.78, 0.345], at: w(7, "Acting") }, { r: [0.16, 0.345, 0.6, 0.36], at: w(7, "May") }]} />
    {T >= w(7, "Navy") - 0.1 ? <Doc id="nara117" T={T} a={w(7, "Navy") - 0.1} b={S(8)} from={[0.12, 0.42, 0.95, 0.62]} to={[0.12, 0.47, 0.95, 0.57]} hl={[{ r: [0.14, 0.495, 0.92, 0.535], at: w(7, "Red") }]} /> : null}
    <Footnote T={T} at={w(7, "Acting")} until={S(8) - 0.3} n="¹">War Dept. to the Joint Board, May 12, 1930 · Navy Dept., May 13, 1930 · NARA RG 225, Serial 435</Footnote>
  </>
), 0.3);

// 8–9 · WHY? THE RIVALRY
add(S(8) - 0.2, S(9) - 0.1, (T) => (
  <>
    <Clip id="d_admirals" T={T} a={S(8) - 0.2} b={S(9)} dim={0.6} />
    <Big T={T} at={w(8, "Why")} size={84} y={420}>Why plan a war against<br />your <span style={{ color: C.red }}>closest ally</span>?</Big>
  </>
), 0.3);
add(S(9) - 0.1, S(10) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["d_battleship", S(9) - 0.1], ["ar_smoke", w(9, "Earth") - 0.2], ["d_conference", w(9, "treaty") - 0.2], ["d_battleship2", w(9, "equals", 1) - 0.2]]} end={S(10)} dim={0.2} />
    <Lbl T={T} at={w(9, "two")} until={w(9, "treaty")} y={150} color={C.cream}>The two great naval powers on Earth</Lbl>
    <Big T={T} at={w(9, "treaty")} until={w(9, "equals", 1) - 0.2} size={120} y={380}>1922 · <span style={{ fontFamily: COND }}>5 : 5</span></Big>
    <Lbl T={T} at={w(9, "battleship")} until={w(9, "equals", 1) - 0.2} y={560} color={C.cream}>Washington Naval Treaty · U.S. and British battleships at parity</Lbl>
    <Big T={T} at={w(9, "rivals") - 0.3} size={96} y={430} italic>And equals are rivals.</Big>
    <Tag T={T} at={w(9, "treaty")} until={w(9, "equals", 1)} top={70}>Washington Conference, 1921–22 · NARA 428-NPC-43405</Tag>
  </>
), 0.25);

// 10 · WHAT LONDON WANTED (page 9)
add(S(10) - 0.2, S(11) - 0.2, (T) => (
  <>
    <Doc id="nara014" T={T} a={S(10) - 0.2} b={S(11)} from={[0.12, 0.3, 0.95, 0.45]} to={[0.12, 0.34, 0.95, 0.44]} hl={[{ r: [0.16, 0.355, 0.94, 0.39], at: w(10, "elimination"), dur: 2.4 }, { r: [0.16, 0.41, 0.94, 0.425], at: w(10, "Panama") - 0.4 }]} />
    <PageNo T={T} at={S(10)} until={S(11) - 0.3} n="page 9" />
    <Lbl T={T} at={w(10, "Not")} until={w(10, "elimination")} y={960} color={C.cream}>Not land · trade</Lbl>
  </>
), 0.3);

// 11 · THE ISLANDS AROUND AMERICA
add(S(11) - 0.2, S(12) - 0.2, (T) => (
  <Map T={T} pr={ATL} pins={[{ name: "Washington", at: S(11), color: "#7aa2d8" }, { name: "Bermuda", at: w(11, "Bermuda"), color: "#e06a5c" }, { name: "Bahamas", at: w(11, "Bahamas"), color: "#e06a5c" }, { name: "Jamaica", at: w(11, "Jamaica"), color: "#e06a5c" }, { name: "Panama Canal", at: w(11, "menace") , color: C.cream }]}>
    <Big T={T} at={w(11, "menace") - 0.2} size={58} x={980} w={860} y={820} align="left" italic>“a serious menace” to the Canal</Big>
    <Lbl T={T} at={w(11, "menace")} x={980} w={860} y={900} align="left">Page 2, paragraph 9</Lbl>
  </Map>
), 0.3);

// 12–13 · THE FIRST DAYS
add(S(12) - 0.2, S(13) - 0.1, (T) => (
  <Map T={T} pr={PAC} pins={[{ name: "Philippines", at: w(12, "Philippines"), color: "#e06a5c" }, { name: "Guam", at: w(12, "Guam"), color: "#e06a5c" }, { name: "Samoa", at: w(12, "Samoa"), color: "#e06a5c" }, { name: "Hawaii", at: w(12, "Hawaii"), color: "#e06a5c" }, { name: "Panama Canal", at: w(12, "Canal"), color: "#e06a5c" }]}>
    <Lbl T={T} at={S(12)} y={90} color={C.cream}>Expected RED moves · page 28</Lbl>
  </Map>
), 0.3);
add(S(13) - 0.1, S(14) - 0.2, (T) => (
  <>
    <Doc id="nara103" T={T} a={S(13) - 0.1} b={w(13, "sideshow")} from={[0.12, 0.05, 0.95, 0.25]} to={[0.12, 0.12, 0.95, 0.19]} hl={[{ r: [0.16, 0.145, 0.8, 0.175], at: w(13, "seize") }]} />
    <PageNo T={T} at={S(13)} until={w(13, "sideshow")} n="change no. 2 · 1935" />
    {T >= w(13, "sideshow") - 0.3 ? <AbsoluteFill style={{ opacity: ramp(T, w(13, "sideshow") - 0.3, 0.4) }}><Clip id="wg_fleet" T={T} a={w(13, "sideshow") - 0.3} b={S(14)} dim={0.3} /><Big T={T} at={w(13, "sideshow")} size={92} y={430} italic>…the sideshow.</Big></AbsoluteFill> : null}
  </>
), 0.3);

// 14 · CANADA
add(S(14) - 0.2, S(15) - 0.1, (T) => (
  <>
    <Clips T={T} cuts={[["ar_battleship", S(14) - 0.2], ["wg_bow", w(14, "somewhere")]]} end={w(14, "Canada") - 0.2} dim={0.2} />
    {T >= w(14, "Canada") - 0.25 ? <AbsoluteFill style={{ opacity: ramp(T, w(14, "Canada") - 0.25, 0.35) }}><Map T={T} pr={NA} border={0} crimson={w(14, "Canada") - 0.25} /></AbsoluteFill> : null}
    <Tag T={T} at={S(14)} until={w(14, "Canada") - 0.3} top={70}>U.S. fleet, 1932 · Universal Newsreel</Tag>
  </>
), 0.3);

// 15 · HALIFAX
add(S(15) - 0.1, S(16) - 0.2, (T) => (
  <>
    <Map T={T} pr={NA} pr2={EAST} mv={[w(15, "harbor") - 0.3, w(15, "Halifax") + 0.4]} border={0} crimson={0} pins={[{ name: "Halifax", at: w(15, "Halifax"), color: C.red, size: 34 }, { name: "Saint John", at: w(15, "Maine"), color: C.cream }]} arrows={[{ from: [-69.8, 45.8], to: [-65.3, 45.1], at: w(15, "Maine") + 0.1, bend: -0.2 }]}>
      <Lbl T={T} at={w(15, "battle")} until={w(15, "Maine")} y={110} color={C.cream}>Where the Red battle fleet would gather · page 2</Lbl>
      <Lbl T={T} at={w(15, "Maine")} y={110} color={C.cream}>Maine: the base to cut Halifax off · page 3</Lbl>
    </Map>
  </>
), 0.3);

// 16 · THE FACTORIES (page 3)
add(S(16) - 0.2, S(17) - 0.2, (T) => (
  <>
    <Doc id="nara008" T={T} a={S(16) - 0.2} b={S(17)} from={[0.12, 0.55, 0.95, 0.7]} to={[0.12, 0.6, 0.95, 0.66]} hl={[{ r: [0.16, 0.583, 0.94, 0.6], at: w(16, "third") - 0.3 }, { r: [0.16, 0.613, 0.94, 0.645], at: w(16, "strangulation") - 0.8, dur: 1.8 }]} />
    <PageNo T={T} at={S(16)} until={S(17) - 0.3} n="page 3" />
    <Lbl T={T} at={w(16, "Ontario")} until={w(16, "Cut")} y={960} color={C.cream}>Ontario Peninsula · ≈ ⅓ of Canada’s munitions capacity</Lbl>
  </>
), 0.3);

// 17–18 · WINNIPEG + THE BACK DOOR
add(S(17) - 0.2, S(19) - 0.2, (T) => (
  <Map T={T} pr={NA} border={0} crimson={0}
    pins={[{ name: "Winnipeg", at: w(17, "Winnipeg"), color: C.red, size: 34 }, { name: "Churchill", at: w(18, "Hudson"), color: C.cream }, { name: "The Pas", at: w(18, "railroad"), color: C.cream }]}
    lines={[{ ps: [[-123.1, 49.3], [-114, 51], [-104.6, 50.45], [-97.14, 49.9], [-89.2, 48.4], [-79.4, 43.7], [-73.6, 45.5]], at: w(17, "rail"), color: C.cream, dash: true }, { ps: [[-97.14, 49.9], [-97.14, 52.5]], at: w(17, "two"), color: C.red }, { ps: [[-101.25, 53.82], [-98.0, 56.3], [-94.17, 58.77]], at: w(18, "railroad"), color: C.cream }]}
    arrows={[{ from: [-75, 62], to: [-90, 59.5], at: w(18, "sea"), bend: 0.12, color: "#e06a5c" }]}>
    <Lbl T={T} at={w(17, "bottle")} until={S(18)} y={110} color={C.cream}>“a rail bottle neck” · page 4</Lbl>
    <Lbl T={T} at={w(18, "back")} y={110} color={C.cream}>The back door: Hudson Bay · page 2</Lbl>
  </Map>
), 0.3);

// 19 · 1935: COMPLETE CONTROL
add(S(19) - 0.2, S(20) - 0.2, (T) => (
  <>
    <Doc id="nara095" T={T} a={S(19) - 0.2} b={S(20)} from={[0.12, 0.18, 0.95, 0.36]} to={[0.15, 0.21, 0.8, 0.34]} hl={[{ r: [0.22, 0.222, 0.75, 0.238], at: w(19, "Ultimately") - 0.2, dur: 1.6, nopop: true }, { r: [0.16, 0.315, 0.93, 0.335], at: w(19, "Winnipeg") - 0.2 }]} />
    <PageNo T={T} at={S(19)} until={S(20) - 0.3} n="change no. 2 · May 1935" />
  </>
), 0.3);

// 20 · THE MARGIN NOTE
add(S(20) - 0.2, S(21) - 0.2, (T) => (
  <Doc id="nara002" T={T} a={S(20) - 0.2} b={S(21)} from={[0.05, 0.52, 0.6, 0.78]} to={[0.1, 0.58, 0.4, 0.72]} hl={[{ r: [0.13, 0.62, 0.33, 0.67], at: w(20, "forget") - 0.6 }]} />
), 0.3);

// 21–22 · THE GAS (the amendment page + the real Chemical Warfare Service film)
add(S(21) - 0.2, S(22) - 0.2, (T) => (
  <>
    <Doc id="nara096" T={T} a={S(21) - 0.2} b={S(22)} from={[0.12, 0.0, 0.95, 0.16]} to={[0.14, 0.0, 0.95, 0.13]} hl={[{ r: [0.17, 0.035, 0.93, 0.07], at: w(21, "chemical") - 0.2, dur: 1.2 }, { r: [0.17, 0.07, 0.93, 0.085], at: w(21, "toxic") - 0.3, dur: 1.6 }, { r: [0.45, 0.103, 0.93, 0.12], at: w(21, "amended") - 0.2 }]} />
    <PageNo T={T} at={S(21)} until={S(22) - 0.3} n="amendment · Nov. 7, 1934" />
  </>
), 0.3);
add(S(22) - 0.2, S(23) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["cws_billow", S(22) - 0.2], ["cws_soldier", w(22, "America")], ["cws_squad", w(22, "ratify")]]} end={S(23)} dim={0.25} />
    <Big T={T} at={w(22, "signed")} until={w(22, "ratify") - 0.2} size={84} y={400}>1925 · <span style={{ color: C.cream2 }}>Geneva Protocol signed</span></Big>
    <Big T={T} at={w(22, "ratify")} size={84} y={400}>1975 · <span style={{ color: C.red }}>ratified</span></Big>
    <Footnote T={T} at={w(22, "signed")} until={S(23) - 0.3} n="²">Geneva Protocol, June 17, 1925 · U.S. ratification Jan. 22, 1975 (Ford statement)</Footnote>
    <Tag T={T} at={S(22)} until={S(23)} top={70}>Chemical Warfare Service training film · NARA 111-M-138</Tag>
  </>
), 0.3);

// 23–24 · PAGE SEVEN… first, page six
add(S(23) - 0.2, S(25) - 0.2, (T) => (
  <>
    <Doc id="nara011" T={T} a={S(23) - 0.2} b={S(24)} from={[0.12, 0.56, 0.95, 0.7]} to={[0.12, 0.6, 0.95, 0.68]} hl={[{ r: [0.16, 0.627, 0.94, 0.656], at: w(23, "Quebec") - 0.2, dur: 1.4 }]} />
    {T >= S(24) - 0.2 ? <Doc id="nara011" T={T} a={S(24) - 0.2} b={S(25)} from={[0.12, 0.7, 0.95, 0.86]} to={[0.12, 0.78, 0.95, 0.85]} hl={[{ r: [0.16, 0.805, 0.94, 0.835], at: w(24, "money") - 0.3, dur: 1.4 }]} /> : null}
    <PageNo T={T} at={S(23)} until={S(25) - 0.3} n="page 6" />
    <CutAway T={T} id="rt_troop" a={w(23, "matter") - 0.1} b={S(24) - 0.25} tag="Canadian troops, 1939 · Universal Newsreel" />
    <CutAway T={T} id="rt_crowds" a={S(24) - 0.15} b={w(24, "wrote") - 0.1} tag="Canada, May 1939 · Universal Newsreel" />
  </>
), 0.3);

// 25–27 · THE PAGE
const a25 = S(25) - 0.2;
add(a25, S(28) - 0.2, (T) => (
  <>
    <Doc id={RED_PAGE} T={T} a={a25} b={S(27)} from={[0.05, 0.02, 0.98, 0.6]} to={[0.12, 0.18, 0.95, 0.27]} hl={[{ r: [0.17, 0.195, 0.93, 0.222], at: w(26, "From") - 0.1, dur: 2.6 }, { r: [0.15, 0.222, 0.93, 0.255], at: w(27, "free") - 0.2, dur: 2.6 }]} />
    <PageNo T={T} at={S(25)} until={S(28) - 0.3} n="page 7" />
    <Quote T={T} at={w(27, "enemy") - 0.2} until={S(28) - 0.3} pre="…BLUE would be free to employ her greatly superior man-power in " key_="overrunning CRIMSON and holding that Dominion" post="…" src="Joint Estimate, page 7, para. 31 · NARA" inkAt={w(27, "overrunning")} x={1010} y={520} w={820} size={38} />
    <Big T={T} at={w(27, "enemy") - 0.25} until={w(27, "Because")} size={64} x={100} w={860} y={640} align="left" color={C.red}>They wanted Canada as an enemy.</Big>
  </>
), 0.4);
// 28 · NEUTRAL? THEN THE PORTS
add(S(28) - 0.2, S(29) - 0.2, (T) => (
  <Map T={T} pr={NA} border={0} crimson={0} pins={[{ name: "Halifax", at: w(28, "Halifax"), color: C.red }, { name: "Victoria", at: w(28, "Victoria"), color: C.red }, { name: "Saint John", at: w(28, "Saint"), color: C.red, dy: 26 }, { name: "Sault Ste. Marie", at: w(28, "Soo"), color: "#e06a5c", size: 22 }, { name: "Detroit", at: w(28, "Detroit"), color: "#e06a5c", size: 22, dy: 20 }, { name: "Welland Canal", at: w(28, "Welland"), color: "#e06a5c", size: 22, dy: 30 }]}>
    <Lbl T={T} at={w(28, "neutral")} y={110} color={C.cream}>If Canada stayed neutral: occupied “until the end of the war” · page 7</Lbl>
  </Map>
), 0.3);

// 29 · SOFT INVITE
add(S(29) - 0.2, S(30) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["rt_parliament", S(29) - 0.2]]} end={S(30)} dim={0.5} />
    <Big T={T} at={w(29, "Ottawa")} size={64} y={360} italic>Ottawa, 1930. You find this page.</Big>
    <Big T={T} at={w(29, "What")} size={110} y={480} color={C.red}>What do you do?</Big>
    <Tag T={T} at={S(29)} until={S(30)} top={70}>Parliament Hill, Ottawa · Universal Newsreel, 1939</Tag>
  </>
), 0.4);

// 30–31 · DEFENCE SCHEME No. 1
add(S(30) - 0.2, S(32) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["rt_guards", S(30) - 0.2], ["rt_troop", S(31) - 0.3]]} end={S(32)} dim={0.74} />
    <Big T={T} at={w(30, "Nine")} until={S(31) - 0.2} size={150} y={360}>1921</Big>
    <Big T={T} at={w(30, "not")} until={S(31) - 0.2} size={60} y={580} italic color={C.red}>…not a defense.</Big>
    {T >= S(31) - 0.3 ? <Scheme T={T} at={S(31) - 0.3} /> : null}
    <Footnote T={T} at={w(31, "Brown")} until={S(32) - 0.4} n="³">R. A. Preston, The Defence of the Undefended Border (McGill-Queen’s, 1977)</Footnote>
  </>
), 0.35);

// 32 · THE MATH
add(S(32) - 0.2, S(33) - 0.2, (T) => {
  const k = ramp(T, w(32, "ten") - 0.3, 1.2, easeIO);
  return (
    <>
      <Clips T={T} cuts={[["ford_skyline", S(32) - 0.2], ["ford_city", w(32, "Canada")]]} end={S(33)} dim={0.66} />
      <Tag T={T} at={S(32)} until={S(33) - 0.2} top={70}>U.S. city film, 1918 · Ford Educational Library · NARA</Tag>
      <div style={{ position: "absolute", left: 360, top: 420, width: 1200 }}>
        {[["United States · 1920 census", 106, "#2d5fa8"], ["Canada · 1921 census", 8.8, "#8c1430"]].map(([n, v, col], i) => (
          <div key={i} style={{ marginBottom: 46, opacity: ramp(T, w(32, "America") + i * 0.3, 0.5) }}>
            <Kicker size={22} color={C.cream}>{n as string} · {v as number} million</Kicker>
            <div style={{ marginTop: 12, height: 56, width: (1200 * (v as number) / 106) * k, background: col as string }} />
          </div>
        ))}
      </div>
      <Big T={T} at={w(32, "short")} size={70} y={180} italic>So Brown planned a short war.</Big>
    </>
  );
}, 0.3);

// 33–34 · THE STRIKE AND THE RETREAT
const strike: Arrow[] = ([
  { from: [-123.1, 49.6], to: "Seattle", at: w(33, "Seattle") - 0.15 }, { from: [-118, 49.6], to: "Spokane", at: w(33, "Spokane") - 0.15 }, { from: [-123.1, 49.6], to: "Portland", at: w(33, "Portland") - 0.15, bend: 0.1 },
  { from: [-97.2, 49.6], to: "Fargo", at: w(33, "Fargo") - 0.15 }, { from: [-110, 49.6], to: "Great Falls", at: w(33, "Great") - 0.15 }, { from: "Fargo", to: "Minneapolis", at: w(33, "Minneapolis") - 0.15 },
  { from: [-73.6, 45.4], to: "Albany", at: w(33, "Albany") - 0.15 }, { from: [-67, 46.5], to: "Maine", at: w(33, "Maine") - 0.15, bend: -0.2 },
] as Arrow[]).map((a) => ({ ...a, back: w(34, "fall") - 0.1 }));
add(S(33) - 0.2, S(35) - 0.2, (T) => (
  <Map T={T} pr={NA} border={0} crimson={0} arrows={strike} pins={[{ name: "Seattle", at: w(33, "Seattle"), color: "#7aa2d8" }, { name: "Spokane", at: w(33, "Spokane"), color: "#7aa2d8" }, { name: "Portland", at: w(33, "Portland"), color: "#7aa2d8" }, { name: "Fargo", at: w(33, "Fargo"), color: "#7aa2d8" }, { name: "Great Falls", at: w(33, "Great"), color: "#7aa2d8" }, { name: "Minneapolis", at: w(33, "Minneapolis"), color: "#7aa2d8" }, { name: "Albany", at: w(33, "Albany"), color: "#7aa2d8" }, { name: "Maine", at: w(33, "Maine"), color: "#7aa2d8" }]}>
    <Lbl T={T} at={S(33)} until={S(34)} y={110} color={C.cream}>Defence Scheme No. 1 · the first strike</Lbl>
    <Big T={T} at={w(34, "Hit")} size={60} y={110} italic>Hit hard. Fall back. Burn the bridges.</Big>
    <Big T={T} at={w(34, "British")} size={46} y={880} color={C.cream2}>Hold until the British arrive.</Big>
  </Map>
), 0.3);

// 35–36 · THE SCOUT + THE SURPRISE
add(S(35) - 0.2, S(36) - 0.1, (T) => (
  <>
    <Clips T={T} cuts={[["ford_street", S(35) - 0.2], ["ford_cars2", w(35, "drove")], ["ford_street2", w(35, "plain")], ["ford_statue", w(35, "roads") - 0.2]]} end={S(36)} dim={0.15} />
    <Lbl T={T} at={w(35, "Preston")} until={w(35, "drove")} y={960} color={C.cream}>According to historian Richard Preston</Lbl>
    <Lbl T={T} at={w(35, "plain")} until={S(36)} y={960} color={C.cream}>In plain clothes · 1921–1926</Lbl>
    <Tag T={T} at={S(35)} until={S(36)} top={70}>U.S. street film, 1918 · Ford Educational Library · illustrative</Tag>
  </>
), 0.3);
add(S(36) - 0.1, S(37) - 0.2, (T) => (
  <Map T={T} pr={NA} border={0} crimson={w(36, "Canadian") - 0.3}>
    <Big T={T} at={w(36, "first")} until={w(36, "Canadian") - 0.2} size={68} y={380} italic>The first plan to cross that border…</Big>
    <Big T={T} at={w(36, "Canadian") - 0.15} size={130} y={400} color={C.red}>CANADIAN</Big>
  </Map>
), 0.3);

// 37 · 1928 / 1930
add(S(37) - 0.2, S(38) - 0.2, (T) => (
  <Navy T={T}>
    {T < w(37, "Two") - 0.2 ? <Scheme T={T} at={S(37) - 0.4} stampAt={w(37, "down")} /> : null}
    {T >= w(37, "Two") - 0.3 ? <Doc id="nara002" T={T} a={w(37, "Two") - 0.3} b={S(38)} from={[0.1, 0.0, 0.9, 0.4]} to={[0.15, 0.15, 0.75, 0.33]} stamp={{ at: w(37, "Red"), text: "APPROVED 1930", x: 0.55, y: 0.18 }} /> : null}
  </Navy>
), 0.3);

// 38–40 · THE WORLD CHANGES (1938 · 1939)
add(S(38) - 0.2, S(40) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["dc_whitehouse", S(38) - 0.2], ["dc_capitol", w(39, "Kingston")]]} end={S(40)} dim={0.45} />
    <Lbl T={T} at={w(39, "August")} y={200} color={C.cream}>Aug. 18, 1938 · Queen’s University, Kingston, Ontario</Lbl>
    <Big T={T} at={w(39, "promise")} size={58} y={330} italic>“…the people of the United States will not stand idly by if domination of Canadian soil is threatened by any other empire.”</Big>
    <Lbl T={T} at={w(39, "promise") + 0.5} y={620} color={C.cream2}>Franklin D. Roosevelt</Lbl>
    <Tag T={T} at={S(38)} until={S(40)} top={70}>Washington, D.C., early 1930s · NARA 48-54</Tag>
  </>
), 0.35);
add(S(40) - 0.2, S(41) - 0.2, (T) => (
  <>
    <Clips T={T} cuts={[["rt_ottawa", S(40) - 0.2], ["rt_queen", w(40, "Queen")], ["rt_crowds", w(40, "crowds")], ["rt_king", w(40, "streets")]]} end={S(41)} />
    <Tag T={T} at={S(40)} until={S(41)} top={70}>Royal tour of Canada, May 1939 · Universal Newsreel</Tag>
  </>
), 0.3);

// 41–42 · OGDENSBURG · RAINBOW
add(S(41) - 0.2, S(42) - 0.2, (T) => (
  <Map T={T} pr={NA} pr2={EAST} mv={[S(41), w(41, "Ogdensburg") + 0.3]} border={0} pins={[{ name: "Ogdensburg", at: w(41, "Ogdensburg"), color: C.cream, size: 32 }, { name: "Kingston", at: w(41, "Ogdensburg") + 0.3, color: C.cream2, size: 22, dy: -30 }]}>
    <Lbl T={T} at={w(41, "August")} until={w(41, "joint") - 0.2} y={110} color={C.cream}>Aug. 1940 · Roosevelt and Mackenzie King</Lbl>
    <Big T={T} at={w(41, "joint") - 0.1} until={w(41, "Together") - 0.2} size={58} y={150} italic>Permanent Joint Board on Defence</Big>
    <Big T={T} at={w(41, "Together")} size={110} y={820}>Together.</Big>
  </Map>
), 0.3);
add(S(42) - 0.2, S(43) - 0.2, (T) => {
  const m = ramp(T, w(42, "Rainbow") - 0.2, 1.0, easeIO);
  return (
    <>
      <Clips T={T} cuts={[["d_battleship3", S(42) - 0.2], ["d_battleship2", w(42, "alongside") - 0.6]]} end={S(43)} dim={0.74} />
      <div style={{ position: "absolute", left: 360, top: 360, width: 1200, height: 160, display: "flex" }}>
        {["#d9822b", "#b3261e", "#2d5fa8", "#8c1430", "#c9a227", "#3c8a5a", "#6b4fa0"].map((c, i) => (
          <div key={i} style={{ flex: 1, background: c, opacity: i < 4 ? 1 : m, transform: `scaleY(${i < 4 ? 1 : m})` }} />
        ))}
      </div>
      <Big T={T} at={w(42, "Rainbow")} size={110} y={170}>Rainbow</Big>
      <Big T={T} at={w(42, "alongside")} size={60} y={600} italic>Alongside Britain. <span style={{ color: C.red }}>Not against it.</span></Big>
    </>
  );
}, 0.3);

// 43–44 · DECLASSIFIED · VALUE 3
add(S(43) - 0.2, S(44) - 0.2, (T) => (
  <Doc id="nara120" T={T} a={S(43) - 0.2} b={S(44)} from={[0.4, 0.55, 1.0, 0.95]} to={[0.6, 0.78, 0.98, 0.92]} stamp={{ at: w(43, "declassified"), text: "DECLASSIFIED 1974", x: 0.5, y: 0.6 }} />
), 0.3);
add(S(44) - 0.2, S(45) - 0.2, (T) => (
  <Map T={T} pr={NA} border={0}>
    <Big T={T} at={w(44, "Neither")} until={w(44, "longest") - 0.2} size={66} y={180} italic>Neither was a decision to go to war. Both were real.</Big>
    <Big T={T} at={w(44, "longest")} size={58} y={160} italic>The longest undefended border in the world was, on paper,</Big>
    <Big T={T} at={w(44, "twice") - 0.2} size={130} y={300} color={C.red}>defended twice.</Big>
  </Map>
), 0.4);

// 45 · CLOSE + NEXT
add(S(45) - 0.2, END, (T) => (
  <Navy T={T}>
    <div style={{ position: "absolute", left: 0, top: 200, width: 1920, textAlign: "center", opacity: ramp(T, S(45), 0.5) }}><Star size={60} /></div>
    <Big T={T} at={S(45)} until={w(45, "Next")} size={64} y={300} italic>Every page is public. The footnotes are below.</Big>
    <Lbl T={T} at={w(45, "Next")} y={330} color={C.cream2}>Next on Declassified</Lbl>
    <Big T={T} at={w(45, "hydrogen") - 0.2} size={84} y={400}>America Accidentally Dropped Two H-Bombs on Itself</Big>
  </Navy>
), 0.3);
add(END, V09_TOTAL_SEC, (T) => (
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

export const V09Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V09 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Stack T={T} />
      {silent ? null : <Audio src={staticFile("v09/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V09Silent: React.FC = () => <V09Video silent />;

/** review stills: one per scene, 0.8 s after it opens, plus key moments */
export const V09_LOOK: number[] = (() => {
  const t = L.map((l) => l.a + Math.min(1.6, (l.b - l.a) * 0.4));
  const extra = [w(1, "approved") + 0.6, w(10, "elimination") + 2, w(21, "toxic") + 1.5, w(26, "From") + 2.4, w(27, "overrunning") + 1.2, w(33, "Maine") + 1, w(36, "Canadian") + 0.5, w(44, "twice") + 0.5];
  return [...t, ...extra].filter((x) => x < vo.total).sort((a, b) => a - b);
})();
export const V09Look: React.FC = () => {
  const frame = useCurrentFrame();
  const T = V09_LOOK[Math.min(frame, V09_LOOK.length - 1)];
  return <Stack T={T} />;
};
