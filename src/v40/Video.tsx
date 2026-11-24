// V40 · «اشتباهِ رایج #۲» — speeding to save time (the time-saving bias). ~36 s at speed 1.1.
// Real free footage (Pixabay / Mixkit, src/v40/footage.json) under premium HUD motion graphics:
// a live speedometer, a route drawn over a night drone shot, race timers, 1-km race bars, the 3600/v curve, braking bars.
// Facts: videos/40/facts.md. Hook text on frame 0, a re-hook every ~4 s, CTA before the end.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
import { FootageTime, Media, type FootageClip } from "../footage/footage";
import vo from "./vo.json";
import man from "./footage.json";

export const V40_FPS = 30;
const YEL = "#FFD21F", GRN = "#3DDC84", RED = C.red;
export const V40_TEXT = [
  "۱۲۰ تا می‌ری که زودتر برسی؟ حدس بزن چقدر زودتر.",
  "یه جاده‌ی پنجاه کیلومتری. با صد: سی دقیقه. با صد و بیست: بیست و پنج دقیقه.",
  "فقط پنج دقیقه! اونم اگه یه کامیون یا ترافیک جلوت سبز نشه.",
  "حالا عجیب‌ترش: یه کیلومتر رو از چهل برسونی به پنجاه، هجده ثانیه جلو می‌افتی.",
  "ولی از هشتاد برسونی به صد و سی؟ فقط هفده ثانیه!",
  "مغزمون این رو برعکس حس می‌کنه. اسمش هم هست: خطای صرفه‌جویی در زمان.",
  "ولی یه چیز با سرعت، تند بالا می‌ره: مسافت ترمز.",
  "بیست درصد تندتر… ترمزت چهل و چهار درصد طولانی‌تر.",
  "پنج دقیقه زودتر… به چه قیمتی؟ بفرستش برای اون رفیقت که پاش همیشه رو گازه.",
];
type Word = { w: string; s: number; e: number; line: number };
const SEG = (vo as { segs?: { start: number; end: number }[] }).segs;
const HAS_VO = !!SEG?.length;
const LINES: [number, number][] = HAS_VO ? SEG!.map((s) => [s.start, s.end])
  : [[0, 3.0], [3.1, 7.5], [7.7, 11.0], [11.2, 15.8], [16.0, 19.0], [19.2, 23.4], [23.6, 26.6], [26.8, 30.0], [30.2, 35.2]];
export const V40_DUR = LINES[LINES.length - 1][1] + 1.4;
export const V40_FRAMES = Math.round(V40_DUR * V40_FPS);
export const V40_LOOK = LINES.flatMap(([a, b]) => [a + 0.15, (a + b) / 2, b - 0.1]);
const S = (i: number) => LINES[i][0], E = (i: number) => LINES[i][1];
const WORDS: Word[] = HAS_VO ? ((vo as { words?: Word[] }).words ?? []) : V40_TEXT.flatMap((t, i) => {
  const ws = t.split(" "); const a = S(i) + 0.05, b = E(i) - 0.15; const step = (b - a) / ws.length;
  return ws.map((w, k) => ({ w, s: a + k * step, e: a + (k + 1) * step - 0.02, line: i + 1 }));
});
const W = (i: number, k: number) => { const ws = WORDS.filter((x) => x.line === i + 1); return ws[Math.min(k, ws.length - 1)]?.s ?? S(i); };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]).replace(/\./g, "٫");
const mmss = (sec: number) => fa(`${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`);
const MAN = (man as unknown as { clips: Record<string, FootageClip> }).clips;
const clip = (n: string): FootageClip => ({ ...MAN[n], file: MAN[n]?.file ?? `v40/footage/${n}.mp4` });

const glass: React.CSSProperties = { background: "rgba(10,12,16,0.62)", backdropFilter: "blur(18px)", border: "1.5px solid rgba(255,255,255,0.16)", borderRadius: 30, boxShadow: "0 24px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)" };

