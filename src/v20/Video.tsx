// V20 · «همیشه در دسترس» — vertical reel (~60 s): our remake of the reference uploads/ref-20261112/ref.mp4
// (flat yellow / ink / paper icon language), rebuilt at 1080×1920 with motion on every element, data scenes drawn
// from the papers (Schultz 1997 spikes, Fiorillo 2003 probability curve, Whitchurch 2011 attraction, Reis & Shaver),
// circle-wipe / torn-paper / hard-cut transitions, tape-style word captions, and a closed loop.
// Every cue comes from the narration (vo.json via wordAt). vo.json is PROVISIONAL until the owner's voice arrives.
import React from "react";
import { AbsoluteFill, Composition, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageTime, useT } from "../footage/footage";
import { chunksFrom, narration, wordAt } from "../footage/vo";
import voRaw from "./vo.json";
import showRaw from "./show.json";

const BLACK = "V20Black", BOLD = "V20Bold", NUM = "V20Num", LAT = "V20Lat";
const fh = delayRender("v20 fonts");
Promise.all(
  [[BLACK, "fonts/Vazirmatn-Black.ttf"], [BOLD, "fonts/Vazirmatn-Bold.ttf"], [NUM, "fonts/Lalezar-Regular.ttf"], [LAT, "fonts/ChakraPetch-SemiBold.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)).catch(() => null),
  ),
).then(() => continueRender(fh));

// palette: ink, paper, ONE accent (signal yellow)
const INK = "#111112", PAPER = "#f2f0e9", YEL = "#ffe03a";
const W = 1080, H = 1920, FPS = 30;
const SW = 9; // icon stroke

const VO = narration(voRaw as never);
const w = (line: number, word: string, occ = 1, edge: "s" | "e" = "s") => wordAt(VO, line, word, occ, edge);
const L = (n: number) => VO.words.filter((x) => x.line === n);
const ls = (n: number) => L(n)[0].s;
const le = (n: number) => L(n)[L(n).length - 1].e;
export const V20_END = +(VO.total + 0.35).toFixed(2);

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (t: number, a: number, b: number) => cl((t - a) / Math.max(1e-3, b - a));
const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eBack = (x: number) => { const c = 1.9; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]).replace(/\./g, "٫");
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pop = (t: number, at: number, d = 0.38) => eBack(io(t, at, at + d));

// ── scenes: start time, background, how it enters ──
type Enter = { kind: "circle" | "push" | "tear" | "cut"; x?: number; y?: number };
type Scene = { id: string; a: number; dark: boolean; enter: Enter };
const SC: Scene[] = [
  { id: "s1", a: 0, dark: false, enter: { kind: "cut" } },
  { id: "s2", a: ls(2), dark: true, enter: { kind: "circle", x: 540, y: 800 } },
  { id: "s3", a: ls(3), dark: false, enter: { kind: "push" } },
  { id: "s4", a: ls(4), dark: true, enter: { kind: "circle", x: 900, y: 400 } },
  { id: "s5", a: ls(5) - 0.15, dark: false, enter: { kind: "cut" } },
  { id: "s6", a: ls(6), dark: true, enter: { kind: "circle", x: 540, y: 760 } },
  { id: "s7", a: ls(7), dark: false, enter: { kind: "push" } },
  { id: "s8", a: ls(8), dark: true, enter: { kind: "tear" } },
  { id: "s9", a: ls(9), dark: false, enter: { kind: "circle", x: 180, y: 1500 } },
  { id: "s10", a: ls(10), dark: true, enter: { kind: "push" } },
  { id: "s11", a: ls(11) - 0.05, dark: true, enter: { kind: "cut" } },
  { id: "s12", a: ls(12), dark: false, enter: { kind: "tear" } },
];
const sceneAt = (t: number) => { let i = 0; for (let k = 0; k < SC.length; k++) if (t >= SC[k].a) i = k; return i; };
const ENTER_D = 0.42;

// ── primitives ──
const Title: React.FC<{ text: string; at: number; y?: number; fg: string; size?: number; until?: number }> = ({ text, at, y = 330, fg, size = 66, until = 1e9 }) => {
  const t = useT();
  if (t < at - 0.02) return null;
  const words = text.split(" ");
  const o = cl((until - t) / 0.2);
  return (
    <div style={{ position: "absolute", left: 70, width: W - 140, top: y, textAlign: "center", direction: "rtl", font: `${size}px/1.35 "${BLACK}"`, color: fg, opacity: o }}>
      {words.map((x, i) => {
        const k = eOut(io(t, at + i * 0.05, at + i * 0.05 + 0.28));
        return <span key={i} style={{ display: "inline-block", marginInline: size * 0.12, opacity: k, transform: `translateY(${(1 - k) * 26}px)` }}>{x}</span>;
      })}
    </div>
  );
};

