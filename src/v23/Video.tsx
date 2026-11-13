// V23 · Nissan Patrol (Y63) — Black Garage hype reel, 100 BPM (hiphop/hard-mode, offset so its drop lands at 7.19 s).
// Real Commons photos: car cutouts on a dark studio stage (light sweeps masked to the car, floor reflection, beams, dust) +
// full-frame photo crops with camera moves. Cut on the beat, numbers slam on downbeats. Facts: videos/23/facts.md.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT } from "../v15/Video";
import cue from "../../public/audio/music/hiphop/hard-mode.json";
const KICKS = (cue as { kicks: number[] }).kicks.map((k) => k - 2.395).filter((k) => k > 7.1 && k < 34);

export const V23_FPS = 30;
export const V23_DUR = 36;
export const V23_FRAMES = V23_DUR * V23_FPS;
// bar starts in video time (track bars − 2.395)
export const BAR = [0, 2.394, 4.789, 7.193, 9.588, 11.996, 14.397, 16.801, 19.196, 21.595, 23.99, 26.394, 28.794, 31.199, 33.593, 35.998];
const BEAT = 0.5995;
export const DROP = BAR[3];
export const V23_LOOK = [0.3, 1.5, 3.2, 4.4, 5.0, 5.4, 6.1, 6.95, 7.25, 7.9, 8.6, 9.7, 10.9, 12.3, 13.5, 14.6, 15.8, 17.0, 18.2, 19.5, 20.7, 21.9, 23.1, 24.3, 25.4, 26.6, 27.8, 29.0, 30.3, 31.5, 32.6, 33.8, 35.5];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outE = (x: number) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const img = (n: string) => staticFile(`v23/img/${n}.jpg`);
const lay = (n: string) => staticFile(`v23/lay/${n}_fg.png`);
const GOLD = "#E8C27A";

