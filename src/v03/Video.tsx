// V03 · «۱.۳ ثانیه» — Viper ACR at the Nürburgring (vertical reel, music-driven, no narration)
// Look: "racing telemetry" — carbon black, Viper red, white; lap timer, gauge, track map, kinetic Persian type.
// Every time is in seconds and sits on a bar of the music (Drama — HoliznaCC0, 115 bpm). Audio is mixed separately.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";
import { TRACK_D, TRACK_VB } from "./track";

export const V03_FPS = 30;
export const V03_DUR = 73.0;
export const V03_FRAMES = Math.round(V03_DUR * V03_FPS);
export const V03_LOOK = [0, 0.4, 1.6, 4.6, 6.0, 9.0, 11.6, 13.9, 17.5, 22.4, 26.5, 30.0, 32.2, 34.2, 37.6, 40.4, 42.6, 45.5, 47.4, 49.3, 50.3, 51.2, 55.0, 57.5, 59.2, 61.5, 63.6, 65.5, 68.5, 71.5];

// ---------- fonts ----------
const FA = "V03Fa";
const FA_BLACK = "V03FaBlack";
const NUM = "V03Num";
const h = delayRender("v03 fonts");
Promise.all(
  [
    [FA, "fonts/Vazirmatn-Bold.ttf"],
    [FA_BLACK, "fonts/Vazirmatn-Black.ttf"],
    [NUM, "fonts/ChakraPetch-Bold.ttf"],
  ].map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f))),
)
  .then(() => continueRender(h))
  .catch(() => continueRender(h));

// ---------- palette ----------
const C = { bg: "#060708", ink: "#F4F2EE", sub: "#9A9EA6", red: "#E3171E", redDeep: "#7A0A0E", line: "rgba(255,255,255,0.14)" };

// ---------- math ----------
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outC = (x: number) => 1 - Math.pow(1 - x, 3);
const outQ = (x: number) => 1 - Math.pow(1 - x, 5);
const outBack = (x: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const shake = (T: number, t0: number, amp: number, dur: number, seed = 1) => {
  const k = T < t0 ? 0 : Math.max(0, 1 - (T - t0) / dur);
  const n = Math.floor(T * 60);
  return { x: (random(`sx${seed}${n}`) - 0.5) * 2 * amp * k, y: (random(`sy${seed}${n}`) - 0.5) * 2 * amp * k };
};
const fmt = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  const ss = Math.floor(s).toString().padStart(2, "0");
  const ms = Math.floor((s % 1) * 1000).toString().padStart(3, "0");
  return `${m}:${ss}.${ms}`;
};

// scene windows (bars of the track)
const S = {
  hook: [0, 4.151], fac: [4.151, 8.321], y17: [8.321, 12.502], no: [12.502, 14.587], fund: [14.587, 20.853],
  ring: [20.853, 25.033], goal: [25.033, 29.204], spec: [29.204, 35.459], try1: [35.459, 39.64], bad: [39.64, 43.81],
  lap: [43.81, 47.981], next: [47.981, 50.076], burst: [50.076, 54.247], after: [54.247, 58.417], legend: [58.417, 66.768], cta: [66.768, 73.0],
} as const;
type Win = readonly [number, number];
const inWin = (T: number, w: Win) => T >= w[0] && T < w[1];

// ---------- building blocks ----------
const Grain: React.FC<{ T: number; o?: number }> = ({ T, o = 0.09 }) => {
  const seed = Math.floor(T * 24) % 50;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: o, pointerEvents: "none" }}>
      <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} /></filter>
      <rect width="100%" height="100%" filter={`url(#g${seed})`} />
    </svg>
  );
};

const Carbon: React.FC<{ T: number; glow?: number }> = ({ T, glow = 0.5 }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill
      style={{
        opacity: 0.55,
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(255,255,255,0.035) 0 6px, transparent 6px 12px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.5) 0 6px, transparent 6px 12px)",
        backgroundPosition: `${(T * 8) % 24}px 0`,
      }}
    />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% ${52 + Math.sin(T * 0.7) * 4}%, rgba(227,23,30,${0.22 * glow}) 0%, transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 40%, rgba(0,0,0,0.85) 100%)" }} />
  </AbsoluteFill>
);

const SpeedLines: React.FC<{ T: number; n?: number; o?: number; speed?: number; dir?: 1 | -1 }> = ({ T, n = 26, o = 0.5, speed = 2600, dir = -1 }) => (
  <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const y = random(`ly${i}`) * 1920;
      const len = 160 + random(`ll${i}`) * 520;
      const sp = speed * (0.6 + random(`ls${i}`) * 0.9);
      const x = ((random(`lx${i}`) * 2400 + T * sp) % 2600) - 400;
      const xx = dir === -1 ? 1080 - x : x;
      const red = i % 7 === 0;
      return (
        <div key={i} style={{ position: "absolute", top: y, left: xx - len / 2, width: len, height: red ? 3 : 2, borderRadius: 2,
          background: `linear-gradient(90deg, transparent, ${red ? C.red : "rgba(255,255,255,0.75)"}, transparent)` }} />
      );
    })}
  </AbsoluteFill>
);

