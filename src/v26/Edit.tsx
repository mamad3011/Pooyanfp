// V26 · «DRIFT» — Black Garage beat edit (V13/V24 format, faster): 19.4 s on a self-made 130 bpm drift-phonk (beat 0.4615 s),
// stop before the drop at 3.692 s, 2nd drop at 12.923, end hit 18.462, seamless loop.
// Footage: «Cars drifting around a race track at twilight and night as viewed from FPV drone» — anotherview, Wikimedia Commons,
// CC BY 3.0 (4K transcode, credited on screen + caption). public/v26/d.mp4 = first 90 s, 3840x2160, shown 1920 px tall.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";

export const V26_FPS = 30;
export const V26_DUR = 19.4;
export const V26_FRAMES = Math.round(V26_DUR * V26_FPS);
export const V26_LOOK = [0.3, 1.2, 2.2, 2.8, 3.3, 3.55, 3.75, 4.2, 4.8, 5.3, 5.7, 6.2, 6.7, 7.1, 7.8, 8.5, 9.0, 9.4, 9.9, 10.6, 11.8, 13.0, 13.4, 14.0, 14.5, 15.0, 15.4, 15.9, 16.4, 17.2, 18.2, 18.9];

const LAT = "V26Lat", FA = "V26Fa";
const fh = delayRender("v26 fonts");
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
const DROP = 3.692; const DROP2 = 12.923; const END = 18.462; const STOP = 3.462;
const MW = 3413; // 1920x1080 source scaled to 1920 px tall

// [start, end, source start (s in master), playbackRate, horizontal focus 0..1, zoom, hit]  hit: 0 none · 1 punch · 2 flash · 3 flash+rgb
type Cut = [number, number, number, number, number, number, number];
const CUTS: Cut[] = [
  [0.0, 0.923, 11.0, 1.4, 0.5, 1.0, 2],     // low over the wet track, purple sky
  [0.923, 1.846, 24.0, 1.2, 0.427, 1.05, 1], // yellow-line curves
  [1.846, 2.538, 36.0, 1.0, 0.676, 1.15, 1], // lit arrow sign
  [2.538, 3.0, 84.5, 1.0, 0.5, 1.3, 1],    // red tail-lights glow
  [3.0, 3.692, 56.5, 1.0, 0.5, 1.0, 0],     // dark drift circles → STOP (black) at 3.462
  [3.692, 4.615, 38.5, 1.0, 0.617, 1.35, 3], // DROP: grey coupe sideways, close
  [4.615, 5.077, 39.3, 1.0, 0.75, 1.3, 1],
  [5.077, 5.538, 40.0, 1.0, 0.75, 1.3, 3],
  [5.538, 6.0, 47.5, 1.0, 0.427, 1.35, 1],   // livery car
  [6.0, 6.462, 48.5, 1.0, 0.383, 1.35, 3],
  [6.462, 6.923, 49.5, 1.0, 0.573, 1.35, 1],
  [6.923, 7.385, 50.3, 1.0, 0.45, 1.35, 3],
  [7.385, 8.308, 60.6, 0.6, 0.441, 1.25, 1], // slow-mo through the lights and cones
  [8.308, 8.769, 61.0, 1.0, 0.354, 1.3, 3],
  [8.769, 9.231, 63.0, 1.0, 0.602, 1.35, 1],
  [9.231, 9.692, 62.0, 1.0, 0.749, 1.35, 3],
  [9.692, 10.154, 66.0, 1.0, 0.719, 1.3, 1],
  [10.154, 11.077, 68.0, 1.0, 0.5, 1.2, 1],
  [11.077, 12.923, 25.0, 0.6, 0.427, 1.0, 0], // break: slow flight over the curves
  [12.923, 13.846, 38.0, 1.0, 0.7, 1.35, 3], // 2nd drop
  [13.846, 14.308, 47.0, 1.0, 0.7, 1.35, 1],
  [14.308, 14.769, 71.0, 1.0, 0.573, 1.3, 3],
  [14.769, 15.231, 79.0, 1.0, 0.617, 1.3, 1],
  [15.231, 15.692, 80.0, 1.0, 0.646, 1.3, 3],
  [15.692, 16.154, 84.5, 1.0, 0.5, 1.3, 1],
  [16.154, 16.615, 85.0, 1.0, 0.734, 1.3, 3],
  [16.615, 18.462, 41.0, 0.8, 0.5, 1.15, 2], // exit
  [18.462, 19.4, 11.0, 1.4, 0.5, 1.0, 2],    // end hit → loop into frame 0
];

