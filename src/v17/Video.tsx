// V17 · «خلاص تو سرازیری» — Black Garage «عدد و رقم #۲». Owner's Aran VO (paced: public/v17/vo.wav), real licensed footage
// (Mixkit / Coverr / archive.org via tools/footage.mjs) + word captions; code-built graphics for the injector, the «0», the hot brake
// disc and the gear gate.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { FootageTime, Media, type Manifest } from "../footage/footage";
import { Captions } from "../footage/captions";
import { chunksFrom, narration } from "../footage/vo";
import { C, FA, FAB, LAT, Red } from "../v15/Video";
import man from "./footage.json";
import voRaw from "./vo.json";

export const V17_FPS = 30;
export const V17_DUR = 52.9;
export const V17_FRAMES = Math.round(V17_DUR * V17_FPS);
export const V17_LOOK = [0.05, 1.6, 3.6, 6.0, 9.5, 11.5, 13.5, 16.0, 18.4, 20.2, 21.6, 23.5, 26.0, 28.0, 30.0, 32.0, 34.5, 37.0, 39.6, 42.0, 43.4, 45.4, 47.8, 50.5, 52.6];

const MAN = man as unknown as Manifest;
const VO = narration(voRaw as never);
const CHUNKS = chunksFrom(VO, 4, ["می‌سوزونه.", "برعکسه.", "قطع", "صفر.", "روشن", "کاربراتور؛", "ترمزِ", "داغ،", "دنده،", "قبول"]);

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Seg = { a: number; b: number; clip?: string; gfx?: "inject" | "zero" | "brake"; from?: number; focus?: [number, number]; enter?: "cut" | "whipL" | "whipR" | "punch" | "flash"; rate?: number; zoom?: number; fit?: "contain" };
const SEGS: Seg[] = [
  { a: 0.0, b: 3.38, clip: "s01a", from: 0.5, focus: [0.3, 0.55], enter: "cut", zoom: 1.12 },
  { a: 3.38, b: 4.87, clip: "s02a", from: 1.0, focus: [0.5, 0.45], enter: "flash", zoom: 1.1 },
  { a: 4.87, b: 8.34, clip: "s03a", from: 2.0, focus: [0.62, 0.55], enter: "whipL" },
  { a: 8.34, b: 12.22, clip: "s04a", from: 1.0, focus: [0.48, 0.45], enter: "whipR" },
  { a: 12.22, b: 14.86, clip: "s05a", from: 0.5, focus: [0.4, 0.5], enter: "punch", rate: 0.8 },
  { a: 14.86, b: 17.2, clip: "s06a", from: 1.0, focus: [0.5, 0.6], enter: "whipL" },
  { a: 17.2, b: 19.62, gfx: "inject", enter: "punch" },
  { a: 19.62, b: 22.42, gfx: "zero", enter: "cut" },
  { a: 22.42, b: 25.16, clip: "s09a", from: 2.0, focus: [0.62, 0.5], enter: "whipR" },
  { a: 25.16, b: 26.9, clip: "s10a", from: 1.0, focus: [0.62, 0.45], enter: "punch", zoom: 1.15 },
  { a: 26.9, b: 28.9, clip: "s11a", from: 0.5, focus: [0.4, 0.55], enter: "flash" },
  { a: 28.9, b: 30.9, clip: "s12a", from: 0.5, focus: [0.55, 0.55], enter: "whipL" },
  { a: 30.9, b: 33.15, clip: "s13a", focus: [0.5, 0.45], enter: "whipR", fit: "contain" },
  { a: 33.15, b: 36.12, clip: "s14a", from: 1.0, focus: [0.62, 0.55], enter: "flash", rate: 0.8 },
  { a: 36.12, b: 40.75, gfx: "brake", enter: "punch" },
  { a: 40.75, b: 44.6, clip: "s17a", from: 2.0, focus: [0.62, 0.55], enter: "flash" },
  { a: 44.6, b: 46.55, clip: "s18a", from: 3.0, focus: [0.28, 0.45], enter: "punch" },
  { a: 46.55, b: 49.28, clip: "s19a", from: 1.0, focus: [0.42, 0.5], enter: "whipL" },
  { a: 49.28, b: 52.4, clip: "s20a", from: 1.0, focus: [0.55, 0.55], enter: "whipR" },
  { a: 52.4, b: 53.0, clip: "s01a", from: 0.5, focus: [0.3, 0.55], enter: "flash", zoom: 1.12 },
];
// captions off where a graphic carries the line
const CAPTION_OFF: [number, number][] = [[0, 4.87], [17.2, 22.42], [40.75, 44.6], [49.28, 53]];

