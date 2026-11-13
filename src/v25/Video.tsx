// V25 · «طناب» — قصه‌ی گچی آدمک‌خطی (بی‌کلام؛ موزیک + فولی). عمودی ۱۰۸۰×۱۹۲۰، ۳۰fps، ۳۹ث.
// ایده از ژانر ریلزهای گچی «رابطه + مانع» گرفته شده؛ قصه، شخصیت‌ها، صحنه‌ها و پایان مال خودمان است و همه‌چیز کد است.
// دنیا یک صحنه‌ی ثابت است (صخره‌ی او، شاخه و قرقره، زمینِ دختر، صخره‌ی خودِ دختر)؛ هر شات فقط دوربینِ روی همین دنیاست.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";

export const V25_FPS = 30;
export const V25_FRAMES = 1170;
export const V25_LOOK = [12, 66, 92, 150, 250, 336, 372, 440, 468, 500, 580, 650, 700, 735, 760, 772, 778, 784, 790, 812, 840, 875, 930, 1005, 1022, 1045, 1070, 1100, 1130, 1165];

type V2 = [number, number];
const INK = "#EDEBE3";
const GOLD = "#F3C254";
const BG = "#09090A";
const FH = "V25Hand";
const FN = "V25Nast";

if (typeof window !== "undefined") {
  const h = delayRender("v25 fonts");
  Promise.all(
    ([[FH, "fonts/PlaypenSansArabic.ttf"], [FN, "fonts/NotoNastaliqUrdu.ttf"]] as const).map(([fam, file]) =>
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
const EIO = Easing.bezier(0.45, 0, 0.25, 1);
const EOUT = Easing.bezier(0.2, 0.7, 0.3, 1);
const EIN = Easing.bezier(0.5, 0, 0.9, 0.4);
const LIN = (t: number) => t;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
function kf(f: number, keys: [number, number][], e: (t: number) => number = EIO): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * e(f1 === f0 ? 1 : (f - f0) / (f1 - f0));
  }
  return keys[keys.length - 1][1];
}
const win = (f: number, a: number, b: number) => cl((f - a) / (b - a));
function ik(a: V2, t: V2, l1: number, l2: number, sgn: number): [V2, V2] {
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
const P = (p: V2[]) => "M" + p.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join(" L");
function S(p: V2[]): string {
  if (p.length < 3) return P(p);
  let d = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

// ---------- drawing context (stroke width stays constant on screen) ----------
const Cam = createContext({ z: 1, sw: 3.2, boil: 0 });
const Ln: React.FC<{ d: string; w?: number; c?: string; o?: number; fill?: string; sk?: boolean; dash?: number[] }> = ({ d, w = 1, c = INK, o = 1, fill = "none", sk = true, dash }) => {
  const { z, sw, boil } = useContext(Cam);
  const width = (sw * w) / z;
  const da = dash ? dash.map((x) => x / z).join(" ") : undefined;
  const j = (k: string) => (random(`${k}${boil}${d.length}${d.charCodeAt(5) || 0}`) - 0.5) * (2.6 / z);
  return (
    <g>
      <path d={d} fill={fill} stroke={c} strokeOpacity={o} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} />
      {sk && fill === "none" ? (
        <>
          <path d={d} fill="none" stroke={c} strokeOpacity={o * 0.45} strokeWidth={width * 0.62} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${j("a")} ${j("b")})`} />
          <path d={d} fill="none" stroke={c} strokeOpacity={o * 0.28} strokeWidth={width * 0.42} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${j("c")} ${j("e")})`} />
        </>
      ) : null}
    </g>
  );
};
const Hatch: React.FC<{ d: string; o?: number; alt?: boolean; transform?: string }> = ({ d, o = 0.22, alt, transform }) => {
  const { z } = useContext(Cam);
  const id = `${alt ? "h2" : "h1"}-${Math.round(z * 100)}`;
  const sp = 7 / z;
  return (
    <g transform={transform}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={sp} height={sp} patternTransform={`rotate(${alt ? -38 : 38})`}>
          <line x1={0} y1={0} x2={0} y2={sp} stroke={INK} strokeWidth={1.25 / z} />
        </pattern>
      </defs>
      <path d={d} fill={`url(#${id})`} opacity={o} />
    </g>
  );
};
const Scale: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => {
  const c = useContext(Cam);
  return <Cam.Provider value={{ ...c, z: c.z * k }}>{children}</Cam.Provider>;
};

// ---------- world ----------
const GROUND = 1580;
const GX = 309; // her rope line
const PUL: V2 = [320, 118];
const ROPE_L: V2 = [309, 120];
const ROPE_R: V2 = [331, 120];
const MS = 0.72;
const GS = 0.66;
const FACE: V2[] = [
  [606, 1580], [598, 1520], [612, 1470], [596, 1420], [604, 1370], [590, 1330], [606, 1280], [594, 1230], [612, 1180], [600, 1140], [618, 1100],
  [604, 1050], [640, 1010], [668, 985], [640, 960], [616, 930], [628, 890], [610, 850], [624, 800], [606, 760], [618, 720], [600, 680], [614, 640],
  [604, 600], [622, 560], [610, 520], [626, 480], [614, 440], [632, 400], [640, 360], [652, 330],
];
const FACE2: V2[] = [
  [228, 1580], [236, 1520], [222, 1470], [238, 1410], [226, 1350], [240, 1290], [224, 1230], [236, 1170], [220, 1110], [234, 1050], [218, 990],
  [232, 930], [216, 870], [230, 810], [214, 750], [226, 690], [212, 630], [220, 590], [206, 560],
];
const fxOf = (pts: V2[]) => (y: number) => {
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x0, y0] = pts[i - 1];
    if (y >= y1 && y <= y0) return lerp(x0, x1, (y0 - y) / (y0 - y1));
  }
  return y > pts[0][1] ? pts[0][0] : pts[pts.length - 1][0];
};
const FX = fxOf(FACE);
const FX2 = fxOf(FACE2);
const HOOK2: V2 = [204, 552];
const LABELS: { y: number; t: string; at: number }[] = [
  { y: 1440, t: "بی‌پولی", at: 112 },
  { y: 1170, t: "اولین کار", at: 248 },
  { y: 925, t: "وام", at: 318 },
  { y: 660, t: "شرکت خودش", at: 580 },
  { y: 410, t: "موفقیت", at: 606 },
];

// ---------- timing (frames) ----------
const CUT_HOOK = 46; // snip heard in the hook
const SNIP = 778; // real snip
const SLIP = 332;
const BANGLE_UP = 462;
const LAND = { m1: 650, m2: 662, car: 676, house: 692 };

// his hip height over the story
function hisHipY(f: number): number {
  if (f < SLIP) return kf(f, [[105, 1500], [195, 1330], [285, 1135], [SLIP, 1000]], LIN);
  if (f < 346) return kf(f, [[SLIP, 1000], [338, 1056], [346, 1045]], EOUT);
  if (f < 515) return 1045 + Math.sin(f * 0.09) * 2;
  return kf(f, [[515, 1045], [540, 985], [606, 318]], LIN);
}
const STEP = 40;

// ---------- characters ----------
type Face = { lx?: number; ly?: number; brow?: number; raise?: number; mouth?: number; open?: number; blink?: number; grit?: number; tear?: number; sweat?: number };
type Pose = {
  who: "m" | "g";
  hip: V2;
  s: number;
  lean?: number;
  tilt?: number;
  hands: [V2, V2];
  feet: [V2, V2];
  face: Face;
  armB?: [number, number];
  legB?: [number, number];
  dir?: number;
  bangle?: number; // 1 = on her left wrist
  prop?: (hand: V2, i: number) => React.ReactNode;
};

