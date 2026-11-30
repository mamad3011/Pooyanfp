// Daily «keep the page alive» stories for earlier posts: reel clip / covers + a question with answer chips (reply in DMs).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FA, FAB, LAT, Red } from "../v15/Video";

export const D_FPS = 30;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const p = (T: number, a: number, d: number) => clamp((T - a) / d);
export const outB = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

export const Card: React.FC<{ T: number; at: number; q: React.ReactNode; chips: string[]; foot: string; y?: number }> = ({ T, at, q, chips, foot, y = 1080 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top: y, opacity: p(T, at, 0.15), transform: `translateY(${(1 - outB(p(T, at, 0.4))) * 120}px)` }}>
    <div style={{ background: "rgba(11,11,12,0.86)", borderRadius: 44, padding: "40px 36px 44px", border: "3px solid rgba(244,241,234,0.15)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
      <div style={{ fontFamily: FA, fontSize: 70, color: C.ink, textAlign: "center", direction: "rtl", lineHeight: 1.25 }}>{q}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 34, direction: "rtl", flexWrap: "wrap" }}>
        {chips.map((c, j) => (
          <div key={c} style={{ background: "rgba(244,241,234,0.1)", border: "3px solid rgba(244,241,234,0.35)", borderRadius: 36, padding: "10px 34px 18px", fontFamily: FA, fontSize: 54, color: C.ink,
            transform: `scale(${outB(p(T, at + 0.5 + j * 0.25, 0.3))})` }}>{c}</div>))}
      </div>
      <div style={{ fontFamily: FAB, fontSize: 40, color: "rgba(244,241,234,0.62)", textAlign: "center", direction: "rtl", marginTop: 30, opacity: p(T, at + 1.4, 0.3) }}>{foot}</div>
    </div>
  </div>
);
const Brand: React.FC = () => (
  <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center" }}>
    <Img src={staticFile("v08/bg-logo.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
    <div style={{ fontFamily: LAT, fontSize: 24, letterSpacing: 6, color: C.ink, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>BLACK GARAGE</div>
  </div>
);

// d1 · V12: hook clip + «چه رنگی بود؟»
export const D1_DUR = 11;
export const StoryD1: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r12.mp4")} volume={(f) => (f / D_FPS < 7 ? 1 : Math.max(0, 1 - (f / D_FPS - 7) / 2))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.5 * p(T, 6.6, 0.5)})` }} />
    <Card T={T} at={6.8} q={<>اولین ماشینِ ایران <Red>چه رنگی</Red> بود؟</>} chips={["مشکی", "زرد", "سفید"]} foot="جوابتو دایرکت بده · ریلزش تو پیجه 👆" />
  </AbsoluteFill>);
};

// d2 · V10: «کدوم ماشینِ گاراژِ شاه؟»
export const D2_DUR = 11;
export const StoryD2: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r10.mp4")} startFrom={Math.round(12 * 30)} volume={(f) => (f / D_FPS < 6 ? 0.9 : Math.max(0, 0.9 - (f / D_FPS - 6) / 2))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.5 * p(T, 5.6, 0.5)})` }} />
    <Card T={T} at={5.8} q={<>فقط <Red>یکیش</Red> مالِ تو بشه… کدوم؟</>} chips={["بوگاتی", "مازراتی", "مرسدس"]} foot="تو دایرکت بگو 📩" />
  </AbsoluteFill>);
};

// d3 · throwback: Pars / 206 / Xantia covers
export const D3_DUR = 9;
export const StoryD3: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const cov = ["cover-pars", "cover-206", "cover-xantia"];
  return (<AbsoluteFill style={{ background: "#0b0b0c" }}>
    <div style={{ position: "absolute", top: 260, left: 40, right: 40, display: "flex", gap: 20, direction: "rtl" }}>
      {cov.map((c, j) => { const k = outB(p(T, 0.15 + j * 0.25, 0.4)); return (
        <div key={c} style={{ flex: 1, height: 600, borderRadius: 30, overflow: "hidden", transform: `translateY(${(1 - k) * 200}px) rotate(${(j - 1) * 3 * (1 - p(T, 3, 3))}deg)`, opacity: clamp(k), boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
          <Img src={staticFile(`stories/${c}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + T * 0.012})` }} />
        </div>); })}
    </div>
    <Brand />
    <Card T={T} at={1.2} y={960} q={<>کدوم بیشتر برات <Red>خاطره</Red> داره؟</>} chips={["پارس", "۲۰۶", "زانتیا"]} foot="بگو تو دایرکت · قسمتاش تو پیجه 👆" />
  </AbsoluteFill>);
};

// d4 · V12 answer
export const D4_DUR = 8;
export const StoryD4: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile("stories/c12.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", transform: `scale(${1.04 + T * 0.02})`, filter: "brightness(0.32) blur(8px)" }} />
    <Brand />
    <div style={{ position: "absolute", top: 760, left: 60, right: 60, textAlign: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FAB, fontSize: 54, color: "rgba(244,241,234,0.75)", opacity: p(T, 0.2, 0.3) }}>جوابِ دیروز:</div>
      <div style={{ fontFamily: FA, fontSize: 170, color: "#F5C518", transform: `scale(${outB(p(T, 0.7, 0.4))})`, textShadow: "0 16px 50px rgba(0,0,0,0.9)" }}>زرد</div>
      <div style={{ fontFamily: FA, fontSize: 60, color: C.ink, opacity: p(T, 1.6, 0.3), textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>با خط‌های آبی و نشانِ شاه</div>
      <div style={{ fontFamily: FAB, fontSize: 42, color: "rgba(244,241,234,0.7)", marginTop: 40, opacity: p(T, 2.6, 0.3) }}>کی درست گفته بود؟ 👀</div>
    </div>
  </AbsoluteFill>);
};

