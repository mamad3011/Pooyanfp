// V28 · 2D characters: «هیرمان» (toddler) and «مامان». Thick ink outlines, soft gradients, IK arms, walk cycle.
import React from "react";

export type V2 = [number, number];
export const INK = "#2A1A10";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const KidDefs: React.FC = () => (
  <defs>
    <radialGradient id="kskin" cx="38%" cy="32%" r="75%">
      <stop offset="0" stopColor="#FFE6CC" />
      <stop offset="0.6" stopColor="#F7C9A0" />
      <stop offset="1" stopColor="#E0A274" />
    </radialGradient>
    <linearGradient id="kshirt" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFE066" />
      <stop offset="1" stopColor="#F6B21E" />
    </linearGradient>
    <linearGradient id="kshorts" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#2E6FD8" />
      <stop offset="1" stopColor="#4E92F0" />
    </linearGradient>
    <linearGradient id="khair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5A3825" />
      <stop offset="1" stopColor="#36200F" />
    </linearGradient>
    <linearGradient id="mtunic" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FF8A70" />
      <stop offset="1" stopColor="#E25B4A" />
    </linearGradient>
    <linearGradient id="mscarf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#5ED6C4" />
      <stop offset="1" stopColor="#2A9E92" />
    </linearGradient>
    <linearGradient id="cape" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F2453D" />
      <stop offset="1" stopColor="#B81F2A" />
    </linearGradient>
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

const Limb: React.FC<{ pts: V2[]; w: number; c: string; sleeve?: { c: string; frac: number } }> = ({ pts, w, c, sleeve }) => {
  const d = "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {sleeve && (
        <>
          <path d={`M${pts[0][0]} ${pts[0][1]} L${pts[0][0] + (pts[1][0] - pts[0][0]) * sleeve.frac} ${pts[0][1] + (pts[1][1] - pts[0][1]) * sleeve.frac}`} stroke={INK} strokeWidth={w + 22} strokeLinecap="round" fill="none" />
          <path d={`M${pts[0][0]} ${pts[0][1]} L${pts[0][0] + (pts[1][0] - pts[0][0]) * sleeve.frac} ${pts[0][1] + (pts[1][1] - pts[0][1]) * sleeve.frac}`} stroke={sleeve.c} strokeWidth={w + 10} strokeLinecap="round" fill="none" />
        </>
      )}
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
  sit: number; // 0 stand, 1 sitting on the potty
  cape: number; // 0..1 cape visible / flutter
  star: number; // 0..1 gold star sticker
  blush: number;
};
export const KBASE: KPose = { l: { a1: 18, a2: 10 }, r: { a1: 18, a2: 10 }, legL: 0, legR: 0, tilt: 0, eyes: "o", mouth: "s", brow: 0, lx: 0, ly: 0, bob: 0, sq: 0, sit: 0, cape: 0, star: 0, blush: 0 };