const Head: React.FC<{ who: "m" | "g"; fc: Face; f: number; small: boolean; dir: number }> = ({ who, fc, f, small, dir }) => {
  const lx = fc.lx ?? 0;
  const ly = fc.ly ?? 0;
  const ox = lx * 7;
  const oy = ly * 5;
  const ex = who === "m" ? 11 : 9;
  const ey = who === "m" ? -2 : 1;
  const blink = cl(fc.blink ?? 0);
  const brow = fc.brow ?? 0;
  const raise = fc.raise ?? 0;
  const tailA = Math.sin(f * 0.11) * 0.12 + 0.1;
  const back = dir >= 0 ? -1 : 1;
  const eyes = [-1, 1].map((sd) => {
    const cx = sd * ex + ox;
    const cy = ey + oy;
    if (small) return <circle key={sd} cx={cx} cy={cy} r={4.5} fill={INK} />;
    return (
      <g key={sd}>
        {blink < 0.6 ? (
          <>
            <ellipse cx={cx} cy={cy} rx={4.4} ry={5.8 * (1 - blink)} fill={INK} />
            <circle cx={cx - 1.3} cy={cy - 2.2} r={0.8} fill={BG} />
          </>
        ) : (
          <Ln d={P([[cx - 6, cy], [cx + 6, cy]])} w={0.8} sk={false} />
        )}
        <Ln d={P([[cx + sd * 7, cy - 13 - raise * 4], [cx - sd * 5, cy - 13 - raise * 4 - brow * 5]])} w={0.85} sk={false} />
      </g>
    );
  });
  const my = (who === "m" ? 14 : 15) + oy;
  const extras = small ? null : (
    <g>
      <Ln d={`M${ox + 1} ${oy + 3} q 3.5 4 -1 6.5`} w={0.6} sk={false} o={0.85} />
      {who === "g" ? (
        <>
          {[-1, 1].map((sd) => (
            <Ln key={sd} d={`M${sd * ex + ox + sd * 3.5} ${ey + oy - 5} l ${sd * 3} -3 M${sd * ex + ox + sd * 1} ${ey + oy - 6} l ${sd * 1.5} -3.6`} w={0.5} sk={false} />
          ))}
          {[-1, 1].map((sd) => (
            <Ln key={`c${sd}`} d={`M${sd * 15 + ox - 3} ${11 + oy} l 2.5 -3 M${sd * 15 + ox} ${11.5 + oy} l 2.5 -3 M${sd * 15 + ox + 3} ${12 + oy} l 2.5 -3`} w={0.4} o={0.55} sk={false} />
          ))}
        </>
      ) : null}
    </g>
  );
  let mouth: React.ReactNode = null;
  if (!small) {
    if ((fc.grit ?? 0) > 0.3) {
      mouth = (
        <g>
          <rect x={ox - 8} y={my - 4} width={16} height={8} rx={2} fill={BG} stroke={INK} strokeWidth={0.1} />
          <Ln d={`M${ox - 8} ${my} L${ox + 8} ${my}`} w={0.6} fill="none" sk={false} />
          <Ln d={`M${ox - 8} ${my - 4} L${ox + 8} ${my - 4} L${ox + 8} ${my + 4} L${ox - 8} ${my + 4} Z`} w={0.8} sk={false} />
        </g>
      );
    } else if ((fc.open ?? 0) > 0.05) {
      mouth = <Ln d={`M${ox} ${my - (fc.open ?? 0) * 6} a ${4 + (fc.open ?? 0) * 2} ${(fc.open ?? 0) * 6} 0 1 0 0.01 0 Z`} w={0.85} fill={BG} sk={false} />;
    } else {
      mouth = <Ln d={`M${ox - 8} ${my} Q${ox} ${my + (fc.mouth ?? 0) * 8} ${ox + 8} ${my}`} w={0.85} sk={false} />;
    }
  }
  const tear = fc.tear ?? 0;
  const sweat = fc.sweat ?? 0;
  return (
    <g>
      {who === "g" ? (
        <>
          {/* scarf tail flowing behind */}
          <Ln
            d={
              S([
                [back * 6, 33],
                [back * (20 + Math.sin(f * 0.13) * 2), 46],
                [back * (30 + Math.sin(f * 0.11 + 1) * 4), 62 + tailA * 20],
                [back * (34 + Math.sin(f * 0.09 + 2) * 6), 80 + tailA * 30],
              ]) +
              " L " +
              `${back * (44 + Math.sin(f * 0.09 + 2) * 6)} ${74 + tailA * 30} ` +
              S([
                [back * (44 + Math.sin(f * 0.09 + 2) * 6), 74 + tailA * 30],
                [back * (40 + Math.sin(f * 0.11 + 1) * 4), 56 + tailA * 20],
                [back * (30 + Math.sin(f * 0.13) * 2), 40],
                [back * 14, 30],
              ]).replace(/^M/, "L")
            }
            fill={BG}
            w={1}
            sk={false}
          />
          <Ln d="M-37 6 C -42 -32 -22 -46 0 -46 C 22 -46 42 -32 37 6 C 35 26 18 36 0 38 C -18 36 -35 26 -37 6 Z" fill={BG} w={1} sk={false} />
          <Ln d="M-37 6 C -42 -32 -22 -46 0 -46 C 22 -46 42 -32 37 6 C 35 26 18 36 0 38 C -18 36 -35 26 -37 6" w={1} />
          <Hatch d="M-37 6 C -42 -32 -22 -46 0 -46 C 22 -46 42 -32 37 6 C 35 26 18 36 0 38 C -18 36 -35 26 -37 6 Z" o={0.4} alt />
          <Ln d="M-27 -24 Q 0 -36 27 -24" w={0.55} o={0.6} sk={false} />
          <ellipse cx={0} cy={3} rx={25} ry={28} fill={BG} />
          <Ln d="M0 -25 C 16 -25 25 -12 25 3 C 25 20 14 31 0 31 C -14 31 -25 20 -25 3 C -25 -12 -16 -25 0 -25 Z" w={0.9} />
          <Ln d={P([[back * 6, 34], [back * 12, 31], [back * 9, 39]])} w={0.8} sk={false} />
          {!small ? <Ln d="M-17 -21 q 7 2 12 9 M-9 -24 q 8 2 13 10 M-1 -25 q 7 1 11 8 M6 -24 q 5 2 8 6" w={0.55} /> : null}
        </>
      ) : (
        <>
          <circle cx={0} cy={0} r={32} fill={BG} />
          <Ln d="M0 -32 C 18 -32 32 -18 32 0 C 32 18 18 32 0 32 C -18 32 -32 18 -32 0 C -32 -18 -18 -32 0 -32 Z" w={1} />
          <path d="M-31 -6 C -33 -30 -14 -42 4 -40 C 22 -38 33 -26 31 -6 C 24 -18 10 -23 -6 -25 C -16 -26 -26 -19 -31 -6 Z" fill={INK} opacity={0.9} />
          {!small ? <Ln d="M-31 -3 q -6 4 0 10 M31 -3 q 6 4 0 10" w={0.7} sk={false} /> : null}
          {!small ? <path d="M-18 -30 q 10 -6 22 -4 M-10 -35 q 12 -4 24 1 M8 -36 q 9 2 16 9" stroke={BG} strokeWidth={1.4} fill="none" strokeLinecap="round" /> : null}
        </>
      )}
      {eyes}
      {extras}
      {mouth}
      {tear > 0.02 && !small ? (
        <path d={`M${-ex + ox - 2} ${ey + oy + 6 + tear * 26} q 5 8 0 12 q -5 -4 0 -12 Z`} fill={INK} opacity={cl(1.4 - tear)} />
      ) : null}
      {sweat > 0.02 && !small ? <path d={`M${30} ${-20 + sweat * 22} q 3.5 6 0 9 q -3.5 -3 0 -9 Z`} fill={INK} opacity={cl(1.3 - sweat)} /> : null}
    </g>
  );
};

