// V97 · professional trader's room behind the speaker (code-built): dark warm-grey wall, 4 monitors with live
// candlestick charts + a ticker banner on top. Rendered at half size (540×960), it is defocused anyway; the
// composite step scales it up, blurs it like a lens and puts the matted speaker in front.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

const W = 540, H = 960;
export const ROOM_FRAMES = 2352; // source timeline (78.4 s at 30 fps)
const GREEN = "#22C58B", RED = "#F0465A";

// deterministic price path per monitor
const path = (seed: number, n: number) => {
  const out: number[] = []; let p = 100;
  for (let i = 0; i < n; i++) { p += (random(`${seed}-${i}`) - 0.5) * 3.2 + Math.sin(i / 9 + seed) * 0.6; out.push(p); }
  return out;
};
const PATHS = [0, 1, 2, 3].map((s) => path(s * 17 + 3, 400));

const Chart: React.FC<{ id: number; w: number; h: number; f: number; kind: "candles" | "line" | "book" | "depth" }> = ({ id, w, h, f, kind }) => {
  const P = PATHS[id];
  const speed = 0.12 + id * 0.03;            // candles per frame
  const head = Math.floor(f * speed) % 300 + 60;
  const n = 34;
  const slice = P.slice(head - n, head);
  const live = P[head] + Math.sin(f * 0.7 + id) * 0.9;
  const mn = Math.min(...slice, live) - 2, mx = Math.max(...slice, live) + 2;
  const y = (v: number) => h * 0.88 - ((v - mn) / (mx - mn)) * h * 0.72;
  const cw = (w * 0.86) / n;
  if (kind === "book") {
    return (
      <svg width={w} height={h}>
        {Array.from({ length: 16 }).map((_, i) => {
          const r = random(`b${id}-${i}-${Math.floor(f / 6)}`);
          const ask = i < 8;
          return <g key={i}>
            <rect x={w * 0.55} y={8 + i * (h - 16) / 16} width={w * 0.4 * r} height={(h - 16) / 16 - 2} fill={ask ? RED : GREEN} opacity={0.35} />
            <rect x={w * 0.06} y={8 + i * (h - 16) / 16 + 3} width={w * (0.25 + 0.15 * r)} height={3} fill={ask ? RED : GREEN} opacity={0.8} />
          </g>;
        })}
      </svg>
    );
  }
  return (
    <svg width={w} height={h}>
      {Array.from({ length: 5 }).map((_, i) => <line key={i} x1={0} x2={w} y1={(h * (i + 1)) / 6} y2={(h * (i + 1)) / 6} stroke="#2A3242" strokeWidth={1} />)}
      {kind === "candles" && slice.map((c, i) => {
        const o = i ? slice[i - 1] : c; const up = c >= o;
        const hi = Math.max(o, c) + random(`h${id}${head}${i}`) * 1.6, lo = Math.min(o, c) - random(`l${id}${head}${i}`) * 1.6;
        const x = w * 0.04 + i * cw;
        return <g key={i}><line x1={x + cw * 0.4} x2={x + cw * 0.4} y1={y(hi)} y2={y(lo)} stroke={up ? GREEN : RED} strokeWidth={1} />
          <rect x={x} y={y(Math.max(o, c))} width={cw * 0.8} height={Math.max(1.5, Math.abs(y(o) - y(c)))} fill={up ? GREEN : RED} /></g>;
      })}
      {kind === "line" && <path d={slice.map((c, i) => `${i ? "L" : "M"} ${w * 0.04 + i * cw} ${y(c)}`).join(" ") + ` L ${w * 0.04 + n * cw} ${y(live)}`} stroke={live >= slice[0] ? GREEN : RED} strokeWidth={2} fill="none" />}
      {kind === "depth" && <path d={`M 0 ${h} ` + slice.map((c, i) => `L ${(i / n) * w} ${y(c)}`).join(" ") + ` L ${w} ${h} Z`} fill={GREEN} opacity={0.25} stroke={GREEN} strokeWidth={1.5} />}
      <line x1={0} x2={w} y1={y(live)} y2={y(live)} stroke={live >= slice[slice.length - 1] ? GREEN : RED} strokeWidth={1} strokeDasharray="4 3" />
      <rect x={w - 42} y={y(live) - 7} width={40} height={14} rx={2} fill={live >= slice[slice.length - 1] ? GREEN : RED} />
    </svg>
  );
};

