// V38 · «اشتباهِ رایج» — warming up the car for 10 minutes. ~24 s, fast (expert feedback 2026-11-21): hook text on frame 0,
// second hook ~6 s («ولی یه شرط داره!»), a cut every ~1.5–2 s, CTA before the end, comment question last.
// Footage: Pixabay / Mixkit / Coverr (src/v38/footage.json). Facts: videos/38/facts.md.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT, Red } from "../v15/Video";
import { FootageTime, Media, type FootageClip } from "../footage/footage";
import vo from "./vo.json";
import man from "./footage.json";

export const V38_FPS = 30;
const YEL = "#FFD21F", ICE = "#9BE3FF";
const TEXT = [
  "اگه هر صبح ماشینتو ده دقیقه درجا گرم می‌کنی… داری بنزین دور می‌ریزی!",
  "بیشترِ خودروسازا می‌گن: حدودِ سی ثانیه صبر کن… بعد راه بیفت.",
  "ولی یه شرط داره!",
  "چند دقیقه‌ی اول آروم برون؛ نه گازِ زیاد، نه دورِ بالا. موتور تو حرکت، زودتر از درجا گرم می‌شه.",
  "تو سرمای خیلی شدید هم، دو سه دقیقه بسه.",
  "بفرستش برای اون رفیقت که ده دقیقه ماشینو روشن می‌ذاره و می‌ره چایی می‌خوره 😅",
  "تو چند دقیقه گرمش می‌کنی؟ کامنت کن.",
];
type Word = { w: string; s: number; e: number; line: number };
const SEG = (vo as { segs?: { start: number; end: number }[] }).segs;
const HAS_VO = !!SEG?.length;
const LINES: [number, number][] = HAS_VO ? SEG!.map((s) => [s.start, s.end])
  : [[0, 3.2], [3.4, 6.6], [6.8, 7.9], [8.1, 13.6], [13.8, 16.2], [16.4, 20.6], [20.8, 23.2]];
export const V38_DUR = LINES[LINES.length - 1][1] + 1.4;
export const V38_FRAMES = Math.round(V38_DUR * V38_FPS);
export const V38_LOOK = LINES.flatMap(([a, b]) => [a + 0.1, (a + b) / 2, b - 0.1]);
const S = (i: number) => LINES[i][0], E = (i: number) => LINES[i][1];
const WORDS: Word[] = HAS_VO ? ((vo as { words?: Word[] }).words ?? []) : TEXT.flatMap((t, i) => {
  const ws = t.split(" "); const a = S(i) + 0.05, b = E(i) - 0.15; const step = (b - a) / ws.length;
  return ws.map((w, k) => ({ w, s: a + k * step, e: a + (k + 1) * step - 0.02, line: i + 1 }));
});
const W = (i: number, k: number) => { const ws = WORDS.filter((x) => x.line === i + 1); return ws[Math.min(k, ws.length - 1)]?.s ?? S(i); };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const MAN = (man as unknown as { clips: Record<string, FootageClip> }).clips;
const clip = (n: string): FootageClip => ({ ...MAN[n], file: MAN[n]?.file ?? `v38/footage/${n}.mp4` });

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="v38g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#v38g)" />
  </svg>
);
// snow falling over everything (drawn, light)
const Snow: React.FC<{ T: number; op?: number }> = ({ T, op = 0.8 }) => (<>
  {Array.from({ length: 70 }).map((_, i) => {
    const sp = 120 + random(`sp${i}`) * 220, x0 = random(`x${i}`) * 1080, r = 2 + random(`r${i}`) * 5;
    const y = ((random(`y${i}`) * 2000 + T * sp) % 2000) - 40, x = x0 + Math.sin(T * 1.3 + i) * 25;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: "#fff", opacity: op * (0.4 + random(`o${i}`) * 0.6) }} />;
  })}
