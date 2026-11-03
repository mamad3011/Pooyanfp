// V03 · narration version (Adam). Same scenes as V03-Silent, stretched per scene group so every line fits
// (times from videos/03/vo-build.py). Clips come pre-slowed from public/v03/clips-vo/. Audio: videos/03/vo-mix.py.
import React from "react";
import { V03Video, V03VoCtx } from "./Video";
import times from "./vo-times.json";
import timeline from "../../videos/03/vo-timeline.json";

export const V03VO_FRAMES = (times as number[]).length;
const groups = timeline.groups as { a: number; b: number; a2: number; b2: number }[];
const stretch = (a: number) => {
  const g = groups.find((x) => a >= x.a - 1e-3 && a < x.b - 1e-3) ?? groups[groups.length - 1];
  return (g.b2 - g.a2) / (g.b - g.a);
};
export const V03VoVideo: React.FC = () => (
  <V03VoCtx.Provider value={{ stretch }}>
    <V03Video times={times as number[]} />
  </V03VoCtx.Provider>
);
