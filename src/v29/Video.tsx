// V29 · «ناگفته‌ها #۱» — the BMW roundel is not a propeller. ~50 s vertical reel, scenes keyed to narration lines (vo.json when the
// owner's Aran read arrives; provisional timing until then). Real footage (Coverr/Mixkit BMW + biplane), Commons BMW IIIa engine photos,
// the roundel/propeller/law/ad moments as motion graphics drawn in code. Facts: videos/29/facts.md.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT, Red } from "../v15/Video";
import { FootageTime, Media, type FootageClip } from "../footage/footage";
import vo from "./vo.json";
import man from "./footage.json";

export const V29_FPS = 30;
const SEG = (vo as { segs?: { start: number; end: number }[] }).segs;
const LINES: [number, number][] = SEG?.length ? SEG.map((s) => [s.start, s.end])
  : [[0,2.9], [3.2,6.8], [7.1,12.2], [12.5,15.8], [16.1,22.1], [22.4,28.6], [28.9,33.6], [33.9,37.8], [38.2,39.9], [40.3,44.8], [45.1,49.1], [49.4,52.9], [53.2,55.8]];
export const V29_DUR = LINES[LINES.length - 1][1] + 1.2;
export const V29_FRAMES = Math.round(V29_DUR * V29_FPS);
export const V29_LOOK = LINES.flatMap(([a, b]) => [a + 0.35, (a + b) / 2, b - 0.1]);
const S = (i: number) => LINES[i][0], E = (i: number) => LINES[i][1];
const VW = ((vo as { words?: { s: number; line: number }[] }).words ?? []);
const W = (i: number, k: number, d = 0) => { const ws = VW.filter((x) => x.line === i + 1); return ws[k] ? ws[k].s : S(i) + d; };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const BLUE = "#1C69D4", NAVY = "#0B1220", SKY = "#81C4FF";
const img = (n: string) => staticFile(`v29/img/${n}.jpg`);
const MAN = (man as { clips: Record<string, { w: number; h: number }> }).clips;
const clip = (n: string): FootageClip => ({ file: `v29/footage/${n}.mp4`, kind: "video", w: MAN[n]?.w ?? 1920, h: MAN[n]?.h ?? 1080 });

