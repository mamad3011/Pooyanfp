// V19 · «خلبانِ خودکارِ مغز» — vertical reel (~60 s) for a «brain & money» page: our answer to the TAM reference
// (docs/ref-tam-brain-trading.md). Motion-graphics first (owner, 2026-11-11): old anatomical engravings (Wellcome,
// PD / CC BY) re-lit as glowing ice-blue «neuro atlas» plates with amber firing, coded data scenes (T-maze + spike
// raster after Jog et al. 1999, candles, the Barber & Odean paper, if-then journal), and only three short real clips
// (duotoned, inside HUD frames). Every cue comes from the narration (vo.json via wordAt). Look: `V19-Look`.
// vo.json is PROVISIONAL (estimated timings) until the owner's voice arrives; then rebuild it and everything re-times.
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageTime, Grain, Media, useT } from "../footage/footage";
import type { FootageClip } from "../footage/footage";
import { chunksFrom, narration, wordAt } from "../footage/vo";
import voRaw from "./vo.json";
import man from "./footage.json";

// ── fonts ──
const BLACK = "V19Black", TXT = "V19Text", NUM = "V19Num", LAT = "V19Lat", SERIF = "V19Serif", SERIFI = "V19SerifI";
const fh = delayRender("v19 fonts");
Promise.all(
  [
    [BLACK, "fonts/Vazirmatn-Black.ttf"], [TXT, "fonts/Vazirmatn-Bold.ttf"], [NUM, "fonts/Lalezar-Regular.ttf"],
    [LAT, "fonts/ChakraPetch-SemiBold.ttf"], [SERIF, "fonts/LibreBaskerville.ttf"], [SERIFI, "fonts/LibreBaskerville-Italic.ttf"],
  ].map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)).catch(() => null)),
).then(() => continueRender(fh));

// ── palette: ink navy, engraving ice, ONE accent (neural amber); red/green only as chart meaning ──
const INK = "#04070d", ICE = "#8fd8ff", ICE2 = "#cfeeff", AMB = "#ff9a2e", BONE = "#e9eef2", RED = "#ff4d4d", GRN = "#35e39b", DIM = "rgba(207,238,255,0.55)";
const W = 1080, H = 1920, FPS = 30;
const CAP_Y = 1372;

const VO = narration(voRaw as never);
const w = (line: number, word: string, occ = 1, edge: "s" | "e" = "s") => wordAt(VO, line, word, occ, edge);
const L = (n: number) => VO.words.filter((x) => x.line === n);
const ls = (n: number) => L(n)[0].s;
export const V19_END = +(VO.total + 0.4).toFixed(2);
const CLIPS = (man as unknown as { clips: Record<string, FootageClip> }).clips;

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (t: number, a: number, b: number) => cl((t - a) / Math.max(1e-3, b - a));
const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eBack = (x: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]).replace(/\./g, "٫");
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── scene clock (all from the narration) ──
const S = {
  hook: 0,
  brainTakes: ls(2),
  trade: w(2, "و"),
  striatum: ls(3),
  chunk: w(3, "هر"),
  maze: ls(4),
  quiet: ls(5),
  brush: ls(6),
  cond: w(6, "ولی"),
  chart: ls(7),
  why: ls(8),
  paper: ls(9),
  bars: w(9, "پرمعامله‌ترین‌ها"),
  fix: ls(10),
  write: ls(11),
  stop: w(11, "«اگه"),
  close: ls(12),
  end: V19_END,
};
const on = (a: number, b: number, t: number) => t >= a && t < b;

// ── engraving plates (pre-baked ice + amber versions of the Wellcome scans) ──
type Plate = { ice: string; amb: string; w: number; h: number; credit: string };
const PL: Record<string, Plate> = {
  bell: { ice: "v19/img/bell-ice.jpg", amb: "v19/img/bell-amb.jpg", w: 2400, h: 2166, credit: "حکاکی: چارلز بل، ۱۸۰۲ · Wellcome Collection · مالکیت عمومی" },
  dissect: { ice: "v19/img/dissect-ice.jpg", amb: "v19/img/dissect-amb.jpg", w: 1492, h: 1330, credit: "برش افقی مغز، حکاکی قرن ۱۸ · Wellcome Collection · CC BY 4.0" },
};

/** a plate with a camera: focus point (0–1 of the image) and zoom move over [a,b]; children are drawn in image pixels */
const Plate: React.FC<{
  p: Plate; a: number; b: number; f0: [number, number]; f1?: [number, number]; z0: number; z1?: number; cy?: number;
  lit?: { x: number; y: number; r: number; at: number; o?: number; until?: number }[]; children?: React.ReactNode; bright?: number;
}> = ({ p, a, b, f0, f1, z0, z1, cy = 760, lit = [], children, bright = 1 }) => {
  const t = useT();
  const k = eIO(io(t, a, b));
  const fx = lerp(f0[0], (f1 ?? f0)[0], k), fy = lerp(f0[1], (f1 ?? f0)[1], k);
  const s = (W / p.w) * lerp(z0, z1 ?? z0, k);
  const vw = p.w * s, vh = p.h * s;
  const left = W / 2 - fx * vw, top = cy - fy * vh;
  return (
    <div style={{ position: "absolute", left, top, width: vw, height: vh }}>
      <Img src={staticFile(p.ice)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: `brightness(${bright})` }} />
      {lit.map((g, i) => {
        const o = (g.o ?? 1) * eOut(io(t, g.at, g.at + 0.45)) * cl(((g.until ?? 1e9) - t) / 0.35) * (0.86 + 0.14 * Math.sin(t * 9 + i));
        if (o <= 0) return null;
        const m = `radial-gradient(ellipse ${g.r * 100}% ${(g.r * 100 * p.w) / p.h}% at ${g.x * 100}% ${g.y * 100}%, #000 0%, #000 40%, transparent 100%)`;
        return <Img key={i} src={staticFile(p.amb)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: o, mixBlendMode: "screen", WebkitMaskImage: m, maskImage: m, filter: "brightness(1.5) saturate(1.8) sepia(0.25)" }} />;
      })}
      <svg viewBox={`0 0 ${p.w} ${p.h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        {children}
      </svg>
    </div>
  );
};

/** neural pulses: light running along random nerve paths inside an ellipse (image px), amber or ice */
type Path = { pts: [number, number][]; len: number; seg: number[] };
const makePaths = (seed: number, n: number, cx: number, cy: number, rx: number, ry: number): Path[] =>
  Array.from({ length: n }, (_, i) => {
    const k = 3 + Math.floor(rnd(seed + i * 7) * 3);
    let a = rnd(seed + i * 13) * Math.PI * 2, r = Math.sqrt(rnd(seed + i * 17)) * 0.85;
    let x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    const pts: [number, number][] = [[x, y]];
    for (let j = 0; j < k; j++) {
      a += (rnd(seed + i * 31 + j) - 0.5) * 1.6;
      const st = 70 + rnd(seed + i * 37 + j) * 120;
      x = cl(x + Math.cos(a) * st, cx - rx, cx + rx); y = cl(y + Math.sin(a) * st * 0.8, cy - ry, cy + ry);
      pts.push([x, y]);
    }
    const seg = pts.slice(1).map((q, j) => Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1]));
    return { pts, seg, len: seg.reduce((s2, v) => s2 + v, 0) };
  });
const BELL_PATHS = makePaths(3, 34, 1340, 700, 700, 400);
const Pulses: React.FC<{ paths: Path[]; a: number; b?: number; color?: string; speed?: number; width?: number; density?: number }> = ({ paths, a, b = 1e9, color = AMB, speed = 900, width = 9, density = 1 }) => {
  const t = useT();
  const o = eOut(io(t, a, a + 0.5)) * cl((b - t) / 0.4);
  if (o <= 0) return null;
  return (
    <g opacity={o} style={{ mixBlendMode: "screen" }}>
      {paths.slice(0, Math.round(paths.length * density)).map((p, i) => {
        const d = "M" + p.pts.map((q) => `${q[0].toFixed(0)} ${q[1].toFixed(0)}`).join(" L");
        const head = ((t - a) * speed + rnd(i) * p.len * 3) % (p.len * 1.6);
        const tail = Math.max(60, p.len * 0.22);
        return (
          <g key={i}>
            <path d={d} stroke={color} strokeOpacity={0.14} strokeWidth={width * 0.35} fill="none" strokeLinejoin="round" />
            <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${tail} ${p.len * 3}`} strokeDashoffset={-(head - tail)} style={{ filter: `drop-shadow(0 0 ${width * 1.6}px ${color})` }} />
          </g>
        );
      })}
    </g>
  );
};

