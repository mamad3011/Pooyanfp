// V15 stories: s1 reel teaser (hook clip), s2 quiz «0318», s3 UGC challenge «کدِ لاستیکتو استوری کن», s4 poll «زاپاس», s5 answer.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { Bg, C, FA, FAB, Head, LAT, Marker, Red, Tire } from "./Video";

export const ST_FPS = 30;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

const Brand: React.FC = () => (
  <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: 0.85 }}>
    <Img src={staticFile("v08/bg-logo.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
    <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink }}>BLACK GARAGE</div>
    <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
    <div style={{ fontFamily: FAB, fontSize: 28, color: C.ink, direction: "rtl" }}>عدد و رقم #۱</div>
  </div>
);
const Chip: React.FC<{ T: number; at: number; text: React.ReactNode; color?: string }> = ({ T, at, text, color = "rgba(244,241,234,0.12)" }) => (
  <div style={{ background: color, border: "3px solid rgba(244,241,234,0.35)", borderRadius: 40, padding: "14px 44px 22px", fontFamily: FA, fontSize: 64, color: C.ink, direction: "rtl",
    transform: `scale(${outB(p(T, at, 0.3))})`, opacity: p(T, at, 0.1) }}>{text}</div>
);

export const S1_DUR = 9.5; // reel hook clip with sound + «ریلزِ جدید»
export const StoryS1: React.FC = () => {
  const T = useCurrentFrame() / ST_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("v15/reel.mp4")} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 300, display: "flex", justifyContent: "center", opacity: p(T, 6.8, 0.3) }}>
      <div style={{ background: C.red, color: "#fff", fontFamily: FA, fontSize: 64, padding: "14px 50px 24px", borderRadius: 50, direction: "rtl", transform: `scale(${outB(p(T, 6.8, 0.35))})`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
        ریلزِ جدید ← امتحانش آخرشه 👀</div>
    </div>
  </AbsoluteFill>);
};

export const S2_DUR = 10; // quiz
export const StoryS2: React.FC = () => {
  const T = useCurrentFrame() / ST_FPS;
  return (<AbsoluteFill><Bg T={T} />
    <Tire T={T} code="0318" hi={p(T, 1.2, 0.4)} rot={-32 + T * 1.5} ry={-18 + T} rx={10} scale={1.25} y={1350} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.95) 0%, rgba(11,11,12,0.5) 50%, transparent 72%)" }} />
    <Brand /><Head T={T} at={0.1} text={<>این لاستیک <Red>چند سالشه</Red>؟</>} y={300} size={86} />
    <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontSize: 190, color: C.ink, letterSpacing: 24, opacity: p(T, 0.5, 0.2) }}>0318</div>
    <Marker T={T} at={1.0} cx={540} cy={665} rx={380} ry={130} rot={-4} />
    <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
      <Chip T={T} at={1.8} text="۳ سال" /><Chip T={T} at={2.1} text="۸ سال" /><Chip T={T} at={2.4} text="۱۸ سال" />
    </div>
    <Head T={T} at={3.2} text={<>جوابتو دایرکت بده 📩</>} y={1060} size={64} color={C.dim} />
  </AbsoluteFill>);
};

export const S3_DUR = 12; // UGC challenge
export const StoryS3: React.FC = () => {
  const T = useCurrentFrame() / ST_FPS;
  const k = T / S3_DUR;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("v15/img/l_dot.jpg")} style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover", transform: `scale(${1.05 + k * 0.15})`, filter: "brightness(0.45) contrast(1.15)" }} />
    <Brand />
    <Head T={T} at={0.1} text={<><Red>چالشِ</Red> بلک گاراژ 🛞</>} y={300} size={110} />
    {[["۱", "برو کنارِ ماشینت"], ["۲", "کدِ DOT لاستیکتو پیدا کن"], ["۳", "عکس بگیر، استوری کن"], ["۴", "پیجمونو منشن کن"]].map(([n, t], j) => (
      <div key={n} style={{ position: "absolute", top: 560 + j * 150, left: 90, right: 90, display: "flex", alignItems: "center", gap: 26, direction: "rtl", opacity: p(T, 0.8 + j * 0.5, 0.2), transform: `translateX(${(1 - outB(p(T, 0.8 + j * 0.5, 0.35))) * -80}px)` }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: C.red, color: "#fff", fontFamily: FA, fontSize: 56, textAlign: "center", lineHeight: "92px", flexShrink: 0 }}>{n}</div>
        <div style={{ fontFamily: FA, fontSize: 56, color: C.ink, textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>{t}</div>
      </div>))}
    <Head T={T} at={3.4} text={<>پیرترین لاستیک <Red>برنده</Red>‌ست 🏆</>} sub="بهترین‌ها رو تو پیج ری‌پست می‌کنیم" y={1220} size={78} />
    <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", opacity: p(T, 4.2, 0.3) }}><span style={{ background: C.ink, color: "#111", fontFamily: LAT, fontSize: 52, padding: "12px 40px 16px", borderRadius: 40 }}>@blackgarage.media</span></div>
  </AbsoluteFill>);
};

export const S4_DUR = 8; // spare poll
export const StoryS4: React.FC = () => {
  const T = useCurrentFrame() / ST_FPS;
  return (<AbsoluteFill><Bg T={T} tint="rgba(255,176,32,0.12)" />
    <Tire T={T} code="1209" old={0.8} rot={T * 6} ry={-24} scale={0.85} y={1250} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.95) 0%, rgba(11,11,12,0.4) 55%, transparent)" }} />
    <Brand /><Head T={T} at={0.1} text={<><Red>زاپاستو</Red> تا حالا چک کردی؟</>} y={300} size={96} sub="اگه دست‌نخورده‌ست، احتمالاً هم‌سنِ ماشینته" />
    <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
      <Chip T={T} at={1.2} text="آره ✅" /><Chip T={T} at={1.5} text="نه 😬" />
    </div>
  </AbsoluteFill>);
};

export const S5_DUR = 9; // answer
export const StoryS5: React.FC = () => {
  const T = useCurrentFrame() / ST_FPS;
  return (<AbsoluteFill><Bg T={T} />
    <Tire T={T} code="0318" hi={1} rot={-30} ry={-20} scale={1.2} y={1400} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.95) 0%, rgba(11,11,12,0.5) 55%, transparent 75%)" }} />
    <Brand /><Head T={T} at={0.1} text={<>جوابِ امتحان</>} y={300} size={90} color={C.dim} />
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, direction: "ltr", fontFamily: LAT, fontSize: 150, color: C.ink, opacity: p(T, 0.4, 0.2) }}>
      <span>03</span><span style={{ color: C.red }}>18</span></div>
    <Head T={T} at={1.2} text={<>هفته‌ی ۳، سالِ <Red>۲۰۱۸</Red></>} y={680} size={76} />
    <Head T={T} at={2.4} text={<>یعنی <Red>۸ سالشه</Red></>} y={820} size={120} />
    <Head T={T} at={3.8} text={<>از خطِ ۶ سال رد شده؛ قبل از مسافرت بده چکش کنن</>} y={1020} size={54} color={C.dim} />
  </AbsoluteFill>);
};