// d5 · V17 coasting reel teaser: the hook with sound + «ریلزِ جدید»
export const D5_DUR = 10;
export const StoryD5: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r17.mp4")} volume={(f) => (f / D_FPS < 8 ? 1 : Math.max(0, 1 - (f / D_FPS - 8) / 2))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * p(T, 7.6, 0.5)})` }} />
    <Card T={T} at={7.8} q={<>تو هم تو سرازیری <Red>خلاص</Red> می‌کنی؟</>} chips={["آره 😅", "نه"]} foot="جوابش تو ریلزِ جدیده 👆" />
  </AbsoluteFill>);
};

// d6 · V19 «۵ ماه یا ۱۰ سال؟» teaser: the hook with sound + «تو چند سال؟»
export const D6_DUR = 13.5;
export const StoryD6: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r19.mp4")} volume={(f) => (f / D_FPS < 9.8 ? 1 : Math.max(0, 1 - (f / D_FPS - 9.8) / 1.5))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 9.6, 0.4)})` }} />
    <Card T={T} at={9.7} y={1000} q={<>تو <Red>چند سال</Red> طول می‌کشه ماشین‌دار شی؟</>} chips={["زیر ۵ سال", "۱۰ سال", "هیچ‌وقت 😅"]} foot="ریلزش تو پیجه 👆 · جوابتو دایرکت بده" />
  </AbsoluteFill>);
};

// d7 · Porsche 911 FPV beat clip (V24 drop) + «پورشه یا فراری؟»
export const D7_DUR = 10;
export const StoryD7: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r24.mp4")} volume={(f) => (f / D_FPS < 7.5 ? 1 : Math.max(0, 1 - (f / D_FPS - 7.5) / 1.5))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * p(T, 6.2, 0.4)})` }} />
    <Card T={T} at={6.3} y={1050} q={<>فقط <Red>یکی</Red>… کدوم؟</>} chips={["پورشه ۹۱۱ 🔵", "فراری F430 🔴"]} foot="جوابتو دایرکت بده 📩" />
  </AbsoluteFill>);
};

// d8 · night drift FPV clip (V26 drop) + light poll «تو بارون دریفت می‌کردی؟»
export const D8_DUR = 10;
export const StoryD8: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r26.mp4")} volume={(f) => (f / D_FPS < 7.5 ? 1 : Math.max(0, 1 - (f / D_FPS - 7.5) / 1.5))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * p(T, 6.2, 0.4)})` }} />
    <Card T={T} at={6.3} y={1050} q={<>تو <Red>بارون</Red> دریفت می‌کردی؟</>} chips={["آره 😈", "عمراً 😅"]} foot="ریلزِ پورشه تو پیجه 👆" />
  </AbsoluteFill>);
};

// d9 · teaser for «ناگفته‌ها #۱»: the spinning roundel hook (no answer shown) + poll «لوگوی BMW ملخِ هواپیماست؟»
export const D9_DUR = 10;
export const StoryD9: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r29.mp4")} muted />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * p(T, 2.8, 0.4)})` }} />
    <Card T={T} at={2.9} y={1050} q={<>لوگوی BMW <Red>ملخِ هواپیما</Red>ست؟</>} chips={["آره ✈️", "نه 🤔"]} foot="جوابش تو ریلزِ بعدی 👀" />
  </AbsoluteFill>);
};

// d10 · question teaser for «ناگفته‌ها #۲»: real aerial of a square full of Ferraris + «اسبِ فراری مالِ کی بود؟»
export const D10_DUR = 11;
export const StoryD10: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r30.mp4")} muted />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.5 * p(T, 4.9, 0.4)})` }} />
    <Brand />
    <Card T={T} at={5.1} y={1000} q={<>اسبِ فراری <Red>مالِ کی</Red> بود؟ 🐎</>} chips={["انزو فراری", "یه خلبانِ جنگ", "یه اسبِ مسابقه"]} foot="جوابش تو ناگفته‌ی بعدی 👀" />
  </AbsoluteFill>);
};

