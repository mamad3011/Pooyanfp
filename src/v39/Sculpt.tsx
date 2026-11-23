// V39 · نسخه‌ی «مجسمه‌ای» (فرمت درخواستی صاحب پیج، شبیه shekarchi): مجسمه‌ی برنزی واقعی رودن (CC0، موزه‌ی کلیولند)
// روی پس‌زمینه‌ی سرمه‌ای‌ـمشکی، المان طلایی (ترک ← کینتسوگی)، ذرات طلایی، زیرنویس بالا با موج صدا، لوگو پایین.
import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../v36/Look";
import { Big, Hi, Tag, TopCaption } from "./Edit";
import voJson from "./vo.json";

type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const V39S_FRAMES = Math.ceil((vo.total + 0.3) * 30);
const W = 1080, H = 1920, GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// مجسمه‌ها (ابعاد تصویر بندانگشتی ۶۴۰ ارتفاع برای مختصات)
const HEAD = { src: "v39/footage/sc1.jpg", tw: 485, th: 640 };
const THINK = { src: "v39/footage/sc2.jpg", tw: 540, th: 640 };
const SC = 2.25, TOP = 330;
const place = (img: { tw: number }) => ({ left: (W - img.tw * SC) / 2, top: TOP, width: img.tw * SC, height: 640 * SC });
const P = (img: { tw: number }, x: number, y: number) => `${place(img).left + x * SC},${TOP + y * SC}`;

const Sculpture: React.FC<{ img: typeof HEAD; t: number; t0: number; warm?: number }> = ({ img, t, t0, warm = 0 }) => {
  const p = place(img);
  const z = 1 + 0.05 * ease(ramp(t, t0, t0 + 8));
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 55%" }}>
      <Img src={staticFile(img.src)} style={{ position: "absolute", ...p, maxWidth: "none", filter: "contrast(1.15) brightness(1.55)", WebkitMaskImage: "radial-gradient(ellipse 52% 50% at 50% 48%, #000 45%, transparent 100%)" }} />
      {/* پس‌زمینه‌ی خاکستری عکس ← سرمه‌ای (multiply) */}
      <div style={{ position: "absolute", ...p, background: "linear-gradient(180deg,#3a5a8c,#1c2c4a)", mixBlendMode: "multiply", opacity: 0.85, WebkitMaskImage: "radial-gradient(ellipse 52% 50% at 50% 48%, #000 45%, transparent 100%)" }} />
      <div style={{ position: "absolute", ...p, background: "linear-gradient(125deg, rgba(170,200,255,0.28), rgba(0,0,0,0) 45%)", mixBlendMode: "screen", WebkitMaskImage: "radial-gradient(ellipse 52% 50% at 50% 48%, #000 45%, transparent 100%)" }} />
      {/* نور طلایی گرم از پایین (امید) */}
      <div style={{ position: "absolute", ...p, background: `radial-gradient(ellipse at 50% 90%, rgba(245,166,35,${0.45 * warm}), rgba(0,0,0,0) 60%)`, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/** ترکِ طلایی روی صورت؛ heal=1 یعنی کینتسوگی (ترک پرشده و آرام) */
const CRACK: [number, number][] = [[252, 118], [242, 160], [262, 200], [248, 245], [276, 290], [266, 340], [282, 392]];
const Crack: React.FC<{ t: number; at: number; heal: number }> = ({ t, at, heal }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.6));
  const pts = CRACK.map(([x, y]) => P(HEAD, x, y)).join(" ");
  const flick = heal > 0.5 ? 1 : 0.75 + 0.25 * Math.sin(t * 14);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs><filter id="cg"><feGaussianBlur stdDeviation={heal > 0.5 ? 7 : 12} /></filter></defs>
      <polyline points={pts} fill="none" stroke={GOLD} strokeWidth={heal > 0.5 ? 16 : 20} opacity={0.7 * flick} filter="url(#cg)" strokeDasharray="2000" strokeDashoffset={2000 * (1 - k)} />
      <polyline points={pts} fill="none" stroke={heal > 0.5 ? "#ffd27a" : "#fff3d6"} strokeWidth={heal > 0.5 ? 7 : 4} strokeLinejoin="round" strokeDasharray="2000" strokeDashoffset={2000 * (1 - k)} />
    </svg>
  );
};

const Dust: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 26 }, (_, i) => {
      const x = (i * 397) % W, sp = 18 + (i % 5) * 7;
      const y = H - ((t * sp + i * 173) % (H + 200));
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, borderRadius: 6, background: GOLD, opacity: 0.25 + 0.35 * Math.abs(Math.sin(t + i)), boxShadow: `0 0 10px ${GOLD}` }} />;
    })}
  </>
);

