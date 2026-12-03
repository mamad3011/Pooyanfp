// Omitted (@OmittedHQ) · V43 Banqiao Dam 1975 — clean explainer graphics & archival quotation cards.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, COND, Kicker, SANS, Tag, ease, easeIO, lerp, ramp } from "./kit";

export const TypeQuote: React.FC<{
  T: number;
  at: number;
  text: string;
  src: string;
  head?: string;
  size?: number;
  rate?: number;
  overFilm?: boolean;
}> = ({ T, at, text, src, head, size = 46, rate = 28, overFilm = false }) => {
  const n = Math.max(0, Math.floor((T - at) * rate));
  const shown = text.slice(0, n);
  const caret = n < text.length && Math.floor(T * 3) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: overFilm ? "rgba(6,9,16,0.55)" : "radial-gradient(ellipse 80% 70% at 50% 45%, #181713 0%, #090a0d 75%)" }}>
      <div style={{ position: "absolute", left: 260, top: 240, width: 1400, padding: "56px 68px", background: "#ece4d0", boxShadow: "0 40px 120px rgba(0,0,0,0.82)", transform: `rotate(-0.5deg) translateY(${(1 - ramp(T, at - 0.5, 0.5)) * 20}px)` }}>
        {head ? <div style={{ fontFamily: "Courier New, monospace", fontSize: 22, color: "#5b5245", letterSpacing: "0.08em", marginBottom: 26 }}>{head}</div> : null}
        <div style={{ fontFamily: "Courier New, monospace", fontWeight: 700, fontSize: size, lineHeight: 1.38, color: "#1d1a16" }}>
          {shown}<span style={{ opacity: caret ? 1 : 0 }}>▌</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 260, top: 890, width: 1400, fontFamily: SANS, fontSize: 22, color: C.cream2, letterSpacing: "0.04em", background: "rgba(10,16,28,0.8)", padding: "8px 14px", borderRadius: 4 }}>{src}</div>
    </AbsoluteFill>
  );
};

