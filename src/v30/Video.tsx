// V30 · «ناگفته‌ها #۲» — the Ferrari horse belonged to a WWI pilot. ~43 s vertical reel keyed to 10 narration lines
// (vo.json once the owner's Aran read arrives; provisional reading-pace timing + text captions until then).
// Real footage: Wings (1927, public domain, Internet Archive) for the war in the sky, Pixabay/Mixkit for today's Ferraris
// and horses. Facts: videos/30/facts.md · credits: videos/30/footage/CREDITS.md.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT, Red } from "../v15/Video";
import { FootageTime, Media, type FootageClip } from "../footage/footage";
import vo from "./vo.json";
import man from "./footage.json";

export const V30_FPS = 30;
const YEL = "#FFD21F";
const TEXT = [
  "اسبِ فراری… اصلاً مالِ فراری نبود.",
  "مالِ یه خلبانِ جنگ بود. تا آخر بمون.",
  "جنگِ جهانیِ اول. فرانچسکو باراکا، بهترین خلبانِ ایتالیا… یه اسبِ سیاهِ روی دو پا رو روی هواپیماش کشیده بود.",
  "هزار و نهصد و هجده… باراکا از آسمون برنگشت.",
  "پنج سال بعد، یه راننده‌ی جوون به اسمِ انزو فراری، یه مسابقه رو برد.",
  "مادرِ باراکا بهش گفت: «اسبِ پسرم رو بذار رو ماشینت… برات شانس میاره.»",
  "انزو اسب رو نگه داشت… و یه زمینه‌ی زرد بهش داد؛ رنگِ مودنا، شهرِ خودش.",
  "امروز اون اسب، یکی از معروف‌ترین نشونای دنیاست.",
  "هر فراری که از کنارت رد می‌شه… یه خلبان باهاش پرواز می‌کنه.",
  "بفرستش برای رفیقت که عاشقِ فراریه.",
];
type Word = { w: string; s: number; e: number; line: number; g?: number };
const SEG = (vo as { segs?: { start: number; end: number }[] }).segs;
const HAS_VO = !!SEG?.length;
const LINES: [number, number][] = HAS_VO ? SEG!.map((s) => [s.start, s.end])
  : [[0, 3.0], [3.2, 5.9], [6.1, 13.0], [13.6, 17.0], [17.3, 21.3], [21.6, 26.6], [26.9, 31.6], [31.9, 34.9], [35.2, 39.6], [39.9, 42.6]];
export const V30_DUR = LINES[LINES.length - 1][1] + 1.3;
export const V30_FRAMES = Math.round(V30_DUR * V30_FPS);
export const V30_LOOK = LINES.flatMap(([a, b]) => [a + 0.35, (a + b) / 2, b - 0.1]);
const S = (i: number) => LINES[i][0], E = (i: number) => LINES[i][1];
// words: aligned narration, or the script spread evenly over each line (text version)
const WORDS: Word[] = HAS_VO ? ((vo as { words?: Word[] }).words ?? []) : TEXT.flatMap((t, i) => {
  const ws = t.split(" "); const a = S(i) + 0.08, b = E(i) - 0.25; const step = (b - a) / ws.length;
  return ws.map((w, k) => ({ w, s: a + k * step, e: a + (k + 1) * step - 0.02, line: i + 1 }));
});
const W = (i: number, k: number) => { const ws = WORDS.filter((x) => x.line === i + 1); return ws[Math.min(k, ws.length - 1)]?.s ?? S(i); };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const MAN = (man as unknown as { clips: Record<string, FootageClip> }).clips;
const clip = (n: string): FootageClip => ({ ...MAN[n], file: MAN[n]?.file ?? `v30/footage/${n}.mp4` });

