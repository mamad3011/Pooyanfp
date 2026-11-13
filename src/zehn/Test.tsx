import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Backdrop, Line, Mannequin, Mark, Motes, OnFloor, StageDefs, standing, walking } from "./kit";

export const ZehnTest: React.FC = () => {
  const f = useCurrentFrame();
  const x = 300 + f * 2;
  return (
    <AbsoluteFill style={{ background: "#0B0B0C" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <StageDefs />
        <Backdrop />
        <Motes f={f} />
        <OnFloor shadows={[{ x: 700, w: 46 }, { x: 790, w: 46 }, { x, w: 50 }]}>
          <Mannequin p={standing(700, 1.6, f)} />
          <Mannequin p={standing(790, 1.6, f + 20)} />
          <Mannequin p={walking(x, f / 28, 1, 1.6, true)} />
        </OnFloor>
        <Line f={f} at={5} text="حرف مردم سنگینه، فقط اگه برش داری." y={620} gold={[1]} />
        <Mark />
        <rect width={1080} height={1920} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};
