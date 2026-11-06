// Black Garage «ادیت حسی» v3 — 16 s vertical, beat-cut on Hard Mode (100 bpm, drop at 4.8 s).
// Clips: public/vibe/p00..p11.mp4 (km77 1080p archive + Wikimedia Commons hi-res details, graded; plates replaced). Audio mixed separately.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";

export const VIBE_FPS = 30;
export const VIBE_FRAMES = 16 * 30;
const LAT = "VbLat";
const FA = "VbFa";
const fh = delayRender("vibe fonts");
Promise.all(
  [[LAT, "v04/fonts/InterDisplay-BlackItalic.otf"], [FA, "fonts/Vazirmatn-Black.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(fh)).catch(() => continueRender(fh));

const C = { ink: "#F4F1EA", red: "#E3262C" };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DROP = 4.8;

// [clip, start, end, playbackRate]
const CUTS: [string, number, number, number][] = [
  ["p00", 0.0, 1.2, 1], ["p01", 1.2, 2.4, 1], ["p02", 2.4, 3.6, 1], ["p03", 3.6, 4.2, 1], ["p04", 4.2, 4.8, 1],
  ["p05", 4.8, 6.6, 0.6], ["p06", 6.6, 7.8, 1], ["p07", 7.8, 8.7, 1], ["p08", 8.7, 9.3, 1], ["p09", 9.3, 10.2, 1],
  ["p10", 10.2, 10.8, 1], ["p03", 10.8, 11.4, 1], ["p01", 11.4, 12.0, 1], ["p11", 12.0, 16.0, 1],
];

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = CUTS.findIndex(([, a, b]) => T >= a && T < b);
  const [clip, a, b, rate] = CUTS[Math.max(0, i)];
  const local = Math.round((T - a) * VIBE_FPS);
  const k = clamp((T - a) / (b - a));
  const after = a >= DROP;
  const punch = after ? lerp(1.14, 1.0, outQ(p(T, a, 0.22))) : 1;
  const drift = lerp(1.0, 1.05, k);
  // shake: big on the drop, small on each beat after it
  const beatAge = after ? (T - DROP) % 0.6 : 9;
  const amp = (T >= DROP ? 26 * (1 - p(T, DROP, 0.7)) : 0) + (after && clip !== "p11" ? 6 * (1 - p(beatAge, 0, 0.18)) : 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const blur = after && clip !== "p11" ? (1 - outQ(p(T, a, 0.12))) * 14 : 0;
  const dark = T < DROP ? 0.82 : 1;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Sequence from={f - local} layout="none">
        <OffthreadVideo src={staticFile(`vibe/${clip}.mp4`)} muted playbackRate={rate}
          style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: `translate(${jx}px, ${jy}px) scale(${punch * drift})`, filter: `brightness(${dark}) contrast(1.06) blur(${blur.toFixed(1)}px)` }} />
      </Sequence>
      {/* red glow sweeping in after the drop */}
      {after ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at ${lerp(20, 80, k)}% 85%, rgba(227,38,44,0.28), transparent 70%)`, mixBlendMode: "screen" }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

const Slam: React.FC<{ T: number; at: number; out: number; children: React.ReactNode; y: number; size: number; fa?: boolean; color?: string }> = ({ T, at, out, children, y, size, fa, color = C.ink }) => {
  if (T < at || T > out) return null;
  const e = outQ(p(T, at, 0.16));
  const o = 1 - p(T, out - 0.12, 0.12);
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${lerp(1.7, 1, e)})`, opacity: e * o, filter: `blur(${(1 - e) * 10}px)`,
      fontFamily: fa ? FA : LAT, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap", direction: fa ? "rtl" : "ltr", textShadow: "0 10px 40px rgba(0,0,0,0.75), 0 2px 6px rgba(0,0,0,0.7)" }}>{children}</div>
  );
};

const Words: React.FC<{ T: number; at: number; out: number; words: [string, number, boolean?][]; y: number; size: number }> = ({ T, at, out, words, y, size }) => {
  if (T < at || T > out) return null;
  const o = 1 - p(T, out - 0.15, 0.15);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", direction: "rtl", opacity: o }}>
      {words.map(([w, t, red], j) => {
        const e = outQ(p(T, t, 0.14));
        return <span key={j} style={{ fontFamily: FA, fontSize: size, color: red ? C.red : C.ink, opacity: T >= t ? 1 : 0, transform: `scale(${lerp(1.6, 1, e)})`, filter: `blur(${(1 - e) * 8}px)`, display: "inline-block",
          textShadow: "0 8px 30px rgba(0,0,0,0.8)" }}>{w}</span>;
      })}
    </div>
  );
};

export const Vibe: React.FC = () => {
  const T = useCurrentFrame() / VIBE_FPS;
  const bars = T < DROP ? 210 : lerp(210, 0, outQ(p(T, DROP, 0.25)));
  const flash = T >= DROP ? (1 - p(T, DROP, 0.18)) * 0.9 : 0;
  const cutFlash = CUTS.some(([, a]) => a > DROP && a < 12 && T >= a && T < a + 0.05) ? 0.35 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Footage T={T} />
      {/* intro: words land on the beat */}
      <Words T={T} at={0.3} out={2.35} y={1240} size={110} words={[["بعضی", 0.3], ["ماشین‌ها", 0.9], ["رو…", 1.5]]} />
      <Words T={T} at={2.4} out={4.75} y={1240} size={96} words={[["با", 2.4], ["سرعتشون", 2.7, true], ["یادت", 3.3], ["می‌مونه…", 3.9]]} />
      {/* drop */}
      <Slam T={T} at={DROP + 0.05} out={6.55} y={560} size={300}>85<span style={{ fontSize: 120, color: C.red }}> KM/H</span></Slam>
      <Slam T={T} at={5.4} out={6.55} y={760} size={44}><span style={{ letterSpacing: 10, color: "rgba(244,241,234,0.75)" }}>ELK TEST · 1999</span></Slam>
      <Slam T={T} at={6.6} out={7.75} y={560} size={230}>0°</Slam>
      <Slam T={T} at={9.3} out={10.15} y={560} size={190} color={C.red}>ACTIVA</Slam>
      <Slam T={T} at={10.8} out={11.95} y={560} size={190}>25 <span style={{ fontSize: 90 }}>YEARS</span></Slam>
      {/* end */}
      <Words T={T} at={12.3} out={16} y={430} size={120} words={[["زانتیا", 12.3], ["رو…", 12.75]]} />
      <Words T={T} at={13.2} out={16} y={600} size={160} words={[["با", 13.2], ["نفس‌هاش.", 13.5, true]]} />
      {T > 14.4 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", flexDirection: "column", alignItems: "center", opacity: outQ(p(T, 14.4, 0.4)) }}>
          <Img src={staticFile("v08/bg-logo.png")} style={{ width: 120, height: 120, borderRadius: 60 }} />
          <div style={{ fontFamily: LAT, fontSize: 30, letterSpacing: 8, color: "rgba(244,241,234,0.8)", marginTop: 10 }}>BLACK GARAGE</div>
        </div>
      ) : null}
      {/* cinematic bars that open on the drop */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bars, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bars, background: "#000" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash, cutFlash), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
