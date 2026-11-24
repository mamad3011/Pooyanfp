// V40B · HIGH-LEVEL 2D hook (3 s) in the owner's explainer style.
// ① 0–0.7 s: a giant «۱۲۰» slams in over a flat speedometer sweeping into the red · ② 0.7–2.0 s: «۱۲۰» flies into the red
// question banner, a relief map draws, the camera follows the yellow car (light trail, ghosts) racing the white one, timers run
// · ③ 2.0–3.0 s: arrival, freeze-frame (red tint), «چقدر زودتر؟» stamp with shake + «جوابش شوکه‌ت می‌کنه 😳».
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FA, FAB, LAT } from "../v15/Video";
import { BG, CarTop, INK, RED, Tag, YEL, fa, route } from "./Hook";

export const V40B_HOOK2_DUR = 3.0;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const A = 0.7, B = 2.0; // beat starts
const IT: React.FC<{ sec: number; label: string; color: string }> = ({ sec, label, color }) => (<div style={{ textAlign: "center" }}>
  <div style={{ fontFamily: FAB, fontSize: 30, color: "rgba(255,255,255,0.75)", direction: "rtl" }}>{label}</div>
  <div style={{ fontFamily: FA, fontSize: 72, color, letterSpacing: 2, lineHeight: 1.1, textShadow: `0 0 24px ${color}55` }}>{fa(`${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`)}</div>
</div>);

