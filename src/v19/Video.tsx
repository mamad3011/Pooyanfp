// V19 · «۵ ماه یا ۱۰ سال؟» — Black Garage «عدد و رقم #۳». Months of minimum wage to buy the cheapest new car: Germany (Dacia
// Sandero, €12,790; €2,343/month) vs Iran (Peugeot 207 TU3, 2.65 bn toman; ~22 m toman/month). Prices of 20 Aban 1405.
// Every scene is keyed to a narration line (LINES), so the owner's Aran read only has to replace LINES (from vo.json).
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT, Red } from "../v15/Video";
import vo from "./vo.json";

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
  const scene = T < S(2) - 0.05 ? 0 : T < S(3) ? 1 : T < S(4) ? 2 : T < S(5) ? 3 : T < S(6) ? 4 : T < S(7) ? 5 : T < S(8) ? 6 : T < S(9) ? 7 : T < S(10) ? 8 : 9;
  const sceneStart = [0, S(2), S(3), S(4), S(5), S(6), S(7), S(8), S(9), S(10)][scene];
  const e = T - sceneStart;
  const tx = scene > 0 ? (1 - outQ(clamp(e / 0.22))) * (scene % 2 ? 700 : -700) : 0;
  const blur = scene > 0 ? (1 - outQ(clamp(e / 0.2))) * 26 : 0;
  const hits = [W(1, 6), S(5) + 1.2, E(5) - 0.3, W(8, 1), W(9, 6)];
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
    // the two bars: Germany 5.5 vs Iran 120 (Iran runs off the screen)
    const g = outQ(p(T, S(9) + 0.2, 0.6)), r = outQ(p(T, W(9, 4, 2.0) - 0.1, 1.8));
    const unit = 9; // px per month
    body = (<><Bg T={T} />
      <div style={{ position: "absolute", left: 230, bottom: 380, width: 220, height: 5.5 * unit * 6 * g, background: "#5B82FF", borderRadius: "18px 18px 0 0", boxShadow: "0 0 30px rgba(91,130,255,0.6)" }} />
      <div style={{ position: "absolute", left: 630, bottom: 380, width: 220, height: 120 * unit * 6 * r, background: `linear-gradient(0deg, ${C.red}, #ff6a6a)`, borderRadius: "18px 18px 0 0", boxShadow: "0 0 40px rgba(227,38,44,0.6)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "space-around", direction: "rtl", fontFamily: FA, fontSize: 64 }}>
        <span style={{ color: C.ink }}>🇮🇷 <Red>۱۰ سال</Red></span><span style={{ color: C.ink }}>🇩🇪 <span style={{ color: "#9FB6FF" }}>۵.۵ ماه</span></span>
      </div>
      <Head T={T} at={S(9) + 0.3} y={230} size={80}>۵.۵ ماه… در برابرِ <Red>۱۰ سال</Red></Head>
    </>);
  } else {
    body = (<><Bg T={T} />
      <Car n="p207_cut.png" x={540} y={1050} w={900} T={T} at={S(10)} from={-1} />
      <Head T={T} at={S(10) + 0.2} y={320} size={88}>تو <Red>چند سال</Red> طول می‌کشه</Head>
      <Head T={T} at={S(10) + 0.6} y={460} size={88}>ماشین‌دار شی؟ 👇</Head>
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, direction: "rtl" }}>
        {["۵ سال", "۱۰ سال", "هیچ‌وقت 😅"].map((c, i) => <span key={c} style={{ fontFamily: FA, fontSize: 52, color: C.ink, background: "rgba(255,255,255,0.08)", border: "3px solid rgba(255,255,255,0.3)", borderRadius: 36, padding: "8px 30px 16px", transform: `scale(${outB(p(T, S(10) + 1.0 + i * 0.2, 0.3))})` }}>{c}</span>)}
      </div>
      <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p(T, S(10) + 1.5, 0.3) }}>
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
      <div style={{ position: "absolute", left: 40, bottom: 56, fontFamily: LAT, fontSize: 14, letterSpacing: 2, color: "rgba(244,241,234,0.38)" }}>PRICES: 20 ABAN 1405 / NOV 2026 · PHOTOS: WIKIMEDIA COMMONS (CC0)</div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 58%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V19Look: React.FC = () => <V19Video times={V19_LOOK} />;