const Monitor: React.FC<{ x: number; y: number; w: number; h: number; id: number; kind: "candles" | "line" | "book" | "depth"; f: number; tilt?: number }> = ({ x, y, w, h, id, kind, f, tilt = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `perspective(900px) rotateY(${tilt}deg)`, borderRadius: 6, background: "#0B0E14", border: "5px solid #15171C", boxShadow: "0 0 40px rgba(70,140,255,0.18), 0 10px 30px rgba(0,0,0,0.6)" }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0E1420 0%, #0A0F18 100%)" }} />
    <div style={{ position: "absolute", left: 6, top: 4, fontFamily: "monospace", fontSize: 9, color: "#7F8BA3", letterSpacing: 1 }}>{["XAUUSD · 5m", "EURUSD · 1m", "ORDER BOOK", "BTCUSD · 15m"][id]}</div>
    <div style={{ position: "absolute", left: 0, top: 14 }}><Chart id={id} w={w - 10} h={h - 24} f={f} kind={kind} /></div>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 40%)" }} />
  </div>
);

const TICK = ["XAUUSD 2 384.6 ▲0.42%", "EURUSD 1.0841 ▼0.11%", "BTCUSD 67 210 ▲1.8%", "NAS100 18 640 ▲0.6%", "USDJPY 151.32 ▼0.2%", "OIL 81.42 ▲0.9%", "GBPUSD 1.2655 ▼0.05%"];

export const TradingRoom: React.FC = () => {
  const f = useCurrentFrame();
  const tick = TICK.join("     •     ");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1A1C22 0%, #23252B 45%, #17181C 100%)", overflow: "hidden" }}>
      {/* acoustic wall slats */}
      {Array.from({ length: 28 }).map((_, i) => <div key={i} style={{ position: "absolute", left: i * 20, top: 0, width: 12, height: H, background: "linear-gradient(180deg, #2B2620, #201D19)", opacity: 0.55 }} />)}
      {/* warm practical light (left) + monitor glow on the wall */}
      <div style={{ position: "absolute", left: -120, top: 120, width: 360, height: 520, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,190,120,0.30), rgba(255,190,120,0))" }} />
      <div style={{ position: "absolute", left: 40, top: 200, width: 480, height: 520, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(80,140,255,0.14), rgba(80,140,255,0))" }} />
      {/* ticker banner */}
      <div style={{ position: "absolute", left: 30, top: 92, width: 480, height: 34, borderRadius: 4, background: "#07090D", border: "3px solid #15171C", overflow: "hidden", boxShadow: "0 0 30px rgba(255,170,60,0.15)" }}>
        <div style={{ position: "absolute", top: 7, left: 480 - ((f * 1.6) % 1600), whiteSpace: "pre", fontFamily: "monospace", fontWeight: 700, fontSize: 14, color: "#FFB547" }}>{tick + "     •     " + tick}</div>
      </div>
      {/* 4 monitors, 2×2 */}
      <Monitor x={18} y={150} w={244} h={150} id={0} kind="candles" f={f} tilt={6} />
      <Monitor x={278} y={150} w={244} h={150} id={1} kind="line" f={f} tilt={-6} />
      <Monitor x={18} y={316} w={244} h={150} id={2} kind="book" f={f} tilt={6} />
      <Monitor x={278} y={316} w={244} h={150} id={3} kind="depth" f={f} tilt={-6} />
      {/* desk edge + floor falloff */}
      <div style={{ position: "absolute", left: 0, top: 492, width: W, height: 10, background: "#3A2E24", opacity: 0.8 }} />
      <div style={{ position: "absolute", left: 0, top: 502, width: W, height: H - 502, background: "linear-gradient(180deg, #1E1A16, #0F0E0C)" }} />
    </AbsoluteFill>
  );
};
