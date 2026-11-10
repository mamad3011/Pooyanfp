// V15 cover (1080x1920; everything important inside the 3:4 grid crop y 240–1680).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "./Video";

export const V15Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <AbsoluteFill style={{ perspective: 1400 }}>
      <Img src={staticFile("v15/img/c_wall.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", transform: "rotateX(8deg) rotateY(-6deg) scale(1.18)", filter: "contrast(1.2) brightness(0.62) saturate(0.85)" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 52%, transparent 30%, rgba(0,0,0,0.75) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 12%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.85) 88%)" }} />
    {/* headline */}
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 120, color: C.ink, lineHeight: 1.1, textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>لاستیکت</div>
      <div style={{ fontFamily: FA, fontSize: 132, color: C.ink, lineHeight: 1.15, textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>
        تاریخِ <span style={{ color: C.red }}>انقضا</span> داره!</div>
    </div>
    {/* stamp */}
    <div style={{ position: "absolute", left: 540, top: 1030, transform: "translate(-50%,-50%) rotate(-12deg)" }}>
      <div style={{ border: `14px solid ${C.red}`, borderRadius: 30, padding: "8px 56px 18px", color: C.red, fontFamily: FA, fontSize: 190, lineHeight: 1.05, textAlign: "center",
        background: "rgba(0,0,0,0.35)", boxShadow: `0 0 60px rgba(227,38,44,0.35)` }}>
        انقضا<div style={{ fontFamily: LAT, fontSize: 70, letterSpacing: 14 }}>EXP</div>
      </div>
    </div>
    {/* DOT code chip */}
    <div style={{ position: "absolute", top: 1360, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", fontFamily: LAT, fontSize: 92, color: C.ink, letterSpacing: 10, background: "rgba(20,20,22,0.9)", border: "4px solid #444", borderRadius: 26, padding: "10px 44px 16px" }}>
        DOT <span style={{ color: C.red }}>2321</span>
        <svg width={420} height={200} style={{ position: "absolute", right: -40, top: -40, overflow: "visible" }}>
          <ellipse cx={230} cy={100} rx={190} ry={78} transform="rotate(-6 230 100)" fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        </svg>
      </div>
    </div>
    <div style={{ position: "absolute", top: 1530, left: 0, right: 0, textAlign: "center", fontFamily: FAB, fontSize: 50, color: "rgba(244,241,234,0.85)", direction: "rtl", textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>
      ۴ رقمی که کسی بهت نگفته</div>
    <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.85 }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
      <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
      <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
      <div style={{ fontFamily: FAB, fontSize: 28, color: C.ink, direction: "rtl" }}>عدد و رقم #۱</div>
    </div>
  </AbsoluteFill>
);