const Plate: React.FC<{ T: number; at: number; out?: number; y?: number; size?: number; children: React.ReactNode; bg?: string }> = ({ T, at, out = 99, y = 330, size = 100, children, bg = "rgba(0,0,0,0.45)" }) => {
  if (T < at || T > out + 0.2) return null;
  const k = outB(p(T, at, 0.28)), o = p(T, at, 0.1) * (1 - p(T, out, 0.18));
  return (
    <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", direction: "rtl", opacity: o, transform: `translateY(${(1 - k) * 50}px) scale(${lerp(0.86, 1, k)})` }}>
      <span style={{ fontFamily: FA, fontSize: size, lineHeight: 1.25, color: C.ink, background: bg, padding: "4px 30px 16px", borderRadius: 26, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", textShadow: "0 8px 30px rgba(0,0,0,0.7)" }}>{children}</span>
    </div>
  );
};

// ── injector: fuel spray that cuts off when the foot lifts
const Inject: React.FC<{ T: number }> = ({ T }) => {
  const cut = 18.9; // «قطع»
  const on = T < cut ? 1 : Math.max(0, 1 - (T - cut) / 0.12);
  const rpm = lerp(3200, 1900, p(T, 17.2, 2.4));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 45%, #1d1d22, #08080a 75%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><linearGradient id="inj" x1="0" x2="1"><stop offset="0" stopColor="#5a5d63" /><stop offset="0.5" stopColor="#d9dce0" /><stop offset="1" stopColor="#4a4d52" /></linearGradient>
          <radialGradient id="mist"><stop offset="0" stopColor="#FFC24A" stopOpacity="0.9" /><stop offset="1" stopColor="#FFC24A" stopOpacity="0" /></radialGradient></defs>
        {/* injector body */}
        <rect x={470} y={380} width={140} height={420} rx={26} fill="url(#inj)" />
        <rect x={500} y={800} width={80} height={120} rx={12} fill="url(#inj)" />
        <path d="M 515 920 L 565 920 L 548 975 L 532 975 Z" fill="#9aa0a6" />
        <rect x={430} y={330} width={220} height={70} rx={20} fill="#2a2c31" stroke="#555" strokeWidth={4} />
        <text x={540} y={377} textAnchor="middle" fontFamily={LAT} fontSize={34} fill="#bbb" letterSpacing={6}>ECU</text>
        {/* spray cone of droplets */}
        {Array.from({ length: 70 }).map((_, j) => {
          const life = ((T * 2.2 + random(`l${j}`)) % 1);
          const ang = (random(`a${j}`) - 0.5) * 0.7;
          const r = 30 + life * 620;
          return <circle key={j} cx={540 + Math.sin(ang) * r} cy={975 + Math.cos(ang) * r} r={3 + random(`r${j}`) * 5} fill="#FFC24A" opacity={on * (1 - life) * 0.9} />;
        })}
        <ellipse cx={540} cy={1250} rx={220 * on} ry={300 * on} fill="url(#mist)" opacity={0.35 * on} />
        {/* cut mark */}
        {T > cut ? <g opacity={outQ(p(T, cut, 0.2))}><circle cx={540} cy={1180} r={150} fill="none" stroke={C.red} strokeWidth={22} /><path d="M 434 1074 L 646 1286" stroke={C.red} strokeWidth={22} strokeLinecap="round" /></g> : null}
      </svg>
      {/* pedal + rpm tags */}
      <div style={{ position: "absolute", top: 1520, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, direction: "rtl" }}>
        <div style={{ fontFamily: FA, fontSize: 52, color: C.ink, background: "rgba(255,255,255,0.08)", padding: "6px 28px 14px", borderRadius: 22 }}>گاز: <span style={{ color: C.red }}>۰٪</span></div>
        <div style={{ fontFamily: LAT, fontSize: 52, color: C.ink, background: "rgba(255,255,255,0.08)", padding: "10px 28px", borderRadius: 22 }}>{Math.round(rpm / 10) * 10} rpm</div>
      </div>
      <Plate T={T} at={17.25} y={150} size={84}>کامپیوتر: <Red>قطعِ بنزین</Red></Plate>
    </AbsoluteFill>
  );
};

// ── the consumption readout falls to 0.0, silence, then a huge 0
const Zero: React.FC<{ T: number }> = ({ T }) => {
  const v = lerp(7.8, 0, outQ(p(T, 19.7, 1.0)));
  const big = T >= 21.29;
  const k = outQ(p(T, 21.29, 0.18));
  return (
    <AbsoluteFill style={{ background: big ? "radial-gradient(ellipse 80% 55% at 50% 48%, #3a0b0d, #070708 72%)" : "#070708" }}>
      {!big ? (
        <div style={{ position: "absolute", top: 720, left: 140, right: 140, background: "#0d1310", border: "4px solid #24302a", borderRadius: 30, padding: "30px 0 40px", textAlign: "center", boxShadow: "0 0 60px rgba(61,220,132,0.15) inset" }}>
          <div style={{ fontFamily: FAB, fontSize: 44, color: "#7fe0a8", direction: "rtl" }}>مصرفِ لحظه‌ای</div>
          <div style={{ fontFamily: LAT, fontSize: 210, color: "#9cf5c2", lineHeight: 1.1, textShadow: "0 0 30px rgba(61,220,132,0.6)" }}>{v.toFixed(1)}</div>
          <div style={{ fontFamily: LAT, fontSize: 40, color: "#7fe0a8" }}>L / 100 km</div>
        </div>
      ) : (
        <>
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 900, lineHeight: 1, color: C.ink, transform: `scale(${lerp(2.2, 1, k)})`, opacity: k, textShadow: `0 0 80px ${C.red}, 0 30px 80px rgba(0,0,0,0.9)` }}>0</div>
          <div style={{ position: "absolute", top: 1380, left: 0, right: 0, textAlign: "center", fontFamily: FA, fontSize: 76, color: C.ink, direction: "rtl", opacity: p(T, 21.5, 0.25) }}>لیتر بنزین · <Red>تو دنده</Red></div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ── brake disc heating up: grey → glowing red/orange, heat haze, a «grip» bar falling
const Brake: React.FC<{ T: number }> = ({ T }) => {
  const heat = p(T, 36.3, 3.2);
  const rot = T * 260;
  const grip = lerp(100, 45, p(T, 38.6, 1.6));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% 50%, ${heat > 0.5 ? "#2a0806" : "#18181b"}, #050506 75%)` }}>
      <div style={{ position: "absolute", left: 90, top: 520, width: 900, height: 900, perspective: 1400 }}>
        <div style={{ width: 900, height: 900, transform: `rotateY(${lerp(-24, -10, heat)}deg) rotateX(8deg)` }}>
          <svg viewBox="0 0 1000 1000" width={900} height={900} style={{ overflow: "visible", filter: `drop-shadow(0 0 ${heat * 80}px rgba(255,90,20,${heat * 0.8}))` }}>
            <defs><radialGradient id="disc" cx="50%" cy="50%" r="50%">
              <stop offset="0.38" stopColor="#2b2c30" />
              <stop offset="0.55" stopColor={`rgb(${lerp(120, 255, heat)},${lerp(122, 90, heat)},${lerp(128, 20, heat)})`} />
              <stop offset="0.85" stopColor={`rgb(${lerp(150, 255, heat)},${lerp(152, 140, heat)},${lerp(158, 40, heat)})`} />
              <stop offset="1" stopColor={`rgb(${lerp(90, 200, heat)},${lerp(92, 40, heat)},${lerp(96, 10, heat)})`} /></radialGradient></defs>
            <g transform={`rotate(${rot} 500 500)`}>
              <circle cx={500} cy={500} r={470} fill="url(#disc)" />
              {Array.from({ length: 36 }).map((_, j) => <circle key={j} cx={500 + Math.cos(j / 36 * Math.PI * 2) * 360} cy={500 + Math.sin(j / 36 * Math.PI * 2) * 360} r={12} fill="#111" opacity={0.7} />)}
              <circle cx={500} cy={500} r={190} fill="#3a3c41" stroke="#222" strokeWidth={8} />
              {Array.from({ length: 5 }).map((_, j) => <circle key={j} cx={500 + Math.cos(j / 5 * Math.PI * 2) * 110} cy={500 + Math.sin(j / 5 * Math.PI * 2) * 110} r={24} fill="#18191c" />)}
            </g>
            {/* caliper */}
            <path d="M 760 210 Q 940 330 960 520 L 860 540 Q 840 380 700 280 Z" fill={C.red} stroke="#7a1015" strokeWidth={6} />
            <text x={850} y={410} fontFamily={LAT} fontSize={36} fill="#fff" transform="rotate(58 850 410)" letterSpacing={4}>BRAKE</text>
          </svg>
        </div>
      </div>
      {/* heat haze shimmer */}
      <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,120,40,${0.05 * heat}) 0 6px, transparent 6px ${14 + Math.sin(T * 9) * 3}px)`, mixBlendMode: "screen" }} />
      <Plate T={T} at={36.2} out={38.1} y={300} size={92}>همه‌ی بار رو <Red>لنت‌ها</Red></Plate>
      <Plate T={T} at={38.22} y={300} size={92}>لنتِ <Red>داغ</Red> = ترمزِ کمتر</Plate>
      {T > 38.5 ? <div style={{ position: "absolute", left: 160, right: 160, top: 1500, direction: "rtl" }}>
        <div style={{ fontFamily: FAB, fontSize: 44, color: C.ink, marginBottom: 12 }}>قدرتِ ترمز</div>
        <div style={{ height: 34, background: "#222", borderRadius: 17, overflow: "hidden" }}><div style={{ width: `${grip}%`, height: "100%", background: `linear-gradient(270deg, ${C.green}, ${grip < 70 ? C.red : C.amber})`, marginRight: 0 }} /></div>
      </div> : null}
    </AbsoluteFill>
  );
};

// ── gear gate: N crossed, the knob moves up into 3rd
const Gate: React.FC<{ T: number }> = ({ T }) => {
  const m = outQ(p(T, 42.1, 0.45));
  const ky = lerp(1110, 965, m);
  const lab: [string, number, number][] = [["1", 400, 925], ["3", 540, 925], ["5", 680, 925], ["2", 400, 1325], ["4", 540, 1325], ["R", 680, 1325]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g stroke="rgba(244,241,234,0.85)" strokeWidth={22} strokeLinecap="round" fill="none"><path d="M 400 960 L 400 1260 M 540 960 L 540 1260 M 680 960 L 680 1260 M 400 1110 L 680 1110" /></g>
      {lab.map(([g, x, y]) => <text key={g} x={x} y={y} textAnchor="middle" fontFamily={LAT} fontSize={58} fill={g === "3" && m > 0.6 ? C.green : C.ink}>{g}</text>)}
      <text x={610} y={1095} textAnchor="middle" fontFamily={LAT} fontSize={46} fill={C.red}>N</text>
      {T > 41.9 ? <path d="M 585 1040 L 635 1090 M 635 1040 L 585 1090" stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={p(T, 41.9, 0.15)} /> : null}
      <circle cx={540} cy={ky} r={48} fill="#111" stroke={m > 0.6 ? C.green : C.ink} strokeWidth={8} />
    </svg>
  );
};

const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    <Plate T={T} at={-1} out={3.3} size={84}>خلاص = <Red>ذخیره‌ی بنزین؟</Red></Plate>
    {T >= 3.38 && T < 4.87 ? <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", transform: `scale(${lerp(1.8, 1, outQ(p(T, 3.4, 0.16)))}) rotate(-4deg)`, opacity: p(T, 3.4, 0.08) }}>
      <span style={{ fontFamily: FA, fontSize: 150, color: "#fff", background: C.red, padding: "0 40px 24px", borderRadius: 30, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>می‌سوزونه!</span></div> : null}
    {T >= 4.87 && T < 8.34 ? (<>
      <Plate T={T} at={4.9} size={84}>یه <Red>عدد</Red> تو راهه…</Plate>
      <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 5.6, 0.2) }}>
        <div style={{ width: 300, height: 360, borderRadius: 34, background: "rgba(0,0,0,0.65)", border: `6px dashed ${C.red}`, fontFamily: LAT, fontSize: 250, color: C.ink, textAlign: "center", lineHeight: "350px", transform: `rotate(${Math.sin(T * 6) * 3}deg) scale(${outB(p(T, 5.6, 0.35))})` }}>?</div></div>
    </>) : null}
    {T > 10.7 && T < 12.22 ? <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", background: C.ink, color: "#111", fontFamily: FA, fontSize: 92, padding: "12px 50px 26px", borderRadius: 60, transform: `scale(${outB(p(T, 10.7, 0.3))}) rotate(-3deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>«مفت داریم می‌ریم!» 😎</div></div> : null}
    <Plate T={T} at={12.25} out={14.8} size={90}>انژکتوری؟ <Red>برعکسه!</Red></Plate>
    <Plate T={T} at={22.5} out={25.1} size={88}>خلاص = موتور <Red>درجا</Red></Plate>
    {T >= 25.16 && T < 26.9 ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 14 }).map((_, j) => { const l = ((T * 1.6 + j / 14) % 1); return <path key={j} d={`M ${200 + j * 52} ${600 + l * 900} q 10 -26 20 0 a 10 10 0 1 1 -20 0`} fill="#FFC24A" opacity={0.85 * (1 - l)} />; })}</svg> : null}
    <Plate T={T} at={26.93} out={28.85} size={90}>این باور از <Red>کجا</Red> اومده؟</Plate>
    <Plate T={T} at={28.92} out={30.88} size={88}>دوره‌ی <Red>کاربراتور</Red></Plate>
    {T >= 30.9 && T < 33.15 ? <Plate T={T} at={30.95} y={1450} size={84}>قطعِ خودکارِ بنزین: <Red>نداشت</Red></Plate> : null}
    <Plate T={T} at={33.25} out={36.05} y={330} size={92}>ترمزِ موتور: <Red>هیچی</Red></Plate>
    {T >= 40.75 && T < 44.6 ? (<>
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.55)" }} />
      <Gate T={T} />
      <Plate T={T} at={40.8} y={330} size={84}>تو سرازیری:</Plate>
      <Plate T={T} at={42.1} y={1430} size={130} bg={C.red}>دنده، نه خلاص.</Plate>
    </>) : null}
    <Plate T={T} at={44.75} out={46.5} y={330} size={88}>بابام هنوز قبول نکرده 🤷‍♂️</Plate>
    {T >= 49.28 && T < 52.4 ? (<>
      <Plate T={T} at={49.3} y={330} size={92}>تو هم <Red>خلاص</Red> می‌کردی؟</Plate>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center", opacity: p(T, 50.5, 0.2), transform: `translateY(${(1 - outB(p(T, 50.5, 0.3))) * 40}px)` }}>
        <span style={{ fontFamily: FA, fontSize: 84, color: C.ink, direction: "rtl", background: C.red, padding: "6px 40px 20px", borderRadius: 30 }}>کامنت کن ↓</span>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 30 }}>
          <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
          <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.ink, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>BLACK GARAGE</div>
        </div>
      </div>
    </>) : null}
  </>
);