/** yellow tape label (the reference's signature, sharper): slides in, slight tilt, torn ends */
const Tape: React.FC<{ text: string; at: number; y: number; rot?: number; size?: number; until?: number; x?: number; big?: boolean }> = ({ text, at, y, rot = -3, size = 56, until = 1e9, x = 540, big }) => {
  const t = useT();
  if (t < at) return null;
  const k = eOut(io(t, at, at + 0.26)), o = cl((until - t) / 0.18);
  const tear = "polygon(0% 6%, 2% 0%, 98% 3%, 100% 0%, 99% 52%, 100% 100%, 3% 96%, 0% 100%, 1% 48%)";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) translateX(${(1 - k) * 160}px) scale(${big ? 0.9 + 0.1 * pop(t, at) : 1})`, opacity: o * k }}>
      <div style={{ direction: "rtl", whiteSpace: "nowrap", font: `${size}px/1.2 "${BLACK}"`, color: INK, background: YEL, padding: `${size * 0.1}px ${size * 0.45}px ${size * 0.22}px`, clipPath: tear, boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>{text}</div>
    </div>
  );
};

const Source: React.FC<{ text: string; at: number; until: number; fg: string; y?: number }> = ({ text, at, until, fg, y = 1215 }) => {
  const t = useT();
  const o = eOut(io(t, at, at + 0.3)) * cl((until - t) / 0.2);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", opacity: o * 0.85 }}>
      <span style={{ direction: "ltr", display: "inline-flex", alignItems: "center", gap: 10, font: `24px "${LAT}"`, color: fg, padding: "6px 16px", border: `2px solid ${fg}`, borderRadius: 8 }}>
        <span style={{ width: 10, height: 10, background: YEL, borderRadius: 2 }} />{text}
      </span>
    </div>
  );
};

/** halftone dot pattern (the reference's shading) */
const Defs: React.FC<{ fg: string }> = ({ fg }) => (
  <defs>
    <pattern id={`dots-${fg.slice(1)}`} width={13} height={13} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx={6.5} cy={6.5} r={2.6} fill={fg} />
    </pattern>
  </defs>
);

/** the brain icon: a cloud of lobes with folds, half-toned on one side */
const BRAIN_D = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const a = (i / 140) * Math.PI * 2;
    const r = 1 + 0.075 * Math.sin(8 * a + 0.4) + 0.03 * Math.sin(17 * a);
    const x = Math.cos(a) * 190 * r, y = Math.sin(a) * 140 * r * (Math.sin(a) > 0 ? 0.92 : 1);
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ") + " Z";
})();
const Brain: React.FC<{ x: number; y: number; s?: number; fg: string; bg: string; at: number; glow?: number; children?: React.ReactNode }> = ({ x, y, s = 1, fg, bg, at, glow = 0, children }) => {
  const t = useT();
  const k = pop(t, at);
  const breathe = 1 + 0.012 * Math.sin(t * 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k * breathe})`}>
      {glow > 0 && Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const r0 = 240, r1 = 240 + 60 * glow; return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0 * 0.8} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1 * 0.8} stroke={YEL} strokeWidth={SW} strokeLinecap="round" />; })}
      <path d={BRAIN_D} fill={bg} stroke={fg} strokeWidth={SW} strokeLinejoin="round" />
      <clipPath id="brainclip"><path d={BRAIN_D} /></clipPath>
      <g clipPath="url(#brainclip)"><rect x={20} y={-200} width={240} height={400} fill={`url(#dots-${fg.slice(1)})`} opacity={0.6} /></g>
      <g stroke={fg} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round">
        <path d="M-10 -130 C -30 -60, 30 -40, 5 40 C -15 90, 20 110, 10 140" />
        <path d="M-150 -30 C -110 -60, -80 -10, -50 -40" />
        <path d="M-140 50 C -100 30, -90 80, -50 60" />
        <path d="M60 -90 C 100 -110, 120 -60, 150 -80" />
        <path d="M70 60 C 100 30, 130 80, 160 50" />
      </g>
      {children}
    </g>
  );
};

const Person: React.FC<{ x: number; y: number; s?: number; fg: string; fill?: string; dashed?: number; at: number; o?: number }> = ({ x, y, s = 1, fg, fill, dashed = 0, at, o = 1 }) => {
  const t = useT();
  const k = pop(t, at);
  const dash = dashed > 0 ? `${lerp(400, 22, dashed)} ${lerp(0, 18, dashed)}` : undefined;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={o}>
      <circle cx={0} cy={-95} r={62} fill={fill ?? "none"} fillOpacity={1 - dashed} stroke={fg} strokeWidth={SW} strokeDasharray={dash} />
      <path d="M-115 125 C -115 20, 115 20, 115 125 Z" fill={fill ?? "none"} fillOpacity={1 - dashed} stroke={fg} strokeWidth={SW} strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
};

const Bubble: React.FC<{ x: number; y: number; w?: number; mine?: boolean; fg: string; at: number; dots?: boolean }> = ({ x, y, w: bw = 200, mine, fg, at, dots }) => {
  const t = useT();
  const k = pop(t, at, 0.3);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-bw / 2} y={-34} width={bw} height={68} rx={34} fill={mine ? YEL : "none"} stroke={fg} strokeWidth={SW * 0.8} />
      {dots ? [0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 30} cy={0} r={9} fill={fg} opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 5 - i * 0.7))} />) : (
        <>
          <line x1={-bw / 2 + 32} x2={bw / 2 - 32} y1={-8} y2={-8} stroke={fg} strokeWidth={SW * 0.7} strokeLinecap="round" />
          <line x1={-bw / 2 + 32} x2={bw / 2 - 70} y1={14} y2={14} stroke={fg} strokeWidth={SW * 0.7} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

const Phone: React.FC<{ x: number; y: number; s?: number; fg: string; at: number; children?: React.ReactNode; shake?: number }> = ({ x, y, s = 1, fg, at, children, shake = 0 }) => {
  const t = useT();
  const k = pop(t, at);
  const sh = shake * Math.sin(t * 60) * 6;
  return (
    <g transform={`translate(${x + sh} ${y}) scale(${s * k}) rotate(${sh * 0.3})`}>
      <rect x={-170} y={-310} width={340} height={620} rx={46} fill="none" stroke={fg} strokeWidth={SW} />
      <line x1={-40} x2={40} y1={-280} y2={-280} stroke={fg} strokeWidth={SW} strokeLinecap="round" />
      {children}
    </g>
  );
};

const Stopwatch: React.FC<{ x: number; y: number; fg: string; at: number; label?: string; spin?: number }> = ({ x, y, fg, at, label, spin = 1 }) => {
  const t = useT();
  const k = pop(t, at);
  const a = (t - at) * 6 * spin;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={52} fill="none" stroke={fg} strokeWidth={SW * 0.8} />
      <line x1={0} y1={-52} x2={0} y2={-72} stroke={fg} strokeWidth={SW * 0.8} strokeLinecap="round" />
      <line x1={-14} y1={-74} x2={14} y2={-74} stroke={fg} strokeWidth={SW * 0.8} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(a) * 36} y2={-Math.cos(a) * 36} stroke={YEL} strokeWidth={SW * 0.8} strokeLinecap="round" />
      {label && <text y={110} textAnchor="middle" fontFamily={LAT} fontSize={34} fill={fg}>{label}</text>}
    </g>
  );
};

