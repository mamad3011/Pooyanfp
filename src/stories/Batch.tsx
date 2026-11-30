// Weekly story batch (owner 2026-11-30: lowest token use). One parametric story; *word* = yellow highlight.
import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FA } from "../v15/Video";
import { Card, D_FPS, lerpS, outB, p } from "./Daily";

export type BatchProps = { clip: string; q: string; chips: string[]; foot: string; badge?: string };
const hi = (s: string) => s.split("\n").map((ln, i) => <React.Fragment key={i}>{i ? <br /> : null}{ln.split("*").map((t, k) => k % 2 ? <span key={k} style={{ color: "#FFD21F" }}>{t}</span> : t)}</React.Fragment>);
export const BATCH_DUR = 10;
export const StoryBatch: React.FC<BatchProps> = ({ clip, q, chips, foot, badge }) => {
  const T = useCurrentFrame() / D_FPS; const at = badge ? 3.1 : 2.8;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile(clip)} muted style={{ filter: `blur(${12 * p(T, 2.4, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.4, 0.4)})` }} />
    {badge && T >= 2.5 ? <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 2.5, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 92, color: "#0b0c0e", background: "#3DDC84", padding: "0 40px 24px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 2.5, 0.35)))})` }}>{badge}</div></div> : null}
    <Card T={T} at={at} y={badge ? 760 : 640} q={<>{hi(q)}</>} chips={chips} foot={foot} />
  </AbsoluteFill>);
};
