// «ذهن‌آباد» kit — dark studio stage, glossy floor with reflections, faceless mannequins (white = others, gold = you),
// one Persian line per idea, small brand mark. Pure SVG, no heavy filters → fast renders.
import React from "react";
import { Easing, continueRender, delayRender, staticFile } from "remotion";

export type V2 = [number, number];
export const W = 1080;
export const H = 1920;
export const FLOOR = 1240; // horizon / floor line (screen y)
export const GOLD = "#F2B33A";
export const GOLD_D = "#B97F14";
export const WHITE = "#ECECEC";
export const WHITE_D = "#9C9C9C";
export const FT = "ZehnText";
export const FB = "ZehnBold";
export const FHW = "ZehnHand";
export const FM = "ZehnMed";

if (typeof window !== "undefined") {
  const h = delayRender("zehn fonts");
  Promise.all(
    ([[FT, "fonts/Vazirmatn-Regular.ttf"], [FB, "fonts/Vazirmatn-Bold.ttf"], [FHW, "fonts/PlaypenSansArabic.ttf"], [FM, "fonts/Vazirmatn-SemiBold.ttf"]] as const).map(([fam, file]) =>
      new FontFace(fam, `url('${staticFile(file)}') format('truetype')`).load().then((ff) => {
        document.fonts.add(ff);
      }),
    ),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
}

// ---------- math ----------
export const EIO = Easing.bezier(0.45, 0, 0.25, 1);
export const EOUT = Easing.bezier(0.16, 0.8, 0.3, 1);
export const EIN = Easing.bezier(0.55, 0, 0.9, 0.45);
export const LIN = (t: number) => t;
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const win = (f: number, a: number, b: number) => cl((f - a) / (b - a));
export function kf(f: number, keys: [number, number][], e: (t: number) => number = EIO): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * e(f1 === f0 ? 1 : (f - f0) / (f1 - f0));
  }
  return keys[keys.length - 1][1];
}
export function ik(a: V2, t: V2, l1: number, l2: number, sgn: number): [V2, V2] {
  const dx = t[0] - a[0];
  const dy = t[1] - a[1];
  let d = Math.hypot(dx, dy);
  const max = (l1 + l2) * 0.999;
  let tt: V2 = t;
  if (d > max) {
    tt = [a[0] + (dx / d) * max, a[1] + (dy / d) * max];
    d = max;
  }
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const base = Math.atan2(dy, dx);
  const ang = base + sgn * Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [[a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1], tt];
}

// ---------- mannequin ----------
export type Pose = {
  hip: V2;
  s?: number;
  lean?: number;
  tilt?: number;
  hands: [V2, V2];
  feet: [V2, V2];
  armB?: [number, number];
  legB?: [number, number];
  gold?: boolean;
  o?: number;
};
const DIM = { torso: 74, neck: 10, head: 21, arm: 50, leg: 58, wT: 30, wL: 13, wA: 11 };

export function standing(x: number, s = 1, f = 0, gold = false, extra?: Partial<Pose>): Pose {
  const breathe = Math.sin(f * 0.11) * 0.8 * s;
  const hip: V2 = [x, FLOOR - DIM.leg * 2 * s * 0.985 + breathe * 0.3];
  const sh: V2 = [x, hip[1] - DIM.torso * s];
  return {
    hip,
    s,
    hands: [
      [x - 14 * s, sh[1] + DIM.arm * 1.92 * s],
      [x + 14 * s, sh[1] + DIM.arm * 1.92 * s],
    ],
    feet: [
      [x - 9 * s, FLOOR],
      [x + 9 * s, FLOOR],
    ],
    armB: [1, -1],
    legB: [1, -1],
    gold,
    ...extra,
  };
}