const Gauge: React.FC<{ x: number; y: number; v: number; fg: string; at: number; lock?: number; peak?: boolean }> = ({ x, y, v, fg, at, lock = 0, peak }) => {
  const t = useT();
  const k = pop(t, at);
  const R = 230;
  const ang = (p: number) => Math.PI + (p / 100) * Math.PI;
  const P = (p: number, r: number) => [Math.cos(ang(p)) * r, Math.sin(ang(p)) * r];
  const [nx, ny] = P(v, R - 40);
  const arc = (p0: number, p1: number, r: number) => { const [x0, y0] = P(p0, r), [x1, y1] = P(p1, r); return `M${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`; };
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={arc(0, 100, R)} fill="none" stroke={fg} strokeWidth={SW} strokeLinecap="round" />
      <path d={arc(Math.max(0, v - 9), Math.min(100, v + 9), R)} fill="none" stroke={YEL} strokeWidth={SW * 2.4} strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => { const [a1, b1] = P(i * 10, R - 18), [a2, b2] = P(i * 10, R - (i % 5 ? 36 : 50)); return <line key={i} x1={a1} y1={b1} x2={a2} y2={b2} stroke={fg} strokeWidth={SW * 0.6} strokeLinecap="round" />; })}
      <line x1={0} y1={0} x2={nx} y2={ny} stroke={fg} strokeWidth={SW * 1.1} strokeLinecap="round" />
      <circle r={20} fill={fg} />
      <text x={-R} y={58} textAnchor="middle" fontFamily={NUM} fontSize={40} fill={fg}>{fa(0)}</text>
      <text x={R} y={58} textAnchor="middle" fontFamily={NUM} fontSize={40} fill={fg}>{fa(100)}٪</text>
      {peak && <text x={0} y={-R - 34} textAnchor="middle" fontFamily={NUM} fontSize={60} fill={YEL}>{fa(50)}٪</text>}
      {lock > 0 && (
        <g transform={`translate(0 ${-20}) scale(${eBack(lock)})`}>
          <rect x={-56} y={-30} width={112} height={92} rx={14} fill={YEL} stroke={INK} strokeWidth={SW * 0.7} />
          <path d="M-34 -30 V -62 A 34 34 0 0 1 34 -62 V -30" fill="none" stroke={fg} strokeWidth={SW} />
          <circle cy={12} r={11} fill={INK} />
        </g>
      )}
    </g>
  );
};

// ── the scenes ──
type SP = { t: number; fg: string; bg: string };
const C = 760; // vertical centre of the icon area

/** 1 · always available → slowly invisible */
const S1: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[0].a;
  const fade = eIO(io(t, w(1, "کم‌کم") - 0.1, w(1, "نمی‌شی؟", 1, "e")));
  const replies = [0.0, 0.55, 1.1, 1.6];
  return (
    <>
      <Title text="همیشه در دسترس" at={a + 0.05} fg={fg} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Defs fg={fg} />
        <Phone x={360} y={C + 10} s={0.92} fg={fg} at={a}>
          {replies.map((d, i) => (
            <g key={i}>
              <Bubble x={-30} y={-200 + i * 120} w={200} fg={fg} at={a + d} />
              <Bubble x={40} y={-140 + i * 120} w={190} mine fg={fg} at={a + d + 0.12} />
            </g>
          ))}
        </Phone>
        <Stopwatch x={600} y={C - 250} fg={fg} at={a + 0.15} label={`${fa("0.2")}s`} spin={4} />
        <Person x={790} y={C + 40} s={1.15} fg={fg} fill={fg} dashed={fade} at={a + 0.2} />
      </svg>
      <Tape text="دیده نمی‌شی؟" at={w(1, "دیده")} y={1150} x={760} rot={-4} />
    </>
  );
};

/** 2 · the answer is in the brain — and it's the reverse of what you think */
const S2: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[1].a;
  const flip = eIO(io(t, w(2, "برعکسِ") - 0.05, w(2, "برعکسِ") + 0.45));
  return (
    <>
      <Title text="جوابش توی مغزه" at={a + 0.1} fg={fg} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Defs fg={fg} />
        <Brain x={540} y={C} s={1.25} fg={fg} bg={bg} at={a} />
        <g transform={`translate(540 ${C - 300}) rotate(${180 * flip})`} opacity={eOut(io(t, w(2, "برعکسِ") - 0.2, w(2, "برعکسِ")))}>
          <path d="M0 -60 L0 60 M-40 20 L0 60 L40 20" stroke={YEL} strokeWidth={SW * 1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <Tape text="برعکسِ چیزی که فکر می‌کنی" at={w(2, "برعکسِ")} y={1150} rot={3} size={50} />
    </>
  );
};

