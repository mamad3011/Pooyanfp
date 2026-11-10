// V15 · footage cut («نسخه‌ی فیلمِ واقعی»): same Aran VO, real licensed footage (Mixkit/Coverr via tools/footage.mjs)
// for the real-world beats + word-by-word captions; the data beats (DOT digits, calendar, 6/10-year bar, quiz) reuse
// the code-built 3D graphics of Video.tsx on the same timeline.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { FootageTime, Media, type Manifest } from "../footage/footage";
import { Captions } from "../footage/captions";
import { chunksFrom, narration } from "../footage/vo";
import { C, FA, FAB, LAT, Red, V15Video } from "./Video";
import man from "./footage.json";
import voRaw from "./vo.json";

export const V15F_FPS = 30;
export const V15F_DUR = 52.3;
export const V15F_FRAMES = Math.round(V15F_DUR * V15F_FPS);
export const V15F_LOOK = [0.05, 0.8, 2.0, 2.6, 4.4, 6.5, 8.8, 10.2, 11.6, 13.4, 15.5, 16.9, 18.0, 21.3, 24.5, 28.0, 32.0, 34.5, 36.0, 37.8, 39.2, 40.5, 42.4, 44.3, 46.5, 49.0, 50.4, 52.0];

const MAN = man as unknown as Manifest;
const VO = narration(voRaw as never);
const CHUNKS = chunksFrom(VO, 4, ["انقضا", "لگد", "سالمه", "نوه‌ش", "سال", "کیلومتر", "ترک‌خورده", "انبار", "کهنه", "تاریخش", "مسافرت؟"]);

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// [start, end, clip | "old", from (s inside the clip), focus, enter, rate]
type Seg = { a: number; b: number; clip: string; from?: number; focus?: [number, number]; enter?: "cut" | "whipL" | "whipR" | "punch" | "flash"; rate?: number; zoom?: number };
const SEGS: Seg[] = [
  { a: 0.0, b: 0.95, clip: "s01b", from: 0.2, focus: [0.6, 0.5], enter: "cut", zoom: 1.1 },
  { a: 0.95, b: 1.6, clip: "s01a", from: 1.0, focus: [0.42, 0.55], enter: "whipL", zoom: 1.0 },
  { a: 1.6, b: 3.45, clip: "s01b", from: 2.2, focus: [0.6, 0.5], enter: "flash", zoom: 1.0 },
  { a: 3.45, b: 5.7, clip: "s02a", from: 0.3, focus: [0.7, 0.66], enter: "whipR", zoom: 1.05 },
  { a: 5.7, b: 10.6, clip: "old" },
  { a: 10.6, b: 12.35, clip: "s04a", from: 2.4, focus: [0.5, 0.42], enter: "punch" },
  { a: 12.35, b: 14.65, clip: "s05a", from: 1.5, focus: [0.36, 0.5], enter: "whipL" },
  { a: 14.65, b: 16.4, clip: "s06a", from: 0.5, focus: [0.62, 0.62], enter: "whipR" },
  { a: 16.4, b: 17.4, clip: "s06b", from: 1.0, focus: [0.86, 0.22], enter: "punch", zoom: 1.25 },
  { a: 17.4, b: 35.2, clip: "old" },
  { a: 35.2, b: 38.65, clip: "s13a", from: 0.2, focus: [0.62, 0.5], enter: "flash", rate: 0.8 },
  { a: 38.65, b: 39.85, clip: "s14a", from: 1.0, focus: [0.45, 0.55], enter: "whipL" },
  { a: 39.85, b: 41.3, clip: "old" },
  { a: 41.3, b: 43.7, clip: "s15a", from: 0.5, focus: [0.42, 0.55], enter: "whipR", rate: 0.85 },
  { a: 43.7, b: 48.0, clip: "old" },
  { a: 48.0, b: 51.5, clip: "s17a", from: 3.0, focus: [0.5, 0.55], enter: "whipL" },
  { a: 51.5, b: 52.4, clip: "s01b", from: 0.0, focus: [0.6, 0.5], enter: "flash", zoom: 1.1 },
];
const CAPTION_OFF: [number, number][] = [[0, 3.45], [5.7, 10.6], [17.4, 35.2], [39.85, 41.3], [43.7, 48.0], [48.0, 52.4]];