// ── dark studio stage with a car cutout: floor, reflection, beams, light sweep masked to the car, dust
const Stage: React.FC<{ T: number; t0: number; n: string; w?: number; y?: number; push?: number; sweep?: number[]; tint?: string; from?: number; x?: number }> = ({ T, t0, n, w = 1250, y = 1260, push = 0.08, sweep = [0.3], tint = "rgba(232,194,122,0.10)", from = 1, x = 0 }) => {
  const e = T - t0, k = outE(p(T, t0, 0.5));
  const s = 1 + push * clamp(e / 2.4) + (1 - k) * 0.12;
  const dx = x + (1 - k) * 120 * from - e * 6 * from;
  const carStyle: React.CSSProperties = { maxWidth: "none", position: "absolute", left: 540 - w / 2 + dx, width: w, bottom: 1920 - y, transformOrigin: "50% 100%", transform: `scale(${s})` };
  return (
    <AbsoluteFill style={{ background: "#050507", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% ${(y / 1920) * 100 - 14}%, ${tint}, transparent 70%)` }} />
      {/* beams */}
      {[-1, 1].map((d) => <div key={d} style={{ position: "absolute", top: -200, left: 540 + d * 260 - 140, width: 280, height: 1500, background: "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0))", transform: `rotate(${d * -16 + Math.sin(T * 0.7 + d) * 2}deg)`, transformOrigin: "50% 0%", filter: "blur(18px)" }} />)}
      {/* floor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 10, bottom: 0, background: "linear-gradient(180deg, #121216 0%, #050506 60%)" }} />
      <div style={{ position: "absolute", left: 140, right: 140, top: y - 6, height: 2, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)" }} />
      {/* reflection */}
      <Img src={lay(n)} style={{ ...carStyle, bottom: undefined, top: y, transformOrigin: "50% 0%", transform: `scale(${s}) scaleY(-1)`, opacity: 0.22, filter: "blur(3px)", WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.7), transparent 40%)", maskImage: "linear-gradient(180deg, rgba(0,0,0,0.7), transparent 40%)" }} />
      {/* contact shadow */}
      <div style={{ position: "absolute", left: 540 - w * 0.42 + dx, width: w * 0.84, top: y - 30, height: 60, borderRadius: "50%", background: "rgba(0,0,0,0.85)", filter: "blur(18px)", transform: `scale(${s})` }} />
      {/* car */}
      <Img src={lay(n)} style={{ ...carStyle, filter: "contrast(1.08) saturate(1.05)" }} />
      {/* light sweep, only on the car */}
      {sweep.map((sw, i) => { const q = p(T, t0 + sw, 1.1); if (q <= 0 || q >= 1) return null;
        return <div key={i} style={{ ...carStyle, height: undefined, aspectRatio: "auto", top: undefined, WebkitMaskImage: `url(${lay(n)})`, maskImage: `url(${lay(n)})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", mixBlendMode: "screen" }}>
          <Img src={lay(n)} style={{ width: "100%", opacity: 0 }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${lerp(-30, 110, q) - 9}%, rgba(255,248,230,0.42) ${lerp(-30, 110, q)}%, transparent ${lerp(-30, 110, q) + 9}%)` }} />
        </div>; })}
      <Dust T={T} />
    </AbsoluteFill>
  );
};
const Dust: React.FC<{ T: number }> = ({ T }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: 40 }).map((_, i) => { const x = random(`dx${i}`) * 1080, y0 = random(`dy${i}`) * 1920, sp = 8 + random(`ds${i}`) * 20, r = 1 + random(`dr${i}`) * 3;
      return <div key={i} style={{ position: "absolute", left: x + Math.sin(T * 0.6 + i) * 20, top: ((y0 - T * sp) % 1920 + 1920) % 1920, width: r, height: r, borderRadius: r, background: "rgba(255,240,210,0.5)", filter: "blur(0.5px)" }} />; })}
  </AbsoluteFill>
);
// ── full-frame photo crop with a camera move: focus (0–1) and zoom, pan from→to
const Photo: React.FC<{ T: number; t0: number; len: number; n: string; fx?: [number, number]; fy?: [number, number]; z?: [number, number]; grade?: string }> = ({ T, t0, len, n, fx = [0.5, 0.5], fy = [0.5, 0.5], z = [1.0, 1.12], grade = "contrast(1.12) saturate(1.1) brightness(0.92)" }) => {
  const q = outQ(p(T, t0, len)); const zz = lerp(z[0], z[1], q);
  const h = 1920 * zz, w = h * 1.5; // photos are ~3:2
  const cx = lerp(fx[0], fx[1], q), cy = lerp(fy[0], fy[1], q);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={img(n)} style={{ position: "absolute", width: w, height: h, left: clamp(540 - cx * w, 1080 - w, 0), top: clamp(960 - cy * h, 1920 - h, 0), objectFit: "cover", maxWidth: "none", filter: grade }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 30%, transparent 62%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};
// ── big number slam: value + unit (Persian), lands on a downbeat
const Num: React.FC<{ T: number; at: number; v: string; unit: string; y?: number; color?: string; size?: number; sub?: string }> = ({ T, at, v, unit, y = 1330, color = "#fff", size = 300, sub }) => {
  if (T < at) return null;
  const k = outE(p(T, at, 0.22));
  const fa2n = (x: string) => +x.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = v.match(/[۰-۹]+/); const q = outQ(p(T, at, 0.32));
  const shown = m ? v.replace(m[0], String(Math.round(fa2n(m[0]) * q)).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d])) : v;
  const off = 16 * (1 - p(T, at, 0.28));
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", direction: "rtl", transform: `scale(${lerp(1.6, 1, k)})`, opacity: p(T, at, 0.06) }}>
      <div style={{ fontFamily: FA, fontSize: size, lineHeight: 1, color, textShadow: `${off}px 0 0 rgba(255,30,70,0.75), ${-off}px 0 0 rgba(0,210,255,0.75), 0 20px 60px rgba(0,0,0,0.9)` }}>{shown}</div>
      <div style={{ fontFamily: FAB, fontSize: size * 0.2, color: GOLD, marginTop: 6, letterSpacing: 1, textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>{unit}</div>
      {sub ? <div style={{ fontFamily: FAB, fontSize: 40, color: "rgba(255,255,255,0.75)", marginTop: 10, opacity: p(T, at + 0.3, 0.2) }}>{sub}</div> : null}
    </div>
  );
};
const Line: React.FC<{ T: number; at: number; out?: number; y?: number; size?: number; children: React.ReactNode; color?: string }> = ({ T, at, out = 999, y = 300, size = 96, children, color = "#fff" }) => {
  if (T < at || T > out) return null;
  const k = outE(p(T, at, 0.25));
  return <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: size, lineHeight: 1.2, color, opacity: p(T, at, 0.08) * (1 - p(T, out - 0.12, 0.12)), transform: `translateY(${(1 - k) * 40}px)`, textShadow: "0 12px 40px rgba(0,0,0,0.95)" }}>{children}</div>;
};
const Gold: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;

// stutter detail flashes before the drop: [photo, fx, fy, zoom]
const STUTTER: [string, number, number, number][] = [
  ["front_black", 0.72, 0.45, 2.6], ["hero_black", 0.52, 0.5, 2.2], ["rear_black", 0.63, 0.45, 2.4], ["side_black", 0.72, 0.68, 2.6],
  ["rear_white", 0.68, 0.43, 2.3], ["front_white", 0.6, 0.55, 2.4], ["hero_black", 0.25, 0.75, 2.5],
];

export const V23Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V23_FPS;
  let body: React.ReactNode = null;
  const B = BAR;
  const half = (b: number) => B[b] + 2 * BEAT; // mid-bar cut

  if (T < B[2]) {
    body = (<>
      <Stage T={T} t0={0} n="hero_black" w={1180} push={0.1} sweep={[0.5, 2.9]} />
      <Line T={T} at={0.1} y={330} size={58} color={GOLD}>NISSAN PATROL · ۲۰۲۵</Line>
      <Line T={T} at={0.45} y={420} size={120}>دیگه <span style={{ color: C.red, textDecoration: "line-through", textDecorationThickness: 10 }}>V8</span> نداره.</Line>
    </>);
  } else if (T < 6.85) {
    const i = Math.min(STUTTER.length - 1, Math.floor((T - B[2]) / (BEAT / 2)));
    const [n, fx, fy, z] = STUTTER[i]; const t0 = B[2] + i * BEAT / 2;
    body = (<>
      <Photo T={T} t0={t0} len={BEAT / 2} n={n} fx={[fx, fx + 0.01]} fy={[fy, fy]} z={[z, z * 1.04]} grade="contrast(1.25) saturate(0.9) brightness(0.85)" />
      <AbsoluteFill style={{ background: "#fff", opacity: 0.5 * (1 - p(T, t0, 0.06)) }} />
      <Line T={T} at={B[2] + 2 * BEAT} y={820} size={150}>ولی…</Line>
    </>);
  } else if (T < DROP) {
    body = <AbsoluteFill style={{ background: "#000" }} />;
  } else if (T < B[4]) {
    body = T < half(3)
      ? (<><Stage T={T} t0={DROP} n="front_black" w={1300} push={0.06} sweep={[0.05]} from={-1} /><Num T={T} at={DROP} v="۴۲۵" unit="اسب بخار" /></>)
      : (<><Photo T={T} t0={half(3)} len={1.2} n="hero_black" fx={[0.62, 0.55]} fy={[0.5, 0.48]} z={[1.5, 1.7]} /><Num T={T} at={DROP} v="۴۲۵" unit="اسب بخار" /></>);
  } else if (T < B[5]) {
    body = T < half(4)
      ? (<><Stage T={T} t0={B[4]} n="rear_black" w={1150} push={0.06} sweep={[0.1]} tint="rgba(227,38,44,0.16)" /><Num T={T} at={B[4]} v="۷۰۰" unit="نیوتن‌متر گشتاور" /></>)
      : (<><Photo T={T} t0={half(4)} len={1.2} n="rear_white" fx={[0.6, 0.66]} fy={[0.45, 0.43]} z={[1.6, 1.8]} /><Num T={T} at={B[4]} v="۷۰۰" unit="نیوتن‌متر گشتاور" /></>);
  } else if (T < B[6]) {
    body = (<>
      {T < half(5) ? <Photo T={T} t0={B[5]} len={2.4} n="side_black" fx={[0.2, 0.75]} fy={[0.55, 0.55]} z={[1.15, 1.2]} />
        : <Photo T={T} t0={half(5)} len={1.2} n="side_grey" fx={[0.8, 0.35]} fy={[0.55, 0.55]} z={[1.25, 1.3]} />}
      <Num T={T} at={B[5]} v="V6" unit="۳.۵ لیتری · توربوی دوقلو" size={240} />
    </>);
  } else if (T < B[7]) {
    body = (<>
      {T < half(6) ? <Stage T={T} t0={B[6]} n="front_white" w={1250} push={0.06} sweep={[0.1]} from={-1} tint="rgba(180,200,255,0.12)" />
        : <Photo T={T} t0={half(6)} len={1.2} n="front_grey" fx={[0.3, 0.38]} fy={[0.55, 0.52]} z={[1.5, 1.7]} />}
      <Num T={T} at={B[6]} v="۹" unit="دنده‌ی اتوماتیک" />
    </>);
  } else if (T < B[8]) {
    body = (<>
      {T < half(7) ? <Stage T={T} t0={B[7]} n="rear_white" w={1200} push={0.06} sweep={[0.1]} />
        : <Photo T={T} t0={half(7)} len={1.2} n="side_black" fx={[0.74, 0.72]} fy={[0.7, 0.66]} z={[2.2, 2.5]} />}
      <Num T={T} at={B[7]} v="۲۲" unit="اینچ رینگ · تعلیقِ بادی" />
    </>);
  } else if (T < B[11]) {
    // cabin and engine
    const shots: [number, string, [number, number], [number, number], [number, number], React.ReactNode][] = [
      [B[8], "interior_c", [0.45, 0.55], [0.55, 0.5], [1.15, 1.3], <>کابینِ <Gold>لوکس</Gold></>],
      [half(8), "interior_b", [0.35, 0.5], [0.6, 0.55], [1.3, 1.45], <>چرم و دوختِ <Gold>دست‌دوز</Gold></>],
      [B[9], "interior_a", [0.5, 0.55], [0.5, 0.45], [1.2, 1.35], <>صندلیِ <Gold>ماساژور</Gold></>],
      [half(9), "interior_c", [0.62, 0.5], [0.42, 0.42], [1.7, 1.9], <>دوربینِ <Gold>کاپوتِ نامرئی</Gold> 👀</>],
      [B[10], "engine", [0.55, 0.5], [0.5, 0.48], [1.1, 1.3], <>زیرِ کاپوت: <Gold>VR35DDTT</Gold></>],
      [half(10), "engine", [0.62, 0.66], [0.42, 0.4], [1.8, 2.1], <>V6 · <Gold>توربوی دوقلو</Gold></>],
    ];
    let k = 0; for (let i = 0; i < shots.length; i++) if (T >= shots[i][0]) k = i;
    const [t0, n, fx, fy, z, txt] = shots[k];
    body = (<>
      <Photo T={T} t0={t0} len={1.2} n={n} fx={fx} fy={fy} z={z} />
      <Line T={T} at={t0 + 0.05} y={1500} size={84}>{txt}</Line>
    </>);
  } else if (T < B[13]) {
    // old V8 vs new V6
    const rows: [string, number, number, string][] = [["V8 قبلی · ۵.۶ لیتر", 400, 560, "#666"], ["V6 جدید · ۳.۵ توربو", 425, 700, GOLD]];
    body = (<><AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #17171c, #050507 75%)" }} />
      <Line T={T} at={B[11]} y={240} size={92}>قدیمی <span style={{ color: "#888" }}>vs</span> جدید</Line>
      {rows.map(([label, hp, nm, col], r) => { const at = B[11] + 0.6 + r * 2 * BEAT; const q = outE(p(T, at, 0.5));
        return (<div key={label} style={{ position: "absolute", left: 70, right: 70, top: 520 + r * 430, direction: "rtl", opacity: p(T, at, 0.1) }}>
          <div style={{ fontFamily: FAB, fontSize: 52, color: r ? GOLD : "#bbb", marginBottom: 18 }}>{label}</div>
          {[["اسب", hp, 460], ["نیوتن‌متر", nm, 760]].map(([u, v, max]) => (
            <div key={u as string} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 16 }}>
              <div style={{ height: 70, width: (820 * (v as number) / (max as number)) * q, background: col, borderRadius: 14, boxShadow: r ? `0 0 30px ${GOLD}88` : undefined }} />
              <div style={{ fontFamily: FA, fontSize: 56, color: "#fff", whiteSpace: "nowrap" }}>{String(Math.round((v as number) * q)).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d])} <span style={{ fontSize: 34, color: "#aaa" }}>{u}</span></div>
            </div>))}
        </div>); })}
      <Num T={T} at={B[12]} v="+۲۵٪" unit="گشتاورِ بیشتر، با دو سیلندرِ کمتر" y={1400} size={190} color={GOLD} />
    </>);
  } else {
    body = (<>
      <Stage T={T} t0={B[13]} n="hero_black" w={1200} push={0.07} sweep={[0.2, 2.0]} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: p(T, B[13] + 0.1, 0.3) }}>
        <div style={{ fontFamily: LAT, fontSize: 104, letterSpacing: lerp(60, 18, outE(p(T, B[13], 0.9))), color: "#fff", display: "flex", justifyContent: "center" }}>
          {"PATROL".split("").map((c, i) => <span key={i} style={{ opacity: p(T, B[13] + i * BEAT / 4, 0.12), filter: `blur(${(1 - p(T, B[13] + i * BEAT / 4, 0.2)) * 12}px)` }}>{c}</span>)}</div>
        <div style={{ fontFamily: LAT, fontSize: 30, letterSpacing: 12, color: GOLD, marginTop: 6 }}>NISSAN · Y63</div>
      </div>
      <Line T={T} at={B[13] + 2 * BEAT} y={1560} size={80}><Gold>V8</Gold> یا <Gold>V6</Gold>؟ کامنت کن 👇</Line>
      <div style={{ position: "absolute", top: 1730, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: p(T, B[14], 0.2) }}>
        <Img src={staticFile("v08/bg-logo.png")} style={{ width: 60, height: 60, borderRadius: 30 }} />
        <div style={{ fontFamily: LAT, fontSize: 26, letterSpacing: 8, color: "#fff" }}>BLACK GARAGE</div>
      </div>
    </>);
  }

  // camera shake on the drop and on each number slam; white flash on bar cuts after the drop
  const slams = [DROP, B[4], B[5], B[6], B[7], B[12], B[14]];
  const amp = slams.reduce((a, h) => a + (T >= h && T < h + 0.35 ? (h === DROP ? 26 : 14) * (1 - (T - h) / 0.35) : 0), 0);
  const n = Math.floor(T * 60), jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const cuts = [DROP, B[4], B[5], B[6], B[7], B[8], B[11], B[13], ...[3, 4, 5, 6, 7, 8, 9, 10].map(half)];
  const kick = KICKS.reduce((a, k) => a + (T >= k && T < k + 0.25 ? Math.exp(-(T - k) * 14) : 0), 0);
  let whipX = 0, whipB = 0;
  cuts.forEach((c, i) => { const dir = i % 2 ? 1 : -1;
    if (T >= c - 0.1 && T < c) { const q = (T - c + 0.1) / 0.1; whipX = dir * -260 * q * q; whipB = 22 * q; }
    if (T >= c && T < c + 0.12) { const q = 1 - (T - c) / 0.12; whipX = dir * 260 * q * q; whipB = 22 * q; } });
  const box = T < DROP ? 210 * (T < 6.85 ? 1 : 1) : 210 * (1 - outE(p(T, DROP, 0.25)));
  const streakAt = [DROP, B[14]].find((h) => T >= h && T < h + 0.6);
  const flash = cuts.reduce((a, c) => Math.max(a, T >= c && T < c + 0.12 ? (c === DROP ? 0.9 : 0.35) * (1 - (T - c) / 0.12) : 0), 0);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${jx + whipX}px, ${jy}px) scale(${1 + amp / 900 + kick * 0.022})`, filter: whipB > 0.5 ? `blur(${whipB.toFixed(1)}px)` : undefined }}>{body}</AbsoluteFill>
      {streakAt !== undefined ? <div style={{ position: "absolute", left: -200, right: -200, top: 940, height: 6, background: "linear-gradient(90deg, transparent, rgba(150,200,255,0.0) 10%, rgba(200,230,255,0.95) 50%, rgba(150,200,255,0) 90%, transparent)", boxShadow: "0 0 40px 12px rgba(120,180,255,0.55)", opacity: 1 - (T - streakAt) / 0.6, transform: `scaleX(${0.3 + (T - streakAt) * 2})` }} /> : null}
      {box > 0.5 ? <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: box, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: box, background: "#000" }} /></> : null}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 12, alignItems: "center", opacity: T > 6.85 && T < DROP ? 0 : 0.8 }}>
        <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: "#fff" }}>BLACK GARAGE</div>
      </div>
      <div style={{ position: "absolute", left: 36, right: 36, bottom: 40, fontFamily: LAT, fontSize: 13, letterSpacing: 1.5, color: "rgba(255,255,255,0.4)", textAlign: "center" }}>
        PHOTOS: PATROL Y63 LE · WIKIMEDIA COMMONS — ETHAN LLAMAS (CC BY-SA 4.0), TTTNIS & TOYGTONE (CC0) · SPECS: NISSAN MIDDLE EAST
      </div>
      {/* letterbox vignette + grain */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 110% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
      
    </AbsoluteFill>
  );
};
export const V23Look: React.FC = () => <V23Video times={V23_LOOK} />;