/** 3 · dopamine neurons: unexpected reward → burst; certain reward → almost nothing (Schultz 1997) */
const S3: React.FC<SP> = ({ t, fg }) => {
  const a = SC[2].a;
  const tB = w(3, "غیرمنتظره"), tC = w(3, "مطمئنی"), tN = w(3, "هیچ.");
  const row = (y: number, label: string, at: number, burst: number, cue: number) => {
    const p = io(t, at, at + 1.5);
    const n = 36;
    return (
      <g>
        <text x={960} y={y + 145} textAnchor="end" fontFamily={BLACK} fontSize={40} fill={fg}>{label}</text>
        <line x1={120} x2={960} y1={y} y2={y} stroke={fg} strokeWidth={SW * 0.6} strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => {
          const x = 130 + (i / (n - 1)) * 820;
          if (i / (n - 1) > p) return null;
          const atReward = Math.exp(-Math.pow((i - 24) / 1.6, 2)), atCue = Math.exp(-Math.pow((i - 8) / 1.4, 2));
          const h = 14 + 8 * rnd(i + y) + 190 * burst * atReward + 70 * cue * atCue;
          const hot = atReward * burst > 0.3 || atCue * cue > 0.3;
          return <rect key={i} x={x - 9} y={y - h} width={18} height={h} rx={4} fill={hot ? YEL : fg} opacity={hot ? 1 : 0.85} />;
        })}
        {/* reward marker: gift */}
        <g transform={`translate(${130 + (24 / 35) * 820} ${y + 70}) scale(${pop(t, at + 0.9)})`}>
          <rect x={-30} y={-22} width={60} height={46} rx={6} fill="none" stroke={fg} strokeWidth={SW * 0.7} />
          <line x1={0} y1={-22} x2={0} y2={24} stroke={fg} strokeWidth={SW * 0.7} />
          <path d="M0 -22 C -24 -48, -36 -20, 0 -22 C 24 -48, 36 -20, 0 -22" fill="none" stroke={YEL} strokeWidth={SW * 0.7} />
        </g>
        <text x={130 + (8 / 35) * 820} y={y + 80} textAnchor="middle" fontFamily={BOLD} fontSize={28} fill={fg} opacity={cue > 0 ? 0.8 : 0} direction="rtl">نشانه</text>
      </g>
    );
  };
  return (
    <>
      <Title text="نورون‌های دوپامین" at={a + 0.05} fg={fg} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {row(640, "پاداشِ غیرمنتظره", tB - 0.4, 1, 0)}
        {t >= tC - 0.4 && row(970, "پاداشِ مطمئن", tC - 0.4, 0.05, 1)}
      </svg>
      {t >= tB + 0.6 && <Tape text="جهش!" at={tB + 0.6} y={480} x={360} rot={-6} size={48} until={tC} />}
      <Tape text="تقریباً هیچ" at={tN} y={1180} x={640} rot={3} />
      <Source text="Schultz, Dayan & Montague · Science · 1997" at={a + 0.4} until={1e9} fg={fg} y={1265} />
    </>
  );
};

/** 4 · first-second replies lock you at 100 % → like the house's electricity: noticed only when it cuts */
const S4: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[3].a;
  const tLock = w(4, "مطمئن؛"), tPower = w(4, "برقِ"), tCut = w(4, "قطع");
  const v = lerp(40, 100, eIO(io(t, a + 0.3, tLock + 0.1)));
  const power = t >= tPower - 0.1;
  const blackout = t >= tCut - 0.03 && t < tCut + 0.7;
  return (
    <>
      {!power && (
        <>
          <Title text="احتمالِ جوابِ تو" at={a + 0.05} fg={fg} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <Gauge x={540} y={C + 120} v={v} fg={fg} at={a} lock={io(t, tLock, tLock + 0.35)} />
            <Stopwatch x={540} y={C - 230} fg={fg} at={a + 0.1} label={`${fa("0.2")}s`} spin={5} />
          </svg>
          <Tape text="قفل روی ۱۰۰٪" at={tLock} y={1150} rot={-3} />
        </>
      )}
      {power && (
        <>
          <Title text="مثلِ برقِ خونه" at={tPower} fg={fg} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <Defs fg={fg} />
            {/* the bulb */}
            <g transform={`translate(540 ${C - 120}) scale(${pop(t, tPower)})`}>
              {!blackout && Array.from({ length: 9 }, (_, i) => { const an = -Math.PI + (i / 8) * Math.PI; return <line key={i} x1={Math.cos(an) * 150} y1={Math.sin(an) * 150} x2={Math.cos(an) * 200} y2={Math.sin(an) * 200} stroke={YEL} strokeWidth={SW} strokeLinecap="round" />; })}
              <path d="M-80 40 C -140 -30, -110 -130, 0 -130 C 110 -130, 140 -30, 80 40 L 60 100 L -60 100 Z" fill={blackout ? "none" : YEL} stroke={fg} strokeWidth={SW} strokeLinejoin="round" />
              <line x1={-50} x2={50} y1={130} y2={130} stroke={fg} strokeWidth={SW} strokeLinecap="round" />
              <line x1={-36} x2={36} y1={160} y2={160} stroke={fg} strokeWidth={SW} strokeLinecap="round" />
            </g>
            {/* people who don't look … until it cuts */}
            {[-280, 0, 280].map((dx, i) => {
              const look = t >= tCut + 0.15;
              return (
                <g key={i}>
                  <Person x={540 + dx} y={C + 220} s={0.6} fg={fg} fill={fg} at={tPower + 0.1 + i * 0.06} o={look ? 1 : 0.5} />
                  {look && <text x={540 + dx} y={C + 80} textAnchor="middle" fontFamily={BLACK} fontSize={80} fill={YEL} transform={`translate(0 ${(1 - pop(t, tCut + 0.15 + i * 0.05)) * 30})`}>!</text>}
                </g>
              );
            })}
          </svg>
          <Tape text="تا قطع نشه، کسی یادش نمیاد" at={tCut + 0.2} y={1160} rot={2} size={48} />
          {blackout && <AbsoluteFill style={{ background: `rgba(10,10,10,${0.92 * (1 - io(t, tCut + 0.35, tCut + 0.7))})` }} />}
        </>
      )}
    </>
  );
};

/** 5 · so what does the brain love? */
const S5: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[4].a;
  const q = 1 + 0.08 * Math.sin(t * 7);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Defs fg={fg} />
        <Brain x={540} y={C + 40} s={1.1} fg={fg} bg={bg} at={a + 0.05} />
        <g transform={`translate(760 ${C - 230}) scale(${pop(t, a + 0.3) * q})`}>
          <path d="M-120 -80 Q -120 -130 -70 -130 L 70 -130 Q 120 -130 120 -80 L 120 20 Q 120 70 70 70 L -10 70 L -60 120 L -50 70 L -70 70 Q -120 70 -120 20 Z" fill={YEL} stroke={fg} strokeWidth={SW} strokeLinejoin="round" />
          <text y={22} textAnchor="middle" fontFamily={BLACK} fontSize={150} fill={INK}>؟</text>
        </g>
      </svg>
      <Title text="پس مغز عاشقِ چیه؟" at={a + 0.15} fg={fg} y={1110} size={84} />
    </>
  );
};

