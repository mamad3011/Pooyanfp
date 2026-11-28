// کاور باگ ۰۶: درِ نور + جمله‌ی خط‌خورده (قاعده‌ی کاور دریچه). منطقه‌ی امن ۳:۴ = y بین ۲۴۰ و ۱۶۸۰. ایمن: بدون نماد آسیب.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "../v36/Look";
const W = 1080, GOLD = "#F5A623", RED = "#ff3b30";
export const B06Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070c", direction: "rtl" }}>
    <Img src={staticFile("v96/cover-bg.jpg")} style={{ position: "absolute", left: -1370, top: -260, height: 2160, width: "auto", maxWidth: "none", filter: "contrast(1.1) brightness(0.95)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,12,0.85) 0%, rgba(5,7,12,0.1) 28%, rgba(5,7,12,0.15) 50%, rgba(5,7,12,0.97) 72%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(255,214,140,0.22), rgba(0,0,0,0) 40%)", mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", top: 270, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "8px 28px", borderRadius: 999, background: "rgba(5,7,12,0.8)", border: `2px solid ${GOLD}`, font: `800 36px ${F.black}`, color: GOLD }}>باگ ۰۶ · دریچه</div>
    </div>
    <div style={{ position: "absolute", top: 1150, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <div style={{ font: `900 62px ${F.black}`, color: "#fff", textShadow: "0 4px 20px #000" }}>اگه فکرِ <span style={{ color: GOLD }}>خودکشی</span> به سرت زده</div>
      <div style={{ position: "relative", font: `900 112px ${F.black}`, color: "#fff", textShadow: "0 6px 30px #000" }}>«هیچ راهی نیست»
        <div style={{ position: "absolute", left: -14, right: -14, top: "50%", height: 14, background: RED, transform: "rotate(-3deg)", boxShadow: "0 0 22px rgba(255,59,48,0.8)" }} />
      </div>
      <div style={{ padding: "12px 34px 18px", borderRadius: 18, background: "#000", border: `2px solid ${GOLD}`, font: `900 64px ${F.black}`, color: "#fff", textAlign: "center" }}>
        این یه <span style={{ color: GOLD }}>دروغِ مغزه</span>
      </div>
      <div style={{ font: `500 26px ${F.hud}`, color: C.ice, letterSpacing: 3, direction: "ltr" }}>Psychology · Shneidman</div>
    </div>
  </AbsoluteFill>
);
