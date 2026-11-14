// V29 cover — «ناگفته‌ها» family: dark navy, the roundel mid-spin like a propeller, a hard red X, one bold claim.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
import { Prop, Roundel } from "./Video";
const SKY = "#81C4FF";
export const V29Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 50%, #16233d 0%, #05070c 75%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: 0.35, background: "repeating-conic-gradient(from 0deg at 50% 52%, rgba(129,196,255,0.25) 0deg 5deg, transparent 5deg 15deg)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 52%, rgba(28,105,212,0.45), transparent 70%)" }} />
    <div style={{ position: "absolute", top: 130, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
      <div style={{ fontFamily: LAT, fontSize: 26, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
      <div style={{ width: 8, height: 8, borderRadius: 4, background: SKY }} />
      <div style={{ fontFamily: FAB, fontSize: 30, color: C.ink, direction: "rtl" }}>ناگفته‌ها #۱</div>
    </div>
    <div style={{ position: "absolute", top: 230, left: 30, right: 30, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 118, lineHeight: 1.15, color: "#fff", textShadow: "0 12px 40px rgba(0,0,0,0.9)" }}>
      لوگوی <span style={{ fontFamily: LAT, color: SKY }}>BMW</span><br />
      <span style={{ background: C.red, padding: "0 26px 14px", borderRadius: 24 }}>ملخ نیست!</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 820, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 760, height: 760, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Roundel size={680} rot={-18} glow={0.8} shine={0.45} />
        <Prop size={800} T={0.11} />
        <svg width={760} height={760} style={{ position: "absolute" }}><path d="M 110 110 L 650 650 M 650 110 L 110 650" stroke={C.red} strokeWidth={46} strokeLinecap="round" fill="none" style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.6))" }} /></svg>
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 170, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <span style={{ fontFamily: FAB, fontSize: 54, color: "#0b0c0e", background: SKY, padding: "8px 34px 18px", borderRadius: 22, direction: "rtl" }}>پس قصه‌ی واقعیش چیه؟ 👀</span>
    </div>
  </AbsoluteFill>
);