/** 6 · Fiorillo 2003: the most activity when reward is 50/50 */
const S6: React.FC<SP> = ({ t, fg }) => {
  const a = SC[5].a;
  const ps = [0, 25, 50, 75, 100], hs = [0.12, 0.58, 1, 0.6, 0.14];
  const g = eOut(io(t, w(6, "بیشترین") - 0.3, w(6, "بیشترین") + 0.9));
  const hit = w(6, "۵۰٪");
  const needle = lerp(100, 50, eIO(io(t, hit - 0.6, hit + 0.1)));
  return (
    <>
      <Title text="کِی دوپامین بیشترینه؟" at={a + 0.05} fg={fg} until={hit - 0.6} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={140} x2={940} y1={1000} y2={1000} stroke={fg} strokeWidth={SW * 0.7} strokeLinecap="round" />
        {ps.map((p, i) => {
          const x = 940 - i * 200; // RTL: 0 % at the right
          const h = 360 * hs[i] * g;
          const peak = p === 50;
          return (
            <g key={i}>
              <rect x={x - 62} y={1000 - h} width={124} height={h} rx={10} fill={peak && t >= hit - 0.1 ? YEL : "none"} stroke={fg} strokeWidth={SW * 0.8} />
              <text x={x} y={1062} textAnchor="middle" fontFamily={NUM} fontSize={42} fill={fg}>{fa(p)}٪</text>
            </g>
          );
        })}
        <path d={Array.from({ length: 50 }, (_, i) => { const u = i / 49; const x = 940 - u * 800; const v = 0.12 + 0.88 * Math.exp(-Math.pow((u - 0.5) / 0.24, 2)); return `${i ? "L" : "M"}${x} ${1000 - 360 * v * g - 40}`; }).join(" ")} fill="none" stroke={fg} strokeWidth={SW * 0.6} strokeDasharray="4 16" strokeLinecap="round" opacity={g} />
        <text x={540} y={1120} textAnchor="middle" fontFamily={BOLD} fontSize={32} fill={fg} direction="rtl" opacity={g}>احتمالِ پاداش</text>
        {t >= hit - 0.6 && <g opacity={eOut(io(t, hit - 0.6, hit - 0.3))}><Gauge x={540} y={530} v={needle} fg={fg} at={hit - 0.6} peak={t >= hit} /></g>}
      </svg>
      <Source text="Fiorillo, Tobler & Schultz · Science · 2003" at={a + 0.4} until={1e9} fg={fg} y={1170} />
    </>
  );
};

/** 7 · slot machine: you don't know when you win, so you don't let go */
const SYM = ["✓", "؟", "!", "♥", "★"];
const S7: React.FC<SP> = ({ t, fg }) => {
  const a = SC[6].a;
  const pull = (x: number) => { const ph = ((x - a) % 1.1) / 1.1; return ph < 0.25 ? Math.sin((ph / 0.25) * Math.PI) : 0; };
  const count = 12 + Math.floor((t - a) * 6);
  return (
    <>
      <Title text="دستگاهِ قمار" at={a + 0.05} fg={fg} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(500 ${C}) scale(${pop(t, a)})`}>
          <rect x={-300} y={-260} width={600} height={520} rx={40} fill="none" stroke={fg} strokeWidth={SW} />
          <rect x={-150} y={-320} width={300} height={70} rx={20} fill={YEL} stroke={fg} strokeWidth={SW} />
          {[-1, 0, 1].map((i) => <circle key={i} cx={i * 70} cy={-285} r={10} fill={INK} />)}
          {[0, 1, 2].map((r) => {
            const sp = (t - a) * (9 - r * 1.5) + r * 1.7;
            const idx = Math.floor(sp) % SYM.length, f = sp % 1;
            return (
              <g key={r} transform={`translate(${-180 + r * 180} -40)`}>
                <rect x={-75} y={-95} width={150} height={190} rx={18} fill="none" stroke={fg} strokeWidth={SW * 0.8} />
                <clipPath id={`reel${r}`}><rect x={-70} y={-90} width={140} height={180} /></clipPath>
                <g clipPath={`url(#reel${r})`}>
                  {[0, 1].map((k) => <text key={k} y={40 + (k - f) * 160} textAnchor="middle" fontFamily={BLACK} fontSize={110} fill={SYM[(idx + k) % SYM.length] === "♥" ? YEL : fg}>{SYM[(idx + k) % SYM.length]}</text>)}
                </g>
              </g>
            );
          })}
          <line x1={-200} x2={200} y1={150} y2={150} stroke={fg} strokeWidth={SW} strokeLinecap="round" />
          {/* lever */}
          <g transform={`translate(330 -40) rotate(${pull(t) * 40})`}>
            <line x1={0} y1={0} x2={0} y2={-200} stroke={fg} strokeWidth={SW} strokeLinecap="round" />
            <circle cy={-220} r={30} fill={YEL} stroke={fg} strokeWidth={SW} />
          </g>
        </g>
        <text x={540} y={1225} textAnchor="middle" fontFamily={NUM} fontSize={54} fill={fg} direction="rtl" opacity={eOut(io(t, w(7, "ول"), w(7, "ول") + 0.3))}>{`دفعه‌ی ${fa(count)}`}</text>
      </svg>
      <Tape text="نمی‌دونی کِی می‌بری" at={w(7, "نمی‌دونی")} y={1110} x={540} rot={-3} size={48} until={w(7, "ول")} />
      <Tape text="پس ول نمی‌کنی" at={w(7, "ول")} y={1110} x={540} rot={3} size={52} />
    </>
  );
};