// walk cycle: phase in cycles, dir ±1
export function walking(x: number, phase: number, dir: number, s = 1, gold = false): Pose {
  const p = phase * Math.PI * 2;
  const stride = 26 * s;
  const lift = 12 * s;
  const hipY = FLOOR - DIM.leg * 2 * s * 0.96 - Math.abs(Math.sin(p)) * 3 * s;
  const foot = (k: number): V2 => {
    const q = p + k * Math.PI;
    return [x + Math.sin(q) * stride * dir, FLOOR - Math.max(0, Math.cos(q)) * lift];
  };
  const shY = hipY - DIM.torso * s;
  const hand = (k: number): V2 => {
    const q = p + (1 - k) * Math.PI;
    return [x + Math.sin(q) * 20 * s * dir, shY + DIM.arm * 1.85 * s];
  };
  return { hip: [x, hipY], s, lean: dir * 0.05, hands: [hand(0), hand(1)], feet: [foot(0), foot(1)], armB: [dir, dir], legB: [-dir, -dir], gold };
}

function limbStroke(pts: V2[], w: number, gold: boolean, key: string) {
  const d = "M" + pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(" L");
  const base = gold ? GOLD : WHITE;
  const dark = gold ? GOLD_D : WHITE_D;
  return (
    <g key={key}>
      <path d={d} stroke={dark} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={base} strokeWidth={w * 0.72} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${-w * 0.13} ${-w * 0.05})`} />
      <path d={d} stroke="#ffffff" strokeOpacity={0.55} strokeWidth={w * 0.22} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${-w * 0.25} ${-w * 0.1})`} />
    </g>
  );
}

export const Mannequin: React.FC<{ p: Pose }> = ({ p }) => {
  const s = p.s ?? 1;
  const lean = p.lean ?? 0;
  const tilt = p.tilt ?? 0;
  const gold = !!p.gold;
  const up = (L: number): V2 => [Math.sin(lean) * L, -Math.cos(lean) * L];
  const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
  const sh = add(p.hip, up(DIM.torso * s));
  const neckTop = add(sh, up(DIM.neck * s));
  const hc: V2 = [neckTop[0] + Math.sin(lean + tilt) * DIM.head * s, neckTop[1] - Math.cos(lean + tilt) * DIM.head * s];
  const ab = p.armB ?? [1, -1];
  const lb = p.legB ?? [1, -1];
  const shL: V2 = add(sh, [-9 * s * Math.cos(lean), -9 * s * Math.sin(lean)]);
  const shR: V2 = add(sh, [9 * s * Math.cos(lean), 9 * s * Math.sin(lean)]);
  const hipL: V2 = [p.hip[0] - 6 * s, p.hip[1]];
  const hipR: V2 = [p.hip[0] + 6 * s, p.hip[1]];
  const arms = p.hands.map((h, i) => [i ? shR : shL, ...ik(i ? shR : shL, h, DIM.arm * s, DIM.arm * s, ab[i])] as V2[]);
  const legs = p.feet.map((ft, i) => [i ? hipR : hipL, ...ik(i ? hipR : hipL, ft, DIM.leg * s, DIM.leg * s, lb[i])] as V2[]);
  const dark = gold ? GOLD_D : WHITE_D;
  const gid = gold ? "headG" : "headW";
  return (
    <g opacity={p.o ?? 1}>
      {/* far limbs first */}
      {limbStroke(legs[1], DIM.wL * s, gold, "l1")}
      {limbStroke(arms[1], DIM.wA * s, gold, "a1")}
      {limbStroke([p.hip, sh], DIM.wT * s, gold, "t")}
      {limbStroke([sh, neckTop], 9 * s, gold, "n")}
      {limbStroke(legs[0], DIM.wL * s, gold, "l0")}
      {limbStroke(arms[0], DIM.wA * s, gold, "a0")}
      <circle cx={hc[0]} cy={hc[1]} r={DIM.head * s} fill={`url(#${gid})`} />
      <circle cx={hc[0]} cy={hc[1]} r={DIM.head * s} fill="none" stroke={dark} strokeOpacity={0.35} strokeWidth={1.2} />
      <ellipse cx={hc[0] - DIM.head * s * 0.35} cy={hc[1] - DIM.head * s * 0.4} rx={DIM.head * s * 0.28} ry={DIM.head * s * 0.18} fill="#fff" opacity={0.35} />
    </g>
  );
};