// d11 · V30 teaser (17:00): the reel's own hook (horse → «مالِ فراری نبود!» + narration), then a silent b&w beat
// (field of crosses, horses in silhouette) — no answer given — «پس مالِ کی بود؟ امشب ساعت ۶».
export const D11_DUR = 10.5;
export const StoryD11: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 3.55 ? <OffthreadVideo src={staticFile("stories/r30v.mp4")} />
      : T < 6.6 ? <Sequence from={Math.round(3.55 * D_FPS)} layout="none"><AbsoluteFill style={{ overflow: "hidden" }}><OffthreadVideo src={staticFile("v30/footage/w_cemetery.mp4")} trimBefore={Math.round(1.6 * D_FPS)} muted style={{ position: "absolute", height: 1920, width: 2560, maxWidth: "none", left: 0, filter: "grayscale(1) contrast(1.1) brightness(0.8)", transformOrigin: "20% 60%", transform: `scale(${1.05 + (T - 3.55) * 0.02})` }} /></AbsoluteFill></Sequence>
      : <Sequence from={Math.round(6.6 * D_FPS)} layout="none"><AbsoluteFill style={{ overflow: "hidden" }}><OffthreadVideo src={staticFile("v30/footage/horsesil.mp4")} trimBefore={Math.round(2 * D_FPS)} muted style={{ position: "absolute", height: 1920, width: 3413, maxWidth: "none", left: -900, filter: "contrast(1.1) brightness(0.75)" }} /></AbsoluteFill></Sequence>}
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * p(T, 3.6, 0.6)})` }} />
    {T >= 3.55 ? <Brand /> : null}
    {T >= 3.7 ? <div style={{ position: "absolute", top: 520, left: 60, right: 60, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 84, lineHeight: 1.3, color: C.ink, opacity: p(T, 3.7, 0.4), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      پشتِ این اسب<br />یه قصه‌ی <Red>غمگین</Red>ه…</div> : null}
    <Card T={T} at={6.8} y={1050} q={<>پس <Red>مالِ کی</Red> بود؟ 👀</>} chips={["امشب ساعت ۶"]} foot="ناگفته‌ها #۲ · صداتو روشن کن 🔊" />
  </AbsoluteFill>);
};

// d12 · V30 answer (22:00): the reel's pilot/war/Baracca stretch with the narration, then «جواب: یه خلبانِ جنگ»
export const D12_DUR = 10.5;
export const StoryD12: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r30w.mp4")} volume={(f) => (f / D_FPS < 8 ? 1 : Math.max(0.35, 1 - (f / D_FPS - 8) / 1.5))} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.8 * p(T, 6.0, 0.5)})` }} />
    <Card T={T} at={6.2} y={760} q={<>جواب: یه <Red>خلبانِ جنگ</Red> ✈️</>} chips={["فرانچسکو باراکا 🇮🇹"]} foot="کلِ قصه تو ریلزِ آخرِ پیجه 👆" />
  </AbsoluteFill>);
};