const Figure: React.FC<{ p: Pose; f: number }> = ({ p, f }) => {
  const { z } = useContext(Cam);
  const s = p.s;
  const lean = p.lean ?? 0;
  const tilt = p.tilt ?? 0;
  const dir = p.dir ?? 1;
  const up = (L: number): V2 => [Math.sin(lean) * L, -Math.cos(lean) * L];
  const neck = add(p.hip, up(88 * s));
  const sh = add(p.hip, up(76 * s));
  const hc = add(neck, [Math.sin(lean + tilt) * 34 * s, -Math.cos(lean + tilt) * 34 * s]);
  const lA = 56 * s;
  const lL = 62 * s;
  const ab = p.armB ?? [1, -1];
  const lb = p.legB ?? [-dir, -dir];
  const arms = p.hands.map((h, i) => ik(sh, h, lA, lA, ab[i]));
  const legs = p.feet.map((ft, i) => ik([p.hip[0] + (i ? 5 : -5) * s, p.hip[1]], ft, lL, lL, lb[i]));
  const small = 32 * s * z < 15;
  const rot = (lean * 180) / Math.PI;
  return (
    <g>
      {legs.map(([knee, foot], i) => (
        <g key={i}>
          <Ln d={P([[p.hip[0] + (i ? 5 : -5) * s, p.hip[1]], knee, foot])} w={1} />
          <Ln d={`M${foot[0] - 3 * s * dir} ${foot[1] - 3 * s} q ${dir * 12 * s} ${-3 * s} ${dir * 14 * s} ${2 * s} q ${-dir * 6 * s} ${4 * s} ${-dir * 14 * s} ${1 * s} Z`} w={0.9} fill={BG} sk={false} />
        </g>
      ))}
      <g transform={`translate(${p.hip[0]} ${p.hip[1]}) rotate(${rot})`}>
        <Scale k={s}>
          {p.who === "m" ? (
            <>
              <rect x={-14} y={-94} width={28} height={100} rx={12} fill={BG} />
              <Hatch d="M-14 -82 Q -14 -94 -2 -94 L 2 -94 Q 14 -94 14 -82 L 14 -6 Q 14 6 2 6 L -2 6 Q -14 6 -14 -6 Z" o={0.26} />
              <Ln d="M-14 -82 Q -14 -94 -2 -94 L 2 -94 Q 14 -94 14 -82 L 14 -6 Q 14 6 2 6 L -2 6 Q -14 6 -14 -6 Z" w={1} />
              <Ln d="M-7 -94 L 0 -84 L 7 -94" w={0.6} sk={false} />
              <Ln d="M-13 -4 L 13 -4" w={0.6} o={0.7} sk={false} />
            </>
          ) : (
            <>
              <path d="M-11 -88 L 11 -88 L 40 34 Q 0 44 -40 34 Z" fill={BG} />
              <Hatch d="M-11 -88 L 11 -88 L 40 34 Q 0 44 -40 34 Z" o={0.34} />
              <Ln d="M-11 -88 L 11 -88 L 40 34 Q 0 44 -40 34 Z" w={1} />
              <Ln d="M-4 -40 L -12 30 M 10 -20 L 16 32" w={0.45} o={0.5} sk={false} />
              <Ln d="M-15 -60 Q 0 -54 15 -60" w={0.55} o={0.55} sk={false} />
            </>
          )}
        </Scale>
      </g>
      {arms.map(([elb, hand], i) => (
        <g key={i}>
          <Ln d={P([sh, elb, hand])} w={1} />
          <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${(Math.atan2(hand[1] - elb[1], hand[0] - elb[0]) * 180) / Math.PI})`}>
            <>
              <path d="M-3 -4.6 C 3 -6 8.5 -4 8.5 0 C 8.5 4 3 5.6 -3 4.6 C -5 4 -5 -4 -3 -4.6 Z" fill={BG} transform={`scale(${s})`} />
              <Ln d={`M${-3 * s} ${-4.6 * s} C ${3 * s} ${-6 * s} ${8.5 * s} ${-4 * s} ${8.5 * s} 0 C ${8.5 * s} ${4 * s} ${3 * s} ${5.6 * s} ${-3 * s} ${4.6 * s}`} w={0.85} sk={false} />
              <Ln d={`M${1 * s} ${(i ? 4.6 : -4.6) * s} q ${3 * s} ${(i ? 4 : -4) * s} ${6 * s} ${(i ? 2.5 : -2.5) * s}`} w={0.7} sk={false} />
            </>
          </g>
          {i === 0 && (p.bangle ?? 0) > 0.5 ? (
            <g filter="url(#glow)">
              <ellipse
                cx={lerp(elb[0], hand[0], 0.78)}
                cy={lerp(elb[1], hand[1], 0.78)}
                rx={6.5 * s}
                ry={3 * s}
                fill="none"
                stroke={GOLD}
                strokeWidth={(3.2 * 1.1) / z}
                transform={`rotate(${(Math.atan2(hand[1] - elb[1], hand[0] - elb[0]) * 180) / Math.PI + 90} ${lerp(elb[0], hand[0], 0.78)} ${lerp(elb[1], hand[1], 0.78)})`}
              />
            </g>
          ) : null}
          {p.prop ? p.prop(hand, i) : null}
        </g>
      ))}
      <g transform={`translate(${hc[0]} ${hc[1]}) rotate(${((lean + tilt) * 180) / Math.PI}) scale(${s})`}>
        <Scale k={s}>
          <Head who={p.who} fc={p.face} f={f} small={small} dir={dir} />
        </Scale>
      </g>
    </g>
  );
};

// climbing pose on a face. side = 1 → wall on the right of the climber.
function climbPose(who: "m" | "g", hipY: number, base: number, fx: (y: number) => number, side: number, s: number, face: Face): Pose {
  const u = (base - hipY) / STEP;
  const REACH = 178 * s;
  const FOOT = 62 * s;
  const sway = Math.sin(u * Math.PI) * 4 * s;
  const hip: V2 = [fx(hipY) - side * 46 * s + sway * side, hipY];
  const limb = (k: number, extra: number, off: number, sign: number): V2 => {
    const uk = u + k * 0.5 + extra;
    const i = Math.floor(uk);
    const fr = uk - i;
    const yAt = (j: number) => base - (j - k * 0.5 - extra) * STEP + sign * off;
    if (fr < 0.7) return [fx(yAt(i)) - side * 3, yAt(i)];
    const t = (fr - 0.7) / 0.3;
    const y = lerp(yAt(i), yAt(i + 1), EIO(t));
    return [fx(y) - side * (3 + Math.sin(Math.PI * t) * 16 * s), y];
  };
  return {
    who,
    hip,
    s,
    lean: side * 0.2,
    tilt: side * -0.05,
    hands: [limb(0, 0, REACH, -1), limb(1, 0, REACH, -1)],
    feet: [limb(0, 0.25, FOOT, 1), limb(1, 0.25, FOOT, 1)],
    armB: [-side, -side],
    legB: [side, side],
    dir: side,
    face,
  };
}

function hisFace(f: number): Face {
  const base: Face = { lx: 0.7, ly: -0.8, brow: -0.3, mouth: 0.1, blink: f % 97 < 3 ? 1 : 0 };
  if (f >= 240 && f < SLIP) base.sweat = ((f - 240) % 40) / 40;
  if (f >= SLIP && f < 497) return { lx: 0.2, ly: -0.6, brow: 1, raise: 1, open: f < 350 ? 0.7 : 0, mouth: -0.7, sweat: ((f - SLIP) % 34) / 34 };
  if (f >= 497 && f < 515) return { lx: -0.2, ly: 0.6, brow: 0.2, raise: 0.6, mouth: 0.8 };
  return base;
}

function hisPose(f: number): Pose {
  const y = hisHipY(f);
  if (f < 620) {
    const p = climbPose("m", y, 1500, FX, 1, MS, hisFace(f));
    if (f >= SLIP && f < 348) {
      const t = (f - SLIP) / 16;
      p.hands = [
        [p.hip[0] - 4 + Math.sin(f * 1.3) * 10, y - 118 + Math.cos(f * 1.1) * 8],
        [p.hip[0] + 20 + Math.sin(f * 1.7) * 8, y - 110],
      ];
      p.feet = [
        [p.hip[0] - 8 + Math.sin(f) * 8, y + 86],
        [p.hip[0] + 10 + Math.cos(f) * 6, y + 84],
      ];
      p.lean = 0.05 + t * 0.1;
    }
    if (f >= 490 && f < 512) {
      // takes the bangle at the harness, looks at it
      const k = win(f, 490, 498);
      p.hands = [[lerp(p.hands[0][0], p.hip[0] + 4, k), lerp(p.hands[0][1], y - 40, k)], p.hands[1]];
    }
    return p;
  }
  // standing on top
  const facingLeft = f >= 712;
  const dir = facingLeft ? -1 : 1;
  const armsUp = win(f, 636, 646) * (1 - win(f, 694, 706));
  const hip: V2 = [720, 241];
  let hands: [V2, V2] = [
    [lerp(700, 676, armsUp), lerp(262, 122, armsUp)],
    [lerp(740, 764, armsUp), lerp(262, 122, armsUp)],
  ];
  let face: Face = { lx: dir * 0.5, ly: -0.2, mouth: 0.9, brow: 0.2, raise: 0.4, open: armsUp > 0.5 ? 0.5 : 0 };
  if (f >= 650 && f < 712) face = { lx: kf(f, [[650, 0.8], [668, -0.2], [686, 1], [704, 0.4]]), ly: -0.1, mouth: 1, raise: 0.5, open: armsUp > 0.5 ? 0.6 : 0 };
  if (facingLeft) {
    const look = win(f, 716, 728);
    face = {
      lx: -0.9,
      ly: lerp(0, 0.9, look),
      mouth: kf(f, [[716, 0.8], [736, 0.8], [748, 0]]),
      brow: kf(f, [[736, 0], [748, -0.4]]),
      blink: f > 739 && f < 743 ? 1 : 0,
    };
    const take = win(f, 744, 752);
    const raiseS = win(f, 752, 764);
    const grab = win(f, 728, 740);
    hands = [
      [lerp(700, 697, grab), lerp(262, 229.5, grab)],
      [lerp(lerp(740, 734, take), 681, raiseS), lerp(lerp(262, 252, take), 194, raiseS)],
    ];
    if (f >= 764) hands[1] = [681, 194];
    if (f >= SNIP + 6) face = { lx: -0.6, ly: 0.7, mouth: -0.1, brow: -0.2 };
  }
  return {
    who: "m",
    hip,
    s: MS,
    hands,
    feet: [
      [710, 330],
      [732, 330],
    ],
    face,
    dir,
    armB: [1, -1],
    legB: [-dir, -dir],
    prop: f >= 750 && f < 800 ? (h, i) => (i === 1 ? <Scissors at={h} open={kf(f, [[752, 0.1], [766, 0.55], [772, 0.55], [SNIP, 0]], EIN)} /> : null) : undefined,
  };
}

const Scissors: React.FC<{ at: V2; open: number }> = ({ at, open }) => {
  // pivot below the hand, blades point down across the rope
  const pv: V2 = [at[0], at[1] + 18];
  const a = open * 22;
  const blade = (sg: number) => (
    <g transform={`rotate(${sg * a} ${pv[0]} ${pv[1]})`}>
      <Ln d={`M${pv[0] - 2.2} ${pv[1]} L ${pv[0]} ${pv[1] + 26} L ${pv[0] + 2.2} ${pv[1]} Z`} w={0.8} fill={BG} sk={false} />
      <Ln d={`M${pv[0] - 2.2} ${pv[1]} L ${pv[0]} ${pv[1] + 26} L ${pv[0] + 2.2} ${pv[1]}`} w={0.8} />
      <Ln d={`M${pv[0]} ${pv[1]} L ${pv[0] + sg * 3} ${pv[1] - 8} a 3.6 3.6 0 1 0 0.01 0`} w={0.8} />
    </g>
  );
  return (
    <g>
      {blade(-1)}
      {blade(1)}
      <circle cx={pv[0]} cy={pv[1]} r={1.3} fill={INK} />
    </g>
  );
};

// her standing / belaying pose
function herPose(f: number): Pose {
  const s = GS;
  const climbing = f >= 1024;
  if (climbing) {
    const k = win(f, 1024, 1040);
    const hy = kf(f, [[1030, 1498], [1170, 1270]], LIN);
    const face: Face = { lx: -0.6, ly: -0.8, brow: -0.5, mouth: 0, blink: f % 89 < 3 ? 1 : 0 };
    const c = climbPose("g", hy, 1498, FX2, -1, s, face);
    if (k < 1) {
      const st = standPose(f);
      c.hip = [lerp(st.hip[0], c.hip[0], k), lerp(st.hip[1], c.hip[1], k)];
      c.hands = [0, 1].map((i) => [lerp(st.hands[i][0], c.hands[i][0], k), lerp(st.hands[i][1], c.hands[i][1], k)] as V2) as [V2, V2];
      c.feet = [0, 1].map((i) => [lerp(st.feet[i][0], c.feet[i][0], k), lerp(st.feet[i][1], c.feet[i][1], k)] as V2) as [V2, V2];
    }
    return c;
  }
  return standPose(f);
}

function pulling(f: number): number {
  return (f >= 108 && f < SLIP) || (f >= 515 && f < 618) ? 1 : 0;
}

function standPose(f: number): Pose {
  const s = GS;
  const yank = f >= 345 && f < 405 ? kf(f, [[346, 0], [350, 1], [358, 0.7], [370, 0]], EOUT) : 0;
  const back = f >= 345 && f < 405 ? kf(f, [[356, 0], [372, 1], [404, 0.8]]) : f >= 1012 && f < 1030 ? kf(f, [[1012, 0], [1017, 0.8], [1024, 0.3]]) : 0;
  const slide = f >= 345 && f < 2000 && f < 405 ? kf(f, [[346, 0], [356, 16]], EOUT) : 0;
  const breathe = Math.sin(f * 0.13) * 0.8;
  const hip: V2 = [GX - 30 + yank * 10 - back * 10 + slide, GROUND - 82 - yank * 9 + back * 4 + breathe];
  const lean = -0.05 + yank * 0.24 - back * 0.3;
  const sh: V2 = [hip[0] + Math.sin(lean) * 76 * s, hip[1] - Math.cos(lean) * 76 * s];
  const pl = f >= 515 && f < 618 ? 1.6 : 1;
  const ph = (f * pl) / 20;
  let hands = [0, 1].map((k) => {
    const restY = sh[1] - 40 * s + k * 18 * s;
    if (!pulling(f)) return [GX, restY] as V2;
    const t = (((ph + k * 0.5) % 1) + 1) % 1;
    const top = sh[1] - 50 * s;
    const bot = sh[1] + 20 * s;
    if (t < 0.62) return [GX, lerp(top, bot, t / 0.62)] as V2;
    const e = (t - 0.62) / 0.38;
    return [GX - 4 - 10 * s * Math.sin(Math.PI * e), lerp(bot, top, EIO(e))] as V2;
  }) as [V2, V2];
  let face: Face = { lx: 0.35, ly: -1, mouth: 0.35, brow: 0, blink: f % 83 < 3 ? 1 : 0 };
  if (pulling(f)) face = { lx: 0.4, ly: -1, mouth: 0, brow: -0.3, blink: f % 83 < 3 ? 1 : 0 };
  let bangle = f < 432 ? 1 : 0;
  // hook (flash-forward) face
  if (f < 105) {
    face = {
      lx: 0.2,
      ly: kf(f, [[0, -1], [70, -1], [90, -0.4]]),
      mouth: kf(f, [[0, 0.6], [48, 0.6], [56, 0], [80, -0.8]]),
      raise: kf(f, [[48, 0], [54, 1], [70, 1], [82, 0.2]]),
      brow: kf(f, [[60, 0], [80, 1]]),
      open: f >= 52 && f < 70 ? 0.45 : 0,
      blink: f > 84 && f < 88 ? 1 : 0,
    };
    bangle = 0;
  }
  // yank
  if (f >= 345 && f < 405) {
    face = { lx: 0.3, ly: -0.9, brow: -0.9, grit: f > 356 ? 1 : 0, open: f < 356 ? 0.6 : 0, raise: f < 356 ? 1 : 0 };
  }
  // bangle sequence
  if (f >= 405 && f < 485) {
    const look = win(f, 410, 418) * (1 - win(f, 448, 456));
    face = { lx: lerp(0.3, -0.5, look), ly: lerp(-1, 0.7, look), brow: kf(f, [[405, 0.8], [440, 0.6], [456, -0.4]]), mouth: kf(f, [[405, -0.4], [445, 0], [470, 0.5]]), blink: f > 440 && f < 444 ? 1 : 0 };
    const off = win(f, 424, 434);
    const toRope = win(f, 446, 458);
    const back2 = win(f, 466, 476);
    const chest: V2 = [hip[0] + 8, sh[1] + 24 * s];
    hands = [
      [lerp(GX, chest[0], off * (1 - back2)), lerp(hands[0][1], chest[1], off * (1 - back2))],
      [
        lerp(lerp(GX, chest[0] + 6, off), GX, toRope) * (1 - back2) + GX * back2,
        lerp(lerp(hands[1][1], chest[1] + 2, off), sh[1] - 66 * s, toRope) * (1 - back2) + hands[1][1] * back2,
      ],
    ];
    bangle = f < 432 ? 1 : 0;
  }
  // after the cut
  if (f >= 795) {
    const fall = f - 803;
    face = {
      lx: kf(f, [[795, 0.2], [880, 0], [912, -0.2], [922, -1], [985, -0.6]]),
      ly: kf(f, [[795, -1], [812, -1], [840, -0.6], [870, 0.8], [905, 0.7], [918, -0.1], [985, -0.9]]),
      mouth: kf(f, [[795, 0.7], [806, 0.7], [812, 0], [832, -0.9], [905, -0.6], [915, 0]]),
      raise: kf(f, [[806, 0], [812, 1], [826, 1], [836, 0.2], [905, 0]]),
      brow: kf(f, [[812, 0], [834, 1], [905, 0.9], [914, -0.6]]),
      open: fall > 4 && fall < 24 ? 0.4 : 0,
      tear: f >= 842 && f < 905 ? (f - 842) / 63 : 0,
      blink: (f > 860 && f < 864) || (f > 906 && f < 910) ? 1 : 0,
    };
    const coil = win(f, 958, 986);
    const throwK = win(f, 990, 1006);
    if (f >= 958 && f < 1012) {
      hands = [
        [lerp(GX, GX - 8, coil), lerp(sh[1] - 40 * s, sh[1] + 18 * s, coil)],
        [lerp(GX, GX + 8, coil), lerp(sh[1] - 22 * s, sh[1] + 10 * s, coil)],
      ];
      if (throwK > 0) {
        hands[1] = [lerp(GX + 8, GX - 30, EOUT(throwK)), lerp(sh[1] + 10 * s, sh[1] - 90 * s, EOUT(throwK))];
      }
    }
    if (f >= 1012) {
      hands = [
        [lerp(GX - 10, GX - 22, win(f, 1012, 1016)), sh[1] - 30 * s],
        [GX - 20, sh[1] - 50 * s],
      ];
    }
  }
  return {
    who: "g",
    hip,
    s,
    lean,
    hands,
    feet: [
      [GX - 44 + yank * 14 + slide, GROUND],
      [GX - 18 + yank * 14 + slide, GROUND],
    ],
    face,
    dir: f >= 912 ? -1 : 1,
    armB: [-1, -1],
    legB: [-1, -1],
    bangle,
  };
}

// ---------- props ----------
const Money: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${k * 2} ${-k * 9})`}>
        <rect x={-30} y={-9} width={60} height={9} fill={BG} />
        <Ln d="M-30 -9 L30 -9 L30 0 L-30 0 Z" w={0.8} />
      </g>
    ))}
    <Ln d="M-26 -34 L30 -34 L30 -27 L-26 -27 Z" w={0.8} fill={BG} sk={false} />
    <Ln d="M-26 -34 L30 -34 L30 -27 L-26 -27 Z" w={0.8} />
    <Ln d="M2 -30.5 m -4 0 a 4 3 0 1 0 8 0 a 4 3 0 1 0 -8 0" w={0.6} sk={false} />
    <Ln d="M-8 -36 L-8 -25 M12 -36 L12 -25" w={0.5} o={0.7} sk={false} />
  </g>
);
const Car: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-58 -14 L-56 -30 L-32 -34 L-20 -52 L22 -52 L36 -34 L56 -30 L58 -14 Z" fill={BG} />
    <Ln d="M-58 -14 L-56 -30 L-32 -34 L-20 -52 L22 -52 L36 -34 L56 -30 L58 -14 L44 -14 M-28 -14 L28 -14 M-58 -14 L-44 -14" w={0.9} />
    <Ln d="M-26 -36 L-17 -48 L-2 -48 L-2 -36 Z M4 -36 L4 -48 L19 -48 L29 -36 Z" w={0.7} />
    {[-36, 36].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-12} r={10} fill={BG} />
        <Ln d={`M${cx + 10} -12 a 10 10 0 1 0 -0.01 0 Z`} w={0.9} />
        <circle cx={cx} cy={-12} r={2.5} fill={INK} />
      </g>
    ))}
    <Ln d="M52 -26 l 5 0" w={0.8} sk={false} />
  </g>
);
const House: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-44 0 L-44 -62 L0 -98 L44 -62 L44 0 Z" fill={BG} />
    <Ln d="M-44 0 L-44 -62 L44 -62 L44 0 Z" w={0.9} />
    <Ln d="M-52 -56 L0 -100 L52 -56" w={0.95} />
    <Ln d="M22 -80 L22 -100 L32 -100 L32 -72" w={0.8} />
    <Ln d="M-10 0 L-10 -30 L10 -30 L10 0" w={0.8} />
    <Ln d="M-36 -48 L-20 -48 L-20 -32 L-36 -32 Z M-28 -48 L-28 -32 M20 -48 L36 -48 L36 -32 L20 -32 Z M28 -48 L28 -32" w={0.65} />
  </g>
);
function dropY(f: number, land: number, h = 420): { dy: number; sq: number; on: boolean } {
  if (f < land - 14) return { dy: 0, sq: 1, on: false };
  const t = cl((f - (land - 14)) / 14);
  const dy = -(1 - t * t) * h;
  const after = f - land;
  const sq = after >= 0 && after < 8 ? 1 - Math.sin((after / 8) * Math.PI) * 0.12 : 1;
  return { dy, sq, on: true };
}
const Dust: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 1 }) => {
  const t = (f - at) / 14;
  if (t < 0 || t > 1) return null;
  return (
    <g opacity={1 - t}>
      {[-1, 1].map((sd) => (
        <Ln key={sd} d={`M${x + sd * (10 + t * 30) * size} ${y - 2} q ${sd * 8 * size} ${-8 * size} ${sd * 16 * size} ${-2 * size}`} w={0.7} sk={false} />
      ))}
      {[-1, 1].map((sd) => (
        <Ln key={`b${sd}`} d={`M${x + sd * (4 + t * 16) * size} ${y - 6 * size} q ${sd * 6 * size} ${-10 * size} ${sd * 12 * size} ${-6 * size}`} w={0.6} sk={false} />
      ))}
    </g>
  );
};
const Spark: React.FC<{ x: number; y: number; f: number; at: number; r?: number; c?: string }> = ({ x, y, f, at, r = 10, c = INK }) => {
  const t = (f - at) / 10;
  if (t < 0 || t > 1) return null;
  return (
    <g opacity={1 - t * 0.8}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const a = (k / 8) * Math.PI * 2 + 0.3;
        const r0 = r * (0.3 + t * 0.7);
        const r1 = r * (0.7 + t * 0.9);
        return <Ln key={k} d={P([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]])} w={0.7} c={c} sk={false} />;
      })}
    </g>
  );
};
const Glint: React.FC<{ x: number; y: number; f: number; at: number; r: number }> = ({ x, y, f, at, r }) => {
  const t = (f - at) / 16;
  if (t < 0 || t > 1) return null;
  const k = Math.sin(t * Math.PI);
  return (
    <g filter="url(#glow)" opacity={k}>
      <path d={`M${x} ${y - r * k} L${x + r * 0.18} ${y - r * 0.18} L${x + r * k} ${y} L${x + r * 0.18} ${y + r * 0.18} L${x} ${y + r * k} L${x - r * 0.18} ${y + r * 0.18} L${x - r * k} ${y} L${x - r * 0.18} ${y - r * 0.18} Z`} fill={GOLD} />
    </g>
  );
};

