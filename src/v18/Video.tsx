// V18 · «افسانه‌ها #۱: BMW M5 E60» — Black Garage. No narration: a 100 BPM hard beat with a built pre-drop (stutter → filtered
// riser → drop at 7.0 s), structure measured from a trending reference (docs/ref-bmw-m5-e60.md), our own content: the numbers.
// Real photos (Wikimedia Commons, nakhon100, CC BY 2.0), cut out onto black (rembg), plates replaced; smoke: Mixkit.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";

export const V18_FPS = 30;
export const V18_DUR = 18.6;
export const V18_FRAMES = Math.round(V18_DUR * V18_FPS);
export const V18_LOOK = [0.05, 1.5, 3.5, 4.4, 5.6, 6.7, 7.05, 7.5, 8.5, 9.0, 9.9, 10.4, 11.0, 11.8, 12.5, 13.1, 13.7, 14.3, 14.9, 15.5, 16.4, 17.5, 18.4];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DROP = 7.0, BEAT = 0.6;
const HW = 1250, HH = (HW * 660) / 1052;
const beatK = (T: number) => (T < DROP ? 0 : 1 - ((T - DROP) % BEAT) / BEAT); // 1 on each beat → 0
const img = (n: string) => staticFile(`v18/img/${n}.png`);
const CAR = { grey: [1052, 660], rear: [1063, 661], engine: [930, 700] } as const;
type CarName = keyof typeof CAR;

const Smoke: React.FC<{ T: number; opacity: number; from?: number; y?: number; scale?: number; flip?: boolean }> = ({ T, opacity, from = 0, y = 0, scale = 1.6, flip }) => {
  const f = useCurrentFrame();
  return (
    <Sequence from={f - Math.round(T * 30)} layout="none">
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity, WebkitMaskImage: "linear-gradient(0deg, black 0%, black 30%, transparent 72%)", transform: `translateY(${y}px) scale(${scale}) ${flip ? "scaleX(-1)" : ""}` }}>
        <OffthreadVideo src={staticFile("v18/footage/s06a.mp4")} muted startFrom={Math.round(from * 30)} style={{ width: 1080, height: 1920, objectFit: "cover", filter: "brightness(1.9) contrast(1.5) saturate(0)" }} />
      </AbsoluteFill>
    </Sequence>
  );
};

// tyre-smoke billows (procedural): big soft blobs that roll out from the rear wheels and grow
const Billows: React.FC<{ T: number }> = ({ T }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 16 }).map((_, j) => {
      const life = ((T * 0.35 + random(`bl${j}`)) % 1);
      const side = j % 2 ? 1 : -1;
      const x = 540 + side * (220 + life * 420 + random(`bx${j}`) * 120);
      const y = 1480 - life * 380 - random(`by${j}`) * 120;
      const r = 140 + life * 340;
      return <div key={j} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, rgba(225,225,230,0.55), rgba(200,200,210,0.18) 45%, transparent 70%)", filter: "blur(18px)", opacity: Math.sin(life * Math.PI) * 0.6 }} />;
    })}
  </AbsoluteFill>
);

