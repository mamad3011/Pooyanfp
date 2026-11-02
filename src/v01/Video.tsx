// Footnote America · Video 01 · "America Declared Independence Before It Won It"
// V01 (with narration), V01-Silent (picture only, for the chunked render + doc-mix), V01-Look (review stills).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { C, E, FPS, S, TOTAL, TOTAL_SEC, Vignette, missing } from "./kit";
import { S01, S02, S03, S04, S05, S06, S07, S08, SceneP } from "./ScenesA";
import { S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19 } from "./ScenesB";
import { S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30 } from "./ScenesC";

export const V01_FRAMES = TOTAL;
export const V01_FPS = FPS;

const COMPS: React.FC<SceneP>[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30];
/** scenes that start on a hard cut (black beat cards) instead of a cross-fade */
const CUT = new Set([8, 12, 19, 22]);
const XF = 0.6;

// scene windows: scene n starts a little before its line; scene 30 (end screen) starts after the last line
const starts = COMPS.map((_, i) => (i === 0 ? 0 : i === 29 ? E(29) + 0.9 : S(i + 1) - (CUT.has(i + 1) ? 0.12 : 0.35)));
const WIN = starts.map((a, i) => ({ a, b: i < 29 ? starts[i + 1] : TOTAL_SEC }));

export const SceneStack: React.FC<{ T: number; frame: number }> = ({ T, frame }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    {WIN.map(({ a, b }, i) => {
      const Comp = COMPS[i];
      const n = i + 1;
      const xf = CUT.has(n + 1) || n === 30 ? 0.05 : XF;
      if (T < a - 0.001 || T > b + xf) return null;
      const fadeIn = i === 0 || CUT.has(n) ? 1 : Math.min(1, (T - a) / XF);
      return (
        <AbsoluteFill key={n} style={{ opacity: fadeIn, zIndex: n }}>
          <Comp T={T} a={a} b={b} />
        </AbsoluteFill>
      );
    })}
    <Vignette o={0.55} />
    {/* film grain is added in the final encode (ffmpeg noise filter): an in-browser blend layer tripled render time */}
  </AbsoluteFill>
);

export const V01Video: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  if (frame === 0 && missing.length) console.warn("V01 missing word cues:", missing.join(", "));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SceneStack T={T} frame={frame} />
      {silent ? null : <Audio src={staticFile("v01/vo.wav")} />}
    </AbsoluteFill>
  );
};
export const V01Silent: React.FC = () => <V01Video silent />;

/** review stills: frame i of this composition = the moment LOOK[i] (seconds) of the film */
export const LOOK: number[] = [
  0.15, 0.6, 5.0, 12.0, 16.0, 19.0, 47.0, 51.0, 55.0, 67.5, 71.0, 75.4, 76.5, 82.5, 85.5, 88.8, 106.0, 107.5, 110.5, 116.5, 118.0, 143.0, 145.5, 147.5,
  157.0, 161.0, 164.0, 168.0, 172.5, 176.0, 181.5, 186.0, 206.0, 213.0, 233.0, 237.0, 240.0, 243.5, 247.0, 251.0, 256.0, 262.0, 282.0, 286.0, 290.0, 293.0, 299.0,
  303.0, 309.0, 316.5, 319.5, 335.0, 342.0, 362.5, 366.0, 370.0, 372.5, 375.0, 377.0, 439.5, 446.0, 452.0,
];
export const V01Look: React.FC<{ times?: number[] }> = ({ times = LOOK }) => {
  const frame = useCurrentFrame();
  const T = times[Math.min(frame, times.length - 1)];
  return <SceneStack T={T} frame={Math.round(T * FPS)} />;
};