// ── HUD bits ──
const Kicker: React.FC<{ text: string; at: number; y: number; until?: number; color?: string; size?: number; x?: number }> = ({ text, at, y, until = 1e9, color = ICE, size = 30, x }) => {
  const t = useT();
  const k = eOut(io(t, at, at + 0.35)), o = k * cl((until - t) / 0.25);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x ?? 0, width: x === undefined ? W : undefined, top: y, textAlign: "center", opacity: o }}>
      <span style={{ display: "inline-block", direction: "rtl", font: `${size}px "${TXT}"`, color, letterSpacing: 0.5, padding: "6px 18px 9px", border: `1.5px solid ${color}55`, borderRadius: 999, background: "rgba(4,7,13,0.55)", transform: `translateY(${(1 - k) * 12}px)` }}>{text}</span>
    </div>
  );
};

/** source tag (credibility): small mono-ish line with a dot */
const Source: React.FC<{ text: string; at: number; until: number; y?: number; ltr?: boolean }> = ({ text, at, until, y = 1268, ltr }) => {
  const t = useT();
  const o = eOut(io(t, at, at + 0.3)) * cl((until - t) / 0.25);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", opacity: o * 0.92 }}>
      <span style={{ direction: ltr ? "ltr" : "rtl", display: "inline-flex", alignItems: "center", gap: 12, font: `24px "${ltr ? LAT : TXT}"`, color: ICE2, padding: "7px 18px", background: "rgba(4,7,13,0.66)", borderRadius: 10, border: "1px solid rgba(143,216,255,0.22)" }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: AMB, boxShadow: `0 0 10px ${AMB}` }} />
        {text}
      </span>
    </div>
  );
};

const Credit: React.FC<{ text: string; a: number; b: number }> = ({ text, a, b }) => {
  const t = useT();
  const o = cl((t - a) / 0.3) * cl((b - t) / 0.2);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", right: 36, bottom: 330, direction: "rtl", font: `19px "${TXT}"`, color: "rgba(207,238,255,0.6)", opacity: o }}>{text}</div>;
};

/** the series' constant: autopilot status pill (top) */
const Autopilot: React.FC = () => {
  const t = useT();
  if (t < 0.05 || t > S.end - 0.05) return null;
  const learning = t >= S.fix && t < S.close, yours = t >= S.close;
  const color = yours ? GRN : learning ? ICE : AMB;
  const label = yours ? "انتخابِ تو" : learning ? "در حالِ یادگیری" : "روشن";
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(t * (yours ? 2 : 4.2)));
  const k = eOut(io(t, 0.05, 0.4));
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 196, display: "flex", justifyContent: "center", opacity: k }}>
      <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 14, padding: "10px 24px 12px", borderRadius: 999, background: "rgba(4,7,13,0.72)", border: `1.5px solid ${color}66`, boxShadow: `0 0 30px ${color}22` }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: color, opacity: blink, boxShadow: `0 0 16px ${color}` }} />
        <span style={{ font: `28px "${TXT}"`, color: BONE }}>خلبانِ خودکار:</span>
        <span style={{ font: `28px "${BLACK}"`, color }}>{label}</span>
      </div>
    </div>
  );
};

/** hand-drawn marker circle (draws in) */
const RedCircle: React.FC<{ cx: number; cy: number; rx: number; ry: number; at: number; until?: number; color?: string; sw?: number }> = ({ cx, cy, rx, ry, at, until = 1e9, color = AMB, sw = 8 }) => {
  const t = useT();
  const k = eOut(io(t, at, at + 0.45)), o = cl((until - t) / 0.25);
  if (t < at || o <= 0) return null;
  const pts = Array.from({ length: 50 }, (_, i) => {
    const a = -0.6 + (i / 49) * Math.PI * 2.18;
    const wob = 1 + (rnd(i * 3) - 0.5) * 0.05;
    return [cx + Math.cos(a) * rx * wob * (1 + i * 0.0012), cy + Math.sin(a) * ry * wob] as const;
  });
  const d = "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L");
  const len = Math.PI * (rx + ry) * 1.12;
  return <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} opacity={o} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />;
};

/** a label with a leader line (screen px) */
const Tag: React.FC<{ text: string; sub?: string; at: number; x: number; y: number; dx?: number; dy?: number; until?: number; color?: string; size?: number }> = ({ text, sub, at, x, y, dx = 0, dy = -140, until = 1e9, color = AMB, size = 46 }) => {
  const t = useT();
  if (t < at) return null;
  const k = eOut(io(t, at, at + 0.35)), o = cl((until - t) / 0.25);
  const ex = x + dx * k, ey = y + dy * k;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={x} cy={y} r={11 * eOut(io(t, at, at + 0.2))} fill={color} />
        <circle cx={x} cy={y} r={11 + 34 * io(t, at, at + 0.8)} fill="none" stroke={color} strokeWidth={3} opacity={1 - io(t, at, at + 0.8)} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: ex, top: ey, transform: `translate(-50%, ${dy < 0 ? "-100%" : "0"}) scale(${0.86 + 0.14 * k})`, textAlign: "center", whiteSpace: "nowrap" }}>
        <div style={{ direction: "rtl", font: `${size}px "${BLACK}"`, color: INK, background: color, padding: "4px 24px 10px", borderRadius: 14, boxShadow: `0 10px 34px rgba(0,0,0,0.55), 0 0 30px ${color}55` }}>{text}</div>
        {sub && <div style={{ font: `24px "${LAT}"`, color, marginTop: 6, letterSpacing: 2 }}>{sub}</div>}
      </div>
    </div>
  );
};

const Stamp: React.FC<{ text: string; at: number; x: number; y: number; rot?: number; until?: number; size?: number; color?: string }> = ({ text, at, x, y, rot = -6, until = 1e9, size = 92, color = AMB }) => {
  const t = useT();
  if (t < at) return null;
  const k = io(t, at, at + 0.15), s = lerp(2.0, 1, eOut(k)), o = cl((until - t) / 0.25);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o * (0.3 + 0.7 * k), direction: "rtl", whiteSpace: "nowrap", color, border: `7px solid ${color}`, padding: "2px 34px 14px", borderRadius: 16, font: `${size}px "${BLACK}"`, background: "rgba(4,7,13,0.55)", boxShadow: `0 0 50px ${color}44` }}>{text}</div>
  );
};

