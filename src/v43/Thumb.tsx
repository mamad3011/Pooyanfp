// Omitted (@OmittedHQ) · V43 ("Banqiao Dam, 1975") — 3 high-CTR 1280x720 thumbnails following the 5-rule formula.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, COND, SANS, SERIF, Star } from "./kit";

const BG = "#0A1120";

export const V43Thumb1: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    {/* Layer 1: real high-res China dam spillway flood photo */}
    <Img
      src={staticFile("v43/footage/i02-yangtze-spill.jpg")}
      style={{
        position: "absolute",
        left: 240,
        top: -40,
        width: 1120,
        height: 820,
        objectFit: "cover",
        filter: "contrast(1.22) saturate(0.65) brightness(0.76)",
      }}
    />
    {/* Color bridge + heavy left navy fade + clear bottom-right timestamp corner */}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, rgba(10,17,32,0.98) 0%, rgba(10,17,32,0.92) 44%, rgba(10,17,32,0.28) 76%, rgba(10,17,32,0.65) 100%), linear-gradient(0deg, rgba(10,17,32,0.92) 0%, rgba(10,17,32,0) 34%)",
      }}
    />
    {/* Diagonal crimson structural fracture */}
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <line x1={648} y1={-10} x2={818} y2={730} stroke={C.red} strokeWidth={8} opacity={0.95} />
      <rect x={854} y={84} width={356} height={112} rx={8} fill="rgba(10,17,32,0.88)" stroke={C.red} strokeWidth={3} />
      <text x={882} y={132} fontFamily={SANS} fontWeight={800} fontSize={22} fill={C.red} letterSpacing="0.14em">
        DESIGN FLAW
      </text>
      <text x={882} y={176} fontFamily={COND} fontWeight={700} fontSize={44} fill="#FFFFFF">
        5 OF 12 GATES
      </text>
    </svg>
    {/* Headline left */}
    <div style={{ position: "absolute", left: 64, top: 68 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: C.red, padding: "8px 18px", borderRadius: 4 }}>
        <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 30, color: "#FFFFFF", letterSpacing: "0.08em" }}>HENAN · 1975</span>
      </div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 162, lineHeight: 0.92, color: "#FFFFFF", marginTop: 28, textShadow: "0 10px 34px rgba(0,0,0,0.85)" }}>
        62 DAMS
      </div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 162, lineHeight: 0.92, color: C.red, textShadow: "0 10px 34px rgba(0,0,0,0.85)" }}>
        GONE
      </div>
    </div>
    <div style={{ position: "absolute", left: 66, bottom: 48, display: "flex", alignItems: "center", gap: 14 }}>
      <Star size={34} color={C.red} />
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#E6DFCF", letterSpacing: "0.14em" }}>OMITTED ARCHIVE</span>
    </div>
  </AbsoluteFill>
);

export const V43Thumb2: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    {/* Satellite Typhoon / Flood base */}
    <Img
      src={staticFile("v43/footage/i08-earth-obs-storm.jpg")}
      style={{
        position: "absolute",
        right: -60,
        top: -20,
        width: 980,
        height: 760,
        objectFit: "cover",
        filter: "contrast(1.2) saturate(0.85) brightness(0.84)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, rgba(10,17,32,0.98) 0%, rgba(10,17,32,0.88) 48%, rgba(10,17,32,0.18) 82%, rgba(10,17,32,0.7) 100%), linear-gradient(0deg, rgba(10,17,32,0.92) 0%, rgba(10,17,32,0) 32%)",
      }}
    />
    <div style={{ position: "absolute", right: 72, top: 64, border: `4px solid ${C.red}`, padding: "10px 24px", background: "rgba(10,17,32,0.85)", transform: "rotate(-4deg)" }}>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 38, color: C.red, letterSpacing: "0.08em" }}>"THE IRON DAM"</div>
    </div>
    <div style={{ position: "absolute", left: 64, top: 96 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.red, letterSpacing: "0.2em" }}>THE BANNED WARNING</div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 168, lineHeight: 0.92, color: "#FFFFFF", marginTop: 18, textShadow: "0 10px 36px rgba(0,0,0,0.9)" }}>
        1 FOOT
      </div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 146, lineHeight: 0.94, color: C.red, textShadow: "0 10px 36px rgba(0,0,0,0.9)" }}>
        TOO HIGH
      </div>
    </div>
    <div style={{ position: "absolute", left: 66, bottom: 48, display: "flex", alignItems: "center", gap: 14 }}>
      <Star size={34} color={C.red} />
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: "#E6DFCF", letterSpacing: "0.14em" }}>BANQIAO · AUG 8, 1975</span>
    </div>
  </AbsoluteFill>
);

export const V43Thumb3: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <Img
      src={staticFile("v43/footage/i03-jpss-china-flood.jpg")}
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        width: 960,
        height: 720,
        objectFit: "cover",
        filter: "contrast(1.2) saturate(0.6) brightness(0.72)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, rgba(10,17,32,0.98) 0%, rgba(10,17,32,0.9) 50%, rgba(10,17,32,0.22) 85%, rgba(10,17,32,0.72) 100%), linear-gradient(0deg, rgba(10,17,32,0.92) 0%, rgba(10,17,32,0) 30%)",
      }}
    />
    {/* Two layers of truth comparison box (stays well above timestamp corner) */}
    <div style={{ position: "absolute", right: 56, top: 84, width: 376, background: "rgba(10,17,32,0.92)", border: "2px solid rgba(255,255,255,0.24)", padding: "22px 26px", borderRadius: 6 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#B8AD96", letterSpacing: "0.14em" }}>OFFICIAL REPORT</div>
      <div style={{ position: "relative", display: "inline-block", fontFamily: COND, fontWeight: 700, fontSize: 56, color: "#FFFFFF", marginTop: 4 }}>
        26,000
        <div style={{ position: "absolute", left: -6, right: -6, top: "50%", height: 7, background: C.red, transform: "rotate(-6deg)" }} />
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: C.red, letterSpacing: "0.14em", marginTop: 14 }}>FILE 75·8 ESTIMATE</div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, color: C.red, lineHeight: 1.0 }}>230,000+</div>
    </div>

    <div style={{ position: "absolute", left: 64, top: 96 }}>
      <div style={{ display: "inline-block", background: C.red, padding: "6px 16px", borderRadius: 4, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#FFFFFF", letterSpacing: "0.16em" }}>
        SECRET CODE 75·8
      </div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 144, lineHeight: 0.92, color: "#FFFFFF", marginTop: 22, textShadow: "0 10px 34px rgba(0,0,0,0.9)" }}>
        CHINA HID
      </div>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 146, lineHeight: 0.94, color: C.red, textShadow: "0 10px 34px rgba(0,0,0,0.9)" }}>
        THE FLOOD
      </div>
    </div>
    <div style={{ position: "absolute", left: 66, bottom: 48, display: "flex", alignItems: "center", gap: 14 }}>
      <Star size={34} color={C.red} />
      <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: "#E6DFCF" }}>30 years sealed</span>
    </div>
  </AbsoluteFill>
);