const Grain: React.FC<{ f: number; op?: number }> = ({ f, op = 0.08 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="v30grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#v30grain)" />
  </svg>
);
// film gate flicker + scratches for the 1918 footage
const OldFilm: React.FC<{ T: number }> = ({ T }) => {
  const n = Math.floor(T * 24);
  return (<>
    <AbsoluteFill style={{ background: `rgba(255,236,200,${0.03 + random(`fl${n}`) * 0.05})`, mixBlendMode: "overlay" }} />
    {random(`sc${n}`) > 0.55 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: 80 + random(`sx${n}`) * 920, width: 2, background: "rgba(255,255,255,0.25)" }} /> : null}
  </>);
};
// karaoke captions, ≤4 words, one tidy row (VO words or the spread script)
const Captions: React.FC<{ T: number; hide?: boolean }> = ({ T, hide }) => {
  if (hide) return null;
  const cur = WORDS.filter((w) => w.s <= T + 0.05).pop(); if (!cur) return null;
  const all = WORDS.filter((w) => w.line === cur.line); const [a, b] = LINES[cur.line - 1];
  const chunks: Word[][] = []; let c: Word[] = [];
  all.forEach((w, i) => { c.push(w); const nx = all[i + 1]; if (c.length >= 4 || /[.،؛؟…!,»]$/.test(w.w) || (nx && nx.s - w.e > 0.35)) { chunks.push(c); c = []; } });
  if (c.length) chunks.push(c);
  const line = chunks.find((ch) => ch.includes(cur)) ?? all;
  if (T > b + 0.3 || T < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1440, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 14px", direction: "rtl", opacity: 1 - p(T, b + 0.1, 0.2) }}>
      {line.map((w, i) => { const on = T >= w.s; const now = T >= w.s && T < w.e + 0.05;
        return <span key={i} style={{ fontFamily: FA, fontSize: 62, color: now ? "#0b0c0e" : on ? "#fff" : "rgba(255,255,255,0.5)", background: now ? YEL : "transparent", padding: "0 10px 8px", borderRadius: 12, textShadow: now ? "none" : "0 4px 18px rgba(0,0,0,0.95)" }}>{w.w}</span>; })}
    </div>
  );
};
const Head: React.FC<{ T: number; at: number; out?: number; y?: number; size?: number; children: React.ReactNode; color?: string }> = ({ T, at, out = 999, y = 280, size = 92, children, color = C.ink }) => {
  if (T < at || T > out + 0.2) return null;
  const k = outB(p(T, at, 0.3));
  return <div style={{ position: "absolute", top: y, left: 50, right: 50, textAlign: "center", direction: "rtl", opacity: p(T, at, 0.1) * (1 - p(T, out, 0.18)), transform: `translateY(${(1 - k) * 46}px) scale(${lerp(0.88, 1, k)})`, fontFamily: FA, fontSize: size, lineHeight: 1.22, color, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>{children}</div>;
};
const Tag: React.FC<{ T: number; at: number; out?: number; text: React.ReactNode; y: number; size?: number; bg?: string; color?: string }> = ({ T, at, out = 999, text, y, size = 42, bg = "rgba(0,0,0,0.55)", color = C.ink }) =>
  T < at || T > out + 0.2 ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.15) * (1 - p(T, out, 0.18)), transform: `translateY(${(1 - outQ(p(T, at, 0.3))) * 20}px)` }}>
    <span style={{ fontFamily: FAB, fontSize: size, color, background: bg, padding: "6px 26px 12px", borderRadius: 18, direction: "rtl" }}>{text}</span></div>;
