// V40A · HIGH-LEVEL 3-second hook (3 beats): sculpted cars, shadows, bloom, light trails, dust, kinetic type.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FA } from "../v15/Video";
import { Clock, Gauge, Grain, Pill, Stamp, Streaks } from "../v40/Video";
import { Cam2, Car2, Dust, LANE2, Mountains2, P2, Rig2, Road2, SkyDome, Trees2, project2 } from "./World2";

const FPS = 30; export const HOOK2_DUR = 3.0;
const YEL = "#FFD21F";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (s: number) => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
const B1 = 1.0, B2 = 2.0;
const YS = 58, WS = 44;

const st = (T: number) => {
  const yx = LANE2 * 0.5, wx = -LANE2 * 0.5, yz = -YS * T, wz = -WS * T - 9;
  const beat = T < B1 ? 0 : T < B2 ? 1 : 2; const bt = T - [0, B1, B2][beat];
  let cam: Cam2;
  if (beat === 0) {
    const k = inOut(p(T, 0, 0.95)); const sh = T > 0.3 && T < 0.8 ? 0.05 : 0.015;
    cam = { pos: [yx + lerp(2.3, 0.2, k) + (rnd(T * 97) - 0.5) * sh, lerp(0.55, 2.7, k) + (rnd(T * 53) - 0.5) * sh, yz + lerp(5.2, 10, k)], look: [yx - 0.3, lerp(0.8, 1.3, k), yz - 22], fov: lerp(58, 74, outQ(p(T, 0.28, 0.4))), roll: lerp(0.06, 0, k) };
  } else if (beat === 1) {
    const mid = (yz + wz) / 2 - 4, a = lerp(-0.55, 0.15, inOut(bt)), d = 13;
    cam = { pos: [Math.sin(a) * d, lerp(25, 19, inOut(bt)), mid + Math.cos(a) * d], look: [0, 0, mid], fov: 56 };
  } else {
    cam = { pos: [yx - 3.9, 0.75, yz - lerp(21, 9.5, outQ(p(bt, 0, 0.95)))], look: [yx + 0.2, 1.0, yz + 1], fov: 44, roll: -0.03 };
  }
  return { yx, wx, yz, wz, beat, bt, cam };
};

const World: React.FC<{ T: number }> = ({ T }) => {
  const s = st(T); const cz = s.cam.pos[2];
  return (<>
    <Rig2 cam={s.cam} bloom={s.beat === 2 ? 0.65 : 0.6} sunDir={[0.12, 0.32, -1]} shadowAt={[0, 0, s.yz]} />
    <SkyDome cz={cz} />
    <Road2 cz={cz} stretch={s.beat === 0 ? 1.6 : 1} />
    <Trees2 cz={cz} />
    <Mountains2 cz={cz} />
    <Car2 x={s.yx} z={s.yz} color={P2.yel} trail={s.beat === 1 ? 16 : s.beat === 2 ? 0 : 0} />
    <Car2 x={s.wx} z={s.wz} color={P2.white} trail={s.beat === 1 ? 11 : 0} />
    <Dust T={T} path={(t) => [LANE2 * 0.5, -YS * t]} />
  </>);
};

// kinetic type: words drop in one by one (blur + scale), highlighted words in yellow
const KText: React.FC<{ T: number; at: number; y: number; size: number; lines: { w: string; hi?: boolean }[][] }> = ({ T, at, y, size, lines }) => {
  let k = 0;
  return (<div style={{ position: "absolute", top: y, left: 30, right: 30, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: size, lineHeight: 1.12 }}>
    {lines.map((ln, li) => <div key={li}>{ln.map((w, wi) => { const t0 = at + (k++) * 0.07; const q = outQ(p(T, t0, 0.22));
      return <span key={wi} style={{ display: "inline-block", margin: "0 0.12em", color: w.hi ? YEL : "#fff", opacity: p(T, t0, 0.06), transform: `translateY(${(1 - q) * 60}px) scale(${lerp(1.5, 1, q)})`, filter: q < 0.98 ? `blur(${(1 - q) * 14}px)` : undefined,
        textShadow: w.hi ? "0 0 40px rgba(255,200,20,0.55), 0 12px 40px rgba(0,0,0,0.9)" : "0 12px 40px rgba(0,0,0,0.9)", WebkitTextStroke: "2px rgba(0,0,0,0.25)" }}>{w.w}</span>; })}</div>)}
  </div>);
};
const Tag: React.FC<{ x: number; y: number; text: string; bg: string; at: number; T: number }> = ({ x, y, text, bg, at, T }) => (
  <div style={{ position: "absolute", left: x - 110, top: Math.max(760, y - 160), width: 220, textAlign: "center", opacity: p(T, at, 0.1), transform: `scale(${outB(p(T, at, 0.3))})` }}>
    <span style={{ fontFamily: FA, fontSize: 72, color: "#0b0c0e", background: bg, padding: "0 24px 10px", borderRadius: 18, boxShadow: `0 0 40px ${bg}88, 0 12px 30px rgba(0,0,0,0.5)` }}>{text}</span>
    <div style={{ width: 4, height: 56, background: bg, margin: "4px auto 0" }} />
  </div>
);

