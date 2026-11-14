// V28 · 2D characters: «هیرمان» (toddler) and «مامان». Thick ink outlines, cel shading, IK arms with mitten hands,
// secondary motion (hair tuft, scarf tail), brown irises with highlights.
import React from "react";

export type V2 = [number, number];
export const INK = "#2A1A10";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const KidDefs: React.FC = () => (
  <defs>
    <radialGradient id="kskin" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#FFE9D2" />
      <stop offset="0.6" stopColor="#F7C9A0" />
      <stop offset="1" stopColor="#DE9E70" />
    </radialGradient>
    <linearGradient id="kshirt" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFE680" />
      <stop offset="1" stopColor="#F7B726" />
    </linearGradient>
    <linearGradient id="kshorts" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#3B7EE6" />
      <stop offset="1" stopColor="#5A9CF5" />
    </linearGradient>
    <linearGradient id="khair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5E3B27" />
      <stop offset="1" stopColor="#33200F" />
    </linearGradient>
    <linearGradient id="mtunic" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FF907A" />
      <stop offset="1" stopColor="#E0584A" />
    </linearGradient>
    <linearGradient id="mscarfG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#66DCCB" />
      <stop offset="1" stopColor="#2A9E92" />
    </linearGradient>
    <pattern id="mdots" width="34" height="34" patternUnits="userSpaceOnUse">
      <rect width="34" height="34" fill="url(#mscarfG)" />
      <circle cx="9" cy="9" r="4" fill="#E9FFFA" opacity="0.75" />
      <circle cx="26" cy="26" r="4" fill="#E9FFFA" opacity="0.75" />
    </pattern>
    <linearGradient id="mscarf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#66DCCB" />
      <stop offset="1" stopColor="#2A9E92" />
    </linearGradient>
    <linearGradient id="cape" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F2453D" />
      <stop offset="1" stopColor="#B81F2A" />
    </linearGradient>
    <radialGradient id="kshadow">
      <stop offset="0" stopColor="#2A1406" stopOpacity="0.38" />
      <stop offset="1" stopColor="#2A1406" stopOpacity="0" />
    </radialGradient>
  </defs>
);

function ik(a: V2, t: V2, l1: number, l2: number, bend: number): [V2, V2] {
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
  const ang = base + bend * Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [[a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1], tt];
}
function fk(S: V2, side: number, a1: number, a2: number, l1: number, l2: number): [V2, V2] {
  const r = Math.PI / 180;
  const E: V2 = [S[0] + side * Math.sin(a1 * r) * l1, S[1] + Math.cos(a1 * r) * l1];
  const W: V2 = [E[0] + side * Math.sin((a1 + a2) * r) * l2, E[1] + Math.cos((a1 + a2) * r) * l2];
  return [E, W];
}
const seg = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const P = (p: V2[]) => "M" + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L");

