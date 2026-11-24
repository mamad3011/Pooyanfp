// V40B · full reel «اشتباهِ رایج #۲ — تند برونی، زودتر نمی‌رسی»: 2D explainer motion graphics (~70%) + real free footage (~30%),
// on the reference reel's narration (permission via the owner). Scenes keyed to src/v40b/lines.ts.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { FA, FAB, LAT } from "../v15/Video";
import { BG, CarTop, INK, RED, Tag, YEL, fa, route } from "./Hook";
import { FlatGauge, V40BHook2 } from "./Hook2";
import { Big, BrakeBars, BrakeTop, FlatClock, GRN, Hyper, Options, Real, Stamp2, Strip, clamp, inOut, lerp, outB, outQ, p } from "./Kit";
import { END_DUR, HI_R, HI_Y, LINES, VO_END } from "./lines";

export const V40B_FPS = 30;
export const V40B_DUR = VO_END + END_DUR;
export const V40B_FRAMES = Math.round(V40B_DUR * V40B_FPS);

const Ground2: React.FC<{ f: number }> = ({ f }) => (<>
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1b161b 0%, #0b0a0d 75%)" }} />
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.2, mixBlendMode: "overlay" }}>
    <filter id="g2t"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={4} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#g2t)" />
  </svg>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
    <filter id="g2g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 40} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#g2g)" />
  </svg>
</>);
const Kicker: React.FC<{ T: number; at: number; text: string }> = ({ T, at, text }) => T < at ? null :
  <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, at, 0.08) }}>
    <span style={{ fontFamily: FAB, fontSize: 40, color: "#fff", background: RED, padding: "4px 24px 10px", direction: "rtl", transform: `translateY(${(1 - outQ(p(T, at, 0.3))) * -40}px)`, display: "inline-block" }}>{text}</span></div>;

