// V27 · «بادگیر» — نمونه‌ی تستی کارتون اکسپلینر عمودی (ژانر «چرا فلان چیز این‌طوریه؟»).
// ۱۰۸۰×۱۹۲۰، ۳۰fps، ۲۱ث، بی‌نریشن: زیرنویس درشت + موزیک + فولی. همه‌چیز کد است (SVG)؛ کاراکتر «اوستا» طراحی خودمان.
import React from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";

export const V27_FPS = 30;
export const V27_FRAMES = 630;
export const V27_LOOK = [2, 40, 90, 104, 118, 160, 200, 240, 270, 300, 340, 395, 430, 470, 500, 512, 540, 600];

const FC = "V27Black";
if (typeof window !== "undefined") {
  const h = delayRender("v27 font");
  new FontFace(FC, `url('${staticFile("fonts/Vazirmatn-Black.ttf")}') format('truetype')`)
    .load()
    .then((ff) => {
      document.fonts.add(ff);
      continueRender(h);
    })
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
}

// ---------- math ----------
type V2 = [number, number];
const EIO = Easing.bezier(0.45, 0, 0.25, 1);
const EOUT = Easing.bezier(0.16, 0.8, 0.3, 1);
const EBACK = Easing.bezier(0.3, 1.6, 0.5, 1);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (f: number, a: number, b: number) => cl((f - a) / (b - a));
function kf(f: number, keys: [number, number][], e: (t: number) => number = EIO): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * e(f1 === f0 ? 1 : (f - f0) / (f1 - f0));
  }
  return keys[keys.length - 1][1];
}
function hex(c: string): number[] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number): string {
  const A = hex(a);
  const B = hex(b);
  return "#" + A.map((v, i) => Math.round(lerp(v, B[i], cl(t))).toString(16).padStart(2, "0")).join("");
}
const pts = (p: V2[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
function bez(p0: V2, p1: V2, p2: V2, p3: V2, n = 24): V2[] {
  const out: V2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}
type Route = { p: V2[]; c: number[]; L: number };
function route(segs: V2[][]): Route {
  const p: V2[] = [];
  segs.forEach((s, i) => p.push(...(i ? s.slice(1) : s)));
  const c = [0];
  for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return { p, c, L: c[c.length - 1] };
}
function at(r: Route, s: number): V2 {
  s = cl(s, 0, r.L);
  let i = 1;
  while (i < r.c.length - 1 && r.c[i] < s) i++;
  const t = (s - r.c[i - 1]) / (r.c[i] - r.c[i - 1] || 1);
  return [lerp(r.p[i - 1][0], r.p[i][0], t), lerp(r.p[i - 1][1], r.p[i][1], t)];
}
function sub(r: Route, s0: number, s1: number): V2[] {
  s0 = cl(s0, 0, r.L);
  s1 = cl(s1, 0, r.L);
  if (s1 <= s0) return [];
  const out: V2[] = [at(r, s0)];
  for (let i = 0; i < r.p.length; i++) if (r.c[i] > s0 && r.c[i] < s1) out.push(r.p[i]);
  out.push(at(r, s1));
  return out;
}

// ---------- palette ----------
const INK = "#2A1A10";
const RED = "#F0483A";
const BLUE = "#4FCBF5";
const YEL = "#FFD23F";
const MUD = { hi: "#F2CB92", mid: "#DDA466", lo: "#B97A44", deep: "#8A5531" };

// ---------- shared defs ----------
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="skin" cx="38%" cy="30%" r="75%">
      <stop offset="0" stopColor="#FFE3C4" />
      <stop offset="0.55" stopColor="#F3C291" />
      <stop offset="1" stopColor="#D08E5C" />
    </radialGradient>
    <linearGradient id="robe" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5B3A22" />
      <stop offset="0.6" stopColor="#7C5232" />
      <stop offset="1" stopColor="#996641" />
    </linearGradient>
    <linearGradient id="felt" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#B08A62" />
      <stop offset="1" stopColor="#6A4B33" />
    </linearGradient>
    <linearGradient id="stache" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#D9D3C8" />
    </linearGradient>
    <linearGradient id="wallF" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={MUD.mid} />
      <stop offset="1" stopColor={MUD.lo} />
    </linearGradient>
    <linearGradient id="wallS" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={MUD.deep} />
      <stop offset="1" stopColor={MUD.lo} />
    </linearGradient>
    <radialGradient id="dome" cx="62%" cy="25%" r="85%">
      <stop offset="0" stopColor="#F8D9A8" />
      <stop offset="0.5" stopColor={MUD.mid} />
      <stop offset="1" stopColor={MUD.deep} />
    </radialGradient>
    <linearGradient id="slit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1E120A" />
      <stop offset="1" stopColor="#4A2D18" />
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7FE3F0" />
      <stop offset="1" stopColor="#1F8FA8" />
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
      <stop offset="1" stopColor="#D8E6EE" stopOpacity="0.95" />
    </linearGradient>
    <radialGradient id="vig" cx="50%" cy="48%" r="75%">
      <stop offset="0.6" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#1A0C04" stopOpacity="0.45" />
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF6DD" stopOpacity="0.55" />
      <stop offset="1" stopColor="#FFF6DD" stopOpacity="0" />
    </linearGradient>
    <pattern id="brick" width="60" height="30" patternUnits="userSpaceOnUse">
      <path d="M0 29.5 H60 M30 0 V15 M0 15 H60 M0 15 V30 M60 15 V30" stroke="#7A4A28" strokeWidth="2" opacity="0.28" fill="none" />
    </pattern>
    <pattern id="hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="22" height="22" fill="#9A6236" />
      <path d="M0 0 V22" stroke="#7B4A27" strokeWidth="7" />
    </pattern>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    <filter id="mbY" x="-5%" y="-20%" width="110%" height="140%">
      <feGaussianBlur stdDeviation="0 22" />
    </filter>
    <filter id="mbX" x="-20%" y="-5%" width="140%" height="110%">
      <feGaussianBlur stdDeviation="26 0" />
    </filter>
    <filter id="mbZ" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
  </defs>
);

// ---------- character: «اوستا» ----------
type Eyes = "o" | "c" | "w" | "h" | "b";
type Mouth = "s" | "g" | "o" | "f" | "k";
export type Pose = {
  la1: number;
  la2: number;
  ra1: number;
  ra2: number;
  tilt: number;
  eyes: Eyes;
  brow: number;
  mouth: Mouth;
  sweat: number;
  fan: boolean;
  point: "l" | "r" | "";
  lx: number;
  ly: number;
  bob: number;
  sq: number;
};
export const BASE: Pose = { la1: 12, la2: 8, ra1: 12, ra2: 8, tilt: 0, eyes: "o", brow: 0, mouth: "s", sweat: 0, fan: false, point: "", lx: 0, ly: 0, bob: 0, sq: 0 };

function armPts(side: number, a1: number, a2: number): [V2, V2, V2] {
  const S: V2 = [side * 88, -392];
  const r = Math.PI / 180;
  const E: V2 = [S[0] + side * Math.sin(a1 * r) * 128, S[1] + Math.cos(a1 * r) * 128];
  const W: V2 = [E[0] + side * Math.sin((a1 + a2) * r) * 118, E[1] + Math.cos((a1 + a2) * r) * 118];
  return [S, E, W];
}

const Arm: React.FC<{ side: number; a1: number; a2: number; point: boolean; fan: number | null }> = ({ side, a1, a2, point, fan }) => {
  const [S, E, W] = armPts(side, a1, a2);
  const d = `M${S[0]} ${S[1]} L${E[0]} ${E[1]} L${W[0]} ${W[1]}`;
  const r = Math.PI / 180;
  const dir: V2 = [side * Math.sin((a1 + a2) * r), Math.cos((a1 + a2) * r)];
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke="#7C5232" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${S[0] + 6} ${S[1] + 6} L${E[0] + 6} ${E[1]}`} stroke="#5B3A22" strokeWidth={12} strokeLinecap="round" opacity={0.5} fill="none" />
      {fan !== null && false && (
        <g transform={`translate(${W[0]} ${W[1]}) rotate(${fan})`}>
          <path d="M0 0 L0 -70" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M0 0 L0 -70" stroke="#8C5A2B" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={0} cy={-140} rx={78} ry={74} fill="#E7C27E" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M0 -140 L${Math.cos((i / 9) * Math.PI * 2) * 74} ${-140 + Math.sin((i / 9) * Math.PI * 2) * 70}`} stroke="#B98B47" strokeWidth={4} />
          ))}
          <ellipse cx={0} cy={-140} rx={60} ry={56} fill="none" stroke="#C99B55" strokeWidth={5} />
          <circle cx={0} cy={-140} r={10} fill="#9B3B2A" />
        </g>
      )}
      {point && (
        <g>
          <path d={`M${W[0]} ${W[1]} l${dir[0] * 52} ${dir[1] * 52}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d={`M${W[0]} ${W[1]} l${dir[0] * 52} ${dir[1] * 52}`} stroke="#F3C291" strokeWidth={13} strokeLinecap="round" />
        </g>
      )}
      <circle cx={W[0]} cy={W[1]} r={30} fill="url(#skin)" stroke={INK} strokeWidth={7} />
      <path d={`M${W[0] - side * 12} ${W[1] - 18} q${side * 8} 10 0 22`} stroke="#C4875A" strokeWidth={4} fill="none" />
    </g>
  );
};

const Fan: React.FC<{ W: V2; rot: number }> = ({ W, rot }) => (
  <g transform={`translate(${W[0]} ${W[1]}) rotate(${rot})`}>
    <path d="M0 0 L0 -70" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <path d="M0 0 L0 -70" stroke="#8C5A2B" strokeWidth={8} strokeLinecap="round" />
    <ellipse cx={0} cy={-140} rx={80} ry={76} fill="#E7C27E" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M0 -140 L${Math.cos((i / 12) * Math.PI * 2) * 76} ${-140 + Math.sin((i / 12) * Math.PI * 2) * 72}`} stroke="#B98B47" strokeWidth={4} />
    ))}
    <ellipse cx={0} cy={-140} rx={62} ry={58} fill="none" stroke="#C99B55" strokeWidth={5} />
    <ellipse cx={0} cy={-140} rx={80} ry={76} fill="#fff" opacity={0.12} />
    <circle cx={0} cy={-140} r={11} fill="#9B3B2A" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={0} r={30} fill="url(#skin)" stroke={INK} strokeWidth={7} />
  </g>
);

