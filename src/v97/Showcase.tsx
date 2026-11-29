// V97 · Before/After showcase (two windows, ref 7 layout, larger windows) for pitching the edit to the client.
// Before = the raw take at the same 1.1× speed (muted); After = the finished reel with its own mix.
import React from "react";
import { AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

const W = 1080;
export const V97_SHOW_FRAMES = 2127;
const SERIF = "V97sSerif", UI = "V97sInter";
const h = delayRender("v97 showcase fonts");
Promise.all(([[SERIF, "fonts/InstrumentSerif-Italic.ttf"], [UI, "fonts/Inter.ttf"]] as const)
  .map(([f, file]) => new FontFace(f, `url('${staticFile(file)}')`).load().then((x) => document.fonts.add(x))))
  .then(() => continueRender(h)).catch(() => continueRender(h));

const RED = "#FF4A57";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

const AFTER = { x: 372, y: 300, w: 680, h: 1209 };
const BEFORE = { x: 34, y: 640, w: 372, h: 661 };

export const V97Showcase: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const k = easeOut(t / 0.6);
  const float = Math.sin(t * 0.9) * 6;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 60% 42%, #1B1830 0%, #0C0E1A 55%, #05060C 100%)" }}>
      {/* header */}
      <div style={{ position: "absolute", top: 120, left: 0, width: W, textAlign: "center", opacity: k }}>
        <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 22, letterSpacing: 9, color: "rgba(255,255,255,0.6)" }}>
          BEFORE <span style={{ color: RED }}>•</span> AFTER
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 96, lineHeight: 1.1, color: "#F4F1EC", marginTop: 6 }}>
          Reel <span style={{ color: RED }}>Edit</span>
        </div>
      </div>
      {/* before window */}
      <div style={{ position: "absolute", left: BEFORE.x, top: BEFORE.y - 74 + float, fontFamily: SERIF, fontSize: 58, color: "rgba(244,241,236,0.85)" }}>
        <span style={{ fontFamily: UI, fontSize: 18, letterSpacing: 4, color: "rgba(255,255,255,0.45)", verticalAlign: "top", marginRight: 10 }}>01</span>Before
      </div>
      <div style={{ position: "absolute", left: BEFORE.x, top: BEFORE.y + float, width: BEFORE.w, height: BEFORE.h, borderRadius: 30, overflow: "hidden", transform: "rotate(-3deg)", boxShadow: "0 30px 70px rgba(0,0,0,0.6)", border: "1.5px solid rgba(255,255,255,0.14)" }}>
        <OffthreadVideo src={staticFile("v97/before_fast.mp4")} muted style={{ maxWidth: "none", width: BEFORE.w, height: BEFORE.h, objectFit: "cover", filter: "brightness(0.92)" }} />
      </div>
      {/* after window */}
      <div style={{ position: "absolute", left: AFTER.x + 6, top: AFTER.y - 78, fontFamily: SERIF, fontSize: 64, color: "#F4F1EC" }}>
        <span style={{ fontFamily: UI, fontSize: 18, letterSpacing: 4, color: "rgba(255,255,255,0.45)", verticalAlign: "top", marginRight: 10 }}>02</span>After
      </div>
      <div style={{ position: "absolute", left: AFTER.x, top: AFTER.y, width: AFTER.w, height: AFTER.h, borderRadius: 38, overflow: "hidden", boxShadow: `0 0 0 2px rgba(255,255,255,0.22), 0 0 ${60 + 20 * Math.sin(t * 2)}px rgba(255,74,87,0.28), 0 40px 90px rgba(0,0,0,0.65)` }}>
        <OffthreadVideo src={staticFile("v97/after_v3.mp4")} muted style={{ maxWidth: "none", width: AFTER.w, height: AFTER.h }} />
        <div style={{ position: "absolute", left: 22, top: 22, padding: "8px 18px", borderRadius: 30, background: "rgba(10,10,16,0.6)", border: "1px solid rgba(255,255,255,0.2)", fontFamily: UI, fontWeight: 600, fontSize: 18, letterSpacing: 4, color: "#fff" }}>
          <span style={{ color: RED }}>●</span> AFTER
        </div>
      </div>
      {/* footer */}
      <div style={{ position: "absolute", top: 1600, left: 0, width: W, textAlign: "center", opacity: k }}>
        <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 20, letterSpacing: 8, color: "rgba(255,255,255,0.5)" }}>COMMENT</div>
        <div style={{ fontFamily: SERIF, fontSize: 92, lineHeight: 1.1, color: "#F4F1EC" }}>“<span style={{ color: RED }}>Edit</span>”</div>
        <div style={{ fontFamily: UI, fontSize: 26, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>to work together</div>
      </div>
    </AbsoluteFill>
  );
};
