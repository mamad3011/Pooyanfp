// ذهن‌آباد · قسمت ۱ (زبان تخت ریلز): آدمک‌های تخت با خط ضخیم سرگرد، سر توپر جدا، تنه‌ی دورنگ؛ سکوی خاکستری و دره‌ی محو.
// همان قصه و حرکت‌های Ep01؛ فقط زبان تصویری عوض شده + موشن‌بلور، سایه‌ی تماس، نقاله‌ی زاویه‌عوض‌کن.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EIN, EIO, EOUT, FHW, FLAT, FLOOR, FM, FT, FlatFigure, Pose, V2, cl, kf, lerp, skeleton, win } from "./kit";
import { GL, GR, PAPERS, T_LAND, T_TAKE, WX, camAt, gold, white } from "./Ep01";

export const ZF_FRAMES = 330;
export const ZF_LOOK = [2, 40, 80, 104, 124, 140, 158, 172, 182, 200, 236, 300];

const Y = FLAT.y;
const TOP_H = 120; // visible depth of the platform's top surface

// ---------- set ----------
const Set: React.FC = () => {
  const L: V2[] = [[GL, FLOOR], [GL - 14, FLOOR + 40], [GL + 6, FLOOR + 78], [GL - 10, FLOOR + 120], [GL + 12, FLOOR + 190], [GL - 4, FLOOR + 270], [GL + 10, FLOOR + 1400]];
  const R: V2[] = [[GR, FLOOR], [GR + 18, FLOOR + 36], [GR - 4, FLOOR + 80], [GR + 14, FLOOR + 120], [GR - 6, FLOOR + 200], [GR + 10, FLOOR + 290], [GR, FLOOR + 1400]];
  const pts = (a: V2[]) => a.map((p) => `${p[0]} ${p[1]}`).join(" L");
  const gap = `M${pts(L)} L${pts(R.slice().reverse())} Z`;
  const wallR = `M${pts(R)} L${GR - 70} ${FLOOR + 1400} L${GR - 40} ${FLOOR + 60} Z`;
  return (
    <g>
      <rect x={-1200} y={-1200} width={3600} height={FLOOR + 1200} fill="url(#skyF)" />
      <rect x={-1200} y={FLOOR} width={3600} height={TOP_H} fill="url(#topF)" />
      <rect x={-1200} y={FLOOR + TOP_H} width={3600} height={1600} fill="#2F2F32" />
      <rect x={-1200} y={FLOOR + TOP_H} width={3600} height={60} fill="url(#lipF)" />
      <g filter="url(#softEdge)">
        <path d={gap} fill="#1C1C1E" />
        <path d={wallR} fill="#2A2A2D" />
        <path d={`M${pts(L)} L${GL + 60} ${FLOOR + 1400} L${GL + 50} ${FLOOR + 30} Z`} fill="#141416" opacity={0.85} />
      </g>
      <path d={`M${GR} ${FLOOR} L${GR + 220} ${FLOOR} L${GR + 220} ${FLOOR + 40} L${GR + 30} ${FLOOR + 40} Z`} fill="#000" opacity={0.18} filter="url(#softEdge)" />
    </g>
  );
};

// cluster of handwritten maths around his head
const SCRIBBLES = ["x+y", "y²=", "۴۵°", "√۲", "۲+۲=؟", "اگه…", "Δx", "∑", "فردا؟", "۳.۱۴", "÷", "شاید", "x/۲", "؟"];
const Scribbles: React.FC<{ c: V2; f: number; k: number; s: number }> = ({ c, f, k, s }) => (
  <g>
    {SCRIBBLES.map((t, i) => {
      const a = i * 2.39996;
      const rad = (40 + (i % 5) * 16) * s;
      const x = c[0] - 18 * s + Math.cos(a) * rad * 0.95 + Math.sin(f * 0.04 + i) * 5;
      const y = c[1] - 78 * s + Math.sin(a) * rad * 0.55 + Math.cos(f * 0.05 + i * 2) * 4;
      const far = i % 3 === 0;
      const flick = 0.75 + Math.sin(f * 0.3 + i * 5) * 0.25;
      return (
        <text key={i} x={x} y={y} fontFamily={FHW} fontSize={(far ? 15 : 21 + (i % 2) * 6) * s} fill="#F4F4F4" opacity={k * (far ? 0.28 : 0.8) * flick} filter={far ? "url(#blur1)" : undefined} textAnchor="middle" direction={/[آ-ی]/.test(t) && !/[=+]/.test(t) ? "rtl" : "ltr"}>
          {t}
        </text>
      );
    })}
  </g>
);