const Y: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: YEL }}>{children}</span>;
// one shot: cover (fills the frame) or contain (the whole 4:3 film frame on a blurred copy of itself)
const Foot: React.FC<{ T: number; n: string; t0: number; len: number; from?: number; fit?: "cover" | "contain"; focus?: [number, number]; zoom?: number; push?: number; dim?: number; grade?: "film" | "mono" | "vivid" | "clean" | "warm"; rate?: number }> =
  ({ T, n, t0, len, from = 0, fit = "cover", focus = [0.5, 0.5], zoom = 1, push = 0.08, dim = 0.3, grade = "film", rate = 1 }) => (
  <FootageTime.Provider value={T}>
    <AbsoluteFill><Media clip={clip(n)} t0={t0} len={len} w={1080} h={1920} fit={fit} focus={focus} zoom={zoom} push={push} grade={grade} from={from} rate={rate} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${dim + 0.3}) 0%, rgba(0,0,0,${dim}) 30%, rgba(0,0,0,${dim * 0.6}) 60%, rgba(0,0,0,${dim + 0.4}) 100%)` }} />
  </FootageTime.Provider>
);
const Photo: React.FC<{ T: number; t0: number; n: string; fx?: number; fy?: number; z?: [number, number]; dur?: number; filter?: string }> = ({ T, t0, n, fx = 0.5, fy = 0.5, z = [1, 1.15], dur = 3, filter = "contrast(1.1) brightness(0.85)" }) => {
  const c = MAN[n]; const q = outQ(p(T, t0, dur)); const zz = lerp(z[0], z[1], q);
  const s = Math.max(1080 / c.w, 1920 / c.h) * zz; const w = c.w * s, h = c.h * s;
  return (<AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
    <Img src={staticFile(c.file)} style={{ position: "absolute", width: w, height: h, maxWidth: "none", left: clamp(540 - fx * w, 1080 - w, 0), top: clamp(960 - fy * h, 1920 - h, 0), filter }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.1) 35%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.8))" }} />
  </AbsoluteFill>);
};
// the honest label on reenacted footage
const Reenact: React.FC<{ T: number; on: boolean }> = ({ on }) => !on ? null :
  <div style={{ position: "absolute", left: 40, top: 160, fontFamily: LAT, fontSize: 22, letterSpacing: 1.5, color: "rgba(255,255,255,0.75)", background: "rgba(0,0,0,0.45)", padding: "5px 12px", borderRadius: 8 }}>ARCHIVE FILM · WINGS (1927)</div>;
const Series: React.FC<{ T: number }> = ({ T }) => (
  <div style={{ position: "absolute", top: 96, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 0.92 * (1 - p(T, V30_DUR - 0.6, 0.4)) }}>
    <span style={{ fontFamily: FAB, fontSize: 34, color: "#0b0c0e", background: YEL, padding: "4px 20px 9px", borderRadius: 12, direction: "rtl" }}>ناگفته‌ها #۲</span>
  </div>
);

export const V30Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V30_FPS;
  const scene = LINES.reduce((acc, [a], i) => (T >= a - 0.2 ? i : acc), 0);
  const e = T - (scene ? S(scene) - 0.2 : 0);
  const tx = scene > 0 && scene !== 3 ? (1 - outQ(clamp(e / 0.22))) * (scene % 2 ? 600 : -600) : 0;
  const blur = scene > 0 && scene !== 3 ? (1 - outQ(clamp(e / 0.2))) * 20 : 0;
  const NOT = W(0, 3) - 0.05;           // «مالِ فراری نبود»
  const hits = [NOT, S(1), S(3) + 0.5, S(7), W(8, 6)];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.3 ? 14 * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const flash = hits.reduce((a, h) => a + (T >= h && T < h + 0.12 ? 0.5 * (1 - (T - h) / 0.12) : 0), 0);
  let body: React.ReactNode = null;
  let old = false;

  if (scene === 0) {
    // hook: the real horse on a real Ferrari → a square full of Ferraris, «wasn't Ferrari's»
    body = (<>
      {T < NOT ? <Photo T={T} t0={0} n="badge" fx={0.49} fy={0.78} z={[2.3, 1.75]} dur={NOT + 0.2} filter="grayscale(1) contrast(1.25) brightness(0.95)" />
        : <Foot T={T} n="tribute" t0={NOT} len={E(0) - NOT + 0.5} from={1} focus={[0.5, 0.45]} zoom={1.1} push={0.1} dim={0.2} grade="vivid" />}
      <Head T={T} at={0.1} y={300} size={110}>اسبِ <Red>فراری</Red>…</Head>
      {T >= NOT ? (
        <div style={{ position: "absolute", left: 120, right: 120, top: 900, transform: `rotate(-6deg) scale(${lerp(1.9, 1, outQ(p(T, NOT, 0.16)))})`, opacity: p(T, NOT, 0.06), border: `10px solid ${C.red}`, borderRadius: 26, padding: "8px 0 22px", textAlign: "center", fontFamily: FA, fontSize: 96, color: "#fff", direction: "rtl", background: "rgba(227,38,44,0.82)", boxShadow: "0 20px 80px rgba(0,0,0,0.6)" }}>مالِ فراری نبود!</div>) : null}
    </>);
  } else if (scene === 1) {
    old = true;
    body = (<>
      <Foot T={T} n="w_pilot" t0={S(1) - 0.2} len={E(1) - S(1) + 0.6} from={0} focus={[0.5, 0.42]} zoom={1.0} push={0.12} dim={0.2} />
      <Head T={T} at={S(1) + 0.05} y={300} size={96}>مالِ یه <Red>خلبانِ جنگ</Red> بود</Head>
      <Tag T={T} at={W(1, 5)} text="تا آخر بمون 👀" y={1240} size={50} bg="rgba(227,38,44,0.85)" />
    </>);
  } else if (scene === 2) {
    // the war in the sky: take-off → biplanes in the clouds → the hero plane (+ the horse painted on it)
    old = true;
    const t1 = S(2) - 0.2, t2 = W(2, 4) - 0.15, t3 = W(2, 9) - 0.15, t4 = W(2, 13) - 0.15;
    const horse = W(2, 9);
    body = (<>
      {T < t2 ? <Foot T={T} n="w_takeoff" t0={t1} len={t2 - t1 + 0.3} from={0.3} fit="contain" push={0.06} dim={0.15} />
        : T < t3 ? <Foot T={T} n="w_pilot2" t0={t2} len={t3 - t2 + 0.3} from={0.7} focus={[0.5, 0.42]} push={0.1} dim={0.2} />
        : T < t4 ? <Foot T={T} n="w_hero" t0={t3} len={t4 - t3 + 0.3} from={0} fit="contain" zoom={1.0} push={0.12} dim={0.12} />
        : <Foot T={T} n="w_cross" t0={t4} len={E(2) - t4 + 0.5} from={0} fit="contain" push={0.1} dim={0.12} />}
      <Tag T={T} at={S(2) + 0.05} out={t2 - 0.1} text="۱۹۱۴ – ۱۹۱۸ · جنگِ جهانیِ اول" y={300} size={50} />
      <Head T={T} at={t2 + 0.05} out={t3 - 0.15} y={270} size={100}>فرانچسکو <Y>باراکا</Y></Head>
      <Tag T={T} at={t2 + 0.4} out={t3 - 0.15} text="🇮🇹 بهترین خلبانِ ایتالیا · ۳۴ پیروزی" y={420} size={44} />
      {T >= horse ? (
        <div style={{ position: "absolute", left: 540 - 230, top: 300, width: 460, height: 460, borderRadius: 230, overflow: "hidden", border: `8px solid ${YEL}`, boxShadow: "0 20px 80px rgba(0,0,0,0.7)", transform: `scale(${outB(p(T, horse, 0.35))})` }}>
          <Img src={staticFile("v30/footage/badge.jpg")} style={{ position: "absolute", width: 1280 * 2.6, height: 736 * 2.6, maxWidth: "none", left: 230 - 0.49 * 1280 * 2.6, top: 230 - 0.775 * 736 * 2.6, filter: "grayscale(1) contrast(1.35) brightness(1.05)" }} />
        </div>) : null}
      {T >= horse ? <Tag T={T} at={horse + 0.25} text="🐎 اسبِ سیاهِ روی دو پا" y={790} size={46} bg="rgba(0,0,0,0.7)" /> : null}
    </>);
  } else if (scene === 3) {
    // 1918 — silence before, the burning fall, the field of crosses
    old = true;
    const mid = (S(3) + E(3)) / 2 + 0.2;
    const k = p(T, S(3) - 0.2, 0.5);
    body = (<>
      {T < mid ? <Foot T={T} n="w_burn" t0={S(3) - 0.2} len={mid - S(3) + 0.5} from={2.4} focus={[0.5, 0.45]} zoom={1.0} push={0.06} dim={0.25} grade="mono" />
        : <Foot T={T} n="w_cemetery" t0={mid} len={E(3) - mid + 0.8} from={1.4} focus={[0.45, 0.5]} zoom={1.0} push={0.07} dim={0.3} grade="mono" />}
      <AbsoluteFill style={{ background: "#000", opacity: 1 - k }} />
      <Head T={T} at={S(3) + 0.1} y={300} size={120}>۱۹۱۸</Head>
      <Tag T={T} at={S(3) + 0.5} text="۱۹ ژوئن · ۳۰ سالگی" y={460} size={42} />
      <Head T={T} at={mid + 0.05} y={600} size={80}>از آسمون <Red>برنگشت</Red></Head>
    </>);
  } else if (scene === 4) {
    // five years later: the year flips 1918 → 1923, a young driver wins at Ravenna
    const q = outQ(p(T, S(4) + 0.1, 1.2)); const yr = Math.round(lerp(1918, 1923, q));
    const win = W(4, 9);
    body = (<>
      <Foot T={T} n="herd" t0={S(4) - 0.2} len={E(4) - S(4) + 0.6} from={0} focus={[0.4, 0.5]} zoom={1.05} push={0.1} dim={0.55} grade="warm" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,210,31,0.12), transparent 60%)" }} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: 210, color: "#fff", textShadow: "0 12px 50px rgba(0,0,0,0.9)" }}>{String(yr).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d])}</div>
      <Tag T={T} at={S(4) + 0.3} text="۵ سال بعد" y={430} size={48} bg="rgba(255,210,31,0.9)" color="#0b0c0e" />
      <Head T={T} at={W(4, 5)} y={820} size={96}>انزو <Red>فراری</Red></Head>
      <Tag T={T} at={W(4, 5) + 0.3} text="۲۵ ساله · راننده‌ی مسابقه" y={950} size={42} />
      {T >= win ? <Tag T={T} at={win} text="🏆 برنده · راونا، ۱۹۲۳" y={1110} size={54} bg="rgba(227,38,44,0.88)" /> : null}
    </>);
  } else if (scene === 5) {
    // the mother: a quiet, warm moment — her line as a quote
    const q1 = W(5, 3);
    body = (<>
      <Foot T={T} n="horsesil" t0={S(5) - 0.2} len={E(5) - S(5) + 0.6} from={2} focus={[0.3, 0.5]} zoom={1.0} push={0.06} dim={0.25} grade="warm" />
      <Tag T={T} at={S(5) + 0.05} text="مادرِ باراکا · کنتس پائولینا" y={300} size={46} />
      {T >= q1 ? (
        <div style={{ position: "absolute", top: 520, left: 70, right: 70, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 74, lineHeight: 1.35, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,0.95)", opacity: p(T, q1, 0.4), transform: `translateY(${(1 - outQ(p(T, q1, 0.6))) * 30}px)` }}>
          <span style={{ color: YEL, fontSize: 110 }}>«</span>اسبِ پسرم رو بذار رو ماشینت…<br /><span style={{ opacity: p(T, W(5, 9), 0.3) }}>برات <Y>شانس</Y> میاره<span style={{ color: YEL, fontSize: 110 }}>»</span></span>
        </div>) : null}
    </>);
  } else if (scene === 6) {
    // the yellow: Modena's colour floods in behind the horse
    const y0 = W(6, 5); const k = outQ(p(T, y0, 0.6));
    body = (<>
      <Photo T={T} t0={S(6) - 0.2} n="taillight" fx={0.88} fy={0.4} z={[1.15, 1.35]} dur={E(6) - S(6) + 0.4} filter={`grayscale(${1 - k * 0.3}) contrast(1.15) brightness(0.9)`} />
      <AbsoluteFill style={{ background: YEL, mixBlendMode: "multiply", opacity: k * 0.85 }} />
      <Head T={T} at={S(6) + 0.05} y={290} size={88}>انزو اسب رو <Y>نگه داشت</Y></Head>
      {T >= y0 ? <div style={{ position: "absolute", top: 1040, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, direction: "rtl", opacity: p(T, y0, 0.3) }}>
        <div style={{ width: 120, height: 120, borderRadius: 24, background: YEL, border: "6px solid #fff", boxShadow: "0 10px 40px rgba(0,0,0,0.6)", transform: `scale(${outB(p(T, y0, 0.35))})` }} />
        <div style={{ fontFamily: FA, fontSize: 76, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.9)", alignSelf: "center" }}>زرد = <Y>مودنا</Y></div>
      </div> : null}
      {T >= W(6, 11) ? <Tag T={T} at={W(6, 11)} text="📍 شهرِ خودِ انزو" y={1210} size={46} /> : null}
    </>);
  } else if (scene === 7) {
    body = (<>
      <Foot T={T} n="tribute" t0={S(7) - 0.2} len={E(7) - S(7) + 0.6} from={4} focus={[0.6, 0.45]} zoom={1.0} push={0.12} dim={0.2} grade="vivid" />
      <Head T={T} at={S(7) + 0.05} y={290} size={92}>امروز</Head>
      <Head T={T} at={W(7, 3)} y={410} size={80}>یکی از <Red>معروف‌ترین</Red> نشونای دنیا</Head>
    </>);
  } else if (scene === 8) {
    // double exposure: a Ferrari in the dark, a 1918 biplane ghosting over it
    const g = p(T, W(8, 6) - 0.3, 0.8);
    body = (<>
      <Foot T={T} n="studio" t0={S(8) - 0.2} len={E(8) - S(8) + 0.6} from={8} focus={[0.55, 0.62]} zoom={1.15} push={0.1} dim={0.2} grade="vivid" />
      <AbsoluteFill style={{ opacity: 0.55 * g, mixBlendMode: "screen" }}>
        <Foot T={T} n="w_hero" t0={S(8)} len={E(8) - S(8) + 0.6} from={0.5} focus={[0.5, 0.4]} zoom={1.0} push={0.15} dim={0} grade="mono" />
      </AbsoluteFill>
      <Head T={T} at={S(8) + 0.05} y={290} size={78}>هر فراری که از کنارت رد می‌شه…</Head>
      <Head T={T} at={W(8, 6)} y={1180} size={86}>یه <Y>خلبان</Y> باهاش پرواز می‌کنه</Head>
    </>);
  } else {
    // CTA
    body = (<>
      <Foot T={T} n="tribute" t0={S(9) - 0.2} len={V30_DUR - S(9) + 0.5} from={2.5} focus={[0.4, 0.45]} zoom={1.1} push={0.06} dim={0.6} grade="vivid" />
      <Head T={T} at={S(9) + 0.05} y={560} size={88}>بفرستش برای رفیقت<br />که <Red>عاشقِ فراریه</Red> 🐎</Head>
      <Tag T={T} at={S(9) + 0.7} text="ناگفته‌ی بعدی: گاوِ لامبورگینی 🐂" y={1010} size={46} bg="rgba(255,210,31,0.92)" color="#0b0c0e" />
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 40, color: "#fff", opacity: p(T, S(9) + 1.0, 0.3), letterSpacing: 2 }}>@blackgarage.media</div>
    </>);
  }

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px)`, filter: blur ? `blur(${blur}px)` : undefined }}>{body}</AbsoluteFill>
      {old ? <OldFilm T={T} /> : null}
      <Reenact T={T} on={old && scene !== 3} />
      <Series T={T} />
      <Captions T={T} hide={!HAS_VO && [0, 1, 5, 7, 8, 9].includes(scene)} />
      <Grain f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const V30Look: React.FC = () => {
  const f = useCurrentFrame();
  return <V30Video times={[V30_LOOK[Math.min(f, V30_LOOK.length - 1)]]} />;
};
