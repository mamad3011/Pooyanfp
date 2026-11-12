// V19 · «۵ ماه یا ۱۰ سال؟» — Black Garage «عدد و رقم #۳». Months of minimum wage to buy the cheapest new car: Germany (Dacia
// Sandero, €12,790; €2,343/month) vs Iran (Peugeot 207 TU3, 2.65 bn toman; ~22 m toman/month). Prices of 20 Aban 1405.
// Every scene is keyed to a narration line (LINES), so the owner's Aran read only has to replace LINES (from vo.json).
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT, Red } from "../v15/Video";
import vo from "./vo.json";
import { FootageTime, Media, type FootageClip } from "../footage/footage";

export const V19_FPS = 30;
// [start, end] of each narration line — provisional until the voice arrives, then taken from vo.json
const LINES: [number, number][] = (vo as { segs?: { start: number; end: number }[] }).segs?.length
  ? (vo as { segs: { start: number; end: number }[] }).segs.map((s) => [s.start, s.end])
  : [[0, 4.75], [5.0, 8.55], [9.15, 12.35], [12.65, 17.85], [18.1, 22.9], [23.15, 28.3], [28.75, 33.55], [33.85, 37.85], [38.05, 40.4], [40.8, 44.35], [44.95, 50.95]];
export const V19_DUR = LINES[LINES.length - 1][1] + 1.0;
export const V19_FRAMES = Math.round(V19_DUR * V19_FPS);
export const V19_LOOK = LINES.flatMap(([a, b]) => [a + 0.3, (a + b) / 2, b - 0.1]);
const S = (i: number) => LINES[i][0], E = (i: number) => LINES[i][1];
// start of the k-th word of line i (0-based) from the aligned narration; fallback = line start + d
const VW = ((vo as { words?: { w: string; s: number; line: number }[] }).words ?? []);
const W = (i: number, k: number, d = 0) => { const ws = VW.filter((x) => x.line === i + 1); return ws[k] ? ws[k].s : S(i) + d; };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const grp = (n: number) => fa(Math.round(n).toLocaleString("en-US"));
const img = (n: string) => staticFile(`v19/img/${n}`);
const DE = "#2E5BFF", IR = C.red;

const Bg: React.FC<{ T: number; tint?: string }> = ({ T, tint = "rgba(227,38,44,0.10)" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${45 + Math.sin(T * 0.8) * 5}%, #1c1c21 0%, #08080a 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 35% at ${50 + Math.sin(T * 0.6) * 18}% 88%, ${tint}, transparent 70%)` }} />
    <AbsoluteFill style={{ opacity: 0.05, backgroundImage: "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 6px)" }} />
  </AbsoluteFill>
);
const Car: React.FC<{ n: string; x: number; y: number; w: number; T: number; at: number; from?: number; mirror?: boolean }> = ({ n, x, y, w, T, at, from = 1, mirror }) => {
  const k = outQ(p(T, at, 0.5));
  return <Img src={img(n)} style={{ position: "absolute", left: x - w / 2 + (1 - k) * 300 * from, top: y, width: w, opacity: k, transform: `${mirror ? "scaleX(-1) " : ""}scale(${lerp(0.94, 1, k) + 0.03 * Math.sin(T * 0.7)})`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.7))" }} />;
};
const Count: React.FC<{ T: number; at: number; dur?: number; to: number; suffix: string; y: number; size: number; color?: string; prefix?: string }> = ({ T, at, dur = 1.2, to, suffix, y, size, color = C.ink, prefix = "" }) => {
  if (T < at) return null;
  const v = to * outQ(p(T, at, dur));
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", direction: "rtl", opacity: p(T, at, 0.12) }}>
      <span style={{ fontFamily: FA, fontSize: size, color, textShadow: "0 12px 40px rgba(0,0,0,0.85)" }}>{prefix}{grp(v)}</span>
      <span style={{ fontFamily: FAB, fontSize: size * 0.42, color: C.dim, marginRight: 16 }}>{suffix}</span>
    </div>
  );
};
const Tag: React.FC<{ T: number; at: number; text: React.ReactNode; y: number; size?: number; bg?: string; color?: string }> = ({ T, at, text, y, size = 44, bg = "rgba(255,255,255,0.08)", color = C.ink }) =>
  T < at ? null : <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.15), transform: `translateY(${(1 - outQ(p(T, at, 0.3))) * 20}px)` }}>
    <span style={{ fontFamily: FAB, fontSize: size, color, background: bg, padding: "6px 26px 12px", borderRadius: 18, direction: "rtl" }}>{text}</span></div>;
