// V40B · scene kit for the full animated reel (2D explainer style + real-footage inserts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { FA, FAB, LAT } from "../v15/Video";
import { FootageTime, Media, type FootageClip } from "../footage/footage";
import man from "../v40/footage.json";
import { CarTop, INK, RED, YEL, fa } from "./Hook";

export const GRN = "#3DDC84";
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const p = (T: number, a: number, d: number) => clamp((T - a) / d);
export const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const MAN = (man as unknown as { clips: Record<string, FootageClip> }).clips;

// real footage, graded to the reel (dark, warm-red), slow push
export const Real: React.FC<{ T: number; n: string; t0: number; len: number; from?: number; focus?: [number, number]; zoom?: number; red?: number; rate?: number }> =
  ({ T, n, t0, len, from = 0, focus = [0.5, 0.5], zoom = 1.1, red = 0.18, rate = 1 }) => (
  <FootageTime.Provider value={T}>
    <AbsoluteFill><Media clip={{ ...MAN[n], file: MAN[n]?.file ?? `v40/footage/${n}.mp4` }} t0={t0} len={len} w={1080} h={1920} focus={focus} zoom={zoom} push={0.14} grade="vivid" from={from} rate={rate} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `rgba(120,8,14,${red})`, mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 30%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.75) 100%)" }} />
    <div style={{ position: "absolute", bottom: 300, left: 40, fontFamily: LAT, fontSize: 18, color: "rgba(255,255,255,0.45)", letterSpacing: 2 }}>FOOTAGE · {MAN[n]?.source?.toUpperCase?.() ?? "PIXABAY"}</div>
  </FootageTime.Provider>
);
export const Big: React.FC<{ T: number; at: number; y: number; size?: number; color?: string; children: React.ReactNode; rot?: number; stroke?: boolean }> = ({ T, at, y, size = 140, color = "#fff", children, rot = 0, stroke }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 30, right: 30, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: size, lineHeight: 1.15, color, opacity: p(T, at, 0.05),
    transform: `rotate(${rot}deg) scale(${lerp(1.8, 1, outQ(p(T, at, 0.18)))})`, textShadow: "0 18px 50px rgba(0,0,0,0.85)", WebkitTextStroke: stroke ? "6px #0e0d10" : undefined, paintOrder: "stroke" }}>{children}</div>;
export const Stamp2: React.FC<{ T: number; at: number; y: number; children: React.ReactNode; size?: number; color?: string; rot?: number }> = ({ T, at, y, children, size = 120, color = RED, rot = -5 }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.04) }}>
    <div style={{ transform: `rotate(${rot}deg) scale(${lerp(2.4, 1, outQ(p(T, at, 0.16)))})`, border: `9px solid ${color}`, background: "rgba(14,13,16,0.88)", padding: "0 38px 22px", fontFamily: FA, fontSize: size, color, lineHeight: 1.15, direction: "rtl", boxShadow: "0 30px 80px rgba(0,0,0,0.7)", whiteSpace: "nowrap" }}>{children}</div></div>;

// flat clock (for «time-saving bias» and «۵ دقیقه»)
export const FlatClock: React.FC<{ size: number; min: number; wedge?: number; label?: React.ReactNode }> = ({ size, min, wedge = 0, label }) => {
  const a = (m: number) => ((m / 60) * 360 - 90) * Math.PI / 180;
  const wd = wedge > 0 ? `M0 0 L ${Math.cos(a(0)) * 88} ${Math.sin(a(0)) * 88} A 88 88 0 ${wedge > 30 ? 1 : 0} 1 ${Math.cos(a(wedge)) * 88} ${Math.sin(a(wedge)) * 88} Z` : "";
  return (<svg width={size} height={size} viewBox="-110 -110 220 220" style={{ filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.7))" }}>
    <circle r={100} fill="#141317" stroke={RED} strokeWidth={8} />
    {wd ? <path d={wd} fill={RED} opacity={0.85} /> : null}
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={Math.cos(a(i * 5)) * 80} y1={Math.sin(a(i * 5)) * 80} x2={Math.cos(a(i * 5)) * 92} y2={Math.sin(a(i * 5)) * 92} stroke="#fff" strokeWidth={i % 3 ? 2 : 5} />)}
    <line x1={0} y1={0} x2={Math.cos(a(min / 12)) * 52} y2={Math.sin(a(min / 12)) * 52} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.cos(a(min)) * 78} y2={Math.sin(a(min)) * 78} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    <circle r={7} fill={RED} />
    {label ? <foreignObject x={-90} y={20} width={180} height={70}><div style={{ textAlign: "center", fontFamily: FAB, fontSize: 22, color: "#fff" }}>{label}</div></foreignObject> : null}
  </svg>);
};