// ── the roundel, drawn in code. swap: 0 = BMW order (blue top-left), 1 = Bavarian order (white top-left)
export const Roundel: React.FC<{ size: number; rot?: number; swap?: number; ring?: number; glow?: number; letters?: number; disc?: number; shine?: number }> = ({ size, rot = 0, swap = 0, ring = 1, glow = 0, letters = 1, disc = 1, shine = -1 }) => {
  const a = swap > 0.5 ? "#fff" : BLUE, b = swap > 0.5 ? BLUE : "#fff";
  const id = React.useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${30 * glow}px rgba(129,196,255,${0.8 * glow}))` : undefined }}>
      <defs>
        <path id={`arc${id}`} d="M -74 0 A 74 74 0 0 1 74 0" />
        <linearGradient id={`chrome${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7f9fc" /><stop offset="0.35" stopColor="#8d939b" /><stop offset="0.55" stopColor="#ffffff" /><stop offset="0.8" stopColor="#5d636b" /><stop offset="1" stopColor="#d9dde3" /></linearGradient>
        <radialGradient id={`black${id}`} cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#2a2d33" /><stop offset="0.7" stopColor="#0b0c0e" /><stop offset="1" stopColor="#000" /></radialGradient>
        <radialGradient id={`gloss${id}`} cx="0.35" cy="0.25" r="0.8"><stop offset="0" stopColor="rgba(255,255,255,0.45)" /><stop offset="0.5" stopColor="rgba(255,255,255,0.05)" /><stop offset="1" stopColor="rgba(0,0,0,0.25)" /></radialGradient>
        <linearGradient id={`shine${id}`} x1="0" y1="0" x2="1" y2="0.3"><stop offset={Math.max(0, shine - 0.12)} stopColor="rgba(255,255,255,0)" /><stop offset={Math.max(0, Math.min(1, shine))} stopColor="rgba(255,255,255,0.75)" /><stop offset={Math.min(1, shine + 0.12)} stopColor="rgba(255,255,255,0)" /></linearGradient>
        <clipPath id={`clip${id}`}><circle r={100} /></clipPath>
      </defs>
      <g opacity={ring}>
        <circle r={99} fill={`url(#chrome${id})`} />
        <circle r={93} fill={`url(#black${id})`} />
        <g opacity={letters}><text fill="#f4f6f9" fontFamily={LAT} fontSize={34} letterSpacing={6} textAnchor="middle"><textPath href={`#arc${id}`} startOffset="50%">BMW</textPath></text></g>
      </g>
      <g transform={`rotate(${rot})`} opacity={disc}>
        <circle r={63} fill={`url(#chrome${id})`} />
        <circle r={60} fill="#fff" />
        <path d="M0 0 L0 -60 A60 60 0 0 0 -60 0 Z" fill={a} />
        <path d="M0 0 L0 60 A60 60 0 0 0 60 0 Z" fill={a} />
        <path d="M0 0 L60 0 A60 60 0 0 0 0 -60 Z" fill={b} />
        <path d="M0 0 L-60 0 A60 60 0 0 0 0 60 Z" fill={b} />
        <circle r={60} fill={`url(#gloss${id})`} />
      </g>
      {shine >= -0.2 && shine <= 1.2 ? <circle r={100} fill={`url(#shine${id})`} clipPath={`url(#clip${id})`} /> : null}
    </svg>
  );
};
// film grain (seeded per frame) — sits over everything
const Grain: React.FC<{ f: number; op?: number }> = ({ f, op = 0.07 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="v29grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#v29grain)" />
  </svg>
);
// word-synced captions (karaoke) — appear once the narration is aligned
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const words = (vo as { words?: { w: string; s: number; e: number; line: number; g?: number }[] }).words ?? [];
  if (!words.length) return null;
  const cur = words.filter((w) => w.s <= T + 0.05).pop(); if (!cur) return null;
  const all = words.filter((w) => w.line === cur.line); const [a, b] = LINES[cur.line - 1];
  // short karaoke chunks (≤4 words, cut at punctuation) so the caption stays one tidy row on a phone
  const chunks: typeof all[] = []; let c: typeof all = [];
  all.forEach((w, i) => { c.push(w); const nx = all[i + 1]; if (c.length >= 4 || /[.،؛؟…!,]$/.test(w.w) || (nx && (nx.g !== w.g || nx.s - w.e > 0.35))) { chunks.push(c); c = []; } });
  if (c.length) chunks.push(c);
  const line = chunks.find((ch) => ch.includes(cur)) ?? all;
  if (T > b + 0.35 || T < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1690, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px", direction: "rtl", opacity: 1 - p(T, b + 0.15, 0.2) }}>
      {line.map((w, i) => { const on = T >= w.s; const now = T >= w.s && T < w.e + 0.05;
        return <span key={i} style={{ fontFamily: FA, fontSize: 58, color: now ? "#0b0c0e" : on ? "#fff" : "rgba(255,255,255,0.45)", background: now ? SKY : "transparent", padding: "0 10px 6px", borderRadius: 12, textShadow: now ? "none" : "0 4px 16px rgba(0,0,0,0.9)", transform: `scale(${now ? 1.06 : 1})` }}>{w.w}</span>; })}
    </div>
  );
};
// spinning propeller blur over a disc
export const Prop: React.FC<{ size: number; T: number; speed?: number; op?: number }> = ({ size, T, speed = 1400, op = 1 }) => (
  <div style={{ position: "absolute", width: size, height: size, borderRadius: size / 2, opacity: op, transform: `rotate(${T * speed}deg)`,
    background: "conic-gradient(from 0deg, rgba(255,255,255,0.55) 0deg, rgba(255,255,255,0) 40deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,0.55) 180deg, rgba(255,255,255,0) 220deg, rgba(255,255,255,0) 360deg)", filter: "blur(2px)" }} />
);
const Bg: React.FC<{ T: number; tint?: string }> = ({ T, tint = "rgba(28,105,212,0.18)" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${45 + Math.sin(T * 0.7) * 5}%, #121a2b 0%, #05070c 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 35% at ${50 + Math.sin(T * 0.5) * 20}% 85%, ${tint}, transparent 70%)` }} />
    <AbsoluteFill style={{ opacity: 0.05, backgroundImage: "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 6px)" }} />
  </AbsoluteFill>
);
const Head: React.FC<{ T: number; at: number; out?: number; y?: number; size?: number; children: React.ReactNode; color?: string }> = ({ T, at, out = 999, y = 300, size = 92, children, color = C.ink }) => {
  if (T < at || T > out + 0.2) return null;
  const k = outB(p(T, at, 0.3));
  return <div style={{ position: "absolute", top: y, left: 50, right: 50, textAlign: "center", direction: "rtl", opacity: p(T, at, 0.1) * (1 - p(T, out, 0.18)), transform: `translateY(${(1 - k) * 46}px) scale(${lerp(0.88, 1, k)})`, fontFamily: FA, fontSize: size, lineHeight: 1.22, color, textShadow: "0 10px 40px rgba(0,0,0,0.92)" }}>{children}</div>;
};
const Tag: React.FC<{ T: number; at: number; text: React.ReactNode; y: number; size?: number; bg?: string }> = ({ T, at, text, y, size = 42, bg = "rgba(28,105,212,0.35)" }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.15), transform: `translateY(${(1 - outQ(p(T, at, 0.3))) * 20}px)` }}>
    <span style={{ fontFamily: FAB, fontSize: size, color: C.ink, background: bg, padding: "6px 26px 12px", borderRadius: 18, direction: "rtl" }}>{text}</span></div>;