export const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="v40g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#v40g)" />
  </svg>
);
// speed lines streaking outward from the vanishing point (the hook / fast shots)
export const Streaks: React.FC<{ T: number; op?: number; cy?: number }> = ({ T, op = 0.5, cy = 900 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op, mixBlendMode: "screen" }}>
    {Array.from({ length: 34 }).map((_, i) => {
      const a = random(`a${i}`) * Math.PI * 2, sp = 0.9 + random(`s${i}`) * 1.6;
      const ph = ((T * sp + random(`p${i}`)) % 1), r0 = 120 + ph * 900, r1 = r0 + 80 + ph * 260;
      return <line key={i} x1={540 + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={i % 5 ? "#fff" : YEL} strokeWidth={1.5 + ph * 3} strokeLinecap="round" opacity={ph * 0.9} />;
    })}
  </svg>
);
const Captions: React.FC<{ T: number; hide?: boolean }> = ({ T, hide }) => {
  if (hide) return null;
  const cur = WORDS.filter((w) => w.s <= T + 0.03).pop(); if (!cur) return null;
  const all = WORDS.filter((w) => w.line === cur.line); const [a, b] = LINES[cur.line - 1];
  const chunks: Word[][] = []; let c: Word[] = [];
  all.forEach((w, i) => { c.push(w); const nx = all[i + 1]; if (c.length >= 3 || /[.،؛؟…!,:»]$/.test(w.w) || (nx && nx.s - w.e > 0.3)) { chunks.push(c); c = []; } });
  if (c.length) chunks.push(c);
  const line = chunks.find((ch) => ch.includes(cur)) ?? all;
  if (T > b + 0.25 || T < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1440, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 14px", direction: "rtl" }}>
      {line.map((w, i) => { const now = T >= w.s && T < w.e + 0.05; const on = T >= w.s;
        return <span key={i} style={{ fontFamily: FA, fontSize: 68, color: now ? "#0b0c0e" : on ? "#fff" : "rgba(255,255,255,0.5)", background: now ? YEL : "transparent", padding: "0 12px 10px", borderRadius: 14, textShadow: now ? "none" : "0 4px 18px rgba(0,0,0,0.95)", transform: `scale(${now ? 1.06 : 1})` }}>{w.w}</span>; })}
    </div>
  );
};
const Head: React.FC<{ T: number; at: number; y?: number; size?: number; children: React.ReactNode }> = ({ T, at, y = 250, size = 96, children }) => {
  if (T < at) return null;
  const k = outB(p(T, at, 0.22));
  return <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", direction: "rtl", opacity: p(T, at, 0.06), transform: `translateY(${(1 - k) * 40}px) scale(${lerp(0.85, 1, k)})`, fontFamily: FA, fontSize: size, lineHeight: 1.2, color: C.ink, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>{children}</div>;
};
export const Pill: React.FC<{ T: number; at: number; y: number; text: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ T, at, y, text, bg = "rgba(0,0,0,0.7)", color = C.ink, size = 50, rot = 0 }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.08), transform: `scale(${outB(p(T, at, 0.25))}) rotate(${rot}deg)` }}>
    <span style={{ fontFamily: FAB, fontSize: size, color, background: bg, padding: "8px 30px 14px", borderRadius: 20, direction: "rtl", boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>{text}</span></div>;
export const Stamp: React.FC<{ T: number; at: number; y: number; children: React.ReactNode; bg?: string; size?: number }> = ({ T, at, y, children, bg = RED, size = 120 }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.05) }}>
    <div style={{ transform: `rotate(-4deg) scale(${lerp(2.0, 1, outQ(p(T, at, 0.16)))})`, fontFamily: FA, fontSize: size, lineHeight: 1.1, color: "#fff", background: bg, padding: "0 40px 24px", borderRadius: 30, direction: "rtl", boxShadow: "0 24px 70px rgba(0,0,0,0.6)", border: "6px solid rgba(255,255,255,0.9)" }}>{children}</div></div>;
