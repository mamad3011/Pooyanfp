// V38 cover — «اشتباهِ رایج» series: a car buried in snow + one claim «۱۰ دقیقه درجا؟ ❌». Key elements inside the 3:4 crop (y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
const ICE = "#9BE3FF";
export const V38Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#06080c", overflow: "hidden" }}>
    <Img src={staticFile("v38/footage/cover-snow.jpg")} style={{ position: "absolute", height: 1920, width: 3413, maxWidth: "none", left: 540 - 0.6 * 3413, top: 0, filter: "contrast(1.1) saturate(1.1) brightness(0.95)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #06080c 0%, rgba(6,8,12,0.85) 14%, rgba(6,8,12,0.2) 40%, rgba(6,8,12,0) 60%, rgba(6,8,12,0.5) 86%, #06080c 100%)" }} />
    <div style={{ position: "absolute", top: 268, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 50, height: 50, borderRadius: 25 }} />
      <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
      <span style={{ fontFamily: FAB, fontSize: 28, color: "#fff", background: C.red, padding: "2px 14px 7px", borderRadius: 10, direction: "rtl" }}>🚫 اشتباهِ رایج</span>
    </div>
    <div style={{ position: "absolute", top: 350, left: 20, right: 20, textAlign: "center", direction: "rtl", textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>
      <div style={{ fontFamily: FA, fontSize: 96, color: "#fff", lineHeight: 1.15 }}><span style={{ color: ICE }}>۱۰ دقیقه</span> درجا؟ 🥶</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FA, fontSize: 116, lineHeight: 1.1, color: "#fff", background: C.red, padding: "0 34px 22px", borderRadius: 28, transform: "rotate(-2deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>❌ اشتباهه!</div>
    </div>
  </AbsoluteFill>
);