</>);
const Captions: React.FC<{ T: number; hide?: boolean }> = ({ T, hide }) => {
  if (hide) return null;
  const cur = WORDS.filter((w) => w.s <= T + 0.03).pop(); if (!cur) return null;
  const all = WORDS.filter((w) => w.line === cur.line); const [a, b] = LINES[cur.line - 1];
  const chunks: Word[][] = []; let c: Word[] = [];
  all.forEach((w, i) => { c.push(w); const nx = all[i + 1]; if (c.length >= 3 || /[.،؛؟…!,:»]$/.test(w.w) || (nx && nx.s - w.e > 0.3)) { chunks.push(c); c = []; } });
  if (c.length) chunks.push(c);
  const line = chunks.find((ch) => ch.includes(cur)) ?? all;
  if (T > b + 0.25 || T < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1420, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 14px", direction: "rtl" }}>
      {line.map((w, i) => { const now = T >= w.s && T < w.e + 0.05; const on = T >= w.s;
        return <span key={i} style={{ fontFamily: FA, fontSize: 70, color: now ? "#0b0c0e" : on ? "#fff" : "rgba(255,255,255,0.5)", background: now ? YEL : "transparent", padding: "0 12px 10px", borderRadius: 14, textShadow: now ? "none" : "0 4px 18px rgba(0,0,0,0.95)", transform: `scale(${now ? 1.06 : 1})` }}>{w.w}</span>; })}
    </div>
  );
};
const Head: React.FC<{ T: number; at: number; y?: number; size?: number; children: React.ReactNode; color?: string }> = ({ T, at, y = 300, size = 100, children, color = C.ink }) => {
  if (T < at) return null;
  const k = outB(p(T, at, 0.22));
  return <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", direction: "rtl", opacity: p(T, at, 0.06), transform: `translateY(${(1 - k) * 40}px) scale(${lerp(0.85, 1, k)})`, fontFamily: FA, fontSize: size, lineHeight: 1.2, color, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>{children}</div>;
};
const Pill: React.FC<{ T: number; at: number; y: number; text: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ T, at, y, text, bg = "rgba(0,0,0,0.65)", color = C.ink, size = 50 }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.08), transform: `scale(${outB(p(T, at, 0.25))})` }}>
    <span style={{ fontFamily: FAB, fontSize: size, color, background: bg, padding: "8px 30px 14px", borderRadius: 20, direction: "rtl" }}>{text}</span></div>;