// two answer cards (A / B) with a «most people» vote bar
export const Options: React.FC<{ T: number; at: number; y: number; vote?: number; wrong?: number }> = ({ T, at, y, vote = 1e9, wrong = 1e9 }) => {
  const card = (i: number, a: string, b: string, sel: boolean) => (
    <div style={{ width: 860, margin: "0 auto 34px", background: sel ? "rgba(215,38,43,0.18)" : "rgba(255,255,255,0.05)", border: `4px solid ${sel ? RED : "rgba(255,255,255,0.25)"}`, padding: "18px 30px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", direction: "rtl",
      opacity: p(T, at + i * 0.25, 0.1), transform: `translateX(${(1 - outQ(p(T, at + i * 0.25, 0.3))) * (i ? -700 : 700)}px)` }}>
      <span style={{ fontFamily: FA, fontSize: 56, color: "rgba(255,255,255,0.6)" }}>{i ? "ب" : "الف"}</span>
      <span style={{ fontFamily: FA, fontSize: 96, color: "#fff" }}>{fa(a)} <span style={{ color: YEL }}>←</span> {fa(b)}</span>
    </div>);
  const v = outQ(p(T, vote, 0.6));
  return (<div style={{ position: "absolute", top: y, left: 0, right: 0 }}>
    {card(0, "40", "50", false)}{card(1, "80", "130", T >= vote)}
    {T >= vote ? <div style={{ width: 860, margin: "10px auto 0", direction: "rtl" }}>
      <div style={{ fontFamily: FAB, fontSize: 38, color: "rgba(255,255,255,0.8)", marginBottom: 10 }}>بیشترِ آدما:</div>
      <div style={{ height: 46, background: "rgba(255,255,255,0.1)", position: "relative" }}><div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${v * 82}%`, background: RED }} /></div>
    </div> : null}
    {T >= wrong ? <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `rotate(-8deg) scale(${lerp(2.4, 1, outQ(p(T, wrong, 0.16)))})`, opacity: p(T, wrong, 0.04), border: `10px solid ${RED}`, background: "rgba(14,13,16,0.9)", padding: "0 40px 22px", fontFamily: FA, fontSize: 130, color: RED }}>اشتباهه!</div></div> : null}
  </div>);
};

// 1-km drag strip, top view: lanes race in compressed time; scoreboards with seconds
export const Strip: React.FC<{ T: number; lanes: { kmh: number; at: number; color: string }[]; y0?: number; y1?: number; dur?: number }> = ({ T, lanes, y0 = 1380, y1 = 640, dur = 2.2 }) => {
  const W = 920, lw = W / 4, x0 = 80;
  return (<>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={x0} y={y1 - 60} width={W} height={y0 - y1 + 160} fill="#1d1c22" />
      {[1, 2, 3].map((i) => <line key={i} x1={x0 + i * lw} y1={y1 - 60} x2={x0 + i * lw} y2={y0 + 100} stroke="rgba(255,255,255,0.5)" strokeWidth={3} strokeDasharray="22 18" />)}
      <line x1={x0} y1={y0 + 40} x2={x0 + W} y2={y0 + 40} stroke="#fff" strokeWidth={6} />
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={x0 + i * (W / 20)} y={y1 - 36} width={W / 20} height={22} fill={(i % 2) ? "#fff" : "#111"} />)}
      {Array.from({ length: 20 }).map((_, i) => <rect key={`b${i}`} x={x0 + i * (W / 20)} y={y1 - 14} width={W / 20} height={22} fill={(i % 2) ? "#111" : "#fff"} />)}
    </svg>
    {lanes.map((l, i) => { const sec = 3600 / l.kmh, el = Math.max(0, T - l.at) * (90 / dur); const q = clamp(el / sec); const x = x0 + lw * (3 - i) + lw / 2, y = lerp(y0, y1 + 40, q);
      return <React.Fragment key={i}>
        {T >= l.at - 0.3 ? <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)" }}><CarTop color={l.color} w={58} /></div> : null}
        <div style={{ position: "absolute", left: x, top: 440, transform: "translateX(-50%)", textAlign: "center", width: lw - 14, background: "rgba(0,0,0,0.75)", border: `3px solid ${q >= 1 ? l.color : "rgba(255,255,255,0.2)"}`, padding: "4px 0 10px", opacity: p(T, l.at - 0.3, 0.15) }}>
          <div style={{ fontFamily: FAB, fontSize: 26, color: "rgba(255,255,255,0.7)" }}>{fa(l.kmh)} km/h</div>
          <div style={{ fontFamily: FA, fontSize: 64, color: q >= 1 ? l.color : "#fff", lineHeight: 1.1 }}>{fa((q >= 1 ? sec : el).toFixed(sec % 1 && q >= 1 ? 1 : 0))}</div>
          <div style={{ fontFamily: FAB, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>ثانیه</div>
        </div>
      </React.Fragment>; })}
  </>);
};

// time-per-km chart: bars for 40…130, the 3600/v curve, a ball rolling down it, optional delta labels
export const Hyper: React.FC<{ T: number; at: number; y: number; deltas?: number; ball?: number }> = ({ T, at, y, deltas = 1e9, ball = 1e9 }) => {
  const sp = [40, 50, 60, 70, 80, 90, 100, 110, 120, 130], w = 880, h = 620, bw = w / sp.length;
  const tx = (v: number) => ((v - 35) / 100) * w, ty = (s: number) => h - (s / 95) * h;
  const q = inOut(p(T, at, 1.4));
  let path = ""; for (let v = 35; v <= 35 + 100 * q; v += 1) path += `${path ? "L" : "M"}${tx(v).toFixed(1)} ${ty(3600 / Math.max(v, 38)).toFixed(1)}`;
  const bv = lerp(40, 130, outQ(p(T, ball, 2.2)));
  return (<svg width={1080} height={h + 160} style={{ position: "absolute", top: y, left: 0 }}>
    <g transform="translate(100 40)">
      {sp.map((v, i) => { const s = 3600 / v, bq = outQ(p(T, at + i * 0.08, 0.4)); return <g key={v}>
        <rect x={tx(v) - bw * 0.34} y={ty(s * bq)} width={bw * 0.68} height={h - ty(s * bq)} fill={i < 2 ? "#5a1418" : "#2a2830"} stroke="rgba(0,0,0,0.6)" />
        <text x={tx(v)} y={h + 48} fill="rgba(255,255,255,0.75)" fontSize={36} fontFamily={FA} textAnchor="middle">{fa(v)}</text>
        {T >= deltas && i > 0 ? <text x={tx(v) - bw / 2} y={ty(3600 / v) - 40 - (i % 2) * 34} fill={i < 3 ? YEL : "rgba(255,255,255,0.85)"} fontSize={i < 3 ? 50 : 38} fontFamily={FA} textAnchor="middle" opacity={p(T, deltas + i * 0.12, 0.15)}>{fa(`-${(3600 / sp[i - 1] - 3600 / v).toFixed(1).replace(".0", "")}`)}</text> : null}
      </g>; })}
      <path d={path} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${RED})` }} />
      {T >= ball ? <circle cx={tx(bv)} cy={ty(3600 / bv) - 18} r={18} fill="#eee" stroke="#000" strokeWidth={3} /> : null}
      <text x={w} y={h + 100} fill="rgba(255,255,255,0.6)" fontSize={30} fontFamily={FAB} textAnchor="end">سرعت (km/h) · ارتفاع = ثانیه برای ۱ کیلومتر</text>
    </g>
  </svg>);
};