const EyeG: React.FC<{ x: number; e: Eyes; lx: number; ly: number }> = ({ x, e, lx, ly }) => {
  if (e === "c") return <path d={`M${x - 20} -6 Q${x} -22 ${x + 20} -6`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
  if (e === "h") return <path d={`M${x - 20} 2 Q${x} -20 ${x + 20} 2`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
  if (e === "b") return <path d={`M${x - 17} -8 L${x + 17} -8`} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  if (e === "w")
    return (
      <g>
        <ellipse cx={x} cy={-10} rx={27} ry={31} fill="#fff" stroke={INK} strokeWidth={6} />
        <ellipse cx={x + lx * 1.4} cy={-8 + ly} rx={11} ry={13} fill={INK} />
        <circle cx={x + lx * 1.4 + 4} cy={-13 + ly} r={4} fill="#fff" />
      </g>
    );
  return (
    <g>
      <ellipse cx={x + lx} cy={-8 + ly} rx={13} ry={18} fill={INK} />
      <circle cx={x + lx + 4} cy={-14 + ly} r={5} fill="#fff" />
    </g>
  );
};

const MouthG: React.FC<{ m: Mouth }> = ({ m }) => {
  if (m === "o")
    return (
      <g>
        <ellipse cx={0} cy={104} rx={19} ry={24} fill="#4A1B12" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={114} rx={11} ry={8} fill="#D9645A" />
      </g>
    );
  if (m === "g")
    return (
      <g>
        <path d="M-40 86 Q0 92 40 86 Q34 128 0 130 Q-34 128 -40 86 Z" fill="#4A1B12" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-30 89 Q0 94 30 89 L28 99 Q0 102 -28 99 Z" fill="#fff" />
        <ellipse cx={0} cy={119} rx={16} ry={7} fill="#D9645A" />
      </g>
    );
  if (m === "f") return <path d="M-22 96 L22 96" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  if (m === "k") return <path d="M-24 98 Q6 106 30 88" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  return <path d="M-30 90 Q0 114 30 90" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
};

const Head: React.FC<{ p: Pose; f: number }> = ({ p, f }) => {
  const b = p.brow;
  const browY = -54 - Math.max(0, b) * 14;
  return (
    <g>
      {/* ears */}
      <circle cx={-118} cy={8} r={26} fill="url(#skin)" stroke={INK} strokeWidth={7} />
      <circle cx={118} cy={8} r={26} fill="url(#skin)" stroke={INK} strokeWidth={7} />
      <path d="M-122 0 q8 8 0 18 M122 0 q-8 8 0 18" stroke="#C4875A" strokeWidth={5} fill="none" />
      {/* head */}
      <circle cx={0} cy={0} r={124} fill="url(#skin)" stroke={INK} strokeWidth={8} />
      <ellipse cx={-42} cy={-52} rx={34} ry={20} fill="#fff" opacity={0.22} transform="rotate(-25 -42 -52)" />
      {/* cheeks */}
      <ellipse cx={-74} cy={36} rx={24} ry={14} fill="#E8796A" opacity={0.35} />
      <ellipse cx={74} cy={36} rx={24} ry={14} fill="#E8796A" opacity={0.35} />
      <EyeG x={-44} e={p.eyes} lx={p.lx} ly={p.ly} />
      <EyeG x={44} e={p.eyes} lx={p.lx} ly={p.ly} />
      {/* brows: bushy white */}
      {[-1, 1].map((s) => {
        const inner = browY + (b < 0 ? 12 * -b : -6 * Math.max(0, b));
        const outer = browY + (b < 0 ? -4 * -b : 0);
        const d = `M${s * 18} ${inner} Q${s * 42} ${browY - 12} ${s * 70} ${outer}`;
        return (
          <g key={s}>
            <path d={d} stroke={INK} strokeWidth={24} strokeLinecap="round" fill="none" />
            <path d={d} stroke="#F7F3EA" strokeWidth={14} strokeLinecap="round" fill="none" />
          </g>
        );
      })}
      {/* nose */}
      <ellipse cx={0} cy={30} rx={24} ry={20} fill="#E3A574" stroke={INK} strokeWidth={6} />
      <ellipse cx={-7} cy={23} rx={8} ry={5} fill="#fff" opacity={0.35} />
      <MouthG m={p.mouth} />
      {/* moustache */}
      <path
        d="M0 50 C-30 34 -74 34 -100 56 C-118 72 -104 96 -82 86 C-60 76 -30 82 0 68 C30 82 60 76 82 86 C104 96 118 72 100 56 C74 34 30 34 0 50 Z"
        fill="url(#stache)"
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
        transform={`rotate(${Math.sin(f * 0.35) * (p.mouth === "g" ? 2 : 0)})`}
      />
      <path d="M-40 52 q-10 10 -24 12 M40 52 q10 10 24 12" stroke="#C9C1B4" strokeWidth={4} fill="none" />
      {/* felt cap */}
      <path d="M-120 -60 C-124 -184 124 -184 120 -60 Q0 -42 -120 -60 Z" fill="url(#felt)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-116 -78 Q0 -60 116 -78" stroke="#4E3524" strokeWidth={7} fill="none" />
      <path d="M-60 -150 Q-20 -168 30 -158" stroke="#fff" strokeWidth={8} opacity={0.18} fill="none" strokeLinecap="round" />
      {/* sweat */}
      {p.sweat > 0.01 &&
        [0, 1, 2].map((i) => {
          const ph = ((f * 0.045 + i * 0.37) % 1);
          const x = [-134, 128, -96][i];
          const y = -40 + ph * 90;
          return (
            <path
              key={i}
              d={`M${x} ${y - 22} Q${x + 13} ${y} ${x} ${y + 6} Q${x - 13} ${y} ${x} ${y - 22} Z`}
              fill="#BFEFFF"
              stroke={INK}
              strokeWidth={4}
              opacity={p.sweat * (1 - ph * 0.6)}
            />
          );
        })}
    </g>
  );
};

export const Man: React.FC<{ x: number; y: number; s: number; p: Pose; f: number; flip?: boolean }> = ({ x, y, s, p, f, flip }) => {
  const breathe = Math.sin(f * 0.12) * 0.012;
  const sx = s * (1 + p.sq * 0.06);
  const sy = s * (1 - p.sq * 0.06 + breathe);
  const fanAng = p.fan ? -34 + Math.sin(f * 0.9) * 18 : null;
  const ra2 = p.fan ? p.ra2 + Math.sin(f * 0.9) * 10 : p.ra2;
  return (
    <g transform={`translate(${x} ${y + p.bob}) scale(${flip ? -sx : sx} ${sy})`}>
      <ellipse cx={0} cy={0} rx={190} ry={30} fill="#000" opacity={0.22} />
      {/* legs + shoes */}
      <rect x={-64} y={-60} width={44} height={52} rx={10} fill="#3B302A" stroke={INK} strokeWidth={6} />
      <rect x={20} y={-60} width={44} height={52} rx={10} fill="#3B302A" stroke={INK} strokeWidth={6} />
      <path d="M-20 -14 Q-50 -32 -90 -16 Q-100 2 -60 4 L-20 2 Z" fill="#4A2A18" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M20 -14 Q50 -32 90 -16 Q100 2 60 4 L20 2 Z" fill="#4A2A18" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* robe */}
      <path d="M-92 -408 Q-140 -250 -156 -54 Q0 -28 156 -54 Q140 -250 92 -408 Q0 -432 -92 -408 Z" fill="url(#robe)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-30 -404 L-26 -46 Q0 -40 26 -46 L30 -404 Q0 -396 -30 -404 Z" fill="#F4EEE2" stroke={INK} strokeWidth={6} />
      <path d="M-30 -404 L0 -330 L30 -404" fill="none" stroke={INK} strokeWidth={6} />
      <path d="M-128 -262 Q0 -238 128 -262 L132 -222 Q0 -198 -132 -222 Z" fill="#9B3B2A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-90 -180 Q-100 -120 -110 -70 M70 -200 Q84 -130 96 -66" stroke="#4A2E1A" strokeWidth={6} fill="none" opacity={0.6} />
      <Arm side={-1} a1={p.la1} a2={p.la2} point={p.point === "l"} fan={null} />
      <Arm side={1} a1={p.ra1} a2={ra2} point={p.point === "r"} fan={fanAng} />
      <g transform={`translate(0 -540) rotate(${p.tilt})`}>
        <Head p={p} f={f} />
      </g>
      {fanAng !== null && <Fan W={armPts(1, p.ra1, ra2)[2]} rot={fanAng} />}
    </g>
  );
};

export function blink(f: number, e: Eyes): Eyes {
  if (e !== "o") return e;
  const k = f % 74;
  return k < 4 ? "b" : e;
}

// ---------- world pieces ----------
const Block: React.FC<{ x: number; y: number; w: number; h: number; d?: number; seed?: number }> = ({ x, y, w, h, d = 18, seed = 1 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="url(#wallF)" />
    <rect x={x} y={y} width={w} height={h} fill="url(#brick)" opacity={0.6} />
    <rect x={x - 4} y={y - d} width={w + 8} height={d} fill={MUD.hi} />
    <rect x={x - 4} y={y} width={w + 8} height={7} fill={MUD.deep} opacity={0.35} />
    {random(seed) > 0.4 && <rect x={x + w * (0.2 + random(seed + 1) * 0.5)} y={y + h * 0.3} width={22} height={34} rx={11} fill="url(#slit)" />}
    <rect x={x} y={y} width={Math.min(26, w * 0.18)} height={h} fill={MUD.deep} opacity={0.35} />
  </g>
);

const Dome: React.FC<{ x: number; y: number; rx: number; ry: number }> = ({ x, y, rx, ry }) => (
  <g>
    <rect x={x - rx * 1.05} y={y - 10} width={rx * 2.1} height={ry * 0.35 + 10} fill="url(#wallF)" />
    <path d={`M${x - rx} ${y} A${rx} ${ry} 0 0 1 ${x + rx} ${y} Z`} fill="url(#dome)" />
    <path d={`M${x - rx * 0.55} ${y - ry * 0.6} A${rx * 0.7} ${ry * 0.6} 0 0 1 ${x + rx * 0.1} ${y - ry * 0.95}`} stroke="#fff" strokeWidth={rx * 0.06} opacity={0.25} fill="none" strokeLinecap="round" />
  </g>
);

const Tower: React.FC<{ x: number; y: number; w: number; h: number; n?: number }> = ({ x, y, w, h, n = 4 }) => {
  const top = y - h;
  const side = w * 0.22;
  const slitH = h * 0.24;
  return (
    <g>
      <path d={`M${x - w / 2 - side} ${top + 14} L${x - w / 2} ${top + 6} L${x - w / 2} ${y} L${x - w / 2 - side} ${y} Z`} fill="url(#wallS)" />
      <rect x={x - w / 2} y={top + 6} width={w} height={h - 6} fill="url(#wallF)" />
      <rect x={x - w / 2} y={top + 6} width={w} height={h - 6} fill="url(#brick)" opacity={0.7} />
      {Array.from({ length: n }).map((_, i) => {
        const sw = (w * 0.72) / n;
        const sx = x - w * 0.36 + i * sw + sw * 0.18;
        return <path key={i} d={`M${sx} ${top + 30 + slitH} V${top + 40} Q${sx + sw * 0.32} ${top + 22} ${sx + sw * 0.64} ${top + 40} V${top + 30 + slitH} Z`} fill="url(#slit)" />;
      })}
      <rect x={x - w / 2 - side - 8} y={top - 6} width={w + side + 16} height={16} fill={MUD.hi} />
      <rect x={x - w / 2 - side - 8} y={top + 10} width={w + side + 16} height={5} fill={MUD.deep} opacity={0.5} />
      {[0.5, 0.7, 0.88].map((k, i) => (
        <g key={i}>
          <rect x={x + w / 2 - 2} y={top + h * k} width={w * 0.14} height={w * 0.07} rx={3} fill="#6B4223" />
          <rect x={x - w / 2 - side - w * 0.12} y={top + h * k + 6} width={w * 0.13} height={w * 0.07} rx={3} fill="#5A361C" />
        </g>
      ))}
    </g>
  );
};

const Sun: React.FC<{ x: number; y: number; r: number; f: number; c?: string; glow?: string }> = ({ x, y, r, f, c = "#FFF4C2", glow = "#FFE08A" }) => (
  <g>
    <circle cx={x} cy={y} r={r * 4.2} fill={glow} opacity={0.22} filter="url(#soft)" />
    <circle cx={x} cy={y} r={r * 2.2} fill={glow} opacity={0.35} filter="url(#soft)" />
    <g transform={`rotate(${f * 0.4} ${x} ${y})`} opacity={0.18}>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${x} ${y} L${x + Math.cos((i / 12) * 6.283 - 0.08) * r * 6} ${y + Math.sin((i / 12) * 6.283 - 0.08) * r * 6} L${x + Math.cos((i / 12) * 6.283 + 0.08) * r * 6} ${y + Math.sin((i / 12) * 6.283 + 0.08) * r * 6} Z`} fill="#FFF8DA" />
      ))}
    </g>
    <circle cx={x} cy={y} r={r * (1 + Math.sin(f * 0.15) * 0.03)} fill={c} />
  </g>
);

const Heat: React.FC<{ f: number; y0: number; y1: number; o?: number }> = ({ f, y0, y1, o = 0.22 }) => (
  <g opacity={o}>
    {[90, 260, 430, 640, 820, 990].map((x, i) => {
      const p: V2[] = [];
      for (let y = y1; y >= y0; y -= 14) p.push([x + Math.sin(y * 0.03 + f * 0.25 + i) * 10, y - ((f * 3 + i * 40) % 60)]);
      return <polyline key={i} points={pts(p)} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

// ---------- scenes ----------
// S1 + S6: rooftops of Yazd. gold = 0 noon, 1 golden hour.
const Rooftops: React.FC<{ f: number; gold: number; px: number }> = ({ f, gold, px }) => {
  const skyT = mix("#5FB4E8", "#3D4F9E", gold);
  const skyM = mix("#A9D9F2", "#F08A5B", gold);
  const skyB = mix("#FCE8BE", "#FFD08C", gold);
  const sunY = lerp(250, 900, gold);
  return (
    <g>
      <defs>
        <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyT} />
          <stop offset="0.5" stopColor={skyM} />
          <stop offset="1" stopColor={skyB} />
        </linearGradient>
        <linearGradient id="haze1" x1="0" y1="560" x2="0" y2="1000" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={skyB} stopOpacity="0" />
          <stop offset="1" stopColor={skyB} stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-400} width={1480} height={2600} fill="url(#sky1)" />
      <Sun x={820 - px * 0.1} y={sunY} r={gold ? 110 : 82} f={f} c={mix("#FFF7D1", "#FFB45E", gold)} glow={mix("#FFE08A", "#FF8A4A", gold)} />
      {/* far skyline */}
      <g transform={`translate(${-px * 0.3} 0)`}>
        {[-120, 30, 200, 360, 520, 690, 860, 1010, 1160].map((x, i) => (
          <Block key={i} x={x} y={1010 - 90 - random(i + 3) * 120} w={130 + random(i + 9) * 70} h={400} d={12} seed={i + 20} />
        ))}
        <Dome x={300} y={905} rx={90} ry={80} />
        <Dome x={760} y={930} rx={70} ry={60} />
        <Tower x={110} y={960} w={58} h={330} n={3} />
        <Tower x={470} y={930} w={50} h={290} n={3} />
        <Tower x={640} y={950} w={64} h={380} n={3} />
        <Tower x={960} y={940} w={54} h={310} n={3} />
        <rect x={-200} y={500} width={1600} height={900} fill="url(#haze1)" />
      </g>
      <Heat f={f} y0={640} y1={1140} o={0.2 * (1 - gold)} />
      {/* mid layer */}
      <g transform={`translate(${-px * 0.6} 0)`}>
        <Block x={-60} y={1060} w={320} h={300} seed={4} />
        <Tower x={150} y={1070} w={124} h={560} n={4} />
        <Block x={330} y={1100} w={260} h={300} seed={7} />
        <Dome x={860} y={1080} rx={160} ry={140} />
        <Block x={620} y={1120} w={170} h={300} seed={11} />
        <Tower x={1040} y={1110} w={90} h={360} n={3} />
      </g>
      {/* our roof: parapet + floor */}
      <g transform={`translate(${-px} 0)`}>
        <rect x={-200} y={1196} width={1500} height={60} fill="url(#wallF)" />
        <rect x={-200} y={1186} width={1500} height={16} fill={MUD.hi} />
        <rect x={-200} y={1256} width={1500} height={700} fill={MUD.hi} />
        <rect x={-200} y={1256} width={1500} height={40} fill={MUD.lo} opacity={0.45} />
        {Array.from({ length: 26 }).map((_, i) => (
          <ellipse key={i} cx={-150 + random(i + 70) * 1400} cy={1320 + random(i + 90) * 560} rx={6 + random(i) * 10} ry={3 + random(i) * 4} fill={MUD.lo} opacity={0.35} />
        ))}
      </g>
      {/* time grade */}
      <rect x={-200} y={-400} width={1480} height={2600} fill="#FF7A3C" opacity={0.22 * gold} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

export const Thermo: React.FC<{ x: number; y: number; h: number; level: number; hot: number; shake: number; f: number; s?: number }> = ({ x, y, h, level, hot, shake, f, s = 1 }) => {
  const c = mix("#4FB7F5", RED, hot);
  const dx = Math.sin(f * 2.1) * shake * 7;
  return (
    <g transform={`translate(${x + dx} ${y}) scale(${s}) rotate(${Math.sin(f * 1.7) * shake * 3})`}>
      <rect x={-34} y={-h} width={68} height={h} rx={34} fill="url(#glass)" stroke={INK} strokeWidth={8} />
      <rect x={-13} y={-h * level + 10} width={26} height={h * level} rx={13} fill={c} />
      <circle cx={0} cy={18} r={52} fill={c} stroke={INK} strokeWidth={8} />
      <circle cx={-16} cy={4} r={13} fill="#fff" opacity={0.5} />
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M18 ${-h + 40 + i * ((h - 80) / 5)} h16`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  );
};

// S2: one tower, low angle
const TowerClose: React.FC<{ f: number }> = ({ f }) => {
  const wind = win(f, 128, 160);
  const R = [0, 1, 2, 3].map((i) => route([bez([-120, 360 + i * 70], [120, 300 + i * 60], [300, 470 + i * 40], [470 + i * 40, 520 + i * 45])]));
  return (
    <g>
      <defs>
        <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E9BDA" />
          <stop offset="1" stopColor="#CFEAF5" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-400} width={1480} height={2700} fill="url(#sky2)" />
      <Sun x={930} y={170} r={70} f={f} />
      {/* perspective tower: wide base, narrow top */}
      <path d="M250 2100 L410 230 L335 250 L120 2100 Z" fill="url(#wallS)" />
      <path d="M250 2100 L410 230 L690 230 L860 2100 Z" fill="url(#wallF)" />
      <path d="M250 2100 L410 230 L690 230 L860 2100 Z" fill="url(#brick)" opacity={0.75} />
      <path d="M690 230 L860 2100" stroke="#fff" strokeWidth={8} opacity={0.22} />
      {/* slits */}
      {[0, 1, 2, 3].map((i) => {
        const x0 = 430 + i * 66;
        return (
          <g key={i}>
            <path d={`M${x0 - 6} 760 L${x0 + 2} 330 Q${x0 + 23} 290 ${x0 + 44} 330 L${x0 + 52} 760 Z`} fill="url(#slit)" />
            <path d={`M${x0 + 44} 330 L${x0 + 52} 760`} stroke={MUD.hi} strokeWidth={6} opacity={0.7} />
          </g>
        );
      })}
      {/* cap */}
      <path d="M300 236 L400 196 L710 196 L720 236 Z" fill={MUD.hi} />
      <path d="M300 236 L720 236 L720 254 L300 254 Z" fill={MUD.deep} opacity={0.55} />
      {/* beams */}
      {[920, 1180, 1440, 1700].map((y, i) => {
        const t = (y - 230) / 1870;
        const xr = lerp(690, 860, t);
        const xl = lerp(410, 250, t);
        const sz = lerp(16, 30, t);
        return (
          <g key={i}>
            <rect x={xr - 4} y={y} width={sz * 3.2} height={sz} rx={4} fill="#6B4223" />
            <ellipse cx={xr + sz * 3.2 - 2} cy={y + sz / 2} rx={sz * 0.3} ry={sz / 2} fill="#A87445" />
            <rect x={xl - sz * 2.4 - lerp(75, 130, t)} y={y + 8} width={sz * 2.4} height={sz} rx={4} fill="#4E2F17" />
          </g>
        );
      })}
      {/* wind streaks into the slits */}
      {R.map((r, i) =>
        [0, 1].map((k) => {
          const head = ((f - 128) * 22 + k * r.L * 0.5 + i * 60) % (r.L + 200);
          const p = sub(r, head - 170, head);
          if (p.length < 2 || wind <= 0) return null;
          return <polyline key={`${i}-${k}`} points={pts(p)} stroke="#fff" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.85 * wind} />;
        }),
      )}
    </g>
  );
};