// rope: thick chalk line with braid dashes when close
const Rope: React.FC<{ pts: V2[]; lin?: boolean }> = ({ pts, lin }) => {
  const { z, sw } = useContext(Cam);
  const d = lin ? P(pts) : S(pts);
  let ticks = "";
  if (z > 2.4) {
    const sp = 7 / z;
    const r = (sw * 1.7) / z / 2;
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const L = Math.hypot(x1 - x0, y1 - y0);
      if (L < 1e-6) continue;
      const tx = (x1 - x0) / L;
      const ty = (y1 - y0) / L;
      for (let t = sp - acc; t < L; t += sp) {
        const cx = x0 + tx * t;
        const cy = y0 + ty * t;
        ticks += `M${(cx - ty * r + tx * r * 0.7).toFixed(2)} ${(cy + tx * r + ty * r * 0.7).toFixed(2)} L${(cx + ty * r - tx * r * 0.7).toFixed(2)} ${(cy - tx * r - ty * r * 0.7).toFixed(2)} `;
      }
      acc = (acc + L) % sp;
    }
  }
  return (
    <g>
      <Ln d={d} w={1.7} />
      {ticks ? <path d={ticks} stroke={BG} strokeWidth={(sw * 0.45) / z} strokeLinecap="round" opacity={0.85} /> : null}
    </g>
  );
};