// right-angle ruler + protractor that keeps re-measuring: 89° → 55° → 45°
const Ruler: React.FC<{ f: number }> = ({ f }) => {
  const k = EOUT(win(f, 98, 110));
  if (k <= 0) return null;
  const ang = kf(f, [[100, 89], [116, 89], [124, 55], [134, 55], [142, 45]], EIO);
  const deg = Math.round(ang);
  const cx = GL - 30;
  const cy = FLOOR + 18;
  const r = 70;
  const a = (-ang * Math.PI) / 180;
  const arcEnd: V2 = [cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62];
  const toFa = (n: number) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  return (
    <g opacity={k}>
      <line x1={cx} y1={cy} x2={cx + r * 1.5} y2={cy} stroke="#EDEDED" strokeWidth={2} />
      <line x1={cx} y1={cy} x2={cx + Math.cos(a) * r * 1.5} y2={cy + Math.sin(a) * r * 1.5} stroke="#EDEDED" strokeWidth={2} />
      <path d={`M${cx + r * 0.62} ${cy} A ${r * 0.62} ${r * 0.62} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}`} stroke={Y} strokeWidth={3} fill="none" />
      <text x={cx + r * 0.95} y={cy - 22} fontFamily={FM} fontSize={20} fill="#EDEDED" textAnchor="middle">
        {toFa(deg)}°
      </text>
    </g>
  );
};

const Trajectory: React.FC<{ f: number }> = ({ f }) => {
  const k = EIO(win(f, 128, 152));
  if (k <= 0) return null;
  const pts: string[] = [];
  const n = Math.round(48 * k);
  for (let i = 0; i <= n; i++) {
    const t = i / 48;
    pts.push(`${lerp(GL - 10, GR + 30, t).toFixed(1)} ${(FLOOR - Math.sin(Math.PI * t) * 210).toFixed(1)}`);
  }
  return (
    <g>
      <path d={"M" + pts.join(" L")} stroke="#E9E9E9" strokeWidth={2.2} fill="none" strokeDasharray="7 9" opacity={0.6} />
      <text x={(GL + GR) / 2 + 10} y={FLOOR - 230} fontFamily={FHW} fontSize={40} fill="#F2F2F2" textAnchor="middle" opacity={win(f, 148, 156)}>
        ؟
      </text>
    </g>
  );
};

const Doubts: React.FC<{ f: number; head: V2 }> = ({ f, head }) => (
  <g>
    {[
      { t: "۲.۳ متر…", at: 120, dx: 90, dy: -150 },
      { t: "اگه نشه؟", at: 152, dx: -90, dy: -175 },
      { t: "فردا شاید…", at: 214, dx: 70, dy: -200 },
      { t: "یه بار دیگه حساب کنم", at: 246, dx: 0, dy: -235 },
    ].map((n, i) => {
      const k = EOUT(win(f, n.at, n.at + 12));
      if (k <= 0) return null;
      const o = k * (1 - win(f, n.at + 70, n.at + 86));
      return (
        <text key={i} x={head[0] + n.dx} y={head[1] + n.dy - k * 8} fontFamily={FHW} fontSize={24} fill="#E2E2E2" opacity={o} textAnchor="middle" direction="rtl">
          {n.t}
        </text>
      );
    })}
  </g>
);

function paperPos(i: number, f: number): V2 | null {
  const t = PAPERS[i];
  if (f < t) return null;
  const k = cl((f - t) / 14);
  return [lerp(WX + 30, WX - 60 + ((i * 37) % 120), k), lerp(FLOOR - 170, FLOOR + 6 + (i % 3) * 8, EIN(k)) - Math.sin(Math.PI * k) * 30];
}
const Papers: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {PAPERS.map((_, i) => {
      const p = paperPos(i, f);
      if (!p) return null;
      const r = 10 + (i % 3);
      return (
        <g key={i} transform={`translate(${p[0]} ${p[1]}) rotate(${i * 53 + f * (f < PAPERS[i] + 14 ? 9 : 0)})`}>
          <path d={`M${-r} ${-r * 0.2} L${-r * 0.5} ${-r} L${r * 0.4} ${-r * 0.85} L${r} ${-r * 0.1} L${r * 0.55} ${r * 0.85} L${-r * 0.55} ${r * 0.9} Z`} fill="#EDEDED" />
          <path d={`M${-r * 0.5} ${-r * 0.2} L${r * 0.3} ${r * 0.35} M${-r * 0.2} ${r * 0.55} L${r * 0.45} ${-r * 0.35}`} stroke="#A9A9A9" strokeWidth={1.4} />
        </g>
      );
    })}
  </g>
);

const Shadow: React.FC<{ p: Pose }> = ({ p }) => {
  const k = skeleton(p);
  const air = Math.max(0, Math.min(k.feet[0][1], k.feet[1][1]) < FLOOR - 4 ? FLOOR - Math.max(k.feet[0][1], k.feet[1][1]) : 0);
  const x = (k.feet[0][0] + k.feet[1][0]) / 2;
  if (x > GL - 6 && x < GR + 6) return null;
  const o = cl(1 - air / 220);
  return <ellipse cx={x} cy={FLOOR + 14} rx={44 - air * 0.05} ry={8} fill="#000" opacity={0.42 * o} filter="url(#blur6)" />;
};