const Head: React.FC<{ T: number; at: number; out?: number; y?: number; size?: number; children: React.ReactNode }> = ({ T, at, out = 99, y = 330, size = 104, children }) => {
  if (T < at || T > out + 0.2) return null;
  const k = outB(p(T, at, 0.28)), o = p(T, at, 0.12) * (1 - p(T, out, 0.18));
  return (
    <div style={{ position: "absolute", top: y, left: 50, right: 50, textAlign: "center", direction: "rtl", opacity: o, transform: `translateY(${(1 - k) * 50}px) scale(${lerp(0.86, 1, k)})` }}>
      <span style={{ fontFamily: FA, fontSize: size, lineHeight: 1.2, color: C.ink, background: "rgba(0,0,0,0.42)", padding: "4px 30px 16px", borderRadius: 26, boxDecorationBreak: "clone", textShadow: "0 8px 30px rgba(0,0,0,0.8)" }}>{children}</span>
    </div>
  );
};

const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    {/* hook */}
    <Head T={T} at={-1} out={1.55} size={84}>لاستیکت هم مثلِ <Red>شیر</Red>…</Head>
    <Head T={T} at={1.62} out={3.4} size={92}>تاریخِ <Red>انقضا</Red> داره!</Head>
    {T >= 2.36 && T < 3.45 ? (
      <div style={{ position: "absolute", left: 540, top: 1000, transform: `translate(-50%,-50%) rotate(-14deg) scale(${lerp(2.4, 1, outQ(p(T, 2.36, 0.14)))})`, opacity: clamp(p(T, 2.36, 0.14) * 3) }}>
        <div style={{ border: `14px solid ${C.red}`, borderRadius: 28, padding: "6px 52px 16px", color: C.red, fontFamily: FA, fontSize: 190, lineHeight: 1.05, textAlign: "center", background: "rgba(255,255,255,0.85)", boxShadow: "0 24px 50px rgba(0,0,0,0.45)" }}>
          انقضا<div style={{ fontFamily: LAT, fontSize: 68, letterSpacing: 12 }}>EXP</div></div>
      </div>
    ) : null}
    {/* «سالمه.» */}
    {T > 11.25 && T < 12.35 ? <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", background: C.ink, color: "#111", fontFamily: FA, fontSize: 112, padding: "14px 60px 30px", borderRadius: 60, transform: `scale(${outB(p(T, 11.25, 0.3))}) rotate(-3deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>«سالمه.»</div></div> : null}
    {T >= 16.4 && T < 17.4 ? (<>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d="M 180 420 L 900 330" stroke={C.red} strokeWidth={22} strokeLinecap="round" strokeDasharray={740} strokeDashoffset={740 * (1 - outQ(p(T, 16.6, 0.25)))} /></svg>
    </>) : null}
    {/* warehouse dust + «نو!» tag that hides an old code */}
    {T >= 35.2 && T < 38.65 ? (<>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 50 }).map((_, j) => <circle key={j} cx={(random(`dx${j}`) * 1080 + T * 25 * (random(`dv${j}`) - 0.5) * 4 + 1080) % 1080} cy={(random(`dy${j}`) * 1920 + T * 18) % 1920} r={1 + random(`dr${j}`) * 3} fill="#fff" opacity={0.2 + random(`do${j}`) * 0.35} />)}</svg>
      <div style={{ position: "absolute", left: 330, top: 640, transform: `rotate(${Math.sin((T - 35.2) * 5) * 7 - 6}deg) scale(${outB(p(T, 35.5, 0.35))})`, transformOrigin: "50% 0%" }}>
        <div style={{ width: 4, height: 70, background: "#ccc", margin: "0 auto" }} />
        <div style={{ background: C.ink, borderRadius: 18, padding: "12px 40px 20px", fontFamily: FA, fontSize: 84, color: "#111", boxShadow: "0 20px 40px rgba(0,0,0,0.6)", textAlign: "center" }}>نو!
          <div style={{ fontFamily: LAT, fontSize: 40, color: T > 37.6 ? C.red : "#111", letterSpacing: 4 }}>DOT {T > 37.6 ? "4824" : "····"}</div></div>
      </div>
    </>) : null}
    {/* CTA over the road trip */}
    {T >= 48.0 && T < 51.5 ? (<>
      <Head T={T} at={48.06} size={96}>با <span style={{ fontFamily: LAT, color: C.red }}>0318</span> می‌شه رفت <Red>مسافرت</Red>؟</Head>
      <div style={{ position: "absolute", left: 140, right: 140, top: 640, height: 16, background: "rgba(0,0,0,0.5)", borderRadius: 8, overflow: "hidden" }}><div style={{ width: `${(1 - p(T, 48.1, 3.2)) * 100}%`, height: "100%", background: C.red }} /></div>
      <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", opacity: p(T, 49.56, 0.2), transform: `translateY(${(1 - outB(p(T, 49.56, 0.3))) * 40}px)` }}>
        <span style={{ fontFamily: FA, fontSize: 84, color: C.ink, direction: "rtl", background: C.red, padding: "6px 40px 20px", borderRadius: 30 }}>جوابتو کامنت کن ↓</span>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 30 }}>
          <Img src={staticFile("v08/bg-logo.png")} style={{ width: 70, height: 70, borderRadius: 35 }} />
          <div style={{ fontFamily: LAT, fontSize: 28, letterSpacing: 8, color: C.ink, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>BLACK GARAGE</div>
        </div>
      </div>
    </>) : null}
  </>
);

