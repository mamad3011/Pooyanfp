// V30 cover — «ناگفته‌ها» family. Top: the 1918 pilot (Wings 1927, PD); bottom: the real Ferrari horse (Pixabay) in a
// red hand-drawn circle; one claim «مالِ یه خلبان بود!». Everything important inside the 3:4 grid crop (y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
const YEL = "#FFD21F";
const Header: React.FC = () => (
  <div style={{ position: "absolute", top: 268, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
    <Img src={staticFile("v08/bg-logo.png")} style={{ width: 50, height: 50, borderRadius: 25 }} />
    <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
    <div style={{ width: 8, height: 8, borderRadius: 4, background: YEL }} />
    <div style={{ fontFamily: FAB, fontSize: 28, color: C.ink, direction: "rtl" }}>ناگفته‌ها #۲</div>
  </div>
);
const Circle: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <path d={`M ${cx - r * 0.95} ${cy - r * 0.2} C ${cx - r * 1.02} ${cy - r * 1.1} ${cx + r * 0.95} ${cy - r * 1.12} ${cx + r * 1.03} ${cy - r * 0.05} C ${cx + r * 1.1} ${cy + r * 1.0} ${cx - r * 0.9} ${cy + r * 1.08} ${cx - r * 1.02} ${cy + r * 0.12} C ${cx - r * 1.05} ${cy - r * 0.35} ${cx - r * 0.75} ${cy - r * 0.8} ${cx - r * 0.35} ${cy - r * 0.95}`}
      stroke={C.red} strokeWidth={16} strokeLinecap="round" fill="none" style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }} /></svg>
);
const Grain: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay" }}>
    <filter id="cg30"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#cg30)" /></svg>
);
export const V30Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#07070a", overflow: "hidden" }}>
    {/* the pilot, top half */}
    <Img src={staticFile("v30/footage/cover-pilot.jpg")} style={{ position: "absolute", left: -180, top: 300, width: 1440, height: 1080, maxWidth: "none", objectFit: "cover", filter: "sepia(0.55) contrast(1.15) brightness(0.9)" }} />
    {/* the horse, bottom: a hard diagonal split */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: "polygon(0 1080px, 1080px 960px, 1080px 1920px, 0 1920px)" }}>
      <Img src={staticFile("v30/footage/badge.jpg")} style={{ position: "absolute", left: 540 - 0.49 * 3200, top: 1390 - 0.775 * 1840, width: 3200, height: 1840, maxWidth: "none", filter: "grayscale(1) contrast(1.3) brightness(1.0)" }} />
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d="M 0 1080 L 1080 960" stroke={YEL} strokeWidth={10} /></svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #07070a 0%, #07070a 13%, rgba(7,7,10,0.8) 24%, rgba(7,7,10,0.1) 42%, rgba(7,7,10,0) 80%, rgba(7,7,10,0.5) 90%, #07070a 100%)" }} />
    <Circle cx={540} cy={1380} r={250} />
    <Header />
    <div style={{ position: "absolute", top: 345, left: 20, right: 20, textAlign: "center", direction: "rtl", textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>
      <div style={{ fontFamily: FA, fontSize: 100, color: "#fff", lineHeight: 1.1 }}>اسبِ <span style={{ color: C.red }}>فراری</span></div>
      <div style={{ display: "inline-block", marginTop: 18, fontFamily: FA, fontSize: 112, lineHeight: 1.1, color: "#fff", background: C.red, padding: "0 30px 22px", borderRadius: 28, transform: "rotate(-2deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>مالِ یه خلبان بود!</div>
    </div>
    <div style={{ position: "absolute", top: 1010, left: 40, fontFamily: LAT, fontSize: 30, letterSpacing: 4, color: YEL, textShadow: "0 4px 14px #000" }}>1918</div>
    <Grain />
  </AbsoluteFill>
);
