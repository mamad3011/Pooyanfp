// باگ ۰۳ کامل در سبک «خطی طلایی + نور دریچه» (صاحب پیج: «کل ویدیو رو با همین سبک بساز»). صدای گوگل (vo5).
import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "../v36/Look";
import { WaveCaption } from "./Neuro";
import { BRAIN, CRACK, Draw, GYRI, Light, Stars, glow } from "./Line";
import voJson from "./vo5.json";

type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
const FPS = 30;
export const LF_FRAMES = Math.ceil((vo.total + 0.1) * FPS);
const END = LF_FRAMES / FPS;
const W = 1080, H = 1920, GOLD = "#F5A623", INK = "rgba(255,240,214,0.92)";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const S0 = (n: number) => L(n).start - 0.15;

/** صحنه‌ها: [شروع، پایان] بر اساس خط‌ها */
const SC: [string, number][] = [["phone", 0], ["crack", S0(3)], ["scan", S0(4)], ["crave", S0(5)], ["pull", S0(6)], ["cues", S0(7)], ["when", S0(8)], ["days", S0(9)], ["write", S0(10)], ["list", S0(11)], ["calm", S0(12)], ["send", S0(13)], ["next", S0(14)]];
const scAt = (t: number) => SC.reduce((k, s, i) => (t >= s[1] ? i : k), 0);
const span = (i: number): [number, number] => [SC[i][1], i + 1 < SC.length ? SC[i + 1][1] : END];

/** مسیر نور دریچه (لنگرها: زمان، x، y) */
const ANCH: [number, number, number][] = [
  [0, 880, 420], [2.4, 790, 470], [L(2).end, 520, 640], [S0(3) + 0.3, 560, 735], [S0(4) + 0.6, 540, 800], [S0(5) + 0.4, 540, 760],
  [S0(6) + 0.3, 330, 900], [L(6).end, 760, 900], [S0(7) + 0.3, 540, 650], [S0(8) + 0.3, 540, 560], [S0(9) + 0.3, 560, 735], [S0(10) + 0.3, 700, 760],
  [S0(11) + 0.3, 760, 700], [S0(12) + 0.3, 560, 735], [S0(13) + 0.3, 330, 900], [L(13).end, 880, 520], [S0(14) + 0.4, 760, 520], [END, 760, 520],
];
const lightPos = (t: number) => {
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [a, x0, y0] = ANCH[i], [b, x1, y1] = ANCH[i + 1];
    if (t >= a && t <= b) { const u = io(ramp(t, a, a + Math.min(1.2, b - a))); return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]; }
  }
  return [ANCH[ANCH.length - 1][1], ANCH[ANCH.length - 1][2]];
};

