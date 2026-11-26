// تست ۱۰ ثانیه‌ای سبک «خطی طلایی» (ترکیب ensan.besham + هویت دریچه): خط‌های نازک طلایی/سفید روی مشکی،
// «نورِ دریچه» (نقطه‌ی طلایی) شخصیت ثابت، آدمک خطی، مغز خطی با ترک، اسکنر. زیرنویس قفل‌شده (کادر + موج + اکوالایزر).
import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "../v36/Look";
import { WaveCaption } from "./Neuro";
import voJson from "./vo5.json";

type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { words: Word[]; segs: { n: number; start: number; end: number }[] };
const FPS = 30;
export const LINE_FRAMES = Math.round(11.6 * FPS);
const W = 1080, H = 1920, GOLD = "#F5A623", INK = "rgba(255,240,214,0.92)";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.includes(w)) ?? { s: L(line).start }).s;
export const glow = (c = GOLD, r = 8) => `drop-shadow(0 0 ${r}px ${c})`;

/** خطی که خودش را می‌کشد */
export const Draw: React.FC<{ d: string; t: number; a: number; dur?: number; w?: number; c?: string; o?: number; fill?: string }> = ({ d, t, a, dur = 0.9, w = 3, c = INK, o = 1, fill = "none" }) => {
  const k = io(ramp(t, a, a + dur));
  if (k <= 0) return null;
  return <path d={d} pathLength={1} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - k} opacity={o} style={{ filter: glow(c === INK ? "rgba(245,166,35,0.55)" : c, 6) }} />;
};

/** نورِ دریچه: شخصیت ثابت */
export const Light: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const p = 1 + 0.12 * Math.sin(t * 5);
  return (
    <>
      <div style={{ position: "absolute", left: x - 90 * s, top: y - 90 * s, width: 180 * s, height: 180 * s, borderRadius: "50%", background: `radial-gradient(circle, rgba(245,166,35,${0.35 * p}) 0%, rgba(245,166,35,0) 70%)` }} />
      <div style={{ position: "absolute", left: x - 13 * s * p, top: y - 13 * s * p, width: 26 * s * p, height: 26 * s * p, borderRadius: "50%", background: "radial-gradient(circle, #fff 0%, #ffe2a3 45%, #F5A623 100%)", boxShadow: `0 0 24px #F5A623, 0 0 60px rgba(245,166,35,0.6)` }} />
    </>
  );
};

export const Stars: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 40 }, (_, i) => {
      const x = (i * 271) % W, y = (i * 613) % H;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3), height: 2 + (i % 3), borderRadius: 3, background: "#fff", opacity: 0.08 + 0.18 * Math.abs(Math.sin(t * 0.8 + i)) }} />;
    })}
  </>
);

// مغز خطی (نیم‌رخ)
export const BRAIN = "M300,820 C270,720 320,610 420,585 C470,540 560,530 620,560 C700,540 790,580 810,650 C860,690 860,780 800,820 C790,880 720,910 650,890 C610,930 520,935 470,900 C400,920 320,890 300,820 Z";
export const GYRI = ["M370,700 C420,660 470,690 505,650", "M525,615 C565,660 600,640 645,670", "M700,630 C720,690 765,700 790,742", "M350,795 C405,760 450,805 500,772", "M528,760 C570,720 622,762 662,730", "M560,845 C602,812 652,852 702,820", "M650,890 C690,932 760,926 782,880"];
export const CRACK = "M600,545 L585,610 L615,650 L570,705 L605,760 L560,820 L590,880 L575,925";

