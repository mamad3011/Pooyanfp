// Footnote America · Video 01 · YouTube thumbnail (rendered at 1920×1080, delivered at 1280×720).
// Pairs with the title "America Declared Independence Before It Won It": the title says the claim, the thumbnail shows the
// document and the twist. Text is code (kit rule); the picture is the Declaration itself (engraved facsimile, 1823).
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, Ink, Kicker, Pic, SERIF, SERIF_I } from "./kit";

export const V01Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Pic id="decl" from={[0.63, 0.06, 3.2]} k={0} fw={1920} fh={1080}>
      <Ink x0={0.628} y0={0.024} x1={0.811} y1={0.052} p={1} wash={0.22} />
    </Pic>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,16,28,0) 30%, rgba(10,16,28,0.92) 62%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at 50% 40%, rgba(10,16,28,0) 50%, rgba(10,16,28,0.6) 100%)" }} />
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 80 }}>
      <Kicker size={34} color={C.cream} style={{ letterSpacing: "0.28em" }}>
        Footnote America <span style={{ color: C.red }}>✱</span>
      </Kicker>
      <div style={{ fontFamily: SERIF, fontSize: 170, lineHeight: 1.02, color: C.cream, marginTop: 18, textShadow: "0 8px 40px rgba(0,0,0,0.8)" }}>
        Not a country<span style={{ color: C.red }}>—</span>
        <span style={{ fontFamily: SERIF_I, color: C.red }}>yet</span>
      </div>
    </div>
  </AbsoluteFill>
);