// S3 + S5: cut-away house
const TOP = 170;
const ROOF = 880;
const FLOOR = 1640;
const GROUND = 1720;
const SX0 = 640;
const SX1 = 800;
const COOL = route([
  bez([-80, 330], [200, 330], [450, 300], [600, 320]),
  bez([600, 320], [660, 324], [682, 360], [684, 420]),
  [
    [684, 420],
    [684, 980],
  ],
  bez([684, 980], [690, 1260], [760, 1520], [700, 1600]),
  bez([700, 1600], [640, 1640], [520, 1616], [440, 1560]),
  bez([440, 1560], [360, 1500], [240, 1480], [130, 1400]),
]);
const HOT = route([
  bez([150, 1520], [300, 1350], [560, 1250], [740, 1000]),
  [
    [740, 1000],
    [756, 420],
  ],
  bez([756, 420], [760, 340], [800, 300], [860, 290]),
  bez([860, 290], [980, 280], [1050, 180], [1120, 20]),
]);
const INTAKE = route([bez([-80, 1580], [60, 1580], [200, 1600], [330, 1600]), bez([330, 1600], [460, 1600], [560, 1620], [700, 1630])]);

const Streaks: React.FC<{ r: Route; f: number; f0: number; speed: number; n: number; len: number; w: number; color: (y: number) => string; reveal: number; o?: number }> = ({ r, f, f0, speed, n, len, w, color, reveal, o = 1 }) => {
  const front = r.L * reveal + len;
  return (
    <g>
      {Array.from({ length: n }).map((_, k) => {
        const head = ((f - f0) * speed + (k * (r.L + len)) / n) % (r.L + len);
        if (head - len > front) return null;
        const p = sub(r, head - len, Math.min(head, front));
        if (p.length < 2) return null;
        const c = color(p[p.length - 1][1]);
        return (
          <g key={k} opacity={o}>
            <polyline points={pts(p)} stroke={INK} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.35} />
            <polyline points={pts(p)} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {head <= front && (() => {
              const a = p[p.length - 1];
              const b = p[Math.max(0, p.length - 3)];
              const ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
              const r = w * 1.35;
              const tri: V2[] = [
                [a[0] + Math.cos(ang) * r * 1.2, a[1] + Math.sin(ang) * r * 1.2],
                [a[0] + Math.cos(ang + 2.3) * r, a[1] + Math.sin(ang + 2.3) * r],
                [a[0] + Math.cos(ang - 2.3) * r, a[1] + Math.sin(ang - 2.3) * r],
              ];
              return <polygon points={pts(tri)} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
            })()}
          </g>
        );
      })}
    </g>
  );
};