// photo with grade, ken burns and whip-in
const Photo: React.FC<{ T: number; src: string; a: number; b: number; fx?: number; fy?: number; z0?: number; z1?: number; dx?: number; bright?: number; sat?: number; whip?: number; cold?: boolean }> = ({
  T, src, a, b, fx = 50, fy = 50, z0 = 1.12, z1 = 1.28, dx = 0, bright = 0.62, sat = 0.9, whip = 0, cold,
}) => {
  const k = clamp((T - a) / (b - a));
  const ent = outQ(p(T, a, 0.35));
  const blur = whip ? (1 - ent) * 30 : 0;
  const x = whip ? (1 - ent) * whip : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute", height: 1920, width: "auto", left: "50%", top: 0,
          transform: `translateX(calc(-${fx}% + ${x + dx * k}px)) scale(${lerp(z0, z1, k)})`,
          transformOrigin: `${fx}% ${fy}%`,
          filter: `brightness(${bright}) contrast(1.22) saturate(${sat}) ${cold ? "hue-rotate(-12deg)" : ""} blur(${blur}px)`,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,7,8,0.75) 0%, rgba(6,7,8,0.05) 30%, rgba(6,7,8,0.15) 55%, rgba(6,7,8,0.92) 82%, #060708 100%)" }} />
      {cold ? <AbsoluteFill style={{ background: "rgba(20,40,70,0.28)", mixBlendMode: "color" }} /> : null}
    </AbsoluteFill>
  );
};

// real footage: pre-cut vertical clip (public/v03/clips/*.mp4, 1080×1920, 30fps), plays from its own 0 at scene time `a`
const Clip: React.FC<{ T: number; src: string; a: number; b: number; z0?: number; z1?: number; bright?: number; sat?: number; whip?: number; cold?: boolean; rate?: number; top?: number }> = ({
  T, src, a, b, z0 = 1.04, z1 = 1.12, bright = 0.72, sat = 0.95, whip = 0, cold, rate = 1, top = 0.7,
}) => {
  const f = useCurrentFrame();
  const local = Math.max(0, Math.round((T - a) * V03_FPS));
  const k = clamp((T - a) / (b - a));
  const ent = outQ(p(T, a, 0.3));
  const blur = whip ? (1 - ent) * 26 : 0;
  const x = whip ? (1 - ent) * whip : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sequence from={f - local} layout="none">
        <OffthreadVideo src={staticFile(src)} muted playbackRate={rate}
          style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", transform: `translateX(${x}px) scale(${lerp(z0, z1, k)})`,
            filter: `brightness(${bright}) contrast(1.18) saturate(${sat}) ${cold ? "hue-rotate(-12deg)" : ""} blur(${blur}px)` }} />
      </Sequence>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,7,8,${top}) 0%, rgba(6,7,8,0.05) 28%, rgba(6,7,8,0.1) 52%, rgba(6,7,8,0.88) 80%, #060708 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 65% at 50% 45%, transparent 45%, rgba(0,0,0,0.6) 100%)" }} />
      {cold ? <AbsoluteFill style={{ background: "rgba(20,40,70,0.28)", mixBlendMode: "color" }} /> : null}
    </AbsoluteFill>
  );
};