const Foot: React.FC<{ T: number; n: string; t0: number; len: number; from?: number; focus?: [number, number]; zoom?: number; push?: number; dim?: number; grade?: "cool" | "vivid" | "clean" | "warm"; rate?: number }> =
  ({ T, n, t0, len, from = 0, focus = [0.5, 0.5], zoom = 1, push = 0.12, dim = 0.28, grade = "cool", rate = 1 }) => (
  <FootageTime.Provider value={T}>
    <AbsoluteFill><Media clip={clip(n)} t0={t0} len={len} w={1080} h={1920} focus={focus} zoom={zoom} push={push} grade={grade} from={from} rate={rate} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${dim + 0.3}) 0%, rgba(0,0,0,${dim * 0.5}) 30%, rgba(0,0,0,${dim * 0.6}) 62%, rgba(0,0,0,${dim + 0.5}) 100%)` }} />
  </FootageTime.Provider>
);
type Sh = [string, number, number, [number, number], number];
const Cuts: React.FC<{ T: number; a: number; b: number; shots: Sh[]; grade?: "cool" | "vivid" | "clean" | "warm"; dim?: number }> = ({ T, a, b, shots, grade, dim }) => {
  const L = b - a; let acc = a; const marks = shots.map((s) => { const st = acc; acc += s[1] * L; return st; });
  let k = marks.findIndex((m, i) => T >= m && (i === marks.length - 1 || T < marks[i + 1])); if (k < 0) k = 0;
  const [n, sh, from, focus, zoom] = shots[k];
  return <Foot T={T} n={n} t0={marks[k]} len={sh * L + 0.3} from={from} focus={focus} zoom={zoom} grade={grade} dim={dim} />;
};

// ── premium speedometer (0–200), red zone from 120, glowing needle, digital readout
export const Gauge: React.FC<{ v: number; size?: number }> = ({ v, size = 560 }) => {
  const A0 = 135, SW = 270, MAX = 200; const ang = (x: number) => ((A0 + (x / MAX) * SW) * Math.PI) / 180;
  const arc = (r: number, a: number, b: number) => `M ${Math.cos(ang(a)) * r} ${Math.sin(ang(a)) * r} A ${r} ${r} 0 ${b - a > MAX * (180 / SW) ? 1 : 0} 1 ${Math.cos(ang(b)) * r} ${Math.sin(ang(b)) * r}`;
  const t = ang(v);
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240" style={{ filter: "drop-shadow(0 20px 50px rgba(0,0,0,0.7))" }}>
      <defs>
        <radialGradient id="g40bg"><stop offset="0%" stopColor="rgba(20,22,28,0.92)" /><stop offset="100%" stopColor="rgba(6,7,10,0.92)" /></radialGradient>
        <linearGradient id="g40arc" x1="0" x2="1"><stop offset="0%" stopColor={YEL} /><stop offset="100%" stopColor={RED} /></linearGradient>
        <filter id="g40glow"><feGaussianBlur stdDeviation="2.5" /></filter>
      </defs>
      <circle r={112} fill="url(#g40bg)" stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
      <path d={arc(98, 0, MAX)} stroke="rgba(255,255,255,0.12)" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={arc(98, 120, MAX)} stroke="rgba(227,38,44,0.55)" strokeWidth={8} fill="none" />
      <path d={arc(98, 0, Math.max(0.5, v))} stroke="url(#g40arc)" strokeWidth={8} fill="none" strokeLinecap="round" filter="url(#g40glow)" />
      <path d={arc(98, 0, Math.max(0.5, v))} stroke="url(#g40arc)" strokeWidth={5} fill="none" strokeLinecap="round" />
      {Array.from({ length: 21 }).map((_, i) => { const x = i * 10, a = ang(x), big = i % 2 === 0;
        return <g key={i}><line x1={Math.cos(a) * (big ? 80 : 85)} y1={Math.sin(a) * (big ? 80 : 85)} x2={Math.cos(a) * 91} y2={Math.sin(a) * 91} stroke={x >= 120 ? RED : "rgba(255,255,255,0.8)"} strokeWidth={big ? 2.5 : 1.2} />
          {big && i % 4 === 0 ? <text x={Math.cos(a) * 67} y={Math.sin(a) * 67 + 4} fill={x >= 120 ? RED : "rgba(255,255,255,0.75)"} fontSize={10} fontFamily={LAT} textAnchor="middle">{x}</text> : null}</g>; })}
      <line x1={-Math.cos(t) * 10} y1={-Math.sin(t) * 10} x2={Math.cos(t) * 86} y2={Math.sin(t) * 86} stroke={YEL} strokeWidth={6} strokeLinecap="round" filter="url(#g40glow)" />
      <line x1={-Math.cos(t) * 10} y1={-Math.sin(t) * 10} x2={Math.cos(t) * 86} y2={Math.sin(t) * 86} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
      <circle r={9} fill="#111" stroke={YEL} strokeWidth={3} />
      <text y={48} fill="#fff" fontSize={40} fontFamily={LAT} fontWeight={700} textAnchor="middle">{Math.round(v)}</text>
      <text y={66} fill="rgba(255,255,255,0.55)" fontSize={10} fontFamily={LAT} letterSpacing={3} textAnchor="middle">KM/H</text>
    </svg>
  );
};
// a race clock card
export const Clock: React.FC<{ label: string; sec: number; done: boolean; accent: string; win?: boolean }> = ({ label, sec, done, accent, win }) => (
  <div style={{ ...glass, width: 440, padding: "22px 0 26px", textAlign: "center", borderColor: done ? accent : "rgba(255,255,255,0.16)", boxShadow: done ? `0 0 0 3px ${accent}55, 0 24px 60px rgba(0,0,0,0.55)` : glass.boxShadow }}>
    <div style={{ fontFamily: FAB, fontSize: 40, color: accent, direction: "rtl" }}>{label}</div>
    <div style={{ fontFamily: LAT, fontSize: 112, color: "#fff", letterSpacing: 4, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>{mmss(sec).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))}</div>
    <div style={{ fontFamily: FA, fontSize: 34, color: done ? accent : "rgba(255,255,255,0.5)", direction: "rtl" }}>{done ? (win ? "رسید ✓" : "رسید") : "در راه…"}</div>
  </div>
);
// route over the drone shot: an S-curve drawn on, two cars travelling it
const bez = (t: number) => { // cubic chain from bottom to top
  const P = [[540, 1300], [180, 1150], [900, 900], [540, 760], [180, 620], [820, 480], [560, 380]];
  const seg = Math.min(2, Math.floor(t * 3)), u = t * 3 - seg; const [a, b, c, d] = [P[seg * 2], P[seg * 2 + 1], P[seg * 2 + 2], P[Math.min(6, seg * 2 + 3)]];
  const m = (1 - u); return [m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]];
};
const Route: React.FC<{ draw: number; c100: number; c120: number }> = ({ draw, c100, c120 }) => {
  const N = 90, pts = Array.from({ length: N + 1 }, (_, i) => bez((i / N) * draw));
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const [x1, y1] = bez(c100), [x2, y2] = bez(c120), [ex, ey] = bez(1);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={d} stroke="rgba(0,0,0,0.55)" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={d} stroke="rgba(255,255,255,0.9)" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="26 18" />
      {draw > 0.98 ? <g><circle cx={ex} cy={ey} r={22} fill={GRN} stroke="#fff" strokeWidth={4} /><text x={ex} y={ey - 38} fill="#fff" fontSize={36} fontFamily={FAB} textAnchor="middle">مقصد</text></g> : null}
      <circle cx={540} cy={1300} r={16} fill="#fff" />
      {c100 > 0 ? <g><circle cx={x1} cy={y1} r={26} fill="#fff" opacity={0.3} /><circle cx={x1} cy={y1} r={16} fill="#fff" /></g> : null}
      {c120 > 0 ? <g><circle cx={x2} cy={y2} r={30} fill={YEL} opacity={0.35} /><circle cx={x2} cy={y2} r={18} fill={YEL} /></g> : null}
    </svg>
  );
};
// 1-km race bars: each lane fills in (sec × k) seconds of screen time
const Race: React.FC<{ T: number; at: number; dur: number; lanes: { kmh: number; sec: number; color: string }[]; y: number }> = ({ T, at, dur, lanes, y }) => {
  const maxS = Math.max(...lanes.map((l) => l.sec)); const el = p(T, at, dur) * maxS;
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, ...glass, padding: "28px 34px 30px", opacity: p(T, at - 0.2, 0.15), transform: `translateY(${(1 - outQ(p(T, at - 0.2, 0.3))) * 60}px)` }}>
      <div style={{ fontFamily: FAB, fontSize: 40, color: "rgba(255,255,255,0.75)", direction: "rtl", textAlign: "center", marginBottom: 14 }}>فقط ۱ کیلومتر 🏁</div>
      {lanes.map((l, i) => { const q = clamp(el / l.sec); const done = q >= 1;
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 18, direction: "ltr" }}>
          <div style={{ width: 170, fontFamily: LAT, fontSize: 44, color: l.color, textAlign: "right" }}>{l.kmh}<span style={{ fontSize: 22, color: "rgba(255,255,255,0.5)" }}> km/h</span></div>
          <div style={{ flex: 1, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.1)", overflow: "hidden", position: "relative" }}>
            <div style={{ width: `${q * 100}%`, height: "100%", borderRadius: 22, background: `linear-gradient(90deg, ${l.color}55, ${l.color})`, boxShadow: `0 0 24px ${l.color}88` }} />
          </div>
          <div style={{ width: 150, fontFamily: LAT, fontSize: 44, color: done ? "#fff" : "rgba(255,255,255,0.45)", fontVariantNumeric: "tabular-nums" }}>{(done ? l.sec : el).toFixed(l.sec % 1 ? 1 : 0)}s</div>
        </div>; })}
    </div>
  );
};
// the 3600/v curve: time for 1 km vs speed
const Curve: React.FC<{ T: number; at: number; y: number }> = ({ T, at, y }) => {
  const X0 = 20, X1 = 140, w = 860, h = 520, tx = (v: number) => ((v - X0) / (X1 - X0)) * w, ty = (s: number) => h - (s / 180) * h;
  const q = inOut(p(T, at, 1.6)); const vmax = lerp(X0, X1, q);
  const pts: string[] = []; for (let v = X0; v <= vmax; v += 1) pts.push(`${pts.length ? "L" : "M"}${tx(v).toFixed(1)} ${ty(3600 / v).toFixed(1)}`);
  const dot = lerp(X0, X1, (Math.sin((T - at) * 1.2 - 1.5) + 1) / 2 * q);
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, ...glass, padding: "26px 40px 22px", opacity: p(T, at - 0.2, 0.2) }}>
      <div style={{ fontFamily: FAB, fontSize: 38, color: "rgba(255,255,255,0.8)", direction: "rtl", textAlign: "center" }}>زمانِ ۱ کیلومتر، با هر سرعت</div>
      <svg width={w} height={h + 60} style={{ display: "block", overflow: "visible", marginTop: 8 }}>
        {[40, 80, 120].map((v) => <g key={v}><line x1={tx(v)} y1={0} x2={tx(v)} y2={h} stroke="rgba(255,255,255,0.08)" /><text x={tx(v)} y={h + 40} fill="rgba(255,255,255,0.6)" fontSize={28} fontFamily={LAT} textAnchor="middle">{v}</text></g>)}
        <line x1={0} y1={h} x2={w} y2={h} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        <rect x={tx(40)} y={ty(90)} width={tx(50) - tx(40)} height={h - ty(90)} fill={`${GRN}33`} opacity={p(T, at + 1.2, 0.3)} />
        <rect x={tx(80)} y={ty(45)} width={tx(130) - tx(80)} height={h - ty(45)} fill={`${RED}33`} opacity={p(T, at + 1.4, 0.3)} />
        <path d={pts.join(" ")} stroke={YEL} strokeWidth={8} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${YEL})` }} />
        {q > 0.05 ? <circle cx={tx(dot)} cy={ty(3600 / dot)} r={14} fill="#fff" stroke={YEL} strokeWidth={4} /> : null}
      </svg>
    </div>
  );
};
// braking distance bars ∝ v²
const Brake: React.FC<{ T: number; a1: number; a2: number; y: number }> = ({ T, a1, a2, y }) => {
  const q1 = outQ(p(T, a1, 0.6)), q2 = outQ(p(T, a2, 0.9)); const full = 760;
  const Row = ({ kmh, k, q, color }: { kmh: number; k: number; q: number; color: string }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 22, direction: "ltr" }}>
      <div style={{ width: 120, fontFamily: LAT, fontSize: 46, color, textAlign: "right" }}>{kmh}</div>
      <div style={{ width: (full / 1.44) * k * q, height: 56, borderRadius: 12, background: `repeating-linear-gradient(135deg, ${color} 0 22px, ${color}bb 22px 44px)`, boxShadow: `0 0 30px ${color}77` }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, ...glass, padding: "26px 34px 34px", opacity: p(T, a1 - 0.2, 0.2) }}>
      <div style={{ fontFamily: FAB, fontSize: 40, color: "rgba(255,255,255,0.8)", direction: "rtl", textAlign: "center" }}>مسافتِ ترمزگیری 🛑</div>
      <Row kmh={100} k={1} q={q1} color="#ffffff" />
      <Row kmh={120} k={1.44} q={q2} color={RED} />
      <div style={{ fontFamily: LAT, fontSize: 30, color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: 18 }}>d ∝ v²  ·  1.2² = 1.44</div>
    </div>
  );
};

