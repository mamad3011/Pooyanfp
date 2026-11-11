// V18B · «افسانه‌ها #۱: BMW M5 E60» — cinematic version on the owner's AI images (uploads/v18-ai, label as AI on Instagram).
// Same 18.6 s timeline / audio as V18 (drop at 7.0 s, 100 BPM). Every still moves: push-ins, parallax depth (cut-out car in front
// of the type), smoke, light flicker, beat punches, strobe, RGB split, vertical smear.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";

export const V18B_FPS = 30;
export const V18B_DUR = 18.6;
export const V18B_FRAMES = Math.round(V18B_DUR * V18B_FPS);
export const V18B_LOOK = [0.05, 2.0, 4.0, 4.9, 5.8, 6.7, 7.05, 7.6, 8.6, 9.6, 10.2, 10.9, 11.8, 12.5, 13.1, 13.7, 14.3, 14.9, 15.5, 16.3, 17.5, 18.4];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DROP = 7.0, BEAT = 0.6;
const beatK = (T: number) => (T < DROP ? 0 : 1 - ((T - DROP) % BEAT) / BEAT);
const ai = (n: string) => staticFile(`v18/ai/${n}`);

// full-frame still with a camera move: scale, focus point (0..1), slight rotation
const Still: React.FC<{ n: string; s: number; fx?: number; fy?: number; rot?: number; filter?: string; style?: React.CSSProperties }> = ({ n, s, fx = 0.5, fy = 0.5, rot = 0, filter, style }) => (
  <Img src={ai(n)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover", transformOrigin: `${fx * 100}% ${fy * 100}%`, transform: `scale(${s}) rotate(${rot}deg)`, filter, ...style }} />
);
const Glow: React.FC<{ x: number; y: number; r: number; color: string; o: number }> = ({ x, y, r, color, o }) => (
  <div style={{ position: "absolute", left: x * 1080 - r, top: y * 1920 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color}, transparent 65%)`, mixBlendMode: "screen", opacity: o }} />
);
const Smoke: React.FC<{ T: number; opacity: number; from?: number; y?: number; scale?: number; flip?: boolean }> = ({ T, opacity, from = 0, y = 0, scale = 1.6, flip }) => {
  const f = useCurrentFrame();
  return (
    <Sequence from={f - Math.round(T * 30)} layout="none">
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity, WebkitMaskImage: "linear-gradient(0deg, black 0%, black 40%, transparent 78%)", transform: `translateY(${y}px) scale(${scale}) ${flip ? "scaleX(-1)" : ""}` }}>
        <OffthreadVideo src={staticFile("v18/footage/s06a.mp4")} muted startFrom={Math.round(from * 30)} style={{ width: 1080, height: 1920, objectFit: "cover", filter: "brightness(1.9) contrast(1.5) saturate(0)" }} />
      </AbsoluteFill>
    </Sequence>
  );
};
const Big: React.FC<{ T: number; at: number; text: string; y: number; size: number; color?: string; outline?: boolean }> = ({ T, at, text, y, size, color = C.ink, outline }) => {
  if (T < at) return null;
  const k = outQ(p(T, at, 0.14));
  return <div style={{ position: "absolute", top: y, left: -200, right: -200, textAlign: "center", fontFamily: LAT, fontSize: size, lineHeight: 1, letterSpacing: -4, color: outline ? "transparent" : color, WebkitTextStroke: outline ? `5px ${color}` : undefined,
    transform: `scale(${lerp(1.7, 1, k)})`, opacity: clamp(k * 2), filter: `blur(${(1 - k) * 12}px)`, textShadow: outline ? undefined : "0 20px 60px rgba(0,0,0,0.85)" }}>{text}</div>;
};
const Label: React.FC<{ T: number; at: number; text: string; y: number; size?: number; color?: string }> = ({ T, at, text, y, size = 64, color = C.ink }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: size, color, direction: "rtl", opacity: p(T, at, 0.12), transform: `translateY(${(1 - outQ(p(T, at, 0.25))) * 30}px)`, textShadow: "0 8px 30px rgba(0,0,0,0.95)" }}>{text}</div>;

const Bubble: React.FC<{ T: number }> = ({ T }) => {
  const o = 1 - p(T, 4.2, 0.4);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 250, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - outB(p(T, 0, 0.35))) * -40}px)` }}>
      <div style={{ background: "#fff", borderRadius: 34, padding: "22px 34px 30px", direction: "rtl", textAlign: "center", fontFamily: FA, fontSize: 52, lineHeight: 1.45, color: "#0d0d0d", boxShadow: "0 18px 50px rgba(0,0,0,0.55)" }}>
        سالِ ۲۰۰۵، BMW یه موتورِ <span style={{ fontFamily: LAT }}>V10</span>، مثلِ ماشین‌های فرمول یکِ اون دوران، گذاشت تو یه سدان…
      </div>
    </div>
  );
};