// Persian word-by-word reveal (whole words: letters stay joined)
const Words: React.FC<{ T: number; at: number; text: string; size: number; y: number; color?: string; red?: number[]; font?: string; stagger?: number; out?: number; weight?: number; pill?: number[]; maxW?: number }> = ({
  T, at, text, size, y, color = C.ink, red = [], font = FA_BLACK, stagger = 0.07, out, pill = [], maxW = 960,
}) => {
  const ws = text.split(" ");
  const fade = out !== undefined ? 1 - p(T, out, 0.22) : 1;
  if (T < at - 0.01 || fade <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: (1080 - maxW) / 2, width: maxW, direction: "rtl", textAlign: "center", lineHeight: 1.25, opacity: fade }}>
      {ws.map((w, i) => {
        const q = outQ(p(T, at + i * stagger, 0.32));
        const isPill = pill.includes(i);
        return (
          <span key={i} style={{
            display: "inline-block", margin: `0 ${size * 0.13}px`, fontFamily: font, fontSize: size,
            color: isPill ? C.ink : red.includes(i) ? C.red : color,
            opacity: q, transform: `translateY(${(1 - q) * 46}px) scale(${lerp(1.18, 1, q)})`, filter: `blur(${(1 - q) * 10}px)`,
            background: isPill ? C.red : undefined, padding: isPill ? `0 ${size * 0.22}px` : undefined, borderRadius: isPill ? size * 0.18 : undefined,
            textShadow: isPill ? "none" : "0 6px 30px rgba(0,0,0,0.75)",
          }}>{w}</span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{ T: number; at: number; text: string; y: number; x?: number; color?: string; size?: number; latin?: boolean; align?: "center" | "right" }> = ({ T, at, text, y, color = C.sub, size = 30, latin, align = "center" }) => {
  const q = outC(p(T, at, 0.3));
  if (T < at) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, textAlign: align, direction: latin ? "ltr" : "rtl", fontFamily: latin ? NUM : FA, fontSize: size,
      letterSpacing: latin ? 6 : 0, color, opacity: q, transform: `translateY(${(1 - q) * 14}px)` }}>{text}</div>
  );
};

const Flash: React.FC<{ T: number; at: number; dur?: number; o?: number; color?: string }> = ({ T, at, dur = 0.18, o = 0.55, color = "255,255,255" }) => {
  const k = T >= at ? 1 - p(T, at, dur) : 0;
  if (k <= 0) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, rgba(${color},${o * k}) 0%, transparent 75%)`, pointerEvents: "none" }} />;
};

// HUD corners: telemetry frame
const Hud: React.FC<{ T: number; lap?: string; o?: number }> = ({ T, lap = "NORDSCHLEIFE · 20.8 KM", o = 1 }) => (
  <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
    {[[50, 120, 0], [1030, 120, 90], [1030, 1590, 180], [50, 1590, 270]].map(([x, y, r], i) => (
      <div key={i} style={{ position: "absolute", left: x - 30, top: y - 30, width: 60, height: 60, transform: `rotate(${r}deg)`,
        borderTop: `3px solid ${C.line}`, borderLeft: `3px solid ${C.line}` }} />
    ))}
    <div style={{ position: "absolute", top: 104, left: 100, fontFamily: NUM, fontSize: 22, letterSpacing: 5, color: C.sub }}>VIPER ACR · 2017</div>
    <div style={{ position: "absolute", top: 104, right: 100, fontFamily: NUM, fontSize: 22, letterSpacing: 5, color: C.sub, display: "flex", gap: 12, alignItems: "center" }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: C.red, opacity: Math.floor(T * 2) % 2 ? 1 : 0.25 }} /> REC
    </div>
    <div style={{ position: "absolute", top: 1572, left: 100, fontFamily: NUM, fontSize: 20, letterSpacing: 5, color: C.sub }}>{lap}</div>
  </AbsoluteFill>
);

// lap timer (latin digits, tabular)
const Timer: React.FC<{ value: number; y: number; size?: number; color?: string; glow?: boolean }> = ({ value, y, size = 170, color = C.ink, glow }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: NUM, fontSize: size, color, letterSpacing: 2,
    fontVariantNumeric: "tabular-nums", textShadow: glow ? `0 0 40px ${C.red}, 0 0 90px rgba(227,23,30,0.6)` : "0 8px 40px rgba(0,0,0,0.8)" }}>{fmt(value)}</div>
);

// speedometer gauge
const Gauge: React.FC<{ v: number; max?: number; cx?: number; cy?: number; r?: number }> = ({ v, max = 320, cx = 540, cy = 860, r = 330 }) => {
  const a0 = 150, a1 = 390;
  const ang = (val: number) => ((a0 + (a1 - a0) * (val / max)) * Math.PI) / 180;
  const pt = (val: number, rr: number) => [cx + Math.cos(ang(val)) * rr, cy + Math.sin(ang(val)) * rr];
  const arc = (to: number, rr: number) => {
    const [x0, y0] = pt(0, rr); const [x1, y1] = pt(to, rr);
    const large = (a1 - a0) * (to / max) > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${rr} ${rr} 0 ${large} 1 ${x1} ${y1}`;
  };
  const [nx, ny] = pt(v, r - 40);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={arc(max, r)} stroke="rgba(255,255,255,0.12)" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={arc(Math.max(0.01, v), r)} stroke={C.red} strokeWidth={26} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 18px ${C.red})` }} />
      {Array.from({ length: 17 }).map((_, i) => {
        const val = i * 20; const [x0, y0] = pt(val, r - 34); const [x1, y1] = pt(val, r - (i % 2 ? 50 : 66));
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={val <= v ? C.ink : "rgba(255,255,255,0.3)"} strokeWidth={i % 2 ? 3 : 5} />;
      })}
      {[0, 80, 160, 240, 320].map((val) => { const [x, y] = pt(val, r - 110); return <text key={val} x={x} y={y + 12} fill={C.sub} fontFamily={NUM} fontSize={34} textAnchor="middle">{val}</text>; })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={22} fill={C.red} />
    </svg>
  );
};

// track map draw + running dot
const Track: React.FC<{ draw: number; dot?: number; y?: number; w?: number; o?: number; trail?: boolean }> = ({ draw, dot, y = 560, w = 900, o = 1 }) => {
  const ref = React.useRef<SVGPathElement>(null);
  const [len, setLen] = React.useState(6000);
  const [pt, setPt] = React.useState<[number, number] | null>(null);
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const L = ref.current.getTotalLength();
    setLen(L);
    if (dot !== undefined) { const q = ref.current.getPointAtLength(L * (dot % 1)); setPt([q.x, q.y]); }
  }, [dot]);
  const [vx, vy, vw, vh] = TRACK_VB;
  const hgt = (w * vh) / vw;
  const sw = vw / 180;
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} width={w} height={hgt} style={{ position: "absolute", left: (1080 - w) / 2, top: y, opacity: o, overflow: "visible" }}>
      <path d={TRACK_D} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={sw * 2.6} strokeLinejoin="round" />
      <path ref={ref} d={TRACK_D} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={len} strokeDashoffset={len * (1 - draw)} style={{ filter: `drop-shadow(0 0 ${sw * 1.4}px rgba(255,255,255,0.6))` }} />
      {pt ? (
        <g>
          <circle cx={pt[0]} cy={pt[1]} r={sw * 4.5} fill={C.red} opacity={0.35} />
          <circle cx={pt[0]} cy={pt[1]} r={sw * 2.2} fill={C.red} style={{ filter: `drop-shadow(0 0 ${sw * 3}px ${C.red})` }} />
        </g>
      ) : null}
    </svg>
  );
};

// top-view car icon
const CarTop: React.FC<{ x: number; y: number; dead?: number }> = ({ x, y, dead = 0 }) => (
  <svg width={220} height={420} viewBox="0 0 220 420" style={{ position: "absolute", left: x - 110, top: y - 210, filter: `grayscale(${dead}) brightness(${1 - dead * 0.55})` }}>
    <rect x={22} y={20} width={176} height={380} rx={70} fill="#15171b" stroke={C.ink} strokeWidth={5} />
    <rect x={46} y={120} width={128} height={70} rx={18} fill="#2a2e35" />
    <rect x={52} y={238} width={116} height={60} rx={14} fill="#2a2e35" />
    <rect x={98} y={20} width={24} height={380} fill={C.red} opacity={0.9} />
    <rect x={8} y={364} width={204} height={22} rx={6} fill={C.ink} />
    {[[10, 78], [10, 290], [190, 78], [190, 290]].map(([cx, cy], i) => <rect key={i} x={cx - 12} y={cy} width={24} height={64} rx={8} fill="#0b0c0e" stroke="#444" strokeWidth={3} />)}
  </svg>
);

// glass crack radiating from a point
const Crack: React.FC<{ T: number; at: number; cx?: number; cy?: number }> = ({ T, at, cx = 540, cy = 860 }) => {
  if (T < at) return null;
  const k = outQ(p(T, at, 0.12));
  const lines: string[] = [];
  for (let i = 0; i < 16; i++) {
    let a = (i / 16) * Math.PI * 2 + random(`ca${i}`) * 0.3;
    let x = cx, y = cy; let d = `M ${x} ${y}`;
    const L = 500 + random(`cl${i}`) * 900;
    for (let s = 0; s < 7; s++) { a += (random(`cj${i}${s}`) - 0.5) * 0.5; x += Math.cos(a) * (L / 7); y += Math.sin(a) * (L / 7); d += ` L ${x} ${y}`; }
    lines.push(d);
  }
  const rings = [90, 190, 320].map((r, j) => {
    let d = "";
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; const rr = r * (0.8 + random(`cr${j}${i}`) * 0.4); d += `${i ? "L" : "M"} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `; }
    return d;
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[...lines, ...rings].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={i < 16 ? 3 : 2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.6))" }} />
      ))}
    </svg>
  );
};

// big hero number
const Hero: React.FC<{ T: number; at: number; text: string; y: number; size: number; color?: string; glow?: boolean; out?: number }> = ({ T, at, text, y, size, color = C.ink, glow, out }) => {
  if (T < at) return null;
  const q = outBack(p(T, at, 0.28));
  const fade = out !== undefined ? 1 - p(T, out, 0.2) : 1;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: NUM, fontSize: size, lineHeight: 1, color, opacity: clamp(q * 3) * fade,
      transform: `scale(${lerp(1.6, 1, clamp(q))})`, letterSpacing: -2, textShadow: glow ? `0 0 50px ${C.red}, 0 0 120px rgba(227,23,30,0.55)` : "0 10px 50px rgba(0,0,0,0.85)" }}>{text}</div>
  );
};

// ---------- scenes ----------
const Hook: React.FC<{ T: number }> = ({ T }) => {
  const sk = shake(T, 0, 16, 0.5, 1);
  const dol = 1 - p(T, 3.8, 0.35);
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)`, opacity: dol }}>
      <Photo T={T} src="v03/img/acr-4.jpg" a={0} b={4.2} fx={47} fy={55} z0={1.35} z1={1.55} bright={0.55} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, rgba(227,23,30,${0.35 + 0.15 * Math.sin(T * 9)}) 0%, transparent 55%)` }} />
      <Hud T={T} />
      <Hero T={T} at={-0.12} text="1.3" y={560} size={400} glow />
      <Words T={T} at={0.12} text="ثانیه" size={120} y={960} />
      <Words T={T} at={1.25} text="فاصله‌ی یه ماشین با تاریخ" size={74} y={1250} red={[3]} />
    </AbsoluteFill>
  );
};

const Factory: React.FC<{ T: number }> = ({ T }) => (
  <AbsoluteFill>
    <Photo T={T} src="v03/img/acr-2.jpg" a={S.fac[0]} b={S.fac[1]} fx={55} fy={50} z0={1.05} z1={1.2} dx={-60} whip={-700} />
    <Hud T={T} />
    <Words T={T} at={4.25} text="و کارخونه‌ش" size={96} y={1080} pill={[1]} />
    <Words T={T} at={5.5} text="حتی پشتش نبود." size={96} y={1240} />
    <Flash T={T} at={S.fac[0]} />
  </AbsoluteFill>
);

const Year: React.FC<{ T: number }> = ({ T }) => {
  const off = p(T, 11.35, 0.06);
  const sk = shake(T, 8.32, 14, 0.4, 3);
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)` }}>
      <AbsoluteFill style={{ opacity: 1 - off * 0.85 }}>
        <Photo T={T} src="v03/img/acr-1.jpg" a={S.y17[0]} b={S.y17[1]} fx={58} fy={45} z0={1.25} z1={1.1} bright={0.5} />
      </AbsoluteFill>
      <Hud T={T} />
      <Hero T={T} at={8.32} text="2017" y={430} size={300} />
      <Words T={T} at={9.2} text="دوج تولید وایپر رو" size={78} y={1150} />
      <Words T={T} at={9.75} text="برای همیشه متوقف کرد." size={78} y={1270} red={[1]} />
      {off > 0 ? <Label T={T} at={11.36} text="END OF PRODUCTION" y={820} latin color={C.red} size={34} /> : null}
    </AbsoluteFill>
  );
};

