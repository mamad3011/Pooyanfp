// V40B · «اشتباهِ رایج #۲» in our 2D explainer style (owner's style ref uploads/style-ref-20261124.mp4: red question banner,
// dark textured ground, dotted route, flat icons, white paper tags, red stamps, red timers, white captions with a yellow word).
// Step 1: the 3-second hook (3 beats) for approval.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FA, FAB, LAT } from "../v15/Video";

export const V40B_FPS = 30; export const V40B_HOOK_DUR = 3.0;
export const RED = "#D7262B", YEL = "#FFD21F", INK = "#F4F1EA", BG = "#0e0d10";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const fa = (s: string | number) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ── shared look
export const Ground: React.FC<{ f: number; tone?: string }> = ({ f, tone = "#17141a" }) => (<>
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${tone} 0%, ${BG} 75%)` }} />
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.22, mixBlendMode: "overlay" }}>
    <filter id="v40bt"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={4} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#v40bt)" />
  </svg>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay" }}>
    <filter id="v40bg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#v40bg)" />
  </svg>
</>);
export const Banner: React.FC<{ T: number; at: number; kicker: string; title: React.ReactNode }> = ({ T, at, kicker, title }) => {
  const k = outB(p(T, at, 0.28));
  return (<div style={{ position: "absolute", top: 120, left: 0, right: 0, height: 290, background: RED, transform: `translateY(${(1 - k) * -460}px)`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", direction: "rtl", padding: "34px 56px 0" }}>
    <div style={{ fontFamily: FAB, fontSize: 34, color: "rgba(255,255,255,0.85)" }}>{kicker}</div>
    <div style={{ fontFamily: FA, fontSize: 92, color: "#fff", lineHeight: 1.2, whiteSpace: "nowrap", marginTop: 6, transform: `scale(${lerp(1.1, 1, outQ(p(T, at + 0.08, 0.25)))})`, transformOrigin: "right center" }}>{title}</div>
  </div>);
};
export const Tag: React.FC<{ T: number; at: number; x: number; y: number; children: React.ReactNode; rot?: number; size?: number; bg?: string; color?: string; anchor?: "c" | "r" | "l" }> = ({ T, at, x, y, children, rot = -3, size = 58, bg = INK, color = "#0b0b0c", anchor = "c" }) =>
  T < at ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(${anchor === "c" ? "-50%" : anchor === "r" ? "-100%" : "0"}, -50%) rotate(${rot}deg) scale(${outB(p(T, at, 0.28))})`, opacity: p(T, at, 0.05), whiteSpace: "nowrap" }}>
    <span style={{ display: "inline-block", fontFamily: FA, fontSize: size, color, background: bg, padding: "2px 22px 12px", direction: "rtl", boxShadow: "0 10px 24px rgba(0,0,0,0.55)", border: "2px solid rgba(0,0,0,0.15)" }}>{children}</span></div>;