// coil pile at her feet
const Coil: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>
    {Array.from({ length: Math.max(1, Math.round(n)) }).map((_, k) => (
      <Ln key={k} d={`M${x - 16 - k * 1.5} ${y - k * 2.6} a ${16 + k * 1.5} ${4 + k * 0.3} 0 1 0 ${32 + k * 3} 0 a ${16 + k * 1.5} ${4 + k * 0.3} 0 1 0 ${-32 - k * 3} 0`} w={0.9} />
    ))}
  </g>
);

// ---------- static world pieces ----------
const Cliff: React.FC<{ f: number }> = ({ f }) => {
  const top: V2[] = [[652, 330], [700, 333], [760, 329], [820, 332], [900, 328], [980, 331], [1060, 329], [1300, 331]];
  const d = P([...FACE, ...top]) + " L1300 2300 L606 2300 Z";
  const hatch = Array.from({ length: 38 }).map((_, i) => {
    const y = 370 + i * 31 + random(`hy${i}`) * 12;
    const x0 = FX(y) + 10 + random(`hx${i}`) * 14;
    const len = 14 + random(`hl${i}`) * 18;
    return `M${x0} ${y} l ${len} ${len * 0.45}`;
  });
  return (
    <g>
      <path d={d} fill={BG} />
      <Hatch d={P(FACE.map(([x, y]) => [x + 3, y] as V2)) + " L 760 330 L 760 1580 Z"} o={0.13} />
      <Ln d={P(FACE)} w={1.1} />
      <Ln d={S(top)} w={1} />
      <Ln d={hatch.join(" ")} w={0.6} o={0.55} sk={false} />
      {LABELS.map((l, i) => {
        const lit = cl((f - l.at) / 10);
        const o = 0.32 + 0.68 * lit;
        return (
          <g key={i}>
            <g opacity={o}>
              <circle cx={FX(l.y) + 5} cy={l.y} r={5} fill={BG} />
              <Ln d={`M${FX(l.y) + 10} ${l.y} a 5 5 0 1 0 -0.01 0 Z`} w={0.8} sk={false} />
              <text x={FX(l.y) + 30} y={l.y + 13} fill={INK} fontFamily={FH} fontSize={40} fontWeight={400} textAnchor="end" direction="rtl">
                {l.t}
              </text>
            </g>
            <Spark x={FX(l.y) + 5} y={l.y} f={f} at={l.at} r={12} />
          </g>
        );
      })}
    </g>
  );
};
const Ground: React.FC = () => {
  const tufts = [40, 95, 150, 205, 380, 450, 520].map((x, i) => `M${x} ${GROUND} l ${-3} ${-9 - (i % 3) * 3} M${x + 4} ${GROUND} l 1 ${-12 - (i % 2) * 4} M${x + 8} ${GROUND} l 4 ${-8}`);
  return (
    <g>
      <rect x={-400} y={GROUND} width={1010} height={800} fill={BG} />
      <Hatch d={`M-400 ${GROUND + 6} L 606 ${GROUND + 6} L 606 ${GROUND + 70} L -400 ${GROUND + 70} Z`} o={0.1} alt />
      <Ln d={S([[-400, GROUND + 1], [-100, GROUND - 1], [200, GROUND + 1.5], [606, GROUND]])} w={1.1} />
      <Ln d={tufts.join(" ")} w={0.6} o={0.7} sk={false} />
      <Ln d="M60 1600 l 22 8 M240 1612 l 30 10 M430 1598 l 18 7 M140 1640 l 26 9 M520 1630 l 24 8" w={0.5} o={0.4} sk={false} />
    </g>
  );
};
const Tree: React.FC<{ f: number }> = ({ f }) => {
  const sway = Math.sin(f * 0.04) * 1.5;
  const top: V2[] = [[1078, 96], [880, 80 + sway * 0.3], [660, 88 + sway * 0.6], [470, 84 + sway], [320, 90 + sway], [272, 86 + sway]];
  const bot: V2[] = [[1078, 120], [880, 99 + sway * 0.3], [660, 103 + sway * 0.6], [470, 95 + sway], [320, 97 + sway], [272, 86 + sway]];
  return (
    <g>
      <Ln d={S([[1056, 330], [1062, 260], [1056, 180], [1066, 90], [1060, -60]])} w={1} />
      <Ln d={S([[1090, 330], [1086, 260], [1092, 180], [1088, 90], [1094, -60]])} w={1} />
      <Ln d={S(top)} w={1} />
      <Ln d={S(bot)} w={0.9} />
      <Ln d={`M600 ${92 + sway * 0.6} q -20 -30 -14 -54 M760 ${86 + sway * 0.4} q 10 -26 30 -38 M420 ${90 + sway} q -16 -18 -36 -20 M520 ${90 + sway} q 6 -22 -4 -40`} w={0.75} />
      {[
        [586, 42],
        [792, 48],
        [384, 70],
        [516, 50],
      ].map(([x, y], i) => (
        <Ln key={i} d={`M${x} ${y + sway} q 8 -8 14 0 q -8 8 -14 0 Z`} w={0.6} />
      ))}
      <Ln d={P([[PUL[0], 95 + sway], [PUL[0], 107]])} w={0.8} sk={false} />
      <circle cx={PUL[0]} cy={PUL[1]} r={11} fill={BG} />
      <Ln d={`M${PUL[0] + 11} ${PUL[1]} a 11 11 0 1 0 -0.01 0 Z`} w={0.9} />
      <circle cx={PUL[0]} cy={PUL[1]} r={2.5} fill={INK} />
    </g>
  );
};
const HerCliff: React.FC<{ f: number }> = ({ f }) => {
  const rev = kf(f, [[928, 0], [978, 1]], EOUT);
  if (rev <= 0) return null;
  const top: V2[] = [[206, 560], [150, 558], [80, 562], [0, 559], [-400, 561]];
  const d = P([...FACE2, ...top]) + " L-400 1590 Z";
  const clipY = lerp(GROUND + 10, 500, rev);
  const hatch = Array.from({ length: 30 }).map((_, i) => {
    const y = 600 + i * 32 + random(`h2y${i}`) * 12;
    const x0 = FX2(y) - 10 - random(`h2x${i}`) * 14;
    const len = 14 + random(`h2l${i}`) * 18;
    return `M${x0} ${y} l ${-len} ${len * 0.45}`;
  });
  const lab = win(f, 970, 992);
  return (
    <g>
      <defs>
        <clipPath id="c2">
          <rect x={-500} y={clipY} width={800} height={1400} />
        </clipPath>
        <clipPath id="c2l">
          <rect x={lerp(190, 0, lab)} y={560} width={220} height={140} />
        </clipPath>
      </defs>
      <g clipPath="url(#c2)">
        <path d={d} fill={BG} />
        <Hatch d={P(FACE2.map(([x, y]) => [x - 3, y] as V2)) + " L 90 560 L 90 1580 Z"} o={0.13} alt />
        <Ln d={P(FACE2)} w={1.1} />
        <Ln d={S(top)} w={1} />
        <Ln d={hatch.join(" ")} w={0.6} o={0.55} sk={false} />
        <Ln d={`M${HOOK2[0] - 6} ${HOOK2[1] + 6} q 2 -14 12 -12 q 6 2 2 10`} w={0.9} />
      </g>
      <g clipPath="url(#c2l)" filter="url(#glow)">
        <Ln d={P([[FX2(640) - 14, 640], [168, 640]])} w={0.7} c={GOLD} sk={false} />
        <text x={92} y={652} fill={GOLD} fontFamily={FH} fontSize={40} textAnchor="middle" direction="rtl">
          خودم
        </text>
      </g>
    </g>
  );
};

