// V40 cover — «اشتباهِ رایج #۲»: tunnel POV + one claim. Key elements inside the 3:4 crop (y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
const YEL = "#FFD21F";
export const V40Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#06080c", overflow: "hidden" }}>
    <Img src={staticFile("v40/footage/cover-tunnel.jpg")} style={{ position: "absolute", height: 1920, width: 3413, maxWidth: "none", left: 540 - 0.5 * 3413, top: 0, filter: "contrast(1.15) saturate(1.2) brightness(0.8)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #06080c 0%, rgba(6,8,12,0.85) 14%, rgba(6,8,12,0.25) 42%, rgba(6,8,12,0.1) 60%, rgba(6,8,12,0.6) 86%, #06080c 100%)" }} />
    <div style={{ position: "absolute", top: 268, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 50, height: 50, borderRadius: 25 }} />
      <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
      <span style={{ fontFamily: FAB, fontSize: 28, color: "#fff", background: C.red, padding: "2px 14px 7px", borderRadius: 10, direction: "rtl" }}>🚫 اشتباهِ رایج #۲</span>
    </div>
    <div style={{ position: "absolute", top: 360, left: 20, right: 20, textAlign: "center", direction: "rtl", textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>
      <div style={{ fontFamily: FA, fontSize: 100, color: "#fff", lineHeight: 1.15 }}><span style={{ color: YEL }}>۱۲۰</span> برونی…</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FA, fontSize: 104, lineHeight: 1.1, color: "#fff", background: C.red, padding: "0 34px 22px", borderRadius: 28, transform: "rotate(-2deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>فقط ۵ دقیقه زودتر!</div>
    </div>
  </AbsoluteFill>
);
