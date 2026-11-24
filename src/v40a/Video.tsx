// V40A · «اشتباهِ رایج #۲» — fully animated low-poly 3D motion-graphics version (owner 2026-11-24: «سبک انیمیشنی، موشن گرافی رنگی»).
// Text-only (no VO): music + SFX. Step 1 = the 3-second hook (3 beats), delivered alone for approval.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FA } from "../v15/Video";
import { Clock, Gauge, Grain, Pill, Stamp, Streaks } from "../v40/Video";
import { Barrier, Cam, CamRig, Car, LANE, Lights, Mountains, PAL, Road, Sky, Trees, project } from "./World";

export const V40A_FPS = 30;
const YEL = PAL.yel;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (s: number) => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };

export const HOOK_DUR = 3.0;
const B1 = 1.0, B2 = 2.0;

// ── the hook world: yellow car (120) overtakes white car (100)
const hookState = (T: number) => {
  const yx = LANE * 0.5, wx = -LANE * 0.5;
  const yz = -55 * T, wz = -45 * T - 7;
  const beat = T < B1 ? 0 : T < B2 ? 1 : 2; const bt = T - [0, B1, B2][beat];
  let cam: Cam;
  if (beat === 0) {
    const sh = T > 0.3 && T < 0.75 ? 0.06 : 0.02;
    cam = { pos: [yx - 0.6 + (rnd(T * 97) - 0.5) * sh, 3.0 + (rnd(T * 53) - 0.5) * sh, yz + lerp(13, 9.5, outQ(p(T, 0, 0.9)))], look: [yx - 0.4, 1.2, yz - 22], fov: lerp(50, 70, outQ(p(T, 0.25, 0.45))) };
  } else if (beat === 1) {
    const mid = yz * 0.6 + wz * 0.4;
    cam = { pos: [lerp(10, 5, outQ(bt)), lerp(26, 20, outQ(bt)), mid + 13], look: [0, 0, mid - 1], fov: 58 };
  } else {
    cam = { pos: [yx - 4.2, 1.3, yz - lerp(19, 10.5, outQ(p(bt, 0, 0.9)))], look: [yx + 0.3, 1.1, yz + 1], fov: 46 };
  }
  return { yx, wx, yz, wz, beat, bt, cam };
};

const HookWorld: React.FC<{ T: number }> = ({ T }) => {
  const s = hookState(T);
  return (<>
    <CamRig cam={s.cam} />
    <Lights />
    <Road cz={s.cam.pos[2]} />
    <Trees cz={s.cam.pos[2]} />
    <Mountains cz={s.cam.pos[2]} />
    <Car x={s.yx} z={s.yz} color={YEL} />
    <Car x={s.wx} z={s.wz} color={PAL.white} />
    {s.beat === 2 ? <Barrier z={s.yz - 40} /> : null}
  </>);
};