// arm: skin limb, sleeve over the upper part, mitten hand with a thumb
const ArmG: React.FC<{ S: V2; E: V2; W: V2; w: number; skin: string; sleeve: string; sleeveDark: string; frac: number; side: number; hand: number; cuff?: string }> = ({ S, E, W, w, skin, sleeve, sleeveDark, frac, side, hand, cuff }) => {
  const pts: V2[] = [S, E, W];
  const sleevePts: V2[] = frac <= 1 ? [S, seg(S, E, frac)] : [S, E, seg(E, W, frac - 1)];
  const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
  const deg = (ang * 180) / Math.PI;
  return (
    <g>
      <path d={P(pts)} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={P(pts)} stroke={skin} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={P(sleevePts)} stroke={INK} strokeWidth={w + 24} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={P(sleevePts)} stroke={sleeve} strokeWidth={w + 12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={P(sleevePts.map((p) => [p[0] + side * w * 0.28, p[1] + w * 0.12] as V2))} stroke={sleeveDark} strokeWidth={w * 0.45} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.55} />
      {cuff && <path d={P([seg(sleevePts[sleevePts.length - 2], sleevePts[sleevePts.length - 1], 0.86), sleevePts[sleevePts.length - 1]])} stroke={cuff} strokeWidth={w + 12} strokeLinecap="butt" fill="none" />}
      <g transform={`translate(${W[0]} ${W[1]}) rotate(${deg - 90})`}>
        <ellipse cx={side * -hand * 0.62} cy={hand * 0.1} rx={hand * 0.36} ry={hand * 0.5} fill="url(#kskin)" stroke={INK} strokeWidth={6} transform={`rotate(${side * 30} ${side * -hand * 0.62} ${hand * 0.1})`} />
        <ellipse cx={0} cy={hand * 0.35} rx={hand * 0.95} ry={hand * 1.05} fill="url(#kskin)" stroke={INK} strokeWidth={6} />
        <path d={`M${-hand * 0.4} ${hand * 0.9} q${hand * 0.4} ${hand * 0.25} ${hand * 0.8} 0`} stroke="#D58E62" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

export type Eyes = "o" | "b" | "h" | "w" | "c";
export type Mouth = "s" | "g" | "o" | "w" | "k" | "call";
export type Arm = { a1: number; a2: number; to?: V2 };
export type KPose = {
  l: Arm;
  r: Arm;
  legL: number;
  legR: number;
  tilt: number;
  eyes: Eyes;
  mouth: Mouth;
  brow: number;
  lx: number;
  ly: number;
  bob: number;
  sq: number;
  sit: number;
  cape: number;
  star: number;
  blush: number;
  kneeL?: number; // knee lift for kicks / hop steps (0..1)
  kneeR?: number;
};
export const KBASE: KPose = { l: { a1: 18, a2: 10 }, r: { a1: 18, a2: 10 }, legL: 0, legR: 0, tilt: 0, eyes: "o", mouth: "s", brow: 0, lx: 0, ly: 0, bob: 0, sq: 0, sit: 0, cape: 0, star: 0, blush: 0 };

const Eye: React.FC<{ x: number; y: number; e: Eyes; lx: number; ly: number; big?: number; iris?: string }> = ({ x, y, e, lx, ly, big = 1, iris = "#6B3F22" }) => {
  if (e === "b") return <path d={`M${x - 18} ${y} Q${x} ${y + 5} ${x + 18} ${y}`} stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />;
  if (e === "h") return <path d={`M${x - 20} ${y + 6} Q${x} ${y - 18} ${x + 20} ${y + 6}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
  if (e === "c") return <path d={`M${x - 20} ${y - 4} Q${x} ${y + 12} ${x + 20} ${y - 4}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
  const s = (e === "w" ? 1.22 : 1) * big;
  return (
    <g>
      {e === "w" && <ellipse cx={x} cy={y} rx={26 * big} ry={31 * big} fill="#fff" stroke={INK} strokeWidth={5} />}
      <ellipse cx={x + lx} cy={y + ly} rx={18 * s} ry={24 * s} fill={INK} />
      <ellipse cx={x + lx} cy={y + ly + 4 * s} rx={13 * s} ry={17 * s} fill={iris} />
      <ellipse cx={x + lx} cy={y + ly + 5 * s} rx={8 * s} ry={11 * s} fill={INK} />
      <circle cx={x + lx + 6 * s} cy={y + ly - 9 * s} r={7 * s} fill="#fff" />
      <circle cx={x + lx - 6 * s} cy={y + ly + 10 * s} r={3.5 * s} fill="#fff" opacity={0.85} />
    </g>
  );
};
const MouthG: React.FC<{ m: Mouth; y: number; s?: number; lip?: string }> = ({ m, y, s = 1, lip }) => {
  const k = (v: number) => v * s;
  if (m === "o" || m === "call")
    return (
      <g>
        <ellipse cx={0} cy={y + k(4)} rx={k(m === "call" ? 22 : 16)} ry={k(m === "call" ? 26 : 19)} fill="#5A1E14" stroke={lip ?? INK} strokeWidth={6} />
        <ellipse cx={0} cy={y + k(14)} rx={k(10)} ry={k(6)} fill="#F06A63" />
      </g>
    );
  if (m === "g")
    return (
      <g>
        <path d={`M${k(-34)} ${y - k(4)} Q0 ${y + k(2)} ${k(34)} ${y - k(4)} Q${k(28)} ${y + k(34)} 0 ${y + k(36)} Q${k(-28)} ${y + k(34)} ${k(-34)} ${y - k(4)} Z`} fill="#5A1E14" stroke={lip ?? INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${k(-26)} ${y} Q0 ${y + k(5)} ${k(26)} ${y} L${k(24)} ${y + k(8)} Q0 ${y + k(12)} ${k(-24)} ${y + k(8)} Z`} fill="#fff" />
        <ellipse cx={0} cy={y + k(25)} rx={k(15)} ry={k(7)} fill="#F06A63" />
      </g>
    );
  if (m === "w") return <path d={`M${k(-22)} ${y + k(6)} q${k(7)} ${k(-8)} ${k(14)} 0 t${k(14)} 0 t${k(14)} 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  if (m === "k") return <path d={`M${k(-20)} ${y} Q0 ${y + k(14)} ${k(20)} ${y}`} stroke={lip ?? INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  return <path d={`M${k(-26)} ${y - k(2)} Q0 ${y + k(22)} ${k(26)} ${y - k(2)}`} stroke={lip ?? INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
};

const Shoe: React.FC<{ x: number; y: number; flipX: number; c: string }> = ({ x, y, flipX, c }) => (
  <g transform={`translate(${x} ${y}) scale(${flipX} 1)`}>
    <path d="M-30 -14 Q-30 -34 -2 -34 Q30 -32 40 -10 Q44 6 30 8 L-26 8 Q-36 6 -30 -14 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-28 2 L36 2" stroke={c} strokeWidth={7} strokeLinecap="round" />
    <path d="M-4 -30 l10 12 M8 -30 l10 12" stroke={c} strokeWidth={4} strokeLinecap="round" />
  </g>
);

// ---------- Hirman ----------
export function kidHand(p: KPose, side: "l" | "r"): V2 {
  const sgn = side === "l" ? -1 : 1;
  const S: V2 = [sgn * 70, -300 + p.sit * 120];
  const a = p[side];
  if (a.to) return ik(S, a.to, 72, 68, side === "l" ? 1 : -1)[1];
  return fk(S, sgn, a.a1, a.a2, 72, 68)[1];
}
export const Kid: React.FC<{ x: number; y: number; s: number; p: KPose; f: number; flip?: boolean }> = ({ x, y, s, p, f, flip }) => {
  const sitDrop = p.sit * 120;
  const breathe = Math.sin(f * 0.14) * 0.015;
  const sx = s * (1 + p.sq * 0.09);
  const sy = s * (1 - p.sq * 0.09 + breathe);
  const hip = -150;
  const arm = (side: "l" | "r") => {
    const sgn = side === "l" ? -1 : 1;
    const S: V2 = [sgn * 70, -300 + sitDrop];
    const a = p[side];
    const [E, W] = a.to ? ik(S, a.to, 72, 68, side === "l" ? 1 : -1) : fk(S, sgn, a.a1, a.a2, 72, 68);
    return <ArmG S={S} E={E} W={W} w={36} skin="#F7C9A0" sleeve="#FFD84A" sleeveDark="#E29A12" frac={0.62} side={sgn} hand={24} />;
  };
  const leg = (sgn: number, ang: number, knee: number) => {
    if (p.sit > 0.5) {
      const swing = Math.sin(f * 0.18 + sgn) * 6;
      const H: V2 = [sgn * 40, -40];
      const K: V2 = [sgn * 64, -10];
      const F: V2 = [sgn * 66 + swing, 54];
      return (
        <g>
          <path d={P([H, K, F])} stroke={INK} strokeWidth={52} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={P([H, K, F])} stroke="#F7C9A0" strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Shoe x={F[0] + sgn * 6} y={F[1] + 14} flipX={sgn} c="#4E92F0" />
        </g>
      );
    }
    const r = (ang * Math.PI) / 180;
    const H: V2 = [sgn * 36, hip];
    const lift = knee * 50;
    const K: V2 = [H[0] + Math.sin(r) * 68 + sgn * lift * 0.2, H[1] + Math.cos(r) * 68 - lift * 0.3];
    const F: V2 = [H[0] + Math.sin(r) * 135 + lift * 0.6, H[1] + Math.cos(r) * 135 - lift];
    return (
      <g>
        <path d={P([H, K, F])} stroke={INK} strokeWidth={54} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={P([H, K, F])} stroke="#F7C9A0" strokeWidth={42} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={P([H, K, F].map((q) => [q[0] + 10, q[1]] as V2))} stroke="#E3A97D" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6} />
        <Shoe x={F[0] + 6} y={F[1] - 4} flipX={1} c="#4E92F0" />
      </g>
    );
  };
  const capeWave = Math.sin(f * 0.4) * 30 * p.cape;
  const hem = -168 + p.sit * 120;
  const top = -318 + sitDrop;
  const wHem = 96 + p.sit * 18;
  const shirt = `M-72 ${top} Q-92 ${(top + hem) / 2} -${wHem} ${hem} Q0 ${hem + 18} ${wHem} ${hem} Q92 ${(top + hem) / 2} 72 ${top} Q0 ${top - 20} -72 ${top} Z`;
  const tuft = Math.sin(f * 0.32) * 7 + p.bob * 0.35;
  return (
    <g transform={`translate(${x} ${y + p.bob}) scale(${flip ? -sx : sx} ${sy})`}>
      <ellipse cx={0} cy={6} rx={150} ry={30} fill="url(#kshadow)" transform={`scale(${1 + p.bob * 0.004} 1)`} />
      {p.cape > 0.01 && (
        <path
          d={`M-62 ${-300 + sitDrop} Q${-120 - capeWave} ${-120} ${-150 - capeWave * 1.5} ${-20} L${150 + capeWave} ${-40 + capeWave * 0.4} Q${110 + capeWave * 0.5} ${-150} 62 ${-300 + sitDrop} Z`}
          fill="url(#cape)"
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
          opacity={p.cape}
        />
      )}
      {leg(-1, p.legL, p.kneeL ?? 0)}
      {leg(1, p.legR, p.kneeR ?? 0)}
      {p.sit < 0.5 && (
        <g>
          <path d="M-66 -192 L66 -192 L72 -116 L8 -110 L0 -132 L-8 -110 L-72 -116 Z" fill="url(#kshorts)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M30 -186 L64 -186 L68 -122 L36 -118 Z" fill="#2459B8" opacity={0.45} />
          <path d="M-60 -178 L58 -178" stroke="#9CC4FF" strokeWidth={4} opacity={0.6} />
        </g>
      )}
      <defs>
        <clipPath id="kidShirtClip">
          <path d={shirt} />
        </clipPath>
      </defs>
      <path d={shirt} fill="url(#kshirt)" />
      <g clipPath="url(#kidShirtClip)">
        <path d={`M40 ${top - 30} Q70 ${(top + hem) / 2} 60 ${hem + 30} L160 ${hem + 30} L160 ${top - 30} Z`} fill="#E29A12" opacity={0.42} />
        <path d={`M-70 ${top + 10} Q-82 ${(top + hem) / 2} -76 ${hem}`} stroke="#FFF6C8" strokeWidth={16} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d={`M-40 ${hem - 6} q20 -14 40 -2 M10 ${hem - 4} q22 -12 44 0`} stroke="#E29A12" strokeWidth={4} fill="none" opacity={0.6} />
      </g>
      <path d={shirt} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M-32 ${top - 6} Q0 ${top + 24} 32 ${top - 6}`} stroke={INK} strokeWidth={6} fill="#F7C9A0" />
      {/* sun print */}
      {(() => {
        const cy = -246 + sitDrop * 0.9;
        return (
          <g>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2 + f * 0.01;
              return <path key={i} d={`M${Math.cos(a) * 26} ${cy + Math.sin(a) * 26} L${Math.cos(a) * 36} ${cy + Math.sin(a) * 36}`} stroke="#FF8A3C" strokeWidth={5} strokeLinecap="round" />;
            })}
            <circle cx={0} cy={cy} r={20} fill="#FF8A3C" stroke={INK} strokeWidth={4} />
            <path d={`M-8 ${cy - 2} h0 M8 ${cy - 2} h0`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d={`M-7 ${cy + 6} q7 6 14 0`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        );
      })()}
      {p.star > 0.01 && (
        <g transform={`translate(-46 ${-268 + sitDrop * 0.8}) scale(${p.star}) rotate(${(1 - p.star) * 90})`}>
          <path d="M0 -30 L9 -9 L31 -9 L13 4 L20 27 L0 13 L-20 27 L-13 4 L-31 -9 L-9 -9 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M0 -18 L5 -6 L-4 -4 Z" fill="#fff" opacity={0.8} />
        </g>
      )}
      {arm("l")}
      {arm("r")}
      <g transform={`translate(0 ${-470 + sitDrop}) rotate(${p.tilt})`}>
        <path d="M-40 118 Q0 140 40 118 L34 138 Q0 150 -34 138 Z" fill="#DE9E70" opacity={0.5} />
        <circle cx={-128} cy={10} r={28} fill="url(#kskin)" stroke={INK} strokeWidth={7} />
        <circle cx={128} cy={10} r={28} fill="url(#kskin)" stroke={INK} strokeWidth={7} />
        <path d="M-134 2 q10 8 2 20 M134 2 q-10 8 -2 20" stroke="#D58E62" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={0} r={135} fill="url(#kskin)" stroke={INK} strokeWidth={8} />
        {/* hair cap, side-swept fringe, cowlick */}
        <path d="M-132 -20 C-140 -150 140 -160 132 -22 C110 -70 60 -82 20 -70 C-10 -96 -60 -90 -80 -64 C-100 -60 -120 -44 -132 -20 Z" fill="url(#khair)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-96 -86 Q-40 -40 30 -72 Q70 -50 104 -80 Q60 -120 -96 -86 Z" fill="url(#khair)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`rotate(${tuft} 18 -132)`}>
          <path d="M6 -132 q8 -34 34 -30 q-14 10 -12 30" fill="url(#khair)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <path d="M-80 -118 Q-20 -146 50 -128" stroke="#8C6248" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.75} />
        <path d="M-60 -100 q20 -10 40 -6" stroke="#8C6248" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
        <ellipse cx={-52} cy={-46} rx={34} ry={14} fill="#fff" opacity={0.14} transform="rotate(-20 -52 -46)" />
        <Eye x={-48} y={6} e={p.eyes} lx={p.lx} ly={p.ly} />
        <Eye x={48} y={6} e={p.eyes} lx={p.lx} ly={p.ly} />
        <path d={`M-66 ${-34 - p.brow * 8} q18 ${-8 - p.brow * 4} 34 0 M32 ${-34 - p.brow * 8} q18 ${-8 - p.brow * 4} 34 0`} stroke="#4A2A18" strokeWidth={7} fill="none" strokeLinecap="round" />
        <ellipse cx={-84} cy={50} rx={26} ry={15} fill="#FF7B7B" opacity={0.42 + p.blush * 0.35} />
        <ellipse cx={84} cy={50} rx={26} ry={15} fill="#FF7B7B" opacity={0.42 + p.blush * 0.35} />
        <circle cx={-90} cy={44} r={4} fill="#fff" opacity={0.6} />
        <circle cx={78} cy={44} r={4} fill="#fff" opacity={0.6} />
        <path d="M-10 32 Q0 44 10 32" stroke="#D58E62" strokeWidth={6} fill="none" strokeLinecap="round" />
        <MouthG m={p.mouth} y={70} />
      </g>
    </g>
  );
};

// ---------- Mom ----------
export type MPose = { l: Arm; r: Arm; legL: number; legR: number; tilt: number; eyes: Eyes; mouth: Mouth; brow: number; lx: number; ly: number; bob: number; sq: number; lean: number };
export const MBASE: MPose = { l: { a1: 14, a2: 8 }, r: { a1: 14, a2: 8 }, legL: 0, legR: 0, tilt: 0, eyes: "o", mouth: "s", brow: 0, lx: 0, ly: 0, bob: 0, sq: 0, lean: 0 };
export const Mom: React.FC<{ x: number; y: number; s: number; p: MPose; f: number; flip?: boolean }> = ({ x, y, s, p, f, flip }) => {
  const breathe = Math.sin(f * 0.11) * 0.01;
  const sx = s * (1 + p.sq * 0.05);
  const sy = s * (1 - p.sq * 0.05 + breathe);
  const fl = flip ? -1 : 1;
  const leanR = (p.lean * Math.PI) / 180;
  const arm = (side: "l" | "r") => {
    const sgn = side === "l" ? -1 : 1;
    const S: V2 = [sgn * 92, -620];
    const a = p[side];
    let E: V2;
    let W: V2;
    if (a.to) {
      // world target → local, then undo the lean rotation around the hip
      const lx = ((a.to[0] - x) / sx) * fl;
      const ly = (a.to[1] - y - p.bob) / sy;
      const dx = lx;
      const dy = ly + 330;
      const lt: V2 = [dx * Math.cos(-leanR) - dy * Math.sin(-leanR), dx * Math.sin(-leanR) + dy * Math.cos(-leanR) - 330];
      [E, W] = ik(S, lt, 150, 140, side === "l" ? 1 : -1);
    } else [E, W] = fk(S, sgn, a.a1, a.a2, 150, 140);
    return <ArmG S={S} E={E} W={W} w={42} skin="#F7C9A0" sleeve="#F67C66" sleeveDark="#C94636" frac={1.82} side={sgn} hand={27} cuff="#FFD36B" />;
  };
  const leg = (sgn: number, ang: number) => {
    const r = (ang * Math.PI) / 180;
    const H: V2 = [sgn * 50, -330];
    const F: V2 = [H[0] + Math.sin(r) * 320, H[1] + Math.cos(r) * 320];
    return (
      <g>
        <path d={P([H, F])} stroke={INK} strokeWidth={72} strokeLinecap="round" fill="none" />
        <path d={P([H, F])} stroke="#34416E" strokeWidth={60} strokeLinecap="round" fill="none" />
        <path d={P([H, F].map((q) => [q[0] + 16, q[1]] as V2))} stroke="#242E52" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.6} />
        <g transform={`translate(${F[0] + 8} ${F[1] - 6}) scale(1.25)`}>
          <path d="M-30 -10 Q-28 -26 0 -26 Q34 -24 42 -6 Q44 8 30 8 L-26 8 Q-36 6 -30 -10 Z" fill="#F4E9DC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-28 3 L38 3" stroke="#C9A98A" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
    );
  };
  const tunic = "M-96 -640 Q-150 -460 -170 -250 Q0 -222 170 -250 Q150 -460 96 -640 Q0 -664 -96 -640 Z";
  const tail = Math.sin(f * 0.12) * 6 + p.bob * 0.2;
  return (
    <g transform={`translate(${x} ${y + p.bob}) scale(${fl * sx} ${sy})`}>
      <ellipse cx={0} cy={6} rx={190} ry={34} fill="url(#kshadow)" />
      {leg(-1, p.legL)}
      {leg(1, p.legR)}
      <g transform={`rotate(${p.lean} 0 -330)`}>
        <defs>
          <clipPath id="momTunicClip">
            <path d={tunic} />
          </clipPath>
        </defs>
        <path d={tunic} fill="url(#mtunic)" />
        <g clipPath="url(#momTunicClip)">
          <path d="M60 -680 Q120 -460 100 -200 L260 -200 L260 -680 Z" fill="#C94636" opacity={0.4} />
          <path d="M-90 -620 Q-128 -450 -142 -270" stroke="#FFD2C6" strokeWidth={18} fill="none" opacity={0.45} strokeLinecap="round" />
          {/* embroidered hem band */}
          <path d="M-180 -278 Q0 -252 180 -278 L180 -248 Q0 -222 -180 -248 Z" fill="#FFD36B" />
          <path d={"M-170 -262 " + Array.from({ length: 18 }).map((_, i) => `L${-170 + i * 20 + 10} ${-252 + (i % 2) * 10 + Math.abs(i - 8.5) * 0.4}`).join(" ")} stroke="#C94636" strokeWidth={4} fill="none" />
          {/* neckline embroidery */}
          <path d="M-40 -652 Q0 -600 40 -652" stroke="#FFD36B" strokeWidth={10} fill="none" />
        </g>
        <path d={tunic} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {arm("l")}
        {arm("r")}
        <g transform={`translate(0 -800) rotate(${p.tilt})`}>
          <path d="M-150 10 C-170 -170 170 -170 150 10 C150 90 120 150 90 170 L-90 170 C-120 150 -150 90 -150 10 Z" fill="url(#mdots)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={0} cy={10} r={118} fill="url(#kskin)" stroke={INK} strokeWidth={8} />
          <path d="M-104 -30 C-80 -110 80 -118 104 -30 C70 -64 20 -70 -10 -56 C-40 -70 -80 -60 -104 -30 Z" fill="url(#khair)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-70 -60 Q-30 -80 10 -66" stroke="#8C6248" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M-128 60 C-150 -150 150 -150 128 60 C120 -30 90 -96 0 -100 C-90 -96 -120 -30 -128 60 Z" fill="url(#mdots)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-60 -118 Q0 -132 60 -118" stroke="#C8FFF6" strokeWidth={6} fill="none" opacity={0.7} />
          <g transform={`rotate(${tail} 80 160)`}>
            <path d="M90 150 Q150 230 120 330 L70 320 Q90 240 60 170 Z" fill="url(#mdots)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          </g>
          <Eye x={-42} y={10} e={p.eyes} lx={p.lx} ly={p.ly} big={0.85} iris="#4A2E1E" />
          <Eye x={42} y={10} e={p.eyes} lx={p.lx} ly={p.ly} big={0.85} iris="#4A2E1E" />
          {(p.eyes === "o" || p.eyes === "h") && <path d="M-62 -6 l-12 -8 M-58 -12 l-8 -10 M62 -6 l12 -8 M58 -12 l8 -10" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
          <path d={`M-64 ${-28 - p.brow * 8} q18 -10 34 -2 M30 ${-30 - p.brow * 8} q16 -8 34 2`} stroke="#3A2416" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={-74} cy={50} rx={22} ry={12} fill="#FF7B7B" opacity={0.42} />
          <ellipse cx={74} cy={50} rx={22} ry={12} fill="#FF7B7B" opacity={0.42} />
          <path d="M-6 26 q6 14 14 4" stroke="#C98760" strokeWidth={5} fill="none" strokeLinecap="round" />
          <MouthG m={p.mouth} y={66} s={0.9} lip="#B83A44" />
        </g>
      </g>
    </g>
  );
};
