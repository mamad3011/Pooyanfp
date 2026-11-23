// نمونه‌ی سبک «نقشه‌ی مغز» دریچه: MRI واقعی با رنگ‌دهی سینمایی + زاویه‌ی کج + ناحیه‌ی نورانی + برچسب قرصی + تیتر درشت.
import React from "react";
import { AbsoluteFill, Composition, Img, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "../v36/Look";

const W = 1080, H = 1920;
const GOLD = "#F5A623";
const S = 1.3, OX = 20, OY = 500; // تبدیل مختصات تصویر ۸۰۰تایی به قاب
const pt = (x: number, y: number) => `${OX + x * S},${OY + y * S}`;

type Region = { pts: [number, number][]; color: string; label: string; lx: number; ly: number; tag?: string };
const FRONTAL: Region = { color: GOLD, label: "لوب پیشانی", lx: 160, ly: 250, pts: [[300, 118], [232, 142], [178, 188], [152, 248], [150, 318], [166, 372], [214, 400], [318, 408], [330, 300], [322, 200], [330, 122]] };
const CEREB: Region = { color: "#ff5a4a", label: "مخچه", lx: 560, ly: 500, pts: [[440, 442], [500, 426], [600, 430], [680, 452], [712, 500], [692, 560], [620, 586], [530, 580], [470, 542], [440, 492]] };

const Pill: React.FC<{ x: number; y: number; text: string; color: string }> = ({ x, y, text, color }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", padding: "10px 24px", borderRadius: 999, background: color, color: "#111", font: `900 40px ${F.black}`, direction: "rtl", boxShadow: "0 6px 20px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>{text}</div>
);
const Title: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const stroke = "0 0 2px #000, 3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 10px 30px rgba(0,0,0,0.9)";
  return (
    <div style={{ position: "absolute", top: 210, width: W, textAlign: "center", direction: "rtl", font: `150px/1.15 ${F.num}`, textShadow: stroke }}>
      <div style={{ color: "#fff" }}>{a}</div>
      <div style={{ color: GOLD }}>{b}</div>
    </div>
  );
};

const MapFrame: React.FC<{ r: Region; a: string; b: string; pills: [string, string, number, number][] }> = ({ r, a, b, pills }) => {
  const f = useCurrentFrame();
  const glow = 0.75 + 0.25 * Math.sin(f / 6);
  const poly = r.pts.map(([x, y]) => pt(x, y)).join(" ");
  return (
    <AbsoluteFill style={{ background: "#05080c" }}>
      {/* نقشه با زاویه‌ی کج (لبه‌ها محو) */}
      <AbsoluteFill style={{ perspective: 1800 }}>
        <AbsoluteFill style={{ transform: "rotateX(12deg) scale(1.1)", transformOrigin: "50% 70%", WebkitMaskImage: "linear-gradient(180deg, transparent 20%, #000 30%, #000 68%, transparent 82%)" }}>
          <Img src={staticFile("v38/footage/mri1.jpg")} style={{ position: "absolute", left: OX, top: OY, width: 800 * S, height: 800 * S, maxWidth: "none", filter: "contrast(1.25) brightness(1.35)" }} />
          <div style={{ position: "absolute", left: OX, top: OY, width: 800 * S, height: 800 * S, background: "linear-gradient(170deg,#2f8fbf,#173a5c 55%,#3a2410)", mixBlendMode: "color", opacity: 0.85 }} />
          <div style={{ position: "absolute", left: OX, top: OY, width: 800 * S, height: 800 * S, background: "radial-gradient(ellipse at 50% 45%, rgba(255,190,120,0.25), rgba(0,0,0,0) 65%)", mixBlendMode: "screen" }} />
          <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
            <defs>
              <filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
            </defs>
            <polygon points={poly} fill={r.color} opacity={0.3} />
            <polygon points={poly} fill="none" stroke={r.color} strokeWidth={16} opacity={0.7 * glow} filter="url(#g)" />
            <polygon points={poly} fill="none" stroke={r.color} strokeWidth={5} strokeLinejoin="round" />
          </svg>
          <Pill x={OX + r.lx * S} y={OY + r.ly * S} text={r.label} color={r.color} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* سایه‌ی بالا برای تیتر + vignette */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,12,0.95) 0%, rgba(5,8,12,0.5) 20%, rgba(5,8,12,0) 34%, rgba(5,8,12,0) 78%, rgba(5,8,12,0.85) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <Title a={a} b={b} />
      {pills.map(([t, c, x, y], i) => <Pill key={i} x={x} y={y} text={t} color={c} />)}
      <div style={{ position: "absolute", left: 60, top: 1640, font: `500 24px ${F.hud}`, color: C.ice, letterSpacing: 4, opacity: 0.8 }}>DARICHEH // BRAIN MAP</div>
    </AbsoluteFill>
  );
};

export const BrainMapStills: React.FC = () => (
  <>
    <Composition id="BrainMap-A" component={() => <MapFrame r={FRONTAL} a="اگه این بخش" b="مغزت نبود…" pills={[["تصمیم", "#7fd3ff", 250, 1480], ["کنترلِ خشم", "#3fdc7a", 560, 1480], ["برنامه‌ریزی", "#ff9ad0", 850, 1480]]} />} durationInFrames={60} fps={30} width={W} height={H} />
    <Composition id="BrainMap-B" component={() => <MapFrame r={CEREB} a="بدون این بخش" b="تلوتلو می‌خوردی!" pills={[["تعادل", "#7fd3ff", 330, 1480], ["هماهنگیِ حرکت", "#3fdc7a", 740, 1480]]} />} durationInFrames={60} fps={30} width={W} height={H} />
  </>
);
