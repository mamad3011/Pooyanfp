// ذهن‌آباد · قسمت ۱ · «فکرِ زیاد / عمل» — عمودی، ۱۱ث، بی‌کلام.
// ایده‌ی کلی از ژانر ریلزهای ذهنیت (مانکن‌ها، رنگ «تو»)؛ صحنه، حرکت‌ها و پایان مال خودمان است.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  Backdrop, EIN, EIO, EOUT, FB, FLOOR, FT, GOLD, LIN, Mannequin, Mark, Motes, Pose, StageDefs, V2,
  cl, joints, kf, lerp, running, standing, walking, win,
} from "./kit";

export const ZE01_FRAMES = 330;
export const ZE01_LOOK = [0, 30, 66, 84, 104, 126, 140, 156, 166, 178, 192, 204, 230, 262, 300, 329];

const S = 1.2;
export const GL = 560; // gap left edge
export const GR = 760; // gap right edge
export const T_TAKE = 166;
export const T_LAND = 198;

// ---------- gold: «عمل» ----------
export function gold(f: number): Pose {
  if (f < 60) {
    const x = kf(f, [[0, 210], [60, 440]], LIN);
    const p = walking(x, f / 30, 1, S, true);
    p.lean = 0.12 + Math.sin(f * 0.22) * 0.03;
    p.hip = [p.hip[0], p.hip[1] + 8];
    const j = joints(p);
    p.hands = [
      [j.sh[0] + 26, j.sh[1] + 26],
      [j.sh[0] + 14, j.sh[1] + 34],
    ];
    p.armB = [1, 1];
    return p;
  }
  if (f < 112) {
    const k = win(f, 60, 92);
    const p = standing(440, S, f, true);
    p.lean = lerp(0.12, 0.04, EIO(k));
    p.hip = [440, p.hip[1] + (1 - EIO(k)) * 10];
    p.tilt = f > 96 ? 0.12 : 0;
    return p;
  }
  if (f < 136) {
    const x = kf(f, [[112, 440], [136, 300]], EIO);
    const p = walking(x, -(f - 112) / 24, 1, S, true);
    p.lean = 0.02;
    return p;
  }
  if (f < 144) {
    const k = EOUT(win(f, 136, 142));
    const p = standing(300, S, f, true);
    p.hip = [300, p.hip[1] + 24 * k];
    p.lean = 0.3 * k;
    p.hands = [
      [282, p.hip[1] + 10],
      [276, p.hip[1] - 4],
    ];
    p.feet = [
      [288, FLOOR],
      [318, FLOOR],
    ];
    return p;
  }
  if (f < T_TAKE) {
    const x = kf(f, [[144, 300], [T_TAKE, GL - 8]], EIN);
    return running(x, (f - 144) / 11, 1, S, true);
  }
  if (f < T_LAND) {
    // slow-motion around the apex
    const raw = (f - T_TAKE) / (T_LAND - T_TAKE);
    const t = raw < 0.5 ? 0.5 * Math.pow(raw / 0.5, 0.62) : 1 - 0.5 * Math.pow((1 - raw) / 0.5, 0.62);
    const x = lerp(GL - 8, GR + 46, t);
    const baseY = FLOOR - 58 * 2 * S * 0.9;
    const y = baseY - Math.sin(Math.PI * t) * 190;
    const tuck = Math.sin(Math.PI * t);
    return {
      hip: [x, y],
      s: S,
      lean: 0.32 - tuck * 0.12,
      hands: [
        [x + 70 + tuck * 10, y - 120 - tuck * 20],
        [x + 50, y - 140 - tuck * 10],
      ],
      feet: [
        [x - 40 + tuck * 30, y + 120 - tuck * 50],
        [x + 30 + tuck * 10, y + 110 - tuck * 40],
      ],
      armB: [1, 1],
      legB: [-1, -1],
      gold: true,
    };
  }
  if (f < 208) {
    const k = 1 - EOUT(win(f, T_LAND, 208));
    const p = standing(GR + 46, S, f, true);
    p.hip = [GR + 46, p.hip[1] + 34 * k];
    p.lean = 0.35 * k + 0.1;
    p.feet = [
      [GR + 30, FLOOR],
      [GR + 64, FLOOR],
    ];
    p.hands = [
      [GR + 90, p.hip[1] - 30],
      [GR + 20, p.hip[1] - 10],
    ];
    return p;
  }
  const x = kf(f, [[208, GR + 46], [330, 1700]], EIN);
  return running(x, (f - 208) / 12, 1, S, true);
}

