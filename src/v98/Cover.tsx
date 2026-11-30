// کاور باگ ۰۷: کپی از کپی + تیتر دوخطی. منطقه‌ی امن ۳:۴ = y بین ۲۴۰ و ۱۶۸۰.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, F } from "../v36/Look";
import { PhotoCard } from "./Edit";
const W = 1080, GOLD = "#F5A623";
export const B07Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #14213a 0%, #0a0f1c 50%, #05070c 100%)", direction: "rtl" }}>
    <div style={{ position: "absolute", top: 270, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "8px 28px", borderRadius: 999, background: "rgba(5,7,12,0.8)", border: `2px solid ${GOLD}`, font: `800 36px ${F.black}`, color: GOLD }}>باگ ۰۷ · دریچه</div>
    </div>
    <div style={{ position: "absolute", top: 360, width: W, textAlign: "center", font: `900 104px/1.25 ${F.black}`, color: "#fff", textShadow: "0 6px 30px #000" }}>
      اون خاطره رو<br /><span style={{ color: GOLD }}>یادت نمیاد</span>
    </div>
    <PhotoCard x={290} y={960} w={460} rot={-5} label="اون روز" lc={C.bone} />
    <PhotoCard x={795} y={1000} w={460} gen={6} rot={6} label="۴۷ بار بعد" lc="#ff6b5e" />
    <div style={{ position: "absolute", top: 860, left: 470, width: 140, textAlign: "center", font: `900 160px ${F.num}`, color: "#ff3b30", textShadow: "0 0 30px rgba(255,59,48,0.7)" }}>≠</div>
    <div style={{ position: "absolute", top: 1440, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ padding: "10px 30px 14px", borderRadius: 16, background: "#000", border: `2px solid ${GOLD}`, font: `900 52px ${F.black}`, color: "#fff" }}>مغزت هر بار <span style={{ color: GOLD }}>بازنویسیش</span> می‌کنه</div>
      <div style={{ font: `500 24px ${F.hud}`, color: C.ice, letterSpacing: 3, direction: "ltr" }}>Memory Reconsolidation · Nature 2000</div>
    </div>
  </AbsoluteFill>
);