export const V18BVideo: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V18B_FPS;
  const n = Math.floor(T * 60);
  const bk = beatK(T);
  const sh = (T < 4.2 ? 4 : T < DROP ? 1 : 0) + (T >= DROP ? 24 * Math.pow(bk, 3) : 0);
  const jx = (random(`x${n}`) - 0.5) * 2 * sh, jy = (random(`y${n}`) - 0.5) * 2 * sh;
  const punch = T >= DROP ? 1 + 0.08 * Math.pow(bk, 2) : 1;
  const flash = (T >= DROP && T < DROP + 0.16 ? 1 - p(T, DROP, 0.16) : 0) + (T >= 12.4 && T < 15.6 ? 0.3 * Math.pow(bk, 6) : 0) + (T >= 9.4 && T < 9.5 ? 0.5 : 0);
  const rgb = T >= DROP && T < 15.6 ? Math.pow(bk, 4) * 18 : 0;
  const smear = T >= 11.5 && T < 12.2 ? Math.sin(p(T, 11.5, 0.7) * Math.PI) : 0;

  let scene: React.ReactNode = null;
  if (T < 4.6) {
    const k = p(T, 0, 4.6);
    const lamp = 0.6 + 0.4 * (random(`lamp${Math.floor(T * 12)}`) > 0.15 ? 1 : 0.2);
    scene = (<AbsoluteFill style={{ opacity: 1 - p(T, 4.2, 0.4) }}>
      <Still n="burnout.jpg" s={lerp(1.0, 1.14, outQ(k) * 0.3 + k * 0.7)} fx={0.35} fy={0.52} filter={`brightness(${0.95 + 0.05 * Math.sin(T * 40)}) contrast(1.08)`} />
      <Glow x={0.11} y={0.49} r={110} color="rgba(220,235,255,0.6)" o={(0.25 + 0.25 * Math.sin(T * 27) ** 2) * (1 - p(T, 0.4, 3))} />
      <Glow x={0.52} y={0.49} r={120} color="rgba(220,235,255,0.6)" o={(0.25 + 0.25 * Math.cos(T * 23) ** 2) * (1 - p(T, 0.4, 3))} />
      <Glow x={0.14} y={0.16} r={160} color="rgba(255,240,210,0.6)" o={lamp * 0.6} />
      <Smoke T={T} opacity={0.55} from={2} y={260} scale={1.7} />
      <Smoke T={T} opacity={0.4} from={6} y={200} scale={1.9} flip />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 85% 45%, rgba(227,38,44,${0.15 + 0.1 * Math.sin(T * 9)}), transparent 70%)`, mixBlendMode: "screen" }} />
    </AbsoluteFill>);
  } else if (T < DROP) {
    const ign = outQ(p(T, 5.15, 0.9));                          // the eyes ignite with the riser
    const k = p(T, 4.2, 2.8);
    scene = (<AbsoluteFill style={{ background: "#000", opacity: p(T, 4.2, 0.4) * (1 - p(T, 6.88, 0.1)) }}>
      <Still n="eyes.jpg" s={lerp(1.0, 1.16, k)} fx={0.5} fy={0.5} filter={`brightness(${lerp(0.25, 1.0, ign)}) contrast(1.1)`} />
      <Glow x={0.235} y={0.505} r={150} color="rgba(255,30,30,0.9)" o={ign * (0.7 + 0.3 * Math.sin(T * 14))} />
      <Glow x={0.785} y={0.505} r={150} color="rgba(255,30,30,0.9)" o={ign * (0.7 + 0.3 * Math.sin(T * 14 + 1))} />
      <Label T={T} at={4.8} text="این شاهکار ساخته شد…" y={560} size={62} />
    </AbsoluteFill>);
  } else if (T < 8.2) {
    scene = (<AbsoluteFill style={{ background: "#000" }}>
      <Still n="engine.jpg" s={lerp(1.25, 1.08, outQ(p(T, DROP, 0.5)))} fx={0.5} fy={0.55} filter="contrast(1.1) brightness(0.9)" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 38%, transparent 55%, rgba(0,0,0,0.7) 100%)" }} />
      <Big T={T} at={DROP} text="V10" y={260} size={470} color={C.red} />
      <Label T={T} at={7.6} text="۵ لیتر · ۱۰ سیلندر" y={1660} size={64} />
    </AbsoluteFill>);
  } else if (T < 9.4) {
    const hp = Math.round(lerp(0, 507, outQ(p(T, 8.2, 0.55))));
    const k = p(T, 8.2, 1.2);
    scene = (<AbsoluteFill style={{ background: "#000" }}>
      <Still n="rear.jpg" s={lerp(1.12, 1.04, k)} fx={0.55} fy={0.6} />
      <Big T={T} at={8.2} text={String(hp)} y={330} size={430} />
      <Img src={ai("rear_cut.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "55% 60%", transform: `scale(${lerp(1.12, 1.04, k)})` }} />
      <Label T={T} at={8.3} text="اسب بخار" y={790} size={80} color={C.red} />
      <Glow x={0.47} y={0.49} r={120} color="rgba(255,30,30,0.9)" o={0.6 + 0.4 * Math.pow(bk, 2)} />
      <Glow x={0.93} y={0.49} r={120} color="rgba(255,30,30,0.9)" o={0.6 + 0.4 * Math.pow(bk, 2)} />
    </AbsoluteFill>);
  } else if (T < 10.6) {
    const k = outQ(p(T, 9.4, 1.2));
    scene = (<AbsoluteFill style={{ background: "#000" }}>
      <Still n="tacho.jpg" s={lerp(1.15, 1.65, k)} fx={0.53} fy={0.5} rot={lerp(-2, 1, k)} filter={`brightness(${1 + 0.3 * Math.pow(bk, 3)}) saturate(1.15)`} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 35%)" }} />
      <Big T={T} at={9.45} text="8250" y={1380} size={260} color={T > 10.0 ? C.red : C.ink} />
      <Label T={T} at={9.6} text="دور در دقیقه" y={1660} size={62} />
    </AbsoluteFill>);
  } else if (T < 12.2) {
    const sec = lerp(0, 4.7, outQ(p(T, 10.6, 0.7)));
    const k = p(T, 10.6, 1.6);
    scene = (<AbsoluteFill style={{ background: "#000" }}>
      <Still n="speed.jpg" s={lerp(1.05, 1.18, k)} fx={0.45} fy={0.6} style={{ transform: `translateX(${lerp(40, -60, k)}px) scale(${lerp(1.05, 1.18, k)})` }} />
      {/* speed streaks */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.35, backgroundImage: "repeating-linear-gradient(0deg, transparent 0 22px, rgba(255,200,140,0.18) 22px 24px)", transform: `translateX(${-((T * 2400) % 600)}px)`, filter: "blur(2px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 32%)" }} />
      <Label T={T} at={10.6} text="۰ تا ۱۰۰" y={190} size={84} />
      <Big T={T} at={10.6} text={`${sec.toFixed(1)}s`} y={300} size={300} color={C.red} />
    </AbsoluteFill>);
  } else if (T < 15.6) {
    const i = Math.max(0, Math.floor((T - 12.4) / BEAT));
    const shots: [string, number, number, number][] = [["eyes.jpg", 2.4, 0.24, 0.5], ["engine.jpg", 1.9, 0.6, 0.42], ["rear.jpg", 2.2, 0.72, 0.47], ["tacho.jpg", 2.0, 0.53, 0.5], ["speed.jpg", 1.8, 0.62, 0.62], ["burnout.jpg", 1.5, 0.35, 0.5]];
    const s = shots[Math.min(shots.length - 1, i)];
    const strobe = Math.floor((T - 12.4) / (BEAT / 2)) % 2 === 0;
    const kk = 1 - bk;
    scene = (<AbsoluteFill style={{ background: "#000" }}>
      {T < 12.4 ? (<>
        <Still n="rear.jpg" s={1.05} fx={0.5} fy={0.6} />
        <Big T={T} at={12.2} text="M5" y={430} size={820} color={C.red} outline />
        <Img src={ai("rear_cut.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scale(1.05)", transformOrigin: "50% 60%" }} />
      </>) : (<>
        <Still n={s[0]} s={s[1] * lerp(1.0, 1.08, kk)} fx={s[2]} fy={s[3]} filter={strobe ? "contrast(1.2) saturate(1.2)" : "contrast(1.35) saturate(0.4) brightness(1.15)"} />
        <AbsoluteFill style={{ background: strobe ? "transparent" : "rgba(227,38,44,0.18)", mixBlendMode: "screen" }} />
      </>)}
      <div style={{ position: "absolute", top: 1650, left: 0, width: 4000, whiteSpace: "nowrap", fontFamily: LAT, fontSize: 54, letterSpacing: 6, color: "rgba(244,241,234,0.9)", textShadow: "0 4px 16px rgba(0,0,0,0.9)", transform: `translateX(${-((T - 12.2) * 420) % 1400}px)` }}>
        {"V10 · 5.0L · 507 HP · 8250 RPM · 0–100 4.7s · 2005 · ".repeat(5)}
      </div>
    </AbsoluteFill>);
  } else {
    const k = p(T, 15.6, 3);
    scene = (<AbsoluteFill style={{ background: "#000" }}>
      <Still n="burnout.jpg" s={lerp(1.12, 1.0, outQ(k))} fx={0.35} fy={0.52} filter={`brightness(${lerp(0.55, 1, p(T, 17.8, 0.8))})`} />
      <Smoke T={T} opacity={0.5} from={14} y={260} scale={1.7} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${0.8 * (1 - p(T, 18.0, 0.5))}) 0%, rgba(0,0,0,0) 40%)` }} />
      <div style={{ position: "absolute", top: 280, left: 0, right: 0, textAlign: "center", opacity: p(T, 15.7, 0.25) * (1 - p(T, 18.1, 0.35)), transform: `scale(${outB(p(T, 15.7, 0.35))})` }}>
        <div style={{ fontFamily: LAT, fontSize: 64, letterSpacing: 10, color: "rgba(244,241,234,0.85)" }}>BMW M5 · E60</div>
        <div style={{ fontFamily: FA, fontSize: 104, color: C.ink, direction: "rtl", marginTop: 16, textShadow: "0 10px 40px rgba(0,0,0,0.9)" }}>نمره بده <span style={{ color: C.red }}>۱ تا ۱۰</span> 👇</div>
      </div>
      <div style={{ position: "absolute", top: 1660, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p(T, 16.2, 0.3) * (1 - p(T, 18.1, 0.35)) }}>
        <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
        <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.ink }}>BLACK GARAGE</div>
      </div>
    </AbsoluteFill>);
  }

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) scale(${punch})`, filter: smear > 0 ? `blur(${smear * 3}px)` : undefined }}>
        <AbsoluteFill style={{ transform: smear > 0 ? `scaleY(${1 + smear * 1.6})` : undefined }}>
          {scene}
          {rgb > 7 ? <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.28, transform: `translateX(${rgb}px)`, filter: "sepia(1) saturate(8) hue-rotate(-50deg)" }}>{scene}</AbsoluteFill> : null}
        </AbsoluteFill>
      </AbsoluteFill>
      <Bubble T={T} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.85 }}>
        <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
        <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>افسانه‌ها #۱</div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(1, flash), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V18BLook: React.FC = () => <V18BVideo times={V18B_LOOK} />;