// ---------- white: «فکرِ زیاد» ----------
export const WX = 518; // where he measures
export function white(f: number): Pose {
  const g = gold(Math.min(f, 59.9));
  if (f < 72) {
    const gj = joints(gold(f));
    const gp = gold(f);
    void gp;
    const hip: V2 = [gj.head[0] - 6, gj.head[1] - gj.headR - 4];
    const wp: Pose = {
      hip,
      s: S,
      lean: 0.06,
      tilt: 0.18,
      hands: [
        [hip[0] + 44, hip[1] - 60],
        [hip[0] + 14, hip[1] - 96],
      ],
      feet: [
        [gj.sh[0] + 34, gj.sh[1] + 52],
        [gj.sh[0] + 20, gj.sh[1] + 62],
      ],
      armB: [1, 1],
      legB: [-1, -1],
    };
    return wp;
  }
  void g;
  if (f < 92) {
    // hop off forward to the edge
    const k = EIO(win(f, 72, 90));
    const gj = joints(gold(72));
    const from: V2 = [gj.head[0] - 6, gj.head[1] - gj.headR - 4];
    const end = standing(WX, S, f);
    const hip: V2 = [lerp(from[0], end.hip[0], k), lerp(from[1], end.hip[1], k) - Math.sin(Math.PI * k) * 40];
    return {
      ...end,
      hip,
      lean: lerp(0.28, 0, k),
      feet: [
        [lerp(hip[0] + 10, WX - 10, k), Math.min(FLOOR, lerp(hip[1] + 90, FLOOR, k))],
        [lerp(hip[0] + 20, WX + 10, k), Math.min(FLOOR, lerp(hip[1] + 100, FLOOR, k))],
      ],
      hands: [
        [hip[0] + 30, hip[1] - 60],
        [hip[0] - 20, hip[1] - 50],
      ],
    };
  }
  // measuring, thinking, crumpling paper
  const p = standing(WX, S, f);
  const j = joints(p);
  const crumple = [170, 200, 228, 252, 276, 300].some((t) => f >= t - 10 && f < t);
  p.tilt = 0.16 + Math.sin(f * 0.07) * 0.04;
  p.hands = [
    crumple ? [WX + 30, j.sh[1] + 40] : [WX + 52, j.sh[1] + 34], // protractor hand
    [WX + 12, j.head[1] + 30], // hand at chin
  ];
  p.armB = [1, 1];
  return p;
}

// ---------- props ----------
const Gap: React.FC = () => {
  const L: V2[] = [[GL, FLOOR], [GL - 8, FLOOR + 60], [GL + 10, FLOOR + 130], [GL - 4, FLOOR + 210], [GL + 14, FLOOR + 300], [GL + 2, FLOOR + 900]];
  const R: V2[] = [[GR, FLOOR], [GR + 10, FLOOR + 70], [GR - 8, FLOOR + 150], [GR + 6, FLOOR + 240], [GR - 10, FLOOR + 330], [GR + 4, FLOOR + 900]];
  const d = "M" + [...L, ...R.slice().reverse()].map((p) => p.join(" ")).join(" L") + " Z";
  const wallL = "M" + [...L, [GL + 60, FLOOR + 900], [GL + 36, FLOOR + 40]].map((p) => p.join(" ")).join(" L") + " Z";
  return (
    <g>
      <defs>
        <linearGradient id="gapG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141415" />
          <stop offset="0.5" stopColor="#060606" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#gapG)" />
      <path d={wallL} fill="#1E1E20" opacity={0.7} />
      <path d={"M" + L.map((p) => p.join(" ")).join(" L")} stroke="#5A5A5E" strokeWidth={2} fill="none" opacity={0.6} />
      <path d={"M" + R.map((p) => p.join(" ")).join(" L")} stroke="#3A3A3E" strokeWidth={2} fill="none" opacity={0.6} />
      <line x1={GL - 260} y1={FLOOR} x2={GL} y2={FLOOR} stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
      <line x1={GR} y1={FLOOR} x2={GR + 400} y2={FLOOR} stroke="#fff" strokeOpacity={0.14} strokeWidth={2} />
    </g>
  );
};

export const GLYPHS = ["۴۵°", "؟", "اگه…", "x²", "۲+۲", "٪", "؟", "شاید", "۳.۱۴", "فردا؟"];
const Swirl: React.FC<{ c: V2; f: number; k: number }> = ({ c, f, k }) => (
  <g>
    {GLYPHS.map((g, i) => {
      const a = f * 0.06 + (i / GLYPHS.length) * Math.PI * 2;
      const rx = 58 + (i % 3) * 10;
      const ry = 20 + (i % 2) * 8;
      const x = c[0] + Math.cos(a) * rx;
      const y = c[1] - 36 + Math.sin(a) * ry - (i % 4) * 6;
      const depth = (Math.sin(a) + 1) / 2;
      return (
        <text key={i} x={x} y={y} fontFamily={FT} fontSize={19 + depth * 9} fill="#EDEDED" opacity={k * (0.25 + depth * 0.55)} textAnchor="middle" direction="rtl">
          {g}
        </text>
      );
    })}
  </g>
);