const Eye: React.FC<{ x: number; y: number; e: Eyes; lx: number; ly: number; big?: number }> = ({ x, y, e, lx, ly, big = 1 }) => {
  if (e === "b") return <path d={`M${x - 18} ${y} L${x + 18} ${y}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  if (e === "h") return <path d={`M${x - 20} ${y + 6} Q${x} ${y - 18} ${x + 20} ${y + 6}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />;
  if (e === "c") return <path d={`M${x - 20} ${y - 4} Q${x} ${y + 12} ${x + 20} ${y - 4}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
  const s = e === "w" ? 1.25 : 1;
  return (
    <g>
      <ellipse cx={x + lx} cy={y + ly} rx={17 * s * big} ry={23 * s * big} fill={INK} />
      <circle cx={x + lx + 6 * big} cy={y + ly - 9 * big} r={7 * big} fill="#fff" />
      <circle cx={x + lx - 5 * big} cy={y + ly + 8 * big} r={3.5 * big} fill="#fff" opacity={0.85} />
    </g>
  );
};
const MouthG: React.FC<{ m: Mouth; y: number; s?: number }> = ({ m, y, s = 1 }) => {
  const k = (v: number) => v * s;
  if (m === "o" || m === "call")
    return (
      <g>
        <ellipse cx={0} cy={y + k(4)} rx={k(m === "call" ? 22 : 16)} ry={k(m === "call" ? 26 : 19)} fill="#5A1E14" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={y + k(14)} rx={k(10)} ry={k(6)} fill="#F06A63" />
      </g>
    );
  if (m === "g")
    return (
      <g>
        <path d={`M${k(-34)} ${y - k(4)} Q0 ${y + k(2)} ${k(34)} ${y - k(4)} Q${k(28)} ${y + k(34)} 0 ${y + k(36)} Q${k(-28)} ${y + k(34)} ${k(-34)} ${y - k(4)} Z`} fill="#5A1E14" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={0} cy={y + k(24)} rx={k(15)} ry={k(8)} fill="#F06A63" />
      </g>
    );
  if (m === "w") return <path d={`M${k(-22)} ${y + k(6)} q${k(7)} ${k(-8)} ${k(14)} 0 t${k(14)} 0 t${k(14)} 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
  if (m === "k") return <path d={`M${k(-20)} ${y} Q0 ${y + k(14)} ${k(20)} ${y}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  return <path d={`M${k(-26)} ${y - k(2)} Q0 ${y + k(22)} ${k(26)} ${y - k(2)}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
};

// ---------- Hirman ----------
// local space: feet at y=0, head centre at y=-470. ~600 units tall.
export function kidHand(p: KPose, side: "l" | "r"): V2 {
  const sgn = side === "l" ? -1 : 1;
  const S: V2 = [sgn * 70, -300 + p.sit * 120];
  const a = p[side];
  if (a.to) return ik(S, a.to, 72, 68, side === "l" ? 1 : -1)[1];
  return fk(S, sgn, a.a1, a.a2, 72, 68)[1];
}
export const Kid: React.FC<{ x: number; y: number; s: number; p: KPose; f: number; flip?: boolean }> = ({ x, y, s, p, f, flip }) => {
  const sitDrop = p.sit * 120;
  void cl;
  const breathe = Math.sin(f * 0.14) * 0.015;
  const sx = s * (1 + p.sq * 0.08);
  const sy = s * (1 - p.sq * 0.08 + breathe);
  const hip = -150 + sitDrop * 0.2;
  const arm = (side: "l" | "r") => {
    const sgn = side === "l" ? -1 : 1;
    const S: V2 = [sgn * 70, -300 + sitDrop];
    const a = p[side];
    const [E, W] = a.to ? ik(S, [a.to[0], a.to[1]], 72, 68, side === "l" ? 1 : -1) : fk(S, sgn, a.a1, a.a2, 72, 68);
    return (
      <g>
        <Limb pts={[S, E, W]} w={38} c="#F7C9A0" sleeve={{ c: "#FFD23F", frac: 0.75 }} />
        <circle cx={W[0]} cy={W[1]} r={24} fill="url(#kskin)" stroke={INK} strokeWidth={6} />
      </g>
    );
  };
  const leg = (sgn: number, ang: number) => {
    if (p.sit > 0.5) {
      // sitting: thighs forward (towards viewer = down a bit), shins down
      const H: V2 = [sgn * 40, -40];
      const K: V2 = [sgn * 62, -12];
      const F: V2 = [sgn * 66, 52];
      return (
        <g>
          <Limb pts={[H, K, F]} w={40} c="#F7C9A0" />
          <ellipse cx={F[0] + sgn * 8} cy={F[1] + 6} rx={34} ry={18} fill="#fff" stroke={INK} strokeWidth={6} />
        </g>
      );
    }
    const r = (ang * Math.PI) / 180;
    const H: V2 = [sgn * 38, hip];
    const F: V2 = [H[0] + Math.sin(r) * 135, H[1] + Math.cos(r) * 135];
    return (
      <g>
        <Limb pts={[H, F]} w={42} c="#F7C9A0" />
        <ellipse cx={F[0] + 10} cy={F[1] - 4} rx={36} ry={19} fill="#fff" stroke={INK} strokeWidth={6} />
        <path d={`M${F[0] - 14} ${F[1] - 12} h30`} stroke="#4E92F0" strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  };
  const capeWave = Math.sin(f * 0.4) * 30 * p.cape;
  return (
    <g transform={`translate(${x} ${y + p.bob}) scale(${flip ? -sx : sx} ${sy})`}>
      <ellipse cx={0} cy={4} rx={130} ry={22} fill="#000" opacity={0.2} />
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
      {leg(-1, p.legL)}
      {leg(1, p.legR)}
      {/* shorts (standing) */}
      {p.sit < 0.5 && <path d="M-66 -190 L66 -190 L70 -118 L8 -112 L0 -132 L-8 -112 L-70 -118 Z" fill="url(#kshorts)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
      {/* T-shirt: to the hip when standing; covers the lap when sitting */}
      {(() => {
        const hem = -168 + p.sit * 120;
        const top = -318 + sitDrop;
        const wHem = 96 + p.sit * 18;
        return (
          <path
            d={`M-72 ${top} Q-92 ${(top + hem) / 2} -${wHem} ${hem} Q0 ${hem + 18} ${wHem} ${hem} Q92 ${(top + hem) / 2} 72 ${top} Q0 ${top - 20} -72 ${top} Z`}
            fill="url(#kshirt)"
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
        );
      })()}
      <path d={`M-30 ${-324 + sitDrop} Q0 ${-300 + sitDrop} 30 ${-324 + sitDrop}`} stroke={INK} strokeWidth={6} fill="none" />
      {/* little sun print */}
      <circle cx={0} cy={-240 + sitDrop * 0.9} r={20} fill="#FF8A3C" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const cy = -240 + sitDrop * 0.9;
        return <path key={i} d={`M${Math.cos(a) * 26} ${cy + Math.sin(a) * 26} L${Math.cos(a) * 36} ${cy + Math.sin(a) * 36}`} stroke="#FF8A3C" strokeWidth={5} strokeLinecap="round" />;
      })}
      {p.star > 0.01 && (
        <g transform={`translate(-46 ${-262 + sitDrop * 0.8}) scale(${p.star}) rotate(${(1 - p.star) * 90})`}>
          <path d="M0 -30 L9 -9 L31 -9 L13 4 L20 27 L0 13 L-20 27 L-13 4 L-31 -9 L-9 -9 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={-5} cy={-6} r={4} fill="#fff" opacity={0.8} />
        </g>
      )}
      {arm("l")}
      {arm("r")}
      <g transform={`translate(0 ${-470 + sitDrop}) rotate(${p.tilt})`}>
        <circle cx={-128} cy={10} r={28} fill="url(#kskin)" stroke={INK} strokeWidth={7} />
        <circle cx={128} cy={10} r={28} fill="url(#kskin)" stroke={INK} strokeWidth={7} />
        <circle cx={0} cy={0} r={135} fill="url(#kskin)" stroke={INK} strokeWidth={8} />
        {/* hair cap + curls */}
        <path d="M-132 -20 C-140 -150 140 -160 132 -22 C110 -70 60 -82 20 -70 C-10 -96 -60 -90 -80 -64 C-100 -60 -120 -44 -132 -20 Z" fill="url(#khair)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-96 -86 Q-40 -40 30 -72 Q70 -50 104 -80 Q60 -120 -96 -86 Z" fill="url(#khair)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M6 -132 q8 -34 34 -30 q-14 10 -12 30" fill="url(#khair)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-70 -110 q20 -16 46 -10 M30 -120 q30 -6 50 12" stroke="#7A5338" strokeWidth={6} fill="none" strokeLinecap="round" />
        <ellipse cx={-48} cy={-48} rx={36} ry={16} fill="#fff" opacity={0.12} transform="rotate(-20 -48 -48)" />
        <Eye x={-48} y={6} e={p.eyes} lx={p.lx} ly={p.ly} />
        <Eye x={48} y={6} e={p.eyes} lx={p.lx} ly={p.ly} />
        <path d={`M-64 ${-32 - p.brow * 8} q16 ${-8 - p.brow * 4} 32 0 M32 ${-32 - p.brow * 8} q16 ${-8 - p.brow * 4} 32 0`} stroke="#4A2A18" strokeWidth={7} fill="none" strokeLinecap="round" />
        <ellipse cx={-82} cy={48} rx={26} ry={15} fill="#FF7B7B" opacity={0.42 + p.blush * 0.35} />
        <ellipse cx={82} cy={48} rx={26} ry={15} fill="#FF7B7B" opacity={0.42 + p.blush * 0.35} />
        <ellipse cx={0} cy={36} rx={12} ry={9} fill="#E9A57C" />
        <MouthG m={p.mouth} y={66} />
      </g>
    </g>
  );
};

// ---------- Mom ----------
// local space: feet at y=0, head centre at y=-800. ~940 units tall.
export type MPose = { l: Arm; r: Arm; legL: number; legR: number; tilt: number; eyes: Eyes; mouth: Mouth; brow: number; lx: number; ly: number; bob: number; sq: number; lean: number };
export const MBASE: MPose = { l: { a1: 14, a2: 8 }, r: { a1: 14, a2: 8 }, legL: 0, legR: 0, tilt: 0, eyes: "o", mouth: "s", brow: 0, lx: 0, ly: 0, bob: 0, sq: 0, lean: 0 };
export const Mom: React.FC<{ x: number; y: number; s: number; p: MPose; f: number; flip?: boolean }> = ({ x, y, s, p, f, flip }) => {
  const breathe = Math.sin(f * 0.11) * 0.01;
  const sx = s * (1 + p.sq * 0.05);
  const sy = s * (1 - p.sq * 0.05 + breathe);
  const fl = flip ? -1 : 1;
  const arm = (side: "l" | "r") => {
    const sgn = side === "l" ? -1 : 1;
    const S: V2 = [sgn * 92, -620];
    const a = p[side];
    let E: V2;
    let W: V2;
    if (a.to) {
      // target given in parent (world) space → convert to local
      const lt: V2 = [((a.to[0] - x) / s) * fl, (a.to[1] - y - p.bob) / s];
      [E, W] = ik(S, lt, 150, 140, side === "l" ? 1 : -1);
    } else [E, W] = fk(S, sgn, a.a1, a.a2, 150, 140);
    return (
      <g>
        <Limb pts={[S, E, W]} w={44} c="#F7C9A0" sleeve={{ c: "#F27560", frac: 1.6 }} />
        <circle cx={W[0]} cy={W[1]} r={27} fill="url(#kskin)" stroke={INK} strokeWidth={6} />
      </g>
    );
  };
  const leg = (sgn: number, ang: number) => {
    const r = (ang * Math.PI) / 180;
    const H: V2 = [sgn * 50, -330];
    const F: V2 = [H[0] + Math.sin(r) * 320, H[1] + Math.cos(r) * 320];
    return (
      <g>
        <Limb pts={[H, F]} w={60} c="#33406B" />
        <ellipse cx={F[0] + 12} cy={F[1] - 6} rx={46} ry={20} fill="#F2F2F2" stroke={INK} strokeWidth={6} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y + p.bob}) scale(${fl * sx} ${sy})`}>
      <ellipse cx={0} cy={4} rx={160} ry={26} fill="#000" opacity={0.2} />
      {leg(-1, p.legL)}
      {leg(1, p.legR)}
      <g transform={`rotate(${p.lean} 0 -330)`}>
        {/* tunic */}
        <path d="M-96 -640 Q-150 -460 -170 -250 Q0 -222 170 -250 Q150 -460 96 -640 Q0 -664 -96 -640 Z" fill="url(#mtunic)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-150 -300 Q0 -276 150 -300" stroke="#C94636" strokeWidth={6} fill="none" />
        {[-430, -380, -330].map((yy) => (
          <circle key={yy} cx={0} cy={yy - 120} r={7} fill="#FFE1D6" stroke={INK} strokeWidth={3} />
        ))}
        {arm("l")}
        {arm("r")}
        <g transform={`translate(0 -800) rotate(${p.tilt})`}>
          {/* scarf back */}
          <path d="M-150 10 C-170 -170 170 -170 150 10 C150 90 120 150 90 170 L-90 170 C-120 150 -150 90 -150 10 Z" fill="url(#mscarf)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={0} cy={10} r={118} fill="url(#kskin)" stroke={INK} strokeWidth={8} />
          {/* hair fringe */}
          <path d="M-104 -30 C-80 -110 80 -118 104 -30 C70 -64 20 -70 -10 -56 C-40 -70 -80 -60 -104 -30 Z" fill="url(#khair)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {/* scarf front rim */}
          <path d="M-128 60 C-150 -150 150 -150 128 60 C120 -30 90 -96 0 -100 C-90 -96 -120 -30 -128 60 Z" fill="url(#mscarf)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-60 -118 Q0 -132 60 -118" stroke="#9FF0E3" strokeWidth={6} fill="none" opacity={0.7} />
          <path d="M90 150 Q150 230 120 330 L70 320 Q90 240 60 170 Z" fill="url(#mscarf)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Eye x={-42} y={10} e={p.eyes} lx={p.lx} ly={p.ly} big={0.85} />
          <Eye x={42} y={10} e={p.eyes} lx={p.lx} ly={p.ly} big={0.85} />
          {p.eyes === "o" && <path d="M-62 -10 l-10 -8 M62 -10 l10 -8" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
          <path d={`M-62 ${-26 - p.brow * 8} q18 -10 34 -2 M28 ${-28 - p.brow * 8} q16 -8 34 2`} stroke="#3A2416" strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={-72} cy={50} rx={22} ry={12} fill="#FF7B7B" opacity={0.4} />
          <ellipse cx={72} cy={50} rx={22} ry={12} fill="#FF7B7B" opacity={0.4} />
          <path d="M-6 26 q6 14 14 4" stroke="#C98760" strokeWidth={5} fill="none" strokeLinecap="round" />
          <g fill="#D9554A">
            <MouthG m={p.mouth} y={66} s={0.9} />
          </g>
        </g>
      </g>
    </g>
  );
};