// braking: top view, two lanes heading up to a roadblock; car 100 stops just before it, car 120 hits it at ~75 km/h
export const BrakeTop: React.FC<{ T: number; at: number; react: number; showB?: boolean }> = ({ T, at, react, showB = true }) => {
  // physics (μ≈0.82, 1 s reaction) mapped to screen: 1 m = 9 px; barrier at y=560
  const PX = 9.2, by = 560, mu = 8.04;
  const run = (v0kmh: number) => { const v0 = v0kmh / 3.6; const t = Math.max(0, (T - react) * 1.0); // simulated seconds after the hazard appears
    const reactS = Math.min(t, 1); let d = v0 * reactS, v = v0; if (t > 1) { const tb = t - 1; const tStop = v0 / mu; const tt = Math.min(tb, tStop); d += v0 * tt - 0.5 * mu * tt * tt; v = Math.max(0, v0 - mu * tt); }
    return { d, v: v * 3.6 }; };
  const stop100 = 27.78 + 48; // m to the barrier for car 100
  const a = run(100), b = run(120); const startY = by + stop100 * PX + 60;
  const pre = T < react ? (T - at) * 120 : 0; // approach scroll before the hazard
  const yA = startY - (T < react ? 0 : a.d * PX) - 60, yB0 = startY - (T < react ? 0 : b.d * PX) - 60, yB = Math.max(by + 70, yB0);
  const hit = yB0 <= by + 70;
  return (<>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={250} y={0} width={580} height={1920} fill="#1d1c22" />
      <line x1={540} y1={0} x2={540} y2={1920} stroke="rgba(255,255,255,0.6)" strokeWidth={4} strokeDasharray="30 26" strokeDashoffset={-pre} />
      <line x1={250} y1={0} x2={250} y2={1920} stroke={YEL} strokeWidth={5} /><line x1={830} y1={0} x2={830} y2={1920} stroke={YEL} strokeWidth={5} />
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={250 + i * 58} y={by - 20} width={58} height={30} fill={i % 2 ? "#fff" : RED} />)}
      {Array.from({ length: 6 }).map((_, i) => <g key={`c${i}`} transform={`translate(${290 + i * 100} ${by + 40})`}><circle r={18} fill="#ff5a1f" /><circle r={9} fill="#fff" /></g>)}
    </svg>
    <div style={{ position: "absolute", left: 395, top: yA, transform: "translate(-50%, -50%)" }}><CarTop color="#ffffff" w={70} /></div>
    {showB ? <div style={{ position: "absolute", left: 685, top: yB, transform: `translate(-50%, -50%) rotate(${hit ? Math.sin(T * 40) * 6 : 0}deg)` }}><CarTop color={YEL} w={70} /></div> : null}
    {T >= react ? <>
      <div style={{ position: "absolute", left: 175, top: yA - 40, transform: "translateX(-50%)", fontFamily: FA, fontSize: 80, color: "#fff", background: "rgba(0,0,0,0.75)", padding: "0 18px 10px" }}>{fa(Math.round(a.v))}</div>
      {showB ? <div style={{ position: "absolute", left: 905, top: yB - 40, transform: "translateX(-50%)", fontFamily: FA, fontSize: 80, color: hit ? RED : YEL, background: "rgba(0,0,0,0.75)", padding: "0 18px 10px" }}>{fa(Math.round(hit ? 75 : b.v))}</div> : null}
    </> : null}
    <div style={{ position: "absolute", top: by - 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}><span style={{ fontFamily: FA, fontSize: 44, color: "#fff", background: RED, padding: "2px 22px 10px", transform: "rotate(-2deg)" }}>⚠️ محدوده‌ی عملیات جاده‌ای</span></div>
    <div style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center", fontFamily: FAB, fontSize: 30, color: "rgba(255,255,255,0.6)", direction: "rtl" }}>زمان واکنش ۱ ثانیه · ترمز یکسان · آسفالت خشک (حدودی)</div>
  </>);
};

