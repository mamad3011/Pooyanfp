import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "@neon/motion";
import { clamp, useUiScale } from "@neon/fx-kit";

const CREAM = "#EFE6D2";
const CREAM2 = "#C9BFA9";
const SERIF = "Georgia, 'Times New Roman', serif";
const COND = "Impact, 'Arial Narrow', sans-serif";
const SANS = "Inter, 'Segoe UI', system-ui, sans-serif";
const FA_SANS = "Tahoma, 'Segoe UI', Arial, sans-serif";

function useInOut(inSec = 0.45, outSec = 0.35) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inF = Math.max(1, Math.round(inSec * fps));
  const outF = Math.max(1, Math.round(outSec * fps));
  const enter = interpolate(frame, [0, inF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exit = interpolate(frame, [Math.max(inF, durationInFrames - outF), durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { frame, fps, durationInFrames, enter, exit, k: Math.min(enter, exit) };
}

export const OmittedTitleCard: React.FC<{
  brand: string;
  title: string;
  subtitle: string;
  accentColor: string;
  bgColor: string;
}> = ({ brand, title, subtitle, accentColor, bgColor }) => {
  const s = useUiScale();
  const { frame, fps, enter, exit, k } = useInOut(0.4, 0.35);
  const t = frame / fps;
  const sc = interpolate(enter, [0, 1], [0.95, 1]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 70% at 50% 45%, #131d33 0%, ${bgColor} 78%)`,
        justifyContent: "center",
        alignItems: "center",
        opacity: exit,
      }}
    >
      {Array.from({ length: 18 }).map((_, i) => {
        const x = random(`dx-${i}`) * 1920 * s;
        const y0 = random(`dy-${i}`) * 1080;
        const sp = 8 + random(`ds-${i}`) * 12;
        const y = ((((y0 - t * sp) % 1080) + 1080) % 1080) * s;
        const r = (1.5 + random(`dr-${i}`) * 2) * s;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: CREAM, opacity: 0.25 * k }} />;
      })}
      <div style={{ textAlign: "center", opacity: k, transform: `scale(${sc})` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 * s, marginBottom: 16 * s }}>
          <span style={{ fontFamily: SERIF, fontSize: 58 * s, color: accentColor, lineHeight: 1 }}>✱</span>
          <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 94 * s, color: CREAM, letterSpacing: "0.08em" }}>{brand}</span>
        </div>
        <div style={{ width: 220 * enter * s, height: 3 * s, background: accentColor, margin: `0 auto ${20 * s}px` }} />
        <div style={{ fontFamily: SERIF, fontSize: 38 * s, color: CREAM }}>{title}</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 27 * s, color: CREAM2, marginTop: 12 * s }}>{subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};

export const OmittedTag: React.FC<{
  text: string;
  corner: string;
  accentColor: string;
}> = ({ text, corner, accentColor }) => {
  const s = useUiScale();
  const { k } = useInOut(0.4, 0.35);
  const [v, h] = corner.split("-") as ["top" | "bottom", "left" | "right"];
  const dx = (h === "right" ? 1 : -1) * (1 - k) * 20 * s;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          [v]: 52 * s,
          [h]: 72 * s,
          maxWidth: 840 * s,
          background: "rgba(10,16,28,0.82)",
          padding: `${10 * s}px ${18 * s}px`,
          borderRadius: 4 * s,
          opacity: k,
          transform: `translateX(${dx}px)`,
          display: "flex",
          alignItems: "center",
          gap: 12 * s,
        }}
      >
        <div style={{ width: 8 * s, height: 8 * s, borderRadius: 8 * s, background: accentColor, flexShrink: 0 }} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18 * s, letterSpacing: "0.18em", textTransform: "uppercase", color: CREAM, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const OmittedChapter: React.FC<{
  numeral: string;
  title: string;
  accentColor: string;
}> = ({ numeral, title, accentColor }) => {
  const s = useUiScale();
  const { enter, k } = useInOut(0.5, 0.5);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 72 * s,
          top: 64 * s,
          opacity: k,
          display: "flex",
          alignItems: "center",
          gap: 14 * s,
          background: "rgba(10,16,28,0.78)",
          padding: `${9 * s}px ${18 * s}px`,
          borderRadius: 4 * s,
        }}
      >
        <span style={{ fontFamily: SERIF, color: accentColor, fontSize: 24 * s, fontWeight: 700 }}>{numeral}</span>
        <div style={{ width: 32 * enter * s, height: 2 * s, background: CREAM2 }} />
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18 * s, letterSpacing: "0.24em", color: CREAM, textTransform: "uppercase", textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
          {title}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const OmittedStamp: React.FC<{
  text: string;
  color: string;
  angle: number;
  yFraction: number;
}> = ({ text, color, angle, yFraction }) => {
  const s = useUiScale();
  const { frame, fps, exit } = useInOut(0.25, 0.25);
  const punch = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  const scale = interpolate(punch, [0, 1], [1.45, 1]);
  const topPx = clamp(yFraction, 0.08, 0.85) * 1080 * s;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: topPx,
          width: "100%",
          textAlign: "center",
          opacity: Math.min(punch, exit),
          transform: `rotate(${angle}deg) scale(${scale})`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            border: `${6 * s}px solid ${color}`,
            background: "rgba(10,16,28,0.88)",
            color,
            fontFamily: COND,
            fontWeight: 700,
            fontSize: 76 * s,
            letterSpacing: "0.12em",
            padding: `${12 * s}px ${42 * s}px`,
            boxShadow: `0 ${20 * s}px ${60 * s}px rgba(0,0,0,0.85)`,
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const OmittedTypeQuote: React.FC<{
  head: string;
  text: string;
  source: string;
  overFilm: boolean;
}> = ({ head, text, source, overFilm }) => {
  const s = useUiScale();
  const { frame, fps, enter, k } = useInOut(0.4, 0.35);
  const t = frame / fps;
  const shown = text.slice(0, Math.max(0, Math.floor(t * 28)));
  const caret = shown.length < text.length && Math.floor(t * 3) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: overFilm ? "rgba(6,9,16,0.58)" : "radial-gradient(ellipse 80% 70% at 50% 45%, #181713 0%, #090a0d 75%)", opacity: k }}>
      <div
        style={{
          position: "absolute",
          left: 260 * s,
          top: 230 * s,
          width: 1400 * s,
          padding: `${54 * s}px ${66 * s}px`,
          background: "#ECE4D0",
          boxShadow: `0 ${40 * s}px ${120 * s}px rgba(0,0,0,0.84)`,
          transform: `rotate(-0.5deg) translateY(${(1 - enter) * 20 * s}px)`,
        }}
      >
        {head ? <div style={{ fontFamily: "'Courier New', monospace", fontSize: 22 * s, color: "#5B5245", letterSpacing: "0.08em", marginBottom: 24 * s }}>{head}</div> : null}
        <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 44 * s, lineHeight: 1.38, color: "#1D1A16" }}>
          {shown}
          <span style={{ opacity: caret ? 1 : 0 }}>▌</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 260 * s,
          top: 880 * s,
          width: 1400 * s,
          fontFamily: SANS,
          fontSize: 22 * s,
          color: CREAM2,
          background: "rgba(10,16,28,0.82)",
          padding: `${8 * s}px ${14 * s}px`,
          borderRadius: 4 * s,
        }}
      >
        {source}
      </div>
    </AbsoluteFill>
  );
};