const Protractor: React.FC<{ f: number }> = ({ f }) => {
  const k1 = EOUT(win(f, 100, 118));
  const k2 = EIO(win(f, 116, 146));
  if (k1 <= 0) return null;
  const cx = GL - 6;
  const cy = FLOOR - 4;
  const r = 74;
  const ang = (-45 * Math.PI) / 180;
  const arcEnd: V2 = [cx + Math.cos(ang * k1) * r, cy + Math.sin(ang * k1) * r];
  const traj = `M${GL} ${FLOOR - 4} Q ${(GL + GR) / 2} ${FLOOR - 330} ${GR} ${FLOOR - 4}`;
  return (
    <g>
      <line x1={cx} y1={cy} x2={cx + r * 1.25} y2={cy} stroke="#DADADA" strokeWidth={2} opacity={0.8 * k1} />
      <line x1={cx} y1={cy} x2={cx + Math.cos(ang) * r * 1.3 * k1} y2={cy + Math.sin(ang) * r * 1.3 * k1} stroke="#DADADA" strokeWidth={2} opacity={0.8} />
      <path d={`M${cx + r} ${cy} A ${r} ${r} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}`} stroke={GOLD} strokeWidth={2.5} fill="none" />
      <text x={cx + r + 26} y={cy - 26} fontFamily={FT} fontSize={22} fill={GOLD} opacity={k1} textAnchor="middle">
        ۴۵°
      </text>
      <path d={traj} stroke="#DADADA" strokeWidth={2} fill="none" strokeDasharray="8 9" pathLength={1000} style={{ strokeDashoffset: 0 }} opacity={0.7} clipPath="url(#trajClip)" />
      <defs>
        <clipPath id="trajClip">
          <rect x={GL - 10} y={FLOOR - 400} width={(GR - GL + 20) * k2} height={420} />
        </clipPath>
      </defs>
      <text x={(GL + GR) / 2} y={FLOOR - 186} fontFamily={FB} fontSize={34} fill="#EDEDED" textAnchor="middle" opacity={win(f, 140, 150)}>
        ؟
      </text>
    </g>
  );
};

const Notes: React.FC<{ f: number }> = ({ f }) => {
  const notes: { t: string; at: number; x: number; y: number }[] = [
    { t: "۲.۳ متر", at: 122, x: WX + 70, y: FLOOR - 400 },
    { t: "اگه نشه؟", at: 150, x: WX - 60, y: FLOOR - 440 },
    { t: "فردا شاید…", at: 214, x: WX + 40, y: FLOOR - 470 },
    { t: "یه بار دیگه حساب کنم", at: 246, x: WX - 10, y: FLOOR - 520 },
  ];
  return (
    <g>
      {notes.map((n, i) => {
        const k = EOUT(win(f, n.at, n.at + 12));
        if (k <= 0) return null;
        const o = k * (1 - win(f, n.at + 70, n.at + 86));
        return (
          <text key={i} x={n.x} y={n.y - k * 10} fontFamily={FT} fontSize={27} fill="#D6D6D6" opacity={o} textAnchor="middle" direction="rtl">
            {n.t}
          </text>
        );
      })}
    </g>
  );
};