const No: React.FC<{ T: number }> = ({ T }) => {
  const sk = shake(T, 13.55, 26, 0.45, 4);
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)` }}>
      <Carbon T={T} glow={1.4} />
      <Words T={T} at={12.55} text="یه طرفدار گفت:" size={82} y={560} />
      {T >= 13.55 ? (
        <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", fontFamily: FA_BLACK, fontSize: 420, lineHeight: 1, color: C.red, direction: "rtl",
          transform: `scale(${lerp(2.2, 1, outQ(p(T, 13.55, 0.18)))})`, textShadow: `0 0 60px rgba(227,23,30,0.7)` }}>نه.</div>
      ) : null}
      <Flash T={T} at={13.55} color="227,23,30" o={0.6} />
    </AbsoluteFill>
  );
};

const Fund: React.FC<{ T: number }> = ({ T }) => {
  const a = S.fund[0];
  const k = outC(p(T, a + 0.5, 4.2));
  const money = Math.round(201740 * k);
  const card = outQ(p(T, a, 0.4));
  return (
    <AbsoluteFill>
      <Carbon T={T} glow={0.8} />
      <SpeedLines T={T} n={14} o={0.25} speed={900} />
      <Words T={T} at={a + 0.05} text="یه کمپین اینترنتی زد" size={78} y={330} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, height: 560, borderRadius: 40, background: "rgba(255,255,255,0.05)", border: `2px solid ${C.line}`,
        backdropFilter: "blur(8px)", opacity: card, transform: `translateY(${(1 - card) * 120}px) rotateX(${(1 - card) * 25}deg)`, boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", top: 50, left: 60, right: 60, fontFamily: NUM, fontSize: 30, letterSpacing: 4, color: C.sub, direction: "ltr" }}>VIPER ACR · NÜRBURGRING ATTEMPT</div>
        <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center", fontFamily: NUM, fontSize: 150, color: C.ink, direction: "ltr", fontVariantNumeric: "tabular-nums" }}>
          ${money.toLocaleString("en-US")}
        </div>
        <div style={{ position: "absolute", top: 340, left: 60, right: 60, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${k * 100}%`, height: "100%", background: `linear-gradient(90deg, ${C.redDeep}, ${C.red})`, boxShadow: `0 0 24px ${C.red}` }} />
        </div>
        <div style={{ position: "absolute", top: 400, left: 60, right: 60, direction: "rtl", fontFamily: FA, fontSize: 40, color: C.sub, display: "flex", justifyContent: "space-between" }}>
          <span>پول طرفدارها</span><span style={{ fontFamily: NUM, direction: "ltr" }}>2017</span>
        </div>
      </div>
      <Words T={T} at={a + 3.3} text="نه یه شرکت. عاشق‌ها." size={84} y={1260} red={[3]} />
      <Flash T={T} at={a + 4.7} o={0.3} />
    </AbsoluteFill>
  );
};