// d13 · ناگفته‌ها #۳ question (09:00): a real bison lowering its head, a horn close-up — «لامبورگینی اول چی می‌ساخت؟»
// (tractors are the answer, so no tractor on screen).
export const D13_DUR = 11;
export const StoryD13: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const crop = (fx: number, z: number) => ({ position: "absolute" as const, height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - fx * 3413 * z, top: (1920 - 1920 * z) / 2 });
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 4.2 ? <OffthreadVideo src={staticFile("stories/r31a.mp4")} muted style={{ ...crop(0.5, 1 + T * 0.03), filter: "contrast(1.12) saturate(0.85) brightness(0.9)" }} />
      : <Sequence from={Math.round(4.2 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r31b.mp4")} muted style={{ ...crop(0.3, 1.05 + (T - 4.2) * 0.02), filter: "contrast(1.1) saturate(0.8) brightness(0.8)" }} /></Sequence>}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.15 + 0.5 * p(T, 4.8, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 92, lineHeight: 1.25, color: C.ink, opacity: p(T, 0.3, 0.3), transform: `translateY(${(1 - outB(p(T, 0.3, 0.4))) * 40}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      گاوِ <span style={{ color: "#FFD21F" }}>لامبورگینی</span> 🐂</div>
    <div style={{ position: "absolute", top: 430, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 64, color: C.ink, opacity: p(T, 1.4, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      پشتش یه <Red>توهین</Red> بود…</div>
    <Card T={T} at={5.0} y={1020} q={<>لامبورگینی <Red>اول</Red> چی می‌ساخت؟</>} chips={["تراکتور", "هواپیما", "موتور"]} foot="جوابتو دایرکت بده · ناگفته‌ها #۳ 👀" />
  </AbsoluteFill>);
};

// d14 · V30 push (17:00, the reel barely got distributed): its 1918 beat with the narration (burning fall → field of crosses),
// then «قصه‌ی کاملش تو ریلزِ دیروز — دیدیش؟».
export const D14_DUR = 10.5;
export const StoryD14: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r30x.mp4")} volume={(f) => (f / D_FPS < 5.4 ? 1 : Math.max(0.3, 1 - (f / D_FPS - 5.4) / 1.2))} style={{ filter: `blur(${18 * p(T, 5.4, 0.5)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.7 * p(T, 5.4, 0.5)})` }} />
    <Card T={T} at={5.6} y={760} q={<>قصه‌ی <Red>اسبِ فراری</Red> 🐎<br />تو ریلزِ دیروزه</>} chips={["دیدم 🔥", "هنوز نه 👀"]} foot="بفرستش برای یه فراری‌باز 👆" />
  </AbsoluteFill>);
};

// d15 · answer to d13 (22:00): real tractors — «جواب: تراکتور 🚜», the insult story teased for ناگفته‌ها #۳.
export const D15_DUR = 10.5;
export const StoryD15: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const crop = (fx: number, z: number) => ({ position: "absolute" as const, height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - fx * 3413 * z, top: (1920 - 1920 * z) / 2 });
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 4.4 ? <OffthreadVideo src={staticFile("stories/r31c.mp4")} muted style={{ ...crop(0.36, 1.05 + T * 0.02), filter: "contrast(1.08) saturate(1.05)" }} />
      : <Sequence from={Math.round(4.4 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r31d.mp4")} muted style={{ ...crop(0.5, 1.0 + (T - 4.4) * 0.02), filter: "contrast(1.08) saturate(1.05)" }} /></Sequence>}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.2 + 0.45 * p(T, 2.8, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 80, lineHeight: 1.25, color: C.ink, opacity: p(T, 0.3, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      لامبورگینی اول…</div>
    <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 1.2, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 130, color: "#fff", background: C.red, padding: "0 40px 24px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 1.2, 0.35)))})`, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>تراکتور! 🚜</div>
    </div>
    <Card T={T} at={3.2} y={1100} q={<>بعد چرا <span style={{ color: "#FFD21F" }}>ماشین‌ساز</span> شد؟</>} chips={["یه توهین از انزو فراری 😤"]} foot="قصه‌ش تو ناگفته‌ها #۳ · به‌زودی 👀" />
  </AbsoluteFill>);
};
export const lerpS = (a: number, b: number, t: number) => a + (b - a) * t;

// d16 · ناگفته‌ها #۴ question (09:00): a real engine bay in the dark, a warm light sweep — «تو موتورخونه‌ی یه ابرماشین چی هست؟»
export const D16_DUR = 11;
export const StoryD16: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const z = 1.0 + T * 0.025;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r32a.mp4")} muted playbackRate={0.75} style={{ position: "absolute", height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - 0.62 * 3413 * z, top: (1920 - 1920 * z) / 2, filter: "contrast(1.15) brightness(0.85) saturate(0.9)" }} />
    <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${-30 + T * 18}%, rgba(255,196,64,0.28) ${-15 + T * 18}%, transparent ${0 + T * 18}%)`, mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.15 + 0.5 * p(T, 4.8, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 80, lineHeight: 1.25, color: C.ink, opacity: p(T, 0.3, 0.3), transform: `translateY(${(1 - outB(p(T, 0.3, 0.4))) * 40}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      تو موتورخونه‌ی یه ابرماشین…</div>
    <div style={{ position: "absolute", top: 420, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 64, color: C.ink, opacity: p(T, 1.6, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      یه فلزِ <span style={{ color: "#FFD21F" }}>گرون‌قیمت</span> هست 👀</div>
    <Card T={T} at={5.0} y={1020} q={<>کدوم <Red>فلز</Red>؟</>} chips={["طلا", "نقره", "پلاتین"]} foot="جوابتو دایرکت بده · ناگفته‌ها #۴ 👀" />
  </AbsoluteFill>);
};

// d17 · ناگفته‌ها #۳ teaser (17:00): Tuscan cypress road from the air → a real highland bull in the water —
// «یه جمله‌ی انزو فراری… یه رقیب ساخت» + «تو تیمِ اسبی یا گاو؟» (the insult itself is not revealed).
export const D17_DUR = 11;
export const StoryD17: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const crop = (fx: number, z: number) => ({ position: "absolute" as const, height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - fx * 3413 * z, top: (1920 - 1920 * z) / 2 });
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 4.3 ? <OffthreadVideo src={staticFile("stories/r31e.mp4")} muted style={{ ...crop(0.5, 1.05 + T * 0.03), filter: "contrast(1.08) saturate(1.05)" }} />
      : <Sequence from={Math.round(4.3 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r31f.mp4")} muted style={{ ...crop(0.62, 1.1 + (T - 4.3) * 0.02), filter: "contrast(1.1) saturate(0.95) brightness(0.9)" }} /></Sequence>}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.15 + 0.5 * p(T, 5.2, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 76, lineHeight: 1.25, color: C.ink, opacity: p(T, 0.3, 0.3), transform: `translateY(${(1 - outB(p(T, 0.3, 0.4))) * 40}px)`, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      یه جمله‌ی <Red>انزو فراری</Red>…</div>
    <div style={{ position: "absolute", top: 410, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 76, color: C.ink, opacity: p(T, 1.8, 0.3), transform: `scale(${lerpS(1.3, 1, outB(p(T, 1.8, 0.35)))})`, textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      یه <span style={{ color: "#FFD21F" }}>رقیب</span> ساخت 😤</div>
    <Card T={T} at={5.4} y={1020} q={<>تو تیمِ <Red>اسبی</Red> یا <span style={{ color: "#FFD21F" }}>گاو</span>؟</>} chips={["اسب 🐎", "گاو 🐂"]} foot="ناگفته‌ها #۳ · به‌زودی 👀" />
  </AbsoluteFill>);
};

// d18 · answer to d16 (comeback story): real gold bars → «جواب: طلا!» → the engine bay washed gold —
// «حدودِ ۱۶ گرم طلا تو موتورخونه‌ی یه ابرماشین · کدوم ماشین؟» (ناگفته‌ها #۴).
export const D18_DUR = 11;
export const StoryD18: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const crop = (fx: number, z: number) => ({ position: "absolute" as const, height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - fx * 3413 * z, top: (1920 - 1920 * z) / 2 });
  const g = p(T, 4.4, 0.8);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 4.4 ? <OffthreadVideo src={staticFile("stories/r32b.mp4")} muted style={{ ...crop(0.5, 1.05 + T * 0.03), filter: "contrast(1.1) saturate(1.1)" }} />
      : <Sequence from={Math.round(4.4 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r32a.mp4")} muted playbackRate={0.75} style={{ ...crop(0.62, 1.05 + (T - 4.4) * 0.02), filter: "contrast(1.15) brightness(0.85)" }} /></Sequence>}
    {T >= 4.4 ? <AbsoluteFill style={{ background: "#E8B23A", mixBlendMode: "color", opacity: 0.75 * g }} /> : null}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.15 + 0.5 * p(T, 5.4, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 72, color: C.ink, opacity: p(T, 0.3, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      جوابِ سؤالِ موتورخونه…</div>
    <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 1.2, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 140, color: "#0b0c0e", background: "#FFD21F", padding: "0 44px 26px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 1.2, 0.35)))})`, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>طلا! ✨</div>
    </div>
    {T >= 4.6 ? <div style={{ position: "absolute", top: 680, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 60, lineHeight: 1.3, color: C.ink, opacity: p(T, 4.6, 0.4), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      حدودِ <span style={{ color: "#FFD21F" }}>۱۶ گرم طلا</span><br />تو موتورخونه‌ی یه ابرماشین 😳</div> : null}
    <Card T={T} at={6.0} y={1080} q={<>کدوم <Red>ماشین</Red>؟ 🤔</>} chips={["مک‌لارن", "فراری", "بوگاتی"]} foot="جوابتو دایرکت بده · ناگفته‌ها #۴ 👀" />
  </AbsoluteFill>);
};

// d19 · poll (22:00): split screen — real highland bull (top) vs real fine-gold bars (bottom) — «ریلزِ بعدی کدوم؟»
export const D19_DUR = 10;
export const StoryD19: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const half = (src: string, top: number, fx: number) => (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: 960, overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(src)} muted style={{ position: "absolute", height: 960 * 1.25, width: 1707 * 1.25, maxWidth: "none", left: 540 - fx * 1707 * 1.25, top: -120 + T * -4, filter: "contrast(1.08) saturate(1.05)" }} />
    </div>);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {half("stories/r31g.mp4", 0, 0.48)}
    {half("stories/r32c.mp4", 960, 0.5)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 952, height: 16, background: "#FFD21F" }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.25 + 0.3 * p(T, 3.2, 0.5)})` }} />
    <Brand />
    <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 96, color: "#fff", opacity: p(T, 0.3, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>رازِ <span style={{ color: "#FFD21F" }}>گاو</span> 🐂</div>
    <div style={{ position: "absolute", top: 1380, left: 0, right: 0, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 96, color: "#fff", opacity: p(T, 0.9, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>رازِ <span style={{ color: "#FFD21F" }}>طلا</span> ✨</div>
    <Card T={T} at={3.4} y={760} q={<>ریلزِ <Red>بعدی</Red> کدوم باشه؟</>} chips={["لامبورگینی 🐂", "مک‌لارن ✨"]} foot="جوابتو دایرکت بده · ناگفته‌ها 👀" />
  </AbsoluteFill>);
};

// d20 · answer to d18 (22:00): fine-gold bars → engine bay — «جواب: مک‌لارن F1 · موتورش هم مالِ BMW بود!»
export const D20_DUR = 10.5;
export const StoryD20: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const crop = (fx: number, z: number) => ({ position: "absolute" as const, height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - fx * 3413 * z, top: (1920 - 1920 * z) / 2 });
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 4.6 ? <OffthreadVideo src={staticFile("stories/r32d.mp4")} muted style={{ ...crop(0.5, 1.08 + T * 0.03), filter: "contrast(1.1) saturate(1.1)" }} />
      : <Sequence from={Math.round(4.6 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r32a.mp4")} muted trimBefore={60} style={{ ...crop(0.55, 1.1 + (T - 4.6) * 0.02), filter: "contrast(1.15) brightness(0.8) sepia(0.35) saturate(1.3)" }} /></Sequence>}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.2 + 0.45 * p(T, 4.6, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 72, color: C.ink, opacity: p(T, 0.3, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>اون ابرماشینِ طلایی…</div>
    <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 1.2, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 118, color: "#fff", background: C.red, padding: "0 40px 24px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 1.2, 0.35)))})`, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>مک‌لارن F1 🏎️</div>
    </div>
    <Card T={T} at={4.9} y={1000} q={<>موتورش هم مالِ <span style={{ color: "#81C4FF" }}>BMW</span> بود! 😳</>} chips={["یادته ناگفته‌ی #۱؟"]} foot="قصه‌ی کاملش تو ناگفته‌ها #۴ · به‌زودی 👀" />
  </AbsoluteFill>);
};

// d21 · question for tonight's reel (V38, 09:00): clearing snow off a car → a modern key start —
// «ماشینتو چند دقیقه گرم می‌کنی؟» (the answer, ~30 s, stays for the reel).
export const D21_DUR = 10;
export const StoryD21: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  const crop = (fx: number, z: number) => ({ position: "absolute" as const, height: 1920 * z, width: 3413 * z, maxWidth: "none", left: 540 - fx * 3413 * z, top: (1920 - 1920 * z) / 2 });
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 4.6 ? <OffthreadVideo src={staticFile("stories/r38a.mp4")} muted style={{ ...crop(0.6, 1.0 + T * 0.02), filter: "contrast(1.08) saturate(1.05)" }} />
      : <Sequence from={Math.round(4.6 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r38b.mp4")} muted style={{ ...crop(0.36, 1.0 + (T - 4.6) * 0.03), filter: "contrast(1.1)" }} /></Sequence>}
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0.05) 35%, rgba(0,0,0,${0.15 + 0.5 * p(T, 4.8, 0.5)}))` }} />
    <Brand />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 84, lineHeight: 1.25, color: C.ink, opacity: p(T, 0.2, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      صبحای زمستون… 🥶</div>
    <Card T={T} at={4.9} y={1000} q={<>ماشینتو <Red>چند دقیقه</Red> گرم می‌کنی؟</>} chips={["۳۰ ثانیه", "۲ دقیقه", "۱۰ دقیقه"]} foot="جوابِ درستش امشب تو ریلز 👀" />
  </AbsoluteFill>);
};

// d22 · teaser for tonight's V38 (17:00): the reel's own hook (before the stamp, with the narration) → the page owner's
// own KMC cluster idling at 0.9 — «جوابش امشب ساعت ۶» (the 30-second answer is not shown).
export const D22_DUR = 10.5;
export const StoryD22: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {T < 2.95 ? <OffthreadVideo src={staticFile("stories/r38c.mp4")} />
      : <Sequence from={Math.round(2.95 * D_FPS)} layout="none"><OffthreadVideo src={staticFile("stories/r38d.mp4")} muted style={{ position: "absolute", width: 1080, height: 1920, transform: `scale(${1.05 + (T - 2.95) * 0.02})`, filter: "contrast(1.1)" }} /></Sequence>}
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * p(T, 3.0, 0.5)})` }} />
    {T >= 2.95 ? <Brand /> : null}
    {T >= 3.1 ? <div style={{ position: "absolute", top: 330, left: 50, right: 50, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 84, lineHeight: 1.25, color: C.ink, opacity: p(T, 3.1, 0.3), textShadow: "0 10px 40px rgba(0,0,0,0.95)" }}>
      خیلیا اینو<br /><Red>اشتباه</Red> انجام می‌دن 😬</div> : null}
    <Card T={T} at={5.2} y={1040} q={<>درستش <span style={{ color: "#FFD21F" }}>چند دقیقه‌ست</span>؟</>} chips={["امشب ساعت ۶ 👀"]} foot="«اشتباهِ رایج» · صداتو روشن کن 🔊" />
  </AbsoluteFill>);
};