/** big headline, words land one by one (RTL, never letter by letter) */
const Head: React.FC<{ words: string[]; at: number; y: number; size?: number; color?: string; accent?: number[]; until?: number; step?: number; glow?: boolean }> = ({ words, at, y, size = 96, color = BONE, accent = [], until = 1e9, step = 0.09, glow }) => {
  const t = useT();
  const o = cl((until - t) / 0.3);
  if (t < at - 0.05 || o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, width: W - 120, top: y, textAlign: "center", direction: "rtl", opacity: o, font: `${size}px/1.3 "${BLACK}"` }}>
      {words.map((x, i) => {
        const k = eOut(io(t, at + i * step, at + i * step + 0.3));
        const c = accent.includes(i) ? AMB : color;
        return (
          <span key={i} style={{ display: "inline-block", color: c, opacity: k, transform: `translateY(${(1 - k) * 34}px) scale(${0.92 + 0.08 * k})`, marginInline: size * 0.13, textShadow: glow || accent.includes(i) ? `0 0 34px ${c}88, 0 8px 30px rgba(0,0,0,0.8)` : "0 8px 30px rgba(0,0,0,0.8)" }}>{x}</span>
        );
      })}
    </div>
  );
};

/** HUD frame for the few real clips: duotone, corner brackets, scan line */
const HudClip: React.FC<{ name: string; a: number; b: number; x?: number; y?: number; w?: number; h?: number; focus?: [number, number]; push?: number; from?: number; label?: string; tone?: "ice" | "amber" }> = ({ name, a, b, x = 60, y = 330, w: ww = 960, h: hh = 900, focus, push = 0.08, from = 0, label, tone = "ice" }) => {
  const t = useT();
  const k = eOut(io(t, a, a + 0.35));
  const clip = CLIPS[name];
  const tint = tone === "ice" ? "grayscale(1) sepia(1) hue-rotate(165deg) saturate(1.9) brightness(0.88) contrast(1.18)" : "grayscale(1) sepia(1) hue-rotate(-12deg) saturate(2.3) brightness(0.9) contrast(1.15)";
  const c = tone === "ice" ? ICE : AMB;
  const scan = ((t - a) * 0.35) % 1;
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - k) * 40, width: ww, height: hh, opacity: k, borderRadius: 26, overflow: "hidden", boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 0 1.5px ${c}44` }}>
      <div style={{ position: "absolute", inset: 0, filter: tint }}>
        <Media clip={clip} name={name} t0={a} len={b - a} w={ww} h={hh} focus={focus ?? (clip?.focus as [number, number])} push={push} from={from} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 2px, transparent 2px 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 140, background: `linear-gradient(180deg, transparent, ${c}1c, transparent)` }} />
      <svg width={ww} height={hh} style={{ position: "absolute", inset: 0 }}>
        {[[0, 0, 1, 1], [ww, 0, -1, 1], [0, hh, 1, -1], [ww, hh, -1, -1]].map(([px, py, sx, sy], i) => (
          <path key={i} d={`M${px + sx * 26} ${py + sy * 86} L${px + sx * 26} ${py + sy * 26} L${px + sx * 86} ${py + sy * 26}`} stroke={c} strokeWidth={4} fill="none" />
        ))}
      </svg>
      {label && <div style={{ position: "absolute", left: 44, top: 40, font: `22px "${LAT}"`, color: c, letterSpacing: 3, direction: "ltr" }}>● {label}</div>}
    </div>
  );
};

/** cut accent: quick zoom punch at a cut */
const punch = (t: number, at: number) => 1 + 0.06 * (1 - eOut(io(t, at, at + 0.35)));
/** glitch offset right after a cut */
const glitch = (t: number, at: number) => { const g = 1 - io(t, at, at + 0.22); return g > 0 ? (rnd(Math.floor(t * 60)) - 0.5) * 50 * g : 0; };

// ── scenes ──
/** 1 · hook: the engraved brain, nerves firing, 43 % counting */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a = S.hook, b = S.trade;
  const n = Math.round(43 * eOut(io(t, -0.12, 0.5)));
  const takes = t >= S.brainTakes;
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, S.brainTakes)})` }}>
      <Plate p={PL.bell} a={a} b={b} f0={[0.55, 0.36]} f1={[0.55, 0.4]} z0={1.55} z1={1.9} cy={720}
        lit={[{ x: 0.56, y: 0.33, r: 0.42, at: 0.0, o: 0.55 }, { x: 0.53, y: 0.41, r: 0.24, at: S.brainTakes, o: 1 }]}>
        <Pulses paths={BELL_PATHS} a={0} color={takes ? AMB : ICE} speed={takes ? 1500 : 900} width={takes ? 11 : 8} />
      </Plate>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,13,0) 48%, rgba(4,7,13,0.86) 64%, rgba(4,7,13,0.95) 100%)" }} />
      {/* the number */}
      <div style={{ position: "absolute", left: 0, width: W, top: 935, textAlign: "center", direction: "rtl", opacity: cl((S.brainTakes + 0.05 - t) / 0.18) }}>
        <span style={{ font: `330px/1 "${NUM}"`, color: AMB, textShadow: `0 0 60px ${AMB}99, 0 0 140px ${AMB}55`, transform: `scale(${1 + 0.04 * Math.sin(t * 6)})`, display: "inline-block" }}>{fa(n)}٪</span>
      </div>
      <Head words={["مغزت", "می‌گیره."]} at={S.brainTakes} y={1010} size={120} accent={[0]} />
      <Source text="Wood, Quinn & Kashy · 2002" ltr at={0.6} until={S.brainTakes + 0.2} y={1278} />
      <Credit text={PL.bell.credit} a={0.3} b={S.trade} />
    </AbsoluteFill>
  );
};

/** 2 · in trading, the autopilot can quietly drain your account */
const Drain: React.FC<{ t: number }> = ({ t }) => {
  const a = S.trade, b = S.striatum;
  const drop = eIO(io(t, w(2, "حسابت") - 0.2, w(2, "کنه.", 1, "e") + 0.2));
  const bal = Math.round(lerp(12480, 3165, drop));
  const s = String(bal).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch(t, a)}px) scale(${punch(t, a)})` }}>
      <HudClip name="trader" a={a} b={b} y={300} h={960} focus={[0.62, 0.42]} push={0.12} label="LIVE · 02:47 AM" />
      {/* account panel */}
      <div style={{ position: "absolute", left: 120, width: 840, top: 980, padding: "22px 34px 26px", borderRadius: 22, background: "rgba(4,7,13,0.86)", border: `1.5px solid ${drop > 0.05 ? RED : ICE}66`, boxShadow: `0 20px 60px rgba(0,0,0,0.6)`, opacity: eOut(io(t, a + 0.25, a + 0.6)) }}>
        <div style={{ display: "flex", justifyContent: "space-between", direction: "rtl", alignItems: "center" }}>
          <span style={{ font: `30px "${TXT}"`, color: DIM }}>موجودیِ حساب</span>
          <span style={{ font: `22px "${LAT}"`, color: AMB, letterSpacing: 2, padding: "4px 12px", border: `1px solid ${AMB}`, borderRadius: 8, opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 5)) }}>AUTOPILOT</span>
        </div>
        <div style={{ font: `110px/1.1 "${LAT}"`, color: drop > 0.05 ? RED : BONE, direction: "ltr", textAlign: "left", marginTop: 6, transform: `translateX(${drop > 0 && drop < 1 ? (rnd(Math.floor(t * 30)) - 0.5) * 8 : 0}px)` }}>${s}</div>
        <svg width={772} height={70} style={{ display: "block", marginTop: 8 }}>
          <path d={Array.from({ length: 60 }, (_, i) => `${i ? "L" : "M"}${(i / 59) * 772} ${10 + (i / 59) * 50 * Math.min(1, drop * 1.1) + Math.sin(i * 1.7) * 6}`).join(" ")} stroke={drop > 0.05 ? RED : ICE} strokeWidth={4} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - io(t, a + 0.3, b - 0.3))} />
        </svg>
      </div>
      <Credit text="فیلم: Coverr" a={a} b={b} />
    </AbsoluteFill>
  );
};

/** 3a · the striatum, deep in the brain */
const Striatum: React.FC<{ t: number }> = ({ t }) => {
  const a = S.striatum, b = S.chunk;
  const hit = w(3, "استریاتوم،");
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, a)})` }}>
      <Plate p={PL.dissect} a={a} b={b + 0.4} f0={[0.5, 0.42]} f1={[0.38, 0.44]} z0={1.05} z1={1.6} cy={760}
        lit={[{ x: 0.33, y: 0.43, r: 0.2, at: hit - 0.15 }, { x: 0.63, y: 0.41, r: 0.16, at: hit + 0.1, o: 0.8 }]}>
        <RedCircle cx={0.33 * 1492} cy={0.43 * 1330} rx={200} ry={235} at={hit + 0.15} />
      </Plate>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(4,7,13,0) 40%, rgba(4,7,13,0.75) 90%)" }} />
      <Tag text="استریاتوم" sub="STRIATUM" at={hit} x={430} y={720} dx={-60} dy={-330} />
      <Kicker text="بخشی از هسته‌های قاعده‌ای مغز" at={a + 0.2} y={1120} until={b} />
      <Credit text={PL.dissect.credit} a={a} b={b} />
    </AbsoluteFill>
  );
};