export const V40Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V40_FPS;
  const scene = LINES.reduce((acc, [a], i) => (T >= a - 0.15 ? i : acc), 0);
  const e = T - (scene ? S(scene) - 0.15 : 0);
  const tx = scene > 0 ? (1 - outQ(clamp(e / 0.18))) * (scene % 2 ? 560 : -560) : 0;
  const blur = scene > 0 ? (1 - outQ(clamp(e / 0.16))) * 20 : 0;
  const hits = [0.02, 1.0, 2.0, W(2, 0), W(4, 8), W(5, 9), W(6, 8), W(7, 3)];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.3 ? 16 * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const flash = hits.reduce((a, h) => a + (T >= h && T < h + 0.1 ? 0.4 * (1 - (T - h) / 0.1) : 0), 0);
  let body: React.ReactNode = null;

  if (scene === 0) {
    // HOOK · 3 beats in 3 s (text-only version, no VO): ① needle slams to 120 ② «چقدر زودتر می‌رسی؟» clocks spin ③ red stamp
    const B1 = 1.0, B2 = 2.0;
    const v = Math.min(124, lerp(60, 120, outB(p(T, 0.0, 0.45)))) + (T > 0.45 ? Math.sin(T * 50) * 1.2 : 0);
    const beat = T < B1 ? 0 : T < B2 ? 1 : 2; const bt = T - [0, B1, B2][beat];
    const whip = beat ? (1 - outQ(clamp(bt / 0.14))) : 0;
    const spin = (k: number) => Math.floor(random(`sp${Math.floor(T * 24)}${k}`) * 60);
    body = (<AbsoluteFill style={{ transform: `translateX(${whip * (beat === 1 ? -480 : 480)}px) scale(${1 + whip * 0.15})`, filter: whip > 0.02 ? `blur(${whip * 22}px)` : undefined }}>
      {beat === 0 ? <>
        <Foot T={T} n="tunnel" t0={0} len={1.3} from={22.4} focus={[0.5, 0.5]} zoom={lerp(1.45, 1.15, outQ(p(T, 0, 0.6)))} push={0} dim={0.25} grade="vivid" rate={1.8} />
        <Streaks T={T * 1.6} op={0.75} cy={960} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, transparent 35%, rgba(227,38,44,${v > 110 ? 0.45 : 0}) 100%)` }} />
        <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 150, lineHeight: 1.1, color: "#fff", textShadow: "0 14px 50px rgba(0,0,0,0.95)", transform: `scale(${lerp(1.7, 1, outQ(p(T, 0, 0.18)))})` }}><span style={{ color: YEL }}>۱۲۰</span> برونی…</div>
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${lerp(1.3, 1.08, outQ(p(T, 0, 0.3)))})` }}><Gauge v={v} size={680} /></div>
      </> : beat === 1 ? <>
        <Foot T={T} n="dronecity" t0={B1} len={1.3} from={4} focus={[0.5, 0.5]} zoom={lerp(1.35, 1.15, outQ(p(T, B1, 0.8)))} push={0} dim={0.35} grade="cool" rate={1.5} />
        <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 124, lineHeight: 1.15, color: "#fff", textShadow: "0 14px 50px rgba(0,0,0,0.95)", transform: `scale(${outB(p(T, B1, 0.22))})` }}>چقدر <span style={{ color: YEL }}>زودتر</span><br />می‌رسی؟ ⏱</div>
        <div style={{ position: "absolute", top: 800, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, transform: `scale(0.82) translateY(${(1 - outQ(p(T, B1 + 0.1, 0.25))) * 120}px)`, opacity: p(T, B1 + 0.1, 0.1) }}>
          <Clock label="با ۱۲۰" sec={spin(1) * 60 + spin(2)} done={false} accent={YEL} />
          <Clock label="با ۱۰۰" sec={spin(3) * 60 + spin(4)} done={false} accent="#ffffff" />
        </div>
      </> : <>
        <Foot T={T} n="traces" t0={B2} len={1.4} from={24} focus={[0.5, 0.5]} zoom={lerp(1.4, 1.15, outQ(p(T, B2, 0.8)))} push={0} dim={0.3} grade="vivid" />
        <AbsoluteFill style={{ background: `rgba(227,38,44,${0.3 * (0.5 + 0.5 * Math.sin(T * 26))})` }} />
        <Stamp T={T} at={B2} y={560} size={118}>جوابش <span style={{ color: YEL }}>شوکه‌ت</span><br />می‌کنه 😳</Stamp>
        <Pill T={T} at={B2 + 0.35} y={1010} text="تا آخر ببین 👇" bg="rgba(255,255,255,0.94)" color="#0b0c0e" size={52} />
      </>}
    </AbsoluteFill>);
  } else if (scene === 1) {
    // 50 km: a route drawn over a night drone shot; two clocks race (100 → 30:00, 120 → 25:00)
    const a = W(1, 4), D = Math.max(1.2, E(1) - a - 0.1); const m = 30 * inOut(p(T, a, D));
    body = (<>
      <Foot T={T} n="dronecity" t0={S(1) - 0.15} len={E(1) - S(1) + 0.5} from={0.5} focus={[0.55, 0.5]} zoom={1.1} push={0.18} dim={0.35} grade="cool" />
      <Route draw={inOut(p(T, S(1), 1.0))} c100={clamp(m / 30)} c120={clamp(m / 25)} />
      <Pill T={T} at={S(1) + 0.05} y={250} text="🛣️ جاده‌ی ۵۰ کیلومتری" bg="rgba(255,255,255,0.92)" color="#0b0c0e" size={54} />
      <div style={{ position: "absolute", top: 1040, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, opacity: p(T, a - 0.1, 0.15), transform: `translateY(${(1 - outQ(p(T, a - 0.1, 0.3))) * 80}px) scale(0.82)` }}>
        <Clock label="با ۱۲۰" sec={Math.min(m, 25) * 60} done={m >= 25} accent={YEL} win />
        <Clock label="با ۱۰۰" sec={Math.min(m, 30) * 60} done={m >= 30} accent="#ffffff" />
      </div>
    </>);
  } else if (scene === 2) {
    // «فقط ۵ دقیقه!» stamp → a jam from above eats even that
    const jam = W(2, 3);
    body = (<>
      <Cuts T={T} a={S(2) - 0.15} b={E(2) + 0.15} shots={[["nightcurve", (jam - S(2) + 0.15) / (E(2) - S(2) + 0.3), 3, [0.62, 0.5], 1.1], ["jam", 1 - (jam - S(2) + 0.15) / (E(2) - S(2) + 0.3), 1, [0.5, 0.5], 1.05]]} dim={0.3} />
      <Stamp T={T} at={S(2)} y={560} size={130}>فقط <span style={{ color: YEL }}>۵</span> دقیقه!</Stamp>
      {T >= jam ? <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, direction: "rtl" }}>
        {["🚛 کامیون", "🚦 ترافیک", "🛑 چراغ"].map((t, i) => <span key={t} style={{ ...glass, fontFamily: FAB, fontSize: 46, color: "#fff", padding: "10px 30px 18px", opacity: p(T, W(2, 6 + i), 0.1), transform: `scale(${outB(p(T, W(2, 6 + i), 0.3))})` }}>{t}</span>)}
      </div> : null}
      {T >= W(2, 10) ? <Pill T={T} at={W(2, 10)} y={1040} text="⇐ همون ۵ دقیقه هم دود شد" bg={RED} size={50} /> : null}
    </>);
  } else if (scene === 3) {
    // 1 km: 40 → 50 saves 18 s
    body = (<>
      <Cuts T={T} a={S(3) - 0.15} b={E(3) + 0.15} shots={[["motorway", 0.5, 0.5, [0.5, 0.5], 1.1], ["tunnel", 0.5, 26.5, [0.5, 0.5], 1.1]]} dim={0.4} />
      <Head T={T} at={S(3)} y={240} size={84}>حالا <span style={{ color: YEL }}>عجیب‌ترش</span> 👀</Head>
      <Race T={T} at={W(3, 6)} dur={Math.max(1.2, W(3, 10) - W(3, 6))} y={520} lanes={[{ kmh: 40, sec: 90, color: "#ffffff" }, { kmh: 50, sec: 72, color: GRN }]} />
      <Stamp T={T} at={W(3, 10)} y={940} bg={GRN} size={104}>۱۸ ثانیه جلو ✅</Stamp>
    </>);
  } else if (scene === 4) {
    // 80 → 130: only ~17 s (the shock)
    body = (<>
      <Foot T={T} n="fastmotion" t0={S(4) - 0.15} len={E(4) - S(4) + 0.5} from={0.5} focus={[0.45, 0.5]} zoom={1.15} push={0.2} dim={0.4} grade="vivid" />
      <Streaks T={T} op={0.35} />
      <Pill T={T} at={S(4)} y={250} text="قبلی: ۴۰ ← ۵۰ = ۱۸ ثانیه" bg="rgba(61,220,132,0.9)" color="#0b0c0e" size={44} />
      <Race T={T} at={W(4, 1)} dur={Math.max(1.0, W(4, 8) - W(4, 1))} y={520} lanes={[{ kmh: 80, sec: 45, color: "#ffffff" }, { kmh: 130, sec: 27.7, color: RED }]} />
      <Stamp T={T} at={W(4, 8)} y={940} size={110}>فقط ۱۷ ثانیه!</Stamp>
    </>);
  } else if (scene === 5) {
    // the curve + the name of the bias
    const nm = W(5, 9);
    body = (<>
      <Cuts T={T} a={S(5) - 0.15} b={E(5) + 0.15} shots={[["nightflow", 0.5, 2, [0.5, 0.5], 1.1], ["nightflow", 0.5, 14, [0.4, 0.5], 1.25]]} dim={0.5} />
      <Head T={T} at={S(5)} y={230} size={78}>🧠 مغزمون <span style={{ color: RED }}>برعکس</span> حس می‌کنه</Head>
      <Curve T={T} at={S(5) + 0.2} y={430} />
      {T >= nm ? <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: p(T, nm, 0.08), transform: `scale(${outB(p(T, nm, 0.3))})` }}>
        <span style={{ fontFamily: FA, fontSize: 70, color: "#0b0c0e", background: YEL, padding: "0 34px 16px", borderRadius: 22, direction: "rtl" }}>خطای صرفه‌جویی در زمان</span>
        <span style={{ fontFamily: LAT, fontSize: 36, color: "#fff", letterSpacing: 6 }}>TIME-SAVING BIAS</span>
      </div> : null}
    </>);
  } else if (scene === 6) {
    // «مسافت ترمز» — brake lights in the rain, red pulse
    const hit = W(6, 8);
    body = (<>
      <Foot T={T} n="rainbrake" t0={S(6) - 0.15} len={E(6) - S(6) + 0.5} from={1} focus={[0.5, 0.5]} zoom={1.15} push={0.2} dim={0.3} grade="vivid" />
      <AbsoluteFill style={{ background: `rgba(227,38,44,${T >= hit ? 0.22 * (0.5 + 0.5 * Math.sin(T * 18)) : 0})` }} />
      <Head T={T} at={S(6)} y={300} size={86}>ولی یه چیز<br /><span style={{ color: RED }}>تند بالا</span> می‌ره… 📈</Head>
      <Stamp T={T} at={hit} y={760} size={124}>⚠️ مسافتِ ترمز</Stamp>
    </>);
  } else if (scene === 7) {
    // +20% speed → +44% braking distance
    body = (<>
      <Foot T={T} n="traces" t0={S(7) - 0.15} len={E(7) - S(7) + 0.5} from={4} focus={[0.5, 0.5]} zoom={1.1} push={0.15} dim={0.5} grade="cool" />
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, alignItems: "center", direction: "rtl" }}>
        <span style={{ ...glass, fontFamily: FA, fontSize: 64, color: "#fff", padding: "6px 30px 16px", opacity: p(T, S(7), 0.1) }}>سرعت <span style={{ color: YEL }}>+۲۰٪</span></span>
        <span style={{ fontFamily: LAT, fontSize: 60, color: "#fff", opacity: p(T, W(7, 3), 0.1) }}>←</span>
        <span style={{ fontFamily: FA, fontSize: 64, color: "#fff", background: RED, borderRadius: 24, padding: "6px 30px 16px", opacity: p(T, W(7, 4), 0.1), transform: `scale(${outB(p(T, W(7, 4), 0.3))})` }}>ترمز <b>+۴۴٪</b></span>
      </div>
      <Brake T={T} a1={S(7) + 0.1} a2={W(7, 3)} y={520} />
    </>);
  } else {
    // price + CTA
    const cta = W(8, 6);
    body = (<>
      <Cuts T={T} a={S(8) - 0.15} b={V40_DUR} shots={[["bokeh", 0.5, 1, [0.5, 0.5], 1.1], ["nightcurve", 0.5, 10, [0.6, 0.5], 1.15]]} grade="warm" dim={0.45} />
      <Head T={T} at={S(8)} y={300} size={96}><span style={{ color: YEL }}>۵ دقیقه</span> زودتر…<br />به چه قیمتی؟ 🤔</Head>
      {T >= cta ? <div style={{ position: "absolute", top: 760, left: 60, right: 60, ...glass, padding: "30px 30px 36px", textAlign: "center", direction: "rtl", opacity: p(T, cta, 0.1), transform: `scale(${outB(p(T, cta, 0.3))})`, borderColor: YEL }}>
        <div style={{ fontFamily: FA, fontSize: 64, color: YEL }}>📤 بفرستش برای رفیقت</div>
        <div style={{ fontFamily: FA, fontSize: 54, color: "#fff", marginTop: 6 }}>که پاش همیشه رو گازه 🦶💨</div>
      </div> : null}
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 38, color: "#fff", opacity: p(T, E(8) - 0.3, 0.3), letterSpacing: 2 }}>@blackgarage.media</div>
    </>);
  }

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px)`, filter: blur ? `blur(${blur}px)` : undefined }}>{body}</AbsoluteFill>
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <span style={{ fontFamily: FAB, fontSize: 32, color: "#fff", background: RED, padding: "4px 18px 9px", borderRadius: 12, direction: "rtl" }}>🚫 اشتباهِ رایج #۲</span>
      </div>
      <Captions T={T} hide={scene === 0} />
      <Grain f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const V40Look: React.FC = () => {
  const f = useCurrentFrame();
  return <V40Video times={[V40_LOOK[Math.min(f, V40_LOOK.length - 1)]]} />;
};