// d23 · «ریلز جدید» (right after V38 went live): the reel's first 6 s with the narration → «ریلز جدید 🔥 تو پیجه»
export const D23_DUR = 10;
export const StoryD23: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r38e.mp4")} volume={(f) => (f / D_FPS < 5.6 ? 1 : Math.max(0, 1 - (f / D_FPS - 5.6) / 0.5))} style={{ filter: `blur(${16 * p(T, 6.0, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.6 * p(T, 6.0, 0.4)})` }} />
    {T >= 6.1 ? <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 6.1, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 120, color: "#fff", background: C.red, padding: "0 44px 26px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 6.1, 0.35)))})` }}>ریلز جدید 🔥</div>
    </div> : null}
    <Card T={T} at={6.6} y={880} q={<>جوابِ <span style={{ color: "#FFD21F" }}>چند دقیقه؟</span> اینجاست</>} chips={["ببینش 👆 تو پیجه"]} foot="بفرستش برای اونی که ۱۰ دقیقه گرم می‌کنه 😅" />
  </AbsoluteFill>);
};

// d24 · answer to d21 (22:00): the reel's «حدودِ سی ثانیه… بعد راه بیفت» beat with the narration → «جواب: ۳۰ ثانیه ✅»
export const D24_DUR = 10;
export const StoryD24: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r38f.mp4")} style={{ filter: `blur(${16 * p(T, 3.9, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.6 * p(T, 3.9, 0.4)})` }} />
    {T >= 4.0 ? <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 4.0, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 112, color: "#0b0c0e", background: "#3DDC84", padding: "0 44px 26px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 4.0, 0.35)))})` }}>جواب: ۳۰ ثانیه ✅</div>
    </div> : null}
    <Card T={T} at={4.6} y={860} q={<>بعد <span style={{ color: "#FFD21F" }}>آروم</span> راه بیفت 🐢</>} chips={["کاملش تو ریلزِ امروز 👆"]} foot="بفرستش برای اونی که ۱۰ دقیقه گرم می‌کنه 😅" />
  </AbsoluteFill>);
};