const Ring: React.FC<{ T: number }> = ({ T }) => {
  const a = S.ring[0];
  return (
    <AbsoluteFill>
      <Carbon T={T} glow={0.6} />
      <Hud T={T} />
      <Words T={T} at={a + 0.05} text="مقصد:" size={60} y={250} color={C.sub} font={FA} />
      <Words T={T} at={a + 0.35} text="نوربرگ‌رینگ" size={140} y={320} />
      <Track draw={outC(p(T, a + 0.4, 2.6))} y={600} w={820} />
      <Label T={T} at={a + 1.8} text="جهنم سبز · آلمان" y={1330} color={C.ink} size={52} />
      <Label T={T} at={a + 2.3} text="20.8 KM" y={1415} latin size={40} />
    </AbsoluteFill>
  );
};

const Goal: React.FC<{ T: number }> = ({ T }) => {
  const a = S.goal[0];
  const pulse = 0.5 + 0.5 * Math.sin(T * 12);
  return (
    <AbsoluteFill>
      <Carbon T={T} glow={0.9 + pulse * 0.3} />
      <Hud T={T} />
      <Words T={T} at={a + 0.05} text="هدف:" size={60} y={420} color={C.sub} font={FA} />
      <Words T={T} at={a + 0.3} text="یه دور زیر هفت دقیقه" size={92} y={500} red={[2, 3]} />
      {T >= a + 0.9 ? <div style={{ opacity: outQ(p(T, a + 0.9, 0.2)) }}><Timer value={7 * 60} y={820} size={210} color={pulse > 0.5 ? C.ink : C.red} /></div> : null}
      <Label T={T} at={a + 1.3} text="TARGET  < 7:00.000" y={1060} latin color={C.red} size={40} />
      <Label T={T} at={a + 1.8} text="۲۰٫۸ کیلومتر · یه دور کامل" y={1150} size={40} />
    </AbsoluteFill>
  );
};