// ---------- stage ----------
export const StageDefs: React.FC = () => (
  <defs>
    <radialGradient id="headW" cx="35%" cy="30%" r="75%">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.55" stopColor={WHITE} />
      <stop offset="1" stopColor="#8A8A8A" />
    </radialGradient>
    <radialGradient id="headG" cx="35%" cy="30%" r="75%">
      <stop offset="0" stopColor="#FFE3A1" />
      <stop offset="0.55" stopColor={GOLD} />
      <stop offset="1" stopColor="#8E5E06" />
    </radialGradient>
    <radialGradient id="sky" cx="50%" cy="38%" r="70%">
      <stop offset="0" stopColor="#3B3B3E" />
      <stop offset="0.6" stopColor="#1B1B1D" />
      <stop offset="1" stopColor="#0B0B0C" />
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2A2A2C" />
      <stop offset="1" stopColor="#060607" />
    </linearGradient>
    <radialGradient id="pool" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor="#ffffff" stopOpacity={0.13} />
      <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor="#000" stopOpacity={0.75} />
      <stop offset="1" stopColor="#000" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.32} />
      <stop offset="0.35" stopColor="#fff" stopOpacity={0.08} />
      <stop offset="1" stopColor="#fff" stopOpacity={0} />
    </linearGradient>
    <mask id="reflMask" maskUnits="userSpaceOnUse" x={-500} y={FLOOR} width={2100} height={900}>
      <rect x={-500} y={FLOOR} width={2100} height={900} fill="url(#reflFade)" />
    </mask>
    <radialGradient id="vig" cx="50%" cy="45%" r="75%">
      <stop offset="0.5" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.7} />
    </radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={6} />
    </filter>
    <filter id="glowZ" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur in="SourceGraphic" stdDeviation={10} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

export const Backdrop: React.FC<{ pool?: number; poolX?: number }> = ({ pool = 1, poolX = 540 }) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={FLOOR + 400} fill="url(#sky)" />
    <rect x={-400} y={FLOOR} width={W + 800} height={H - FLOOR + 400} fill="url(#floor)" />
    <ellipse cx={poolX} cy={FLOOR + 40} rx={520} ry={90} fill="url(#pool)" opacity={pool} />
    <line x1={-400} y1={FLOOR} x2={W + 400} y2={FLOOR} stroke="#ffffff" strokeOpacity={0.06} strokeWidth={2} />
  </g>
);

// draws children upright + mirrored reflection on the glossy floor + contact shadows
export const OnFloor: React.FC<{ children: React.ReactNode; shadows?: { x: number; w: number; o?: number }[] }> = ({ children, shadows = [] }) => (
  <g>
    <g mask="url(#reflMask)">
      <g transform={`translate(0 ${FLOOR * 2}) scale(1 -1)`}>{children}</g>
    </g>
    {shadows.map((sh, i) => (
      <ellipse key={i} cx={sh.x} cy={FLOOR + 2} rx={sh.w} ry={sh.w * 0.16} fill="url(#shadow)" opacity={sh.o ?? 1} />
    ))}
    {children}
  </g>
);

// floating dust in the light
export const Motes: React.FC<{ f: number; n?: number }> = ({ f, n = 26 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233) * 12543.123;
      const rx = r1 - Math.floor(r1);
      const ry = r2 - Math.floor(r2);
      const x = (rx * W + Math.sin(f * 0.015 + i) * 24 + f * 0.12) % W;
      const y = ((ry * FLOOR - f * (0.12 + rx * 0.2)) % FLOOR + FLOOR) % FLOOR;
      return <circle key={i} cx={x} cy={y} r={0.8 + ry * 1.6} fill="#fff" opacity={0.06 + rx * 0.16} />;
    })}
  </g>
);