/** 3b · chunking: five steps collapse into one automatic block */
const Chunk: React.FC<{ t: number }> = ({ t }) => {
  const a = S.chunk, b = S.maze;
  const steps = ["چارت", "سیگنال", "کلیک", "حجم", "تأیید"];
  const merge = eIO(io(t, w(3, "خودکار") - 0.25, w(3, "خودکار") + 0.35));
  const bw = 168, gap = 22, tot = steps.length * bw + (steps.length - 1) * gap;
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch(t, a)}px)` }}>
      <Plate p={PL.dissect} a={S.striatum} b={b} f0={[0.38, 0.44]} z0={1.6} cy={760} bright={0.32} lit={[{ x: 0.33, y: 0.43, r: 0.22, at: S.striatum, o: 0.5 }]} />
      <AbsoluteFill style={{ background: "rgba(4,7,13,0.45)" }} />
      <Kicker text="تکرار ← تکرار ← تکرار" at={a} y={430} until={b} color={DIM} size={30} />
      {steps.map((s, i) => {
        const k = eBack(cl(io(t, a + 0.08 * i, a + 0.08 * i + 0.4)));
        const x0 = W / 2 + tot / 2 - bw - i * (bw + gap);
        const x = lerp(x0, W / 2 - bw / 2, merge);
        const y = 700 + (1 - k) * 60 + Math.sin(t * 3 + i) * 4 * (1 - merge);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: bw, height: 170, borderRadius: 22, border: `2px solid ${ICE}88`, background: "rgba(10,24,40,0.85)", opacity: k * (1 - merge * 0.92), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <span style={{ font: `26px "${LAT}"`, color: ICE }}>{fa(i + 1)}</span>
            <span style={{ font: `36px "${BLACK}"`, color: BONE, direction: "rtl" }}>{s}</span>
          </div>
        );
      })}
      {/* the chunk */}
      <div style={{ position: "absolute", left: W / 2 - 330, top: 640, width: 660, height: 290, borderRadius: 34, background: `linear-gradient(135deg, ${AMB}, #ff6a1a)`, boxShadow: `0 0 90px ${AMB}88`, opacity: merge, transform: `scale(${0.6 + 0.4 * eBack(merge)})`, display: "flex", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
        <span style={{ font: `104px "${BLACK}"`, color: INK }}>یک بسته</span>
      </div>
      <Kicker text="«chunking» · Graybiel، MIT" at={w(3, "خودکار") + 0.2} y={1010} until={b} color={AMB} />
    </AbsoluteFill>
  );
};