const Spec: React.FC<{ T: number }> = ({ T }) => {
  const b1 = 29.204, b2 = 31.289, b3 = 33.374;
  const step = T < b2 ? 0 : T < b3 ? 1 : 2;
  const at = [b1, b2, b3][step];
  const sk = shake(T, at, 18, 0.35, 10 + step);
  const imgs = ["v03/img/acr-1.jpg", "v03/img/acr-3.jpg", "v03/img/xa-rear.jpg"];
  const fxs = [32, 40, 70];
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)` }}>
      <Photo T={T} src={imgs[step]} a={at} b={at + 2.1} fx={fxs[step]} fy={45} z0={1.3} z1={1.45} bright={0.36} sat={0.75} whip={step % 2 ? 600 : -600} />
      <SpeedLines T={T} n={18} o={0.25} />
      <Hud T={T} />
      {step === 0 ? (<>
        <Hero T={T} at={b1} text="V10" y={560} size={330} glow />
        <Words T={T} at={b1 + 0.35} text="هشت و چهار دهم لیتر · بدون توربو" size={64} y={1000} red={[5, 6]} />
      </>) : null}
      {step === 1 ? (<>
        <Hero T={T} at={b2} text="645" y={560} size={330} glow />
        <Words T={T} at={b2 + 0.3} text="اسب بخار" size={92} y={1000} />
      </>) : null}
      {step === 2 ? (<>
        <Hero T={T} at={b3} text="6" y={520} size={360} glow />
        <Words T={T} at={b3 + 0.3} text="گیربکس دستی · بال عقب غول‌پیکر" size={66} y={1010} red={[1]} />
      </>) : null}
      <Flash T={T} at={at} o={0.35} />
    </AbsoluteFill>
  );
};

const Try1: React.FC<{ T: number }> = ({ T }) => {
  const a = S.try1[0];
  const run = clamp((T - (a + 0.3)) / 1.6);
  const v = run < 1 ? 7 * 60 + 3.45 - (1 - outC(run)) * 40 + ((T * 13) % 1) * (1 - run) : 7 * 60 + 3.45;
  const stopped = run >= 1;
  return (
    <AbsoluteFill>
      <Carbon T={T} glow={0.5} />
      <SpeedLines T={T} n={22} o={stopped ? 0.08 : 0.4} speed={3200} />
      <Hud T={T} lap="LAP 1 · DOMINIK FARNBACHER" />
      <Track draw={1} dot={outC(run) * 0.999} y={1330} w={300} o={0.5} />
      <Words T={T} at={a + 0.05} text="تلاش اول" size={92} y={430} />
      <Timer value={v} y={760} size={180} color={stopped ? C.ink : "rgba(244,242,238,0.85)"} />
      {stopped ? <Label T={T} at={a + 1.9} text="+3.450" y={980} latin color={C.red} size={64} /> : null}
      <Words T={T} at={a + 2.3} text="نزدیک… ولی کافی نبود." size={80} y={1180} />
    </AbsoluteFill>
  );
};

const Bad: React.FC<{ T: number }> = ({ T }) => {
  const a = S.bad[0], b = 41.725;
  const dead = clamp((T - b) / 0.25);
  const sk = shake(T, b, 22, 0.4, 7);
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)` }}>
      <Carbon T={T} glow={0.3} />
      <Hud T={T} />
      <Words T={T} at={a + 0.05} text="بعد بدشانسی شروع شد." size={84} y={330} red={[0]} />
      <CarTop x={360} y={860} />
      <CarTop x={720} y={860} dead={dead} />
      {T >= b ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[[600, 690, 840, 1030], [840, 690, 600, 1030]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={lerp(x1, x2, outQ(p(T, b + i * 0.06, 0.15)))} y2={lerp(y1, y2, outQ(p(T, b + i * 0.06, 0.15)))} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
          ))}
        </svg>
      ) : null}
      <Words T={T} at={b + 0.2} text="دیفرانسیل یکی قفل کرد." size={70} y={1170} />
      <Words T={T} at={b + 1.0} text="فقط یکی موند." size={92} y={1290} red={[1]} />
      <Flash T={T} at={b} color="227,23,30" o={0.45} />
    </AbsoluteFill>
  );
};