const Foot: React.FC<{ T: number; n: string; t0: number; len: number; dim?: number; focus?: [number, number]; zoom?: number; from?: number }> = ({ T, n, t0, len, dim = 0.35, focus = [0.5, 0.5], zoom = 1, from = 0 }) => (
  <FootageTime.Provider value={T}>
    <AbsoluteFill><Media clip={clip(n)} t0={t0} len={len} w={1080} h={1920} grade="film" push={0.1} focus={focus} zoom={zoom} from={from} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${dim + 0.25}) 0%, rgba(0,0,0,${dim}) 45%, rgba(0,0,0,${dim + 0.35}) 100%)` }} />
  </FootageTime.Provider>
);
const Photo: React.FC<{ T: number; t0: number; n: string; fx?: number; z?: [number, number]; dur?: number }> = ({ T, t0, n, fx = 0.5, z = [1.05, 1.2], dur = 4 }) => {
  const q = outQ(p(T, t0, dur)); const zz = lerp(z[0], z[1], q); const h = 1920 * zz, w = h * 1.36;
  return (<AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
    <Img src={img(n)} style={{ position: "absolute", height: h, width: w, maxWidth: "none", left: clamp(540 - fx * w, 1080 - w, 0), top: (1920 - h) / 2, objectFit: "cover", filter: "sepia(0.35) contrast(1.1) brightness(0.8)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.75))" }} />
  </AbsoluteFill>);
};

export const V29Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V29_FPS;
  const scene = LINES.reduce((acc, [a], i) => (T >= a - 0.25 ? i : acc), 0);
  const e = T - (scene ? S(scene) - 0.25 : 0);
  const tx = scene > 0 ? (1 - outQ(clamp(e / 0.22))) * (scene % 2 ? 640 : -640) : 0;
  const blur = scene > 0 ? (1 - outQ(clamp(e / 0.2))) * 22 : 0;
  const hits = [S(1), W(4, 15, 5), W(5, 9, 2.6), W(7, 10, 2.2), S(9) + 0.3, W(11, 7, 2.5)];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.3 ? 16 * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  let body: React.ReactNode = null;

  if (scene === 0) {
    // hook: macro of the real wheel roundel → our roundel spinning like a propeller
    const k = p(T, 0, 0.35);
    body = (<>
      <Foot T={T} n="cabin" t0={-0.5} len={4} dim={0.45} focus={[0.62, 0.55]} zoom={1.7} />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: k }}>
        <div style={{ position: "relative", width: 620, height: 620, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Roundel size={620} rot={T * 420 * k} glow={0.6} shine={lerp(-0.3, 1.3, p(T, 1.2, 1.2))} />
          <Prop size={740} T={T} op={k} />
        </div>
      </AbsoluteFill>
      <Head T={T} at={0.15} y={260} size={86}>نزدیکِ <Red>صد ساله</Red></Head>
      <Head T={T} at={0.7} y={380} size={70}>این لوگو رو اشتباه می‌بینی…</Head>
    </>);
  } else if (scene === 1) {
    // «it's not a propeller» — the spin stops dead, red X
    const stop = outQ(p(T, S(1), 0.35));
    body = (<><Bg T={T} />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 640, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Roundel size={600} rot={(1 - stop) * 540} glow={0.4} />
          <Prop size={720} T={T} op={1 - stop} />
          <svg width={720} height={720} style={{ position: "absolute", opacity: p(T, S(1) + 0.35, 0.1) }}><path d={`M 90 90 L ${90 + 540 * outQ(p(T, S(1) + 0.35, 0.18))} ${90 + 540 * outQ(p(T, S(1) + 0.35, 0.18))} M 630 90 L ${630 - 540 * outQ(p(T, S(1) + 0.5, 0.18))} ${90 + 540 * outQ(p(T, S(1) + 0.5, 0.18))}`} stroke={C.red} strokeWidth={34} strokeLinecap="round" fill="none" /></svg>
        </div>
      </AbsoluteFill>
      <Head T={T} at={S(1) + 0.1} y={250} size={104}>ملخِ هواپیما <Red>نیست.</Red></Head>
      <Tag T={T} at={E(1) - 1.0} text="قصه‌ی واقعی: یه قانون + یه تبلیغ 👀" y={1580} size={44} />
    </>);
  } else if (scene === 2) {
    // love montage: three real BMW shots, each ~1/3 of the line
    const L = E(2) - S(2) + 0.3, t1 = S(2) - 0.25, t2 = t1 + L / 3, t3 = t1 + (2 * L) / 3;
    body = (<>
      {T < t2 ? <Foot T={T} n="night-cabin" t0={t1} len={L / 3 + 0.2} dim={0.2} focus={[0.37, 0.62]} zoom={1.35} from={0} />
        : T < t3 ? <Foot T={T} n="m3red" t0={t2} len={L / 3 + 0.2} dim={0.2} focus={[0.62, 0.55]} zoom={1.05} from={1} />
        : <Foot T={T} n="m8alley" t0={t3} len={L / 3 + 0.2} dim={0.25} focus={[0.5, 0.6]} zoom={1.0} from={5} />}
      <Head T={T} at={S(2) + 0.1} y={250} size={84}>من <span style={{ color: SKY }}>عاشقِ</span> این دایره‌ام 💙</Head>
      <Tag T={T} at={t3 + 0.1} text="Freude am Fahren · لذتِ رانندگی" y={1560} size={44} />
    </>);
  } else if (scene === 3) {
    // the story starts in the sky: biplane footage → BMW IIIa engine photo
    const half = (S(3) + E(3)) / 2;
    body = (<>
      {T < half ? <Foot T={T} n="pitts" t0={S(3) - 0.25} len={half - S(3) + 0.5} dim={0.15} focus={[0.5, 0.5]} zoom={1.0} from={0.2} />
        : <Photo T={T} t0={half} n="engine_a" fx={0.55} z={[1.0, 1.15]} dur={2.5} />}
      <Head T={T} at={S(3) + 0.1} y={260} size={84}>قصه از <span style={{ color: SKY }}>آسمون</span> شروع شد</Head>
      <Tag T={T} at={half + 0.05} text="BMW IIIa · موتورِ هواپیما · ۱۹۱۷" y={1560} size={42} bg="rgba(0,0,0,0.55)" />
    </>);
  } else if (scene === 4) {
    // 1919 altitude record: a climbing biplane + altimeter to 9,760 m, then «never official» stamp
    const L = E(4) - S(4); const rec = W(4, 15, L * 0.72); const q = outQ(p(T, S(4) + 0.3, rec - S(4) - 0.5)); const alt = Math.round(9760 * q);
    body = (<>
      <Foot T={T} n="pitts" t0={S(4) - 0.25} len={L + 0.5} dim={0.1} focus={[0.43, 0.4]} zoom={1.0} from={6.8} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(2,4,10,${0.25 + 0.6 * q}) 0%, rgba(11,42,85,${0.15 + 0.4 * q}) 60%, rgba(0,0,0,0.5) 100%)` }} />
      {Array.from({ length: 30 }).map((_, i) => <div key={i} style={{ position: "absolute", left: random(`st${i}`) * 1080, top: random(`sy${i}`) * 900, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: q * random(`so${i}`) }} />)}
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", direction: "rtl" }}>
        <span style={{ fontFamily: FA, fontSize: 130, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,0.8)" }}>{fa(alt.toLocaleString("en-US"))}</span>
        <span style={{ fontFamily: FAB, fontSize: 60, color: SKY, marginRight: 14 }}>متر</span>
      </div>
      <Head T={T} at={S(4) + 0.1} y={250} size={80}>۱۹۱۹ · با موتورِ <span style={{ color: SKY }}>BMW</span></Head>
      {T > rec ? (
        <div style={{ position: "absolute", left: 160, right: 160, top: 1420, transform: `rotate(-7deg) scale(${lerp(1.8, 1, outQ(p(T, rec, 0.18)))})`, opacity: p(T, rec, 0.08), border: `10px solid ${C.red}`, borderRadius: 24, padding: "10px 0 20px", textAlign: "center", fontFamily: FA, fontSize: 70, color: C.red, direction: "rtl", background: "rgba(0,0,0,0.3)" }}>رکوردی که رسمی نشد</div>) : null}
    </>);
  } else if (scene === 5) {
    // «so it's a propeller?» … «no — registered two years earlier»: 1919 flips back to 1917
    const flip = W(5, 9, 2.6) - 0.05; const k = outQ(p(T, flip, 0.4));
    body = (<><Bg T={T} />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 560, height: 560, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(-180px)` }}>
          <Roundel size={520} rot={T < flip ? T * 300 : 0} />{T < flip ? <Prop size={620} T={T} /> : null}
        </div>
      </AbsoluteFill>
      <Head T={T} at={S(5) + 0.05} out={flip - 0.1} y={1200} size={92}>تو هم فکر می‌کردی <span style={{ color: SKY }}>ملخه؟</span></Head>
      {T >= flip ? (<div style={{ position: "absolute", top: 1120, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ display: "inline-block", fontFamily: LAT, fontSize: 210, color: "#fff", perspective: 800 }}>
          <span style={{ display: "inline-block", transform: `rotateX(${lerp(90, 0, k)}deg)`, color: k > 0.5 ? SKY : "#fff" }}>{k > 0.5 ? "1917" : "1919"}</span></div>
        <div style={{ fontFamily: FAB, fontSize: 52, color: C.ink, direction: "rtl", opacity: p(T, flip + 0.3, 0.2) }}>لوگو <Red>دو سال قبلش</Red> ثبت شده بود</div>
      </div>) : null}
    </>);
  } else if (scene === 6) {
    // exploded 3D anatomy: black ring (earlier works) · letters · Bavarian disc → the flag slides in → layers snap together
    const half = (S(6) + E(6)) / 2; const k2 = outQ(p(T, half, 0.6)); const asm = outQ(p(T, E(6) - 1.1, 0.9));
    const tilt = lerp(58, 0, asm), sep = 1 - asm, spin = lerp(-25, 0, asm) + Math.sin(T * 0.8) * 4 * sep;
    const layer = (z: number, node: React.ReactNode, at: number) => (
      <div style={{ position: "absolute", inset: 0, transform: `translateZ(${z * sep}px)`, opacity: p(T, at, 0.3), display: "flex", alignItems: "center", justifyContent: "center" }}>{node}</div>);
    body = (<>
      {T < half ? <Foot T={T} n="alps" t0={S(6) - 0.25} len={half - S(6) + 0.5} dim={0.5} focus={[0.5, 0.5]} zoom={1.05} from={2} />
        : <Foot T={T} n="bavflag" t0={half} len={E(6) - half + 0.5} dim={0.45 + 0.2 * asm} focus={[0.5, 0.5]} zoom={1.1} from={1} />}
      <div style={{ position: "absolute", left: 220, top: 380, width: 640, height: 640, perspective: 1500 }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) rotateZ(${spin}deg)` }}>
          {layer(0, <Roundel size={640} letters={0} disc={0} />, S(6) - 0.1)}
          {layer(90, <Roundel size={640} ring={1} disc={0} />, S(6) + 0.25)}
          {layer(200, <Roundel size={640} ring={0} disc={1} glow={0.4 * k2} shine={lerp(-0.3, 1.3, p(T, E(6) - 0.4, 0.8))} />, half)}
        </div>
      </div>
      <Tag T={T} at={S(6) + 0.3} text="حلقه‌ی مشکی ← کارخونه‌ی قبلی (Rapp)" y={1090} size={40} bg="rgba(0,0,0,0.6)" />
      <Tag T={T} at={half} text="آبی و سفید ← رنگای باواریا 🏔️" y={1170} size={46} />
      <Head T={T} at={S(6) + 0.05} y={190} size={70}>خونه‌ی <span style={{ color: SKY }}>BMW</span>: باواریا</Head>
    </>);
  } else if (scene === 7) {
    // the law → colours swapped: Bavaria (white first) vs BMW (blue first)
    const sw = W(7, 10, 2.2) - 0.1; const k = outQ(p(T, sw, 0.6));
    body = (<><AbsoluteFill style={{ filter: "blur(7px)", transform: "scale(1.06)" }}><Foot T={T} n="munich" t0={S(7) - 0.25} len={E(7) - S(7) + 0.5} dim={0.55} focus={[0.6, 0.5]} zoom={1.0} from={3} /></AbsoluteFill>
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, height: 360, background: "#efe8d6", borderRadius: 18, transform: `rotate(-3deg) translateY(${(1 - outQ(p(T, S(7), 0.4))) * 200}px)`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", padding: 40, direction: "rtl" }}>
        <div style={{ fontFamily: FA, fontSize: 52, color: "#1b1b1b" }}>قانونِ علائمِ تجاری</div>
        <div style={{ fontFamily: FAB, fontSize: 38, color: "#555", marginTop: 16 }}>استفاده از نمادِ رسمیِ ایالت روی برندِ تجاری: ممنوع</div>
        <div style={{ position: "absolute", left: 40, bottom: 34, border: `6px solid ${C.red}`, color: C.red, fontFamily: FA, fontSize: 46, padding: "0 20px 8px", borderRadius: 10, transform: `rotate(-10deg) scale(${lerp(1.8, 1, outQ(p(T, S(7) + 1.0, 0.15)))})`, opacity: p(T, S(7) + 1.0, 0.06) }}>ممنوع</div>
      </div>
      <div style={{ position: "absolute", top: 820, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 90, direction: "rtl" }}>
        <div style={{ textAlign: "center" }}><Roundel size={330} swap={1} ring={0} /><div style={{ fontFamily: FAB, fontSize: 40, color: C.ink, marginTop: 16 }}>باواریا: اول سفید</div></div>
        <div style={{ textAlign: "center", opacity: p(T, sw - 0.3, 0.2) }}><div style={{ transform: `rotate(${lerp(-90, 0, k)}deg)` }}><Roundel size={330} swap={k > 0.5 ? 0 : 1} /></div>
          <div style={{ fontFamily: FAB, fontSize: 40, color: SKY, marginTop: 16 }}>BMW: <Red>برعکس</Red></div></div>
      </div>
      <Head T={T} at={sw + 0.3} y={1450} size={80}>رنگا رو <span style={{ color: SKY }}>برعکس</span> چیدن 😏</Head>
    </>);
  } else if (scene === 8) {
    // silence beat: «so where did the propeller come from?»
    body = (<AbsoluteFill style={{ background: "#000" }}>
      <Head T={T} at={S(8)} y={820} size={100}>پس <span style={{ color: SKY }}>ملخ</span> از کجا اومد؟</Head>
    </AbsoluteFill>);
  } else if (scene === 9) {
    // 1929 ad, our own vintage-poster illustration: biplane whose propeller is the roundel
    const k = outQ(p(T, S(9), 0.6));
    body = (<>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 40%, #f3e9cc, #dccb9f 65%, #a9946a)", transform: `scale(${1 + 0.05 * p(T, S(9), E(9) - S(9))})` }}>
        <AbsoluteFill style={{ opacity: 0.35, background: "repeating-conic-gradient(from 0deg at 72% 47%, rgba(255,255,255,0.55) 0deg 6deg, transparent 6deg 14deg)" }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: ((i * 430 + T * (40 + i * 25)) % 1500) - 300, top: 560 + i * 380, width: 420, height: 90, borderRadius: 60, background: "rgba(255,250,235,0.7)", filter: "blur(6px)" }} />)}
        <AbsoluteFill style={{ opacity: 0.22, backgroundImage: "radial-gradient(#5a4a2a 1px, transparent 1.6px)", backgroundSize: "5px 5px" }} />
        <div style={{ position: "absolute", inset: 46, border: "6px solid #1d2a44", outline: "2px solid #1d2a44", outlineOffset: -18, borderRadius: 6 }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(80,55,20,0.55) 100%)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, textAlign: "center", fontFamily: FAB, fontSize: 28, color: "#6b5a38", direction: "rtl", opacity: 0.8 }}>بازسازیِ طرح · نه خودِ تبلیغِ اصلی</div>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 150, color: "#1d2a44", letterSpacing: 6, opacity: k }}>1929</div>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center", fontFamily: FAB, fontSize: 44, color: "#5a4a2a", direction: "rtl", opacity: p(T, S(9) + 0.4, 0.3) }}>یه تبلیغ · دوازده سال بعد از ثبتِ لوگو</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", transform: `translateX(${(1 - k) * -600}px) rotate(-6deg)` }}>
        <svg width={900} height={520} viewBox="-450 -260 900 520">
          <path d="M-360 -18 Q-300 -52 -40 -58 L210 -52 Q262 -40 270 0 Q262 40 210 50 L-40 52 Q-300 46 -360 14 Z" fill="#2b3a5c" />
          <path d="M-360 -18 L-420 -120 L-372 -120 L-300 -40 Z" fill="#1d2a44" /><path d="M-380 6 L-440 34 L-330 30 Z" fill="#1d2a44" />
          <rect x={-170} y={-170} width={420} height={22} rx={11} fill="#33456b" /><rect x={-150} y={70} width={380} height={20} rx={10} fill="#33456b" />
          <path d="M-90 -148 L-70 72 M150 -148 L170 72 M-90 -148 L170 72" stroke="#1d2a44" strokeWidth={8} />
          <path d="M20 -58 Q40 -100 90 -100 L110 -58 Z" fill="#9fb3d4" /><circle cx={62} cy={-92} r={16} fill="#5a4a2a" />
          <path d="M40 52 L10 130 M120 52 L150 130" stroke="#1d2a44" strokeWidth={10} /><circle cx={10} cy={140} r={26} fill="#111" /><circle cx={150} cy={140} r={26} fill="#111" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 660, top: 760, width: 300, height: 300, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${(1 - k) * -600}px)` }}>
        <Roundel size={250} rot={T * 600} /><Prop size={320} T={T} speed={1800} />
      </div>
      <Head T={T} at={E(9) - 1.6} y={1450} size={78} color="#1d2a44">لوگو روی <span style={{ color: BLUE }}>ملخ</span>… و افسانه به دنیا اومد</Head>
    </>);
  } else if (scene === 10) {
    // 90 years of silence: timeline 1929 → 2019, finger on lips
    const q = outQ(p(T, S(10) + 0.2, E(10) - S(10) - 0.4));
    body = (<><Foot T={T} n="clock" t0={S(10) - 0.25} len={E(10) - S(10) + 0.5} dim={0.55} focus={[0.55, 0.5]} zoom={1.15} from={1} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 900, height: 10, background: "#2a3550", borderRadius: 5 }}><div style={{ width: `${q * 100}%`, height: "100%", background: SKY, borderRadius: 5, boxShadow: `0 0 20px ${SKY}` }} /></div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 940, display: "flex", justifyContent: "space-between", fontFamily: LAT, fontSize: 56, color: C.ink }}><span>1929</span><span style={{ opacity: q, fontFamily: FAB, fontSize: 44 }}>+۹۰ سال</span></div>
      <div style={{ position: "absolute", top: 620, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 150, color: "#fff" }}>{fa(Math.round(90 * q))} <span style={{ fontSize: 70, color: SKY }}>سال</span></div>
      <Head T={T} at={S(10) + 0.1} y={260} size={84}>۹۰ سال <span style={{ color: SKY }}>سکوتِ</span> BMW 🤫</Head>
      <Head T={T} at={W(10, 7, 3) - 0.05} y={1150} size={64}>شاید چون افسانه <span style={{ color: SKY }}>قشنگ‌تر</span> بود</Head>
    </>);
  } else if (scene === 11) {
    // emotional close: real BMW, roundel lifts and flies
    const k = outQ(p(T, W(11, 7, 2.5) - 0.3, 2.0));
    body = (<>
      <Foot T={T} n="aerial" t0={S(11) - 0.25} len={E(11) - S(11) + 1} dim={0.3} focus={[0.42, 0.5]} zoom={1.0} from={2.5} />
      <div style={{ position: "absolute", left: 540 - 150 + k * 260, top: 900 - k * 700, width: 300, height: 300, display: "flex", alignItems: "center", justifyContent: "center", opacity: p(T, S(11) + 0.6, 0.4), transform: `scale(${lerp(1, 0.6, k)})` }}>
        <Roundel size={260} rot={T * 500 * k} glow={0.9} /><Prop size={330} T={T} op={k} />
      </div>
      <Head T={T} at={S(11) + 0.1} out={W(11, 4, 1.5) - 0.15} y={1380} size={84}>واسه همینه که <span style={{ color: SKY }}>عاشقشیم</span> 💙</Head>
      <Head T={T} at={W(11, 4, 1.5) - 0.05} y={1350} size={76}>حتی افسانه‌هاش هم</Head>
      <Head T={T} at={W(11, 7, 2.5) - 0.05} y={1460} size={110}><span style={{ color: SKY }}>پرواز</span> می‌کنن 💙</Head>
    </>);
  } else {
    // CTA + series signature
    body = (<><Bg T={T} />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", paddingTop: 420 }}><Roundel size={420} glow={0.5} /></AbsoluteFill>
      <Head T={T} at={S(12) + 0.05} y={980} size={80}>بفرستش برای رفیقت</Head>
      <Head T={T} at={S(12) + 0.5} y={1090} size={80}>که هنوز فکر می‌کنه <span style={{ color: SKY }}>ملخه</span> 😏</Head>
      <div style={{ position: "absolute", top: 1430, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p(T, S(12) + 1.0, 0.3) }}>
        <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
        <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.ink }}>BLACK GARAGE</div>
      </div>
      <Tag T={T} at={S(12) + 1.3} text="ناگفته‌ی بعدی تو راهه…" y={1540} size={40} bg="rgba(255,255,255,0.08)" />
    </>);
  }
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px)`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}>{body}</AbsoluteFill>
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: scene === 8 ? 0 : 0.8 }}>
        <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: SKY }} />
        <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>ناگفته‌ها #۱</div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 44, textAlign: "center", fontFamily: LAT, fontSize: 17, letterSpacing: 1.2, color: "rgba(244,241,234,0.55)" }}>
        FOOTAGE: PIXABAY · MIXKIT · PHOTOS: WIKIMEDIA COMMONS (PLINE CC BY-SA 3.0) · ROUNDEL & AD ARE ILLUSTRATIONS · SOURCES: BMW GROUP CLASSIC
      </div>
      {scene !== 8 ? <Captions T={T} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 58%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Grain f={f} />
    </AbsoluteFill>
  );
};
export const V29Look: React.FC = () => <V29Video times={V29_LOOK} />;
