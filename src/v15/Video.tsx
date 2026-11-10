// V15 · «لاستیکت تاریخ انقضا داره» — Black Garage, series «عدد و رقم». VO: owner's Aran read (public/v15/vo.wav, paced).
// Real Wikimedia Commons photos with 3D camera moves for the real-world beats; code-built 3D tyre / timeline / calendar for the numbers.
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";

export const V15_FPS = 30;
export const V15_DUR = 52.3;
export const V15_FRAMES = Math.round(V15_DUR * V15_FPS);
export const V15_LOOK = [0.05, 0.6, 1.5, 2.3, 3.0, 4.2, 6.3, 8.3, 8.9, 10.2, 11.6, 13.3, 15.6, 16.8, 18.0, 19.4, 21.3, 22.2, 23.6, 25.2, 26.4, 27.6, 29.3, 31.9, 33.6, 34.5, 36.2, 37.8, 39.4, 40.5, 42.5, 44.3, 46.0, 47.4, 48.8, 50.4, 52.0];

export const LAT = "V15Lat", FA = "V15Fa", FAB = "V15FaB";
const fh = delayRender("v15 fonts");
Promise.all(
  [[LAT, "v04/fonts/InterDisplay-BlackItalic.otf"], [FA, "fonts/Vazirmatn-Black.ttf"], [FAB, "fonts/Vazirmatn-Bold.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)).catch(() => null),
  ),
).then(() => continueRender(fh));

export const C = { ink: "#F4F1EA", red: "#E3262C", dim: "rgba(244,241,234,0.62)", bg: "#0B0B0C", green: "#3DDC84", amber: "#FFB020" };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const img = (n: string) => staticFile(`v15/img/${n}.jpg`);

// ───────────────────────── shots ─────────────────────────
type Move = { s0: number; s1: number; rx0?: number; rx1?: number; ry0: number; ry1: number; x0?: number; x1?: number; y0?: number; y1?: number; pos?: string };
type Shot = { a: number; b: number; kind: "photo" | "gfx"; src?: string; mv?: Move; enter: "punch" | "whipL" | "whipR" | "zoom" | "cut" | "flash"; grade?: string };
const SHOTS: Shot[] = [
  { a: 0.0, b: 1.1, kind: "photo", src: "a_tire", enter: "cut", mv: { s0: 1.45, s1: 1.12, ry0: -14, ry1: -4, x0: 60, x1: 0, pos: "50% 55%" } },
  { a: 1.1, b: 1.62, kind: "photo", src: "b_milk", enter: "whipL", mv: { s0: 1.05, s1: 1.2, ry0: 8, ry1: 2, pos: "50% 50%" } },
  { a: 1.62, b: 2.0, kind: "photo", src: "b_exp", enter: "whipR", mv: { s0: 1.3, s1: 1.5, ry0: -6, ry1: 0, pos: "30% 18%" } },
  { a: 2.0, b: 3.45, kind: "photo", src: "c_wall", enter: "flash", mv: { s0: 1.25, s1: 1.05, ry0: 0, ry1: -6, rx0: 6, rx1: 0, pos: "50% 50%" } },
  { a: 3.45, b: 5.7, kind: "photo", src: "d_spin", enter: "whipR", mv: { s0: 1.1, s1: 1.3, ry0: 16, ry1: -10, pos: "50% 50%" }, grade: "brightness(0.95) contrast(1.15) saturate(0.9)" },
  { a: 5.7, b: 7.55, kind: "gfx", enter: "zoom" },
  { a: 7.55, b: 9.75, kind: "photo", src: "f_uncle", enter: "whipL", mv: { s0: 1.08, s1: 1.2, ry0: -6, ry1: 4, pos: "50% 60%" } },
  { a: 9.75, b: 12.35, kind: "photo", src: "f_uncle", enter: "punch", mv: { s0: 1.3, s1: 1.42, ry0: 4, ry1: -2, y0: -40, y1: -20, pos: "50% 70%" } },
  { a: 12.35, b: 14.65, kind: "photo", src: "h_old", enter: "whipR", mv: { s0: 1.25, s1: 1.05, ry0: 10, ry1: 0, pos: "50% 50%" } },
  { a: 14.65, b: 17.4, kind: "gfx", enter: "zoom" },
  { a: 17.4, b: 18.6, kind: "photo", src: "j_eraser", enter: "whipL", mv: { s0: 1.05, s1: 1.25, ry0: -8, ry1: 0, pos: "50% 50%" } },
  { a: 18.6, b: 20.25, kind: "photo", src: "k_crack", enter: "flash", mv: { s0: 1.35, s1: 1.1, ry0: 6, ry1: -4, pos: "50% 50%" } },
  { a: 20.25, b: 22.65, kind: "photo", src: "l_dot", enter: "whipR", mv: { s0: 0.95, s1: 1.12, ry0: -12, ry1: 6, rx0: 8, rx1: 2, pos: "50% 50%" } },
  { a: 22.65, b: 26.75, kind: "gfx", enter: "zoom" },
  { a: 26.75, b: 28.45, kind: "gfx", enter: "punch" },
  { a: 28.45, b: 30.4, kind: "gfx", enter: "whipL" },
  { a: 30.4, b: 35.2, kind: "gfx", enter: "zoom" },
  { a: 35.2, b: 36.9, kind: "photo", src: "p_shelf", enter: "flash", mv: { s0: 1.2, s1: 1.05, ry0: -14, ry1: 2, x0: 80, x1: -40, pos: "50% 50%" }, grade: "brightness(0.8) contrast(1.15) saturate(0.75) sepia(0.15)" },
  { a: 36.9, b: 38.65, kind: "photo", src: "p_shop", enter: "whipR", mv: { s0: 1.1, s1: 1.32, ry0: 8, ry1: -2, pos: "50% 50%" }, grade: "brightness(0.82) contrast(1.15) saturate(0.75) sepia(0.12)" },
  { a: 38.65, b: 41.3, kind: "gfx", enter: "punch" },
  { a: 41.3, b: 43.7, kind: "gfx", enter: "cut" },
  { a: 43.7, b: 44.95, kind: "gfx", enter: "flash" },
  { a: 44.95, b: 48.0, kind: "gfx", enter: "zoom" },
  { a: 48.0, b: 51.5, kind: "gfx", enter: "whipL" },
  { a: 51.5, b: 52.4, kind: "photo", src: "a_tire", enter: "flash", mv: { s0: 1.6, s1: 1.45, ry0: -18, ry1: -14, x0: 90, x1: 60, pos: "50% 55%" } },
];
const shotAt = (T: number) => SHOTS.findIndex((s) => T >= s.a && T < s.b);

// ───────────────────────── atoms ─────────────────────────
const Photo: React.FC<{ s: Shot; T: number }> = ({ s, T }) => {
  const k = clamp((T - s.a) / (s.b - s.a));
  const e = outQ(k) * 0.35 + k * 0.65; // fast start, keeps drifting (never static)
  const m = s.mv!;
  const sc = lerp(m.s0, m.s1, e), ry = lerp(m.ry0, m.ry1, e), rx = lerp(m.rx0 ?? 0, m.rx1 ?? 0, e);
  const x = lerp(m.x0 ?? 0, m.x1 ?? 0, e), y = lerp(m.y0 ?? 0, m.y1 ?? 0, e);
  const sweep = lerp(-60, 160, k);
  return (
    <AbsoluteFill style={{ background: "#000", perspective: 1400, overflow: "hidden" }}>
      {/* blurred plate behind, so 3D tilts never show black edges */}
      <Img src={img(s.src!)} style={{ position: "absolute", inset: -80, width: 1240, height: 2080, objectFit: "cover", filter: "blur(40px) brightness(0.45)" }} />
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`, transformStyle: "preserve-3d" }}>
        <Img src={img(s.src!)} style={{ width: 1080, height: 1920, objectFit: "cover", objectPosition: m.pos ?? "50% 50%", filter: s.grade ?? "contrast(1.12) saturate(1.05) brightness(0.9)" }} />
        {/* moving light sweep across the surface */}
        <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${sweep - 30}%, rgba(255,255,255,0.13) ${sweep}%, transparent ${sweep + 30}%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Head: React.FC<{ T: number; at: number; text: React.ReactNode; y?: number; size?: number; color?: string; out?: number; sub?: React.ReactNode }> = ({ T, at, text, y = 300, size = 104, color = C.ink, out = 99, sub }) => {
  if (T < at || T > out + 0.2) return null;
  const k = outB(p(T, at, 0.28)), o = p(T, at, 0.12) * (1 - p(T, out, 0.18));
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, textAlign: "center", direction: "rtl", opacity: o, transform: `translateY(${(1 - k) * 60}px) scale(${lerp(0.86, 1, k)})` }}>
      <div style={{ fontFamily: FA, fontSize: size, lineHeight: 1.15, color, textShadow: "0 10px 40px rgba(0,0,0,0.9), 0 2px 6px rgba(0,0,0,0.8)" }}>{text}</div>
      {sub ? <div style={{ fontFamily: FAB, fontSize: size * 0.42, color: C.dim, marginTop: 14, textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>{sub}</div> : null}
    </div>
  );
};

export const Red: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.red }}>{children}</span>;

// red marker circle that draws itself
export const Marker: React.FC<{ T: number; at: number; cx: number; cy: number; rx: number; ry: number; rot?: number; dur?: number }> = ({ T, at, cx, cy, rx, ry, rot = -6, dur = 0.45 }) => {
  if (T < at) return null;
  const k = outQ(p(T, at, dur)), L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.12;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill="none" stroke={C.red} strokeWidth={13} strokeLinecap="round"
        strokeDasharray={L} strokeDashoffset={L * (1 - k)} style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }} />
    </svg>
  );
};

// rubber stamp slam
const Stamp: React.FC<{ T: number; at: number; text: string; sub?: string; x?: number; y?: number; rot?: number; size?: number }> = ({ T, at, text, sub, x = 540, y = 960, rot = -12, size = 120 }) => {
  if (T < at) return null;
  const k = p(T, at, 0.14), sc = lerp(2.4, 1, outQ(k));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: clamp(k * 3) }}>
      <div style={{ border: `12px solid ${C.red}`, borderRadius: 26, padding: "10px 46px 18px", color: C.red, fontFamily: FA, fontSize: size, direction: "rtl", textAlign: "center", lineHeight: 1.1,
        background: "rgba(227,38,44,0.08)", boxShadow: "0 0 0 4px rgba(227,38,44,0.25) inset", textShadow: "0 0 1px rgba(0,0,0,0.4)", mixBlendMode: "normal", whiteSpace: "nowrap" }}>
        {text}
        {sub ? <div style={{ fontFamily: LAT, fontSize: size * 0.42, letterSpacing: 8 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

// impact rings (kick)
const Rings: React.FC<{ T: number; at: number; x: number; y: number }> = ({ T, at, x, y }) => {
  if (T < at || T > at + 0.6) return null;
  const k = p(T, at, 0.6);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[0, 0.12, 0.24].map((d, i) => { const kk = clamp((k - d) / 0.7); return kk > 0 ? <circle key={i} cx={x} cy={y} r={40 + kk * 380} fill="none" stroke={C.ink} strokeOpacity={(1 - kk) * 0.8} strokeWidth={14 * (1 - kk) + 2} /> : null; })}
    </svg>
  );
};

// ── 3D tyre (code-built): tread, sidewall with embossed DOT code, alloy rim, light sweep
export const Tire: React.FC<{ T: number; code: string; hi?: number; rot?: number; ry?: number; rx?: number; scale?: number; x?: number; y?: number; glow?: string; old?: number }> = ({ T, code, hi = 0, rot = 0, ry = -22, rx = 8, scale = 1, x = 540, y = 960, glow = C.red, old = 0 }) => {
  const id = `t${code}`;
  const sweep = (T * 40) % 360;
  const pre = "DOT  4B  3X  KLM  ";
  return (
    <div style={{ position: "absolute", left: x - 520, top: y - 520, width: 1040, height: 1040, perspective: 1600 }}>
      <div style={{ width: 1040, height: 1040, transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`, transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 1000 1000" width={1040} height={1040} style={{ overflow: "visible" }}>
          <defs>
            <radialGradient id={`${id}rub`} cx="45%" cy="40%" r="60%"><stop offset="0" stopColor={old ? "#34302c" : "#2a2a2d"} /><stop offset="0.7" stopColor="#151517" /><stop offset="1" stopColor="#070708" /></radialGradient>
            <radialGradient id={`${id}rim`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#f2f2f2" /><stop offset="0.45" stopColor="#9a9da3" /><stop offset="1" stopColor="#2b2d31" /></radialGradient>
            <linearGradient id={`${id}sw`} gradientTransform={`rotate(${sweep})`}><stop offset="0.3" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.16" /><stop offset="0.7" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <filter id={`${id}emb`}><feDropShadow dx="-2" dy="-2" stdDeviation="0.6" floodColor="#6a6a70" floodOpacity="0.9" /><feDropShadow dx="2.5" dy="2.5" stdDeviation="0.8" floodColor="#000" floodOpacity="1" /></filter>
            <path id={`${id}arc`} d="M 130,500 A 370,370 0 1,1 870,500 A 370,370 0 1,1 130,500" />
            <path id={`${id}arc2`} d="M 175,500 A 325,325 0 1,0 825,500" />
          </defs>
          <g transform={`rotate(${rot} 500 500)`}>
            <circle cx={500} cy={500} r={490} fill="#0b0b0c" />
            <circle cx={500} cy={500} r={470} fill="none" stroke="#1d1d20" strokeWidth={42} strokeDasharray="22 14" />
            <circle cx={500} cy={500} r={445} fill={`url(#${id}rub)`} />
            {/* fine sidewall ribs */}
            {[300, 312, 432, 440].map((r) => <circle key={r} cx={500} cy={500} r={r} fill="none" stroke="#2e2e33" strokeWidth={2} />)}
            {/* age cracks */}
            {old ? Array.from({ length: 26 }).map((_, i) => { const a = (i / 26) * Math.PI * 2 + random(`c${i}`) * 0.2, r0 = 330 + random(`r${i}`) * 60; const L = 20 + random(`l${i}`) * 40;
              return <path key={i} d={`M ${500 + r0 * Math.cos(a)} ${500 + r0 * Math.sin(a)} l ${L * Math.cos(a + 1.3)} ${L * Math.sin(a + 1.3)} l ${L * 0.6 * Math.cos(a + 0.6)} ${L * 0.6 * Math.sin(a + 0.6)}`} stroke="#000" strokeOpacity={old} strokeWidth={3} fill="none" />; }) : null}
            <text fontFamily={LAT} fontSize={50} letterSpacing={6} fill="#46464c" filter={`url(#${id}emb)`}>
              <textPath href={`#${id}arc`} startOffset="25%" textAnchor="middle">
                {pre}
                <tspan fill={hi ? glow : "#46464c"} style={{ filter: hi ? `drop-shadow(0 0 ${10 * hi}px ${glow})` : undefined }}>{code}</tspan>
              </textPath>
            </text>
            <text fontFamily={LAT} fontSize={34} letterSpacing={10} fill="#29292d" filter={`url(#${id}emb)`}>
              <textPath href={`#${id}arc2`} startOffset="50%" textAnchor="middle">BLACK GARAGE · 205/55 R16 91V</textPath>
            </text>
            {/* alloy rim */}
            <circle cx={500} cy={500} r={288} fill={`url(#${id}rim)`} />
            <circle cx={500} cy={500} r={250} fill="#17181b" />
            {Array.from({ length: 5 }).map((_, i) => (
              <path key={i} transform={`rotate(${i * 72} 500 500)`} d="M 470 470 L 452 262 Q 500 245 548 262 L 530 470 Z" fill={`url(#${id}rim)`} stroke="#555" strokeWidth={2} />
            ))}
            <circle cx={500} cy={500} r={70} fill={`url(#${id}rim)`} stroke="#333" strokeWidth={4} />
            <circle cx={500} cy={500} r={22} fill="#111" />
          </g>
          <circle cx={500} cy={500} r={490} fill={`url(#${id}sw)`} />
        </svg>
      </div>
    </div>
  );
};

export const Bg: React.FC<{ T: number; tint?: string }> = ({ T, tint = "rgba(227,38,44,0.10)" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${45 + Math.sin(T * 0.8) * 6}%, #1d1d21 0%, #0b0b0c 70%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 35% at ${50 + Math.sin(T * 0.6) * 20}% 85%, ${tint}, transparent 70%)` }} />
    {/* asphalt-ish grain lines */}
    <AbsoluteFill style={{ opacity: 0.06, backgroundImage: "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 7px)" }} />
  </AbsoluteFill>
);

// ───────────────────────── graphic scenes ─────────────────────────
const Gfx: React.FC<{ i: number; T: number }> = ({ i, T }) => {
  const s = SHOTS[i];
  const k = clamp((T - s.a) / (s.b - s.a));
  switch (s.a) {
    case 5.7: { // quiz promise
      const ring = p(T, 5.9, 1.4);
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="0318" rot={T * 40} ry={lerp(-30, -10, k)} scale={lerp(0.9, 1.0, k)} y={1050} />
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.45)" }} />
        <div style={{ position: "absolute", left: 540, top: 1000, transform: `translate(-50%,-50%) scale(${outB(p(T, 5.8, 0.3))})` }}>
          <svg width={420} height={420}><circle cx={210} cy={210} r={180} fill="rgba(11,11,12,0.8)" stroke="#333" strokeWidth={18} />
            <circle cx={210} cy={210} r={180} fill="none" stroke={C.red} strokeWidth={18} strokeDasharray={1131} strokeDashoffset={1131 * (1 - ring)} transform="rotate(-90 210 210)" strokeLinecap="round" />
            <text x={210} y={250} textAnchor="middle" fontFamily={LAT} fontSize={120} fill={C.ink}>?</text></svg>
        </div>
        <Head T={T} at={5.76} text={<>آخرِ ویدیو: <Red>امتحان</Red></>} y={330} />
      </AbsoluteFill>);
    }
    case 14.65: { // years vs km
      const yr = Math.min(2026, 2019 + Math.floor(p(T, 15.2, 1.1) * 7.99));
      const flip = ((T - 15.2) * 7 / 1.1) % 1;
      const x2 = p(T, 16.44, 0.25);
      return (<AbsoluteFill><Bg T={T} />
        <div style={{ position: "absolute", left: 140, right: 140, top: 520, height: 470, perspective: 1200 }}>
          <div style={{ transform: `rotateY(${lerp(-18, 10, k)}deg) rotateX(6deg)`, background: "linear-gradient(180deg,#f4f1ea,#d9d4c8)", borderRadius: 34, height: "100%", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", overflow: "hidden" }}>
            <div style={{ background: C.red, height: 110, color: "#fff", fontFamily: FA, fontSize: 62, textAlign: "center", lineHeight: "110px", direction: "rtl" }}>سال</div>
            <div style={{ fontFamily: LAT, fontSize: 250, color: "#141414", textAlign: "center", lineHeight: "340px", transform: `rotateX(${T > 15.2 && yr < 2026 ? flip * 70 : 0}deg)` }}>{yr}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 140, right: 140, top: 1090, height: 220, perspective: 1200, opacity: p(T, 16.2, 0.2) }}>
          <div style={{ transform: `rotateY(${lerp(14, -6, k)}deg)`, background: "#111", border: "4px solid #333", borderRadius: 24, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            {"012400".split("").map((d, j) => <div key={j} style={{ width: 92, height: 150, background: "#1e1e1e", borderRadius: 10, color: C.ink, fontFamily: LAT, fontSize: 110, textAlign: "center", lineHeight: "150px" }}>{d}</div>)}
            <div style={{ color: C.dim, fontFamily: LAT, fontSize: 44, marginLeft: 12 }}>km</div>
          </div>
          {x2 > 0 ? <svg width={800} height={220} style={{ position: "absolute", inset: 0 }}><path d="M 40 30 L 760 190" stroke={C.red} strokeWidth={22} strokeLinecap="round" strokeDasharray={740} strokeDashoffset={740 * (1 - x2)} /></svg> : null}
        </div>
        <Head T={T} at={14.72} text={<>با <Red>سال</Red> پیر می‌شه</>} y={300} size={96} />
        <Head T={T} at={16.44} text={<>نه با کیلومتر</>} y={1380} size={84} color={C.dim} />
      </AbsoluteFill>);
    }
    case 22.65: { // tyre: the 4 digits fly out, split into week / year
      const fly = outQ(p(T, 23.12, 0.5));
      const split = outQ(p(T, 24.6, 0.35));
      const yrHi = p(T, 26.0, 0.3);
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="2321" hi={p(T, 23.0, 0.3)} rot={lerp(-38, -30, k)} ry={lerp(-34, -18, k)} rx={10} scale={lerp(1.35, 1.6, k)} x={lerp(600, 560, k)} y={1180} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.92) 0%, rgba(11,11,12,0.55) 40%, transparent 62%)" }} />
        {fly > 0 ? (
          <div style={{ position: "absolute", top: lerp(900, 430, fly), left: 0, right: 0, display: "flex", justifyContent: "center", gap: lerp(0, 90, split), transform: `scale(${lerp(0.4, 1, fly)})`, opacity: fly }}>
            {["23", "21"].map((g, j) => (
              <div key={g} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: LAT, fontSize: 250, color: j === 1 && yrHi > 0 ? C.red : j === 0 && split > 0 && yrHi === 0 ? C.red : C.ink, lineHeight: 1, textShadow: "0 20px 50px rgba(0,0,0,0.9)" }}>{g}</div>
                <div style={{ height: 14, background: C.ink, margin: "10px 20px 0", transform: `scaleX(${j === 0 ? split : yrHi})`, borderRadius: 7 }} />
                <div style={{ fontFamily: FA, fontSize: 70, color: C.ink, opacity: j === 0 ? split : yrHi, direction: "rtl", marginTop: 12 }}>{j === 0 ? "هفته" : "سال"}</div>
              </div>
            ))}
          </div>
        ) : null}
        <Head T={T} at={22.72} out={23.1} text={<>چهار عددِ آخر</>} y={330} />
      </AbsoluteFill>);
    }
    case 26.75: { // counting the digits
      const ds = ["2", "3", "2", "1"], ts = [26.84, 27.16, 27.56, 27.94];
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="2321" hi={1} rot={T * 6} ry={-20} scale={0.9} y={1300} />
        <AbsoluteFill style={{ background: "rgba(11,11,12,0.55)" }} />
        <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, direction: "ltr" }}>
          {ds.map((d, j) => { const kk = p(T, ts[j], 0.18); return (
            <div key={j} style={{ width: 200, height: 290, borderRadius: 28, background: kk > 0 ? (j < 2 ? "#1d1d21" : C.red) : "#151517", border: "4px solid #333", fontFamily: LAT, fontSize: 210, color: C.ink, textAlign: "center", lineHeight: "290px",
              transform: `translateY(${(1 - outB(kk)) * -120}px) scale(${lerp(1.4, 1, outQ(kk))})`, opacity: clamp(kk * 4) }}>{d}</div>); })}
        </div>
        <Head T={T} at={26.84} text={<>هفته‌ی ۲۳ · <Red>سالِ ۲۱</Red></>} y={1000} size={84} />
      </AbsoluteFill>);
    }
    case 28.45: { // 52-week calendar, week 23 lights, 2021
      return (<AbsoluteFill><Bg T={T} />
        <div style={{ position: "absolute", left: 90, right: 90, top: 640, perspective: 1300 }}>
          <div style={{ transform: `rotateX(${lerp(28, 14, k)}deg) rotateY(${lerp(-10, 8, k)}deg) scale(${lerp(0.95, 1.05, k)})`, display: "grid", gridTemplateColumns: "repeat(13, 1fr)", gap: 10, direction: "ltr" }}>
            {Array.from({ length: 52 }).map((_, j) => { const on = j + 1 === 23, lit = p(T, 28.5 + j * 0.008, 0.1);
              return <div key={j} style={{ height: 74, borderRadius: 10, background: on && T > 28.75 ? C.red : `rgba(244,241,234,${0.08 + lit * 0.06})`, color: on ? "#fff" : C.dim, fontFamily: LAT, fontSize: 26, textAlign: "center", lineHeight: "74px",
                transform: on ? `translateZ(${T > 28.75 ? 60 : 0}px) scale(${on && T > 28.75 ? lerp(1.6, 1.25, p(T, 28.75, 0.3)) : 1})` : undefined, boxShadow: on && T > 28.75 ? `0 0 40px ${C.red}` : undefined }}>{j + 1}</div>; })}
          </div>
        </div>
        <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 260, color: C.ink, opacity: p(T, 28.95, 0.15), transform: `scale(${lerp(1.5, 1, outQ(p(T, 28.95, 0.25)))})`, textShadow: "0 20px 60px rgba(0,0,0,0.9)" }}>2021</div>
        <Head T={T} at={28.5} text={<>هفته‌ی <Red>۲۳</Red></>} y={360} size={96} />
      </AbsoluteFill>);
    }
    case 30.4: { // 0–10 year bar: 6 (Mercedes, Ford) → 10 (Michelin) → stamp
      const fill = T < 31.64 ? lerp(0, 6, outQ(p(T, 30.5, 1.14))) : T < 33.3 ? lerp(6, 10, outQ(p(T, 32.6, 0.7))) : 10;
      const W = 860;
      const col = fill < 5 ? C.green : fill < 6 ? C.amber : fill < 10 ? "#FF7A1A" : C.red;
      const cam = lerp(-16, 10, k);
      return (<AbsoluteFill><Bg T={T} tint={fill >= 6 ? "rgba(227,38,44,0.18)" : "rgba(61,220,132,0.10)"} />
        <div style={{ position: "absolute", left: 110, top: 860, width: W, perspective: 1400 }}>
          <div style={{ transform: `rotateY(${cam}deg) rotateX(12deg) scale(${lerp(1.05, 1.12, k)})`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "relative", height: 120, background: "#1a1a1d", borderRadius: 60, border: "4px solid #2c2c31", overflow: "hidden", direction: "ltr" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 10}%`, background: `linear-gradient(90deg, ${C.green}, ${fill > 5 ? C.amber : C.green} 55%, ${col})`, boxShadow: `0 0 40px ${col}` }} />
            </div>
            <div style={{ position: "relative", height: 70, direction: "ltr" }}>
              {Array.from({ length: 11 }).map((_, j) => <div key={j} style={{ position: "absolute", left: `${j * 10}%`, transform: "translateX(-50%)", top: 14, fontFamily: LAT, fontSize: 40, color: j <= fill ? C.ink : "#555" }}>{j}</div>)}
            </div>
            {/* 6-year flag */}
            {T > 31.6 ? <div style={{ position: "absolute", left: "60%", bottom: 210, transform: `translateX(-50%) scale(${outB(p(T, 31.6, 0.3))})`, textAlign: "center" }}>
              <div style={{ fontFamily: FA, fontSize: 56, color: C.ink, whiteSpace: "nowrap", direction: "rtl" }}>مرسدس · فورد</div>
              <div style={{ fontFamily: LAT, fontSize: 120, color: C.amber, lineHeight: 1 }}>6</div>
              <div style={{ width: 6, height: 80, background: C.amber, margin: "0 auto" }} /></div> : null}
            {T > 33.25 ? <div style={{ position: "absolute", left: "100%", top: 200, transform: `translateX(-92%) scale(${outB(p(T, 33.25, 0.3))})`, textAlign: "center" }}>
              <div style={{ width: 6, height: 80, background: C.red, margin: "0 auto" }} />
              <div style={{ fontFamily: LAT, fontSize: 120, color: C.red, lineHeight: 1 }}>10</div>
              <div style={{ fontFamily: FA, fontSize: 56, color: C.ink, whiteSpace: "nowrap" }}>میشلن</div><div style={{ fontFamily: LAT, fontSize: 30, letterSpacing: 6, color: C.dim }}>MICHELIN</div></div> : null}
          </div>
        </div>
        <Head T={T} at={30.48} out={32.5} text={<>چند سالگی یعنی <Red>خطر</Red>؟</>} y={330} size={92} />
        <Head T={T} at={32.58} text={<>هر چقدرم آجش نو باشه</>} y={330} size={80} color={C.dim} />
        <Stamp T={T} at={34.3} text="تمام" sub="EXPIRED" x={540} y={1500} rot={-10} size={150} />
      </AbsoluteFill>);
    }
    case 38.65: { // new money, old tyre
      const n = 9;
      return (<AbsoluteFill><Bg T={T} tint="rgba(61,220,132,0.12)" />
        {Array.from({ length: n }).map((_, j) => { const t0 = 38.72 + j * 0.07, kk = outQ(p(T, t0, 0.5)); if (kk <= 0) return null;
          return <div key={j} style={{ position: "absolute", left: 210 + (j % 3) * 70, top: lerp(-400, 700 + j * 14, kk), width: 520, height: 250, borderRadius: 18, background: "linear-gradient(135deg,#2f7d52,#1d5236)", border: "5px solid #8fd9ae",
            transform: `rotate(${(random(`m${j}`) - 0.5) * 30}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA, fontSize: 70, color: "#cff5df", direction: "rtl" }}>تومن</div>; })}
        {T > 39.85 ? <Tire T={T} code="4824" old={1} rot={T * 10} ry={-26} scale={lerp(0.2, 0.62, outB(p(T, 39.85, 0.4)))} y={1330} /> : null}
        <Head T={T} at={38.72} text={<>پولِ <span style={{ color: C.green }}>نو</span> می‌دی…</>} y={260} size={100} />
        <Head T={T} at={39.9} text={<>لاستیکِ <Red>کهنه</Red> می‌بری</>} y={1650} size={92} />
      </AbsoluteFill>);
    }
    case 41.3: { // don't judge by the kick
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="2321" rot={T * 8} ry={lerp(-10, -26, k)} scale={0.95} y={1150} />
        <AbsoluteFill style={{ background: "rgba(11,11,12,0.6)" }} />
        <Head T={T} at={41.58} text={<>با <span style={{ position: "relative" }}>لگد<span style={{ position: "absolute", left: -10, right: -10, top: "55%", height: 16, background: C.red, borderRadius: 8, transform: `scaleX(${outQ(p(T, 42.4, 0.3))})`, transformOrigin: "right" }} /></span> قضاوت نکن</>} y={820} size={120} />
      </AbsoluteFill>);
    }
    case 43.7: { // with its date.
      const u = outQ(p(T, 44.15, 0.4));
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="2321" hi={p(T, 43.8, 0.3)} rot={-30} ry={lerp(-26, -20, k)} scale={1.25} y={1250} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.9) 0%, rgba(11,11,12,0.3) 55%, transparent)" }} />
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", direction: "rtl", transform: `scale(${lerp(1.3, 1, outQ(p(T, 43.82, 0.3)))})`, opacity: p(T, 43.82, 0.1) }}>
          <span style={{ fontFamily: FA, fontSize: 150, color: C.ink, position: "relative", textShadow: "0 16px 50px rgba(0,0,0,0.9)" }}>با <Red>تاریخش</Red>.
            <svg width={560} height={60} style={{ position: "absolute", left: 30, bottom: -36 }}><path d="M 10 40 Q 280 6 550 30" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={560} strokeDashoffset={560 * (1 - u)} /></svg>
          </span>
        </div>
      </AbsoluteFill>);
    }
    case 44.95: { // quiz: 0318
      const ts = [45.68, 46.28, 46.82, 47.26];
      const hi = p(T, 47.3, 0.3);
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="0318" hi={hi} rot={lerp(-60, -32, outQ(k))} ry={lerp(-30, -16, k)} rx={10} scale={lerp(1.1, 1.45, k)} y={1250} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.92) 0%, rgba(11,11,12,0.4) 50%, transparent 70%)" }} />
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, direction: "ltr" }}>
          {"0318".split("").map((d, j) => { const kk = p(T, ts[j], 0.16); return (
            <div key={j} style={{ width: 190, height: 270, borderRadius: 26, background: "#18181b", border: `5px solid ${kk > 0 ? C.red : "#333"}`, fontFamily: LAT, fontSize: 200, color: C.ink, textAlign: "center", lineHeight: "270px",
              transform: `scale(${lerp(1.6, 1, outQ(kk))})`, opacity: clamp(kk * 4) }}>{d}</div>); })}
        </div>
        <Marker T={T} at={47.45} cx={540} cy={695} rx={470} ry={185} rot={-4} />
        <Head T={T} at={45.06} text={<><Red>امتحان</Red>: این لاستیک</>} y={330} size={96} />
      </AbsoluteFill>);
    }
    case 48.0: { // CTA
      const tick = 1 - p(T, 48.1, 3.2);
      return (<AbsoluteFill><Bg T={T} />
        <Tire T={T} code="0318" hi={1} rot={T * 12} ry={-24} scale={0.75} y={1180} />
        <AbsoluteFill style={{ background: "rgba(11,11,12,0.55)" }} />
        <Head T={T} at={48.06} text={<>می‌شه باهاش رفت <Red>مسافرت</Red>؟</>} y={300} size={92} />
        <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 130, color: C.ink, letterSpacing: 18, opacity: p(T, 48.1, 0.2) }}>0318</div>
        <div style={{ position: "absolute", left: 140, right: 140, top: 830, height: 16, background: "#2a2a2e", borderRadius: 8, overflow: "hidden" }}><div style={{ width: `${tick * 100}%`, height: "100%", background: C.red }} /></div>
        <div style={{ position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center", opacity: p(T, 49.56, 0.2), transform: `translateY(${(1 - outB(p(T, 49.56, 0.3))) * 40}px)` }}>
          <div style={{ fontFamily: FA, fontSize: 80, color: C.ink, direction: "rtl", textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>جوابتو کامنت کن ↓</div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 26 }}>
            <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
            <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.dim }}>BLACK GARAGE</div>
          </div>
        </div>
      </AbsoluteFill>);
    }
  }
  return null;
};