/** 4–5 · the rat in the T-maze and its striatal neurons: firing at the start and the end, quiet in the middle */
const MAZE = { x: 540, yStart: 760, yJ: 440, armR: 860 };
const ratPos = (p: number): [number, number] => {
  // stem 0..0.6, turn right along the arm 0.6..1
  if (p < 0.6) return [MAZE.x, lerp(MAZE.yStart, MAZE.yJ, p / 0.6)];
  return [lerp(MAZE.x, MAZE.armR, (p - 0.6) / 0.4), MAZE.yJ];
};
const ROWS = 12;
const SPIKES = Array.from({ length: ROWS }, (_, r) =>
  Array.from({ length: 70 }, (_, i) => rnd(r * 100 + i)).map((u, i) => ({ x: (i + rnd(r * 900 + i)) / 70, keep: 0 })).filter((s, i) => {
    const d = s.x < 0.14 ? 0.95 : s.x > 0.86 ? 0.9 : s.x < 0.2 || s.x > 0.8 ? 0.35 : 0.05;
    return rnd(r * 333 + i * 7) < d;
  }),
);
const Maze: React.FC<{ t: number }> = ({ t }) => {
  const a = S.maze, b = S.brush;
  const runA = w(4, "اولِ") - 0.5, runB = w(4, "آخرِ") + 0.6;
  const p = cl(eIO(io(t, runA, runB)));
  const [rx, ry] = ratPos(p);
  const quiet = io(t, S.quiet - 0.1, S.quiet + 0.5);
  const camZ = 1 + 0.35 * eIO(quiet), camY = -260 * eIO(quiet);
  const pq = t >= S.quiet ? 0.5 : p; // in «quiet», the playhead sits in the middle
  const startBurst = t >= w(4, "اولِ") && t < w(4, "اولِ") + 0.9, endBurst = t >= w(4, "آخرِ") && t < w(4, "آخرِ") + 0.9;
  const rasterTop = 930, rasterL = 110, rasterW = 860, rowH = 22;
  const dim = 1 - 0.55 * eOut(io(t, w(5, "خاموش") - 0.1, w(5, "خاموش") + 0.4));
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, a)})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #0b1a2e 0%, #04070d 70%)" }} />
      <AbsoluteFill style={{ transformOrigin: "540px 1000px", transform: `translateY(${camY}px) scale(${camZ})`, opacity: dim }}>
        {/* grid */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.18 }}>
          {Array.from({ length: 19 }, (_, i) => <line key={i} x1={i * 60} y1={300} x2={i * 60} y2={1260} stroke={ICE} strokeWidth={1} />)}
          {Array.from({ length: 17 }, (_, i) => <line key={`h${i}`} x1={0} y1={300 + i * 60} x2={W} y2={300 + i * 60} stroke={ICE} strokeWidth={1} />)}
        </svg>
        {/* T-maze */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: eOut(io(t, a, a + 0.5)) }}>
          <g stroke={ICE} strokeWidth={5} fill="none" style={{ filter: `drop-shadow(0 0 10px ${ICE})` }} strokeLinecap="round">
            <path d={`M${MAZE.x - 45} ${MAZE.yStart + 40} L${MAZE.x - 45} ${MAZE.yJ + 45} L${MAZE.x - 320} ${MAZE.yJ + 45} M${MAZE.x + 45} ${MAZE.yStart + 40} L${MAZE.x + 45} ${MAZE.yJ + 45} L${MAZE.armR + 40} ${MAZE.yJ + 45} M${MAZE.x - 320} ${MAZE.yJ - 45} L${MAZE.armR + 40} ${MAZE.yJ - 45} M${MAZE.x - 45} ${MAZE.yStart + 40} L${MAZE.x + 45} ${MAZE.yStart + 40}`} />
          </g>
          <rect x={MAZE.armR - 10} y={MAZE.yJ - 36} width={46} height={72} rx={10} fill={GRN} opacity={0.75} />
          {/* trail */}
          <path d={Array.from({ length: 40 }, (_, i) => { const q = ratPos(cl(p * (i / 39))); return `${i ? "L" : "M"}${q[0]} ${q[1]}`; }).join(" ")} stroke={AMB} strokeWidth={6} fill="none" strokeOpacity={0.45} />
          <circle cx={rx} cy={ry} r={20} fill={AMB} style={{ filter: `drop-shadow(0 0 18px ${AMB})` }} />
          <text x={MAZE.x} y={MAZE.yStart + 92} fill={DIM} fontFamily={TXT} fontSize={28} textAnchor="middle" direction="rtl">شروع</text>
          <text x={MAZE.armR + 10} y={MAZE.yJ - 70} fill={GRN} fontFamily={TXT} fontSize={28} textAnchor="middle" direction="rtl">پاداش</text>
        </svg>
        {/* raster */}
        <div style={{ position: "absolute", left: rasterL, top: rasterTop - 52, width: rasterW, direction: "rtl", display: "flex", justifyContent: "space-between", font: `26px "${TXT}"`, color: DIM }}>
          <span>نورون‌های استریاتوم</span>
          
        </div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <rect x={rasterL} y={rasterTop - 8} width={rasterW} height={ROWS * rowH + 16} fill="rgba(10,24,40,0.6)" stroke={`${ICE}33`} rx={10} />
          {SPIKES.map((row, r) =>
            row.filter((s) => s.x <= pq).map((s, i) => {
              const x = rasterL + 10 + s.x * (rasterW - 20), y = rasterTop + r * rowH;
              const fresh = cl(1 - (pq - s.x) * 12);
              return <rect key={`${r}-${i}`} x={x} y={y} width={3.2} height={rowH - 6} fill={fresh > 0.05 ? AMB : ICE} opacity={0.55 + 0.45 * fresh} />;
            }),
          )}
          {/* playhead */}
          <line x1={rasterL + 10 + pq * (rasterW - 20)} y1={rasterTop - 14} x2={rasterL + 10 + pq * (rasterW - 20)} y2={rasterTop + ROWS * rowH + 14} stroke={BONE} strokeWidth={2} opacity={0.7} />
          {/* rate curve */}
          <path d={Array.from({ length: 80 }, (_, i) => { const x = i / 79; if (x > pq) return ""; const v = Math.exp(-Math.pow((x - 0.06) / 0.07, 2)) + 0.9 * Math.exp(-Math.pow((x - 0.93) / 0.07, 2)) + 0.06; return `${i ? "L" : "M"}${rasterL + 10 + x * (rasterW - 20)} ${rasterTop + ROWS * rowH + 120 - v * 95}`; }).join(" ")} stroke={AMB} strokeWidth={5} fill="none" style={{ filter: `drop-shadow(0 0 8px ${AMB})` }} />
          <line x1={rasterL} y1={rasterTop + ROWS * rowH + 122} x2={rasterL + rasterW} y2={rasterTop + ROWS * rowH + 122} stroke={`${ICE}55`} strokeWidth={2} />
        </svg>
        {startBurst && <div style={{ position: "absolute", left: rasterL - 30, top: rasterTop - 30, width: 200, height: 420, background: `radial-gradient(ellipse, ${AMB}55, transparent 70%)` }} />}
        {endBurst && <div style={{ position: "absolute", left: rasterL + rasterW - 170, top: rasterTop - 30, width: 200, height: 420, background: `radial-gradient(ellipse, ${AMB}55, transparent 70%)` }} />}
      </AbsoluteFill>
      <Tag text="اولِ کار" at={w(4, "اولِ")} x={rasterL + 70} y={rasterTop - 20} dx={60} dy={-120} until={S.quiet} size={40} />
      <Tag text="آخرِ کار" at={w(4, "آخرِ")} x={rasterL + rasterW - 70} y={rasterTop - 20} dx={-60} dy={-120} until={S.quiet} size={40} />
      {t >= S.quiet && <Head words={["وسطش؟"]} at={S.quiet} y={600} size={130} />}
      {t >= w(5, "خاموش") && <Stamp text="تقریباً خاموش" at={w(5, "خاموش")} x={540} y={900} rot={-4} size={86} color={ICE} until={b} />}
      <Source text="Jog et al. · Science · 1999 · MIT" ltr at={a + 0.3} until={b} y={1278} />
    </AbsoluteFill>
  );
};

/** 6 · great for brushing your teeth… but there's a condition */
const Brush: React.FC<{ t: number }> = ({ t }) => {
  const a = S.brush, b = S.chart;
  const ok = w(6, "عالیه؛");
  const cond = S.cond;
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch(t, a) + glitch(t, cond)}px)` }}>
      <AbsoluteFill style={{ background: INK }} />
      <HudClip name="brush" a={a} b={b} y={300} h={940} focus={[0.45, 0.55]} push={0.1} label="ROUTINE · 07:12 AM" from={2} />
      <Stamp text="خودکار ✓" at={ok} x={540} y={860} rot={-5} size={84} color={GRN} until={cond} />
      {t >= cond && (
        <AbsoluteFill style={{ background: `rgba(4,7,13,${0.86 * eOut(io(t, cond, cond + 0.2))})` }}>
          <Head words={["یه", "شرط"]} at={cond + 0.05} y={560} size={190} accent={[1]} />
          <Kicker text="که بازار رعایتش نمی‌کنه" at={w(6, "که")} y={880} size={40} color={BONE} until={b} />
        </AbsoluteFill>
      )}
      <Credit text="فیلم: Mixkit" a={a} b={cond} />
    </AbsoluteFill>
  );
};

/** 7 · habit needs stable conditions; the market changes; the autopilot repeats yesterday's move */
const N = 46;
const CANDLE = Array.from({ length: N }, (_, i) => {
  const stable = 520 + Math.sin((i / 46) * Math.PI * 2 * 4.5) * 70; // the old rhythm
  const drift = i < 24 ? 0 : (i - 24) * 13; // regime change: the market falls
  const mid = stable + drift + (rnd(i) - 0.5) * 18;
  const prev = i ? 520 + Math.sin(((i - 1) / 46) * Math.PI * 2 * 4.5) * 70 + (i - 1 < 24 ? 0 : (i - 25) * 13) : mid;
  return { o: prev, c: mid, hi: Math.min(prev, mid) - 10 - rnd(i * 3) * 18, lo: Math.max(prev, mid) + 10 + rnd(i * 5) * 18, ghost: stable };
});
const Market: React.FC<{ t: number }> = ({ t }) => {
  const a = S.chart, b = S.why;
  const tChange = w(7, "بازار"), tRepeat = w(7, "ولی");
  const shown = Math.floor(lerp(4, N, io(t, a, tRepeat + 0.8)));
  const cx = (i: number) => 90 + i * 19.5;
  const y0 = 260;
  const buys = [3, 13, 23, 33, 43]; // troughs of the old rhythm
  const regime = t >= tChange;
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, a)})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #0a1626 0%, #04070d 75%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* grid */}
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={70} x2={1010} y1={y0 + 120 + i * 100} y2={y0 + 120 + i * 100} stroke={`${ICE}18`} />)}
        {/* regime shading */}
        {regime && <rect x={cx(24) - 10} y={y0 + 90} width={cx(N - 1) - cx(24) + 30} height={900} fill={`${RED}10`} opacity={eOut(io(t, tChange, tChange + 0.4))} />}
        {/* yesterday's rhythm, as a ghost */}
        {regime && <path d={CANDLE.slice(24, shown).map((c, j) => `${j ? "L" : "M"}${cx(24 + j)} ${y0 + c.ghost}`).join(" ")} stroke={ICE} strokeWidth={4} strokeDasharray="10 12" fill="none" opacity={0.7} />}
        {CANDLE.slice(0, shown).map((c, i) => {
          const up = c.c < c.o, col = up ? GRN : RED;
          return (
            <g key={i}>
              <line x1={cx(i)} x2={cx(i)} y1={y0 + c.hi} y2={y0 + c.lo} stroke={col} strokeWidth={2.5} />
              <rect x={cx(i) - 6.5} y={y0 + Math.min(c.o, c.c)} width={13} height={Math.max(4, Math.abs(c.c - c.o))} fill={col} rx={2} />
            </g>
          );
        })}
        {/* autopilot buys at the same rhythm */}
        {buys.filter((i) => i < shown).map((i, j) => {
          const late = i >= 24;
          const y = y0 + CANDLE[i].lo + 40;
          const k = eBack(cl((shown - i) / 2));
          return (
            <g key={j} transform={`translate(${cx(i)} ${y}) scale(${k})`}>
              <path d="M0 -16 L18 14 L-18 14 Z" fill={late ? AMB : GRN} style={{ filter: `drop-shadow(0 0 10px ${late ? AMB : GRN})` }} />
              <text y={50} fill={late ? RED : GRN} fontFamily={LAT} fontSize={26} textAnchor="middle">{late ? "−" : "+"}</text>
            </g>
          );
        })}
      </svg>
      <Kicker text="شرایطِ ثابت" at={a + 0.1} y={1150} until={tChange} color={GRN} size={36} />
      {regime && <Tag text="بازار عوض شد" at={tChange} x={cx(26)} y={y0 + CANDLE[26].c} dx={-120} dy={-260} until={tRepeat + 0.2} color={RED} size={40} />}
      {t >= tRepeat && <Tag text="حرکتِ دیروز" at={tRepeat + 0.1} x={cx(33)} y={y0 + CANDLE[33].lo + 30} dx={-160} dy={-470} color={AMB} size={40} until={b} />}
      <Kicker text="- - -  ریتمِ دیروز" at={tChange + 0.3} y={1150} until={b} color={ICE} size={30} />
    </AbsoluteFill>
  );
};

/** 8 · «why did I do that?» */
const Why: React.FC<{ t: number }> = ({ t }) => {
  const a = S.why, b = S.paper;
  const q = w(8, "«چرا");
  const beat = (x: number) => { const ph = (((x * 1.25) % 1) + 1) % 1; return ph < 0.06 ? -90 * Math.sin((ph / 0.06) * Math.PI) : ph < 0.12 ? 40 * Math.sin(((ph - 0.06) / 0.06) * Math.PI) : 0; };
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch(t, a)}px)` }}>
      <AbsoluteFill style={{ background: INK }} />
      <HudClip name="headache" a={a} b={b} y={300} h={900} focus={[0.6, 0.45]} push={0.14} tone="amber" label="03:12 AM" />
      <AbsoluteFill style={{ background: `rgba(4,7,13,${0.5 * eOut(io(t, q, q + 0.3))})` }} />
      <Head words={["«چرا", "این", "کارو", "کردم؟»"]} at={q} y={640} size={104} accent={[0]} step={0.12} />
      {/* heartbeat */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={Array.from({ length: 200 }, (_, i) => `${i ? "L" : "M"}${(i / 199) * W} ${1180 + beat(i / 199 * 3 - t * 0.9)}`).join(" ")} stroke={AMB} strokeWidth={4} fill="none" opacity={0.85} style={{ filter: `drop-shadow(0 0 8px ${AMB})` }} />
      </svg>
      <Credit text="فیلم: Mixkit" a={a} b={b} />
    </AbsoluteFill>
  );
};