// a cut-out car on black: specular light sweep (masked to the car), red rim glow, floor reflection
const Car: React.FC<{ n: CarName; x: number; y: number; w: number; T: number; sweepAt?: number; glow?: number; tone?: string; mirror?: boolean; reflect?: boolean }> = ({ n, x, y, w, T, sweepAt, glow = 0.5, tone = "brightness(0.78) contrast(1.25) saturate(0.7)", mirror, reflect = true }) => {
  const [iw, ih] = CAR[n]; const h = (w * ih) / iw;
  const s = sweepAt !== undefined ? p(T, sweepAt, 1.1) : -1;
  const sx = lerp(-40, 140, s);
  const box: React.CSSProperties = { position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: mirror ? "scaleX(-1)" : undefined };
  return (
    <>
      {reflect ? <Img src={img(`${n}_cut`)} style={{ ...box, top: y + h / 2 - h * 0.06, transform: `${mirror ? "scaleX(-1) " : ""}scaleY(-1)`, opacity: 0.18, filter: `${tone} blur(2px)`, WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), transparent 45%)" }} /> : null}
      <Img src={img(`${n}_cut`)} style={{ ...box, filter: `${tone} drop-shadow(0 0 ${30 + 40 * glow}px rgba(227,38,44,${0.35 * glow + 0.1}))` }} />
      {s > 0 && s < 1 ? <div style={{ ...box, background: `linear-gradient(110deg, transparent ${sx - 18}%, rgba(255,255,255,0.55) ${sx}%, transparent ${sx + 18}%)`, WebkitMaskImage: `url(${img(`${n}_cut`)})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} /> : null}
    </>
  );
};

const Big: React.FC<{ T: number; at: number; text: string; y: number; size: number; color?: string; outline?: boolean; z?: number }> = ({ T, at, text, y, size, color = C.ink, outline }) => {
  if (T < at) return null;
  const k = outQ(p(T, at, 0.14));
  return <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: size, lineHeight: 1, letterSpacing: -4, color: outline ? "transparent" : color,
    WebkitTextStroke: outline ? `4px ${color}` : undefined, transform: `scale(${lerp(1.7, 1, k)})`, opacity: clamp(k * 2), filter: `blur(${(1 - k) * 12}px)`, textShadow: outline ? undefined : "0 20px 60px rgba(0,0,0,0.8)" }}>{text}</div>;
};
const Label: React.FC<{ T: number; at: number; text: string; y: number; size?: number; color?: string }> = ({ T, at, text, y, size = 64, color = C.ink }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: size, color, direction: "rtl", opacity: p(T, at, 0.12), transform: `translateY(${(1 - outQ(p(T, at, 0.25))) * 30}px)`, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>{text}</div>;

// tachometer for «8250»
const Tacho: React.FC<{ T: number }> = ({ T }) => {
  const r = outQ(p(T, 9.45, 0.75));
  const rpm = lerp(1000, 8250, r) + (r >= 1 ? Math.sin(T * 60) * 60 : 0);
  const ang = -225 + (rpm / 9000) * 270;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs><radialGradient id="dial"><stop offset="0.6" stopColor="#141416" /><stop offset="1" stopColor="#050506" /></radialGradient></defs>
      <circle cx={540} cy={960} r={430} fill="url(#dial)" stroke="#2c2c31" strokeWidth={10} />
      {Array.from({ length: 10 }).map((_, j) => { const a = ((-225 + j * 30) * Math.PI) / 180; const red = j >= 8;
        return <g key={j}><line x1={540 + Math.cos(a) * 340} y1={960 + Math.sin(a) * 340} x2={540 + Math.cos(a) * 400} y2={960 + Math.sin(a) * 400} stroke={red ? C.red : C.ink} strokeWidth={10} />
          <text x={540 + Math.cos(a) * 290} y={960 + Math.sin(a) * 290 + 20} textAnchor="middle" fontFamily={LAT} fontSize={56} fill={red ? C.red : C.ink}>{j}</text></g>; })}
      <path d={`M ${540 + Math.cos((-225 + 7.5 * 30) * Math.PI / 180) * 410} ${960 + Math.sin((-225 + 7.5 * 30) * Math.PI / 180) * 410} A 410 410 0 0 1 ${540 + Math.cos(45 * Math.PI / 180) * 410} ${960 + Math.sin(45 * Math.PI / 180) * 410}`} stroke={C.red} strokeWidth={24} fill="none" opacity={0.9} />
      <g transform={`rotate(${ang} 540 960)`}><line x1={540} y1={960} x2={540 + 380} y2={960} stroke={C.red} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${C.red})` }} /></g>
      <circle cx={540} cy={960} r={40} fill="#222" stroke="#444" strokeWidth={6} />
      <text x={540} y={1150} textAnchor="middle" fontFamily={LAT} fontSize={40} fill="#888" letterSpacing={6}>x1000 RPM</text>
    </svg>
  );
};

const Bubble: React.FC<{ T: number }> = ({ T }) => {
  const o = 1 - p(T, 4.2, 0.4);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 260, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: "#fff", borderRadius: 34, padding: "22px 34px 30px", direction: "rtl", textAlign: "center", fontFamily: FA, fontSize: 52, lineHeight: 1.45, color: "#0d0d0d", boxShadow: "0 18px 50px rgba(0,0,0,0.55)" }}>
        سالِ ۲۰۰۵، BMW یه موتورِ <span style={{ fontFamily: LAT }}>V10</span>، مثلِ ماشین‌های فرمول یکِ اون دوران، گذاشت تو یه سدان…
      </div>
    </div>
  );
};

