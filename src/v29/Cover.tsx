// V29 cover — «ناگفته‌ها» family. A: real rain-soaked BMW roundel (Pixabay), red hand-drawn circle, a crossed-out propeller badge,
// one claim «ملخ نیست!». B: same claim over the real kidney-grille hood. Everything important inside the 3:4 grid crop (y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
const SKY = "#81C4FF";
const PropX: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: "#f4f1ea", boxShadow: "0 14px 40px rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
    <svg width={size * 0.78} height={size * 0.78} viewBox="-50 -50 100 100">
      {[0, 120, 240].map((r) => <path key={r} transform={`rotate(${r})`} d="M -6 -4 C -10 -24 -8 -40 0 -46 C 8 -40 10 -24 6 -4 Z" fill="#1d2a44" />)}
      <circle r={9} fill="#1d2a44" /><circle r={4} fill="#f4f1ea" />
    </svg>
    <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}><path d={`M ${size * 0.16} ${size * 0.16} L ${size * 0.84} ${size * 0.84} M ${size * 0.84} ${size * 0.16} L ${size * 0.16} ${size * 0.84}`} stroke={C.red} strokeWidth={size * 0.11} strokeLinecap="round" /></svg>
  </div>
);
const Header: React.FC = () => (
  <div style={{ position: "absolute", top: 268, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
    <Img src={staticFile("v08/bg-logo.png")} style={{ width: 50, height: 50, borderRadius: 25 }} />
    <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
    <div style={{ width: 8, height: 8, borderRadius: 4, background: SKY }} />
    <div style={{ fontFamily: FAB, fontSize: 28, color: C.ink, direction: "rtl" }}>ناگفته‌ها #۱</div>
  </div>
);
const Title: React.FC<{ top: number }> = ({ top }) => (
  <div style={{ position: "absolute", top, left: 20, right: 20, textAlign: "center", direction: "rtl", textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>
    <div style={{ fontFamily: FA, fontSize: 92, color: "#fff", lineHeight: 1.1 }}>لوگوی <span style={{ fontFamily: LAT, color: SKY }}>BMW</span></div>
    <div style={{ display: "inline-block", marginTop: 18, fontFamily: FA, fontSize: 150, lineHeight: 1.05, color: "#fff", background: C.red, padding: "0 34px 22px", borderRadius: 28, transform: "rotate(-2deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>ملخ نیست!</div>
  </div>
);
const Grain: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay" }}>
    <filter id="cg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#cg)" /></svg>
);
const Circle: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <path d={`M ${cx - r * 0.95} ${cy - r * 0.2} C ${cx - r * 1.02} ${cy - r * 1.1} ${cx + r * 0.95} ${cy - r * 1.12} ${cx + r * 1.03} ${cy - r * 0.05} C ${cx + r * 1.1} ${cy + r * 1.0} ${cx - r * 0.9} ${cy + r * 1.08} ${cx - r * 1.02} ${cy + r * 0.12} C ${cx - r * 1.05} ${cy - r * 0.35} ${cx - r * 0.75} ${cy - r * 0.8} ${cx - r * 0.35} ${cy - r * 0.95}`}
      stroke={C.red} strokeWidth={16} strokeLinecap="round" fill="none" style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }} /></svg>
);
export const V29Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070c", overflow: "hidden" }}>
    <Img src={staticFile("v29/footage/cover-rain.jpg")} style={{ position: "absolute", left: -40, top: 40, width: 1160, height: 1745, objectFit: "cover", filter: "contrast(1.12) saturate(1.1) brightness(0.92)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #05070c 0%, #05070c 12%, rgba(5,7,12,0.82) 26%, rgba(5,7,12,0.25) 48%, rgba(5,7,12,0) 60%, rgba(5,7,12,0.2) 85%, #05070c 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 25% at 50% 76%, rgba(28,105,212,0.28), transparent 70%)" }} />
    <Circle cx={492} cy={1312} r={318} />
    <div style={{ position: "absolute", right: 46, top: 850 }}><PropX size={176} /></div>
    <Header />
    <Title top={350} />
    <Grain />
  </AbsoluteFill>
);
export const V29CoverB: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070c", overflow: "hidden" }}>
    <Img src={staticFile("v29/footage/cover-hood.jpg")} style={{ position: "absolute", left: -330, top: 820, width: 1740, height: 1161, objectFit: "cover", filter: "contrast(1.1) brightness(0.95)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #05070c 0%, #05070c 40%, rgba(5,7,12,0.55) 50%, rgba(5,7,12,0) 62%, rgba(5,7,12,0) 88%, #05070c 100%)" }} />
    <Circle cx={538} cy={1150} r={150} />
    <div style={{ position: "absolute", right: 70, top: 930 }}><PropX size={170} /></div>
    <Header />
    <Title top={350} />
    <Grain />
  </AbsoluteFill>
);