/** Explainer 1: Banqiao 24.5 m earthen cross-section · 5 sluice gates vs Chen Xing's 12 gates + overtopping */
export const DamCrossSection: React.FC<{ T: number; at: number; overAt: number }> = ({ T, at, overAt }) => {
  const k = ramp(T, at, 0.8, easeIO);
  const water = ramp(T, overAt, 2.2, easeIO);
  const waterY = lerp(580, 310, water); // 330 = crest
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 75%)`, opacity: k }}>
      <svg width={1920} height={1080}>
        {/* grid */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={160 + i * 145} y1={140} x2={160 + i * 145} y2={880} stroke="rgba(239,230,210,0.06)" strokeWidth={1} />
        ))}
        {/* reservoir water */}
        <path d={`M180 ${waterY} L940 ${waterY} L1010 780 L180 780 Z`} fill="rgba(42,115,175,0.42)" />
        <line x1={180} y1={waterY} x2={950} y2={waterY} stroke="#58b0f0" strokeWidth={4} />
        {/* earthen dam trapezoid */}
        <polygon points="840,780 960,330 1060,330 1240,780" fill="#5e5343" stroke={C.cream2} strokeWidth={3} />
        <polygon points="990,780 1000,340 1020,340 1045,780" fill="#3a332a" />
        {/* overtopping spill drawn over crest so it is clearly visible */}
        {water > 0.7 ? (
          <path d={`M948 ${waterY} Q1075 ${waterY - 6} 1225 780 L1115 780 L1025 340 Z`} fill="rgba(230,33,23,0.72)" />
        ) : null}
        {/* title headers */}
        <text x={200} y={175} fontFamily={COND} fontWeight={700} fontSize={44} fill={C.cream}>BANQIAO RESERVOIR DAM · 24.5 M EARTH-FILL</text>
        <text x={200} y={216} fontFamily={SANS} fontSize={23} fill={C.cream2}>CAPACITY: 492M M³ · FLOOD STORAGE: 375M M³</text>
        {/* gate boxes */}
        <g transform="translate(1320, 290)">
          <text x={0} y={0} fontFamily={SANS} fontWeight={700} fontSize={22} fill={C.cream2}>SLUICE GATES</text>
          {Array.from({ length: 12 }).map((_, i) => {
            const built = i < 5;
            return (
              <g key={i} transform={`translate(${(i % 4) * 95}, ${30 + Math.floor(i / 4) * 76})`}>
                <rect width={78} height={56} rx={4} fill={built ? C.red : "none"} stroke={built ? C.red : C.cream2} strokeDasharray={built ? undefined : "6 5"} strokeWidth={2.5} opacity={built ? 0.92 : 0.45} />
                <text x={39} y={36} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={24} fill={C.cream}>{i + 1}</text>
              </g>
            );
          })}
          <text x={0} y={288} fontFamily={SANS} fontWeight={700} fontSize={24} fill={C.red}>5 BUILT (RED)</text>
          <text x={0} y={322} fontFamily={SANS} fontSize={22} fill={C.cream2}>12 RECOMMENDED BY CHEN XING</text>
        </g>
        {/* crest height marker safely left of gate boxes */}
        <line x1={760} y1={330} x2={1220} y2={330} stroke={C.cream} strokeDasharray="8 6" strokeWidth={2} />
        <text x={745} y={338} textAnchor="end" fontFamily={COND} fontSize={26} fill={C.cream}>24.5 M CREST</text>
        {water > 0.7 ? (
          <text x={1010} y={282} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={36} fill={C.red}>OVERTOPPED +1 FT · 01:00 AM</text>
        ) : null}
      </svg>
      <Tag T={T} at={at} until={1e9} left>Engineering cross-section · simplified diagram (China MWR / DamFailures.org)</Tag>
    </AbsoluteFill>
  );
};

/** Explainer 2: Linzhuang rainfall comparison (300 mm design vs 830 mm / 1,060 mm / 1,631 mm) */
export const RainfallChart: React.FC<{ T: number; at: number }> = ({ T, at }) => {
  const k = ramp(T, at, 0.7, easeIO);
  const bars = [
    { label: "1,000-YEAR DESIGN (24H)", mm: 300, col: "#6b788e", note: "Original safety limit" },
    { label: "LINZHUANG (6 HOURS)", mm: 830, col: "#d97b38", note: "Aug 7 peak burst" },
    { label: "LINZHUANG (24 HOURS)", mm: 1060, col: C.red, note: "Exceeds ~1,000 mm annual avg" },
    { label: "MULTI-DAY TOTAL (AUG 5–8)", mm: 1631, col: "#ff3b30", note: "5.4× design threshold" },
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 75%)`, opacity: k }}>
      <div style={{ position: "absolute", left: 160, top: 130, width: 1600 }}>
        <Kicker size={22} color={C.red}>HENAN METEOROLOGICAL BUREAU · LINZHUANG GAUGE</Kicker>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 66, color: C.cream, marginTop: 10 }}>AN ENTIRE YEAR OF RAIN IN 24 HOURS</div>
        <div style={{ marginTop: 58, display: "flex", flexDirection: "column", gap: 42 }}>
          {bars.map((b, i) => {
            const p = ramp(T, at + 0.3 + i * 0.65, 0.9, easeIO);
            const w = (b.mm / 1700) * 1160 * p;
            return (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 24, color: C.cream, marginBottom: 10 }}>
                  <span style={{ fontWeight: 700 }}>{b.label}</span>
                  <span style={{ color: C.cream2 }}>{b.note}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <div style={{ width: Math.max(8, w), height: 48, background: b.col, borderRadius: 4, boxShadow: b.mm >= 1060 ? `0 0 24px ${b.col}` : undefined }} />
                  <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 44, color: b.mm >= 1060 ? C.red : C.cream, opacity: p }}>{b.mm.toLocaleString()} MM</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Tag T={T} at={at} until={1e9} left>Source: Henan Meteorological Bureau & NOAA Typhoon Nina records</Tag>
    </AbsoluteFill>
  );
};