// Persian line: words rise in one by one; `gold` = indices of gold words
export const Line: React.FC<{ f: number; at: number; text: string; y: number; size?: number; gold?: number[]; out?: number; bold?: boolean; x?: number }> = ({
  f,
  at,
  text,
  y,
  size = 46,
  gold = [],
  out,
  bold,
  x = 540,
}) => {
  const words = text.split(" ");
  const fadeOut = out ? 1 - win(f, out, out + 10) : 1;
  if (f < at || fadeOut <= 0) return null;
  return (
    <text x={x} y={y} textAnchor="middle" direction="rtl" fontFamily={bold ? FB : FT} fontSize={size} fill="#EDEDED" opacity={fadeOut}>
      {words.map((w, i) => {
        const k = EOUT(win(f, at + i * 4, at + i * 4 + 12));
        return (
          <tspan key={i} fill={gold.includes(i) ? GOLD : "#EDEDED"} opacity={k} dy={0}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </tspan>
        );
      })}
    </text>
  );
};

// brand mark: small house outline with a gold roof + name
export const Mark: React.FC<{ name?: string; y?: number; o?: number }> = ({ name = "ذهن‌آباد", y = 1600, o = 0.85 }) => (
  <g opacity={o} transform={`translate(540 ${y})`}>
    <path d="M-22 -8 L0 -30 L22 -8" stroke={GOLD} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-15 -12 L-15 10 L15 10 L15 -12" stroke="#D8D8D8" strokeWidth={3} fill="none" strokeLinejoin="round" />
    <text x={0} y={52} textAnchor="middle" direction="rtl" fontFamily={FB} fontSize={26} fill="#CFCFCF" letterSpacing={1}>
      {name}
    </text>
  </g>
);

// joints, for props and riders
export function joints(p: Pose) {
  const s = p.s ?? 1;
  const lean = p.lean ?? 0;
  const tilt = p.tilt ?? 0;
  const sh: V2 = [p.hip[0] + Math.sin(lean) * DIM.torso * s, p.hip[1] - Math.cos(lean) * DIM.torso * s];
  const nk: V2 = [sh[0] + Math.sin(lean) * DIM.neck * s, sh[1] - Math.cos(lean) * DIM.neck * s];
  const head: V2 = [nk[0] + Math.sin(lean + tilt) * DIM.head * s, nk[1] - Math.cos(lean + tilt) * DIM.head * s];
  return { sh, head, headR: DIM.head * s, legLen: DIM.leg * 2 * s, torso: DIM.torso * s };
}

// run cycle (faster, longer stride, pumping arms)
export function running(x: number, phase: number, dir: number, s = 1, gold = false): Pose {
  const p = phase * Math.PI * 2;
  const stride = 44 * s;
  const lift = 30 * s;
  const hipY = FLOOR - DIM.leg * 2 * s * 0.9 - Math.abs(Math.sin(p)) * 8 * s;
  const lean = dir * 0.28;
  const foot = (k: number): V2 => {
    const q = p + k * Math.PI;
    return [x + Math.sin(q) * stride * dir + dir * 6 * s, FLOOR - Math.max(0, Math.cos(q)) * lift];
  };
  const shX = x + Math.sin(lean) * DIM.torso * s;
  const shY = hipY - Math.cos(lean) * DIM.torso * s;
  const hand = (k: number): V2 => {
    const q = p + (1 - k) * Math.PI;
    return [shX + Math.sin(q) * 46 * s * dir, shY + 60 * s - Math.cos(q) * 18 * s];
  };
  return { hip: [x, hipY], s, lean, hands: [hand(0), hand(1)], feet: [foot(0), foot(1)], armB: [dir, dir], legB: [-dir, -dir], gold };
}

