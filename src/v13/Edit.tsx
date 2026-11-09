// V13 · «FERRARI F430» — Black Garage cinematic edit (new format): 18.4 s, beat-cut on a 100 bpm grid (0.6 s), drop at 4.8 s.
// Footage: «Ferrari F430 Spider driving as viewed from FPV drone» — SE FPV, Wikimedia Commons, CC BY 3.0 (credited in caption).
// public/v13/f.mp4 = source 10–41 s, 4K → 2134x1920 wide-vertical master; each cut picks its own horizontal focus.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";

export const V13_FPS = 30;
export const V13_DUR = 18.4;
export const V13_FRAMES = Math.round(V13_DUR * V13_FPS);
export const V13_LOOK = [0.05, 0.7, 1.4, 2.0, 2.7, 3.3, 4.2, 4.85, 5.1, 5.7, 6.3, 6.9, 7.5, 8.1, 8.7, 9.3, 10.5, 11.6, 12.3, 12.9, 13.5, 14.1, 14.7, 15.3, 16.2, 17.2, 18.1];

const LAT = "V13Lat", FA = "V13Fa";
const fh = delayRender("v13 fonts");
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
const MW = 1080; // master is a centred 9:16 crop of the 4K source

// [start, end, source start (s in master), playbackRate, horizontal focus 0..1, zoom, hit]  hit: 0 none · 1 punch · 2 flash · 3 flash+rgb
type Cut = [number, number, number, number, number, number, number];
const CUTS: Cut[] = [
  [0.0, 1.2, 1.0, 2.0, 0.5, 1.0, 2],   // dive through the forest → red Ferrari appears
  [1.2, 1.8, 5.6, 1.0, 0.55, 1.12, 1], // close, side
  [1.8, 2.4, 7.5, 1.4, 0.5, 1.0, 1],   // low over the field
  [2.4, 3.0, 17.9, 0.5, 0.5, 1.05, 1], // chase — slow…
  [3.0, 3.6, 18.2, 1.6, 0.5, 1.05, 0], // …then snap fast
  [3.6, 4.8, 19.8, 1.0, 0.5, 1.0, 1],  // into the bend
  [4.8, 5.4, 24.0, 1.0, 0.5, 1.3, 3],  // DROP: nose to the lens
  [5.4, 6.0, 10.0, 1.0, 0.5, 1.08, 1],
  [6.0, 6.6, 11.0, 1.0, 0.52, 1.08, 3],
  [6.6, 7.2, 14.0, 1.0, 0.5, 1.08, 1],
  [7.2, 7.8, 16.0, 1.0, 0.5, 1.08, 3],
  [7.8, 8.4, 21.0, 1.0, 0.5, 1.08, 1],
  [8.4, 9.0, 27.0, 1.0, 0.5, 1.08, 3],
  [9.0, 9.6, 28.0, 1.0, 0.5, 1.08, 1],
  [9.6, 12.0, 15.0, 0.6, 0.5, 1.0, 0], // breath: slow, warm
  [12.0, 12.6, 22.0, 1.0, 0.5, 1.1, 3],
  [12.6, 13.2, 25.0, 1.0, 0.5, 1.15, 1],
  [13.2, 13.8, 26.0, 1.0, 0.5, 1.1, 3],
  [13.8, 14.4, 3.0, 1.2, 0.5, 1.05, 1],
  [14.4, 15.0, 6.0, 1.0, 0.55, 1.1, 3],
  [15.0, 15.6, 20.4, 1.0, 0.5, 1.05, 1],
  [15.6, 18.0, 27.5, 1.2, 0.5, 1.0, 2], // hero exit
  [18.0, 18.4, 0.6, 1.0, 0.5, 1.0, 0],  // loop into frame 0
];

const Layer: React.FC<{ c: Cut; T: number; x?: number; filter?: string; opacity?: number; blend?: string }> = ({ c, T, x = 0, filter = "", opacity = 1, blend }) => {
  const f = useCurrentFrame();
  const [a, , src, rate, fx, zoom] = c;
  const local = Math.round((T - a) * V13_FPS);
  const left = -(MW - 1080) * fx + x;
  return (
    <Sequence from={f - local} layout="none">
      <AbsoluteFill style={{ opacity, mixBlendMode: blend as React.CSSProperties["mixBlendMode"] }}>
        <OffthreadVideo src={staticFile("v13/f.mp4")} muted startFrom={Math.round(src * 30)} playbackRate={rate}
          style={{ position: "absolute", top: 0, left, width: MW, height: 1920, transformOrigin: `${540 - left}px 760px`, transform: `scale(${zoom})`, filter }} />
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
  const warm = a === 9.6 ? 1 : 0;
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

export const V13Edit: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V13_FPS;
  // flashes: frame 0, the drop, the 2nd wave, the exit
  const flash = Math.max(...[DROP, 12.0, 15.6].map((t) => (T >= t && T < t + 0.2 ? (1 - p(T, t, 0.2)) * (t === DROP ? 0.95 : 0.6) : 0)));
  const cutFlash = CUTS.some(([a, , , , , , h]) => h >= 1 && a > DROP && T >= a && T < a + 0.05) ? 0.25 : 0;
  const top = T > 0.15 && T < 2.4 ? Math.min(outQ(p(T, 0.15, 0.25)), 1 - p(T, 2.2, 0.2)) : 0;
  const endV = outQ(p(T, 15.8, 0.35)) * (1 - p(T, 17.9, 0.1));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Footage T={T} />
      {top > 0 ? (
        <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", opacity: top, direction: "rtl", fontFamily: FA, fontSize: 64, color: C.ink, textShadow: "0 8px 30px rgba(0,0,0,0.85)" }}>
          نمره بده: <span style={{ color: C.red }}>۱ تا ۱۰</span>
        </div>
      ) : null}
      {T >= DROP && T < 5.4 ? (
        <div style={{ position: "absolute", top: 380, width: 1080, textAlign: "center", fontFamily: LAT, fontSize: 210, color: C.ink, letterSpacing: 4,
          transform: `scale(${lerp(1.6, 1, outQ(p(T, DROP, 0.16)))})`, opacity: outQ(p(T, DROP, 0.12)) * (1 - p(T, 5.25, 0.15)), filter: `blur(${(1 - outQ(p(T, DROP, 0.16))) * 10}px)`, textShadow: "0 12px 40px rgba(0,0,0,0.8)" }}>
          F430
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
      <div style={{ position: "absolute", left: 40, top: 1840, fontFamily: LAT, fontSize: 16, letterSpacing: 3, color: "rgba(244,241,234,0.4)" }}>VIDEO: SE FPV · CC BY 3.0</div>
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash, cutFlash), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V13Look: React.FC = () => <V13Edit times={V13_LOOK} />;