// two horizontal bars: braking distance 100 vs 120 (×1.44) + the 20% → 44% badges
export const BrakeBars: React.FC<{ T: number; at: number; at2: number; y: number }> = ({ T, at, at2, y }) => {
  const q1 = outQ(p(T, at, 0.6)), q2 = outQ(p(T, at2, 0.9)), full = 700;
  const row = (kmh: number, m: number, k: number, q: number, c: string) => (<div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 26, direction: "ltr" }}>
    <div style={{ width: 140, fontFamily: FA, fontSize: 70, color: c, textAlign: "right" }}>{fa(kmh)}</div>
    <div style={{ width: (full / 1.44) * k * q * 0.82, height: 96, background: `repeating-linear-gradient(135deg, ${c} 0 22px, ${c}bb 22px 44px)` }} />
    <div style={{ fontFamily: FA, fontSize: 56, color: "#fff", opacity: q, whiteSpace: "nowrap" }}>{fa(m)} متر</div>
  </div>);
  return (<div style={{ position: "absolute", top: y, left: 40, right: 40 }}>
    <div style={{ fontFamily: FA, fontSize: 96, color: "#fff", textAlign: "center", direction: "rtl" }}>مسافت ترمزگیری</div>
    <div style={{ fontFamily: FAB, fontSize: 28, color: "rgba(255,255,255,0.55)", textAlign: "center", direction: "rtl" }}>آسفالت خشک · حدودی</div>
    {row(100, 48, 1, q1, "#e9e6e0")}{row(120, 69, 1.44, q2, RED)}
    <div style={{ display: "flex", justifyContent: "center", gap: 30, marginTop: 50, direction: "rtl", alignItems: "center" }}>
      <span style={{ fontFamily: FA, fontSize: 72, color: YEL, opacity: p(T, at2, 0.1) }}>+۲۰٪ <span style={{ fontSize: 36, color: "#fff" }}>سرعت</span></span>
      <span style={{ fontFamily: LAT, fontSize: 60, color: "#fff", opacity: p(T, at2 + 0.5, 0.1) }}>←</span>
      <span style={{ fontFamily: FA, fontSize: 96, color: RED, opacity: p(T, at2 + 0.6, 0.1), transform: `scale(${outB(p(T, at2 + 0.6, 0.3))})`, display: "inline-block" }}>+۴۴٪ <span style={{ fontSize: 36, color: "#fff" }}>ترمز</span></span>
    </div>
  </div>);
};
export { INK };