// ---------- the world at frame f ----------
const World: React.FC<{ f: number }> = ({ f }) => {
  const him = hisPose(f);
  const her = herPose(f);
  const harness: V2 = f < 620 ? [him.hip[0] + 4, him.hip[1] - 4] : [724, 238];
  const herTopHand = her.hands[0][1] < her.hands[1][1] ? her.hands[0] : her.hands[1];
  const herLowHand = her.hands[0][1] < her.hands[1][1] ? her.hands[1] : her.hands[0];

  // ---- ropes ----
  const ropes: React.ReactNode[] = [];
  const pileX = GX + 20;
  const isHook = f < 105;
  const cutAt = isHook ? CUT_HOOK : SNIP;
  const afterCut = isHook ? f >= CUT_HOOK : f >= SNIP;
  // falling end reaches her hand (frames): hook 60, story 811
  const endArrive = isHook ? 60 : 811;
  const endEnter = isHook ? 52 : 803;
  // his side
  if (f >= 105 && f < SNIP) ropes.push(<Rope key="his" lin pts={([ROPE_R, harness])} />);
  if (f >= SNIP && f < 800) {
    const t = f - SNIP;
    const cutX = 680 - t * t * 9;
    const cutPt: V2 = [Math.max(ROPE_R[0], cutX), lerp(224.8, ROPE_R[1], cl((680 - cutX) / 350)) + t * 1.5];
    if (cutX > ROPE_R[0]) ropes.push(<Rope key="hisFly" pts={([ROPE_R, [lerp(ROPE_R[0], cutPt[0], 0.5), lerp(ROPE_R[1], cutPt[1], 0.5) + t * 3], cutPt])} />);
  }
  if (f >= SNIP) {
    const t = cl((f - SNIP) / 10);
    ropes.push(<Rope key="stub" pts={([[724, 238], [697, 229.5], [684 + t * 4, 227 + t * 16]])} />);
  }
  // her side
  if (f < 958 || f >= 2000) {
    if (!afterCut) {
      const jit = isHook ? Math.sin(f * 2.1) * 0.6 : 0;
      ropes.push(<Rope key="herUp" lin pts={([ROPE_L, [GX + jit, herTopHand[1]]])} />);
    } else {
      const t = f - cutAt;
      const endY = f < endEnter ? -1 : kf(f, [[endEnter, isHook ? 1270 : 1290], [endArrive, herTopHand[1]]], EIN);
      if (f < endArrive) {
        const topY = f < endEnter ? ROPE_L[1] : endY;
        const A = Math.min(5, t * 0.7);
        const pts: V2[] = [];
        for (let y = topY; y <= herTopHand[1]; y += 8) pts.push([GX + Math.sin(y * 0.06 + f * 0.7) * A * cl((herTopHand[1] - y) / 60), y]);
        pts.push([GX, herTopHand[1]]);
        if (pts.length > 1) ropes.push(<Rope key="slack" pts={(pts)} />);
      } else {
        // fallen rope: drapes from hands down into the pile
        const k = win(f, endArrive, endArrive + 10);
        ropes.push(<Rope key="drape" pts={([herTopHand, [GX + 8 + k * 4, herTopHand[1] + 40], [GX + 14, GROUND - 40], [pileX - 4, GROUND - 4]])} />);
      }
    }
    ropes.push(<Rope key="herLow" pts={([herTopHand, herLowHand, [GX + 6, herLowHand[1] + 40], [GX + 18, GROUND - 30], [pileX - 10, GROUND - 6]])} />);
  }
  // her throw + own rope
  if (f >= 958) {
    const thr = win(f, 992, 1010);
    const hand = her.hands[1];
    if (thr <= 0) {
      ropes.push(<Rope key="coilHand" pts={([her.hands[0], [GX - 4, her.hands[0][1] + 26], [GX + 12, GROUND - 26], [pileX - 10, GROUND - 6]])} />);
      ropes.push(<Coil key="coilArm" x={GX} y={her.hands[0][1] + 8} n={3 * win(f, 960, 986) + 0.01} />);
    } else if (f < 1010) {
      const e = EOUT(thr);
      const end: V2 = [lerp(hand[0], HOOK2[0], e), lerp(hand[1], HOOK2[1], e) - Math.sin(Math.PI * e) * 120];
      ropes.push(<Rope key="flying" pts={([hand, [lerp(hand[0], end[0], 0.5) + 30, lerp(hand[1], end[1], 0.5) + 40 * (1 - e)], end])} />);
      ropes.push(<Rope key="tail" pts={([hand, [GX + 8, GROUND - 30], [pileX - 10, GROUND - 6]])} />);
    } else {
      const att: V2 = f >= 1024 ? [her.hip[0], her.hip[1] - 6] : her.hands[0];
      const sag = f < 1016 ? 30 * (1 - win(f, 1010, 1016)) : 0;
      ropes.push(<Rope key="taut" pts={([HOOK2, [lerp(HOOK2[0], att[0], 0.5) + sag, lerp(HOOK2[1], att[1], 0.5)], att])} />);
      ropes.push(<Rope key="tail2" pts={([att, [att[0] + 10, att[1] + 60], [pileX - 20, GROUND - 20], [pileX - 10, GROUND - 6]])} />);
    }
  }
  const pileN = f < 105 ? 2 + 3 * win(f, 58, 74) : f >= 795 ? 2 + 4 * win(f, 810, 830) * (1 - win(f, 960, 990) * 0.5) : 2;

  // bangle travelling
  let bangleNode: React.ReactNode = null;
  if (f >= 432 && f < 512) {
    let pos: V2 | null = null;
    if (f < BANGLE_UP) {
      const p = herPose(f);
      pos = [p.hands[1][0], p.hands[1][1] - 6];
    } else if (f < 485) {
      const t = EIN(win(f, BANGLE_UP, 480));
      pos = [GX, lerp(herPose(BANGLE_UP).hands[1][1] - 6, 1250, t)];
    } else if (f < 498) {
      const t = EOUT(win(f, 485, 497));
      pos = [lerp(lerp(ROPE_R[0], harness[0], 0.72), harness[0] - 6, t), lerp(lerp(ROPE_R[1], harness[1], 0.72), harness[1] - 4, t)];
    } else {
      const p = hisPose(f);
      pos = [p.hands[0][0], p.hands[0][1] - 4];
    }
    if (pos) {
      const zip = f >= BANGLE_UP && f < 497;
      bangleNode = (
        <g filter="url(#glow)" opacity={f > 506 ? 1 - win(f, 506, 512) : 1}>
          {zip ? <Ln d={f < 485 ? P([[pos[0], pos[1]], [pos[0], pos[1] + 40]]) : P([[pos[0], pos[1]], [pos[0] - 14, pos[1] - 4]])} w={2.4} c={GOLD} o={0.45} sk={false} /> : null}
          <ellipse cx={pos[0]} cy={pos[1]} rx={4.6} ry={2.2} fill="none" stroke={GOLD} strokeWidth={0.9} />
        </g>
      );
    }
  }

  // success props
  const items: React.ReactNode[] = [];
  const m1 = dropY(f, LAND.m1);
  const m2 = dropY(f, LAND.m2);
  const car = dropY(f, LAND.car);
  const house = dropY(f, LAND.house, 500);
  if (m1.on) items.push(<g key="m1" transform={`translate(0 ${m1.dy}) translate(792 330) scale(1 ${m1.sq}) translate(-792 -330)`}><Money x={792} y={330} /></g>);
  if (m2.on) items.push(<g key="m2" transform={`translate(0 ${m2.dy}) translate(818 330) scale(1 ${m2.sq}) translate(-818 -330)`}><Money x={818} y={330} /></g>);
  if (car.on) items.push(<g key="car" transform={`translate(0 ${car.dy}) translate(905 330) scale(1 ${car.sq}) translate(-905 -330)`}><Car x={905} y={330} /></g>);
  if (house.on) items.push(<g key="house" transform={`translate(0 ${house.dy}) translate(1000 330) scale(1 ${house.sq}) translate(-1000 -330)`}><House x={1000} y={330} /></g>);
  // fluttering bills
  const bills: React.ReactNode[] = [];
  if (f >= 680 && f < 762) {
    [
      [760, 0, 0.6],
      [880, 18, -0.8],
      [960, 34, 0.7],
      [690, 48, -0.5],
    ].forEach(([x0, d0, r], i) => {
      const t = f - 680 - d0;
      if (t < 0) return;
      const y = Math.min(-120 + t * 6, 322);
      const x = x0 + Math.sin(t * 0.18) * 18;
      const a = y < 322 ? Math.sin(t * 0.2) * 40 * r : 0;
      bills.push(
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <rect x={-14} y={-6} width={28} height={12} fill={BG} />
          <Ln d="M-14 -6 L14 -6 L14 6 L-14 6 Z M0 0 m -3 0 a 3 2.5 0 1 0 6 0 a 3 2.5 0 1 0 -6 0" w={0.6} sk={false} />
        </g>,
      );
    });
  }

  return (
    <g>
      <Tree f={f} />
      <Cliff f={f} />
      <Ground />
      <HerCliff f={f} />
      {items}
      {bills}
      <Coil x={pileX} y={GROUND - 4} n={pileN} />
      <Figure p={him} f={f} />
      <Figure p={her} f={f} />
      {ropes}
      {bangleNode}
      <Glint x={her.hands[0][0] - 4} y={her.hands[0][1] + 6} f={f} at={410} r={9} />
      <Glint x={HOOK2[0] - 40} y={HOOK2[1] + 84} f={f} at={984} r={14} />
      <Dust x={her.feet[0][0] + 6} y={GROUND} f={f} at={350} size={0.7} />
      <Dust x={800} y={330} f={f} at={LAND.m1} size={0.8} />
      <Dust x={905} y={330} f={f} at={LAND.car} />
      <Dust x={1000} y={330} f={f} at={LAND.house} size={1.2} />
      <Spark x={680} y={225} f={f} at={SNIP} r={6} />
      <Spark x={HOOK2[0]} y={HOOK2[1]} f={f} at={1010} r={10} />
      {/* falling stones on the slip */}
      {f >= SLIP && f < SLIP + 40
        ? [0, 1, 2].map((k) => {
            const t = f - SLIP - k * 3;
            if (t < 0) return null;
            const x = 640 - k * 12 + t * (0.8 + k * 0.3);
            const y = 1000 + k * 6 + 0.5 * 1.1 * t * t;
            return <Ln key={k} d={`M${x} ${y} l 4 -3 l 4 3 l -3 4 Z`} w={0.7} fill={BG} sk={false} />;
          })
        : null}
    </g>
  );
};