export const V17Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V17_FPS;
  const seg = SEGS.find((s) => T >= s.a && T < s.b) ?? SEGS[SEGS.length - 1];
  const e = T - seg.a;
  let tx = 0, sc = 1, blur = 0, flash = 0;
  if (seg.enter === "whipL" || seg.enter === "whipR") { const k = outQ(clamp(e / 0.2)); tx = (seg.enter === "whipL" ? 1 : -1) * (1 - k) * 700; blur = (1 - k) * 30; }
  if (seg.enter === "punch") { sc = lerp(1.18, 1, outQ(clamp(e / 0.22))); blur = (1 - clamp(e / 0.12)) * 10; }
  if (seg.enter === "flash") flash = (1 - clamp(e / 0.18)) * 0.85;
  const amp = [3.4, 18.9, 21.29, 42.1].reduce((a, h) => a + (T >= h && T < h + 0.3 ? (h === 21.29 ? 34 : 20) * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const caps = !CAPTION_OFF.some(([a, b]) => T >= a && T < b);
  const clip = seg.clip ? MAN.clips[seg.clip] : undefined;
  return (
    <FootageTime.Provider value={T}>
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px) scale(${sc})`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
          {seg.gfx === "inject" ? <Inject T={T} /> : seg.gfx === "zero" ? <Zero T={T} /> : seg.gfx === "brake" ? <Brake T={T} /> : (
            <>
              <Media clip={clip} name={seg.clip} t0={seg.a} len={seg.b - seg.a} w={1080} h={1920} from={seg.from} rate={seg.rate} focus={seg.focus} zoom={seg.zoom ?? 1.06} push={0.1} fit={seg.fit} grade={seg.a >= 26.9 && seg.a < 33.15 ? "warm" : "vivid"} />
              <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)" }} />
            </>
          )}
          <Overlays T={T} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 58%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
        {caps ? <Captions chunks={CHUNKS} y={1220} size={78} font={FA} accent={C.red} max={940} /> : null}
        <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.8 }}>
          <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
          <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>عدد و رقم #۲</div>
        </div>
        {clip ? <div style={{ position: "absolute", left: 40, bottom: 60, fontFamily: LAT, fontSize: 15, letterSpacing: 2, color: "rgba(244,241,234,0.4)" }}>{(clip.source ?? "").toUpperCase()}</div> : null}
        <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      </AbsoluteFill>
    </FootageTime.Provider>
  );
};
export const V17Look: React.FC = () => <V17Video times={V17_LOOK} />;