/** 9a · the paper: Barber & Odean (2000), 3D with the key sentence popping out */
const Paper: React.FC<{ t: number }> = ({ t }) => {
  const a = S.paper, b = S.bars;
  const k = eIO(io(t, a, b));
  const pop = eOut(io(t, w(9, "خانوار:") - 0.3, w(9, "خانوار:") + 0.3));
  const n = Math.round(66465 * eOut(io(t, w(9, "روی"), w(9, "خانوار:") + 0.1)));
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, a)})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #0f2236 0%, #04070d 72%)" }} />
      <div style={{ position: "absolute", left: 110, top: 300, width: 860, height: 1000, perspective: 1600 }}>
        <div style={{ position: "absolute", inset: 0, transform: `rotateX(${lerp(24, 12, k)}deg) rotateZ(${lerp(-7, -3, k)}deg) translateY(${lerp(80, 0, eOut(io(t, a, a + 0.6)))}px) scale(${lerp(0.94, 1.04, k)})`, transformStyle: "preserve-3d", background: "#f1ede3", borderRadius: 6, boxShadow: "0 60px 120px rgba(0,0,0,0.7)", padding: "54px 60px", color: "#1d1b17" }}>
          <div style={{ font: `20px "${LAT}"`, letterSpacing: 3, color: "#6a645a", textAlign: "center" }}>THE JOURNAL OF FINANCE · VOL. LV, NO. 2 · APRIL 2000</div>
          <div style={{ font: `44px/1.25 "${SERIF}"`, textAlign: "center", marginTop: 40 }}>Trading Is Hazardous to Your Wealth</div>
          <div style={{ font: `22px/1.4 "${SERIFI}"`, textAlign: "center", marginTop: 14, color: "#4a453d" }}>The Common Stock Investment Performance of Individual Investors</div>
          <div style={{ font: `20px "${LAT}"`, letterSpacing: 3, textAlign: "center", marginTop: 26, color: "#4a453d" }}>BRAD M. BARBER and TERRANCE ODEAN</div>
          <div style={{ font: `23px/1.62 "${SERIF}"`, marginTop: 40, textAlign: "justify", color: "#2c2924" }}>
            Individual investors who hold common stocks directly pay a tremendous performance penalty for active trading. Of{" "}
            <span style={{ background: `rgba(255,154,46,${0.75 * pop})`, padding: "0 4px" }}>66,465 households</span> with accounts at a large discount broker during 1991 to 1996,{" "}
            <span style={{ background: `rgba(255,154,46,${0.75 * eOut(io(t, b - 0.6, b - 0.1))})` }}>those that trade most earn an annual return of 11.4 percent, while the market returns 17.9 percent.</span>{" "}
            The average household turns over more than 75 percent of its portfolio annually.
          </div>
        </div>
      </div>
      {/* counter, popped out */}
      <div style={{ position: "absolute", left: 0, width: W, top: 1090, textAlign: "center", opacity: pop, transform: `translateY(${(1 - pop) * 40}px) scale(${0.9 + 0.1 * pop})` }}>
        <span style={{ display: "inline-block", direction: "rtl", font: `86px "${BLACK}"`, color: INK, background: AMB, padding: "4px 36px 16px", borderRadius: 20, boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 50px ${AMB}66` }}>{fa(n.toLocaleString("en-US").replace(/,/g, "٬"))} خانوار</span>
      </div>
    </AbsoluteFill>
  );
};

/** 9b · most active traders vs the market */
const Bars: React.FC<{ t: number }> = ({ t }) => {
  const a = S.bars, b = S.fix;
  const g = eOut(io(t, a + 0.1, a + 1.0));
  const gap = eOut(io(t, w(9, "عقب") - 0.2, w(9, "عقب") + 0.3));
  const base = 1150, sc = 38;
  const bar = (x: number, v: number, col: string, label: string, sub: string) => (
    <g>
      <rect x={x} y={base - v * sc * g} width={250} height={v * sc * g} rx={16} fill={col} opacity={0.92} />
      <text x={x + 125} y={base - v * sc * g - 30} fill={col} fontFamily={NUM} fontSize={92} textAnchor="middle">{fa(v.toFixed(1))}٪</text>
      <text x={x + 125} y={base + 62} fill={BONE} fontFamily={BLACK} fontSize={40} textAnchor="middle">{label}</text>
      <text x={x + 125} y={base + 106} fill={DIM} fontFamily={TXT} fontSize={26} textAnchor="middle">{sub}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ transformOrigin: "540px 900px", transform: `translateX(${glitch(t, a)}px) scale(${1 + 0.07 * eIO(io(t, a, b))})` }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0f2236 0%, #04070d 72%)" }} />
      <Kicker text="بازدهِ سالانه · ۱۹۹۱ تا ۱۹۹۶" at={a} y={330} until={w(9, "عقب") - 0.05} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={110} x2={970} y1={base} y2={base} stroke={`${ICE}66`} strokeWidth={3} />
        {bar(620, 17.9, ICE, "بازار", "")}
        {bar(210, 11.4, RED, "پرمعامله‌ترین‌ها", "۲۰٪ پرمعامله‌ترین خانوارها")}
        {/* the gap */}
        <g opacity={gap}>
          <line x1={480} x2={610} y1={base - 17.9 * sc} y2={base - 17.9 * sc} stroke={AMB} strokeWidth={4} strokeDasharray="10 8" />
          <line x1={470} x2={470} y1={base - 17.9 * sc} y2={base - 11.4 * sc} stroke={AMB} strokeWidth={5} />
          <line x1={455} x2={485} y1={base - 17.9 * sc} y2={base - 17.9 * sc} stroke={AMB} strokeWidth={5} />
          <line x1={455} x2={485} y1={base - 11.4 * sc} y2={base - 11.4 * sc} stroke={AMB} strokeWidth={5} />
        </g>
      </svg>
      {gap > 0 && <Stamp text={`سالی ${fa("6.5")}٪ عقب‌تر`} at={w(9, "عقب")} x={340} y={455} rot={-4} size={64} color={AMB} />}
      <Source text="Barber & Odean · Journal of Finance · 2000" ltr at={a + 0.2} until={b} y={1278} />
    </AbsoluteFill>
  );
};

/** 10 · the fix isn't fighting the autopilot: teach it the right path */
const Fix: React.FC<{ t: number }> = ({ t }) => {
  const a = S.fix, b = S.write;
  const path = w(10, "مسیرِ");
  const draw = eIO(io(t, path - 0.2, path + 0.9));
  const pts = [[880, 520], [1080, 640], [1300, 600], [1480, 720], [1700, 690], [1880, 820]];
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, a)})` }}>
      <Plate p={PL.bell} a={a} b={b} f0={[0.56, 0.36]} f1={[0.55, 0.35]} z0={1.7} z1={1.85} cy={740}
        lit={[{ x: 0.53, y: 0.41, r: 0.2, at: a, o: 0.6, until: w(10, "نیست؛") }]}>
        <Pulses paths={BELL_PATHS} a={a} b={w(10, "نیست؛") + 0.2} color={RED} speed={1700} width={9} density={0.6} />
        <path d={d} stroke={GRN} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1300} strokeDashoffset={1300 * (1 - draw)} style={{ filter: `drop-shadow(0 0 22px ${GRN})` }} />
        {draw > 0.98 && <circle cx={1880} cy={820} r={26 + 6 * Math.sin(t * 8)} fill={GRN} style={{ filter: `drop-shadow(0 0 24px ${GRN})` }} />}
      </Plate>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,13,0) 50%, rgba(4,7,13,0.9) 66%)" }} />
      <Head words={["جنگیدن", "✗"]} at={w(10, "جنگیدن")} y={1010} size={92} color={RED} until={path - 0.1} />
      <Head words={["مسیرِ", "درست", "✓"]} at={path} y={1010} size={100} color={GRN} />
    </AbsoluteFill>
  );
};