// D25 — 9:00 question: teaser for «فروشنده‌ها اینو بهت نمی‌گن» (owner's own footage)
export const D25_DUR = 10;
export const StoryD25: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r39a.mp4")} style={{ filter: `blur(${14 * p(T, 2.6, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.6, 0.4)})` }} />
    <Card T={T} at={3.0} y={700} q={<>داری ماشینِ <span style={{ color: "#FFD21F" }}>نو</span> تحویل می‌گیری…<br />اولین چیزی که چک می‌کنی چیه؟ 🤔</>} chips={["رنگ و بدنه 🎨", "لاستیک 🛞", "کیلومتر 🔢", "هیچی، امضا می‌کنم 😅"]} foot="یه چیزی هست که فروشنده‌ها هیچ‌وقت بهت نمی‌گن… به‌زودی 👀" />
  </AbsoluteFill>);
};

// D26 — 17:00 teaser: «فروشنده‌ها اینو بهت نمی‌گن» (owner's own footage, no answers revealed)
export const D26_DUR = 10;
export const StoryD26: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r39b.mp4")} style={{ filter: `blur(${12 * p(T, 2.4, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.4, 0.4)})` }} />
    {T >= 0.3 ? <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 0.3, 0.15) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 84, color: "#0b0c0e", background: "#FFD21F", padding: "0 40px 22px", borderRadius: 26, transform: `rotate(-2deg) scale(${lerpS(1.6, 1, outB(p(T, 0.3, 0.35)))})` }}>🤫 فروشنده‌ها نمی‌گن</div>
    </div> : null}
    <Card T={T} at={2.8} y={760} q={<>قبل از اینکه برگه‌ی تحویل رو <span style={{ color: "#FFD21F" }}>امضا</span> کنی…<br />۵ تا چیز رو باید با چشم خودت ببینی 👀</>} chips={["به‌زودی تو ریلز 🔔"]} foot="پیج رو فالو کن که از دستت نره · بفرستش برای اونی که داره ماشین می‌خره 🚗" />
  </AbsoluteFill>);
};