/** 8 · the one who replied late stayed in your head */
const S8: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[7].a;
  return (
    <>
      <Title text="کسی که دیر جواب می‌داد…" at={a + 0.05} fg={fg} size={60} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Defs fg={fg} />
        <Person x={330} y={C + 260} s={1.1} fg={fg} fill={fg} at={a} />
        {/* thought bubble */}
        <g transform={`translate(650 ${C - 130}) scale(${pop(t, a + 0.25)})`}>
          <circle cx={-250} cy={250} r={18} fill="none" stroke={fg} strokeWidth={SW * 0.8} />
          <circle cx={-200} cy={180} r={30} fill="none" stroke={fg} strokeWidth={SW * 0.8} />
          <path d="M-170 0 C -230 -80, -140 -190, -40 -160 C 0 -250, 160 -240, 190 -150 C 290 -140, 300 0, 220 40 C 230 130, 80 160, 20 110 C -60 170, -200 120, -170 0 Z" fill={bg} stroke={fg} strokeWidth={SW} strokeLinejoin="round" />
          <Bubble x={10} y={-30} w={220} fg={fg} at={a + 0.5} dots />
          <Stopwatch x={150} y={60} fg={fg} at={a + 0.7} spin={1} />
          <text x={-110} y={80} textAnchor="middle" fontFamily={LAT} fontSize={30} fill={fg}>2h</text>
        </g>
      </svg>
      <Tape text="بیشتر توی ذهنت مونده؟" at={w(8, "توی")} y={1150} rot={-3} />
    </>
  );
};

/** 9 · Whitchurch, Wilson & Gilbert 2011: uncertain → most attractive */
const S9: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[8].a;
  const cards = [
    { label: "خیلی ازت خوشش میاد", icon: "♥", h: 0.62 },
    { label: "معمولی", icon: "–", h: 0.5 },
    { label: "معلوم نیست", icon: "؟", h: 0.9, hot: true },
  ];
  const rise = eOut(io(t, w(9, "جذبِ") - 0.3, w(9, "جذبِ") + 0.8));
  const tU = w(9, "مطمئن");
  return (
    <>
      <Title text="یه آزمایش" at={a + 0.05} fg={fg} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {cards.map((c, i) => {
          const x = 860 - i * 320; // RTL
          const k = pop(t, a + 0.15 + i * 0.12);
          const h = 360 * c.h * rise;
          const hot = c.hot && t >= tU - 0.1;
          return (
            <g key={i} transform={`translate(${x} 0)`}>
              <g transform={`translate(0 ${C - 160}) scale(${k})`}>
                <rect x={-130} y={-120} width={260} height={240} rx={24} fill={hot ? YEL : "none"} stroke={fg} strokeWidth={SW * 0.8} />
                <circle cy={-30} r={44} fill="none" stroke={hot ? INK : fg} strokeWidth={SW * 0.8} />
                <text y={-12} textAnchor="middle" fontFamily={BLACK} fontSize={56} fill={hot ? INK : c.icon === "♥" ? YEL : fg}>{c.icon}</text>
                <text y={78} textAnchor="middle" fontFamily={BOLD} fontSize={27} fill={hot ? INK : fg} direction="rtl">{c.label}</text>
              </g>
              <rect x={-62} y={1080 - h} width={124} height={h} rx={10} fill={hot ? YEL : fg} opacity={hot ? 1 : 0.85} />
            </g>
          );
        })}
        <line x1={120} x2={960} y1={1080} y2={1080} stroke={fg} strokeWidth={SW * 0.6} strokeLinecap="round" />
        <text x={960} y={1130} textAnchor="end" fontFamily={BOLD} fontSize={30} fill={fg} opacity={rise}>جذابیت</text>
      </svg>
      <Source text="Whitchurch, Wilson & Gilbert · Psychological Science · 2011" at={a + 0.4} until={1e9} fg={fg} y={1175} />
    </>
  );
};

/** 10 · so should you reply late and play a role? */
const S10: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[9].a;
  const turn = eIO(io(t, w(10, "نقش") - 0.1, w(10, "نقش") + 0.4));
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Defs fg={fg} />
        <g transform={`translate(540 ${C - 40}) scale(${pop(t, a)}) rotate(${-8 + 16 * turn})`}>
          {/* mask: smile ⇄ frown */}
          <path d="M-170 -170 Q 0 -230 170 -170 Q 190 40 0 190 Q -190 40 -170 -170 Z" fill={bg} stroke={fg} strokeWidth={SW} strokeLinejoin="round" />
          <clipPath id="maskclip"><path d="M-170 -170 Q 0 -230 170 -170 Q 190 40 0 190 Q -190 40 -170 -170 Z" /></clipPath>
          <g clipPath="url(#maskclip)"><rect x={0} y={-240} width={220} height={460} fill={`url(#dots-${fg.slice(1)})`} opacity={0.55} /></g>
          <path d="M-110 -70 Q -75 -100 -40 -70" fill="none" stroke={fg} strokeWidth={SW} strokeLinecap="round" />
          <path d="M40 -70 Q 75 -100 110 -70" fill="none" stroke={fg} strokeWidth={SW} strokeLinecap="round" />
          <path d={turn < 0.5 ? "M-80 50 Q 0 120 80 50" : "M-80 90 Q 0 30 80 90"} fill="none" stroke={fg} strokeWidth={SW} strokeLinecap="round" />
        </g>
        <Stopwatch x={850} y={C - 330} fg={fg} at={a + 0.2} spin={0.6} />
      </svg>
      <Title text="پس باید نقش بازی کنی؟" at={a + 0.1} fg={fg} y={1060} size={74} />
    </>
  );
};