export const PAPERS = [170, 200, 228, 252, 276, 300];
const Papers: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {PAPERS.map((t, i) => {
      if (f < t) return null;
      const k = cl((f - t) / 14);
      const x0 = WX + 30;
      const y0 = FLOOR - 180;
      const x1 = WX - 50 + ((i * 37) % 110);
      const y1 = FLOOR - 9;
      const x = lerp(x0, x1, k);
      const y = lerp(y0, y1, EIN(k)) - Math.sin(Math.PI * k) * 30;
      const r = 9 + (i % 3);
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47 + k * 120})`}>
          <path d={`M${-r} ${-r * 0.3} L${-r * 0.4} ${-r} L${r * 0.5} ${-r * 0.8} L${r} ${-r * 0.1} L${r * 0.6} ${r * 0.8} L${-r * 0.5} ${r * 0.9} Z`} fill="#D9D9D9" />
          <path d={`M${-r * 0.4} ${-r * 0.2} L${r * 0.3} ${r * 0.3} M${-r * 0.2} ${r * 0.5} L${r * 0.4} ${-r * 0.4}`} stroke="#8A8A8A" strokeWidth={1.2} />
        </g>
      );
    })}
  </g>
);

const Dust: React.FC<{ x: number; f: number; at: number }> = ({ x, f, at }) => {
  const t = (f - at) / 18;
  if (t < 0 || t > 1) return null;
  return (
    <g opacity={1 - t}>
      {[-1, 1].map((sd) => (
        <ellipse key={sd} cx={x + sd * (20 + t * 60)} cy={FLOOR - 6 - t * 8} rx={18 + t * 20} ry={6 + t * 6} fill="#BDBDBD" opacity={0.35} />
      ))}
    </g>
  );
};

export function camAt(f: number) {
  if (f < 150) return { cx: kf(f, [[0, 330], [60, 450], [150, 470]]), cy: 1120, z: kf(f, [[0, 1.42], [150, 1.32]], LIN) };
  if (f < 210) return { cx: kf(f, [[150, 470], [T_LAND, 660], [210, 660]]), cy: kf(f, [[150, 1120], [210, 1110]]), z: kf(f, [[150, 1.32], [210, 1.12]]) };
  return { cx: kf(f, [[210, 660], [270, 720]]), cy: kf(f, [[210, 1110], [270, 1080]]), z: kf(f, [[210, 1.12], [270, 0.74], [330, 0.7]]) };
}

const Label: React.FC<{ x: number; y: number; t: string; gold?: boolean; o?: number }> = ({ x, y, t, gold: g, o = 1 }) => (
  <text x={x} y={y} fontFamily={FB} fontSize={34} fill={g ? GOLD : "#E6E6E6"} textAnchor="middle" direction="rtl" opacity={o}>
    {t}
  </text>
);

export const ZehnEp01: React.FC<{ times?: number[] }> = ({ times }) => {
  const frame = useCurrentFrame();
  const f = times ? times[Math.min(frame, times.length - 1)] : frame;
  const cam = camAt(f);
  const G = gold(f);
  const Wp = white(f);
  const wj = joints(Wp);
  const gj = joints(G);
  const trail = f >= T_TAKE && f < T_LAND ? [4, 8, 12].map((d) => gold(f - d)) : [];
  const swirlK = f < 72 ? 0.7 : 1;
  const labO = 1 - win(f, 236, 250);
  const figures = (
    <g>
      {trail.map((p, i) => (
        <Mannequin key={i} p={{ ...p, o: 0.12 - i * 0.03 }} />
      ))}
      {f < 72 ? (
        <>
          <Mannequin p={G} />
          <Mannequin p={Wp} />
        </>
      ) : (
        <>
          <Mannequin p={Wp} />
          <Mannequin p={G} />
        </>
      )}
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "#0B0B0C" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <StageDefs />
        <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
          <Backdrop poolX={GL} />
          <g mask="url(#reflMask)">
            <g transform={`translate(0 ${FLOOR * 2}) scale(1 -1)`}>{figures}</g>
          </g>
          <Gap />
          {[G, Wp].map((p, i) =>
            p.hip[1] > FLOOR - 200 && !(p.hip[0] > GL && p.hip[0] < GR) ? (
              <ellipse key={i} cx={p.hip[0]} cy={FLOOR + 2} rx={52} ry={9} fill="url(#shadow)" />
            ) : null,
          )}
          <Protractor f={f} />
          <Papers f={f} />
          <Dust x={GR + 46} f={f} at={T_LAND} />
          {figures}
          <Swirl c={wj.head} f={f} k={swirlK} />
          <Notes f={f} />
          <Label x={wj.head[0]} y={wj.head[1] - wj.headR - 96} t="فکرِ زیاد" o={labO * (1 - win(f, 60, 70) * 0 )} />
          <Label x={G.hip[0]} y={FLOOR + 64} t="عمل" gold o={labO * (G.hip[0] < 1300 ? 1 : 0)} />
          <Motes f={f} n={20} />
        </g>
        {void gj}
        {/* final line (screen space) */}
        <g>
          <FinalLine f={f} />
        </g>
        <Mark y={1500} />
        <rect width={1080} height={1920} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

const FinalLine: React.FC<{ f: number }> = ({ f }) => {
  const l1 = EOUT(win(f, 246, 262));
  const l2 = EOUT(win(f, 266, 282));
  return (
    <g>
      <text x={540} y={560 - 14 * (1 - l1)} fontFamily={FT} fontSize={54} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l1}>
        تا تو حسابش رو بکنی،
      </text>
      <text x={540} y={650 - 14 * (1 - l2)} fontFamily={FB} fontSize={58} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l2}>
        یکی دیگه <tspan fill={GOLD}>پریده.</tspan>
      </text>
    </g>
  );
};

export const ZehnEp01Look: React.FC = () => <ZehnEp01 times={ZE01_LOOK} />;
