// V15 cover (1080x1920; everything important inside the 3:4 grid crop y 240–1680).
// A: bright caution-yellow with a real cut-out tyre · B: hot red gradient. Both high-contrast for the feed.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "./Video";

const Stamp: React.FC<{ x: number; y: number; size?: number; rot?: number; bg?: string }> = ({ x, y, size = 150, rot = -12, bg = "rgba(255,255,255,0.92)" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)` }}>
    <div style={{ border: `14px solid ${C.red}`, borderRadius: 28, padding: "6px 48px 16px", color: C.red, fontFamily: FA, fontSize: size, lineHeight: 1.05, textAlign: "center", background: bg,
      boxShadow: "0 24px 50px rgba(0,0,0,0.45)" }}>
      انقضا<div style={{ fontFamily: LAT, fontSize: size * 0.36, letterSpacing: 12 }}>EXP</div>
    </div>
  </div>
);
const Dot: React.FC<{ top: number; dark?: boolean }> = ({ top, dark }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ position: "relative", fontFamily: LAT, fontSize: 96, color: dark ? "#fff" : "#111", letterSpacing: 10, background: dark ? "#111" : "#fff", borderRadius: 26, padding: "8px 44px 14px", boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }}>
      DOT <span style={{ color: C.red }}>2321</span>
      <svg width={440} height={200} style={{ position: "absolute", right: -46, top: -38, overflow: "visible" }}>
        <ellipse cx={236} cy={100} rx={196} ry={80} transform="rotate(-6 236 100)" fill="none" stroke={C.red} strokeWidth={11} strokeLinecap="round" />
      </svg>
    </div>
  </div>
);
const Brand: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
    <Img src={staticFile("v08/bg-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
    <div style={{ fontFamily: LAT, fontSize: 26, letterSpacing: 6, color }}>BLACK GARAGE</div>
    <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
    <div style={{ fontFamily: FAB, fontSize: 30, color, direction: "rtl" }}>عدد و رقم #۱</div>
  </div>
);
const Hazard: React.FC<{ top: number }> = ({ top }) => (
  <div style={{ position: "absolute", left: -40, right: -40, top, height: 70, transform: "rotate(-3deg)", backgroundImage: "repeating-linear-gradient(45deg, #111 0 46px, #FFD21F 46px 92px)", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }} />
);

export const V15Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 55%, #FFE45C 0%, #FFD21F 45%, #F5A800 100%)", overflow: "hidden" }}>
    {/* halftone texture */}
    <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "radial-gradient(#000 2px, transparent 2.5px)", backgroundSize: "22px 22px" }} />
    {/* sunburst behind the tyre */}
    <AbsoluteFill style={{ opacity: 0.18, background: "repeating-conic-gradient(from 0deg at 50% 62%, #fff 0deg 8deg, transparent 8deg 20deg)" }} />
    <Hazard top={60} />
    <Brand color="#111" />
    <div style={{ position: "absolute", top: 250, left: 30, right: 30, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 118, color: "#111", lineHeight: 1.08 }}>لاستیکت</div>
      <div style={{ fontFamily: FA, fontSize: 134, color: "#111", lineHeight: 1.12 }}>
        تاریخِ <span style={{ color: "#fff", background: C.red, padding: "0 22px 10px", borderRadius: 18, boxDecorationBreak: "clone" }}>انقضا</span> داره!</div>
    </div>
    <div style={{ position: "absolute", left: 540, top: 1110, width: 860, height: 860, transform: "translate(-50%,-50%) rotate(-8deg)", borderRadius: 430, boxShadow: "0 50px 90px rgba(0,0,0,0.45), 0 0 0 10px rgba(255,255,255,0.55)" }}>
      <Img src={staticFile("v15/img/tire_cut.png")} style={{ width: 860, height: 860, filter: "contrast(1.12) saturate(1.1) brightness(1.08)" }} />
    </div>
    <Stamp x={780} y={1300} size={128} rot={-14} />
    <Dot top={1520} dark />
    <Hazard top={1840} />
  </AbsoluteFill>
);

export const V15CoverB: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 65% at 50% 55%, #FF4A3D 0%, #E3262C 45%, #8E0E14 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: 0.16, background: "repeating-conic-gradient(from 0deg at 50% 60%, #fff 0deg 7deg, transparent 7deg 18deg)" }} />
    <Brand color="#fff" />
    <div style={{ position: "absolute", top: 250, left: 30, right: 30, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 118, color: "#fff", lineHeight: 1.08, textShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>لاستیکت</div>
      <div style={{ fontFamily: FA, fontSize: 134, color: "#fff", lineHeight: 1.12, textShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
        تاریخِ <span style={{ color: "#111", background: "#FFD21F", padding: "0 22px 10px", borderRadius: 18 }}>انقضا</span> داره!</div>
    </div>
    <div style={{ position: "absolute", left: 540, top: 1110, width: 860, height: 860, transform: "translate(-50%,-50%) rotate(-8deg)", borderRadius: 430, boxShadow: "0 50px 90px rgba(0,0,0,0.5), 0 0 0 10px rgba(255,255,255,0.35)" }}>
      <Img src={staticFile("v15/img/tire_cut.png")} style={{ width: 860, height: 860, filter: "contrast(1.12) brightness(1.08)" }} />
    </div>
    <Stamp x={780} y={1300} size={128} rot={-14} />
    <Dot top={1520} />
  </AbsoluteFill>
);
