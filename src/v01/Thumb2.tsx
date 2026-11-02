// Footnote America · Video 01 · thumbnail v2 (two A/B candidates, 1920×1080, delivered at 1280×720).
// A "Stamp": Trumbull's Declaration painting (1819, public domain) + a red rubber stamp "NOT A COUNTRY".
// B "King": George III (mezzotint, public domain) staring at the viewer + "FREE?" / "Not one country agreed." (the hook's own claim).
// Text is code (kit rule). Pictures are the same public-domain sources credited in videos/01/CREDITS.md.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, COND, SERIF, SERIF_I } from "./kit";

const Brand: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 30 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: COND, fontWeight: 600, fontSize: size, letterSpacing: "0.22em", color: C.cream, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>
    FOOTNOTE AMERICA <span style={{ color: "#ff3b2f" }}>✱</span>
  </div>
);

const Stamp: React.FC<{ lines: string[]; size: number; rot: number; style?: React.CSSProperties }> = ({ lines, size, rot, style }) => (
  <div style={{ position: "absolute", transform: `rotate(${rot}deg)`, ...style }}>
    <div
      style={{
        border: `${Math.round(size * 0.09)}px solid #e8231a`,
        borderRadius: size * 0.12,
        padding: `${size * 0.1}px ${size * 0.28}px ${size * 0.06}px`,
        fontFamily: COND,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 0.98,
        letterSpacing: "0.02em",
        color: "#e8231a",
        textAlign: "center",
        background: "rgba(20,4,2,0.30)",
        boxShadow: "0 0 0 6px rgba(232,35,26,0.18), 0 20px 60px rgba(0,0,0,0.55)",
        textShadow: "0 0 18px rgba(232,35,26,0.35)",
        // worn-ink texture: a mask of tiny holes
        WebkitMaskImage:
          "radial-gradient(circle at 12% 30%, transparent 0 3px, #000 4px), radial-gradient(circle at 63% 72%, transparent 0 4px, #000 5px), radial-gradient(circle at 81% 18%, transparent 0 2px, #000 3px), radial-gradient(circle at 35% 85%, transparent 0 3px, #000 4px)",
        WebkitMaskComposite: "source-in",
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  </div>
);

/** A · the painting + the stamp */
export const V01ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <Img
      src={staticFile("v01/img/trumbull-hi.jpg")}
      style={{ position: "absolute", maxWidth: "none", width: 3400, left: -1180, top: -540, filter: "saturate(1.25) contrast(1.15) brightness(1.02)" }}
    />
    {/* darken the left for the text, keep the signers bright on the right */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,10,18,0.94) 0%, rgba(8,10,18,0.82) 36%, rgba(8,10,18,0.15) 62%, rgba(8,10,18,0) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 90% at 70% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    <Brand x={90} y={80} />
    <div style={{ position: "absolute", left: 86, top: 200, fontFamily: SERIF, fontSize: 108, lineHeight: 1, color: C.cream, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>
      July 4,
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 250, lineHeight: 0.95, marginTop: 6, letterSpacing: "0.01em" }}>1776</div>
    </div>
    <Stamp lines={["NOT A", "COUNTRY"]} size={150} rot={-9} style={{ left: 70, top: 630 }} />
  </AbsoluteFill>
);

/** B · the king */
export const V01ThumbB: React.FC = () => (
  <AbsoluteFill style={{ background: "#07090f", overflow: "hidden" }}>
    {/* the face, big, on the right; the mezzotint's paper border is cropped away */}
    <div style={{ position: "absolute", left: 760, top: 0, width: 1160, height: 1080, overflow: "hidden" }}>
      <Img
        src={staticFile("v01/img/george3.jpg")}
        style={{ position: "absolute", maxWidth: "none", width: 2000, left: -200, top: -380, filter: "contrast(1.35) brightness(1.05) sepia(0.35) saturate(1.4)" }}
      />
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(90deg, #07090f 0%, #07090f 41.5%, rgba(7,9,15,0.6) 50%, rgba(7,9,15,0) 64%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 80% at 76% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 100%)" }} />
    {/* a red wash from below: menace */}
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(200,30,20,0.35) 0%, rgba(200,30,20,0) 40%)", mixBlendMode: "multiply" }} />
    <Brand x={90} y={80} />
    <div style={{ position: "absolute", left: 86, top: 230, fontFamily: SERIF_I, fontSize: 80, color: C.cream, textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>
      July 4, 1776:
    </div>
    <div style={{ position: "absolute", left: 76, top: 360, fontFamily: COND, fontWeight: 700, fontSize: 400, lineHeight: 0.9, color: "#ff2d1f", letterSpacing: "-0.005em", textShadow: "0 12px 50px rgba(0,0,0,0.9), 0 0 40px rgba(255,45,31,0.25)" }}>
      FREE?
    </div>
    <div style={{ position: "absolute", left: 90, top: 760, fontFamily: SERIF, fontSize: 64, lineHeight: 1.2, color: C.cream, textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>
      Not one country <span style={{ fontFamily: SERIF_I, color: C.cream2 }}>agreed.</span>
    </div>
  </AbsoluteFill>
);