export const LineFrame: React.FC<{ t: number }> = ({ t }) => {
  const a2 = L(3).start - 0.15, a3 = L(4).start - 0.1;
  const sc = t < a2 ? 0 : t < a3 ? 1 : 2;
  const fadeIn = (a: number) => ease(ramp(t, a, a + 0.35));
  // مسیر نور دریچه
  let lx = 900 - 120 * ease(ramp(t, 0, 2.2)), ly = 420 + 60 * Math.sin(t * 1.3);
  if (sc === 0 && t > L(2).start - 0.2) { const u = io(ramp(t, L(2).start - 0.2, L(2).end)); lx = lx + (520 - lx) * u; ly = ly + (640 - ly) * u; }
  if (sc === 1) { lx = 560; ly = 735; }
  if (sc === 2) { const u = io(ramp(t, a3, a3 + 1.2)); lx = 560 + (540 - 560) * u; ly = 735 + (800 - 735) * u; }
  const crackAt = wd(3, "ترک") - 0.05;
  const flash = t >= crackAt && t < crackAt + 0.5 ? 1 - (t - crackAt) / 0.5 : 0;
  return (
    <AbsoluteFill style={{ background: "#020305" }}>
      <Stars t={t} />
      {/* صحنه‌ی ۱: آدمک خطی با گوشی، چک کردنِ پیج */}
      {sc === 0 && (
        <AbsoluteFill style={{ opacity: 1 - ramp(t, a2 - 0.25, a2) }}>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <Draw d="M520,640 m-58,0 a58,58 0 1,0 116,0 a58,58 0 1,0 -116,0" t={t} a={0.05} />
            <Draw d="M520,700 L520,960 M520,960 L470,1180 M520,960 L570,1180 M520,760 L640,860 L700,830 M520,760 L610,880 L700,850" t={t} a={0.25} />
            {/* گوشی */}
            <Draw d="M690,760 h86 a12,12 0 0 1 12,12 v150 a12,12 0 0 1 -12,12 h-86 a12,12 0 0 1 -12,-12 v-150 a12,12 0 0 1 12,-12 Z" t={t} a={0.5} c={GOLD} w={3} />
            <Draw d="M733,800 m-18,0 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0" t={t} a={0.9} c={GOLD} w={2.5} />
            {/* ضربه‌ی انگشت: موج تکرارشونده (چک کردن پشت سر هم) */}
            {t > 1.0 && [0, 1].map((k) => { const u = ((t - 1.0) * 1.1 + k * 0.5) % 1; return <circle key={k} cx={733} cy={870} r={10 + 40 * u} fill="none" stroke={GOLD} strokeWidth={2} opacity={1 - u} />; })}
            {/* نور گوشی روی صورت */}
            <path d="M690,780 L575,650 L585,700 Z" fill={`rgba(245,166,35,${0.12 + 0.06 * Math.sin(t * 6)})`} />
          </svg>
        </AbsoluteFill>
      )}
      {/* صحنه‌ی ۲: مغز خطی و ترک */}
      {sc === 1 && (
        <AbsoluteFill style={{ opacity: fadeIn(a2) * (1 - ramp(t, a3 - 0.25, a3)), transform: `translate(${flash * 14 * Math.sin(t * 90)}px, 0)` }}>
          <svg width={W} height={H} style={{ position: "absolute", top: 0 }}>
            <Draw d={BRAIN} t={t} a={a2} dur={0.8} w={4} />
            {GYRI.map((g, i) => <Draw key={i} d={g} t={t} a={a2 + 0.25 + i * 0.06} dur={0.6} w={2.5} o={0.8} />)}
            <Draw d={CRACK} t={t} a={crackAt} dur={0.25} w={7} c={GOLD} />
            <Draw d={CRACK} t={t} a={crackAt} dur={0.25} w={2} c="#fff6dc" />
          </svg>
          <div style={{ position: "absolute", top: 1270, width: W, display: "flex", justifyContent: "center", opacity: ramp(t, L(3).start - 0.05, L(3).start + 0.15) }}>
            <div style={{ padding: "14px 40px 20px", borderRadius: 26, background: "rgba(10,14,24,0.9)", border: "2px solid rgba(245,166,35,0.8)", font: `900 98px ${F.black}`, color: "#fff", direction: "rtl", WebkitTextStroke: "2px rgba(0,0,0,0.7)", paintOrder: "stroke fill" }}>مغزت داره <span style={{ color: "#FFB52E" }}>ترک</span> می‌کنه.</div>
          </div>
          {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 39%, rgba(245,166,35,${0.5 * flash}), rgba(0,0,0,0) 45%)` }} />}
        </AbsoluteFill>
      )}
      {/* صحنه‌ی ۳: اسکنر خطی؛ آدمکِ دراز کشیده وارد می‌شود */}
      {sc === 2 && (
        <AbsoluteFill style={{ opacity: fadeIn(a3) }}>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <Draw d="M540,800 m-280,0 a280,280 0 1,0 560,0 a280,280 0 1,0 -560,0" t={t} a={a3} dur={0.8} w={4} />
            <Draw d="M540,800 m-200,0 a200,200 0 1,0 400,0 a200,200 0 1,0 -400,0" t={t} a={a3 + 0.15} dur={0.8} w={2.5} o={0.7} />
            <Draw d="M180,1120 L900,1120" t={t} a={a3 + 0.3} dur={0.6} w={3} />
            {(() => {
              const u = io(ramp(t, a3 + 0.6, a3 + 2.4));
              const x = 980 - 420 * u;
              return (
                <g opacity={ramp(t, a3 + 0.5, a3 + 0.8)} style={{ filter: glow("rgba(245,166,35,0.55)", 6) }}>
                  <circle cx={x} cy={800} r={34} fill="none" stroke={INK} strokeWidth={3} />
                  <path d={`M${x + 34},800 L${x + 230},800 M${x + 230},800 L${x + 330},780 M${x + 230},800 L${x + 330},820 M${x + 90},800 L${x + 150},770`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
                </g>
              );
            })()}
            {/* خط اسکن چرخان */}
            {t > a3 + 1.2 && <line x1={540} y1={800} x2={540 + 280 * Math.cos(t * 3)} y2={800 + 280 * Math.sin(t * 3)} stroke={GOLD} strokeWidth={3} opacity={0.7} style={{ filter: glow(GOLD, 10) }} />}
            {/* نقطه‌های فعال (ولع) */}
            {t > a3 + 2.4 && [0, 1, 2, 3, 4].map((k) => <circle key={k} cx={470 + k * 34} cy={790 + 12 * Math.sin(k * 2)} r={6 + 3 * Math.sin(t * 7 + k)} fill={GOLD} style={{ filter: glow(GOLD, 10) }} />)}
          </svg>
          <div style={{ position: "absolute", top: 1180, width: W, textAlign: "center", font: `500 26px ${F.hud}`, color: C.ice, letterSpacing: 6, opacity: ramp(t, a3 + 1, a3 + 1.4) }}>fMRI · Fisher et al. · 2010</div>
        </AbsoluteFill>
      )}
      <Light x={lx} y={ly} t={t} s={sc === 1 ? 1.3 + flash : 1} />
      {/* لوگو بالا چپ + چیپ */}
      <div style={{ position: "absolute", top: 172, left: 74, display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 6px 8px", borderRadius: 999, background: "rgba(5,7,12,0.75)", border: "1px solid rgba(245,166,35,0.45)" }}>
        <div style={{ width: 38, height: 38, borderRadius: 19, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 7, height: 17, borderRadius: 2, background: GOLD, boxShadow: `0 0 10px ${GOLD}` }} /></div>
        <div style={{ font: `800 25px ${F.black}`, color: "#fff" }}>دریچه</div>
      </div>
      <div style={{ position: "absolute", top: 260, width: W, textAlign: "center", font: `800 30px ${F.black}`, color: C.bone, direction: "rtl" }}><span style={{ color: GOLD }}>●</span> باگ ۰۳ · <span style={{ color: GOLD }}>مغزِ عاشق</span></div>
      <WaveCaption t={t} />
    </AbsoluteFill>
  );
};
export const LineTest: React.FC = () => (
  <>
    <LineFrame t={useCurrentFrame() / FPS} />
    <Html5Audio src={staticFile("v39/test10.wav")} />
  </>
);