// full 2D skeleton (same math as <Mannequin>) — feeds the 3D rig
export function skeleton(p: Pose) {
  const s = p.s ?? 1;
  const lean = p.lean ?? 0;
  const tilt = p.tilt ?? 0;
  const up = (L: number): V2 => [Math.sin(lean) * L, -Math.cos(lean) * L];
  const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
  const sh = add(p.hip, up(DIM.torso * s));
  const neckTop = add(sh, up(DIM.neck * s));
  const head: V2 = [neckTop[0] + Math.sin(lean + tilt) * DIM.head * s, neckTop[1] - Math.cos(lean + tilt) * DIM.head * s];
  const ab = p.armB ?? [1, -1];
  const lb = p.legB ?? [1, -1];
  const sho: [V2, V2] = [add(sh, [-9 * s * Math.cos(lean), -9 * s * Math.sin(lean)]), add(sh, [9 * s * Math.cos(lean), 9 * s * Math.sin(lean)])];
  const hips: [V2, V2] = [
    [p.hip[0] - 6 * s, p.hip[1]],
    [p.hip[0] + 6 * s, p.hip[1]],
  ];
  const arms = p.hands.map((h, i) => ik(sho[i], h, DIM.arm * s, DIM.arm * s, ab[i]));
  const legs = p.feet.map((ft, i) => ik(hips[i], ft, DIM.leg * s, DIM.leg * s, lb[i]));
  return { hip: p.hip, sh, neckTop, head, sho, hips, elbows: [arms[0][0], arms[1][0]] as [V2, V2], hands: [arms[0][1], arms[1][1]] as [V2, V2], knees: [legs[0][0], legs[1][0]] as [V2, V2], feet: [legs[0][1], legs[1][1]] as [V2, V2], lean };
}

// ---------- flat stick figure (the reel language: round-cap thick strokes, solid head with a gap, two-tone torso) ----------
export const FLAT = { y: "#F4C21B", yD: "#D9A90E", w: "#F2F2F2", wD: "#CFCFCF" };
export const FlatFigure: React.FC<{ p: Pose; limbs: "y" | "w"; o?: number; facing?: number }> = ({ p, limbs, o = 1, facing = 1 }) => {
  const k = skeleton(p);
  const s = p.s ?? 1;
  const r = 21 * s; // head radius
  const wl = 15 * s; // limb width
  const wt = 25 * s; // torso width
  const near = limbs === "y" ? FLAT.y : FLAT.w;
  const far = limbs === "y" ? FLAT.yD : FLAT.wD;
  const line = (a: V2[], c: string, w: number, key: string) => (
    <path key={key} d={"M" + a.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join(" L")} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  // torso from hip to shoulder; back half yellow
  const sp: V2 = [k.sh[0] - k.hip[0], k.sh[1] - k.hip[1]];
  const L = Math.hypot(sp[0], sp[1]) || 1;
  const n: V2 = [(-sp[1] / L) * -facing, (sp[0] / L) * -facing]; // points to the back
  const off = (q: V2, d: number): V2 => [q[0] + n[0] * d, q[1] + n[1] * d];
  const hipT: V2 = [k.hip[0] + (sp[0] / L) * 4 * s, k.hip[1] + (sp[1] / L) * 4 * s];
  const shT: V2 = [k.sh[0] - (sp[0] / L) * 3 * s, k.sh[1] - (sp[1] / L) * 3 * s];
  // head sits just off the shoulders with a small gap
  const hd: V2 = [k.sh[0] + (sp[0] / L) * (r + 9 * s) + Math.sin((p.tilt ?? 0)) * 4 * s, k.sh[1] + (sp[1] / L) * (r + 9 * s)];
  return (
    <g opacity={o}>
      {line([k.hips[1], k.knees[1], k.feet[1]], far, wl, "lf")}
      {line([k.sho[1], k.elbows[1], k.hands[1]], far, wl * 0.92, "af")}
      {line([hipT, shT], FLAT.w, wt, "t")}
      {line([off(hipT, wt * 0.26), off(shT, wt * 0.26)], FLAT.y, wt * 0.48, "t2")}
      {line([k.hips[0], k.knees[0], k.feet[0]], near, wl, "ln")}
      {line([k.sho[0], k.elbows[0], k.hands[0]], near, wl * 0.92, "an")}
      <circle cx={hd[0]} cy={hd[1]} r={r} fill={FLAT.w} />
    </g>
  );
};