const Layer: React.FC<{ c: Cut; T: number; x?: number; filter?: string; opacity?: number; blend?: string }> = ({ c, T, x = 0, filter = "", opacity = 1, blend }) => {
  const f = useCurrentFrame();
  const [a, , src, rate, fx, zoom] = c;
  const local = Math.round((T - a) * V26_FPS);
  const left = -(MW - 1080) * fx + x;
  return (
    <Sequence from={f - local} layout="none">
      <AbsoluteFill style={{ opacity, mixBlendMode: blend as React.CSSProperties["mixBlendMode"] }}>
        <OffthreadVideo src={staticFile("v26/d.mp4")} muted startFrom={Math.round(src * 30)} playbackRate={rate}
          style={{ position: "absolute", top: 0, left, width: MW, height: 1920, maxWidth: "none", transformOrigin: `${540 - left}px 1150px`, transform: `scale(${zoom})`, filter }} />
      </AbsoluteFill>
    </Sequence>
  );
};

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const i = CUTS.findIndex(([a, b]) => T >= a && T < b);
  const c = CUTS[Math.max(0, i)];
  const [a, b, , , , , hit] = c;
  const k = clamp((T - a) / (b - a));
  const after = T >= DROP;
  const punch = hit && a > 0 ? lerp(1.16, 1.0, outQ(p(T, a, 0.22))) : 1;
  const drift = lerp(1.0, 1.04, k);
  const n = Math.floor(T * 60);
  const shakeAmp = (T >= DROP ? 30 * (1 - p(T, DROP, 0.6)) : 0) + (after && hit ? 9 * (1 - p(T, a, 0.2)) : 0) + (T >= 0.3 && T < 1.2 ? 6 * (1 - p(T, 0.3, 0.3)) : 0);
  const jx = (random(`x${n}`) - 0.5) * 2 * shakeAmp, jy = (random(`y${n}`) - 0.5) * 2 * shakeAmp;
  const blur = hit && a > 0 ? (1 - outQ(p(T, a, 0.12))) * 12 : 0;
  const rgb = hit === 3 ? 1 - p(T, a, 0.25) : 0;
  const warm = a === 11.077 ? 1 : 0;
  const grade = `contrast(1.1) saturate(${warm ? 1.05 : 1.15}) brightness(${warm ? 1.02 : 0.97}) blur(${blur.toFixed(1)}px)${warm ? " sepia(0.18)" : ""}`;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) scale(${punch * drift})` }}>
        <Layer c={c} T={T} filter={grade} />
        {rgb > 0 ? <Layer c={c} T={T} x={-14 * rgb} filter="sepia(1) saturate(8) hue-rotate(-50deg) brightness(0.9)" opacity={0.45 * rgb} blend="screen" /> : null}
        {rgb > 0 ? <Layer c={c} T={T} x={14 * rgb} filter="sepia(1) saturate(8) hue-rotate(170deg) brightness(0.9)" opacity={0.45 * rgb} blend="screen" /> : null}
      </AbsoluteFill>
      {/* subtle red glow after the drop, gradient for type */}
      {after ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 40% at ${lerp(25, 75, k)}% 88%, rgba(227,38,44,0.18), transparent 70%)`, mixBlendMode: "screen" }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 60%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

export const V26Edit: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V26_FPS;
  // flashes: frame 0, the drop, the 2nd wave, the exit
  const flash = Math.max(...[DROP, DROP2, END].map((t) => (T >= t && T < t + 0.2 ? (1 - p(T, t, 0.2)) * (t === DROP ? 0.95 : 0.6) : 0)));
  const cutFlash = CUTS.some(([a, , , , , , h]) => h >= 1 && a > DROP && T >= a && T < a + 0.05) ? 0.25 : 0;
  const top = T > 0.15 && T < 1.85 ? Math.min(outQ(p(T, 0.15, 0.25)), 1 - p(T, 1.7, 0.15)) : 0;
  const endV = outQ(p(T, 16.8, 0.35)) * (1 - p(T, 18.42, 0.04));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Footage T={T} />
      {top > 0 ? (
        <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", opacity: top, direction: "rtl", fontFamily: FA, fontSize: 64, color: C.ink, textShadow: "0 8px 30px rgba(0,0,0,0.85)" }}>
          نمره بده: <span style={{ color: C.red }}>۱ تا ۱۰</span>
        </div>
      ) : null}
      {T >= DROP && T < DROP + 0.92 ? (
        <div style={{ position: "absolute", top: 380, width: 1080, textAlign: "center", fontFamily: LAT, fontSize: 200, color: C.ink, letterSpacing: 6,
          transform: `scale(${lerp(1.6, 1, outQ(p(T, DROP, 0.16)))})`, opacity: outQ(p(T, DROP, 0.12)) * (1 - p(T, DROP + 0.78, 0.14)), filter: `blur(${(1 - outQ(p(T, DROP, 0.16))) * 10}px)`, textShadow: "0 12px 40px rgba(0,0,0,0.8)" }}>
          DRIFT
        </div>
      ) : null}
      {endV > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", opacity: endV }}>
          <div style={{ fontFamily: FA, fontSize: 92, color: C.ink, direction: "rtl", textShadow: "0 8px 30px rgba(0,0,0,0.85)" }}>نمره بده <span style={{ color: C.red }}>۱ تا ۱۰</span> ↓</div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, marginTop: 34 }}>
            <Img src={staticFile("v08/bg-logo.png")} style={{ width: 84, height: 84, borderRadius: 42 }} />
            <div style={{ fontFamily: LAT, fontSize: 32, letterSpacing: 8, color: "rgba(244,241,234,0.85)" }}>BLACK GARAGE</div>
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 40, top: 1840, fontFamily: LAT, fontSize: 16, letterSpacing: 3, color: "rgba(244,241,234,0.4)" }}>VIDEO: ANOTHERVIEW · WIKIMEDIA COMMONS · CC BY 3.0</div>
      {T >= STOP && T < DROP ? <AbsoluteFill style={{ background: "#000" }} /> : null}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash, cutFlash), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V26Look: React.FC = () => <V26Edit times={V26_LOOK} />;