const Lap: React.FC<{ T: number }> = ({ T }) => {
  const a = S.lap[0];
  const run = clamp((T - (a + 0.4)) / 2.9);
  const v = run < 1 ? 7 * 60 + 1.3 - (1 - run) * 421.3 : 7 * 60 + 1.3;
  const done = run >= 1;
  const sk = shake(T, a + 3.3, 24, 0.5, 9);
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)` }}>
      <Carbon T={T} glow={done ? 1.5 : 0.8} />
      <SpeedLines T={T} n={30} o={done ? 0.15 : 0.55} speed={4200} />
      <Hud T={T} lap="LAP 2 · LANCE ARNOLD" />
      <Words T={T} at={a + 0.05} text="لنس آرنولد · اولین دور کامل" size={64} y={250} red={[0, 1]} />
      <Track draw={1} dot={outC(run) * 0.999} y={420} w={760} o={0.9} />
      <Timer value={v} y={1030} size={done ? 200 : 170} color={done ? C.red : C.ink} glow={done} />
      <Flash T={T} at={a + 3.3} color="227,23,30" o={0.55} />
    </AbsoluteFill>
  );
};

const Next: React.FC<{ T: number }> = ({ T }) => {
  const a = S.next[0];
  const v = lerp(140, 262, outC(p(T, a + 0.1, 1.8)));
  const sk = shake(T, a, 6 + p(T, a, 2) * 18, 9, 12);
  return (
    <AbsoluteFill style={{ transform: `translate(${sk.x}px,${sk.y}px)` }}>
      <Carbon T={T} glow={1.2} />
      <SpeedLines T={T} n={40} o={0.7} speed={5200} />
      <Words T={T} at={a + 0.02} text="فقط ۱٫۳ ثانیه مونده بود…" size={66} y={250} red={[1]} />
      <Gauge v={v} />
      <div style={{ position: "absolute", top: 920, left: 0, right: 0, textAlign: "center", fontFamily: NUM, fontSize: 150, color: C.ink, fontVariantNumeric: "tabular-nums" }}>{Math.round(v)}</div>
      <Label T={T} at={a} text="KM/H" y={1080} latin size={40} />
      <Words T={T} at={a + 0.6} text="دور بعد…" size={88} y={1240} />
    </AbsoluteFill>
  );
};

const Burst: React.FC<{ T: number }> = ({ T }) => {
  const hit = 50.7;
  const sk = shake(T, hit, 60, 0.9, 13);
  return (
    <AbsoluteFill style={{ background: "#000", transform: `translate(${sk.x}px,${sk.y}px)` }}>
      {T >= hit ? (<>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(227,23,30,${0.55 * (1 - p(T, hit, 1.6))}) 0%, transparent 60%)` }} />
        <Crack T={T} at={hit} cx={540} cy={860} />
        <Hero T={T} at={hit} text="1.3" y={700} size={340} color="rgba(244,242,238,0.9)" />
        <Words T={T} at={hit + 0.05} text="لاستیک ترکید." size={120} y={1180} red={[0]} stagger={0.12} />
        <Label T={T} at={hit + 1.1} text="~260 KM/H" y={1380} latin color={C.sub} size={40} />
        <Flash T={T} at={hit} dur={0.25} o={0.9} />
      </>) : null}
      <Grain T={T} o={0.18} />
    </AbsoluteFill>
  );
};