// motion-blurred figure: extra sub-frame copies when moving fast
const Blurred: React.FC<{ fn: (f: number) => Pose; f: number; limbs: "y" | "w" }> = ({ fn, f, limbs }) => {
  const a = fn(f).hip;
  const b = fn(f - 1).hip;
  const v = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const steps = v > 9 ? [0.66, 0.33] : [];
  return (
    <g>
      {steps.map((d, i) => (
        <FlatFigure key={i} p={fn(f - d * 1.4)} limbs={limbs} o={0.22 - i * 0.06} />
      ))}
      <FlatFigure p={fn(f)} limbs={limbs} />
    </g>
  );
};

export const ZehnEp01Flat: React.FC<{ times?: number[] }> = ({ times }) => {
  const frame = useCurrentFrame();
  const f = times ? times[Math.min(frame, times.length - 1)] : frame;
  const cam = camAt(f);
  const G = gold(f);
  const Wp = white(f);
  const wk = skeleton(Wp);
  const labO = 1 - win(f, 236, 250);
  const riding = f < 72;
  const headW: V2 = wk.head;
  return (
    <AbsoluteFill style={{ background: "#2B2B2E" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1F1F21" />
            <stop offset="0.7" stopColor="#2D2D30" />
            <stop offset="1" stopColor="#313134" />
          </linearGradient>
          <linearGradient id="topF" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#56565A" />
            <stop offset="1" stopColor="#47474B" />
          </linearGradient>
          <linearGradient id="lipF" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity={0.35} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </linearGradient>
          <filter id="softEdge" x="-20%" y="-5%" width="140%" height="110%">
            <feGaussianBlur stdDeviation={3.5} />
          </filter>
          <filter id="blur1">
            <feGaussianBlur stdDeviation={1.2} />
          </filter>
          <filter id="blur6" x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <radialGradient id="vigF" cx="50%" cy="48%" r="75%">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
          <Set />
          <Shadow p={G} />
          {!riding ? <Shadow p={Wp} /> : null}
          <Ruler f={f} />
          <Trajectory f={f} />
          <Papers f={f} />
          {riding ? (
            <>
              <Blurred fn={gold} f={f} limbs="y" />
              <FlatFigure p={Wp} limbs="w" />
            </>
          ) : (
            <>
              <FlatFigure p={Wp} limbs="w" />
              <Blurred fn={gold} f={f} limbs="y" />
            </>
          )}
          {/* landing dust */}
          {f >= T_LAND && f < T_LAND + 18
            ? [-1, 1].map((sd) => {
                const t = (f - T_LAND) / 18;
                return <ellipse key={sd} cx={GR + 46 + sd * (24 + t * 70)} cy={FLOOR + 4 - t * 10} rx={22 + t * 30} ry={7 + t * 6} fill="#CFCFCF" opacity={(1 - t) * 0.4} filter="url(#blur6)" />;
              })
            : null}
          <Scribbles c={headW} f={f} k={riding ? 0.8 : 1} s={1.15} />
          <Doubts f={f} head={headW} />
          <text x={headW[0] + 60} y={headW[1] - 34} fontFamily={FT} fontSize={34} fill={Y} textAnchor="end" direction="rtl" opacity={labO}>
            فکرِ زیاد
          </text>
          <text x={G.hip[0]} y={FLOOR + 82} fontFamily={FT} fontSize={34} fill={Y} textAnchor="middle" direction="rtl" opacity={labO * (f >= T_TAKE && f < T_LAND ? 0.0 : 1)}>
            عمل
          </text>
        </g>
        <FinalLine f={f} />
        <BrandMark />
        <rect width={1080} height={1920} fill="url(#vigF)" />
      </svg>
    </AbsoluteFill>
  );
};

const FinalLine: React.FC<{ f: number }> = ({ f }) => {
  const l1 = EOUT(win(f, 246, 262));
  const l2 = EOUT(win(f, 266, 282));
  return (
    <g>
      <text x={540} y={560 - 14 * (1 - l1)} fontFamily={FT} fontSize={56} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l1}>
        تا تو حسابش رو بکنی،
      </text>
      <text x={540} y={652 - 14 * (1 - l2)} fontFamily={FM} fontSize={62} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l2}>
        یکی دیگه <tspan fill={Y}>پریده.</tspan>
      </text>
    </g>
  );
};

const BrandMark: React.FC = () => (
  <g opacity={0.9} transform="translate(540 1520)">
    <path d="M-20 -6 L0 -26 L20 -6" stroke={Y} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-13 -10 L-13 12 L13 12 L13 -10" stroke="#E0E0E0" strokeWidth={4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <text x={0} y={50} textAnchor="middle" direction="rtl" fontFamily={FM} fontSize={24} fill="#D4D4D4">
      ذهن‌آباد
    </text>
  </g>
);

export const ZehnEp01FlatLook: React.FC = () => <ZehnEp01Flat times={ZF_LOOK} />;
void EIN;
