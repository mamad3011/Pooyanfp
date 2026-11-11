// V17 cover — same yellow «عدد و رقم» family as V15: real downhill-road frame in a tilted card, a gear knob on «N» crossed out, a huge 0.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";

export const V17Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 55%, #FFE45C 0%, #FFD21F 45%, #F5A800 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "radial-gradient(#000 2px, transparent 2.5px)", backgroundSize: "22px 22px" }} />
    <AbsoluteFill style={{ opacity: 0.18, background: "repeating-conic-gradient(from 0deg at 50% 62%, #fff 0deg 8deg, transparent 8deg 20deg)" }} />
    <div style={{ position: "absolute", left: -40, right: -40, top: 60, height: 70, transform: "rotate(-3deg)", backgroundImage: "repeating-linear-gradient(45deg, #111 0 46px, #FFD21F 46px 92px)" }} />
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
      <div style={{ fontFamily: LAT, fontSize: 26, letterSpacing: 6, color: "#111" }}>BLACK GARAGE</div>
      <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
      <div style={{ fontFamily: FAB, fontSize: 30, color: "#111", direction: "rtl" }}>عدد و رقم #۲</div>
    </div>
    <div style={{ position: "absolute", top: 250, left: 30, right: 30, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 116, color: "#111", lineHeight: 1.1 }}>خلاص تو سرازیری</div>
      <div style={{ fontFamily: FA, fontSize: 116, color: "#111", lineHeight: 1.2 }}>
        بنزین <span style={{ color: "#fff", background: C.red, padding: "0 22px 10px", borderRadius: 18 }}>ذخیره</span> می‌کنه؟</div>
    </div>
    {/* real road frame */}
    <div style={{ position: "absolute", left: 110, top: 640, width: 860, height: 720, borderRadius: 36, overflow: "hidden", transform: "rotate(-4deg)", boxShadow: "0 40px 80px rgba(0,0,0,0.4), 0 0 0 10px #fff" }}>
      <Img src={staticFile("v17/cover-road.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "30% 50%", filter: "contrast(1.1) saturate(1.15)" }} />
    </div>
    {/* gear knob on N, crossed */}
    <div style={{ position: "absolute", left: 640, top: 1170, width: 300, height: 300, borderRadius: 150, background: "radial-gradient(circle at 35% 30%, #555, #111 70%)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: LAT, fontSize: 170, color: "#fff" }}>N</div>
      <svg width={300} height={300} style={{ position: "absolute", inset: 0 }}><path d="M 50 50 L 250 250 M 250 50 L 50 250" stroke={C.red} strokeWidth={26} strokeLinecap="round" /></svg>
    </div>
    {/* the answer teaser */}
    <div style={{ position: "absolute", left: 90, top: 1380, display: "flex", alignItems: "center", gap: 18, transform: "rotate(-4deg)" }}>
      <div style={{ fontFamily: LAT, fontSize: 210, color: C.red, lineHeight: 1 }}>?</div>
      <div style={{ fontFamily: FA, fontSize: 54, color: "#111", direction: "rtl", lineHeight: 1.2 }}>لیتر<br /><span style={{ color: C.red }}>تو دنده!</span></div>
    </div>
    <div style={{ position: "absolute", left: -40, right: -40, top: 1840, height: 70, transform: "rotate(-3deg)", backgroundImage: "repeating-linear-gradient(45deg, #111 0 46px, #FFD21F 46px 92px)" }} />
  </AbsoluteFill>
);