export const V39SFrame: React.FC<{ t: number }> = ({ t }) => {
  const act = t < L(3).start - 0.1 ? 0 : t < L(6).start - 0.1 ? 1 : t < L(9).start - 0.1 ? 2 : 3;
  const actStart = [0, L(3).start - 0.1, L(6).start - 0.1, L(9).start - 0.1][act];
  const fadeIn = ease(ramp(t, actStart, actStart + 0.5));
  const img = act === 1 || act === 3 ? THINK : HEAD;
  const warm = act === 2 ? ease(ramp(t, L(7).start, L(8).end)) : act === 3 ? 0.6 : 0;
  const heal = act >= 2 ? ease(ramp(t, L(7).start, L(8).start)) : 0;
  const over: React.ReactNode[] = [];
  if (act === 0 || act === 2) over.push(<Crack key="c" t={t} at={act === 0 ? wd(2, "ترک") - 0.1 : actStart} heal={heal} />);
  if (act === 1) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 6);
    const k = ease(ramp(t, L(4).start, L(4).start + 0.8));
    over.push(<div key="g" style={{ position: "absolute", left: place(THINK).left + 370 * SC - 120, top: TOP + 150 * SC - 120, width: 240, height: 240, borderRadius: 120, background: `radial-gradient(circle, rgba(245,166,35,${0.6 * pulse * k}) 0%, rgba(245,166,35,0.25) 40%, rgba(245,166,35,0) 70%)`, mixBlendMode: "screen" }} />);
    over.push(<Tag key="t" y={1520} text="fMRI · Fisher et al. · 2010" t={t} at={L(3).start + 0.3} />);
  }
  if (act === 2) {
    if (t < L(7).start) over.push(<Big key="g" t={t} at={L(6).start} y={360} size={96}><Hi>۲</Hi> تا خبرِ خوب</Big>);
    if (t >= L(7).start && t < L(8).start) {
      const d = Math.round(1 + 89 * ease(ramp(t, L(7).start + 0.2, L(8).start - 0.3)));
      over.push(<div key="d" style={{ position: "absolute", top: 1440, width: W, textAlign: "center", direction: "rtl", font: `700 40px ${F.text}`, color: C.bone }}>روزِ <span style={{ font: `64px ${F.num}`, color: GOLD }}>{fa(d)}</span> بعد از جدایی · وابستگی ↓</div>);
    }
    if (t >= L(8).start) over.push(<Tag key="t" y={1520} text="Langeslag & Sanchez · 2018" t={t} at={L(8).start + 0.3} />);
  }
  if (act === 3) {
    const show = ease(ramp(t, L(9).start + 0.2, L(9).start + 0.7));
    over.push(
      <div key="card" style={{ position: "absolute", top: 360, left: 190, width: W - 380, padding: "24px 30px", borderRadius: 16, background: "rgba(8,10,18,0.82)", border: `1.5px solid ${GOLD}`, direction: "rtl", opacity: show, boxShadow: "0 16px 40px rgba(0,0,0,0.6)" }}>
        <div style={{ font: `900 44px ${F.black}`, color: GOLD }}>«چی اذیتم می‌کرد؟»</div>
        <div style={{ marginTop: 10, font: `700 34px ${F.text}`, color: C.bone, opacity: t > L(9).start + 1.4 ? 1 : 0 }}>۱. …</div>
      </div>,
    );
    if (t >= L(10).start) over.push(<Big key="s" t={t} at={L(10).start + 0.3} y={1440} size={52} color={GOLD}>بفرستش 📤</Big>);
  }
  const endAt = vo.total - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, #1d2d4a 0%, #121d31 45%, #090f1a 100%)" }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Sculpture img={img} t={t} t0={actStart} warm={warm} />
        {over}
      </AbsoluteFill>
      <Dust t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <TopCaption t={t} />
      {/* لوگوی دریچه */}
      <div style={{ position: "absolute", top: 1620, left: W / 2 - 46, width: 92, height: 92, borderRadius: 46, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(8,10,18,0.7)" }}>
        <div style={{ width: 16, height: 40, borderRadius: 3, background: GOLD, boxShadow: `0 0 18px ${GOLD}` }} />
      </div>
      <div style={{ position: "absolute", top: 1722, width: W, textAlign: "center", font: `700 30px ${F.text}`, color: "rgba(242,239,232,0.7)" }}>دریچه</div>
      {t >= endAt && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#080808" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#080808" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
export const V39SSilent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <V39SFrame t={f / fps} />;
};
export const V39SFull: React.FC = () => (
  <>
    <V39SSilent />
    <Html5Audio src={staticFile("v39/mix.wav")} />
  </>
);
export const V39S_LOOK = [0.3, L(2).start + 0.8, L(4).start + 1.0, L(6).start + 0.6, L(7).start + 1.2, L(9).start + 1.6, L(10).start + 0.8];
export const V39SLook: React.FC = () => {
  const f = useCurrentFrame();
  return <V39SFrame t={V39S_LOOK[Math.min(f, V39S_LOOK.length - 1)]} />;
};