export const V18Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V18_FPS;
  const n = Math.floor(T * 60);
  // camera energy: engine rumble before the drop, beat punches after it
  const bk = beatK(T);
  const rumble = T < 4.2 ? 5 : T < DROP ? 1.5 : 0;
  const hitShake = T >= DROP ? 26 * Math.pow(bk, 3) : 0;
  const sh = rumble + hitShake;
  const jx = (random(`x${n}`) - 0.5) * 2 * sh, jy = (random(`y${n}`) - 0.5) * 2 * sh;
  const punch = T >= DROP ? 1 + 0.07 * Math.pow(bk, 2) : 1;
  const flash = (T >= DROP && T < DROP + 0.16 ? (1 - p(T, DROP, 0.16)) : 0) + (T >= 12.4 && T < 15.6 ? 0.35 * Math.pow(bk, 6) : 0) + (T > 18.35 ? p(T, 18.35, 0.25) * 0.0 : 0);
  const rgb = T >= DROP && T < 15.6 ? Math.pow(bk, 4) * 14 : 0;
  // vertical smear transition 11.5–12.2
  const smear = T >= 11.5 && T < 12.2 ? Math.sin(p(T, 11.5, 0.7) * Math.PI) : 0;

  let scene: React.ReactNode = null;
  if (T < 4.6) {
    const k = p(T, 0, 4.6);
    scene = (
      <AbsoluteFill style={{ opacity: 1 - p(T, 4.2, 0.4) }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 62%, rgba(227,38,44,${0.22 + 0.08 * Math.sin(T * 23)}), #050506 70%)` }} />
        <AbsoluteFill style={{ transform: `scale(${lerp(1.0, 1.1, k)})` }}>
          <Car n="grey" T={T} x={540} y={1150} w={HW} glow={0.6} tone="brightness(0.6) contrast(1.35) saturate(0.55)" />
          {/* headlights burning through the smoke */}
          <div style={{ position: "absolute", left: 540 - HW / 2 + (415 / 1052) * HW - 150, top: 1150 - HH / 2 + (425 / 660) * HH - 100, width: 300, height: 200, background: "radial-gradient(ellipse, rgba(255,235,200,0.95), rgba(255,170,60,0.45) 35%, transparent 70%)", mixBlendMode: "screen", opacity: 0.85 + 0.15 * Math.sin(T * 31) }} />
          <div style={{ position: "absolute", left: 540 - HW / 2 + (35 / 1052) * HW - 100, top: 1150 - HH / 2 + (335 / 660) * HH - 80, width: 200, height: 160, background: "radial-gradient(ellipse, rgba(255,235,200,0.9), rgba(255,170,60,0.4) 35%, transparent 70%)", mixBlendMode: "screen" }} />
        </AbsoluteFill>
        <Billows T={T} />
        <Smoke T={T} opacity={0.6} from={2} y={300} scale={1.7} />
        <Smoke T={T} opacity={0.45} from={6} y={240} scale={1.9} flip />
        <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(227,38,44,0.18), transparent 35%)", mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  } else if (T < DROP) {
    const k = p(T, 4.2, 2.8);
    const tail = 0.4 + 0.6 * p(T, 4.8, 2.0) + 0.15 * Math.sin(T * 18);
    scene = (
      <AbsoluteFill style={{ background: "#020203", opacity: (p(T, 4.2, 0.4)) * (1 - p(T, 6.88, 0.1)) }}>
        <AbsoluteFill style={{ transform: `scale(${lerp(0.86, 1.06, outQ(k) * 0.4 + k * 0.6)})` }}>
          <Car n="rear" T={T} x={540} y={1080} w={960} glow={tail} sweepAt={5.2} tone="brightness(0.62) contrast(1.3) saturate(0.85)" />
          <div style={{ position: "absolute", left: 540 - 480 + (380 / 1063) * 960 - 140, top: 1080 - 298 + (395 / 661) * 597 - 80, width: 280, height: 160, background: "radial-gradient(ellipse, rgba(255,40,40,0.9), transparent 70%)", mixBlendMode: "screen", opacity: tail * 0.8 }} />
        </AbsoluteFill>
        <Label T={T} at={4.8} text="این شاهکار ساخته شد…" y={600} size={58} />
      </AbsoluteFill>
    );
  } else if (T < 8.2) {
    scene = (<AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 55%, #2a0507, #030303 70%)" }}>
      <Big T={T} at={DROP} text="V10" y={380} size={470} color={C.red} />
      <Car n="engine" T={T} x={540} y={1250} w={1080} glow={1} sweepAt={7.4} tone="brightness(0.85) contrast(1.3) saturate(0.8)" />
      <Label T={T} at={7.6} text="۵ لیتر · ۱۰ سیلندر" y={1640} size={60} />
    </AbsoluteFill>);
  } else if (T < 9.4) {
    const hp = Math.round(lerp(0, 507, outQ(p(T, 8.2, 0.55))));
    scene = (<AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 55%, #1c1c20, #030303 70%)" }}>
      <Big T={T} at={8.2} text={String(hp)} y={330} size={420} />
      <Label T={T} at={8.3} text="اسب بخار" y={760} size={76} color={C.red} />
      <Car n="grey" T={T} x={540} y={1300} w={1060} glow={0.7} sweepAt={8.5} mirror />
    </AbsoluteFill>);
  } else if (T < 10.6) {
    scene = (<AbsoluteFill style={{ background: "#040405" }}>
      <Tacho T={T} />
      <Big T={T} at={9.4} text="8250" y={1450} size={230} color={T > 10.15 ? C.red : C.ink} />
      <Label T={T} at={9.6} text="دور در دقیقه" y={1700} size={58} />
    </AbsoluteFill>);
  } else if (T < 12.2) {
    const sec = lerp(0, 4.7, outQ(p(T, 10.6, 0.7)));
    scene = (<AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 55%, #1c1c20, #030303 70%)" }}>
      <Label T={T} at={10.6} text="۰ تا ۱۰۰" y={300} size={84} />
      <Big T={T} at={10.6} text={`${sec.toFixed(1)}s`} y={430} size={330} color={C.red} />
      <Car n="rear" T={T} x={540} y={1300} w={1040} glow={0.9} sweepAt={10.9} />
    </AbsoluteFill>);
  } else if (T < 15.6) {
    // beat montage: a new frame on every beat
    const i = Math.floor((T - 12.4) / BEAT);
    const shots: [CarName, number, number, number, boolean][] = [["grey", 540, 1150, 1500, false], ["engine", 560, 1150, 1500, false], ["rear", 520, 1120, 1450, false], ["grey", 700, 1180, 2000, true], ["rear", 300, 1100, 2100, false], ["grey", 540, 1150, 1180, false]];
    const s = shots[Math.max(0, Math.min(shots.length - 1, i))];
    const strobe = Math.floor((T - 12.4) / (BEAT / 2)) % 2 === 0;
    scene = (<AbsoluteFill style={{ background: strobe ? "#060606" : "#1a0305" }}>
      <Big T={T} at={12.2} text="M5" y={420} size={760} color={C.red} outline />
      <Car n={s[0]} T={T} x={s[1]} y={s[2]} w={s[3]} glow={1} mirror={s[4]} reflect={false} sweepAt={12.4 + Math.max(0, i) * BEAT} />
      <div style={{ position: "absolute", top: 1660, left: 0, width: 4000, whiteSpace: "nowrap", fontFamily: LAT, fontSize: 54, letterSpacing: 6, color: "rgba(244,241,234,0.85)", transform: `translateX(${-((T - 12.2) * 420) % 1400}px)` }}>
        {"V10 · 5.0L · 507 HP · 8250 RPM · 0–100 4.7s · 2005 · ".repeat(5)}
      </div>
    </AbsoluteFill>);
  } else {
    const k = p(T, 15.6, 3);
    scene = (<AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 62%, rgba(227,38,44,0.25), #040405 70%)" }}>
      <AbsoluteFill style={{ transform: `scale(${lerp(1.0, 1.06, k)})` }}><Car n="grey" T={T} x={540} y={1180} w={1060} glow={1} sweepAt={15.9} /></AbsoluteFill>
      <Smoke T={T} opacity={0.5 + 0.4 * p(T, 17.6, 0.9)} from={14} y={300} scale={1.8} />
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", opacity: p(T, 15.7, 0.25), transform: `scale(${outB(p(T, 15.7, 0.35))})` }}>
        <div style={{ fontFamily: LAT, fontSize: 64, letterSpacing: 10, color: "rgba(244,241,234,0.8)" }}>BMW M5 · E60</div>
        <div style={{ fontFamily: FA, fontSize: 100, color: C.ink, direction: "rtl", marginTop: 16, textShadow: "0 10px 40px rgba(0,0,0,0.9)" }}>نمره بده <span style={{ color: C.red }}>۱ تا ۱۰</span> 👇</div>
      </div>
      <div style={{ position: "absolute", top: 1620, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p(T, 16.2, 0.3) }}>
        <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
        <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.ink }}>BLACK GARAGE</div>
      </div>
    </AbsoluteFill>);
  }

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) scale(${punch})`, filter: smear > 0 ? `blur(${smear * 3}px)` : undefined }}>
        <AbsoluteFill style={{ transform: smear > 0 ? `scaleY(${1 + smear * 1.6})` : undefined }}>
          {scene}
          {rgb > 6 ? <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.3, transform: `translateX(${rgb}px)`, filter: "sepia(1) saturate(8) hue-rotate(-50deg)" }}>{scene}</AbsoluteFill> : null}
        </AbsoluteFill>
      </AbsoluteFill>
      <Bubble T={T} />
      {/* series signature */}
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.85 }}>
        <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
        <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>افسانه‌ها #۱</div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 40, bottom: 56, fontFamily: LAT, fontSize: 14, letterSpacing: 2, color: "rgba(244,241,234,0.38)" }}>PHOTOS: NAKHON100 · CC BY 2.0 · SMOKE: MIXKIT</div>
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(1, flash), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V18Look: React.FC = () => <V18Video times={V18_LOOK} />;