export const V40AHook2: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / FPS;
  const s = st(T);
  const v = Math.min(124, lerp(60, 120, outB(p(T, 0.0, 0.45)))) + (T > 0.45 ? Math.sin(T * 50) * 1.2 : 0);
  const cut = [0, B1, B2].reduce((a, h) => a + (T >= h && T < h + 0.08 ? 0.6 * (1 - (T - h) / 0.08) : 0), 0);
  const whip = s.beat ? 1 - outQ(clamp(s.bt / 0.12)) : 0;
  const spin = (k: number) => Math.floor(rnd(Math.floor(T * 24) * 7 + k) * 60);
  const ty = project2(s.cam, [s.yx, 2.2, s.yz]), wy = project2(s.cam, [s.wx, 2.2, s.wz]);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + whip * 0.12})`, filter: whip > 0.02 ? `blur(${whip * 16}px)` : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, stencil: false }}><World T={T} /></ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 52%, transparent 42%, rgba(0,0,0,0.6) 100%)" }} />
      {s.beat === 0 ? <>
        <Streaks T={T * 1.8} op={lerp(0.15, 0.75, p(T, 0.28, 0.3))} cy={1050} />
        <KText T={T} at={0} y={210} size={160} lines={[[{ w: "۱۲۰", hi: true }, { w: "برونی…" }]]} />
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 0.05, 0.1), transform: `scale(${lerp(1.5, 1, outQ(p(T, 0.05, 0.3)))})` }}><Gauge v={v} size={360} /></div>
      </> : s.beat === 1 ? <>
        <KText T={T} at={B1} y={220} size={124} lines={[[{ w: "چقدر" }, { w: "زودتر", hi: true }], [{ w: "می‌رسی؟" }, { w: "⏱" }]]} />
        <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, transform: `scale(0.7) translateY(${(1 - outQ(p(T, B1 + 0.2, 0.25))) * 140}px)`, opacity: p(T, B1 + 0.2, 0.1) }}>
          <Clock label="با ۱۲۰" sec={spin(1) * 60 + spin(2)} done={false} accent={YEL} />
          <Clock label="با ۱۰۰" sec={spin(3) * 60 + spin(4)} done={false} accent="#ffffff" />
        </div>
        <Tag x={ty[0]} y={ty[1]} text="۱۲۰" bg={YEL} at={B1 + 0.1} T={T} />
        <Tag x={wy[0]} y={wy[1]} text="۱۰۰" bg="#ffffff" at={B1 + 0.18} T={T} />
      </> : <>
        <AbsoluteFill style={{ background: `rgba(227,38,44,${0.22 * (0.5 + 0.5 * Math.sin(T * 26))})`, mixBlendMode: "screen" }} />
        <Stamp T={T} at={B2 + 0.02} y={280} size={122}>جوابش <span style={{ color: YEL }}>شوکه‌ت</span><br />می‌کنه 😳</Stamp>
        <Pill T={T} at={B2 + 0.4} y={1320} text="تا آخر ببین 👇" bg="rgba(255,255,255,0.95)" color="#0b0c0e" size={56} />
      </>}
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <span style={{ fontFamily: FA, fontSize: 32, color: "#fff", background: P2.red, padding: "4px 18px 9px", borderRadius: 12, direction: "rtl" }}>🚫 اشتباهِ رایج #۲</span>
      </div>
      <Grain f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: cut, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const HOOK2_LOOK = [0.05, 0.4, 0.85, 1.15, 1.55, 1.95, 2.15, 2.5, 2.95];
export const V40AHook2Look: React.FC = () => { const f = useCurrentFrame(); return <V40AHook2 times={[HOOK2_LOOK[Math.min(f, HOOK2_LOOK.length - 1)]]} />; };