// ── scenes
type Sc = { a: number; b: number; real?: boolean; r: (T: number, f: number) => React.ReactNode };
const SC: Sc[] = [
  { a: 0, b: 3.3, r: (T) => <V40BHook2 t={T} noCap /> },
  { a: 3.3, b: 5.54, real: true, r: (T) => (<>
    <Real T={T} n="tunnel" t0={3.3} len={2.6} from={25.5} zoom={1.15} rate={1.2} />
    <Big T={T} at={4.02} y={560} size={120}>چقدر <span style={{ color: YEL }}>زودتر</span><br />می‌رسی؟</Big>
    <Tag T={T} at={3.4} x={540} y={420} bg={YEL} size={70}>۱۲۰ کیلومتر بر ساعت</Tag>
  </>) },
  { a: 5.54, b: 10.08, r: (T, f) => { // the 50-km race on the map; «فقط ۵ دقیقه»
    const ty = clamp(inOut(p(T, 5.6, 1.9))), tw = clamp(inOut(p(T, 5.6, 1.9 * 1.2))); const [yx, yy, ya] = route(ty, 15), [wx, wy, wa] = route(tw, -15);
    return (<>
      <Ground2 f={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{(() => { let d = ""; for (let i = 0; i <= 160; i++) { const q = route(i / 160); d += `${i ? "L" : "M"}${q[0]} ${q[1]}`; } let dd = ""; for (let i = 0; i <= 160; i++) { const q = route((i / 160) * Math.max(0.001, ty)); dd += `${i ? "L" : "M"}${q[0]} ${q[1]}`; }
        return <><path d={d} stroke="#26252b" strokeWidth={66} fill="none" strokeLinecap="round" /><path d={dd} stroke={YEL} strokeWidth={12} fill="none" opacity={0.9} /><path d={d} stroke="rgba(255,255,255,0.8)" strokeWidth={4} fill="none" strokeDasharray="20 18" /></>; })()}</svg>
      <div style={{ position: "absolute", left: wx, top: wy, transform: `translate(-50%,-50%) rotate(${wa}deg)` }}><CarTop color="#fff" w={58} /></div>
      <div style={{ position: "absolute", left: yx, top: yy, transform: `translate(-50%,-50%) rotate(${ya}deg)` }}><CarTop color={YEL} w={58} /></div>
      <Kicker T={T} at={5.6} text="یه مسیر ۵۰ کیلومتری" />
      <div style={{ position: "absolute", top: 330, left: 60, right: 60, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
        {[["با ۱۲۰", ty * 25, YEL, ty >= 1], ["با ۱۰۰", tw * 30, "#fff", tw >= 1]].map(([l, m, c, done], i) => <div key={i} style={{ background: "rgba(0,0,0,0.7)", border: `3px solid ${done ? GRN : "rgba(255,255,255,0.25)"}`, padding: "4px 26px 12px", textAlign: "center" }}>
          <div style={{ fontFamily: FAB, fontSize: 30, color: "rgba(255,255,255,0.75)" }}>{l as string}</div>
          <div style={{ fontFamily: FA, fontSize: 84, color: done ? GRN : (c as string), lineHeight: 1.1 }}>{fa(`${String(Math.floor(m as number)).padStart(2, "0")}:00`)}</div>
          <div style={{ fontFamily: FAB, fontSize: 26, color: "rgba(255,255,255,0.6)" }}>دقیقه</div></div>)}
      </div>
      <Stamp2 T={T} at={7.25} y={760} size={130}>فقط ۵ دقیقه!</Stamp2>
      {T >= 8.48 ? <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${outB(p(T, 8.48, 0.3))})` }}><FlatClock size={360} min={25 + 5 * outQ(p(T, 8.6, 0.8))} wedge={5 * outQ(p(T, 8.6, 0.8))} /></div> : null}
    </>); } },
  { a: 10.08, b: 11.84, real: true, r: (T) => (<><Real T={T} n="nightcurve" t0={10.08} len={1.9} from={4} focus={[0.62, 0.5]} zoom={1.2} /><Tag T={T} at={10.2} x={540} y={520} size={80}>پیچ‌وخم 〰️</Tag></>) },
  { a: 11.84, b: 13.84, real: true, r: (T) => (<><Real T={T} n="jam" t0={11.84} len={2.1} from={2} zoom={1.1} /><Tag T={T} at={11.95} x={540} y={520} size={80} rot={3}>نقاط شهری 🚦</Tag></>) },
  { a: 13.84, b: 15.6, real: true, r: (T) => (<><Real T={T} n="dronecity" t0={13.84} len={1.9} from={5.5} zoom={1.15} red={0.3} /><Stamp2 T={T} at={14.6} y={700} size={100}>حتی کمتر ↓</Stamp2></>) },
  { a: 15.6, b: 17.0, real: true, r: (T) => (<><Real T={T} n="bokeh" t0={15.6} len={1.5} from={4} red={0.35} /><Big T={T} at={15.62} y={560} size={330} color={RED} stroke>؟</Big><Big T={T} at={15.75} y={1060} size={90}>یه سؤال جالب!</Big></>) },
  { a: 17.0, b: 20.45, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={17.0} text="توی یه مسیر مشخص" />
    <Big T={T} at={18.5} y={560} size={104}>کدوم بیشتر<br />زمان رو <span style={{ color: YEL }}>ذخیره</span> می‌کنه؟</Big>
    <div style={{ position: "absolute", top: 960, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `rotate(${Math.sin(T * 2) * 6}deg)` }}><FlatClock size={300} min={T * 40} /></div></>) },
  { a: 20.45, b: 27.44, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={20.5} text="سرعتت رو از … به … برسونی" /><Options T={T} at={20.58} y={520} vote={24.44} wrong={26.68} /></>) },
  { a: 27.44, b: 29.18, real: true, r: (T) => (<><Real T={T} n="nightflow" t0={27.44} len={1.9} from={9} red={0.35} /><Tag T={T} at={27.55} x={540} y={760} size={76}>🧠 یه خطای ذهنی شناخته‌شده</Tag></>) },
  { a: 29.18, b: 33.36, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={29.2} text="اسمش:" />
    <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${outB(p(T, 29.2, 0.35))})` }}><FlatClock size={520} min={T * 25} /></div>
    <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontWeight: 900, lineHeight: 1.0, letterSpacing: 2, textShadow: "0 12px 40px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 96, color: "#fff", opacity: p(T, 29.4, 0.1) }}>TIME</div><div style={{ fontSize: 96, color: "#fff", opacity: p(T, 29.6, 0.1) }}>SAVING</div>
      <div style={{ fontSize: 150, color: RED, opacity: p(T, 29.9, 0.1), transform: `scale(${lerp(1.8, 1, outQ(p(T, 29.9, 0.2)))})` }}>BIAS</div></div>
    <Tag T={T} at={31.1} x={540} y={1040} size={62}>«خطای تخمینِ صرفه‌جویی در زمان»</Tag>
    <div style={{ position: "absolute", top: 1130, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 24, color: "rgba(255,255,255,0.5)", opacity: p(T, 31.5, 0.3) }}>Svenson, 2008 · Acta Psychologica</div></>) },
  { a: 33.36, b: 35.0, real: true, r: (T) => (<><Real T={T} n="motorway" t0={33.36} len={1.8} from={1} red={0.2} /><Tag T={T} at={33.45} x={540} y={700} size={76} bg={YEL}>یه مثال ساده 👇</Tag></>) },
  { a: 35.0, b: 44.4, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={35.0} text="فقط ۱ کیلومتر 🏁" />
    <Strip T={T} lanes={[{ kmh: 40, at: 36.4, color: "#ffffff" }, { kmh: 50, at: 39.8, color: GRN }]} dur={1.6} />
    <Stamp2 T={T} at={42.7} y={900} size={110} color={GRN}>۱۸ ثانیه جلو ✅</Stamp2></>) },
  { a: 44.4, b: 47.22, real: true, r: (T) => (<><Real T={T} n="fastmotion" t0={44.4} len={3} from={1} zoom={1.2} /><Big T={T} at={44.5} y={600} size={150} stroke>{fa(80)} <span style={{ color: YEL }}>←</span> {fa(130)}؟</Big></>) },
  { a: 47.22, b: 51.26, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={47.22} text="همون ۱ کیلومتر" />
    <Strip T={T} lanes={[{ kmh: 80, at: 47.3, color: "#ffffff" }, { kmh: 130, at: 47.3, color: RED }]} dur={1.2} />
    <Stamp2 T={T} at={48.4} y={900} size={110}>فقط ~۱۷ ثانیه!</Stamp2></>) },
  { a: 51.26, b: 54.98, real: true, r: (T) => (<><Real T={T} n="dronecity" t0={51.26} len={3.9} from={0.5} red={0.45} zoom={1.25} />
    <div style={{ position: "absolute", top: 640, left: 40, right: 40, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, direction: "rtl", fontFamily: FA, fontSize: 108, color: "#fff", textShadow: "0 12px 40px rgba(0,0,0,0.9)" }}>
      {[["زمان", 52.3, "#fff"], ["=", 52.6, YEL], ["مسافت", 52.9, "#fff"], ["÷", 53.8, YEL], ["سرعت", 54.1, RED]].map(([w, at, c], i) => <span key={i} style={{ color: c as string, opacity: p(T, at as number, 0.06), transform: `translateY(${(1 - outQ(p(T, at as number, 0.25))) * 60}px)`, display: "inline-block" }}>{w as string}</span>)}
    </div></>) },
  { a: 54.98, b: 61.26, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={55.0} text="منحنی هذلولی 📉" /><Hyper T={T} at={55.6} y={560} ball={58.3} />
    <Tag T={T} at={59.9} x={300} y={520} size={46} rot={-3}>اولش: افت سریع</Tag></>) },
  { a: 61.26, b: 64.78, real: true, r: (T) => (<><Real T={T} n="nightflow" t0={61.26} len={3.6} from={16} zoom={1.2} />
    <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 100, lineHeight: 1.3, textShadow: "0 12px 40px rgba(0,0,0,0.9)" }}>
      <div style={{ color: "#fff", opacity: p(T, 61.3, 0.1) }}>سرعت <span style={{ color: RED }}>↑</span></div>
      <div style={{ color: "#fff", opacity: p(T, 62.9, 0.1) }}>زمانِ ذخیره <span style={{ color: YEL }}>↓↓</span></div></div></>) },
  { a: 64.78, b: 72.16, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={64.8} text="هر ۱۰ کیلومتر بعدی" /><Hyper T={T} at={64.0} y={560} deltas={65.8} />
    <Tag T={T} at={70.4} x={540} y={1400} size={52} rot={2}>کمتر و کمتر… ⬇️</Tag></>) },
  { a: 72.16, b: 74.32, real: true, r: (T) => (<><Real T={T} n="motorway" t0={72.16} len={2.3} from={4.5} red={0.25} /><Big T={T} at={72.2} y={640} size={110}>یه نکته‌ی <span style={{ color: YEL }}>جالب</span> دیگه!</Big></>) },
  { a: 74.32, b: 84.0, r: (T, f) => { // round trip 60 there / 40 back → average 48
    const go = clamp(inOut(p(T, 74.4, 1.6))), back = clamp(inOut(p(T, 76.1, 2.4))); const x = 180 + 720 * (T < 76.1 ? go : 1 - back);
    const g = T < 81.6 ? lerp(0, 50, outQ(p(T, 78.0, 0.8))) : lerp(50, 48, outQ(p(T, 81.6, 0.5)));
    return (<><Ground2 f={f} /><Kicker T={T} at={74.4} text="رفت و برگشت" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><rect x={120} y={1180} width={840} height={80} fill="#26252b" /><line x1={140} y1={1220} x2={940} y2={1220} stroke="rgba(255,255,255,0.7)" strokeWidth={4} strokeDasharray="22 18" />
        <circle cx={160} cy={1220} r={20} fill="#fff" /><circle cx={920} cy={1220} r={20} fill={RED} stroke="#fff" strokeWidth={4} /></svg>
      <div style={{ position: "absolute", left: x, top: 1220, transform: `translate(-50%,-50%) rotate(${T < 76.1 ? 90 : -90}deg)` }}><CarTop color={YEL} w={56} /></div>
      <Tag T={T} at={74.5} x={360} y={1340} size={50} bg={YEL}>رفت: ۶۰</Tag><Tag T={T} at={76.2} x={720} y={1340} size={50} rot={3}>برگشت: ۴۰</Tag>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1420, direction: "rtl", opacity: p(T, 77.0, 0.2) }}>
        <div style={{ display: "flex", gap: 8, height: 40 }}><div style={{ flex: 1, background: YEL }} /><div style={{ flex: 1.5, background: "#e9e6e0" }} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FAB, fontSize: 28, color: "rgba(255,255,255,0.7)", marginTop: 6 }}><span>زمانِ رفت</span><span>زمانِ برگشت (۱٫۵ برابر)</span></div></div>
      {T >= 78.0 ? <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}><FlatGauge v={g * 1.6} size={560} /></div> : null}
      {T >= 78.0 ? <div style={{ position: "absolute", top: 660, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: 150, color: T >= 81.6 ? YEL : "#fff" }}>{fa(Math.round(g))}{T < 81.6 ? "؟" : ""}</div> : null}
      <div style={{ position: "absolute", top: 880, left: 0, right: 0, textAlign: "center", fontFamily: FAB, fontSize: 34, color: "rgba(255,255,255,0.7)", opacity: p(T, 78.2, 0.2) }}>میانگین سرعت</div>
      <Stamp2 T={T} at={81.7} y={960} size={100} color={YEL}>۴۸، نه ۵۰!</Stamp2></>); } },
  { a: 84.0, b: 86.6, real: true, r: (T) => (<><Real T={T} n="jam" t0={84.0} len={2.8} from={5} red={0.3} /><Tag T={T} at={84.1} x={540} y={700} size={64}>زمانِ بیشتر با سرعتِ کمتر 🐢</Tag></>) },
  { a: 86.6, b: 93.02, real: true, r: (T) => (<><Real T={T} n="rainbrake" t0={86.6} len={6.6} from={1} zoom={1.15} red={0.15} />
    <AbsoluteFill style={{ background: `rgba(227,38,44,${T >= 90.58 ? 0.2 * (0.5 + 0.5 * Math.sin(T * 16)) : 0})` }} />
    <Big T={T} at={88.1} y={480} size={92}>با سرعت، <span style={{ color: RED }}>خیلی تندتر</span><br />زیاد می‌شه… 📈</Big>
    <Stamp2 T={T} at={90.58} y={820} size={124}>⚠️ مسافت ترمزگیری</Stamp2></>) },
  { a: 93.02, b: 94.7, r: (T, f) => (<><Ground2 f={f} /><Big T={T} at={93.05} y={640} size={200} color="#fff"><span style={{ fontFamily: LAT }}>d ∝ v<sup style={{ color: RED }}>2</sup></span></Big><Big T={T} at={93.3} y={940} size={70}>با <span style={{ color: RED }}>مربعِ</span> سرعت</Big></>) },
  { a: 94.7, b: 104.54, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={94.7} text="ماشین ۱: ۱۰۰ کیلومتر بر ساعت" /><BrakeTop T={T} at={94.7} react={99.9} showB={false} />
    {T >= 103.9 ? <Tag T={T} at={103.9} x={395} y={1460} size={52} bg={GRN}>ایستاد ✓</Tag> : null}</>) },
  { a: 104.54, b: 109.76, r: (T, f) => (<><Ground2 f={f} /><Kicker T={T} at={104.54} text="ماشین ۲: ۱۲۰ کیلومتر بر ساعت" /><BrakeTop T={T} at={104.54} react={105.4} />
    {T >= 107.9 ? <Stamp2 T={T} at={107.95} y={330} size={110}>💥 برخورد با ۷۵!</Stamp2> : null}</>) },
  { a: 109.76, b: 115.14, r: (T, f) => (<><Ground2 f={f} /><BrakeBars T={T} at={109.9} at2={111.9} y={480} /></>) },
  { a: 115.14, b: 116.68, real: true, r: (T) => (<><Real T={T} n="traces" t0={115.14} len={1.7} from={16} red={0.35} /><Big T={T} at={115.2} y={640} size={110}>این همه <span style={{ color: RED }}>ریسک</span><br />برای چی؟</Big></>) },
  { a: 116.68, b: VO_END, r: (T, f) => (<><Ground2 f={f} />
    <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${outB(p(T, 116.7, 0.35))})` }}><FlatClock size={600} min={25 + 5 * outQ(p(T, 117.0, 1.0))} wedge={5 * outQ(p(T, 117.0, 1.0))} /></div>
    <Stamp2 T={T} at={117.6} y={1080} size={110}>فقط ۵ دقیقه زودتر!</Stamp2></>) },
  { a: VO_END, b: VO_END + END_DUR, r: (T, f) => (<><Ground2 f={f} />
    <Big T={T} at={VO_END + 0.05} y={430} size={104}><span style={{ color: YEL }}>۵ دقیقه</span> زودتر…<br />به چه قیمتی؟ 🤔</Big>
    {T >= VO_END + 0.9 ? <div style={{ position: "absolute", top: 820, left: 70, right: 70, background: RED, padding: "26px 30px 34px", textAlign: "center", direction: "rtl", transform: `rotate(-2deg) scale(${outB(p(T, VO_END + 0.9, 0.3))})`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
      <div style={{ fontFamily: FA, fontSize: 64, color: "#fff" }}>📤 بفرستش برای رفیقت</div><div style={{ fontFamily: FA, fontSize: 52, color: YEL, marginTop: 6 }}>که پاش همیشه رو گازه</div></div> : null}
    <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: p(T, VO_END + 1.5, 0.3) }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 64, height: 64, borderRadius: 32 }} /><span style={{ fontFamily: LAT, fontSize: 40, color: "#fff", letterSpacing: 2 }}>@blackgarage.media</span></div></>) },
];
export const V40B_REAL_SHARE = SC.filter((s) => s.real).reduce((a, s) => a + (s.b - s.a), 0) / V40B_DUR;

// captions: the current line, ≤4 words at a time, highlighted words in yellow/red
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const L = LINES.find(([a, b]) => T >= a - 0.02 && T < b + 0.15); if (!L || T < 3.3) return null;
  const [a, b, text] = L; const ws = text.split(" "); const per = (b - a) / ws.length; const k = Math.min(ws.length - 1, Math.floor((T - a) / per));
  const chunks: string[][] = []; let c: string[] = []; ws.forEach((w, i) => { c.push(w); if (c.length >= 4 || /[،.!؟؛:]$/.test(w) || i === ws.length - 1) { chunks.push(c); c = []; } });
  let acc = 0; const ci = chunks.findIndex((ch) => { acc += ch.length; return k < acc; }); const chunk = chunks[Math.max(0, ci)]; const base = chunks.slice(0, Math.max(0, ci)).reduce((s, ch) => s + ch.length, 0);
  return (<div style={{ position: "absolute", top: 1530, left: 40, right: 40, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 64, lineHeight: 1.3 }}>
    {chunk.map((w, i) => { const on = base + i <= k; const clean = w.replace(/[،.؛:]/g, "");
      const col = HI_R.some((h) => clean.includes(h.replace(/[!،]/g, ""))) ? "#ff4a4f" : HI_Y.some((h) => clean === h.replace(/[!،؛]/g, "") || clean.startsWith(h)) ? YEL : INK;
      return <span key={i} style={{ color: on ? col : "rgba(255,255,255,0.35)", textShadow: "0 6px 24px rgba(0,0,0,0.95), 0 0 2px #000" }}>{w} </span>; })}
  </div>);
};

export const V40BReel: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V40B_FPS;
  const i = Math.max(0, SC.findIndex((s) => T >= s.a && T < s.b)); const sc = SC[i >= 0 ? i : SC.length - 1];
  const e = T - sc.a; const cut = i > 0 ? 1 - outQ(clamp(e / 0.14)) : 0;
  const amp = cut * 10, n = Math.floor(T * 60);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${(random(`x${n}`) - 0.5) * amp}px, ${(random(`y${n}`) - 0.5) * amp}px) scale(${1 + cut * 0.06 + (i > 0 && !sc.real ? 0.05 * clamp(e / (sc.b - sc.a)) : 0)})`, filter: cut > 0.05 ? `blur(${cut * 10}px)` : undefined }}>{sc.r(T, f)}</AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      {i > 0 ? <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: "rgba(255,255,255,0.6)" }}>BLACK GARAGE · <span style={{ fontFamily: FAB, letterSpacing: 0 }}>اشتباهِ رایج #۲</span></div> : null}
      <Captions T={T} />
      <AbsoluteFill style={{ background: "#fff", opacity: i > 0 ? 0.28 * (1 - clamp(e / 0.06)) : 0, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
export const V40B_LOOK = SC.flatMap((s) => [s.a + 0.15, (s.a + s.b) / 2, s.b - 0.08]);
export const V40BReelLook: React.FC = () => { const f = useCurrentFrame(); return <V40BReel times={[V40B_LOOK[Math.min(f, V40B_LOOK.length - 1)]]} />; };