// ---------- cameras ----------
type CamT = { cx: number; cy: number; z: number };
function camAt(f: number): CamT {
  const hip = hisPose(Math.min(f, 619)).hip;
  const shake = (amp: number, a: number, b: number) => (f >= a && f < b ? amp * (1 - (f - a) / (b - a)) : 0);
  if (f < 105) return { cx: 292, cy: kf(f, [[0, 1452], [105, 1430]]), z: kf(f, [[0, 6.0], [105, 6.7]], LIN) };
  if (f < 195) return { cx: 560, cy: kf(f, [[105, 960], [195, 950]], LIN), z: kf(f, [[105, 1.0], [195, 1.06]], LIN) };
  if (f < 285) return { cx: hip[0] + 40, cy: hip[1] - 40, z: kf(f, [[195, 2.5], [285, 2.7]], LIN) };
  if (f < 345) {
    const sh = shake(7, SLIP + 2, SLIP + 16);
    return { cx: hip[0] + 40 + Math.sin(f * 2.3) * sh, cy: Math.min(hip[1] - 40, 1010) + Math.cos(f * 2.9) * sh, z: kf(f, [[285, 2.8], [345, 3.0]], LIN) };
  }
  if (f < 405) {
    const sh = shake(3, 348, 362);
    return { cx: 292 + Math.sin(f * 2.1) * sh, cy: 1440 + Math.cos(f * 2.7) * sh, z: kf(f, [[345, 6.0], [405, 6.4]], LIN) };
  }
  if (f < 485) return { cx: 290, cy: kf(f, [[405, 1410], [485, 1402]], LIN), z: kf(f, [[405, 9.0], [485, 9.5]], LIN) };
  if (f < 540) return { cx: hip[0] + 10, cy: hip[1] - 50, z: kf(f, [[485, 3.0], [540, 3.15]], LIN) };
  if (f < 620) return { cx: kf(f, [[540, 600], [620, 640]], LIN), cy: kf(f, [[540, 960], [620, 690]], EIO), z: kf(f, [[540, 1.1], [620, 1.18]], LIN) };
  if (f < 710) return { cx: 846, cy: 205, z: kf(f, [[620, 2.4], [710, 2.56]], LIN) };
  if (f < 765) return { cx: 690, cy: 228, z: kf(f, [[710, 3.2], [765, 3.5]], LIN) };
  if (f < 795) {
    const sh = shake(1.2, SNIP, SNIP + 8);
    return { cx: 662 + Math.sin(f * 3) * sh * 0.5, cy: 220 + Math.cos(f * 2.6) * sh * 0.5, z: kf(f, [[765, 11.5], [795, 12.5]], LIN) };
  }
  if (f < 915) return { cx: 292, cy: kf(f, [[795, 1408], [915, 1402]], LIN), z: kf(f, [[795, 8.4], [915, 8.9]], LIN) };
  if (f >= 1050) {
    const h = herPose(f).hip;
    return { cx: h[0] + 150, cy: h[1] - 130 + kf(f, [[1050, 30], [1170, 0]], LIN), z: kf(f, [[1050, 2.2], [1170, 2.5]], LIN) };
  }
  const pull = win(f, 915, 985);
  const e = EIO(pull);
  // zoom interpolated in log space so the pull-out feels even
  const z = Math.exp(lerp(Math.log(8.9), Math.log(0.93), e)) * (1 + win(f, 985, 1050) * 0.04);
  return { cx: lerp(292, 520, e), cy: lerp(1402, 1062, e), z };
}