// relief terrain (lit noise) clipped to a land mass with a glowing red border, like a map
const Terrain: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id="rel" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={6} seed={11} result="n" />
        <feDiffuseLighting in="n" surfaceScale={9} lightingColor="#ff9a7a" result="l"><feDistantLight azimuth={225} elevation={38} /></feDiffuseLighting>
        <feComponentTransfer in="l" result="c"><feFuncR type="gamma" exponent="2.2" /><feFuncG type="gamma" exponent="2.2" /><feFuncB type="gamma" exponent="2.2" /></feComponentTransfer>
        <feColorMatrix in="c" type="matrix" values="0.55 0 0 0 0.02  0.12 0 0 0 0.01  0.12 0 0 0 0.015  0 0 0 1 0" />
      </filter>
      <clipPath id="land"><path d="M-40 560 C 160 520 260 600 420 560 S 760 520 880 600 S 1120 640 1120 700 L 1120 1560 C 900 1600 760 1500 560 1560 S 160 1620 -40 1540 Z" /></clipPath>
      <filter id="glow"><feGaussianBlur stdDeviation="7" /></filter>
    </defs>
    <g clipPath="url(#land)"><rect width={1080} height={1920} fill="#3a0d12" /><rect width={1080} height={1920} filter="url(#rel)" opacity={0.5} style={{ mixBlendMode: "luminosity" }} /><rect width={1080} height={1920} fill="#6a1016" opacity={0.35} style={{ mixBlendMode: "multiply" }} /></g>
    <path d="M-40 560 C 160 520 260 600 420 560 S 760 520 880 600 S 1120 640 1120 700 L 1120 1560 C 900 1600 760 1500 560 1560 S 160 1620 -40 1540 Z" fill="none" stroke="#ff3b3b" strokeWidth={6} filter="url(#glow)" opacity={0.8} />
    <path d="M-40 560 C 160 520 260 600 420 560 S 760 520 880 600 S 1120 640 1120 700 L 1120 1560 C 900 1600 760 1500 560 1560 S 160 1620 -40 1540 Z" fill="none" stroke="#ff6a5a" strokeWidth={2.5} />
  </svg>
);
const RoadLine: React.FC<{ draw: number; done: number }> = ({ draw, done }) => {
  const poly = (to: number) => { const n = Math.max(2, Math.round(180 * to)); let o = ""; for (let i = 0; i < n; i++) { const q = route((i / (n - 1)) * to); o += `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } return o; };
  const d = poly(Math.max(0.001, draw)), dd = poly(Math.max(0.001, done)); const [ex, ey] = route(1), [sx, sy] = route(0);
  return (<svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><filter id="rg"><feGaussianBlur stdDeviation="10" /></filter></defs>
    <path d={d} stroke="rgba(0,0,0,0.7)" strokeWidth={84} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 10)" />
    <path d={d} stroke="#26252b" strokeWidth={66} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke="rgba(255,255,255,0.08)" strokeWidth={66} fill="none" strokeLinecap="round" strokeDasharray="1 7" />
    {done > 0.01 ? <><path d={dd} stroke={YEL} strokeWidth={30} fill="none" strokeLinecap="round" filter="url(#rg)" opacity={0.75} />
      <path d={dd} stroke={YEL} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.95} /></> : null}
    <path d={d} stroke="rgba(255,255,255,0.85)" strokeWidth={4} fill="none" strokeDasharray="20 18" />
    <circle cx={sx} cy={sy} r={16} fill="#fff" stroke="#000" strokeWidth={3} />
    {draw > 0.97 ? <g><circle cx={ex} cy={ey} r={30} fill="none" stroke={RED} strokeWidth={5} /><circle cx={ex} cy={ey} r={15} fill={RED} stroke="#fff" strokeWidth={4} /></g> : null}
  </svg>);
};
// flat speedometer: dark arc, red sweep, ticks, needle
export const FlatGauge: React.FC<{ v: number; size: number }> = ({ v, size }) => {
  const a0 = 150, sw = 240, ang = (x: number) => ((a0 + (x / 160) * sw) * Math.PI) / 180, r = 90;
  const arc = (x0: number, x1: number) => `M ${Math.cos(ang(x0)) * r} ${Math.sin(ang(x0)) * r} A ${r} ${r} 0 ${(x1 - x0) / 160 * sw > 180 ? 1 : 0} 1 ${Math.cos(ang(x1)) * r} ${Math.sin(ang(x1)) * r}`;
  return (<svg width={size} height={size} viewBox="-110 -110 220 220">
    <path d={arc(0, 160)} stroke="rgba(255,255,255,0.12)" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d={arc(0, Math.max(0.5, v))} stroke={v > 105 ? RED : YEL} strokeWidth={16} fill="none" strokeLinecap="round" />
    {Array.from({ length: 17 }).map((_, i) => { const a = ang(i * 10); return <line key={i} x1={Math.cos(a) * 70} y1={Math.sin(a) * 70} x2={Math.cos(a) * (i % 2 ? 76 : 80)} y2={Math.sin(a) * (i % 2 ? 76 : 80)} stroke="rgba(255,255,255,0.6)" strokeWidth={i % 2 ? 1.5 : 3} />; })}
    <line x1={0} y1={0} x2={Math.cos(ang(v)) * 66} y2={Math.sin(ang(v)) * 66} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    <circle r={8} fill="#fff" />
  </svg>);
};

export const V40BHook2: React.FC<{ times?: number[]; noCap?: boolean; t?: number }> = ({ times, noCap, t }) => {
  const f = useCurrentFrame();
  const T = t ?? (times ? times[Math.min(f, times.length - 1)] : f / 30);
  // race: yellow leaves at A, arrives at B; white leaves with it but is at 25/30 of the way at B
  const ty = clamp(inOut(p(T, A, B - A))), tw = clamp(inOut(p(T, A, B - A)) * (25 / 30));
  const [yx, yy, ya] = route(ty, 15), [wx, wy, wa] = route(tw, -15);
  // camera: wide on the map, then follows the yellow car, then pushes in on arrival
  const follow = inOut(p(T, A + 0.15, 0.5)) * (1 - 0.6 * outQ(p(T, B, 0.6)));
  const zoom = lerp(1.0, 1.45, follow) + (T > B ? 0.12 * outQ(p(T, B, 0.5)) : 0);
  const camX = (540 - yx) * follow, camY = (1020 - yy) * follow;
  const hits = [A, B];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.28 ? (h === B ? 24 : 16) * (1 - (T - h) / 0.28) : 0), 0);
  const n = Math.floor(T * 60), jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const flash = hits.reduce((a, h) => a + (T >= h && T < h + 0.07 ? 0.5 * (1 - (T - h) / 0.07) : 0), 0);
  const v = Math.min(126, lerp(0, 120, outB(p(T, 0.02, 0.5)))) + (T > 0.5 ? Math.sin(T * 60) * 1.5 : 0);
  const frozen = T >= B + 0.05;
  const ghosts = [0.05, 0.1, 0.15, 0.2];
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {/* ── map world (beats 2–3) */}
      <AbsoluteFill style={{ opacity: p(T, A - 0.05, 0.12), transform: `translate(${jx}px, ${jy}px) translate(${camX * zoom}px, ${camY * zoom}px) scale(${zoom})`, transformOrigin: "540px 1020px",
        filter: frozen ? `saturate(${lerp(1, 0.35, p(T, B + 0.05, 0.25))}) contrast(1.1)` : undefined }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1c1418 0%, #0b0a0d 70%)" }} />
        <Terrain />
        <RoadLine draw={outQ(p(T, A, 0.45))} done={ty} />
        {ghosts.map((g, i) => { const [gx, gy, gaa] = route(clamp(inOut(p(T - g, A, B - A))), 15); return T - g > A ? <div key={i} style={{ position: "absolute", left: gx, top: gy, transform: `translate(-50%, -50%) rotate(${gaa}deg)`, opacity: 0.22 - i * 0.05 }}><CarTop color={YEL} w={60} /></div> : null; })}
        {T >= A ? <div style={{ position: "absolute", left: wx, top: wy, transform: `translate(-50%, -50%) rotate(${wa}deg)` }}><CarTop color="#ffffff" w={60} /></div> : null}
        {T >= A ? <div style={{ position: "absolute", left: yx, top: yy, transform: `translate(-50%, -50%) rotate(${ya}deg)` }}><CarTop color={YEL} w={60} /></div> : null}
        <Tag T={T} at={A + 0.1} x={yx + 60} y={yy - 60} anchor="l" bg={YEL} size={54}>۱۲۰</Tag>
        <Tag T={T} at={A + 0.2} x={wx - 60} y={wy - 30} anchor="r" rot={3} size={54}>۱۰۰</Tag>
        <Tag T={T} at={A + 0.35} x={route(1)[0]} y={route(1)[1] - 80} size={40} rot={2}>مقصد</Tag>
        {T >= B ? [0, 0.25, 0.5].map((d, i) => { const q = p(T, B + d, 0.7); const [ex, ey] = route(1); return <div key={i} style={{ position: "absolute", left: ex - 30 - q * 120, top: ey - 30 - q * 120, width: 60 + q * 240, height: 60 + q * 240, borderRadius: "50%", border: `5px solid ${RED}`, opacity: 1 - q }} />; }) : null}
      </AbsoluteFill>
      {frozen ? <AbsoluteFill style={{ background: `rgba(160,10,16,${0.28 * p(T, B + 0.05, 0.2)})`, mixBlendMode: "multiply" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.65) 100%)" }} />

      {/* ── beat 1: giant 120 over a sweeping gauge */}
      {T < A + 0.35 ? (() => { const k = outQ(p(T, A, 0.32)); // fly into the banner
        return <AbsoluteFill style={{ opacity: 1 - p(T, A + 0.2, 0.15) }}>
          <AbsoluteFill style={{ background: BG, opacity: 1 - p(T, A - 0.05, 0.2) }} />
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translate(${jx}px, ${jy}px) scale(${lerp(1, 0.6, k)})`, opacity: 1 - k }}><FlatGauge v={v} size={820} /></div>
          <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: 300, lineHeight: 1, color: YEL, textShadow: `0 0 60px ${YEL}66, 0 24px 60px rgba(0,0,0,0.8)`,
            transform: `translate(${jx + k * 150}px, ${jy - k * 520}px) scale(${lerp(lerp(2.6, 1, outQ(p(T, 0.02, 0.2))), 0.26, k)})` }}>{fa(120)}</div>
          <div style={{ position: "absolute", top: 1100, left: 0, right: 0, textAlign: "center", fontFamily: FAB, fontSize: 56, color: "rgba(255,255,255,0.8)", letterSpacing: 4, opacity: p(T, 0.25, 0.1) * (1 - k) }}>کیلومتر بر ساعت</div>
        </AbsoluteFill>; })() : null}

      {/* ── red question banner (from beat 2) */}
      {T >= A ? (() => { const k = outB(p(T, A, 0.28)); return (
        <div style={{ position: "absolute", top: 120, left: 0, right: 0, height: 300, background: RED, transform: `translateY(${(1 - k) * -440}px)`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", direction: "rtl", padding: "30px 56px 0" }}>
          <div style={{ fontFamily: FAB, fontSize: 34, color: "rgba(255,255,255,0.85)" }}>۵۰ کیلومتر جاده · ۱۰۰ یا ۱۲۰؟</div>
          <div style={{ fontFamily: FA, fontSize: 100, color: "#fff", lineHeight: 1.2, marginTop: 4, whiteSpace: "nowrap" }}><span style={{ color: YEL }}>۱۲۰</span> برونی، زودتر می‌رسی؟</div>
        </div>); })() : null}
      {T >= A + 0.15 ? <>
        <div style={{ position: "absolute", top: 460, right: 50, background: "rgba(0,0,0,0.7)", padding: "4px 18px 10px", border: `3px solid ${YEL}`, transform: `scale(${outB(p(T, A + 0.15, 0.25))})` }}><IT sec={ty * 25 * 60} label={T >= B ? "۱۲۰ · رسید ✓" : "با ۱۲۰"} color={T >= B ? "#3DDC84" : YEL} /></div>
        <div style={{ position: "absolute", top: 460, left: 50, background: "rgba(0,0,0,0.7)", padding: "4px 18px 10px", border: "3px solid rgba(255,255,255,0.5)", transform: `scale(${outB(p(T, A + 0.25, 0.25))})` }}><IT sec={tw * 30 * 60} label="با ۱۰۰" color="#fff" /></div>
      </> : null}

      {/* ── beat 3: stamp */}
      {T >= B ? <>
        <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, B, 0.04) }}>
          <div style={{ transform: `translate(${jx}px, ${jy}px) rotate(-5deg) scale(${lerp(2.6, 1, outQ(p(T, B, 0.16)))})`, border: `10px solid ${RED}`, background: "rgba(14,13,16,0.85)", padding: "0 40px 26px", fontFamily: FA, fontSize: 150, color: RED, lineHeight: 1.15, direction: "rtl", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>چقدر زودتر؟</div>
        </div>
        <Tag T={T} at={B + 0.32} x={540} y={1170} size={62} rot={3}>جوابش شوکه‌ت می‌کنه 😳</Tag>
        <Tag T={T} at={B + 0.55} x={540} y={1290} size={46} rot={-2} bg={YEL}>تا آخر ببین 👇</Tag>
      </> : null}

      {/* captions */}
      {noCap ? null : (() => { const ws = [["۱۲۰", "y"], ["تا"], ["می‌ری"], ["که"], ["زودتر", "y"], ["برسی؟"]]; const k = Math.min(ws.length, Math.floor(p(T, 0.05, 1.6) * ws.length) + 1);
        return <div style={{ position: "absolute", top: 1500, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 66 }}>
          {ws.map(([w, h], i) => <span key={i} style={{ color: i >= k ? "rgba(255,255,255,0.3)" : h ? YEL : INK, textShadow: "0 6px 24px rgba(0,0,0,0.95)" }}>{w} </span>)}</div>; })()}
      <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: "rgba(255,255,255,0.6)" }}>BLACK GARAGE · <span style={{ fontFamily: FAB, letterSpacing: 0 }}>اشتباهِ رایج #۲</span></div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <filter id="h2g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 50} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#h2g)" />
      </svg>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V40B_HOOK2_LOOK = [0.05, 0.25, 0.55, 0.8, 1.1, 1.5, 1.95, 2.15, 2.6];
export const V40BHook2Look: React.FC = () => { const f = useCurrentFrame(); return <V40BHook2 times={[V40B_HOOK2_LOOK[Math.min(f, V40B_HOOK2_LOOK.length - 1)]]} />; };