/** Explainer 3: 62-dam domino cascade & 26,000 vs 85,000–230,000+ toll */
export const DominoCascade: React.FC<{ T: number; at: number }> = ({ T, at }) => {
  const nodes = [
    { t: "12:30 AM", name: "SHIMANTAN DAM", stat: "+40 cm overtop · 120M m³", col: "#e07b39" },
    { t: "01:00 AM", name: "BANQIAO DAM", stat: "+1 ft overtop · 600M m³ · 10 m wave", col: C.red },
    { t: "MINUTES LATER", name: "DAOWENCHENG", stat: "~9,600 residents wiped out", col: C.red },
    { t: "AUG 8–10", name: "62 DAMS COLLAPSE", stat: "12,000 km² flooded · 10M+ affected", col: "#ff3b30" },
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 75%)` }}>
      <div style={{ position: "absolute", left: 150, top: 150, width: 1620 }}>
        <Kicker size={22} color={C.red}>AUG 8, 1975 · CHAIN REACTION TIMELINE</Kicker>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, color: C.cream, marginTop: 10 }}>SIXTY-TWO DAMS IN ONE NIGHT</div>
        <div style={{ marginTop: 70, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 28 }}>
          {nodes.map((n, i) => {
            const p = ramp(T, at + i * 0.7, 0.65, ease);
            return (
              <div key={i} style={{ background: "rgba(17,26,43,0.92)", border: `2px solid ${n.col}`, borderRadius: 8, padding: "34px 26px", opacity: p, transform: `translateY(${(1 - p) * 28}px)` }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: n.col, letterSpacing: "0.14em" }}>{n.t}</div>
                <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 40, color: C.cream, marginTop: 14, lineHeight: 1.1 }}>{n.name}</div>
                <div style={{ fontFamily: SANS, fontSize: 22, color: C.cream2, marginTop: 18, lineHeight: 1.4 }}>{n.stat}</div>
              </div>
            );
          })}
        </div>
      </div>
      <Tag T={T} at={at} until={1e9} left>Source: Britannica · ASDSO DamFailures.org · Henan Provincial Records</Tag>
    </AbsoluteFill>
  );
};

export const TollChart: React.FC<{ T: number; at: number }> = ({ T, at }) => {
  const p1 = ramp(T, at + 0.3, 0.9, easeIO);
  const p2 = ramp(T, at + 1.6, 1.1, easeIO);
  const stamp = ramp(T, at + 2.8, 0.25);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, #161018 0%, ${C.bg} 78%)` }}>
      <div style={{ position: "absolute", left: 160, top: 150, width: 1600 }}>
        <Kicker size={22} color={C.cream2}>THE SECOND WAVE · HUMAN TOLL</Kicker>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, color: C.cream, marginTop: 10 }}>DIRECT DROWNINGS VS. THE HIDDEN TOLL</div>
        <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 56 }}>
          <div>
            <div style={{ fontFamily: SANS, fontSize: 26, color: C.cream, marginBottom: 14 }}>INITIAL OFFICIAL DIRECT DROWNING COUNT</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ width: Math.max(10, (26000 / 230000) * 1100 * p1), height: 64, background: "#78849b", borderRadius: 4 }} />
              <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 54, color: C.cream, opacity: p1 }}>~26,000</span>
            </div>
          </div>
          <div>
            <div style={{ fontFamily: SANS, fontSize: 26, color: C.cream, marginBottom: 14 }}>INDEPENDENT & POST-FLOOD ESTIMATES (DISEASE & FAMINE INCLUDED)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ width: Math.max(10, (200000 / 230000) * 1100 * p2), height: 64, background: `linear-gradient(90deg, ${C.red}, #ff4a3d)`, borderRadius: 4, boxShadow: "0 0 36px rgba(230,33,23,0.45)" }} />
              <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 54, color: C.red, opacity: p2 }}>85,000 – 230,000+</span>
            </div>
          </div>
        </div>
        {stamp > 0 ? (
          <div style={{ position: "absolute", right: 20, top: 185, transform: `rotate(-6deg) scale(${lerp(1.5, 1, stamp)})`, opacity: stamp, border: `5px solid ${C.red}`, color: C.red, fontFamily: COND, fontWeight: 700, fontSize: 42, padding: "6px 24px", letterSpacing: "0.1em", background: "rgba(10,16,28,0.88)" }}>
            CLASSIFIED "75·8" · 1975–2005
          </div>
        ) : null}
      </div>
      <Tag T={T} at={at} until={1e9} left>Sources: Britannica · Human Rights Watch (1995) · The Economic Observer (2005)</Tag>
    </AbsoluteFill>
  );
};
