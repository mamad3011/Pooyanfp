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

// V04 · cover v2 — one hero (the M4 Competition badge, official BMW footage) and one question.
export const V04Cover2: React.FC = () => (
  <AbsoluteFill style={{ background: "#03050a", overflow: "hidden" }}>
    {/* same frame, huge and blurred: the blue paint fills the whole cover */}
    <Img src={staticFile("v04/cover-m4.jpg")} style={{ position: "absolute", left: -700, top: 200, width: 2480, height: 1695, maxWidth: "none", filter: "blur(50px) brightness(0.45) saturate(1.2)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #03050a 0%, rgba(3,5,10,0.9) 22%, rgba(3,5,10,0.35) 45%, rgba(3,5,10,0.35) 75%, #03050a 100%)" }} />
    {/* the badge, sharp */}
    <Img src={staticFile("v04/cover-m4.jpg")} style={{ position: "absolute", left: 0, top: 800, width: 1080, height: 738, maxWidth: "none",
      WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 22%, black 78%, transparent 100%)", filter: "contrast(1.08)" }} />
    {/* decode marks on the badge: M · 4 · competition */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {([[262, 1010, 170, 880], [790, 1030, 905, 885], [610, 1440, 720, 1585]] as number[][]).map(([x1, y1, x2, y2], j) => (
        <g key={j}>
          <circle cx={x1} cy={y1} r={11} fill="#fff" />
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={4} />
          <circle cx={x2} cy={y2} r={46} fill={RED} style={{ filter: "drop-shadow(0 0 24px rgba(255,43,58,0.7))" }} />
          <text x={x2} y={y2 + 30} textAnchor="middle" fontFamily={FA} fontSize={88} fill="#fff">؟</text>
        </g>
      ))}
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 40% at 50% 60%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }} />
    {/* the question */}
    <div style={{ position: "absolute", left: 540, top: 300, transform: "translate(-50%,0)", direction: "rtl", textAlign: "center", whiteSpace: "nowrap", textShadow: SH }}>
      <div style={{ fontFamily: FA, fontSize: 118, lineHeight: 1.15, color: "rgba(255,255,255,0.92)" }}>این حروف</div>
      <div style={{ fontFamily: FA, fontSize: 250, lineHeight: 1.05, color: "#fff", marginTop: -6 }}>
        یعنی چی<span style={{ color: RED }}>؟</span>
      </div>
    </div>
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")" }} />
  </AbsoluteFill>
);

// V04 · cover v3 — the reference's recipe: bright lineup on top, huge headline in the middle, red/black hero at the bottom.
// Cars: official BMW press photos (newsroom.bmwgroup.com), cut out with rembg (videos/04/cutout.py).
const Car: React.FC<{ src: string; x: number; y: number; w: number; chip: string; chipX?: number; chipY?: number; shadow?: number }> = ({ src, x, y, w, chip, chipX = 0.5, chipY = -0.02, shadow = 0.5 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ position: "absolute", left: "6%", right: "6%", bottom: -10, height: 46, borderRadius: "50%", background: `rgba(0,0,0,${shadow})`, filter: "blur(16px)" }} />
    <Img src={staticFile(`v04/cover/${src}.png`)} style={{ position: "relative", width: w, maxWidth: "none", display: "block" }} />
    <div style={{ position: "absolute", left: `${chipX * 100}%`, top: `${chipY * 100}%`, transform: chipY > 0.9 ? "translate(-50%,0)" : "translate(-50%,-100%)", fontFamily: LAT, fontSize: 44, color: "#fff", background: "#0c0c0f",
      borderRadius: 10, padding: "2px 18px 6px", whiteSpace: "nowrap", direction: "ltr", boxShadow: "0 6px 18px rgba(0,0,0,0.35)", borderBottom: `5px solid ${RED}` }}>{chip}</div>
  </div>
);

export const V04Cover3: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0a0c", overflow: "hidden" }}>
    {/* bright studio on top */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1000, background: "linear-gradient(180deg, #f6f7f9 0%, #e9ecf0 46%, #d3d8df 47%, #c3c9d1 75%, #a9b0b9 100%)" }} />
    <div style={{ position: "absolute", left: -100, top: 380, width: 1280, height: 120, background: "radial-gradient(ellipse at center, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)" }} />
    {/* M stripes on the wall */}
    <div style={{ position: "absolute", right: 70, top: 150, display: "flex", gap: 12 }}>
      {["#6EB9FF", "#1B4F9C", "#E8222E"].map((c) => <div key={c} style={{ width: 26, height: 130, background: c, transform: "skewX(-18deg)" }} />)}
    </div>
    {/* back row */}
    <Car src="xm" x={10} y={300} w={440} chip="XM" chipX={0.5} />
    <Car src="x6" x={560} y={268} w={500} chip="X6" chipX={0.42} />
    {/* front row */}
    <Car src="i4" x={690} y={545} w={400} chip="i4" chipX={0.55} chipY={1.0} />
    <Car src="s3" x={-40} y={600} w={560} chip="330i" chipX={0.42} chipY={1.0} />
    <Car src="m4y" x={255} y={612} w={600} chip="M4" chipX={0.5} chipY={1.0} shadow={0.6} />
    {/* into the dark */}
    <div style={{ position: "absolute", left: 0, top: 860, width: 1080, height: 220, background: "linear-gradient(180deg, rgba(10,10,12,0) 0%, #0a0a0c 70%)" }} />
    {/* red studio for the hero */}
    <div style={{ position: "absolute", left: -200, top: 1180, width: 1480, height: 760, background: "radial-gradient(ellipse 50% 48% at 50% 55%, rgba(255,30,45,1) 0%, rgba(190,10,24,0.85) 36%, rgba(60,0,6,0.5) 60%, rgba(10,10,12,0) 78%)" }} />
    <Car src="csl" x={70} y={1400} w={940} chip="M4 CSL" chipX={0.55} chipY={0.04} shadow={0.75} />
    {/* headline */}
    <div style={{ position: "absolute", left: 540, top: 905, transform: "translate(-50%,0)", direction: "rtl", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: FA, fontSize: 150, lineHeight: 1.1, color: "#fff", textShadow: SH }}>
        <span style={{ color: RED }}>رمز</span> اسم‌های
      </div>
      <div style={{ fontFamily: LAT, fontSize: 270, lineHeight: 0.95, color: "#fff", letterSpacing: -4, direction: "ltr", textShadow: SH, marginTop: -4 }}>BMW</div>
    </div>
    <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: "overlay", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")" }} />
  </AbsoluteFill>
);
