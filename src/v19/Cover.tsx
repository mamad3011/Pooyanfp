// V19 cover — yellow «عدد و رقم» family (V15/V17): Sandero vs 207 cutouts, a huge «۵ ماه» against a red «۱۰ سال».
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";

const Stripe: React.FC<{ top: number }> = ({ top }) => (
  <div style={{ position: "absolute", left: -40, right: -40, top, height: 70, transform: "rotate(-3deg)", backgroundImage: "repeating-linear-gradient(45deg, #111 0 46px, #FFD21F 46px 92px)" }} />
);
export const V19Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 55%, #FFE45C 0%, #FFD21F 45%, #F5A800 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "radial-gradient(#000 2px, transparent 2.5px)", backgroundSize: "22px 22px" }} />
    <AbsoluteFill style={{ opacity: 0.16, background: "repeating-conic-gradient(from 0deg at 50% 60%, #fff 0deg 8deg, transparent 8deg 20deg)" }} />
    <Stripe top={60} />
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 56, height: 56, borderRadius: 28 }} />
      <div style={{ fontFamily: LAT, fontSize: 26, letterSpacing: 6, color: "#111" }}>BLACK GARAGE</div>
      <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
      <div style={{ fontFamily: FAB, fontSize: 30, color: "#111", direction: "rtl" }}>عدد و رقم #۳</div>
    </div>
    <div style={{ position: "absolute", top: 240, left: 30, right: 30, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FA, fontSize: 100, color: "#111", lineHeight: 1.15 }}>با حقوقِ کارگری</div>
      <div style={{ fontFamily: FA, fontSize: 100, color: "#111", lineHeight: 1.2 }}>ماشینِ <span style={{ color: "#fff", background: C.red, padding: "0 22px 10px", borderRadius: 18 }}>صفر</span> بخری؟</div>
    </div>
    {/* Germany card */}
    <div style={{ position: "absolute", left: 60, top: 590, width: 960, height: 500, borderRadius: 40, background: "#111", transform: "rotate(-3deg)", boxShadow: "0 30px 70px rgba(0,0,0,0.35)" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16, display: "flex", flexDirection: "column", borderRadius: "40px 40px 0 0", overflow: "hidden" }}>
        {["#111", "#DD0000", "#FFCE00"].map((c) => <div key={c} style={{ flex: 1, background: c }} />)}</div>
      <Img src={staticFile("v19/img/sandero_cut.png")} style={{ position: "absolute", left: -10, top: 250, width: 500, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.6))" }} />
      <div style={{ position: "absolute", right: 40, top: 40, textAlign: "right", direction: "rtl" }}>
        <div style={{ fontFamily: FAB, fontSize: 44, color: "#ddd" }}>🇩🇪 آلمان</div>
        <div style={{ fontFamily: FA, fontSize: 170, color: "#9FB6FF", lineHeight: 1.05 }}>۵.۵ ماه</div>
      </div>
    </div>
    {/* Iran card */}
    <div style={{ position: "absolute", left: 60, top: 1150, width: 960, height: 500, borderRadius: 40, background: C.red, transform: "rotate(2deg)", boxShadow: "0 30px 70px rgba(0,0,0,0.35), 0 0 0 10px #fff" }}>
      <Img src={staticFile("v19/img/p207_cut.png")} style={{ position: "absolute", left: -10, top: 270, width: 500, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }} />
      <div style={{ position: "absolute", right: 40, top: 40, textAlign: "right", direction: "rtl" }}>
        <div style={{ fontFamily: FAB, fontSize: 44, color: "#fff" }}>🇮🇷 ایران</div>
        <div style={{ fontFamily: FA, fontSize: 190, color: "#fff", lineHeight: 1.05, textShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>۱۰ سال</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 470, top: 1060, width: 140, height: 140, borderRadius: 70, background: "#111", color: "#FFD21F", fontFamily: LAT, fontSize: 56, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>VS</div>
    <div style={{ position: "absolute", top: 1700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FA, fontSize: 52, color: "#fff", background: "#111", padding: "6px 34px 14px", borderRadius: 40, direction: "rtl", transform: "rotate(-2deg)" }}>+ 🇺🇸 آمریکا و 🇦🇪 دبی</div>
    </div>
    <Stripe top={1820} />
  </AbsoluteFill>
);