// ---------- screen overlays ----------
const ScreenText: React.FC<{ f: number }> = ({ f }) => {
  const nodes: React.ReactNode[] = [];
  // flash-forward → "7 years earlier"
  if (f >= 78 && f < 105) {
    const k = win(f, 80, 92);
    nodes.push(
      <g key="ago">
        <rect x={0} y={0} width={1080} height={1920} fill={BG} opacity={0.62 * win(f, 78, 86)} />
        <defs>
          <clipPath id="agoClip">
            <rect x={lerp(880, 180, k)} y={860} width={760} height={200} />
          </clipPath>
        </defs>
        <g clipPath="url(#agoClip)">
          <text x={540} y={990} fill={INK} fontFamily={FH} fontSize={92} textAnchor="middle" direction="rtl">
            ۷ سال قبل…
          </text>
        </g>
      </g>,
    );
  }
  // final line in the gap between the two cliffs
  if (f >= 1050) {
    const lines = [
      { t: "طناب رو بُرید…", at: 1058, y: 560 },
      { t: "ولی سرِ طناب", at: 1084, y: 670 },
      { t: "هنوز دستِ خودش بود.", at: 1108, y: 780 },
    ];
    lines.forEach((l, i) => {
      const k = win(f, l.at, l.at + 16);
      if (k <= 0) return;
      nodes.push(
        <g key={`l${i}`}>
          <defs>
            <clipPath id={`lc${i}`}>
              <rect x={lerp(960, 330, k)} y={l.y - 110} width={680} height={170} />
            </clipPath>
          </defs>
          <g clipPath={`url(#lc${i})`}>
            <text x={650} y={l.y} fill={INK} fontFamily={FN} fontSize={i === 2 ? 64 : 70} textAnchor="middle" direction="rtl">
              {i === 2 ? (
                <>
                  هنوز دستِ <tspan fill={GOLD}>خودش</tspan> بود.
                </>
              ) : (
                l.t
              )}
            </text>
          </g>
        </g>,
      );
    });
  }
  // series tag
  nodes.push(
    <text key="tag" x={1000} y={250} fill={INK} opacity={0.55} fontFamily={FH} fontSize={30} textAnchor="start" direction="rtl">
      قصه‌ی ۱: طناب
    </text>,
  );
  return <g>{nodes}</g>;
};

// floating chalk dust + old eraser smears (screen space)
const Dust2: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[[150, 300, 820, 380], [700, 1500, 1050, 1380], [80, 1200, 420, 1100]].map(([x0, y0, x1, y1], i) => (
      <path key={i} d={`M${x0} ${y0} Q ${(x0 + x1) / 2} ${y0 - 120} ${x1} ${y1}`} stroke="#ffffff" strokeOpacity={0.014} strokeWidth={90} fill="none" strokeLinecap="round" />
    ))}
    {Array.from({ length: 34 }).map((_, i) => {
      const sx = random(`dx${i}`) * 1080;
      const sy = random(`dy${i}`) * 1920;
      const sp = 0.15 + random(`ds${i}`) * 0.35;
      const x = (sx + Math.sin(f * 0.02 + i) * 30 + f * sp * 0.6) % 1080;
      const y = (sy - f * sp + 1920 * 4) % 1920;
      const r = 1 + random(`dr${i}`) * 2.2;
      return <circle key={i} cx={x} cy={y} r={r} fill={INK} opacity={0.1 + random(`do${i}`) * 0.22} />;
    })}
  </g>
);

// eraser smear transition (hook → flashback)
const Eraser: React.FC<{ f: number }> = ({ f }) => {
  const t = win(f, 96, 114);
  if (t <= 0 || t >= 1) return null;
  const x = lerp(-900, 1900, EIO(t));
  return (
    <g transform={`translate(${x} 960) rotate(-14)`}>
      <rect x={-330} y={-1500} width={660} height={3000} fill="#1A1A1B" opacity={0.96} />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect key={i} x={-330 + i * 47 + random(`er${i}`) * 20} y={-1500} width={6 + random(`ew${i}`) * 10} height={3000} fill="#2A2A2B" opacity={0.6} />
      ))}
    </g>
  );
};

// ---------- composition ----------
export const V25Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const frame = useCurrentFrame();
  const f = times ? times[Math.min(frame, times.length - 1)] : frame;
  const cam = camAt(f);
  const boil = Math.floor(f / 4) % 3;
  const sw = 3.0 * Math.pow(cam.z, 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          {[0, 1, 2].map((k) => (
            <filter key={k} id={`chalk${k}`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={k * 7 + 1} result="warp" />
              <feDisplacementMap in="SourceGraphic" in2="warp" scale={3.2} xChannelSelector="R" yChannelSelector="G" result="d" />
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={k * 7 + 3} result="grain" />
              <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.7 0 0 0 0.05" result="gmask" />
              <feComposite in="d" in2="gmask" operator="in" result="g" />
              <feGaussianBlur in="g" stdDeviation={0.35} />
            </filter>
          ))}
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={3} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="smudge">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
            <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vig" cx="50%" cy="50%" r="75%">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.75} />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill={BG} />
        {/* chalkboard dust */}
        <ellipse cx={260} cy={420} rx={520} ry={300} fill="url(#smudge)" />
        <ellipse cx={860} cy={1300} rx={480} ry={380} fill="url(#smudge)" />
        <ellipse cx={420} cy={1750} rx={600} ry={200} fill="url(#smudge)" />
        <g filter={`url(#chalk${boil})`}>
          <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
            <Cam.Provider value={{ z: cam.z, sw, boil }}>
              <World f={f} />
            </Cam.Provider>
          </g>
          <Cam.Provider value={{ z: 1, sw: 3, boil }}>
            <ScreenText f={f} />
          </Cam.Provider>
        </g>
        <Dust2 f={f} />
        <Eraser f={f} />
        <rect width={1080} height={1920} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

export const V25Look: React.FC = () => <V25Video times={V25_LOOK} />;

// Reel cover (also the grid tile: keep the words inside the centre 3:4 crop, y 240–1680)
export const V25Cover: React.FC = () => (
  <AbsoluteFill>
    <V25Video times={[850]} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <g filter="url(#coverChalk)">
        <text x={540} y={430} fill={INK} fontFamily={FH} fontSize={96} textAnchor="middle" direction="rtl">
          ۷ سال طنابش رو
        </text>
        <text x={540} y={560} fill={INK} fontFamily={FH} fontSize={96} textAnchor="middle" direction="rtl">
          نگه <tspan fill={GOLD}>داشت</tspan>…
        </text>
      </g>
      <defs>
        <filter id="coverChalk">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={5} result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 0.15" result="gmask" />
          <feComposite in="SourceGraphic" in2="gmask" operator="in" />
        </filter>
      </defs>
    </svg>
  </AbsoluteFill>
);