export const V15Footage: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V15F_FPS;
  const seg = SEGS.find((s) => T >= s.a && T < s.b) ?? SEGS[SEGS.length - 1];
  if (seg.clip === "old") return <V15Video times={times} />;
  const e = T - seg.a;
  let tx = 0, sc = 1, blur = 0, flash = 0;
  if (seg.enter === "whipL" || seg.enter === "whipR") { const k = outQ(clamp(e / 0.2)); tx = (seg.enter === "whipL" ? 1 : -1) * (1 - k) * 700; blur = (1 - k) * 30; }
  if (seg.enter === "punch") { sc = lerp(1.18, 1, outQ(clamp(e / 0.22))); blur = (1 - clamp(e / 0.12)) * 10; }
  if (seg.enter === "flash") flash = (1 - clamp(e / 0.18)) * 0.85;
  const amp = [2.36, 16.6, 37.6].reduce((a, h) => a + (T >= h && T < h + 0.3 ? 20 * (1 - (T - h) / 0.3) : 0), 0);
  const n = Math.floor(T * 60);
  const jx = (random(`x${n}`) - 0.5) * 2 * amp, jy = (random(`y${n}`) - 0.5) * 2 * amp;
  const caps = !CAPTION_OFF.some(([a, b]) => T >= a && T < b);
  const quiz = T > 7.55 && T < 44.9;
  return (
    <FootageTime.Provider value={T}>
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `translate(${tx + jx}px, ${jy}px) scale(${sc})`, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
          <Media clip={MAN.clips[seg.clip]} name={seg.clip} t0={seg.a} len={seg.b - seg.a} w={1080} h={1920} from={seg.from} rate={seg.rate} focus={seg.focus} zoom={seg.zoom ?? 1.06} push={0.1} grade="vivid" />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 100% 80% at 50% 50%, transparent 58%, rgba(0,0,0,0.5) 100%)" }} />
        <Overlays T={T} />
        {caps ? <Captions chunks={CHUNKS} y={1220} size={80} font={FA} accent={C.red} max={940} /> : null}
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.8 }}>
          <div style={{ fontFamily: LAT, fontSize: 22, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
          <div style={{ fontFamily: FAB, fontSize: 26, color: C.ink, direction: "rtl" }}>عدد و رقم #۱</div>
        </div>
        {quiz ? <div style={{ position: "absolute", top: 196, left: 0, right: 0, textAlign: "center" }}>
          <span style={{ fontFamily: FAB, fontSize: 24, color: C.ink, background: "rgba(227,38,44,0.85)", padding: "4px 18px 8px", borderRadius: 20, direction: "rtl" }}>امتحانِ آخرِ ویدیو</span></div> : null}
        <div style={{ position: "absolute", left: 40, bottom: 60, fontFamily: LAT, fontSize: 15, letterSpacing: 2, color: "rgba(244,241,234,0.4)" }}>VIDEO: {MAN.clips[seg.clip]?.source?.toUpperCase()}</div>
        <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      </AbsoluteFill>
    </FootageTime.Provider>
  );
};
export const V15FootageLook: React.FC = () => <V15Footage times={V15F_LOOK} />;
