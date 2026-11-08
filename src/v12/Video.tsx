// V12 · «اولین ماشینِ ایران» — Black Garage, series «ماشینِ آدم‌های معروف» ep.2, 11-step viral formula.
// Mozaffar ad-Din Shah Qajar brought Iran's first automobile (a French steam car, Gardner-Serpollet) after his 1900 trip to Europe.
// Footage: public-domain films 1900–1906 (archive.org), Tehran 2020s drive (Wikimedia Commons, CC BY 3.0).
// Photos: Qajar-era portraits & Tehran streets (PD / Rijksmuseum CC0), «L'Auto du Chah de Perse» (Jules Beau, 1903, PD),
// Gardner-Serpollet photos (Wikimedia Commons, CC BY-SA). Times from the owner's narration (videos/12/vo/words.json).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";
import CAPS from "./captions.json";
import SHOTS from "./shots.json";

export const V12_FPS = 30;
export const V12_DUR = 59.7;
export const V12_FRAMES = Math.round(V12_DUR * V12_FPS);
export const V12_LOOK = [0.05, 0.75, 1.9, 3.3, 4.6, 6.0, 7.6, 9.6, 11.0, 12.6, 14.5, 16.2, 18.2, 20.2, 22.0, 23.6, 25.0, 26.9, 29.0, 30.7, 32.2, 34.5, 36.4, 38.2, 39.8, 41.5, 45.6, 49.2, 52.5, 56.4, 58.6];