const Foot: React.FC<{ T: number; n: string; t0: number; len: number; from?: number; focus?: [number, number]; zoom?: number; push?: number; dim?: number; grade?: "cool" | "vivid" | "clean" | "warm"; rate?: number }> =
  ({ T, n, t0, len, from = 0, focus = [0.5, 0.5], zoom = 1, push = 0.1, dim = 0.25, grade = "cool", rate = 1 }) => (
  <FootageTime.Provider value={T}>
    <AbsoluteFill><Media clip={clip(n)} t0={t0} len={len} w={1080} h={1920} focus={focus} zoom={zoom} push={push} grade={grade} from={from} rate={rate} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${dim + 0.3}) 0%, rgba(0,0,0,${dim * 0.5}) 32%, rgba(0,0,0,${dim * 0.5}) 62%, rgba(0,0,0,${dim + 0.45}) 100%)` }} />
  </FootageTime.Provider>
);
// shot list inside a line: [clip, share of the line, from, focus, zoom]
type Sh = [string, number, number, [number, number], number];
const Cuts: React.FC<{ T: number; a: number; b: number; shots: Sh[]; grade?: "cool" | "vivid" | "clean" | "warm" }> = ({ T, a, b, shots, grade }) => {
  const L = b - a; let acc = a; const marks = shots.map((s) => { const st = acc; acc += s[1] * L; return st; });
  let k = marks.findIndex((m, i) => T >= m && (i === marks.length - 1 || T < marks[i + 1])); if (k < 0) k = 0;
  const [n, sh, from, focus, zoom] = shots[k];
  return <Foot T={T} n={n} t0={marks[k]} len={sh * L + 0.3} from={from} focus={focus} zoom={zoom} grade={grade} />;
};
// a drawn rev-counter (0–8 ×1000 rpm) for «نه دورِ بالا»
const Rev: React.FC<{ rpm: number; size?: number }> = ({ rpm, size = 360 }) => {
  const ang = (v: number) => -220 + (v / 8) * 260;
  const nd = ang(rpm);
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200">
      <circle r={96} fill="rgba(8,10,14,0.85)" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
      {Array.from({ length: 9 }).map((_, i) => { const t = (ang(i) * Math.PI) / 180; return <g key={i}>
        <line x1={Math.cos(t) * 72} y1={Math.sin(t) * 72} x2={Math.cos(t) * 86} y2={Math.sin(t) * 86} stroke={i >= 6 ? C.red : "#fff"} strokeWidth={4} />
        <text x={Math.cos(t) * 58} y={Math.sin(t) * 58 + 6} fill={i >= 6 ? C.red : "#fff"} fontSize={16} fontFamily={LAT} textAnchor="middle">{i}</text></g>; })}
      <path d={`M ${Math.cos((ang(6) * Math.PI) / 180) * 90} ${Math.sin((ang(6) * Math.PI) / 180) * 90} A 90 90 0 0 1 ${Math.cos((ang(8) * Math.PI) / 180) * 90} ${Math.sin((ang(8) * Math.PI) / 180) * 90}`} stroke={C.red} strokeWidth={6} fill="none" />
      <line x1={0} y1={0} x2={Math.cos((nd * Math.PI) / 180) * 80} y2={Math.sin((nd * Math.PI) / 180) * 80} stroke={YEL} strokeWidth={6} strokeLinecap="round" />
      <circle r={9} fill={YEL} />
      <text y={52} fill="rgba(255,255,255,0.7)" fontSize={13} fontFamily={LAT} textAnchor="middle">x1000 rpm</text>
    </svg>
  );
};

export const V38Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V38_FPS;
  const scene = LINES.reduce((acc, [a], i) => (T >= a - 0.15 ? i : acc), 0);
  const e = T - (scene ? S(scene) - 0.15 : 0);
  const tx = scene > 0 ? (1 - outQ(clamp(e / 0.18))) * (scene % 2 ? 520 : -520) : 0;
  const blur = scene > 0 ? (1 - outQ(clamp(e / 0.16))) * 18 : 0;
  const WRONG = W(0, 9);                    // «داری بنزین دور می‌ریزی»
  const hits = [WRONG, S(2), S(5)];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.28 ? 16 * (1 - (T - h) / 0.28) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const flash = hits.reduce((a, h) => a + (T >= h && T < h + 0.1 ? 0.45 * (1 - (T - h) / 0.1) : 0), 0);
  let body: React.ReactNode = null;

  if (scene === 0) {
    // HOOK on frame 0: a car buried in snow + «۱۰ دقیقه درجا؟» → stamp «❌ اشتباه!»
    const mins = Math.min(10, Math.floor(1 + T * 5));
    body = (<>
      <Cuts T={T} a={0} b={E(0) + 0.15} shots={[["clearsnow", 0.55, 0.3, [0.62, 0.45], 1.0], ["modernkey", 0.45, 1.0, [0.45, 0.6], 1.15]]} />
      <Snow T={T} />
      <Head T={T} at={0} y={250} size={92}>ماشینتو <span style={{ color: ICE }}>۱۰ دقیقه</span><br />درجا گرم می‌کنی؟ 🥶</Head>
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 130, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,0.9)", letterSpacing: 4, opacity: T < WRONG ? 1 : 0.35 }}>{String(mins).padStart(2, "0")}:00</div>
      {T >= WRONG ? <div style={{ position: "absolute", left: 140, right: 140, top: 900, transform: `rotate(-6deg) scale(${lerp(1.9, 1, outQ(p(T, WRONG, 0.15)))})`, opacity: p(T, WRONG, 0.05), border: `10px solid ${C.red}`, borderRadius: 26, padding: "6px 0 20px", textAlign: "center", fontFamily: FA, fontSize: 104, color: "#fff", direction: "rtl", background: "rgba(227,38,44,0.88)" }}>❌ اشتباه!</div> : null}
    </>);
  } else if (scene === 1) {
    // «۳۰ ثانیه» — start button, a countdown ring
    const q = p(T, S(1) + 0.3, E(1) - S(1) - 0.4); const sec = Math.round(lerp(30, 0, q));
    body = (<>
      <Cuts T={T} a={S(1) - 0.15} b={E(1) + 0.15} shots={[["startbtn", 0.45, 0.8, [0.42, 0.5], 1.15], ["bmwint", 0.55, 0.5, [0.45, 0.6], 1.1]]} />
      <Pill T={T} at={S(1)} y={250} text="بیشترِ خودروسازا می‌گن:" />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 380, height: 380 }}>
          <svg width={380} height={380} viewBox="-100 -100 200 200" style={{ position: "absolute" }}>
            <circle r={90} fill="rgba(0,0,0,0.6)" stroke="rgba(255,255,255,0.15)" strokeWidth={10} />
            <circle r={90} fill="none" stroke={YEL} strokeWidth={10} strokeDasharray={`${565 * (1 - q)} 565`} transform="rotate(-90)" strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FA, color: "#fff" }}>
            <div style={{ fontSize: 150, lineHeight: 1 }}>{fa(sec)}</div><div style={{ fontSize: 44, color: YEL }}>ثانیه</div>
          </div>
        </div>
      </div>
    </>);
  } else if (scene === 2) {
    // HOOK 2 — «ولی یه شرط داره!»: rev-counter punch-in, warning
    body = (<>
      <Foot T={T} n="dashaccel" t0={S(2) - 0.15} len={E(2) - S(2) + 0.4} from={3} focus={[0.45, 0.5]} zoom={1.6} push={0.25} dim={0.35} grade="vivid" />
      <AbsoluteFill style={{ background: `rgba(227,38,44,${0.18 * (0.5 + 0.5 * Math.sin(T * 20))})` }} />
      <Head T={T} at={S(2)} y={660} size={104}>ولی…<br /><Red>یه شرط</Red> داره! ⚠️</Head>
    </>);
  } else if (scene === 3) {
    // drive off gently — snowy road, aerial; the drawn rev needle stays low
    const rpm = 1.8 + Math.sin(T * 2) * 0.25;
    body = (<>
      <Cuts T={T} a={S(3) - 0.15} b={E(3) + 0.15} shots={[["wheelsnow", 0.34, 2, [0.35, 0.5], 1.1], ["gears", 0.33, 1.5, [0.45, 0.55], 1.1], ["droneroad", 0.33, 6, [0.45, 0.6], 1.1]]} />
      <Snow T={T} op={0.5} />
      <Pill T={T} at={S(3) + 0.05} y={250} text="🐢 چند دقیقه‌ی اول: آروم" bg="rgba(155,227,255,0.92)" color="#0b0c0e" size={54} />
      <Pill T={T} at={W(3, 6)} y={370} text="❌ گازِ زیاد" bg="rgba(0,0,0,0.7)" />
      <Pill T={T} at={W(3, 9)} y={470} text="❌ دورِ بالا" bg="rgba(0,0,0,0.7)" />
      {T >= W(3, 9) ? <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, W(3, 9), 0.2), transform: `scale(${outB(p(T, W(3, 9), 0.3))})` }}><Rev rpm={rpm} size={400} /></div> : null}
      {T >= W(3, 12) ? <Pill T={T} at={W(3, 12)} y={1040} text="🔥 تو حرکت زودتر گرم می‌شه" bg="rgba(255,210,31,0.94)" color="#0b0c0e" size={52} /> : null}
    </>);
  } else if (scene === 4) {
    body = (<>
      <Foot T={T} n="nightsnow" t0={S(4) - 0.15} len={E(4) - S(4) + 0.4} from={8} focus={[0.62, 0.55]} zoom={1.1} grade="cool" dim={0.25} />
      <Snow T={T} />
      <Head T={T} at={S(4) + 0.05} y={300} size={88}>سرمای خیلی شدید؟ 🥶</Head>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 150, color: ICE, textShadow: "0 10px 40px rgba(0,0,0,0.9)", opacity: p(T, W(4, 5), 0.1), transform: `scale(${outB(p(T, W(4, 5), 0.3))})` }}>۲ تا ۳ دقیقه</div>
      <Pill T={T} at={W(4, 7)} y={760} text="بسه ✅" bg="rgba(61,220,132,0.92)" color="#0b0c0e" size={60} />
    </>);
  } else if (scene === 5) {
    // CTA (before the end): the friend who leaves it running and goes for tea
    body = (<>
      <Cuts T={T} a={S(5) - 0.15} b={E(5) + 0.15} shots={[["headlights", 0.45, 1, [0.4, 0.55], 1.1], ["tea", 0.55, 3, [0.5, 0.5], 1.0]]} grade="warm" />
      <Pill T={T} at={S(5) + 0.05} y={250} text="📤 بفرستش برای اون رفیقت…" bg="rgba(255,210,31,0.95)" color="#0b0c0e" size={56} />
      <Head T={T} at={W(5, 6)} y={400} size={78}>که ۱۰ دقیقه روشنش می‌ذاره<br />و می‌ره <span style={{ color: YEL }}>چایی</span> می‌خوره ☕😅</Head>
    </>);
  } else {
    // comment question
    const opts = ["۳۰ ثانیه", "۲ دقیقه", "۱۰ دقیقه 😅"];
    body = (<>
      <Foot T={T} n="snowbokeh" t0={S(6) - 0.15} len={V38_DUR - S(6) + 0.4} from={2} focus={[0.5, 0.5]} zoom={1.1} grade="cool" dim={0.5} />
      <Snow T={T} op={0.5} />
      <Head T={T} at={S(6) + 0.05} y={380} size={92}>تو چند دقیقه<br /><span style={{ color: YEL }}>گرمش</span> می‌کنی؟ 👇</Head>
      <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        {opts.map((o, i) => <div key={o} style={{ fontFamily: FA, fontSize: 60, color: "#fff", background: "rgba(0,0,0,0.7)", border: "3px solid rgba(255,255,255,0.35)", borderRadius: 40, padding: "6px 50px 16px", direction: "rtl", opacity: p(T, S(6) + 0.3 + i * 0.2, 0.1), transform: `scale(${outB(p(T, S(6) + 0.3 + i * 0.2, 0.25))})` }}>{o}</div>)}
      </div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 38, color: "#fff", opacity: p(T, S(6) + 1.2, 0.3), letterSpacing: 2 }}>@blackgarage.media</div>
    </>);
  }

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px)`, filter: blur ? `blur(${blur}px)` : undefined }}>{body}</AbsoluteFill>
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <span style={{ fontFamily: FAB, fontSize: 32, color: "#fff", background: C.red, padding: "4px 18px 9px", borderRadius: 12, direction: "rtl" }}>🚫 اشتباهِ رایج</span>
      </div>
      <Captions T={T} hide={scene === 2 || scene === 6} />
      <Grain f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const V38Look: React.FC = () => {
  const f = useCurrentFrame();
  return <V38Video times={[V38_LOOK[Math.min(f, V38_LOOK.length - 1)]]} />;
};