export const Timer: React.FC<{ x: number; y: number; sec: number; label?: string; color?: string; size?: number; anchor?: "r" | "l" }> = ({ x, y, sec, label, color = RED, size = 64, anchor = "r" }) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${anchor === "r" ? "-100%" : "0"})`, textAlign: anchor === "r" ? "right" : "left" }}>
    {label ? <div style={{ fontFamily: FAB, fontSize: 28, color: "rgba(255,255,255,0.7)", direction: "rtl" }}>{label}</div> : null}
    <div style={{ fontFamily: FA, fontSize: size, color, letterSpacing: 2, textShadow: `0 0 24px ${color}55` }}>{fa(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`)}</div>
  </div>;
};
export const Caption: React.FC<{ T: number; at: number; until: number; words: { w: string; hi?: "y" | "r" }[] }> = ({ T, at, until, words }) => {
  if (T < at || T > until) return null;
  const n = words.length, k = Math.min(n, Math.floor(p(T, at, Math.max(0.3, (until - at) * 0.7)) * n) + 1);
  return <div style={{ position: "absolute", top: 1500, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 64, lineHeight: 1.3 }}>
    {words.map((w, i) => <span key={i} style={{ color: i >= k ? "rgba(255,255,255,0.35)" : w.hi === "y" ? YEL : w.hi === "r" ? "#ff4a4f" : "#fff", textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>{w.w}{i < n - 1 ? " " : ""}</span>)}
  </div>;
};
// flat top-view car (points up)
export const CarTop: React.FC<{ color: string; w?: number }> = ({ color, w = 64 }) => (
  <svg width={w} height={w * 2} viewBox="0 0 40 80" style={{ filter: `drop-shadow(0 0 14px ${color}66) drop-shadow(0 8px 10px rgba(0,0,0,0.6))` }}>
    <rect x={4} y={4} width={32} height={72} rx={12} fill={color} />
    <path d="M9 24 Q20 17 31 24 L29 34 L11 34 Z" fill="#14161b" />
    <rect x={10} y={36} width={20} height={18} rx={4} fill={color} stroke="rgba(0,0,0,0.25)" />
    <path d="M11 56 L29 56 L30 64 Q20 68 10 64 Z" fill="#14161b" />
    <rect x={8} y={5} width={7} height={4} rx={2} fill="#fff8d6" /><rect x={25} y={5} width={7} height={4} rx={2} fill="#fff8d6" />
    <rect x={8} y={72} width={8} height={3} rx={1.5} fill="#ff2a2a" /><rect x={24} y={72} width={8} height={3} rx={1.5} fill="#ff2a2a" />
  </svg>
);
// winding route (cubic chain) — also used to place the cars
const RP: [number, number][] = [[270, 1420], [110, 1270], [580, 1310], [610, 1150], [650, 990], [150, 1040], [250, 880], [350, 710], [930, 880], [860, 660]];
export const route = (t: number, off = 0): [number, number, number] => {
  const segs = 3, s = Math.min(segs - 1, Math.floor(t * segs)), u = t * segs - s;
  const [a, b, c, d] = [RP[s * 3], RP[s * 3 + 1], RP[s * 3 + 2], RP[s * 3 + 3]]; const m = 1 - u;
  const x = m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], y = m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1];
  const dx = 3 * m * m * (b[0] - a[0]) + 6 * m * u * (c[0] - b[0]) + 3 * u * u * (d[0] - c[0]), dy = 3 * m * m * (b[1] - a[1]) + 6 * m * u * (c[1] - b[1]) + 3 * u * u * (d[1] - c[1]);
  const L = Math.hypot(dx, dy) || 1; return [x + (-dy / L) * off, y + (dx / L) * off, (Math.atan2(dy, dx) * 180) / Math.PI + 90];
};
export const Route: React.FC<{ draw: number; done?: number }> = ({ draw, done = 0 }) => {
  const poly = (to: number) => { const n = Math.max(2, Math.round(160 * to)); let o = ""; for (let i = 0; i < n; i++) { const q = route((i / (n - 1)) * to); o += `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } return o; };
  const d = poly(Math.max(0.001, draw)), dd = poly(Math.max(0.001, done));
  const [ex, ey] = route(1), [sx, sy] = route(0);
  return (<svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <path d={d} stroke="#0a090b" strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke="#2b2a31" strokeWidth={58} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {done > 0 ? <path d={dd} stroke={RED} strokeWidth={58} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} /> : null}
    <path d={d} stroke="rgba(255,255,255,0.75)" strokeWidth={4} fill="none" strokeDasharray="18 18" />
    <circle cx={sx} cy={sy} r={14} fill="#fff" />
    {draw > 0.98 ? <g><circle cx={ex} cy={ey} r={34} fill="none" stroke={RED} strokeWidth={5} /><circle cx={ex} cy={ey} r={16} fill={RED} stroke="#fff" strokeWidth={4} /></g> : null}
  </svg>);
};

export const V40BHook: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V40B_FPS;
  const B1 = 1.0, B2 = 2.0;
  const zoom = lerp(1.0, 1.08, inOut(p(T, 0, 3))) + (T > B2 ? 0.06 * outQ(p(T, B2, 0.5)) : 0);
  // yellow (120) leaves at 0.35, white (100) at 1.0; scaled so the yellow arrives at 2.0 (100 → 2.4 at the same pace)
  const ty = clamp(inOut(p(T, 0.35, 1.65))), tw = clamp(p(T, 1.0, 1.65 * 1.2) * 0.98);
  const [yx, yy, ya] = route(ty, 14), [wx, wy, wa] = route(tw, -14);
  const amp = [0.02, B1, B2].reduce((a, h) => a + (T >= h && T < h + 0.25 ? 14 * (1 - (T - h) / 0.25) : 0), 0);
  const n = Math.floor(T * 60), jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const flash = [B1, B2].reduce((a, h) => a + (T >= h && T < h + 0.08 ? 0.35 * (1 - (T - h) / 0.08) : 0), 0);
  const [ex, ey] = route(1);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) scale(${zoom})`, transformOrigin: "50% 60%" }}>
        <Ground f={f} />
        <Route draw={outQ(p(T, 0.1, 0.7))} done={ty} />
        {T >= 0.35 ? <div style={{ position: "absolute", left: yx, top: yy, transform: `translate(-50%, -50%) rotate(${ya}deg)` }}><CarTop color={YEL} /></div> : null}
        {T >= 1.0 ? <div style={{ position: "absolute", left: wx, top: wy, transform: `translate(-50%, -50%) rotate(${wa}deg)`, opacity: p(T, 1.0, 0.1) }}><CarTop color="#ffffff" /></div> : null}
        <Tag T={T} at={0.45} x={yx + 70} y={yy - 70} anchor="l" bg={YEL}>۱۲۰</Tag>
        <Tag T={T} at={1.08} x={wx - 70} y={wy - 40} anchor="r" rot={3}>۱۰۰</Tag>
        <Tag T={T} at={0.8} x={ex} y={ey - 90} size={44} rot={2}>مقصد</Tag>
        <Tag T={T} at={0.6} x={720} y={1240} size={42} rot={-4}>۵۰ کیلومتر</Tag>
      </AbsoluteFill>
      <Banner T={T} at={0} kicker="۵۰ کیلومتر جاده · ۱۰۰ یا ۱۲۰؟" title={<>۱۲۰ برونی، <span style={{ color: YEL }}>زودتر</span> می‌رسی؟</>} />
      <div style={{ position: "absolute", top: 450, right: 60, background: "rgba(0,0,0,0.6)", padding: "6px 18px 10px", border: "2px solid rgba(255,210,31,0.4)", opacity: p(T, 0.35, 0.1) }}><Timer x={0} y={0} anchor="l" sec={ty * 25 * 60} label="با ۱۲۰" color={YEL} size={66} /></div>
      {T >= 1.0 ? <div style={{ position: "absolute", top: 450, left: 60, background: "rgba(0,0,0,0.6)", padding: "6px 18px 10px", border: "2px solid rgba(255,255,255,0.25)", opacity: p(T, 1.0, 0.1) }}><Timer x={0} y={0} anchor="l" sec={tw * 30 * 60} label="با ۱۰۰" color="#fff" size={66} /></div> : null}
      {T >= B2 ? <>
        <div style={{ position: "absolute", top: 820, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: 200, color: RED, WebkitTextStroke: "6px #0e0d10", paintOrder: "stroke", textShadow: "0 20px 60px rgba(0,0,0,0.8)", transform: `scale(${lerp(2.2, 1, outQ(p(T, B2, 0.18)))}) rotate(-4deg)`, opacity: p(T, B2, 0.05), direction: "rtl" }}>چقدر؟</div>
        <Tag T={T} at={B2 + 0.3} x={540} y={1110} size={60} rot={3}>جوابش شوکه‌ت می‌کنه 😳</Tag>
      </> : null}
      <Caption T={T} at={0.05} until={3} words={[{ w: "۱۲۰" , hi: "y" }, { w: "تا" }, { w: "می‌ری" }, { w: "که" }, { w: "زودتر", hi: "y" }, { w: "برسی؟" }]} />
      <div style={{ position: "absolute", top: 60, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: "rgba(255,255,255,0.55)" }}>BLACK GARAGE · اشتباهِ رایج #۲</div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V40B_HOOK_LOOK = [0.1, 0.5, 0.9, 1.2, 1.6, 1.95, 2.1, 2.5, 2.95];
export const V40BHookLook: React.FC = () => { const f = useCurrentFrame(); return <V40BHook times={[V40B_HOOK_LOOK[Math.min(f, V40B_HOOK_LOOK.length - 1)]]} />; };