const After: React.FC<{ T: number }> = ({ T }) => {
  const a = S.after[0];
  return (
    <AbsoluteFill>
      <Photo T={T} src="v03/img/xa-front.jpg" a={a} b={S.after[1]} fx={42} fy={55} z0={1.2} z1={1.12} bright={0.38} sat={0.15} cold />
      <Words T={T} at={a + 0.05} text="ماشین خورد به گاردریل." size={78} y={980} />
      <Words T={T} at={a + 1.3} text="تلاش تموم شد." size={78} y={1100} color={C.sub} />
      {T >= a + 2.5 ? (
        <div style={{ position: "absolute", top: 1250, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: outC(p(T, a + 2.5, 0.3)) }}>
          <div style={{ direction: "rtl", display: "flex", gap: 20, alignItems: "center", padding: "18px 40px", borderRadius: 60, background: "rgba(255,255,255,0.08)", border: `2px solid ${C.line}`,
            fontFamily: FA_BLACK, fontSize: 58, color: C.ink }}>
            <svg width={56} height={56} viewBox="0 0 56 56"><circle cx={28} cy={28} r={26} fill="#1f8f4e" /><path d="M16 29 L25 38 L41 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - outC(p(T, a + 2.6, 0.3)))} /></svg>
            راننده سالم بود
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Legend: React.FC<{ T: number }> = ({ T }) => {
  const b0 = 58.417, b1 = 60.502, b2 = 62.598, b3 = 64.683;
  const second = T >= b2;
  return (
    <AbsoluteFill>
      {!second ? (
        <Photo T={T} src="v03/img/acre-b.jpg" a={b0} b={b2} fx={38} fy={60} z0={1.25} z1={1.4} bright={0.5} whip={-600} />
      ) : (
        <Photo T={T} src="v03/img/acre-a.jpg" a={b2} b={66.77} fx={45} fy={60} z0={1.3} z1={1.15} bright={0.52} whip={600} />
      )}
      <Hud T={T} lap="BEST · 7:01.3" />
      {!second ? (<>
        <Words T={T} at={b0 + 0.05} text="رکورد نشد." size={110} y={1000} out={b1 - 0.1} />
        <Words T={T} at={b1} text="ولی ثابت کرد…" size={96} y={1000} />
      </>) : (<>
        <Words T={T} at={b2} text="بعضی افسانه‌ها رو کارخونه نمی‌سازه…" size={66} y={900} />
        <Words T={T} at={b3} text="عاشق‌هاشون می‌سازن." size={110} y={1170} pill={[0]} />
      </>)}
      <Flash T={T} at={b2} o={0.3} />
      <Flash T={T} at={b3} color="227,23,30" o={0.45} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ T: number }> = ({ T }) => {
  const a = S.cta[0], loop = 70.939;
  const fadeOut = p(T, 72.4, 0.6);
  return (
    <AbsoluteFill style={{ opacity: 1 - fadeOut * 0.7 }}>
      <Carbon T={T} glow={1} />
      <Hud T={T} />
      {T < loop ? (<>
        <Words T={T} at={a + 0.05} text="تو بودی…" size={80} y={560} color={C.sub} />
        <Words T={T} at={a + 0.5} text="برای ماشین مورد علاقه‌ت پول می‌ذاشتی؟" size={78} y={700} red={[2, 3]} />
        {T >= a + 1.6 ? (
          <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${lerp(0.6, 1, outBack(p(T, a + 1.6, 0.35)))})` }}>
            <div style={{ direction: "rtl", padding: "26px 60px", borderRadius: 70, background: C.red, fontFamily: FA_BLACK, fontSize: 64, color: C.ink, boxShadow: `0 0 60px rgba(227,23,30,${0.4 + 0.3 * Math.sin(T * 6)})` }}>
              تو کامنت بگو 👇
            </div>
          </div>
        ) : null}
      </>) : (<>
        <Hero T={T} at={loop} text="1.3" y={640} size={400} glow />
        <Words T={T} at={loop + 0.15} text="ثانیه" size={120} y={1040} />
      </>)}
      <Flash T={T} at={loop} color="227,23,30" o={0.5} />
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const V03Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V03_FPS;
  let scene: React.ReactNode = null;
  if (inWin(T, S.hook)) scene = <Hook T={T} />;
  else if (inWin(T, S.fac)) scene = <Factory T={T} />;
  else if (inWin(T, S.y17)) scene = <Year T={T} />;
  else if (inWin(T, S.no)) scene = <No T={T} />;
  else if (inWin(T, S.fund)) scene = <Fund T={T} />;
  else if (inWin(T, S.ring)) scene = <Ring T={T} />;
  else if (inWin(T, S.goal)) scene = <Goal T={T} />;
  else if (inWin(T, S.spec)) scene = <Spec T={T} />;
  else if (inWin(T, S.try1)) scene = <Try1 T={T} />;
  else if (inWin(T, S.bad)) scene = <Bad T={T} />;
  else if (inWin(T, S.lap)) scene = <Lap T={T} />;
  else if (inWin(T, S.next)) scene = <Next T={T} />;
  else if (inWin(T, S.burst)) scene = <Burst T={T} />;
  else if (inWin(T, S.after)) scene = <After T={T} />;
  else if (inWin(T, S.legend)) scene = <Legend T={T} />;
  else scene = <Cta T={T} />;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {scene}
      <Grain T={T} />
    </AbsoluteFill>
  );
};
export const V03Look: React.FC = () => <V03Video times={V03_LOOK} />;