/** 11 · write an if-then before each trade; stop-loss closes without thinking */
const IfThen: React.FC<{ t: number }> = ({ t }) => {
  const a = S.write, b = S.close;
  const typ = (s: string, t0: number, t1: number) => { const n = Math.floor(s.length * io(t, t0, t1)); return s.slice(0, n); };
  const L1 = "اگه قیمت به حدِ ضررم رسید،", L2 = "پس می‌بندم.";
  const t1 = w(11, "«اگه"), t2 = w(11, "پس"), t3 = w(11, "بدونِ");
  const fall = eIO(io(t, t2 - 0.2, t3 + 0.2));
  const stopY = 270;
  const priceAt = (x: number) => 70 + x * 230 + Math.sin(x * 14) * 16; // falls towards the stop line
  const xs = Array.from({ length: 60 }, (_, i) => i / 59);
  const hitX = 0.82;
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch(t, a)}px)` }}>
      <AbsoluteFill style={{ background: INK }} />
      <HudClip name="writer" a={a} b={b} y={290} h={470} focus={[0.3, 0.55]} push={0.1} label="BEFORE THE TRADE" />
      {/* journal card */}
      <div style={{ position: "absolute", left: 90, width: 900, top: 790, padding: "22px 40px 24px", borderRadius: 24, background: "#0b1626", border: `1.5px solid ${ICE}44`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", direction: "rtl", opacity: eOut(io(t, a + 0.2, a + 0.5)) }}>
        <div style={{ display: "flex", justifyContent: "space-between", font: `26px "${TXT}"`, color: DIM }}><span>ژورنالِ معامله · قبل از ورود</span><span style={{ font: `22px "${LAT}"`, direction: "ltr" }}>IF → THEN</span></div>
        <div style={{ font: `54px/1.5 "${BLACK}"`, color: BONE, marginTop: 14, minHeight: 81 }}><span style={{ color: AMB }}>{typ(L1, t1, t2 - 0.1).slice(0, 3)}</span>{typ(L1, t1, t2 - 0.1).slice(3)}</div>
        <div style={{ font: `54px/1.5 "${BLACK}"`, color: BONE, minHeight: 81 }}><span style={{ color: AMB }}>{typ(L2, t2, t2 + 0.5).slice(0, 2)}</span>{typ(L2, t2, t2 + 0.5).slice(2)}</div>
        {/* stop-loss chart */}
        <svg width={820} height={330} style={{ display: "block", marginTop: 4, direction: "ltr" }}>
          <line x1={0} x2={820} y1={stopY} y2={stopY} stroke={RED} strokeWidth={3} strokeDasharray="12 10" />
          <text x={812} y={stopY - 12} fill={RED} fontFamily={TXT} fontSize={24} textAnchor="end" direction="rtl">حدِ ضرر</text>
          {/* what happens without a plan (ghost) */}
          <path d={xs.map((x, i) => `${i ? "L" : "M"}${x * 820} ${priceAt(x) + (x > hitX ? (x - hitX) * 420 : 0)}`).join(" ")} stroke={RED} strokeOpacity={0.3} strokeWidth={3} fill="none" strokeDasharray="4 8" opacity={fall > 0.95 ? 1 : 0} />
          <path d={xs.filter((x) => x <= Math.min(hitX, fall * 1.05)).map((x, i) => `${i ? "L" : "M"}${x * 820} ${Math.min(stopY, priceAt(x))}`).join(" ")} stroke={ICE} strokeWidth={5} fill="none" />
          {fall >= hitX / 1.05 && (
            <g transform={`translate(${hitX * 820} ${stopY})`}>
              <circle r={16} fill={GRN} style={{ filter: `drop-shadow(0 0 12px ${GRN})` }} />
              <text x={-24} y={-26} fill={GRN} fontFamily={BLACK} fontSize={32} textAnchor="end" direction="rtl">بسته شد ✓</text>
            </g>
          )}
        </svg>
      </div>
      {t >= t3 && <Stamp text="بدونِ فکر" at={t3} x={540} y={560} rot={-5} size={96} color={AMB} until={b} />}
      <Source text="Implementation intentions · Gollwitzer & Sheeran · 2006" ltr at={t2 + 0.3} until={b} y={1500} />
      <Credit text="فیلم: Coverr" a={a} b={b} />
    </AbsoluteFill>
  );
};

/** 12 · you can't control the market; you can choose what your brain automates (+ loop to the 43 %) */
const Close: React.FC<{ t: number }> = ({ t }) => {
  const a = S.close, b = S.end;
  const second = w(12, "ولی");
  const loop = io(t, b - 1.0, b);
  return (
    <AbsoluteFill style={{ transform: `scale(${punch(t, a)})` }}>
      <Plate p={PL.bell} a={a} b={b} f0={[0.55, 0.38]} f1={[0.55, 0.36]} z0={1.25} z1={1.5} cy={560}
        lit={[{ x: 0.56, y: 0.33, r: 0.5, at: second, o: 0.5 }]}>
        <Pulses paths={BELL_PATHS} a={a} color={t >= second ? GRN : ICE} speed={700} width={8} density={0.8} />
      </Plate>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,13,0) 30%, rgba(4,7,13,0.9) 42%, rgba(4,7,13,0.96) 100%)" }} />
      <Head words={["بازار", "رو", "نمی‌تونی", "کنترل", "کنی."]} at={a + 0.05} y={780} size={62} color={DIM} until={1e9} step={0.07} />
      <Head words={["ولی", "می‌تونی", "انتخاب", "کنی", "مغزت", "روی", "چی", "خودکار", "بشه."]} at={second} y={990} size={86} accent={[2, 7]} step={0.08} />
      <div style={{ position: "absolute", left: 0, width: W, top: 1600, textAlign: "center", direction: "rtl", font: `22px "${TXT}"`, color: "rgba(207,238,255,0.55)", opacity: eOut(io(t, second, second + 0.5)) }}>این ویدیو توصیه‌ی مالی نیست · منبع‌ها در کپشن</div>
      {/* loop: the 43 % comes back as the brain fills */}
      <div style={{ position: "absolute", left: 0, width: W, top: 380, textAlign: "center", opacity: loop * 0.9 }}>
        <span style={{ font: `250px/1 "${NUM}"`, color: AMB, textShadow: `0 0 60px ${AMB}99` }}>{fa(43)}٪</span>
      </div>
    </AbsoluteFill>
  );
};

// ── frame ──
const Frame: React.FC<{ t: number }> = ({ t }) => (
  <FootageTime.Provider value={t}>
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {on(0, S.trade, t) && <Hook t={t} />}
      {on(S.trade, S.striatum, t) && <Drain t={t} />}
      {on(S.striatum, S.chunk, t) && <Striatum t={t} />}
      {on(S.chunk, S.maze, t) && <Chunk t={t} />}
      {on(S.maze, S.brush, t) && <Maze t={t} />}
      {on(S.brush, S.chart, t) && <Brush t={t} />}
      {on(S.chart, S.why, t) && <Market t={t} />}
      {on(S.why, S.paper, t) && <Why t={t} />}
      {on(S.paper, S.bars, t) && <Paper t={t} />}
      {on(S.bars, S.fix, t) && <Bars t={t} />}
      {on(S.fix, S.write, t) && <Fix t={t} />}
      {on(S.write, S.close, t) && <IfThen t={t} />}
      {on(S.close, S.end + 1, t) && <Close t={t} />}
      <Grain w={W} h={H} amount={0.1} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
      <Autopilot />
      {!on(S.quiet, S.brush, t) && !on(S.close, S.end + 1, t) && <V19Captions />}
    </AbsoluteFill>
  </FootageTime.Provider>
);

const CHUNKS = chunksFrom(VO, 4, ["درصدِ", "تو", "مغزت", "خلبانِ", "خودکار", "حسابت", "استریاتوم،", "خودکار", "اولِ", "آخرِ", "خاموش.", "شرط", "ثابت", "دیروز", "«چرا", "خانوار:", "پرمعامله‌ترین‌ها", "درصد", "جنگیدن", "مسیرِ", "درسته.", "«اگه", "پس", "بدونِ", "فکر.", "کنترل", "انتخاب"]);
const V19Captions: React.FC = () => {
  const t = useT();
  const c = CHUNKS.find((x) => t >= x.s - 0.04 && t < x.e + 0.12);
  if (!c) return null;
  const k = eOut(cl((t - c.s + 0.04) / 0.16));
  return (
    <div style={{ position: "absolute", left: 0, top: CAP_Y, width: W, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * 16}px)`, opacity: k }}>
      <div style={{ direction: "rtl", maxWidth: 940, textAlign: "center", font: `58px/1.45 "${BLACK}"`, padding: "8px 28px 14px", borderRadius: 22, background: "rgba(4,7,13,0.62)", boxShadow: "0 10px 40px rgba(0,0,0,0.45)" }}>
        {c.words.map((x, i) => {
          const now = t >= x.s - 0.03 && t < x.e + 0.05;
          const said = t >= x.s - 0.03;
          return (
            <span key={i} style={{ display: "inline-block", marginInline: 7, color: x.kw ? AMB : BONE, opacity: said ? 1 : 0.38, transform: `scale(${now ? 1.07 : 1})`, textShadow: x.kw && said ? `0 0 24px ${AMB}77` : "none" }}>{x.w}</span>
          );
        })}
      </div>
    </div>
  );
};