/** 11 · No. Ambiguity strikes the spark; intimacy is built on «they get me» (Reis & Shaver 1988) */
const S11: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[10].a;
  const tSpark = w(11, "جرقه"), tInt = w(11, "صمیمیت");
  const link = eIO(io(t, tInt, w(11, "«منو") + 0.3));
  return (
    <>
      {t < tSpark - 0.15 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 560, textAlign: "center", font: `420px/1 "${BLACK}"`, color: YEL, transform: `scale(${0.6 + 0.4 * pop(t, a + 0.02, 0.25)})` }}>نه.</div>
      )}
      {t >= tSpark - 0.15 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <Defs fg={fg} />
          {/* spark (top) */}
          <g transform={`translate(540 ${C - 300}) scale(${pop(t, tSpark - 0.15) * (1 - 0.45 * link)})`} opacity={1 - 0.6 * link}>
            <path d="M0 -110 L 30 -30 L 110 0 L 30 30 L 0 110 L -30 30 L -110 0 L -30 -30 Z" fill={YEL} stroke={fg} strokeWidth={SW} strokeLinejoin="round" />
            <text y={190} textAnchor="middle" fontFamily={BLACK} fontSize={46} fill={fg} direction="rtl">ابهام = جرقه</text>
          </g>
          {/* two people, linked */}
          {t >= tInt - 0.1 && (
            <g>
              <Person x={300} y={C + 230} s={0.85} fg={fg} fill={fg} at={tInt - 0.1} />
              <Person x={780} y={C + 230} s={0.85} fg={fg} fill="none" at={tInt} />
              <path d={`M370 ${C + 120} Q 540 ${C - 10} 710 ${C + 120}`} fill="none" stroke={YEL} strokeWidth={SW * 1.4} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - link)} />
              <text x={540} y={C + 40} textAnchor="middle" fontFamily={BLACK} fontSize={70} fill={YEL} opacity={link}>♥</text>
            </g>
          )}
        </svg>
      )}
      {t >= tInt && <Tape text="«منو می‌فهمه»" at={w(11, "«منو")} y={1150} rot={-3} size={62} big />}
      {t >= tInt && <Source text="Reis & Shaver · Intimacy as an interpersonal process · 1988" at={tInt + 0.3} until={1e9} fg={fg} y={1235} />}
    </>
  );
};

/** 12 · the problem isn't availability; it's sameness. Have a world of your own (+ loop) */
const ORBIT = ["book", "camera", "note", "plane", "brush", "dumbbell"];
const Glyph: React.FC<{ kind: string; fg: string }> = ({ kind, fg }) => {
  const s = { fill: "none", stroke: fg, strokeWidth: SW * 0.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "book": return <g {...s}><path d="M0 -30 Q -30 -42 -50 -30 V 34 Q -30 22 0 34 Q 30 22 50 34 V -30 Q 30 -42 0 -30 Z" /><line x1={0} y1={-30} x2={0} y2={34} /></g>;
    case "camera": return <g {...s}><rect x={-50} y={-28} width={100} height={66} rx={12} /><circle cy={6} r={20} /><path d="M-16 -28 L -8 -42 H 8 L 16 -28" /></g>;
    case "note": return <g {...s}><circle cx={-18} cy={26} r={16} /><path d="M-2 26 V -40 L 34 -26" /></g>;
    case "plane": return <g {...s}><path d="M-46 6 L 46 -30 L 16 40 L 4 12 Z M4 12 L 46 -30" /></g>;
    case "brush": return <g {...s}><path d="M34 -40 L -6 10 M-6 10 Q -30 10 -34 40 Q -6 38 2 16 Z" /></g>;
    default: return <g {...s}><line x1={-30} y1={0} x2={30} y2={0} /><rect x={-50} y={-20} width={18} height={40} rx={4} /><rect x={32} y={-20} width={18} height={40} rx={4} /></g>;
  }
};
const S12: React.FC<SP> = ({ t, fg, bg }) => {
  const a = SC[11].a;
  const tSame = w(12, "تکراری"), tWorld = w(12, "دنیای"), tFind = w(12, "کشف");
  const world = t >= tWorld - 0.1;
  const strike = eOut(io(t, tSame + 0.2, tSame + 0.6));
  return (
    <>
      {!world && (
        <>
          <Title text="مشکل، در دسترس بودن نیست" at={a + 0.05} fg={fg} size={58} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2, 3].map((i) => <Bubble key={i} x={540 + (i % 2 ? 60 : -60)} y={C - 210 + i * 130} w={360} mine={i % 2 === 1} fg={fg} at={a + 0.1 + i * 0.08} />)}
            <line x1={260} y1={C + 230} x2={260 + 560 * strike} y2={C - 280 + 0} stroke={YEL} strokeWidth={SW * 2.2} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
          </svg>
          <Tape text="تکراری بودنه" at={tSame} y={1150} rot={3} size={60} />
        </>
      )}
      {world && (
        <>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <Defs fg={fg} />
            {ORBIT.map((g, i) => {
              const an = (i / ORBIT.length) * Math.PI * 2 + (t - tWorld) * 0.6;
              const k = pop(t, tWorld + 0.08 * i);
              const r = 330;
              return <g key={i} transform={`translate(${540 + Math.cos(an) * r} ${C + Math.sin(an) * r * 0.82}) scale(${1.3 * k})`}><Glyph kind={g} fg={fg} /></g>;
            })}
            <ellipse cx={540} cy={C} rx={330} ry={270} fill="none" stroke={fg} strokeWidth={3} strokeDasharray="6 14" opacity={0.5 * eOut(io(t, tWorld, tWorld + 0.5))} />
            <Person x={540} y={C + 40} s={0.95} fg={fg} fill={fg} at={tWorld} />
            {t >= tFind - 0.1 && (
              <g transform={`translate(${540 + 120} ${C - 170}) scale(${pop(t, tFind - 0.1) * (1 + 0.06 * Math.sin(t * 8))})`}>
                <circle r={56} fill={YEL} stroke={fg} strokeWidth={SW} />
                <text y={30} textAnchor="middle" fontFamily={BLACK} fontSize={84} fill={INK}>؟</text>
              </g>
            )}
          </svg>
          <Title text="یه دنیای مالِ خودت" at={tWorld} fg={fg} />
          <Tape text="در دسترس باش؛ تکراری نه." at={tFind + 0.35} y={1170} rot={-2} size={56} big />
        </>
      )}
    </>
  );
};

const SCENES: Record<string, React.FC<SP>> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8, s9: S9, s10: S10, s11: S11, s12: S12 };

/** one scene on its own background, with a slow camera drift */
const SceneLayer: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = SC[i];
  const fg = s.dark ? PAPER : INK, bg = s.dark ? INK : PAPER;
  const next = SC[i + 1]?.a ?? V20_END;
  const drift = 1 + 0.035 * eIO(io(t, s.a, next));
  const Comp = SCENES[s.id];
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "540px 820px" }}>
        <Comp t={t} fg={fg} bg={bg} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** how the incoming scene covers the previous one */