const Flag: React.FC<{ x: number; y: number; f: number; windy: number }> = ({ x, y, f, windy }) => {
  const pts2: V2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const lx = lerp(t * 120, t * 22, 1 - windy);
    const ly = lerp(Math.sin(t * 5 - f * 0.5) * 10 * t, t * 110, 1 - windy);
    pts2.push([x + lx, y + ly]);
  }
  const bottom = pts2.map(([a, b]) => [a + lerp(0, 32, 1 - windy) * 0 + lerp(0, 34, 1 - windy) * 0, b + lerp(60, 0, 1 - windy)] as V2);
  const poly = [...pts2, ...bottom.reverse()];
  return (
    <g>
      <rect x={x - 5} y={y - 6} width={10} height={ROOF - y + 6} fill="#5A3A22" />
      <polygon points={pts(poly)} fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const House: React.FC<{ f: number; mode: "cool" | "hot" }> = ({ f, mode }) => {
  const coolOn = mode === "cool";
  const windy = coolOn ? 1 : 1 - win(f, 424, 446);
  const coolRev = coolOn ? win(f, 194, 330) : 1 - win(f, 424, 440);
  const hotRev = coolOn ? 0 : win(f, 458, 505);
  const inRev = coolOn ? 0 : win(f, 470, 515);
  const heatGlow = coolOn ? 0 : 0.55 * win(f, 430, 450) * (1 - win(f, 500, 560));
  const coolT = coolOn ? win(f, 300, 345) : 0.4;
  const wcol = (y: number) => mix("#FFB257", "#7FDBFF", cl((y - 900) / 600));
  return (
    <g>
      <defs>
        <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#58B0E6" />
          <stop offset="1" stopColor="#FBE6BC" />
        </linearGradient>
        <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8CFA2" />
          <stop offset="1" stopColor="#D2AE78" />
        </linearGradient>
        <linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5A3A22" />
          <stop offset="1" stopColor="#3A2414" />
        </linearGradient>
        <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9743F" />
          <stop offset="1" stopColor="#6E4524" />
        </linearGradient>
      </defs>
      <rect x={-300} y={-600} width={1680} height={2600} fill="url(#sky3)" />
      <Sun x={160} y={170} r={60} f={f} />
      {/* far skyline silhouettes */}
      <g opacity={0.45}>
        <Block x={-40} y={760} w={180} h={200} seed={2} />
        <Dome x={360} y={800} rx={70} ry={64} />
        <Tower x={520} y={820} w={40} h={240} n={2} />
        <Block x={880} y={740} w={220} h={200} seed={5} />
        <Tower x={980} y={760} w={46} h={260} n={2} />
      </g>
      {/* ground */}
      <rect x={-300} y={GROUND} width={1680} height={600} fill="url(#earth)" />
      {Array.from({ length: 22 }).map((_, i) => (
        <ellipse key={i} cx={-100 + random(i + 300) * 1300} cy={GROUND + 40 + random(i + 340) * 200} rx={10 + random(i + 360) * 16} ry={6 + random(i + 380) * 8} fill="#5E3A1E" opacity={0.5} />
      ))}
      <rect x={-300} y={GROUND - 6} width={1680} height={14} fill="#C79A63" />
      {/* interiors */}
      <rect x={100} y={ROOF + 50} width={300} height={FLOOR - ROOF - 50} fill="#D9BC8D" />
      <rect x={440} y={ROOF + 50} width={540} height={FLOOR - ROOF - 50} fill="url(#hall)" />
      {/* arch niches in the hall back wall */}
      {[520, 820].map((x) => (
        <path key={x} d={`M${x - 80} ${FLOOR} V1250 Q${x - 80} 1110 ${x} 1060 Q${x + 80} 1110 ${x + 80} 1250 V${FLOOR} Z`} fill="#C9A673" opacity={0.65} />
      ))}
      {/* upper room furniture hints */}
      <rect x={100} y={1240} width={300} height={40} fill="url(#hatch)" />
      <rect x={140} y={1080} width={70} height={110} rx={35} fill="#B98F5A" opacity={0.7} />
      <rect x={180} y={1470} width={160} height={14} rx={7} fill="#9B3B2A" opacity={0.8} />
      {/* hot tint */}
      <ellipse cx={540} cy={1350} rx={420} ry={330} fill={RED} opacity={heatGlow} filter="url(#soft)" />
      {/* cool tint */}
      <ellipse cx={560} cy={1500} rx={400} ry={180} fill={BLUE} opacity={0.28 * coolT} filter="url(#soft)" />
      {/* section walls (hatched cut) */}
      <rect x={60} y={ROOF} width={960} height={50} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      <rect x={60} y={ROOF} width={40} height={FLOOR - ROOF} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      <rect x={980} y={ROOF} width={40} height={FLOOR - ROOF} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      <rect x={400} y={ROOF} width={40} height={1440 - ROOF} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      <rect x={60} y={1500} width={40} height={FLOOR - 1500} fill="#D9BC8D" />
      <rect x={20} y={FLOOR} width={1040} height={GROUND - FLOOR} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      {/* pool */}
      <rect x={536} y={FLOOR - 4} width={408} height={70} fill="#2C7C92" stroke={INK} strokeWidth={6} />
      <rect x={540} y={FLOOR + 6} width={400} height={58} fill="url(#water)" />
      {Array.from({ length: 4 }).map((_, i) => {
        const x = 560 + ((f * 2 + i * 100) % 380);
        return <path key={i} d={`M${x} ${FLOOR + 14} q12 -6 24 0`} stroke="#fff" strokeWidth={4} opacity={0.6} fill="none" />;
      })}
      {/* tower (section) */}
      <rect x={SX0} y={TOP + 40} width={SX1 - SX0} height={ROOF - TOP} fill="url(#shaft)" />
      <rect x={SX0 - 30} y={TOP + 40} width={30} height={ROOF - TOP} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      <rect x={SX1} y={TOP + 40} width={30} height={ROOF - TOP} fill="url(#hatch)" stroke={INK} strokeWidth={6} />
      <rect x={717} y={TOP + 40} width={12} height={ROOF - TOP - 60} fill="#8B5A33" stroke={INK} strokeWidth={4} />
      {/* openings at the top (cut through the side walls) */}
      <rect x={SX0 - 34} y={250} width={38} height={150} fill="url(#sky3)" />
      <rect x={SX1 - 4} y={250} width={38} height={150} fill="url(#sky3)" />
      <rect x={SX0 - 70} y={TOP} width={SX1 - SX0 + 140} height={42} fill={MUD.hi} stroke={INK} strokeWidth={6} />
      {[480, 620, 760].map((y) => (
        <g key={y}>
          <rect x={SX1 + 30} y={y} width={44} height={16} rx={4} fill="#6B4223" stroke={INK} strokeWidth={3} />
          <rect x={SX0 - 74} y={y + 6} width={44} height={16} rx={4} fill="#6B4223" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <rect x={SX0} y={ROOF - 4} width={SX1 - SX0} height={58} fill="url(#shaft)" />
      {/* doors */}
      <rect x={400} y={1440} width={40} height={FLOOR - 1440} fill="#C9A673" />
      <path d={`M60 ${FLOOR} V1500 H100 V${FLOOR}`} fill="none" stroke={INK} strokeWidth={6} />
      {/* roof flag */}
      <Flag x={250} y={700} f={f} windy={windy} />
      {/* air */}
      <Streaks r={COOL} f={f} f0={180} speed={coolOn ? 30 : 30 * (1 - win(f, 424, 440))} n={6} len={200} w={28} color={wcol} reveal={coolOn ? coolRev : 1} o={coolOn ? 1 : 1 - win(f, 424, 444)} />
      {!coolOn && (
        <>
          <Streaks r={HOT} f={f} f0={430} speed={24} n={5} len={190} w={28} color={() => "#FF6B4A"} reveal={hotRev} />
          <Streaks r={INTAKE} f={f} f0={440} speed={20} n={4} len={150} w={22} color={() => "#8FE2FF"} reveal={inRev} />
        </>
      )}
    </g>
  );
};

// S4: the cool hall
const Hall: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="hallW" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E9D6B2" />
        <stop offset="1" stopColor="#C9A677" />
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#D8BC90" />
        <stop offset="1" stopColor="#B99062" />
      </linearGradient>
    </defs>
    <rect x={-200} y={-300} width={1480} height={1700} fill="url(#hallW)" />
    <rect x={-200} y={-300} width={1480} height={1700} fill="url(#brick)" opacity={0.35} />
    {/* big iwan arch */}
    <path d="M200 1360 V620 Q200 360 540 240 Q880 360 880 620 V1360 Z" fill="#B48C5C" />
    <path d="M250 1360 V640 Q250 420 540 310 Q830 420 830 640 V1360 Z" fill="#CBA674" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${300 + i * 40} ${700 - i * 50} Q540 ${420 - i * 40} ${780 - i * 40} ${700 - i * 50}`} stroke="#A57D4E" strokeWidth={8} fill="none" opacity={0.6} />
    ))}
    <path d="M200 1360 V620 Q200 360 540 240 Q880 360 880 620 V1360" stroke="#8E6A42" strokeWidth={10} fill="none" />
    {/* light shaft from the badgir */}
    <path d="M440 -300 L640 -300 L860 1500 L240 1500 Z" fill="url(#beam)" />
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 330 + random(i + 500) * 420 + Math.sin(f * 0.05 + i) * 20;
      const y = 200 + ((random(i + 520) * 1200 + f * (1 + random(i) * 1.5)) % 1200);
      return <circle key={i} cx={x} cy={y} r={3 + random(i + 540) * 4} fill="#fff" opacity={0.55} />;
    })}
    {/* floor */}
    <rect x={-200} y={1360} width={1480} height={700} fill="url(#floor)" />
    {[-1, -0.6, -0.2, 0.2, 0.6, 1].map((k, i) => (
      <path key={i} d={`M${540 + k * 300} 1360 L${540 + k * 1100} 1960`} stroke="#A47C50" strokeWidth={4} opacity={0.5} />
    ))}
    {/* pool */}
    <path d="M60 1880 L180 1470 L900 1470 L1020 1880 Z" fill="#2E8AA6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M100 1856 L204 1500 L876 1500 L980 1856 Z" fill="url(#water)" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={180 + i * 60} y={1452} width={56} height={20} fill={i % 2 ? "#1F6F9A" : "#3BA6C9"} stroke={INK} strokeWidth={3} />
    ))}
    {[0, 1, 2].map((i) => {
      const ph = ((f * 0.02 + i / 3) % 1);
      return <ellipse key={i} cx={520} cy={1660} rx={60 + ph * 300} ry={18 + ph * 80} fill="none" stroke="#fff" strokeWidth={5 * (1 - ph)} opacity={0.7 * (1 - ph)} />;
    })}
    {Array.from({ length: 7 }).map((_, i) => {
      const x = 230 + i * 100 + Math.sin(f * 0.1 + i) * 12;
      return <path key={i} d={`M${x} ${1560 + (i % 3) * 90} q20 -8 40 0 t40 0`} stroke="#DFFBFF" strokeWidth={4} fill="none" opacity={0.55} />;
    })}
    {/* cool breeze */}
    {Array.from({ length: 5 }).map((_, i) => {
      const t = ((f * 0.022 + i * 0.21) % 1);
      const y = 900 + i * 110;
      const x = 1200 - t * 1500;
      return <path key={i} d={`M${x} ${y} q60 -26 120 0 t120 0`} stroke="#BDEFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(t * Math.PI)} />;
    })}
  </g>
);

// ---------- character timeline ----------
export function manS1(f: number): Pose {
  const look = f > 60;
  return {
    ...BASE,
    la1: kf(f, [[0, 14], [60, 14], [72, 60], [100, 60]]),
    la2: kf(f, [[0, 6], [60, 6], [72, 60], [100, 60]]),
    ra1: f < 60 ? 42 : kf(f, [[60, 42], [74, 120], [100, 125]]),
    ra2: f < 60 ? 108 : kf(f, [[60, 108], [74, 30], [100, 20]]),
    fan: f < 62,
    point: f >= 70 ? "r" : "",
    tilt: kf(f, [[0, -3], [30, 4], [62, 4], [82, -6]]),
    eyes: blink(f, f < 30 ? "c" : f < 62 ? "w" : f < 80 ? "o" : "h"),
    brow: f < 30 ? -0.6 : f < 62 ? 0.9 : f < 80 ? 0.4 : 0.6,
    mouth: f < 30 ? "f" : f < 62 ? "o" : f < 80 ? "k" : "g",
    sweat: f < 62 ? 1 : 1 - win(f, 62, 76),
    lx: look ? 6 : 0,
    ly: look ? -3 : 0,
    sq: f > 30 && f < 40 ? Math.sin(win(f, 30, 40) * Math.PI) : 0,
    bob: Math.sin(f * 0.25) * 4,
  };
}
export function manS4(f: number): Pose {
  return {
    ...BASE,
    la1: kf(f, [[330, 20], [345, 40], [372, 40], [384, 30]]),
    la2: kf(f, [[330, 10], [345, 110], [372, 110], [384, 20]]),
    ra1: kf(f, [[330, 20], [345, 40], [372, 40], [384, 130]]),
    ra2: kf(f, [[330, 10], [345, 110], [372, 110], [384, 15]]),
    point: f > 380 ? "r" : "",
    tilt: kf(f, [[330, 0], [345, -8], [372, -8], [384, 6]]),
    eyes: f < 374 ? "c" : blink(f, "o"),
    brow: f < 374 ? 0.5 : 0.8,
    mouth: f < 374 ? "s" : "k",
    lx: 5,
    ly: -4,
    bob: Math.sin(f * 0.12) * 6,
  };
}
export function manS6(f: number): Pose {
  return {
    ...BASE,
    la1: kf(f, [[520, 30], [540, 22]]),
    la2: kf(f, [[520, 80], [540, 100]]),
    ra1: kf(f, [[520, 30], [540, 150], [630, 152]]),
    ra2: kf(f, [[520, 40], [540, 8]]),
    point: f > 534 ? "r" : "",
    tilt: kf(f, [[520, 0], [545, -7], [575, 4], [630, 3]]),
    eyes: blink(f, f < 570 ? "o" : "h"),
    brow: f < 570 ? 0.5 : 0.7,
    mouth: f < 570 ? "s" : "g",
    lx: f < 570 ? -6 : 0,
    ly: f < 570 ? -6 : 0,
    sq: f > 572 && f < 582 ? Math.sin(win(f, 572, 582) * Math.PI) : 0,
    bob: Math.sin(f * 0.2) * 3,
  };
}

// ---------- captions ----------
type Seg = [string, string?];
const CAPS: [number, number, Seg[]][] = [
  [3, 0, [["یزد، وسط تابستون…"]]],
  [30, 0, [["بالای "], ["۴۰ درجه!", RED]]],
  [62, 0, [["ولی خونه‌ی من"]]],
  [82, 0, [["بدون کولر "], ["خنکه.", BLUE]]],
  [110, 0, [["رازش؟"]]],
  [128, 0, [["همین برجه:"]]],
  [150, 0, [["بادگیر!", YEL]]],
  [196, 0, [["باد رو از بالا"]]],
  [222, 0, [["می‌گیره…"]]],
  [246, 0, [["می‌فرسته "], ["پایین", YEL]]],
  [282, 0, [["از روی آبِ "], ["حوض", BLUE]]],
  [306, 0, [["رد می‌شه…"]]],
  [332, 0, [["و "], ["خنک", BLUE], [" می‌شه!"]]],
  [376, 0, [["ولی یه کار دیگه هم بلده…"]]],
  [424, 0, [["حتی وقتی"]]],
  [440, 0, [["باد "], ["نمیاد…", RED]]],
  [462, 0, [["هوای "], ["داغ", RED]]],
  [480, 0, [["از همین برج"]]],
  [496, 0, [["می‌ره "], ["بیرون!", YEL]]],
  [526, 0, [["صدها سال"]]],
  [546, 0, [["قبل از کولر…"]]],
  [572, 0, [["بدون یه وات "], ["برق", YEL], ["."]]],
];
function capY(f: number): number {
  if (f < 105) return 1400;
  if (f < 268) return 1290;
  if (f < 330) return 820;
  if (f < 420) return 1130;
  if (f < 520) return 1250;
  return 1400;
}
const OUT = Array.from({ length: 16 })
  .map((_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * 9).toFixed(1)}px ${(Math.sin(a) * 9).toFixed(1)}px 0 #15100C`;
  })
  .join(",");
export const Caption: React.FC<{ f: number }> = ({ f }) => {
  let idx = -1;
  for (let i = 0; i < CAPS.length; i++) if (f >= CAPS[i][0]) idx = i;
  if (idx < 0 || f > 622) return null;
  const [t0, , segs] = CAPS[idx];
  const k = f - t0;
  const sc = k < 7 ? EBACK(cl(k / 7)) * 0.5 + 0.55 : 1.05 - Math.min(0.05, (k - 7) * 0.01);
  const sz = segs.reduce((a, s) => a + s[0].length, 0) > 16 ? 92 : 112;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: capY(f) - 90,
        height: 180,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        direction: "rtl",
        fontFamily: FC,
        fontSize: sz,
        lineHeight: 1.1,
        color: "#fff",
        textAlign: "center",
        textShadow: `${OUT}, 0 16px 0 rgba(0,0,0,0.35)`,
        transform: `scale(${sc}) rotate(${k < 7 ? (1 - k / 7) * -3 : 0}deg)`,
      }}
    >
      <span>
        {segs.map((s, i) => (
          <span key={i} style={{ color: s[1] || "#fff" }}>
            {s[0]}
          </span>
        ))}
      </span>
    </div>
  );
};