const LAT = "V12Lat", LAT2 = "V12Lat2", FA = "V12Fa", FAB = "V12FaB";
const fh = delayRender("v12 fonts");
Promise.all(
  [[LAT, "v04/fonts/InterDisplay-BlackItalic.otf"], [LAT2, "v04/fonts/InterDisplay-ExtraBoldItalic.otf"], [FA, "fonts/Vazirmatn-Black.ttf"], [FAB, "fonts/Vazirmatn-Bold.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(fh)).catch(() => continueRender(fh));

const C = { ink: "#F4F1EA", red: "#E3262C", gold: "#C9A45C", sepia: "#E9DCC2", dim: "rgba(244,241,234,0.6)" };
const SH = "0 10px 34px rgba(0,0,0,0.75), 0 2px 6px rgba(0,0,0,0.7)";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (T: number, at: number, out = 1e9, din = 0.25, dout = 0.2) => Math.min(outQ(p(T, at, din)), 1 - p(T, out - dout, dout));

type Shot = { id: string; a: number; b: number; kind: string; src: string; move: string };
const LIST: Shot[] = (SHOTS as string[][]).map((r, i, all) => ({ id: r[0], a: +r[1], b: i + 1 < all.length ? +all[i + 1][1] : V12_DUR, kind: r[2], src: r[3], move: r[4] }));
const HOOK_END = 4.24;

// ---------- motion graphics ----------
const RouteMap: React.FC<{ T: number; s: Shot }> = ({ T, s }) => {
  // stylised dot-map, Europe → Iran: Paris (2.35E 48.86N) to Tehran (51.4E 35.7N)
  const x = (lon: number) => 60 + ((lon + 8) / 70) * 960;
  const y = (lat: number) => 1500 - ((lat - 22) / 40) * 1100;
  const P = [x(2.35), y(48.86)], Th = [x(51.4), y(35.7)];
  const e = outQ(p(T, s.a + 0.25, 1.7));
  const mx = (P[0] + Th[0]) / 2, my = Math.min(P[1], Th[1]) - 330;
  const path = `M ${P[0]} ${P[1]} Q ${mx} ${my} ${Th[0]} ${Th[1]}`;
  const bez = (t: number) => [(1 - t) ** 2 * P[0] + 2 * (1 - t) * t * mx + t * t * Th[0], (1 - t) ** 2 * P[1] + 2 * (1 - t) * t * my + t * t * Th[1]];
  const car = bez(e);
  const dots: React.ReactNode[] = [];
  for (let gx = 0; gx < 38; gx++) for (let gy = 0; gy < 40; gy++) {
    const r = random(`d${gx}-${gy}`);
    if (r < 0.62) dots.push(<circle key={`${gx}-${gy}`} cx={gx * 29 + 8} cy={380 + gy * 32} r={2.2} fill={`rgba(233,220,194,${0.06 + r * 0.1})`} />);
  }
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 48%, #2a2117 0%, #0d0b09 78%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${lerp(1.0, 1.06, p(T, s.a, s.b - s.a))})` }}>
        {dots}
        <path d={path} fill="none" stroke="rgba(201,164,92,0.25)" strokeWidth={4} strokeDasharray="10 14" />
        <path d={path} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray={2400} strokeDashoffset={2400 * (1 - e)} />
        <circle cx={P[0]} cy={P[1]} r={13} fill={C.ink} />
        <circle cx={Th[0]} cy={Th[1]} r={12 + 22 * (1 - p(T, s.a + 1.9, 0.6))} fill="none" stroke={C.red} strokeWidth={4} opacity={p(T, s.a + 1.8, 0.2)} />
        <circle cx={Th[0]} cy={Th[1]} r={14} fill={C.red} opacity={0.4 + 0.6 * p(T, s.a + 1.8, 0.2)} />
        <g transform={`translate(${car[0]},${car[1]})`} opacity={e < 0.98 ? 1 : 0}><circle r={18} fill={C.gold} /><circle r={30} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.5} /></g>
      </svg>
      <div style={{ position: "absolute", left: P[0] - 120, top: P[1] + 34, width: 240, textAlign: "center", fontFamily: LAT2, fontSize: 34, letterSpacing: 6, color: C.ink }}>PARIS</div>
      <div style={{ position: "absolute", left: Th[0] - 160, top: Th[1] + 40, width: 320, textAlign: "center", fontFamily: LAT2, fontSize: 38, letterSpacing: 6, color: C.red, opacity: p(T, s.a + 1.8, 0.3) }}>TEHRAN</div>
      <div style={{ position: "absolute", left: Th[0] - 160, top: Th[1] + 92, width: 320, textAlign: "center", fontFamily: FA, fontSize: 40, color: C.ink, opacity: p(T, s.a + 1.95, 0.3), direction: "rtl" }}>تهران</div>
    </AbsoluteFill>
  );
};

const Kettle: React.FC<{ T: number; s: Shot }> = ({ T, s }) => {
  // «a kettle on wheels»: a steam kettle rolls in on spoked wheels, puffing steam
  const t = T - s.a;
  const roll = outQ(p(t, 0, 0.9));
  const xk = lerp(-520, 0, roll) + Math.sin(t * 9) * 2;
  const bob = Math.sin(t * 14) * 4;
  const spin = (t * 420) % 360;
  const Wheel: React.FC<{ cx: number }> = ({ cx }) => (
    <g transform={`translate(${cx},250) rotate(${spin})`}>
      <circle r={78} fill="none" stroke="#2b2219" strokeWidth={14} />
      <circle r={70} fill="none" stroke={C.gold} strokeWidth={4} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={0} x2={70 * Math.cos((i * Math.PI) / 6)} y2={70 * Math.sin((i * Math.PI) / 6)} stroke="#2b2219" strokeWidth={5} />)}
      <circle r={14} fill={C.gold} />
    </g>
  );
  const puffs = Array.from({ length: 9 }).map((_, i) => {
    const life = ((t + i * 0.27) % 2.2) / 2.2;
    const px = 330 + life * 140 + Math.sin(i * 3 + t * 3) * 20, py = -110 - life * 520;
    return <circle key={i} cx={px} cy={py} r={26 + life * 90} fill={`rgba(245,238,226,${0.55 * (1 - life)})`} />;
  });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 45%, #3a2e22 0%, #120e0b 80%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} y1={1230} x2={1080} y2={1230} stroke="rgba(233,220,194,0.25)" strokeWidth={3} strokeDasharray="22 18" strokeDashoffset={-t * 300} />
        <g transform={`translate(${540 + xk - 40},${860 + bob}) scale(1.45)`}>
          <g transform="translate(-200,-60)">{puffs}</g>
          {/* body */}
          <path d="M -230 170 Q -250 -40 -120 -120 L 120 -120 Q 250 -40 230 170 Z" fill="#8a6a3c" stroke="#2b2219" strokeWidth={10} />
          <path d="M -200 140 Q -215 -20 -105 -88 L 105 -88 Q 215 -20 200 140 Z" fill="#b58b4c" opacity={0.55} />
          {/* lid + knob */}
          <rect x={-110} y={-150} width={220} height={36} rx={14} fill="#6d532f" stroke="#2b2219" strokeWidth={8} />
          <circle cx={0} cy={-170} r={22} fill={C.gold} stroke="#2b2219" strokeWidth={7} />
          {/* spout */}
          <path d="M 205 40 Q 300 0 340 -120 L 372 -110 Q 340 40 230 110 Z" fill="#8a6a3c" stroke="#2b2219" strokeWidth={9} />
          {/* handle */}
          <path d="M -150 -120 Q 0 -300 150 -120" fill="none" stroke="#2b2219" strokeWidth={22} strokeLinecap="round" />
          {/* chassis */}
          <rect x={-260} y={165} width={520} height={30} rx={10} fill="#2b2219" />
          <Wheel cx={-150} /><Wheel cx={150} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const DocCard: React.FC<{ T: number; s: Shot }> = ({ T, s }) => {
  // archive document / clipping shown as a physical card on a dark desk
  const k = clamp((T - s.a) / Math.max(0.1, s.b - s.a));
  const e = outB(p(T, s.a, 0.45));
  const tall = s.src === "doc_shahvf" || s.src === "doc_btv";
  const w = tall ? 740 : 980;
  return (
    <AbsoluteFill style={{ background: "#0d0b09", overflow: "hidden" }}>
      <Img src={staticFile(`v12/img/${s.src}.jpg`)} style={{ position: "absolute", inset: -80, width: 1240, height: 2080, objectFit: "cover", filter: "blur(38px) brightness(0.3) sepia(0.6)" }} />
      <div style={{ position: "absolute", left: 540, top: tall ? 950 : 900, width: w + 32, transform: `translate(-50%,-50%) rotate(${lerp(-5, -1.2, e)}deg) scale(${lerp(0.82, 1, e) * lerp(1, 1.07, k)})` }}>
        <div style={{ padding: 16, background: "#efe6d2", boxShadow: "0 40px 90px rgba(0,0,0,0.75), 0 6px 18px rgba(0,0,0,0.6)" }}>
          <Img src={staticFile(`v12/img/${s.src}.jpg`)} style={{ display: "block", width: w, filter: "sepia(0.35) contrast(1.08)" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = LIST.findIndex((s) => T >= s.a && T < s.b);
  const s = LIST[Math.max(0, i)];
  const local = Math.max(0, Math.round((T - s.a) * V12_FPS));
  const k = clamp((T - s.a) / Math.max(0.1, s.b - s.a));
  const hook = s.a < HOOK_END;
  // hook: hard punch-in on every cut; rest: gentle moves
  const punch = hook ? lerp(1.16, 1.0, outQ(p(T, s.a, 0.28))) : 1;
  let tf = `scale(${punch * lerp(1.0, 1.08, k)})`;
  if (s.move === "out") tf = `scale(${lerp(1.12, 1.0, k)})`;
  if (s.move === "pl") tf = `scale(1.12) translateX(${lerp(40, -40, k)}px)`;
  if (s.move === "pr") tf = `scale(1.12) translateX(${lerp(-40, 40, k)}px)`;
  const colour = s.src.startsWith("tehran");
  // colour returns on «…ایران رو برای همیشه عوض کرد»
  const sat = colour ? lerp(0, 1, outQ(p(T, 47.95, 1.1))) : 1;
  const grade = `contrast(1.08) saturate(${sat}) brightness(0.93)`;
  let body: React.ReactNode = null;
  if (s.kind === "route") body = <RouteMap T={T} s={s} />;
  else if (s.kind === "kettle") body = <Kettle T={T} s={s} />;
  else if (s.kind === "doc") body = <DocCard T={T} s={s} />;
  else if (s.kind === "end") body = <AbsoluteFill style={{ background: "#0b0b0c" }} />;
  else if (s.kind === "vid") body = <OffthreadVideo src={staticFile(`v12/clips/${s.src}.mp4`)} muted playbackRate={s.move === "slow" ? 0.6 : 1} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: tf, filter: grade }} />;
  else body = <Img src={staticFile(`v12/img/${s.src}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", transform: tf, filter: `${grade} sepia(0.25)` }} />;
  // camera shake on the hook cuts
  const n = Math.floor(T * 30);
  const amp = hook ? 9 * (1 - p(T, s.a, 0.25)) : 0;
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const flash = (T >= 47.91 && T < 48.2) ? (1 - p(T, 47.91, 0.29)) * 0.7 : 0;
  return (
    <AbsoluteFill style={{ background: "#050506", overflow: "hidden" }}>
      <Sequence from={f - local} layout="none"><AbsoluteFill style={{ transform: `translate(${jx}px,${jy}px)` }}>{body}</AbsoluteFill></Sequence>
      {/* film flicker on archive shots */}
      {!colour && s.kind !== "route" && s.kind !== "kettle" ? <AbsoluteFill style={{ background: "#000", opacity: 0.04 + random(`fl${n}`) * 0.05 }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.12) 22%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.6) 80%, rgba(0,0,0,0.85) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 75% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

// ---------- type ----------
const Tag: React.FC<{ T: number; at: number; out: number; text: string; sub?: string; y?: number; color?: string; fa?: boolean }> = ({ T, at, out, text, sub, y = 300, color = C.ink, fa }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.35));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 16}px)`, opacity: v, textAlign: "center" }}>
      <div style={{ fontFamily: fa ? FA : LAT2, fontSize: fa ? 58 : 40, letterSpacing: fa ? 0 : 9, paddingLeft: fa ? 0 : 9, color, textShadow: SH, whiteSpace: "nowrap", direction: fa ? "rtl" : "ltr" }}>{text}</div>
      <div style={{ height: 5, width: e * 170, background: C.red, margin: "12px auto 0", transform: "skewX(-15deg)" }} />
      {sub ? <div style={{ fontFamily: LAT2, fontSize: 22, letterSpacing: 6, color: C.dim, marginTop: 12, direction: "ltr", whiteSpace: "nowrap" }}>{sub}</div> : null}
    </div>
  );
};
const Big: React.FC<{ T: number; at: number; out: number; children: React.ReactNode; y?: number; size?: number; fa?: boolean; color?: string }> = ({ T, at, out, children, y = 470, size = 190, fa, color = C.ink }) => {
  const v = vis(T, at, out, 0.14);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.22));
  return <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${lerp(1.4, 1, e) * (1 + p(T, at, 6) * 0.04)})`, opacity: v, filter: `blur(${(1 - e) * 10}px)`, fontFamily: fa ? FA : LAT, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap", direction: fa ? "rtl" : "ltr", textShadow: SH }}>{children}</div>;
};
const Hook: React.FC<{ T: number }> = ({ T }) => {
  // visible from frame 0: no fade-in — the claim lands instantly
  if (T > 4.15) return null;
  const o = 1 - p(T, 3.95, 0.2);
  const hit = T >= 2.71 ? lerp(1.18, 1, outQ(p(T, 2.71, 0.25))) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: o, direction: "rtl" }}>
      <div style={{ fontFamily: FAB, fontSize: 52, color: C.gold, textShadow: SH }}>اولین ماشینِ ایران</div>
      <div style={{ fontFamily: FA, fontSize: 150, lineHeight: 1.1, color: C.ink, textShadow: SH, transform: `scale(${hit})` }}>از <span style={{ color: C.red }}>اسب</span> کندتر!</div>
    </div>
  );
};
const Name: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 5.45, 7.0, 0.3, 0.25);
  if (v <= 0) return null;
  const e = outQ(p(T, 5.45, 0.4));
  return (
    <div style={{ position: "absolute", left: 70, top: 1180, opacity: v, direction: "rtl", textAlign: "right", right: 70 }}>
      <div style={{ fontFamily: FA, fontSize: 72, color: C.ink, textShadow: SH, transform: `translateX(${(1 - e) * -30}px)` }}>مظفرالدین‌شاه قاجار</div>
      <div style={{ height: 5, width: e * 260, background: C.red, marginTop: 10, marginRight: 0, marginLeft: "auto", transform: "skewX(-15deg)" }} />
      <div style={{ fontFamily: LAT2, fontSize: 24, letterSpacing: 6, color: C.dim, marginTop: 12, direction: "ltr", textAlign: "right" }}>SHAH OF PERSIA · 1896–1907</div>
    </div>
  );
};
// fixed year counter (formula rule): 1900 for the story, rolls to today when the colour comes back
const Year: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 7.05, 55.2, 0.4, 0.3);
  if (v <= 0) return null;
  const r = outQ(p(T, 47.95, 1.6));
  const yr = Math.round(lerp(1900, 2026, r));
  const now = r > 0.98;
  return (
    <div style={{ position: "absolute", right: 44, top: 110, opacity: v, direction: "ltr", display: "flex", alignItems: "center", gap: 12, padding: "8px 18px", background: "rgba(11,11,12,0.7)", border: `2px solid ${now ? "rgba(227,38,44,0.7)" : "rgba(201,164,92,0.5)"}`, borderRadius: 8 }}>
      <span style={{ fontFamily: LAT2, fontSize: 20, letterSpacing: 5, color: C.dim }}>YEAR</span>
      <span style={{ fontFamily: LAT, fontSize: 40, color: now ? C.ink : C.gold, minWidth: 96, textAlign: "right" }}>{yr}</span>
    </div>
  );
};

type W = { w: string; s: number; e: number; kw: boolean };
type Cap = { a: number; b: number; words: W[] };
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const c = (CAPS as Cap[]).find((x) => T >= x.a - 0.05 && T < x.b + 0.12);
  if (!c) return null;
  const v = vis(T, c.a - 0.05, c.b + 0.12, 0.06, 0.1);
  const big = c.words.length <= 2;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1420, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 20px", direction: "rtl", opacity: v }}>
      {c.words.map((w, j) => {
        const on = T >= w.s - 0.04;
        const e = outQ(p(T, w.s - 0.04, 0.14));
        return <span key={j} style={{ fontFamily: FA, fontSize: big ? 96 : 78, lineHeight: 1.25, color: w.kw && on ? C.red : C.ink, opacity: on ? 1 : 0.32, textShadow: "0 6px 24px rgba(0,0,0,0.9)", transform: `translateY(${(1 - e) * 10}px) scale(${on ? lerp(1.1, 1, e) : 1})`, display: "inline-block" }}>{w.w}</span>;
      })}
    </div>
  );
};

const Quote: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 44.25, 51.32, 0.4, 0.3);
  if (v <= 0) return null;
  const e1 = outQ(p(T, 44.35, 0.6)), e2 = outQ(p(T, 47.95, 0.6));
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.1) 0%, rgba(11,11,12,0.55) 50%, rgba(11,11,12,0.88) 100%)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 1000, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 92, lineHeight: 1.35, color: C.ink, textShadow: SH }}>
        <div style={{ opacity: e1, transform: `scale(${lerp(1.06, 1, e1)})` }}>اولین ماشینِ ایران، از یه <span style={{ color: C.red }}>اسب</span> هم کندتر بود…</div>
        <div style={{ opacity: e2, transform: `scale(${lerp(1.08, 1, e2)})`, marginTop: 18, color: C.gold }}>ولی ایران رو برای همیشه عوض کرد.</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 55.22, 1e9, 0.35);
  if (v <= 0) return null;
  const e = outQ(p(T, 56.0, 0.5));
  return (
    <AbsoluteFill style={{ opacity: v, background: "radial-gradient(ellipse 80% 60% at 50% 42%, #1b1712 0%, #0b0b0c 75%)" }}>
      <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: FAB, fontSize: 40, color: C.dim, direction: "rtl" }}>ماشینِ آدم‌های معروف · قسمت ۲</div>
      <Img src={staticFile("v08/bg-logo.png")} style={{ position: "absolute", left: 430, top: 330, width: 220, height: 220, borderRadius: 110 }} />
      <div style={{ position: "absolute", top: 640, width: 1080, textAlign: "center", fontFamily: LAT2, fontSize: 32, letterSpacing: 12, color: C.dim }}>NEXT EPISODE</div>
      <div style={{ position: "absolute", top: 720, width: 1080, textAlign: "center", fontFamily: FA, fontSize: 150, color: C.ink, opacity: e, transform: `scale(${lerp(1.15, 1, e)})`, direction: "rtl", textShadow: SH }}>ماشینِ کی؟</div>
      <div style={{ position: "absolute", top: 950, width: 1080, textAlign: "center", fontFamily: FAB, fontSize: 56, color: C.ink, opacity: outQ(p(T, 57.5, 0.4)), direction: "rtl" }}>اسمش رو <span style={{ color: C.red }}>کامنت</span> کن ↓</div>
      <div style={{ position: "absolute", top: 1700, width: 1080, textAlign: "center", fontFamily: LAT2, fontSize: 28, letterSpacing: 8, color: C.dim }}>@BLACKGARAGE.MEDIA</div>
    </AbsoluteFill>
  );
};

const CR: Record<string, string> = {
  serpH: "PHOTO: WIKIMEDIA COMMONS · CC BY-SA 4.0", serpTulip: "PHOTO: WIKIMEDIA COMMONS · CC BY-SA 3.0", serpEng: "PHOTO: WIKIMEDIA COMMONS · CC BY-SA 3.0",
  lalezar: "PHOTO: RIJKSMUSEUM · CC0", aladoleh: "PHOTO: RIJKSMUSEUM · CC0", tehArc: "PHOTO: RIJKSMUSEUM · CC0",
  doc_btv: "«L'AUTO DU CHAH DE PERSE» · JULES BEAU 1903 · PUBLIC DOMAIN", btvB: "JULES BEAU 1903 · PUBLIC DOMAIN", btvMan: "JULES BEAU 1903 · PUBLIC DOMAIN",
  doc_shahcar: "DIE WOCHE 1902 · PUBLIC DOMAIN",
};
const Credit: React.FC<{ T: number }> = ({ T }) => {
  const s = LIST.find((x) => T >= x.a && T < x.b);
  if (!s || T >= 55.2 || s.kind === "route" || s.kind === "kettle") return null;
  const txt = s.kind === "vid" ? (s.src.startsWith("tehran") ? "VIDEO: WIKIMEDIA COMMONS · CC BY 3.0" : "ARCHIVE FILM 1900–1906 · PUBLIC DOMAIN") : CR[s.src] ?? "ARCHIVE PHOTO · PUBLIC DOMAIN";
  return <div style={{ position: "absolute", left: 44, top: 1630, fontFamily: LAT2, fontSize: 18, letterSpacing: 3, color: "rgba(244,241,234,0.45)" }}>{txt}</div>;
};

const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    <Hook T={T} />
    <Name T={T} />
    <Tag T={T} at={7.1} out={9.0} text="1900 · ۱۲۷۹" sub="TEHRAN · QAJAR ERA" />
    <Tag T={T} at={10.6} out={11.6} text="سفرِ فرنگ" fa sub="EUROPE" />
    <Tag T={T} at={11.67} out={14.0} text="PARIS · 1900" sub="EXPOSITION UNIVERSELLE" />
    <Big T={T} at={15.2} out={17.7} y={440} size={130} fa>بدونِ <span style={{ color: C.red }}>اسب</span>!</Big>
    <Tag T={T} at={21.55} out={22.9} text="GARDNER-SERPOLLET" sub="THE SHAH'S CAR · FRANCE" color={C.gold} />
    <Tag T={T} at={24.48} out={25.8} text="STEAM ENGINE" sub="بخار" />
    <Tag T={T} at={28.45} out={31.3} text="TEHRAN · 1900" sub="LALEZAR AVENUE" />
    <Tag T={T} at={37.3} out={39.25} text="L'AUTO DU CHAH DE PERSE" sub="PARIS · 1903" color={C.gold} />
    <Big T={T} at={40.5} out={43.3} y={450} size={150} fa color={C.gold}>اتومبیل‌چی</Big>
    <Tag T={T} at={41.6} out={44.2} y={600} text="M. MARNAY · MÉCANICIEN DU CHAH" sub="THE SHAH'S MECHANIC" />
    <Quote T={T} />
    <EndCard T={T} />
  </>
);

export const V12Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V12_FPS;
  const quiet = (T >= 44.2 && T < 51.35) || T >= 55.2;
  return (
    <AbsoluteFill style={{ background: "#0b0b0c" }}>
      <Footage T={T} />
      <Overlays T={T} />
      <Year T={T} />
      {quiet ? null : <Captions T={T} />}
      <Credit T={T} />
    </AbsoluteFill>
  );
};
export const V12Look: React.FC = () => <V12Video times={V12_LOOK} />;
