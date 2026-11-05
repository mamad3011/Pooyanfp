// Footnote America · Video 05 · thumbnails (A/B), 1920×1080, delivered at 1280×720.
// A "1 SWITCH": the real USAF photo of Weapon No. 1 hanging in the trees + one number in a red block.
// B "ARMED": the AEC photo of Weapon No. 2's Arm/Safe switch + a red stamp. Text is code; photos are public domain.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, COND, SERIF } from "./kit";

const Brand: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: COND, fontWeight: 600, fontSize: 30, letterSpacing: "0.22em", color: C.cream, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>
    FOOTNOTE AMERICA <span style={{ color: "#ff3b2f" }}>✱</span>
  </div>
);

export const V05ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <Img src={staticFile("v05/img/w1color.jpg")} style={{ position: "absolute", right: -40, top: -260, width: 1180, filter: "saturate(1.15) contrast(1.18) brightness(1.04)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,10,18,1) 0%, rgba(8,10,18,1) 41%, rgba(8,10,18,0.55) 50%, rgba(8,10,18,0.1) 62%, rgba(8,10,18,0) 72%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 90% at 78% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    <Brand x={90} y={80} />
    <div style={{ position: "absolute", left: 80, top: 210, fontFamily: SERIF, fontSize: 92, color: C.cream, lineHeight: 1.05, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>
      H-bomb.
      <br />
      North Carolina.
    </div>
    <div style={{ position: "absolute", left: 80, top: 500, background: "#e8231a", padding: "6px 40px 0", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 300, lineHeight: 1, color: "#fff", letterSpacing: "0.01em" }}>1 SWITCH</div>
    </div>
    <div style={{ position: "absolute", left: 84, top: 870, fontFamily: COND, fontWeight: 600, fontSize: 46, letterSpacing: "0.16em", color: C.cream }}>JANUARY 24, 1961</div>
  </AbsoluteFill>
);

export const V05ThumbB: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <Img src={staticFile("v05/img/switch2.jpg")} style={{ position: "absolute", right: 80, top: -120, width: 880, filter: "contrast(1.2) brightness(1.05) sepia(0.25)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,10,18,1) 0%, rgba(8,10,18,0.92) 40%, rgba(8,10,18,0.1) 62%, rgba(8,10,18,0) 100%)" }} />
    <Brand x={90} y={80} />
    <div style={{ position: "absolute", left: 80, top: 230, fontFamily: SERIF, fontSize: 84, color: C.cream, lineHeight: 1.1 }}>
      The H-bomb’s
      <br />
      switch read:
    </div>
    <div style={{ position: "absolute", left: 70, top: 470, transform: "rotate(-7deg)", border: "22px solid #e8231a", borderRadius: 24, padding: "10px 50px 0", fontFamily: COND, fontWeight: 700, fontSize: 270, lineHeight: 1, color: "#e8231a", background: "rgba(20,4,2,0.35)", boxShadow: "0 20px 60px rgba(0,0,0,0.55)" }}>ARMED</div>
    <div style={{ position: "absolute", left: 84, top: 900, fontFamily: COND, fontWeight: 600, fontSize: 42, letterSpacing: "0.16em", color: C.cream }}>GOLDSBORO · 1961</div>
  </AbsoluteFill>
);