const Fig: React.FC<{ x: number; y: number; t: number; a: number; c?: string }> = ({ x, y, t, a, c = INK }) => (
  <>
    <Draw d={`M${x},${y} m-46,0 a46,46 0 1,0 92,0 a46,46 0 1,0 -92,0`} t={t} a={a} c={c} />
    <Draw d={`M${x},${y + 46} L${x},${y + 250} M${x},${y + 250} L${x - 40},${y + 420} M${x},${y + 250} L${x + 40},${y + 420} M${x},${y + 110} L${x - 70},${y + 220} M${x},${y + 110} L${x + 70},${y + 220}`} t={t} a={a + 0.2} c={c} />
  </>
);
const Big: React.FC<{ t: number; at: number; children: React.ReactNode; y?: number }> = ({ t, at, children, y = 1270 }) =>
  t < at ? null : (
    <div style={{ position: "absolute", top: y, width: W, display: "flex", justifyContent: "center", opacity: ramp(t, at, at + 0.2), transform: `scale(${1.15 - 0.15 * ease(ramp(t, at, at + 0.3))})` }}>
      <div style={{ padding: "14px 40px 20px", borderRadius: 26, background: "rgba(10,14,24,0.9)", border: "2px solid rgba(245,166,35,0.8)", font: `900 94px ${F.black}`, color: "#fff", direction: "rtl", WebkitTextStroke: "2px rgba(0,0,0,0.7)", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FFB52E" }}>{children}</span>;
const Tag: React.FC<{ t: number; at: number; text: string; y?: number }> = ({ t, at, text, y = 1180 }) => (
  <div style={{ position: "absolute", top: y, width: W, textAlign: "center", font: `500 26px ${F.hud}`, color: C.ice, letterSpacing: 5, opacity: ramp(t, at, at + 0.4) }}>{text}</div>
);
const BrainLines: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <>
    <Draw d={BRAIN} t={t} a={a} dur={0.8} w={4} />
    {GYRI.map((g, i) => <Draw key={i} d={g} t={t} a={a + 0.25 + i * 0.06} dur={0.6} w={2.5} o={0.8} />)}
  </>
);

const Scene: React.FC<{ id: string; t: number; a: number; b: number }> = ({ id, t, a, b }) => {
  const svg = (ch: React.ReactNode) => <svg width={W} height={H} style={{ position: "absolute" }}>{ch}</svg>;
  switch (id) {
    case "phone":
      return svg(<>
        <Fig x={520} y={640} t={t} a={-1} />
        <Draw d="M690,760 h86 a12,12 0 0 1 12,12 v150 a12,12 0 0 1 -12,12 h-86 a12,12 0 0 1 -12,-12 v-150 a12,12 0 0 1 12,-12 Z" t={t} a={-1} c={GOLD} />
        <Draw d="M733,800 m-18,0 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0" t={t} a={-1} c={GOLD} w={2.5} />
        {t > 0.3 && [0, 1].map((k) => { const u = ((t - 0.3) * 1.1 + k * 0.5) % 1; return <circle key={k} cx={733} cy={870} r={10 + 40 * u} fill="none" stroke={GOLD} strokeWidth={2} opacity={1 - u} />; })}
        <path d="M690,780 L560,650 L570,700 Z" fill={`rgba(245,166,35,${0.12 + 0.06 * Math.sin(t * 6)})`} />
      </>);
    case "crack": {
      const at = wd(3, "ترک") - 0.05;
      return <>{svg(<><BrainLines t={t} a={a} /><Draw d={CRACK} t={t} a={at} dur={0.25} w={7} c={GOLD} /><Draw d={CRACK} t={t} a={at} dur={0.25} w={2} c="#fff6dc" /></>)}
        <Big t={t} at={L(3).start}>مغزت داره <Hi>ترک</Hi> می‌کنه.</Big></>;
    }
    case "scan": {
      const u = io(ramp(t, a + 0.6, a + 2.4)), x = 980 - 420 * u;
      return <>{svg(<>
        <Draw d="M540,800 m-280,0 a280,280 0 1,0 560,0 a280,280 0 1,0 -560,0" t={t} a={a} w={4} />
        <Draw d="M540,800 m-200,0 a200,200 0 1,0 400,0 a200,200 0 1,0 -400,0" t={t} a={a + 0.15} w={2.5} o={0.7} />
        <Draw d="M180,1120 L900,1120" t={t} a={a + 0.3} />
        <g opacity={ramp(t, a + 0.5, a + 0.8)} style={{ filter: glow("rgba(245,166,35,0.55)", 6) }}>
          <circle cx={x} cy={800} r={34} fill="none" stroke={INK} strokeWidth={3} />
          <path d={`M${x + 34},800 L${x + 230},800 M${x + 230},800 L${x + 330},780 M${x + 230},800 L${x + 330},820 M${x + 90},800 L${x + 150},770`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
        {t > a + 1.2 && <line x1={540} y1={800} x2={540 + 280 * Math.cos(t * 3)} y2={800 + 280 * Math.sin(t * 3)} stroke={GOLD} strokeWidth={3} opacity={0.7} style={{ filter: glow(GOLD, 10) }} />}
      </>)}<Tag t={t} at={a + 1} text="fMRI · Fisher et al. · 2010" /></>;
    }
    case "crave": {
      const lit = ease(ramp(t, wd(5, "روشن") - 0.1, wd(5, "روشن") + 0.4));
      return <>{svg(<>
        {/* قاب عکس بالا: «عکسِ اون آدم» */}
        <Draw d="M440,330 h200 v150 h-200 Z" t={t} a={a} c={GOLD} />
        <Draw d="M540,385 m-22,0 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0 M500,470 C510,430 570,430 580,470" t={t} a={a + 0.3} c={GOLD} w={2.5} />
        <BrainLines t={t} a={a + 0.2} />
        <circle cx={560} cy={760} r={40 + 70 * lit + 8 * Math.sin(t * 8)} fill={`rgba(245,166,35,${0.5 * lit})`} style={{ filter: "blur(18px)" }} />
        {lit > 0 && Array.from({ length: 10 }, (_, k) => { const ang = k * 0.63 + t; return <line key={k} x1={560} y1={760} x2={560 + Math.cos(ang) * 150 * lit} y2={760 + Math.sin(ang) * 110 * lit} stroke={GOLD} strokeWidth={2} opacity={0.6 * lit} />; })}
      </>)}<Tag t={t} at={wd(5, "ولع")} text="REWARD · CRAVING" /></>;
    }
    case "pull": {
      const g = 160 + 300 * ease(ramp(t, a, b));
      const x2 = 540 + g / 2;
      return <>{svg(<>
        <Fig x={540 - g / 2 - 40} y={760} t={t} a={a} />
        <Fig x={x2} y={760} t={t} a={a + 0.2} c="rgba(255,200,170,0.85)" />
        <path d={`M${540 - g / 2 + 10},${880} C${540},${840 + 30 * Math.sin(t * 6)} ${540},${920} ${x2 - 50},${880}`} stroke={GOLD} strokeWidth={3 + 3 * ease(ramp(t, a, b))} fill="none" opacity={ramp(t, a + 0.4, a + 0.8)} style={{ filter: glow(GOLD, 6 + 14 * ease(ramp(t, a, b))) }} />
      </>)}<Big t={t} at={wd(6, "جاذبه") - 0.05} y={430}><Hi>جاذبه‌ی ناکامی</Hi></Big><Tag t={t} at={wd(6, "جاذبه")} y={600} text="frustration attraction · Helen Fisher" /></>;
    }
    case "cues": {
      const ic = [wd(7, "عکس"), wd(7, "آهنگ"), wd(7, "پیام")];
      const pulse = (k: number, x: number, y: number) => { const u = (t - ic[k]) / 0.8; return u > 0 && u < 1 ? <circle cx={x + (540 - x) * u} cy={y + (640 - y) * u} r={9} fill="#fff1c9" style={{ filter: glow(GOLD, 12) }} /> : null; };
      return svg(<>
        <Draw d="M540,640 m-110,0 a110,110 0 1,0 220,0 a110,110 0 1,0 -220,0" t={t} a={a} w={3} />
        <Draw d="M180,980 h150 v115 h-150 Z M215,1060 L250,1020 L280,1050 L300,1035 L330,1060" t={t} a={ic[0] - 0.1} c={GOLD} />
        <Draw d="M530,1100 m-30,0 a30,22 0 1,0 60,0 a30,22 0 1,0 -60,0 M560,1100 L560,960 L620,975 L620,1000 L560,985" t={t} a={ic[1] - 0.1} c={GOLD} />
        <Draw d="M760,980 h150 a20,20 0 0 1 20,20 v60 a20,20 0 0 1 -20,20 h-100 l-30,30 v-30 h-20 a20,20 0 0 1 -20,-20 v-60 a20,20 0 0 1 20,-20 Z" t={t} a={ic[2] - 0.1} c={GOLD} />
        {pulse(0, 255, 980)}{pulse(1, 590, 960)}{pulse(2, 845, 980)}
      </>);
    }
    case "when": {
      const two = wd(8, "دو") - 0.05;
      return <>{svg(<>
        {t < two && <Draw d="M470,560 C470,470 610,460 615,555 C620,630 540,640 540,720 M540,800 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0" t={t} a={a} w={8} c={INK} />}
      </>)}
        {t >= two && <div style={{ position: "absolute", top: 430, width: W, textAlign: "center", font: `360px ${F.num}`, color: GOLD, textShadow: `0 0 60px ${GOLD}`, opacity: ramp(t, two, two + 0.2), transform: `scale(${1.3 - 0.3 * ease(ramp(t, two, two + 0.4))})` }}>۲</div>}
        <Big t={t} at={L(8).start} y={1270}>{t < two ? <>پس کِی <Hi>تموم</Hi> می‌شه؟</> : <><Hi>۲</Hi> تا خبرِ خوب</>}</Big></>;
    }
    case "days": {
      const u = ease(ramp(t, a + 0.3, b - 0.2)), d = Math.round(1 + 89 * u);
      return <>{svg(<>
        <BrainLines t={t} a={a} />
        <circle cx={560} cy={760} r={110 - 80 * u} fill={`rgba(245,166,35,${0.55 * (1 - u)})`} style={{ filter: "blur(18px)" }} />
        <Draw d="M300,1060 L780,1060" t={t} a={a + 0.3} c="rgba(127,211,255,0.6)" />
        <circle cx={300 + 480 * u} cy={1060} r={10} fill={GOLD} style={{ filter: glow(GOLD, 10) }} />
      </>)}
        <div style={{ position: "absolute", top: 1090, width: W, textAlign: "center", direction: "rtl", font: `800 44px ${F.black}`, color: C.bone }}>روزِ <span style={{ font: `72px ${F.num}`, color: GOLD }}>{fa(d)}</span> · وابستگی ↓</div>
        <Tag t={t} at={a + 0.4} y={1200} text="Fisher et al. · 2010" /></>;
    }
    case "write": {
      const hs = 1 - 0.5 * ease(ramp(t, wd(10, "کمتر") - 0.2, wd(10, "کمتر") + 0.4));
      return <>{svg(<>
        <Fig x={380} y={700} t={t} a={a} />
        <Draw d="M300,1000 L860,1000" t={t} a={a + 0.2} />
        <Draw d="M560,860 h220 v130 h-220 Z" t={t} a={a + 0.4} c={GOLD} />
        {[0, 1, 2].map((k) => <Draw key={k} d={`M585,${890 + k * 30} h${140 - k * 30}`} t={t} a={wd(10, "نوشتن") + k * 0.4} c={GOLD} w={2} />)}
        <path d={`M760,${640} c-30,-40 -90,-10 -60,40 l60,55 l60,-55 c30,-50 -30,-80 -60,-40 Z`} transform={`translate(${760 * (1 - hs)},${650 * (1 - hs)}) scale(${hs})`} fill="none" stroke="#ff8a6a" strokeWidth={4} style={{ filter: glow("#ff8a6a", 8) }} />
      </>)}<Tag t={t} at={a + 0.4} y={1180} text="Langeslag & Sanchez · 2018" /></>;
    }
    case "list":
      return <div style={{ position: "absolute", top: 560, left: 190, width: W - 380, padding: "30px 40px", borderRadius: 16, border: `3px solid ${GOLD}`, background: "rgba(5,7,12,0.6)", direction: "rtl", opacity: ramp(t, wd(11, "لیست") - 0.1, wd(11, "لیست") + 0.3), boxShadow: `0 0 30px rgba(245,166,35,0.3)` }}>
        <div style={{ font: `900 52px ${F.black}`, color: GOLD }}>«چی اذیتم می‌کرد؟»</div>
        {["همیشه دیر جواب می‌داد", "حرفامو نمی‌شنید", "…"].map((x, k) => <div key={k} style={{ marginTop: 16, font: `700 40px ${F.text}`, color: C.bone, borderBottom: "1px solid rgba(245,166,35,0.3)", paddingBottom: 6, opacity: t > wd(11, "اذیتم") + 0.3 + k * 0.5 ? 1 : 0 }}>{fa(k + 1)}. {x}</div>)}
      </div>;
    case "calm":
      return svg(<><BrainLines t={t} a={a} /><path d={CRACK} fill="none" stroke={GOLD} strokeWidth={6} opacity={ramp(t, a + 0.5, a + 1.2)} style={{ filter: glow(GOLD, 10) }} /></>);
    case "send": {
      const u = ease(ramp(t, wd(13, "بفرست") - 0.1, wd(13, "بفرست") + 1.4));
      return svg(<>
        <Fig x={330} y={760} t={t} a={a} />
        <g transform={`translate(${380 + 500 * u},${880 - 360 * u}) rotate(${-20 + 10 * u})`} opacity={1 - ramp(t, wd(13, "بفرست") + 1.2, wd(13, "بفرست") + 1.6)}>
          <path d="M0,0 L120,-50 L60,40 L45,10 Z M45,10 L120,-50" fill="none" stroke={GOLD} strokeWidth={4} strokeLinejoin="round" style={{ filter: glow(GOLD, 10) }} />
        </g>
      </>);
    }
    case "next":
      return <>{svg(<>
        <Draw d="M820,380 a80,80 0 1,0 60,140 a100,100 0 0 1 -60,-140 Z" t={t} a={a} c={GOLD} />
        <Draw d="M220,1010 L860,1010 M220,1010 L220,930 M860,1010 L860,960" t={t} a={a + 0.2} />
        <Draw d="M330,960 m-40,0 a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0 M370,970 L800,970" t={t} a={a + 0.4} />
        {[0, 1, 2].map((k) => <path key={k} d={`M${300 + k * 40},${880 - k * 30} c20,-30 50,10 30,-30 c-20,-30 40,-30 20,-60`} fill="none" stroke={INK} strokeWidth={2.5} opacity={ramp(t, a + 0.8 + k * 0.3, a + 1.1 + k * 0.3)} />)}
      </>)}
        <div style={{ position: "absolute", top: 560, width: W, display: "flex", justifyContent: "center", opacity: ramp(t, a + 0.3, a + 0.6) }}><div style={{ padding: "8px 28px", borderRadius: 999, background: GOLD, font: `800 38px ${F.black}`, color: "#000" }}>باگ بعدی · ۰۴</div></div></>;
  }
  return null;
};

export const LineFullFrame: React.FC<{ t: number }> = ({ t }) => {
  const i = scAt(t);
  const [a, b] = span(i);
  const [lx, ly] = lightPos(t);
  const crackAt = wd(3, "ترک") - 0.05;
  const flash = t >= crackAt && t < crackAt + 0.5 ? 1 - (t - crackAt) / 0.5 : 0;
  const endAt = END - 0.7, dk = ease(ramp(t, endAt, endAt + 0.6)), half = (W / 2) * (1 - dk);
  return (
    <AbsoluteFill style={{ background: "#020305" }}>
      <Stars t={t} />
      <AbsoluteFill style={{ opacity: (i === 0 ? 1 : ease(ramp(t, a, a + 0.3))) * (1 - ramp(t, b - 0.2, b)), transform: `translate(${flash * 14 * Math.sin(t * 90)}px,0)` }}>
        <Scene id={SC[i][0]} t={t} a={a} b={b} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at 52% 39%, rgba(245,166,35,${0.45 * flash}), rgba(0,0,0,0) 45%)` }} />}
      <Light x={lx} y={ly} t={t} s={1 + flash} />
      <div style={{ position: "absolute", top: 172, left: 74, display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 6px 8px", borderRadius: 999, background: "rgba(5,7,12,0.75)", border: "1px solid rgba(245,166,35,0.45)" }}>
        <div style={{ width: 38, height: 38, borderRadius: 19, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 7, height: 17, borderRadius: 2, background: GOLD, boxShadow: `0 0 10px ${GOLD}` }} /></div>
        <div style={{ font: `800 25px ${F.black}`, color: "#fff" }}>دریچه</div>
      </div>
      <div style={{ position: "absolute", top: 260, width: W, textAlign: "center", font: `800 30px ${F.black}`, color: C.bone, direction: "rtl" }}><span style={{ color: GOLD }}>●</span> باگ ۰۳ · <span style={{ color: GOLD }}>مغزِ عاشق</span></div>
      <WaveCaption t={t} />
      {t >= endAt && <AbsoluteFill><div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#020305" }} /><div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#020305" }} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
export const LineFull: React.FC = () => (
  <>
    <LineFullFrame t={useCurrentFrame() / FPS} />
    <Html5Audio src={staticFile("v39/mix5-norm.wav")} />
  </>
);