// D27 — 22:00 poll: «تو جاده با چند می‌ری؟» over the new animated hook (teases the time-saving reel, no answer)
export const D27_DUR = 10;
export const StoryD27: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r40a.mp4")} style={{ filter: `blur(${14 * p(T, 3.1, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 3.1, 0.4)})` }} />
    <Card T={T} at={3.4} y={640} q={<>تو جاده معمولاً<br />با <span style={{ color: "#FFD21F" }}>چند</span> می‌ری؟ 🛣️</>} chips={["۱۰۰ 🚗", "۱۱۰", "۱۲۰ 🏎️", "بیشتر 😅"]} foot="جواب علمی‌ش به‌زودی تو ریلز… شوکه می‌شی 👀" />
  </AbsoluteFill>);
};

// D28 — 9:00 challenge: «کدوم بیشتر زمان ذخیره می‌کنه؟ ۴۰→۵۰ یا ۸۰→۱۳۰» (answer in tonight's reel)
export const D28_DUR = 10;
export const StoryD28: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r40b.mp4")} style={{ filter: `blur(${12 * p(T, 3.6, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 3.6, 0.4)})` }} />
    <Card T={T} at={3.8} y={640} q={<>تو ۱ کیلومتر، کدوم بیشتر<br />زمان <span style={{ color: "#FFD21F" }}>ذخیره</span> می‌کنه؟ 🤔</>} chips={["الف: ۴۰ ← ۵۰", "ب: ۸۰ ← ۱۳۰"]} foot="جوابش امشب تو ریلز… بیشتر آدما اشتباه می‌گن 😳" />
  </AbsoluteFill>);
};