export const V19Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Frame t={times ? times[f] ?? 0 : f / fps} />;
};

/** reel cover (the 4:5 middle is what the grid shows) */
export const V19Cover: React.FC = () => (
  <FootageTime.Provider value={1.6}>
    <AbsoluteFill style={{ background: INK }}>
      <Plate p={PL.bell} a={0} b={10} f0={[0.55, 0.36]} z0={1.75} cy={760} lit={[{ x: 0.53, y: 0.4, r: 0.32, at: -1, o: 1 }]}>
        <Pulses paths={BELL_PATHS} a={-1} color={AMB} speed={900} width={10} />
      </Plate>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,13,0.1) 30%, rgba(4,7,13,0.9) 62%)" }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 1000, textAlign: "center", direction: "rtl", font: `150px/1.15 "${BLACK}"`, color: BONE, textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>
        خلبانِ <span style={{ color: AMB, textShadow: `0 0 50px ${AMB}88` }}>خودکار</span>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 1200, textAlign: "center", direction: "rtl", font: `64px "${TXT}"`, color: ICE2 }}>چرا مغزت توی ترید ضرر می‌کنه</div>
      <Grain w={W} h={H} amount={0.08} />
    </AbsoluteFill>
  </FootageTime.Provider>
);

const mid = (a: number, b: number) => +((a + b) / 2).toFixed(2);
export const V19_LOOK = [
  0.1, 1.4, mid(S.brainTakes, S.trade), mid(S.trade, S.striatum), mid(S.striatum, S.chunk) + 0.6, S.maze - 0.4, w(4, "اولِ") + 0.3, w(4, "آخرِ") + 0.4, w(5, "خاموش") + 0.4,
  mid(S.brush, S.cond), S.cond + 0.8, S.chart + 1.2, w(7, "ولی") + 0.9, mid(S.why, S.paper) + 0.6, S.bars - 0.3, S.fix - 0.4, w(10, "مسیرِ") + 1, w(11, "پس") + 0.6, S.close - 0.3, S.end - 1.2, S.end - 0.2,
];
export const V19Comps: React.FC = () => (
  <>
    <Composition id="V19-Silent" component={V19Video} durationInFrames={Math.round(V19_END * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="V19-Cover" component={V19Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="V19-Look" component={V19Video} durationInFrames={V19_LOOK.length} fps={FPS} width={W} height={H} defaultProps={{ times: V19_LOOK }} />
  </>
);