// overlays on photo shots
const PhotoFx: React.FC<{ i: number; T: number }> = ({ i, T }) => {
  const s = SHOTS[i];
  switch (s.a) {
    case 0.0: return <Head T={T} at={-1} text={<>لاستیکت…</>} y={330} size={110} />;
    case 1.1: return <Head T={T} at={1.12} text={<>مثلِ <Red>شیر</Red></>} y={330} size={120} />;
    case 2.0: return (<><Head T={T} at={2.05} text={<>تاریخِ انقضا داره</>} y={300} size={100} /><Stamp T={T} at={2.36} text="انقضا" sub="EXP" x={540} y={1060} rot={-14} size={210} /></>);
    case 3.45: { // flashlight hunting across the sidewall
      const lx = 540 + Math.sin((T - 3.45) * 3.2) * 300, ly = 1000 + Math.cos((T - 3.45) * 2.3) * 260;
      return (<><AbsoluteFill style={{ background: `radial-gradient(circle 360px at ${lx}px ${ly}px, transparent 0%, rgba(0,0,0,0.15) 55%, rgba(0,0,0,0.7) 100%)` }} />
        <Head T={T} at={4.5} text={<>کجاش <Red>نوشته</Red>؟</>} y={330} size={120} /></>);
    }
    case 7.55: return (<><Head T={T} at={7.6} text={<>تستِ لاستیک، به روشِ <Red>عمو</Red></>} y={300} size={86} /><Rings T={T} at={8.66} x={560} y={1200} /><Head T={T} at={8.66} out={9.6} text={<>تَق!</>} y={1250} size={150} /></>);
    case 9.75: return (<><Rings T={T} at={9.92} x={560} y={1200} />
      <Head T={T} at={9.92} out={10.9} text={<>دَنگ!</>} y={1250} size={170} />
      {T > 11.3 ? <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.ink, color: "#111", fontFamily: FA, fontSize: 110, padding: "16px 60px 30px", borderRadius: 60, transform: `scale(${outB(p(T, 11.3, 0.3))}) rotate(-3deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>«سالمه.»</div></div> : null}</>);
    case 12.35: return <Head T={T} at={12.4} text={<>از <Red>نوه‌ش</Red> بزرگ‌تره</>} y={330} size={104} />;
    case 17.4: return <Head T={T} at={17.46} text={<>مثلِ پاک‌کنِ <Red>کهنه</Red></>} y={330} size={100} />;
    case 18.6: { // cracks draw over the macro
      const kk = p(T, 18.62, 1.2);
      return (<><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 9 }).map((_, j) => { const x0 = 120 + random(`kx${j}`) * 840, y0 = 700 + random(`ky${j}`) * 700; let d = `M ${x0} ${y0}`; let x = x0, y = y0;
            for (let s2 = 0; s2 < 6; s2++) { x += (random(`a${j}${s2}`) - 0.3) * 90; y += (random(`b${j}${s2}`) - 0.5) * 70; d += ` L ${x} ${y}`; }
            return <path key={j} d={d} stroke={C.red} strokeOpacity={0.85} strokeWidth={6} fill="none" strokeDasharray={600} strokeDashoffset={600 * (1 - clamp(kk * 1.4 - j * 0.06))} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${C.red})` }} />; })}
        </svg>
        <Head T={T} at={18.64} text={<>سفت · <Red>ترک‌خورده</Red></>} y={330} size={104} /></>);
    }
    case 20.25: return (<><Head T={T} at={20.3} text={<>دنبالِ <span style={{ fontFamily: LAT }}>DOT</span> بگرد</>} y={300} size={100} />
      <div style={{ position: "absolute", top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
        {["D", "O", "T"].map((c2, j) => { const kk = p(T, [21.16, 21.6, 21.88][j], 0.16); return <div key={c2} style={{ fontFamily: LAT, fontSize: 220, color: C.ink, opacity: clamp(kk * 4), transform: `scale(${lerp(1.8, 1, outQ(kk))})`, textShadow: `0 0 30px ${C.red}, 0 16px 40px rgba(0,0,0,0.9)` }}>{c2}</div>; })}
      </div></>);
    case 35.2: { const dust = Array.from({ length: 40 });
      return (<><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{dust.map((_, j) => <circle key={j} cx={(random(`dx${j}`) * 1080 + T * 30 * (random(`dv${j}`) - 0.5) * 4) % 1080} cy={(random(`dy${j}`) * 1920 + T * 20) % 1920} r={1 + random(`dr${j}`) * 3} fill="#fff" opacity={0.25 + random(`do${j}`) * 0.3} />)}</svg>
        <Head T={T} at={35.26} text={<>لاستیکِ <Red>نو</Red> هم…</>} y={330} size={110} /></>); }
    case 36.9: return (<><Head T={T} at={36.92} text={<>شاید <Red>۲ سال</Red> تو انبار بوده</>} y={300} size={92} />
      <div style={{ position: "absolute", left: 300, top: 1150, transform: `rotate(${Math.sin((T - 36.9) * 5) * 8 - 6}deg) scale(${outB(p(T, 37.0, 0.3))})`, transformOrigin: "50% 0%" }}>
        <div style={{ width: 4, height: 70, background: "#ccc", margin: "0 auto" }} />
        <div style={{ background: C.ink, borderRadius: 18, padding: "16px 50px 26px", fontFamily: FA, fontSize: 92, color: "#111", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>نو! <span style={{ color: C.red, fontFamily: LAT, fontSize: 56 }}>2024</span></div>
      </div></>);
    default: return null;
  }
};

// ───────────────────────── main ─────────────────────────
export const V15Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V15_FPS;
  const i = Math.max(0, shotAt(T));
  const s = SHOTS[i];
  const e = T - s.a;
  // entrance transitions
  let tx = 0, sc = 1, blur = 0, flash = 0;
  if (s.enter === "whipL" || s.enter === "whipR") { const k = outQ(clamp(e / 0.2)); tx = (s.enter === "whipL" ? 1 : -1) * (1 - k) * 700; blur = (1 - k) * 30; }
  if (s.enter === "punch") { sc = lerp(1.18, 1, outQ(clamp(e / 0.22))); blur = (1 - clamp(e / 0.12)) * 10; }
  if (s.enter === "zoom") { sc = lerp(1.5, 1, outQ(clamp(e / 0.3))); blur = (1 - outQ(clamp(e / 0.25))) * 20; }
  if (s.enter === "flash") flash = (1 - clamp(e / 0.18)) * 0.85;
  // shake on hits
  const hits = [2.36, 8.66, 9.92, 34.3, 23.12, 45.68, 46.28, 46.82, 47.26];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.3 ? 22 * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const quiz = T > 7.55 && T < 44.9;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px) scale(${sc})`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
        {s.kind === "photo" ? <><Photo s={s} T={T} /><PhotoFx i={i} T={T} /></> : <Gfx i={i} T={T} />}
      </AbsoluteFill>
      {/* vignette + series signature */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 58%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.75 }}>
        <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
        <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>عدد و رقم #۱</div>
      </div>
      {quiz ? <div style={{ position: "absolute", top: 196, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ fontFamily: FAB, fontSize: 24, color: C.ink, background: "rgba(227,38,44,0.85)", padding: "4px 18px 8px", borderRadius: 20, direction: "rtl", opacity: 0.8 + 0.2 * Math.sin(T * 4) }}>امتحانِ آخرِ ویدیو</span></div> : null}
      {s.kind === "photo" && s.src !== "a_tire" ? <div style={{ position: "absolute", left: 40, bottom: 60, fontFamily: LAT, fontSize: 15, letterSpacing: 2, color: "rgba(244,241,234,0.4)" }}>PHOTO: WIKIMEDIA COMMONS</div> : null}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V15Look: React.FC = () => <V15Video times={V15_LOOK} />;