// D29 — answer to d28: «الف (۴۰ ← ۵۰)» with the 1-km race from V40B; points to the reel
export const D29_DUR = 10;
export const StoryD29: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r40c.mp4")} style={{ filter: `blur(${12 * p(T, 4.9, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 4.9, 0.4)})` }} />
    {T >= 5.0 ? <div style={{ position: "absolute", top: 460, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 5.0, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 104, color: "#0b0c0e", background: "#3DDC84", padding: "0 44px 26px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 5.0, 0.35)))})` }}>جواب: الف ✅</div>
    </div> : null}
    <Card T={T} at={5.6} y={800} q={<>۴۰ ← ۵۰: <span style={{ color: "#3DDC84" }}>۱۸ ثانیه</span> جلو<br />۸۰ ← ۱۳۰: فقط <span style={{ color: "#E3262C" }}>۱۷ ثانیه</span> 😳</>} chips={["کاملش تو ریلز 👆"]} foot="بفرستش برای اونی که همیشه گازشو گرفته 🏎️" />
  </AbsoluteFill>);
};

// D30 — poll: which «اشتباهِ رایج» next? (background: the 3600/v curve from V40B)
export const D30_DUR = 10;
export const StoryD30: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r40d.mp4")} style={{ filter: `blur(${12 * p(T, 3.2, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 3.2, 0.4)})` }} />
    <Card T={T} at={3.4} y={600} q={<>«اشتباهِ رایج» بعدی<br />کدوم باشه؟ 🤔</>} chips={["باد لاستیک: صبح یا بعد رانندگی؟ 🛞", "کولر واقعاً بنزین می‌خوره؟ ❄️", "دست‌دوم: ۵ جای مخفی 🔍"]} foot="کامنت کن یا ریپلای بزن 👇" />
  </AbsoluteFill>);
};

// D31 — 14:00 question: tyre pressure — check it in the morning or after driving? (answer at 20:30)
export const D31_DUR = 10;
export const StoryD31: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r41a.mp4")} style={{ filter: `blur(${12 * p(T, 2.6, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.6, 0.4)})` }} />
    <Card T={T} at={2.8} y={640} q={<>باد لاستیک رو کِی<br />باید <span style={{ color: "#FFD21F" }}>چک</span> کنی؟ 🛞</>} chips={["صبح، قبل رانندگی 🌅", "بعد رانندگی 🚗", "فرقی نمی‌کنه 🤷"]} foot="جوابش امشب ساعت ۲۰:۳۰ 👀" />
  </AbsoluteFill>);
};

// D32 — 20:30 answer to d31: check tyre pressure cold (morning, before driving). Source: NHTSA Tire Safety.
export const D32_DUR = 10;
export const StoryD32: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r41b.mp4")} style={{ filter: `blur(${12 * p(T, 2.4, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.4, 0.4)})` }} />
    {T >= 2.5 ? <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 2.5, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 92, color: "#0b0c0e", background: "#3DDC84", padding: "0 40px 24px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 2.5, 0.35)))})` }}>جواب: صبح ✅</div>
    </div> : null}
    <Card T={T} at={3.1} y={760} q={<>با لاستیکِ <span style={{ color: "#FFD21F" }}>سرد</span> چک کن؛<br />گرم که بشه، باد بیشتر نشون می‌ده 🌡️</>} chips={["عدد درست: برچسب درِ راننده 🚪"]} foot="منبع: NHTSA · بفرستش برای رفیقت 🛞" />
  </AbsoluteFill>);
};

// D33 — 14:00 question: does the car A/C really burn more fuel? (answer at 20:30)
export const D33_DUR = 10;
export const StoryD33: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r42a.mp4")} style={{ filter: `blur(${12 * p(T, 2.6, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.6, 0.4)})` }} />
    <Card T={T} at={2.8} y={640} q={<>کولر ماشین واقعاً<br /><span style={{ color: "#FFD21F" }}>بنزین</span> بیشتری می‌خوره؟ ❄️⛽</>} chips={["آره، خیلی 😱", "یه کم 🤏", "نه اصلاً 🙅"]} foot="جوابش امشب ساعت ۲۰:۳۰ 👀" />
  </AbsoluteFill>);
};

// D34 — 20:30 answer to d33: yes, A/C costs fuel (fueleconomy.gov: >25% in very hot weather, short trips); highway → windows add drag.
export const D34_DUR = 10;
export const StoryD34: React.FC = () => {
  const T = useCurrentFrame() / D_FPS;
  return (<AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("stories/r42b.mp4")} style={{ filter: `blur(${12 * p(T, 2.4, 0.4)}px)` }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 * p(T, 2.4, 0.4)})` }} />
    {T >= 2.5 ? <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p(T, 2.5, 0.1) }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 92, color: "#0b0c0e", background: "#3DDC84", padding: "0 40px 24px", borderRadius: 30, transform: `rotate(-3deg) scale(${lerpS(1.8, 1, outB(p(T, 2.5, 0.35)))})` }}>جواب: آره ✅</div>
    </div> : null}
    <Card T={T} at={3.1} y={760} q={<>تو گرمای شدید و مسیر کوتاه<br />تا <span style={{ color: "#FFD21F" }}>بیشتر از ۲۵٪</span> مصرف بالا می‌ره 🌡️</>} chips={["تو اتوبان: کولر بهتر از شیشه‌ی باز 🪟"]} foot="منبع: fueleconomy.gov · بفرستش برای رفیقت ❄️" />
  </AbsoluteFill>);
};
