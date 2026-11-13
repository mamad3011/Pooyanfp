// V23 cover — bright yellow page family: black Patrol cutout, «دیگه V8 نداره» with V8 struck, «۴۲۵ اسب» badge.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";

const Stripe: React.FC<{ top: number }> = ({ top }) => (
  <div style={{ position: "absolute", left: -40, right: -40, top, height: 70, transform: "rotate(-3deg)", backgroundImage: "repeating-linear-gradient(45deg, #111 0 46px, #FFD21F 46px 92px)" }} />
);
export const V23Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 55%, #FFE45C 0%, #FFD21F 45%, #F5A800 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "radial-gradient(#000 2px, transparent 2.5px)", backgroundSize: "22px 22px" }} />
    <AbsoluteFill style={{ opacity: 0.18, background: "repeating-conic-gradient(from 0deg at 50% 62%, #fff 0deg 8deg, transparent 8deg 20deg)" }} />
    <Stripe top={60} />
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
      <div style={{ fontFamily: LAT, fontSize: 26, letterSpacing: 6, color: "#111" }}>BLACK GARAGE</div>
    </div>
    <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: LAT, fontSize: 150, letterSpacing: 10, color: "#111", lineHeight: 1 }}>PATROL</div>
      <div style={{ fontFamily: FA, fontSize: 112, color: "#111", direction: "rtl", lineHeight: 1.3, marginTop: 10 }}>
        دیگه <span style={{ color: "#fff", background: C.red, padding: "0 22px 10px", borderRadius: 18, textDecoration: "line-through", textDecorationThickness: 12 }}>V8</span> نداره!</div>
    </div>
    <div style={{ position: "absolute", left: 140, right: 140, top: 1500, height: 70, borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(22px)" }} />
    <Img src={staticFile("v23/lay/hero_black_fg.png")} style={{ position: "absolute", left: -60, width: 1200, top: 760, maxWidth: "none", filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.45)) contrast(1.08)" }} />
    <div style={{ position: "absolute", left: 640, top: 1560, width: 340, height: 200, borderRadius: 30, background: "#111", transform: "rotate(-5deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 100, color: "#FFD21F", lineHeight: 1 }}>۴۲۵</div>
      <div style={{ fontFamily: FAB, fontSize: 40, color: "#fff" }}>اسب بخار</div>
    </div>
    <Stripe top={1840} />
  </AbsoluteFill>
);