const enterStyle = (e: Enter, k: number): React.CSSProperties => {
  if (e.kind === "circle") return { clipPath: `circle(${eOut(k) * 2300}px at ${e.x}px ${e.y}px)` };
  if (e.kind === "push") return { transform: `translateX(${(1 - eIO(k)) * -W}px)` };
  if (e.kind === "tear") {
    const y = (1 - eOut(k)) * (H + 120);
    const teeth = Array.from({ length: 19 }, (_, j) => `${(j / 18) * 100}% ${y + (j % 2 ? 0 : 46)}px`).join(", ");
    return { clipPath: `polygon(${teeth}, 100% ${H + 200}px, 0% ${H + 200}px)` };
  }
  return {};
};

/** tape-style word captions: 3–4 words, the spoken word inverted */
const CHUNKS = chunksFrom(VO, 4, []);
const KW = new Set((showRaw as { words: { w: string; kw: boolean }[] }[]).flatMap((l) => l.words.filter((x) => x.kw).map((x) => x.w)));
const Captions: React.FC<{ dark: boolean }> = ({ dark }) => {
  const t = useT();
  const c = CHUNKS.find((x) => t >= x.s - 0.04 && t < x.e + 0.1);
  if (!c) return null;
  const k = eOut(cl((t - c.s + 0.04) / 0.14));
  return (
    <div style={{ position: "absolute", left: 0, top: 1335, width: W, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 12}px)` }}>
      <div style={{ direction: "rtl", maxWidth: 960, textAlign: "center", font: `54px/1.5 "${BLACK}"`, color: dark ? PAPER : INK }}>
        {c.words.map((x, i) => {
          const now = t >= x.s - 0.03 && t < x.e + 0.04;
          const said = t >= x.s - 0.03;
          const kw = KW.has(x.w);
          return (
            <span key={i} style={{ display: "inline-block", marginInline: 6, padding: "0 12px 6px", borderRadius: 6, background: now ? YEL : "transparent", color: now ? INK : kw && said ? (dark ? YEL : INK) : undefined, textDecoration: kw && said && !now && !dark ? `underline 6px ${YEL}` : "none", textUnderlineOffset: 8, opacity: said ? 1 : 0.4 }}>{x.w}</span>
          );
        })}
      </div>
    </div>
  );
};

/** constant: progress ticks (12 lines) + series mark */
const Progress: React.FC<{ dark: boolean }> = ({ dark }) => {
  const t = useT();
  const fg = dark ? PAPER : INK;
  const n = VO.words.length ? Math.max(...VO.words.map((x) => x.line)) : 12;
  const cur = sceneAt(t);
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 214, display: "flex", justifyContent: "center", gap: 10, direction: "rtl" }}>
      {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: i === cur ? 46 : 18, height: 8, borderRadius: 4, background: i < cur ? fg : i === cur ? YEL : "transparent", border: `2px solid ${fg}`, opacity: i <= cur ? 1 : 0.4 }} />)}
    </div>
  );
};

const Grain: React.FC<{ dark: boolean }> = ({ dark }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: dark ? 0.08 : 0.06, mixBlendMode: dark ? "screen" : "multiply", pointerEvents: "none" }}>
    <filter id="g20"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={W} height={H} filter="url(#g20)" />
  </svg>
);

const Frame: React.FC<{ t: number }> = ({ t }) => {
  const i = sceneAt(t);
  const s = SC[i];
  const k = io(t, s.a, s.a + ENTER_D);
  const entering = i > 0 && k < 1 && s.enter.kind !== "cut";
  return (
    <FootageTime.Provider value={t}>
      <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
        {entering && <SceneLayer i={i - 1} t={t} />}
        <AbsoluteFill style={entering ? enterStyle(s.enter, k) : {}}>
          <SceneLayer i={i} t={t} />
        </AbsoluteFill>
        <Grain dark={s.dark} />
        <Progress dark={s.dark} />
        <Captions dark={s.dark} />
      </AbsoluteFill>
    </FootageTime.Provider>
  );
};

export const V20Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Frame t={times ? times[f] ?? 0 : f / fps} />;
};

export const V20Cover: React.FC = () => (
  <FootageTime.Provider value={3.0}>
    <AbsoluteFill style={{ background: INK }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Defs fg={PAPER} />
        <Brain x={540} y={720} s={1.35} fg={PAPER} bg={INK} at={-1} glow={1} />
      </svg>
      <div style={{ position: "absolute", left: 0, width: W, top: 980, textAlign: "center", direction: "rtl", font: `140px/1.12 "${BLACK}"`, color: PAPER }}>همیشه<br /><span style={{ color: YEL }}>در دسترسی؟</span></div>
      <div style={{ position: "absolute", left: 540, top: 1400, transform: "translate(-50%,-50%) rotate(-3deg)", direction: "rtl", whiteSpace: "nowrap", font: `68px "${BLACK}"`, color: INK, background: YEL, padding: "6px 34px 16px" }}>برای همین دیده نمی‌شی</div>
    </AbsoluteFill>
  </FootageTime.Provider>
);

const mid = (a: number, b: number) => +((a + b) / 2).toFixed(2);
export const V20_LOOK = [
  0.3, le(1) - 0.2, mid(ls(2), le(2)) + 0.6, w(3, "غیرمنتظره") + 0.9, le(3) - 0.1, w(4, "مطمئن؛") + 0.3, w(4, "قطع") + 0.15, le(4) + 0.2, mid(ls(5), le(5)),
  w(6, "۵۰٪") + 0.3, mid(ls(7), le(7)) + 0.5, mid(ls(8), le(8)) + 0.5, le(9) - 0.2, mid(ls(10), le(10)) + 0.5, ls(11) + 0.3, le(11) - 0.2, w(12, "تکراری") + 0.5, V20_END - 0.4,
];
export const V20Comps: React.FC = () => (
  <>
    <Composition id="V20-Silent" component={V20Video} durationInFrames={Math.round(V20_END * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="V20-Cover" component={V20Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="V20-Look" component={V20Video} durationInFrames={V20_LOOK.length} fps={FPS} width={W} height={H} defaultProps={{ times: V20_LOOK }} />
  </>
);