export const NfpStatCallout: React.FC<{
  kicker: string;
  headline: string;
  sub: string;
  accentColor: string;
}> = ({ kicker, headline, sub, accentColor }) => {
  const s = useUiScale();
  const { enter, k } = useInOut(0.4, 0.35);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none", opacity: k }}>
      <div
        style={{
          textAlign: "center",
          background: "rgba(10,16,28,0.78)",
          padding: `${26 * s}px ${48 * s}px`,
          borderRadius: 8 * s,
          boxShadow: `0 ${20 * s}px ${60 * s}px rgba(0,0,0,0.75)`,
          transform: `translateY(${(1 - enter) * 22 * s}px)`,
        }}
      >
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22 * s, letterSpacing: "0.26em", textTransform: "uppercase", color: CREAM2, marginBottom: 10 * s }}>{kicker}</div>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 96 * s, color: accentColor, lineHeight: 1.02, letterSpacing: "0.04em" }}>{headline}</div>
        {sub ? <div style={{ fontFamily: SANS, fontSize: 26 * s, color: CREAM, marginTop: 14 * s }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

export const NfpPersianTitle: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
  accentColor: string;
  position: string;
}> = ({ kicker, title, subtitle, accentColor, position }) => {
  const s = useUiScale();
  const { enter, k } = useInOut(0.45, 0.35);
  const center = position === "center";
  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        justifyContent: center ? "center" : "flex-end",
        alignItems: center ? "center" : "flex-start",
        padding: `${80 * s}px ${90 * s}px`,
        pointerEvents: "none",
        opacity: k,
      }}
    >
      <div
        style={{
          direction: "rtl",
          textAlign: center ? "center" : "right",
          background: "rgba(10,17,32,0.88)",
          borderRight: center ? undefined : `${6 * s}px solid ${accentColor}`,
          borderBottom: center ? `${4 * s}px solid ${accentColor}` : undefined,
          padding: `${24 * s}px ${34 * s}px`,
          borderRadius: 6 * s,
          boxShadow: `0 ${24 * s}px ${64 * s}px rgba(0,0,0,0.75)`,
          transform: `translateY(${(1 - enter) * 24 * s}px)`,
          maxWidth: 1200 * s,
        }}
      >
        {kicker ? <div style={{ fontFamily: FA_SANS, fontWeight: 700, fontSize: 22 * s, color: accentColor, marginBottom: 8 * s }}>{kicker}</div> : null}
        <div style={{ fontFamily: FA_SANS, fontWeight: 700, fontSize: 54 * s, color: "#FFFFFF", lineHeight: 1.3 }}>{title}</div>
        {subtitle ? <div style={{ fontFamily: FA_SANS, fontSize: 28 * s, color: CREAM2, marginTop: 10 * s }}>{subtitle}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
