// کاور باگ ۰۵: یک عددِ شوکه‌کننده + یک جمله (قاعده‌ی کاور دریچه). منطقه‌ی امن گرید ۳:۴ = y بین ۲۴۰ و ۱۶۸۰.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "../v36/Look";
const W = 1080, GOLD = "#F5A623", RED = "#ff3b30";
export const B05Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070c", direction: "rtl" }}>
    <Img src={staticFile("v95/cover-bg.jpg")} style={{ position: "absolute", left: -1170, top: -430, height: 2040, width: "auto", maxWidth: "none", filter: "contrast(1.15) saturate(0.8) brightness(0.75)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,12,0.85) 0%, rgba(5,7,12,0.2) 30%, rgba(5,7,12,0.25) 55%, rgba(5,7,12,0.95) 80%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, rgba(255,59,48,0.25), rgba(0,0,0,0) 45%)" }} />
    {/* چیپ سری */}
    <div style={{ position: "absolute", top: 270, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "8px 28px", borderRadius: 999, background: "rgba(5,7,12,0.8)", border: `2px solid ${GOLD}`, font: `800 36px ${F.black}`, color: GOLD }}>باگ ۰۵ · دریچه</div>
    </div>
    {/* عدد قهرمان */}
    <div style={{ position: "absolute", top: 990, width: W, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 24, direction: "ltr" }}>
      <div style={{ font: `290px/0.9 ${F.num}`, color: RED, textShadow: `0 0 60px rgba(255,59,48,0.7), 0 8px 30px #000` }}>−۱۳</div>
      <div style={{ font: `900 110px ${F.black}`, color: "#fff", textShadow: "0 6px 24px #000" }}>IQ</div>
    </div>
    {/* جمله‌ی هوک */}
    <div style={{ position: "absolute", top: 1300, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ padding: "12px 34px 18px", borderRadius: 18, background: "#000", border: `2px solid ${GOLD}`, font: `900 66px ${F.black}`, color: "#fff", textAlign: "center" }}>
        نگرانیِ <span style={{ color: GOLD }}>پول</span> با مغزت<br />این کارو می‌کنه
      </div>
      <div style={{ font: `500 26px ${F.hud}`, color: C.ice, letterSpacing: 3, direction: "ltr" }}>Science · 2013</div>
    </div>
  </AbsoluteFill>
);