const Tag: React.FC<{ x: number; y: number; text: string; bg: string; at: number; T: number }> = ({ x, y, text, bg, at, T }) => (
  <div style={{ position: "absolute", left: x - 110, top: Math.max(740, y - 150), width: 220, textAlign: "center", opacity: p(T, at, 0.1), transform: `scale(${outB(p(T, at, 0.3))})` }}>
    <span style={{ fontFamily: FA, fontSize: 70, color: "#0b0c0e", background: bg, padding: "0 22px 10px", borderRadius: 18, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>{text}</span>
    <div style={{ width: 4, height: 50, background: bg, margin: "4px auto 0" }} />
  </div>
);

export const V40AHook: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V40A_FPS;
  const s = hookState(T);
  const v = Math.min(124, lerp(60, 120, outB(p(T, 0.0, 0.45)))) + (T > 0.45 ? Math.sin(T * 50) * 1.2 : 0);
  const cut = [0, B1, B2].reduce((a, h) => a + (T >= h && T < h + 0.08 ? 0.55 * (1 - (T - h) / 0.08) : 0), 0);
  const spin = (k: number) => Math.floor(rnd(Math.floor(T * 24) * 7 + k) * 60);
  const [ty, wy] = [project(s.cam, [s.yx, 2.1, s.yz]), project(s.cam, [s.wx, 2.1, s.wz])];
  const [hx, hy, hv] = project(s.cam, [s.yx, 0.75, s.yz - 2.3]);
  return (
    <AbsoluteFill style={{ background: "#07050a", overflow: "hidden" }}>
      <Sky horizon={s.beat === 1 ? 0.1 : s.beat === 2 ? 0.5 : 0.42} />
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, alpha: true, stencil: false }}>
          <HookWorld T={T} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />

      {s.beat === 0 ? <>
        <Streaks T={T * 1.7} op={lerp(0.2, 0.8, p(T, 0.25, 0.3))} cy={1000} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, transparent 40%, rgba(227,38,44,${v > 110 ? 0.42 : 0}) 100%)` }} />
        <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 156, lineHeight: 1.1, color: "#fff", textShadow: "0 14px 50px rgba(0,0,0,0.9)", transform: `scale(${lerp(1.8, 1, outQ(p(T, 0, 0.18)))})` }}><span style={{ color: YEL }}>۱۲۰</span> برونی…</div>
        <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${lerp(1.5, 1, outQ(p(T, 0, 0.3)))})` }}><Gauge v={v} size={380} /></div>
      </> : s.beat === 1 ? <>
        <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 124, lineHeight: 1.15, color: "#fff", textShadow: "0 14px 50px rgba(0,0,0,0.95)", transform: `scale(${outB(p(T, B1, 0.22))})` }}>چقدر <span style={{ color: YEL }}>زودتر</span><br />می‌رسی؟ ⏱</div>
        <Tag x={ty[0]} y={ty[1]} text="۱۲۰" bg={YEL} at={B1 + 0.08} T={T} />
        <Tag x={wy[0]} y={wy[1]} text="۱۰۰" bg="#ffffff" at={B1 + 0.16} T={T} />
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, transform: `scale(0.72) translateY(${(1 - outQ(p(T, B1 + 0.15, 0.25))) * 140}px)`, opacity: p(T, B1 + 0.15, 0.1) }}>
          <Clock label="با ۱۲۰" sec={spin(1) * 60 + spin(2)} done={false} accent={YEL} />
          <Clock label="با ۱۰۰" sec={spin(3) * 60 + spin(4)} done={false} accent="#ffffff" />
        </div>
      </> : <>
        {hv ? <div style={{ position: "absolute", left: hx - 420, top: hy - 420, width: 840, height: 840, borderRadius: 420, background: "radial-gradient(circle, rgba(255,247,214,0.55) 0%, rgba(255,247,214,0.12) 30%, rgba(255,247,214,0) 60%)", mixBlendMode: "screen" }} /> : null}
        <AbsoluteFill style={{ background: `rgba(227,38,44,${0.26 * (0.5 + 0.5 * Math.sin(T * 26))})` }} />
        <Stamp T={T} at={B2} y={300} size={120}>جوابش <span style={{ color: YEL }}>شوکه‌ت</span><br />می‌کنه 😳</Stamp>
        <Pill T={T} at={B2 + 0.35} y={1300} text="تا آخر ببین 👇" bg="rgba(255,255,255,0.94)" color="#0b0c0e" size={54} />
      </>}

      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <span style={{ fontFamily: FA, fontSize: 32, color: "#fff", background: PAL.red, padding: "4px 18px 9px", borderRadius: 12, direction: "rtl" }}>🚫 اشتباهِ رایج #۲</span>
      </div>
      <Grain f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: cut, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V40A_HOOK_LOOK = [0.1, 0.45, 0.85, 1.15, 1.6, 1.95, 2.1, 2.5, 2.95];
export const V40AHookLook: React.FC = () => { const f = useCurrentFrame(); return <V40AHook times={[V40A_HOOK_LOOK[Math.min(f, V40A_HOOK_LOOK.length - 1)]]} />; };
