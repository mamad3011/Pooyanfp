// V04 · Instagram cover 1080×1920 (grid-safe: everything important inside the centre 1080×1440, y 240–1680)
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";

const LAT = "V04CLat", LAT2 = "V04CLat2", FA = "V04CFa";
const h = delayRender("v04 cover fonts");
Promise.all(
  [
    [LAT, "v04/fonts/InterDisplay-BlackItalic.otf"],
    [LAT2, "v04/fonts/InterDisplay-ExtraBoldItalic.otf"],
    [FA, "fonts/Vazirmatn-Black.ttf"],
  ].map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f))),
)
  .then(() => continueRender(h))
  .catch(() => continueRender(h));

const BLUE = "#2E8BFF", RED = "#FF2B3A";
const SH = "0 14px 40px rgba(0,0,0,0.7), 0 3px 8px rgba(0,0,0,0.6)";

export const V04Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#060607", overflow: "hidden" }}>
    {/* the 330i itself, lower half of the frame */}
    <Img src={staticFile("v04/cover-car.jpg")} style={{ position: "absolute", left: -438, top: 720, width: 1956, height: 1100, maxWidth: "none", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 28%, black 82%, transparent 100%)", filter: "contrast(1.12) saturate(1.08) brightness(0.92)" }} />
    {/* red studio glow behind the type (reference: red/black set) */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 38% at 50% 30%, rgba(200,10,25,0.55) 0%, rgba(120,0,12,0.35) 45%, rgba(0,0,0,0) 75%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #060607 0%, rgba(6,6,7,0.92) 26%, rgba(6,6,7,0.55) 42%, rgba(6,6,7,0) 58%, rgba(6,6,7,0) 80%, rgba(6,6,7,0.85) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 38% at 50% 28%, rgba(220,20,35,0.42) 0%, rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
    {/* M stripes, thin, top-left accent */}
    {["#6EB9FF", "#1B4F9C", "#E8222E"].map((c, j) => (
      <div key={j} style={{ position: "absolute", left: 70 + j * 30, top: 250, width: 18, height: 120, background: c, transform: "skewX(-18deg)" }} />
    ))}
    <div style={{ position: "absolute", left: 190, top: 268, fontFamily: LAT2, fontSize: 46, letterSpacing: 10, color: "#fff", textShadow: SH }}>BMW · DECODED</div>
    {/* the hook: 330i, struck through */}
    <div style={{ position: "absolute", left: 540, top: 600, transform: "translate(-50%,-50%)", display: "flex", alignItems: "baseline", gap: 14, direction: "ltr", whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: LAT, fontSize: 360, lineHeight: 1, color: "#fff", textShadow: SH, letterSpacing: -8 }}>3</span>
      <span style={{ fontFamily: LAT, fontSize: 360, lineHeight: 1, color: BLUE, textShadow: `0 0 60px rgba(46,139,255,0.55), ${SH}`, letterSpacing: -8 }}>30</span>
      <span style={{ fontFamily: LAT, fontSize: 360, lineHeight: 1, color: "#fff", textShadow: SH }}>i</span>
    </div>
    {/* pointer to the 30 */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={600} cy={470} r={12} fill="#fff" />
      <polyline points="600,470 700,360 900,360" fill="none" stroke="#fff" strokeWidth={5} />
    </svg>
    <div style={{ position: "absolute", left: 720, top: 296, fontFamily: LAT2, fontSize: 56, color: "#fff", textShadow: SH, direction: "ltr" }}>3.0 L ?</div>
    <div style={{ position: "absolute", left: 150, top: 610, width: 800, height: 26, background: RED, transform: "rotate(-12deg)", borderRadius: 6, boxShadow: "0 0 50px rgba(255,43,58,0.8)" }} />
    {/* Persian headline */}
    <div style={{ position: "absolute", left: 540, top: 800, transform: "translate(-50%,0)", direction: "rtl", whiteSpace: "nowrap", fontFamily: FA, fontSize: 150, lineHeight: 1.1, color: "#fff", textShadow: SH }}>
      سه لیتری <span style={{ color: RED }}>نیست!</span>
    </div>
    <div style={{ position: "absolute", left: 540, top: 1000, transform: "translate(-50%,0)", direction: "rtl", whiteSpace: "nowrap", background: "rgba(8,8,10,0.85)", borderRadius: 14, padding: "10px 34px 18px",
      fontFamily: FA, fontSize: 60, color: "#fff", borderRight: `8px solid ${RED}` }}>
      معنی هر عدد و حرف <span style={{ fontFamily: LAT2, direction: "ltr", unicodeBidi: "isolate" }}>BMW</span>
    </div>
    {/* code chips along the bottom of the safe area */}
    <div style={{ position: "absolute", left: 540, top: 1580, transform: "translate(-50%,0)", display: "flex", gap: 18, direction: "ltr" }}>
      {[["xDrive", BLUE], ["M340i", "#fff"], ["i4", BLUE], ["CSL", RED]].map(([t, c]) => (
        <div key={t} style={{ fontFamily: LAT, fontSize: 52, color: c, background: "rgba(6,6,8,0.78)", border: "2px solid rgba(255,255,255,0.35)", borderRadius: 12, padding: "6px 22px 10px" }}>{t}</div>
      ))}
    </div>
    <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")" }} />
  </AbsoluteFill>
);