// ---------- the film ----------
const Frame: React.FC<{ f: number }> = ({ f }) => {
  let scene: React.ReactNode = null;
  let tf = "";
  let filt: string | undefined;

  if (f < 105) {
    // S1 rooftop hook
    const z = kf(f, [[0, 1.04], [96, 1.12]], (t) => t);
    const tilt = kf(f, [[94, 0], [105, 520]], Easing.in(Easing.cubic));
    tf = `translate(540 ${960 + tilt}) scale(${z}) translate(-540 -960)`;
    if (f > 97) filt = "url(#mbY)";
    const th = win(f, 28, 44);
    scene = (
      <g>
        <Rooftops f={f} gold={0} px={kf(f, [[0, -30], [105, 30]], (t) => t)} />
        <Man x={560} y={2010} s={1.62} p={manS1(f)} f={f} />
        {f >= 26 && <Thermo x={905} y={1010} h={kf(f, [[26, 40], [34, 420]], EOUT)} level={th} hot={1} shake={f > 40 && f < 64 ? 1 : 0.2} f={f} s={kf(f, [[26, 0.3], [34, 1]], EBACK)} />}
      </g>
    );
  } else if (f < 190) {
    // S2 the tower
    const ty = kf(f, [[105, -620], [122, 0]], EOUT);
    const z = kf(f, [[105, 1], [182, 1.08], [190, 1.5]], (t) => t);
    tf = `translate(540 ${960 + ty}) scale(${z}) translate(-540 -960)`;
    if (f < 112 || f > 184) filt = f < 112 ? "url(#mbY)" : "url(#mbZ)";
    const pop = kf(f, [[140, 0], [150, 1]], EBACK);
    scene = (
      <g>
        <TowerClose f={f} />
        {pop > 0 && (
          <g transform={`translate(0 ${(1 - pop) * 500})`}>
            <Man
              x={880}
              y={2420}
              s={1.25}
              f={f}
              p={{ ...BASE, ra1: 150, ra2: 10, point: "r", la1: 14, la2: 10, eyes: blink(f, "o"), brow: 0.7, mouth: "g", lx: -8, ly: -8, tilt: 8 }}
              flip
            />
          </g>
        )}
      </g>
    );
  } else if (f < 330) {
    // S3 cut-away, camera follows the air down
    const cx = kf(f, [[190, 640], [236, 690], [262, 690], [296, 720], [330, 740]]);
    const cy = kf(f, [[190, 420], [236, 520], [262, 820], [296, 1480], [330, 1500]]);
    const z = kf(f, [[190, 2.1], [204, 1.7], [262, 1.55], [296, 1.7], [330, 1.8]]);
    tf = `translate(540 960) scale(${z}) translate(${-cx} ${-cy})`;
    if (f < 196) filt = "url(#mbZ)";
    if (f > 325) filt = "url(#mbX)";
    scene = <House f={f} mode="cool" />;
  } else if (f < 420) {
    // S4 the hall
    const sx = kf(f, [[330, 380], [342, 0]], EOUT);
    const z = kf(f, [[330, 1.05], [420, 1.12]], (t) => t);
    const zOut = kf(f, [[412, 1], [420, 0.82]], Easing.in(Easing.cubic));
    tf = `translate(${540 + sx} 960) scale(${z * zOut}) translate(-540 -960)`;
    if (f < 336) filt = "url(#mbX)";
    if (f > 414) filt = "url(#mbZ)";
    const therm = 1 - win(f, 336, 370) * 0.6;
    scene = (
      <g>
        <Hall f={f} />
        <Thermo x={110} y={1020} h={360} level={therm} hot={therm > 0.7 ? 1 : (therm - 0.4) / 0.3} shake={0} f={f} s={0.9} />
        <Man x={800} y={2110} s={1.3} p={manS4(f)} f={f} />
      </g>
    );
  } else if (f < 520) {
    // S5 no wind → the tower works as a chimney
    const z = kf(f, [[420, 1.35], [440, 1.0], [496, 1.0], [506, 1.08], [520, 1.12]], EOUT);
    const cy = kf(f, [[420, 1350], [440, 960], [520, 940]]);
    const shake = f > 496 && f < 506 ? Math.sin(f * 3) * 8 : 0;
    tf = `translate(${540 + shake} 960) scale(${z}) translate(-540 ${-cy})`;
    if (f < 426) filt = "url(#mbZ)";
    if (f > 515) filt = "url(#mbX)";
    const wow = kf(f, [[492, 0], [500, 1]], EBACK);
    scene = (
      <g>
        <House f={f} mode="hot" />
        {wow > 0 && (
          <g transform={`translate(${(1 - wow) * -400} 0)`}>
            <Man x={170} y={2190} s={1.0} f={f} p={{ ...BASE, la1: 160, la2: 10, ra1: 40, ra2: 30, eyes: "w", brow: 1, mouth: "o", lx: 8, ly: -10, tilt: -8 }} />
          </g>
        )}
      </g>
    );
  } else {
    // S6 golden-hour rooftop, pull-out
    const sx = kf(f, [[520, -380], [532, 0]], EOUT);
    const z = kf(f, [[520, 1.18], [630, 1.03]], EIO);
    tf = `translate(${540 + sx} 960) scale(${z}) translate(-540 -960)`;
    if (f < 526) filt = "url(#mbX)";
    scene = (
      <g>
        <Rooftops f={f} gold={kf(f, [[520, 0.85], [630, 1]])} px={kf(f, [[520, 40], [630, -20]], (t) => t)} />
        <Man x={700} y={2010} s={1.62} p={manS6(f)} f={f} />
      </g>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#F3D9A8" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <g filter={filt}>
          <g transform={tf}>{scene}</g>
        </g>
        <rect width={1080} height={1920} fill="url(#vig)" />
      </svg>
      <Caption f={f} />
    </AbsoluteFill>
  );
};

export const V27Video: React.FC = () => {
  const f = useCurrentFrame();
  return <Frame f={f} />;
};
export const V27Look: React.FC = () => {
  const i = useCurrentFrame();
  return <Frame f={V27_LOOK[Math.min(i, V27_LOOK.length - 1)]} />;
};