const Head: React.FC<{ T: number; at: number; out?: number; y?: number; size?: number; children: React.ReactNode }> = ({ T, at, out = 999, y = 300, size = 96, children }) => {
  if (T < at || T > out + 0.2) return null;
  const k = outB(p(T, at, 0.28));
  return <div style={{ position: "absolute", top: y, left: 50, right: 50, textAlign: "center", direction: "rtl", opacity: p(T, at, 0.1) * (1 - p(T, out, 0.18)), transform: `translateY(${(1 - k) * 50}px) scale(${lerp(0.86, 1, k)})`, fontFamily: FA, fontSize: size, lineHeight: 1.2, color: C.ink, textShadow: "0 10px 40px rgba(0,0,0,0.9)" }}>{children}</div>;
};
const Flag: React.FC<{ c: string[]; y: number; T: number; at: number }> = ({ c, y, T, at }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 1080 * outQ(p(T, at, 0.5)), height: 18, display: "flex", flexDirection: "column" }}>
    {c.map((x) => <div key={x} style={{ flex: 1, background: x }} />)}
  </div>
);
// payslip card
const Slip: React.FC<{ T: number; at: number; title: string; sub: string; amount: number; unit: string; accent: string; amtAt?: number }> = ({ T, at, title, sub, amount, unit, accent, amtAt }) => {
  const k = outB(p(T, at, 0.45));
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 640, perspective: 1300, opacity: p(T, at, 0.15) }}>
      <div style={{ transform: `translateY(${(1 - k) * 160}px) rotateX(${lerp(30, 8, k)}deg) rotateZ(${lerp(-6, -2, k)}deg)`, background: "linear-gradient(180deg,#f6f3ec,#e2ddd0)", borderRadius: 26, padding: "34px 40px 46px", direction: "rtl", boxShadow: "0 40px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px dashed #b9b2a2", paddingBottom: 18 }}>
          <div style={{ fontFamily: FA, fontSize: 52, color: "#141414" }}>{title}</div>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: accent }} />
        </div>
        <div style={{ fontFamily: FAB, fontSize: 36, color: "#6b6558", marginTop: 18 }}>{sub}</div>
        <div style={{ fontFamily: FA, fontSize: 112, color: "#111", marginTop: 14 }}>{grp(amount * outQ(p(T, amtAt ?? at + 0.2, 1.0)))} <span style={{ fontSize: 46, color: "#555" }}>{unit}</span></div>
      </div>
    </div>
  );
};
// real footage background (vertical crops in public/v19/footage, Mixkit/Coverr free licence)
const clip = (n: string): FootageClip => ({ file: `v19/footage/${n}_v.mp4`, kind: "video", w: 1080, h: 1920 });
const Foot: React.FC<{ T: number; n: string; t0: number; len: number; dim?: number; grade?: "vivid" | "film" | "cool" | "warm" }> = ({ T, n, t0, len, dim = 0.45, grade = "vivid" }) => (
  <FootageTime.Provider value={T}>
    <AbsoluteFill><Media clip={clip(n)} t0={t0} len={len} w={1080} h={1920} grade={grade} push={0.08} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${dim + 0.2}) 0%, rgba(0,0,0,${dim}) 45%, rgba(0,0,0,${dim + 0.3}) 100%)` }} />
  </FootageTime.Provider>
);
// a framed real photo (Commons) that drops in, tilted, with a slow push
const Photo: React.FC<{ T: number; at: number; n: string; y: number; w: number; h: number; rot?: number; pos?: string; credit?: string }> = ({ T, at, n, y, w, h, rot = -3, pos = "50% 50%", credit }) => {
  if (T < at) return null;
  const k = outB(p(T, at, 0.45));
  return (
    <div style={{ position: "absolute", left: (1080 - w) / 2, top: y, width: w, height: h, borderRadius: 30, overflow: "hidden", opacity: p(T, at, 0.12),
      transform: `translateY(${(1 - k) * 140}px) rotate(${lerp(rot * 2.5, rot, k)}deg) scale(${lerp(0.9, 1, k)})`, boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 0 0 10px #f4f1ea" }}>
      <Img src={img(n)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + (T - at) * 0.018})` }} />
      {credit ? <div style={{ position: "absolute", right: 14, bottom: 10, fontFamily: LAT, fontSize: 14, color: "rgba(255,255,255,0.7)", textShadow: "0 1px 4px #000" }}>{credit}</div> : null}
    </div>
  );
};
// labelled month row (one cell = one month)
const Row: React.FC<{ T: number; at: number; dur: number; n: number; fill: number; color: string; y: number; label: React.ReactNode; value: React.ReactNode; size?: number }> = ({ T, at, dur, n, fill, color, y, label, value, size = 44 }) => {
  if (T < at - 0.05) return null;
  const done = fill * p(T, at, dur);
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, direction: "rtl", opacity: p(T, at, 0.15), transform: `translateX(${(1 - outQ(p(T, at, 0.35))) * -80}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
        <span style={{ fontFamily: FAB, fontSize: 40, color: C.ink }}>{label}</span>
        <span style={{ fontFamily: FA, fontSize: 74, color, opacity: p(T, at + dur - 0.2, 0.2) }}>{value}</span>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {Array.from({ length: n }).map((_, i) => { const f = clamp(done - i);
          return <div key={i} style={{ width: size, height: size, borderRadius: 7, background: "#1b1b20", border: "2px solid #2b2b33", overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${f * 100}%`, background: color, boxShadow: f > 0 ? `0 0 12px ${color}` : undefined }} /></div>; })}
      </div>
    </div>
  );
};
const US = "#3FA9F5", AE = "#19B36B";
// month grid: n cells (cols per row), filled over [at, at+dur]; labels per row (years)
const Months: React.FC<{ T: number; at: number; dur: number; n: number; cols: number; color: string; top: number; size: number; years?: boolean; fill?: number }> = ({ T, at, dur, n, cols, color, top, size, years, fill = n }) => {
  const done = fill * p(T, at, dur);
  const rows = Math.ceil(n / cols);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: "flex", gap: 8, direction: "rtl", alignItems: "center" }}>
          {years ? <div style={{ width: 120, fontFamily: FAB, fontSize: 30, color: done > r * cols ? C.ink : "#444" }}>{fa(1405 + r)}</div> : null}
          {Array.from({ length: cols }).map((__, c) => { const i = r * cols + c; if (i >= n) return null; const f = clamp(done - i);
            return <div key={c} style={{ width: size, height: size, borderRadius: 8, background: "#1b1b20", border: "2px solid #2b2b33", overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${f * 100}%`, background: color, boxShadow: f > 0 ? `0 0 14px ${color}` : undefined }} /></div>; })}
        </div>
      ))}
    </div>
  );
};

export const V19Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V19_FPS;
  const starts = [0, S(2), S(3), S(4), S(5), S(6), S(7), S(8), S(9) - 0.3, S(10), S(11) - 0.3, S(12), S(13) - 0.2, S(14) - 0.15, S(15)];
  let scene = 0; for (let i = 1; i < starts.length; i++) if (T >= starts[i] - (i === 1 ? 0.05 : 0)) scene = i;
  const sceneStart = starts[scene];
  const e = T - sceneStart;
  const tx = scene > 0 ? (1 - outQ(clamp(e / 0.22))) * (scene % 2 ? 700 : -700) : 0;
  const blur = scene > 0 ? (1 - outQ(clamp(e / 0.2))) * 26 : 0;
  const hits = [W(1, 6), S(5) + 1.2, E(5) - 0.3, W(8, 1), W(13, 5, 2.9), W(14, 12, 5.6)];
  const amp = hits.reduce((a, h) => a + (T >= h && T < h + 0.3 ? 20 * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;

  let body: React.ReactNode = null;
  if (scene === 0) {
    // the split: Germany on top, Iran below
    body = (<>
      <Bg T={T} tint="rgba(46,91,255,0.10)" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 960, background: "linear-gradient(180deg, rgba(46,91,255,0.12), transparent)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 960, background: `linear-gradient(0deg, rgba(227,38,44,${0.14 * p(T, S(1), 0.4)}), transparent)` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 958, height: 4, background: "rgba(255,255,255,0.25)" }} />
      <Flag c={["#111", "#DD0000", "#FFCE00"]} y={250} T={T} at={0.1} />
      <Tag T={T} at={0.1} text="🇩🇪 کارگرِ آلمانی" y={290} size={46} />
      <Car n="sandero_cut.png" x={540} y={420} w={640} T={T} at={0.2} />
      <Head T={T} at={0.15} y={820} size={86}>با <span style={{ color: "#7EA0FF" }}>۵ ماه</span> حقوق</Head>
      {T >= S(1) - 0.1 ? (<>
        <Flag c={["#239F40", "#FFFFFF", "#DA0000"]} y={990} T={T} at={S(1)} />
        <Tag T={T} at={S(1)} text="🇮🇷 کارگرِ ایرانی" y={1030} size={46} />
        <Car n="p207_cut.png" x={540} y={1170} w={760} T={T} at={S(1) + 0.1} from={-1} />
        <Head T={T} at={W(1, 6) - 0.05} y={1520} size={130}><Red>۱۰ سال</Red></Head>
      </>) : null}
    </>);
  } else if (scene === 1) {
    body = (<>
      <Bg T={T} />
      <Head T={T} at={S(2)} y={360} size={92}>باور نمی‌کنی؟</Head>
      <Head T={T} at={W(2, 2) - 0.05} y={520} size={70}>بیا <Red>عددها</Red> رو ببینیم 🧾</Head>
      {/* calculator */}
      <div style={{ position: "absolute", left: 300, top: 820, width: 480, height: 640, borderRadius: 40, background: "#18181c", border: "3px solid #2c2c33", transform: `rotate(${lerp(-8, -3, outQ(p(T, S(2), 0.5)))}deg) scale(${outB(p(T, S(2) + 0.2, 0.4))})`, boxShadow: "0 40px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ margin: 30, height: 130, borderRadius: 18, background: "#0d1310", fontFamily: LAT, fontSize: 84, color: "#9cf5c2", textAlign: "right", padding: "18px 26px" }}>{Math.floor(random(`c${Math.floor(T * 12)}`) * 99999)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, margin: "0 30px" }}>{Array.from({ length: 16 }).map((_, i) => <div key={i} style={{ height: 82, borderRadius: 16, background: i % 4 === 3 ? C.red : "#26262c" }} />)}</div>
      </div>
    </>);
  } else if (scene === 2) {
    body = (<>
      <Bg T={T} />
      <Flag c={["#239F40", "#FFFFFF", "#DA0000"]} y={250} T={T} at={S(3)} />
      <Tag T={T} at={S(3)} text="ارزون‌ترین ۲۰۷ · قیمتِ بازار · ۲۰ آبان ۱۴۰۵" y={290} size={40} />
      <Car n="p207_cut.png" x={540} y={560} w={980} T={T} at={S(3)} from={-1} />
      <Count T={T} at={W(3, 5, 2.6) - 0.1} dur={Math.max(1.2, E(3) - W(3, 5, 2.6) - 0.2)} to={2650000000} suffix="تومان" y={1180} size={104} />
    </>);
  } else if (scene === 3) {
    body = (<><Bg T={T} />
      <Head T={T} at={S(4)} y={330} size={84}>حقوقِ یه کارگر 🇮🇷</Head>
      <Slip T={T} at={S(4) + 0.2} title="فیشِ حقوق · ۱۴۰۵" sub="حداقل دستمزد + همه‌ی مزایا" amount={22000000} unit="تومان" accent={IR} amtAt={W(4, 8, 3.4) - 0.1} />
    </>);
  } else if (scene === 4) {
    const fin = T > E(5) - 0.35;
    body = (<><Bg T={T} />
      <Head T={T} at={S(5)} y={210} size={76}>{fin ? <><Red>۱۲۰ ماه</Red> = ۱۰ سال</> : <>هر خونه = یه ماه حقوق</>}</Head>
      <Months T={T} at={S(5) + 0.3} dur={E(5) - S(5) - 0.6} n={120} cols={12} color={IR} top={420} size={58} years />
      <Tag T={T} at={S(5) + 1.5} text="بدونِ خرج کردنِ یه ریال 😶" y={1650} size={48} bg="rgba(227,38,44,0.25)" />
    </>);
  } else if (scene === 5) {
    body = (<><Bg T={T} tint="rgba(46,91,255,0.14)" />
      <Flag c={["#111", "#DD0000", "#FFCE00"]} y={250} T={T} at={S(6)} />
      <Tag T={T} at={S(6)} text="ارزون‌ترین ماشینِ صفرِ آلمان · ۲۰۲۶" y={290} size={40} />
      <Car n="sandero_cut.png" x={540} y={470} w={860} T={T} at={S(6)} />
      <Count T={T} at={W(6, 7, 3.5) - 0.1} dur={Math.max(1.0, E(6) - W(6, 7, 3.5) - 0.2)} to={12790} suffix="یورو" y={1240} size={120} color="#9FB6FF" />
      <Tag T={T} at={W(6, 5, 2.6) - 0.05} text="داچیا ساندرو" y={1420} size={42} />
    </>);
  } else if (scene === 6) {
    body = (<><Bg T={T} tint="rgba(46,91,255,0.14)" />
      <Head T={T} at={S(7)} y={330} size={84}>حقوقِ یه کارگر 🇩🇪</Head>
      <Slip T={T} at={S(7) + 0.2} title="Lohnabrechnung · 2026" sub="حداقل دستمزد (ناخالص، تمام‌وقت)" amount={2343} unit="یورو" accent={DE} amtAt={W(7, 5, 2.4) - 0.1} />
    </>);
  } else if (scene === 7) {
    body = (<><Bg T={T} tint="rgba(46,91,255,0.16)" />
      <Months T={T} at={S(8) + 0.1} dur={Math.max(0.8, W(8, 1, 0.6) - S(8) + 0.3)} n={6} cols={6} color="#5B82FF" top={760} size={130} fill={5.5} />
      <Head T={T} at={W(8, 1, 0.6) - 0.05} y={1060} size={150}><span style={{ color: "#9FB6FF" }}>۵.۵ ماه</span></Head>
    </>);
  } else if (scene === 8) {
    // USA: real NYC street → «آمریکا چی؟» → Venue photo + price
    const card = W(9, 2, 1.1) - 0.1;
    body = (<>
      <Foot T={T} n="usa1" t0={S(9) - 0.3} len={E(9) - S(9) + 0.6} dim={T < card ? 0.3 : 0.62} />
      <Flag c={["#B22234", "#FFFFFF", "#3C3B6E"]} y={250} T={T} at={S(9) - 0.2} />
      <Head T={T} at={S(9) - 0.15} out={card - 0.1} y={760} size={150}>🇺🇸 آمریکا چی؟</Head>
      <Tag T={T} at={card} text="ارزون‌ترین ماشینِ صفرِ آمریکا · ۲۰۲۶" y={290} size={40} />
      <Photo T={T} at={card} n="venue.jpg" y={420} w={900} h={700} rot={-3} pos="55% 60%" />
      <Tag T={T} at={W(9, 5, 2.7) - 0.05} text="هیوندای ونیو" y={1190} size={46} />
      <Count T={T} at={W(9, 7, 3.9) - 0.1} dur={Math.max(1.0, E(9) - W(9, 7, 3.9) - 0.15)} to={22150} prefix="$" suffix="دلار" y={1300} size={130} color="#8FD0FF" />
      <Tag T={T} at={E(9) - 0.4} text="با هزینه‌ی تحویل · بدونِ مالیات" y={1490} size={34} bg="rgba(0,0,0,0.35)" color="rgba(244,241,234,0.8)" />
    </>);
  } else if (scene === 9) {
    // USA: federal minimum vs California, in months
    body = (<>
      <Foot T={T} n="usa2" t0={S(10)} len={E(10) - S(10) + 0.4} dim={0.7} grade="cool" />
      <Head T={T} at={S(10)} y={300} size={76}>حقوقِ یه کارگر 🇺🇸</Head>
      <Row T={T} at={S(10) + 0.2} dur={Math.max(1.2, W(10, 6, 3.0) - S(10))} n={18} fill={17.6} color={US} y={560} size={46}
        label={<>حداقلِ فدرال · ۷.۲۵$ ساعتی</>} value={<>حدود ۱۷ ماه</>} />
      <Row T={T} at={W(10, 9, 3.8) - 0.1} dur={Math.max(0.9, W(10, 11, 5.0) - W(10, 9, 3.8) + 0.3)} n={18} fill={7.6} color="#FFC94A" y={900} size={46}
        label={<>کالیفرنیا · ۱۶.۹۰$ ساعتی</>} value={<>حدود ۸ ماه</>} />
      <Tag T={T} at={W(10, 7, 3.4)} text="۳۰ ایالت حداقل حقوقِ بالاتر از فدرال دارن" y={1300} size={38} bg="rgba(63,169,245,0.18)" />
    </>);
  } else if (scene === 10) {
    // Dubai: real skyline → «دبی؟» → Pegas photo + price
    const card = W(11, 1, 0.9) - 0.1;
    body = (<>
      <Foot T={T} n="dubai1" t0={S(11) - 0.3} len={E(11) - S(11) + 0.6} dim={T < card ? 0.25 : 0.62} grade="warm" />
      <Flag c={["#00732F", "#FFFFFF", "#000000"]} y={250} T={T} at={S(11) - 0.2} />
      <Head T={T} at={S(11) - 0.15} out={card - 0.1} y={760} size={170}>🇦🇪 دبی؟</Head>
      <Tag T={T} at={card} text="ارزون‌ترین سدانِ صفر · امارات ۲۰۲۶" y={290} size={40} />
      <Photo T={T} at={card} n="pegas.jpg" y={420} w={900} h={700} rot={3} pos="60% 55%" />
      <Tag T={T} at={card + 0.25} text="کیا پگاس" y={1190} size={46} />
      <Count T={T} at={W(11, 3, 1.8) - 0.1} dur={Math.max(1.0, E(11) - W(11, 3, 1.8) - 0.15)} to={50000} suffix="درهم" y={1300} size={130} color="#7FE3AE" />
      <Tag T={T} at={E(11) - 0.4} text="قیمتِ نمایندگی‌ها: ۴۶ تا ۵۳ هزار" y={1490} size={34} bg="rgba(0,0,0,0.35)" color="rgba(244,241,234,0.8)" />
    </>);
  } else if (scene === 11) {
    // Emirati minimum wage → ~8 months
    const sw = W(12, 7, 2.9) - 0.1;
    body = (<><Bg T={T} tint="rgba(25,179,107,0.14)" />
      <Head T={T} at={S(12)} y={330} size={84}>حقوقِ یه اماراتی 🇦🇪</Head>
      {T < sw + 0.2 ? <div style={{ opacity: 1 - p(T, sw, 0.2) }}><Slip T={T} at={S(12) + 0.2} title="عقدِ کار · ۲۰۲۶" sub="حداقل حقوق · فقط شهروندانِ اماراتی" amount={6000} unit="درهم" accent={AE} amtAt={W(12, 4, 1.8) - 0.45} /></div> : null}
      {T >= sw ? (<>
        <Months T={T} at={sw + 0.1} dur={Math.max(0.8, E(12) - sw - 0.2)} n={9} cols={9} color={AE} top={820} size={96} fill={8.3} />
        <Head T={T} at={W(12, 9, 4.0) - 0.05} y={1020} size={150}><span style={{ color: "#7FE3AE" }}>حدودِ ۸ ماه</span></Head>
      </>) : null}
    </>);
  } else if (scene === 12) {
    // the twist: foreign workers in Dubai have no minimum wage
    const no = W(13, 5, 2.9) - 0.05;
    body = (<>
      <Foot T={T} n={T < no ? "work2" : "work1"} t0={T < no ? S(13) - 0.2 : no} len={T < no ? no - S(13) + 0.2 : E(13) - no + 0.6} dim={0.5} grade="film" />
      <Head T={T} at={S(13)} y={330} size={92}>ولی کارگرِ <Red>خارجی</Red></Head>
      <Head T={T} at={W(13, 3, 1.6) - 0.05} y={460} size={78}>تو دبی…</Head>
      {T >= no ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 880, transform: `rotate(-6deg) scale(${lerp(1.8, 1, outQ(p(T, no, 0.18)))})`, opacity: p(T, no, 0.08) }}>
          <div style={{ border: `12px solid ${C.red}`, borderRadius: 28, padding: "24px 20px 36px", textAlign: "center", direction: "rtl", background: "rgba(0,0,0,0.35)" }}>
            <div style={{ fontFamily: FAB, fontSize: 52, color: "#f4f1ea" }}>حداقلِ حقوق</div>
            <div style={{ fontFamily: FA, fontSize: 170, color: C.red, lineHeight: 1.05 }}>نداره</div>
          </div>
        </div>) : null}
      <Tag T={T} at={no + 0.9} text="حداقل حقوق در امارات فقط برای اماراتی‌هاست" y={1420} size={38} bg="rgba(227,38,44,0.3)" />
    </>);
  } else if (scene === 13) {
    // verdict: Germany 5.5 · USA ≤17.6 · UAE ~8 · Iran 120 (runs off the screen)
    const u = 30; // px per month
    const bars: { at: number; m: number; c: string; f: string; l: string }[] = [
      { at: S(14) - 0.1, m: 5.5, c: "#5B82FF", f: "🇩🇪", l: "۵.۵ ماه" },
      { at: W(14, 5, 1.8) - 0.1, m: 17.6, c: US, f: "🇺🇸", l: "۸ تا ۱۷ ماه" },
      { at: W(14, 7, 2.4) - 0.1, m: 8.3, c: AE, f: "🇦🇪", l: "حدود ۸ ماه" },
      { at: W(14, 12, 5.6) - 0.05, m: 120, c: C.red, f: "🇮🇷", l: "۱۰ سال" },
    ];
    body = (<><Bg T={T} />
      <Head T={T} at={W(14, 8, 3.0) - 0.05} out={W(14, 11, 4.9) - 0.15} y={300} size={86}>زیرِ <span style={{ color: "#8FD0FF" }}>دو سال</span>…</Head>
      <Head T={T} at={W(14, 11, 4.9) - 0.05} y={300} size={110}>ایران؟</Head>
      {bars.map((b, i) => { const k = outQ(p(T, b.at, i === 3 ? 1.6 : 0.6)); const x = 70 + i * 245;
        return (<React.Fragment key={b.f}>
          <div style={{ position: "absolute", left: x, bottom: 330, width: 200, height: b.m * u * k, background: i === 3 ? `linear-gradient(0deg, ${C.red}, #ff6a6a)` : b.c, borderRadius: "16px 16px 0 0", boxShadow: `0 0 30px ${b.c}88`, opacity: p(T, b.at, 0.1) }} />
          <div style={{ position: "absolute", left: x - 20, width: 240, bottom: 200, textAlign: "center", direction: "rtl", opacity: p(T, b.at, 0.2) }}>
            <div style={{ fontSize: 54 }}>{b.f}</div>
            <div style={{ fontFamily: FA, fontSize: i === 3 ? 58 : 40, color: i === 3 ? C.red : C.ink }}>{b.l}</div>
          </div>
        </React.Fragment>); })}
    </>);
  } else {
    body = (<><Bg T={T} />
      <Car n="p207_cut.png" x={540} y={1050} w={900} T={T} at={S(15)} from={-1} />
      <Head T={T} at={S(15) + 0.2} y={320} size={88}>تو <Red>چند سال</Red> طول می‌کشه</Head>
      <Head T={T} at={S(15) + 0.6} y={460} size={88}>ماشین‌دار شی؟ 👇</Head>
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, direction: "rtl" }}>
        {["۵ سال", "۱۰ سال", "هیچ‌وقت 😅"].map((c, i) => <span key={c} style={{ fontFamily: FA, fontSize: 52, color: C.ink, background: "rgba(255,255,255,0.08)", border: "3px solid rgba(255,255,255,0.3)", borderRadius: 36, padding: "8px 30px 16px", transform: `scale(${outB(p(T, S(15) + 1.0 + i * 0.2, 0.3))})` }}>{c}</span>)}
      </div>
      <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p(T, S(15) + 1.5, 0.3) }}>
        <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
        <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.ink }}>BLACK GARAGE</div>
      </div>
    </>);
  }
  return (
    <AbsoluteFill style={{ background: "#08080a", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px)`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}>{body}</AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.8 }}>
        <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
        <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>عدد و رقم #۳</div>
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 56, fontFamily: LAT, fontSize: 14, letterSpacing: 2, color: "rgba(244,241,234,0.38)" }}>PRICES: 20 ABAN 1405 / NOV 2026 · PHOTOS: WIKIMEDIA COMMONS (CC0 / PD / CC BY-SA 4.0 ETHAN LLAMAS) · FOOTAGE: MIXKIT · COVERR</div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 58%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V19Look: React.FC = () => <V19Video times={V19_LOOK} />;
