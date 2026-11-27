// کاروسل دریچه (۱۰۸۰×۱۳۵۰، ۴:۵) — هویت باگ ۰۱: مغز نورانی، HUD، مشکی و طلایی، چیپ «باگ NN».
// هر باگ: ۷ اسلاید (هوک ← ۳ دلیل/ایده ← ۲ خبر/ابزار ← جمع‌بندی و Save/Send). متن طلایی بین [[ ]].
import React from "react";
import { AbsoluteFill, Composition, Img, staticFile } from "remotion";
import { C, F } from "../v36/Look";

const W = 1080, H = 1350, GOLD = "#F5A623";
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
type Slide = { bg: string; kicker?: string; title: string; body?: string; source?: string; big?: string; list?: string[]; cta?: string };
type Deck = { id: string; bug: string; topic: string; slides: Slide[] };

const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\[\[[^\]]+\]\])/).map((p, i) => (p.startsWith("[[") ? <span key={i} style={{ color: GOLD }}>{p.slice(2, -2)}</span> : <React.Fragment key={i}>{p}</React.Fragment>))}
  </>
);

export const DECKS: Deck[] = [
  {
    id: "b03",
    bug: "۰۳",
    topic: "مغزِ عاشق",
    slides: [
      { bg: "carousel/b03/bg1.jpg", kicker: "باگِ مغز", title: "[[۳ دلیلِ علمی]] که نمی‌تونی فراموشش کنی", body: "و ۲ خبرِ خوب که کمتر کسی بهت گفته", cta: "ورق بزن ←" },
      { bg: "carousel/b03/bg2.jpg", big: "۱", title: "مغزت داره [[ترک]] می‌کنه", body: "دانشمندا مغزِ آدم‌هایی رو که تازه ترک شده بودن ولی هنوز عاشق بودن اسکن کردن. دیدنِ عکسِ اون آدم، همون بخش‌هایی رو روشن کرد که تو ولع و اعتیاد فعاله.", source: "fMRI · Fisher et al. · 2010" },
      { bg: "carousel/b03/bg3.jpg", big: "۲", title: "اسمش «[[جاذبه‌ی ناکامی]]»ه", body: "هرچی بیشتر از دستش می‌دی، مغزت بیشتر می‌خوادش. این ضعفِ تو نیست؛ یه واکنشِ شناخته‌شده‌ی مغزه.", source: "Helen Fisher · Why We Love · 2004" },
      { bg: "carousel/b03/bg4.jpg", big: "۳", title: "یه نشونه کافیه", body: "واسه همین یه عکس، یه آهنگ یا یه پیامِ قدیمی می‌تونه دوباره همه‌چی رو زنده کنه.", list: ["🖼 یه عکس", "🎵 یه آهنگ", "💬 یه پیامِ قدیمی"] },
      { bg: "carousel/b03/bg5.jpg", kicker: "خبرِ خوبِ ۱", title: "[[زمان]] واقعاً کار می‌کنه", body: "تو همون اسکن، هرچی از جدایی بیشتر گذشته بود، فعالیتِ بخشِ وابستگی آروم‌تر بود.", source: "Fisher et al. · 2010" },
      { bg: "carousel/b03/bg6.jpg", kicker: "خبرِ خوبِ ۲", title: "نوشتنِ [[عیب‌ها]] عشق رو کمتر می‌کنه", body: "تو یه آزمایش، فکر کردن و نوشتن درباره‌ی عیب‌های اون رابطه، حسِ عشق رو کمتر کرد؛ هرچند همون لحظه حال رو بدتر کرد.", source: "Langeslag & Sanchez · 2018" },
      { bg: "carousel/b03/bg7.jpg", kicker: "امشب", title: "به‌جای عکساش، این لیست رو بنویس:", list: ["«چی اذیتم می‌کرد؟»", "۱. …", "۲. …"], cta: "📌 Save کن · 📤 بفرست واسه کسی که هنوز منتظرِ پیامشه" },
    ],
  },
];

const SlideView: React.FC<{ d: Deck; i: number }> = ({ d, i }) => {
  const s = d.slides[i];
  const n = d.slides.length;
  const first = i === 0;
  return (
    <AbsoluteFill style={{ background: "#05070c", direction: "rtl" }}>
      <Img src={staticFile(s.bg)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) saturate(1.1)" }} />
      <AbsoluteFill style={{ background: first ? "linear-gradient(180deg, rgba(5,7,12,0.55) 0%, rgba(5,7,12,0.35) 35%, rgba(5,7,12,0.88) 100%)" : "linear-gradient(180deg, rgba(5,7,12,0.7) 0%, rgba(5,7,12,0.55) 40%, rgba(5,7,12,0.92) 100%)" }} />
      {/* HUD */}
      {[[40, 40, 1, 1], [W - 110, 40, -1, 1], [40, H - 110, 1, -1], [W - 110, H - 110, -1, -1]].map(([x, y, sx, sy], k) => (
        <div key={k} style={{ position: "absolute", left: x, top: y, width: 70, height: 70, borderTop: sy > 0 ? `3px solid ${C.ice}` : undefined, borderBottom: sy < 0 ? `3px solid ${C.ice}` : undefined, borderLeft: sx > 0 ? `3px solid ${C.ice}` : undefined, borderRight: sx < 0 ? `3px solid ${C.ice}` : undefined, opacity: 0.7 }} />
      ))}
      {/* لوگو بالا چپ + شماره‌ی اسلاید */}
      <div style={{ position: "absolute", top: 66, left: 66, direction: "rtl", display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 6px 8px", borderRadius: 999, background: "rgba(5,7,12,0.75)", border: "1px solid rgba(245,166,35,0.45)" }}>
        <div style={{ width: 36, height: 36, borderRadius: 18, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 7, height: 16, borderRadius: 2, background: GOLD, boxShadow: `0 0 10px ${GOLD}` }} />
        </div>
        <div style={{ font: `800 24px ${F.black}`, color: "#fff" }}>دریچه</div>
      </div>
      <div style={{ position: "absolute", top: 72, right: 72, font: `500 26px ${F.hud}`, color: C.ice, letterSpacing: 3, direction: "ltr" }}>{fa(i + 1)} / {fa(n)}</div>
      <div style={{ position: "absolute", top: 140, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 26px", borderRadius: 999, background: "rgba(5,7,12,0.7)", border: "1px solid rgba(245,166,35,0.5)", font: `800 30px ${F.black}`, color: C.bone }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: GOLD, boxShadow: `0 0 12px ${GOLD}` }} />باگ {d.bug} · <span style={{ color: GOLD }}>{d.topic}</span>
        </div>
      </div>
      {/* محتوا */}
      <div style={{ position: "absolute", left: 90, right: 90, bottom: first ? 230 : 200, textAlign: "right" }}>
        {s.big && <div style={{ font: `200px/0.9 ${F.num}`, color: GOLD, textShadow: `0 0 40px rgba(245,166,35,0.5)`, marginBottom: 10 }}>{s.big}</div>}
        {s.kicker && <div style={{ display: "inline-block", padding: "6px 22px", borderRadius: 999, background: GOLD, font: `800 30px ${F.black}`, color: "#000", marginBottom: 22 }}>{s.kicker}</div>}
        <div style={{ font: `900 ${first ? 96 : 74}px/1.3 ${F.black}`, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}><Rich text={s.title} /></div>
        {s.body && <div style={{ marginTop: 26, font: `700 ${first ? 46 : 40}px/1.6 ${F.text}`, color: "rgba(242,239,232,0.92)", textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>{s.body}</div>}
        {s.list && (
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 14 }}>
            {s.list.map((x, k) => (
              <div key={k} style={{ padding: "14px 26px", borderRadius: 16, background: k === 0 && !s.body ? "rgba(242,239,232,0.95)" : "rgba(5,7,12,0.72)", border: "1px solid rgba(245,166,35,0.35)", font: `800 42px ${F.black}`, color: k === 0 && !s.body ? "#14161c" : C.bone }}>{x}</div>
            ))}
          </div>
        )}
      </div>
      {s.source && (
        <div style={{ position: "absolute", bottom: 120, left: 90, direction: "ltr", display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 10, background: "rgba(5,7,12,0.8)", border: "1px solid rgba(245,166,35,0.45)", font: `500 24px ${F.hud}`, color: C.bone }}>
          <span style={{ width: 9, height: 9, borderRadius: 5, background: GOLD }} />{s.source}
        </div>
      )}
      {s.cta && <div style={{ position: "absolute", bottom: 120, right: 90, left: 90, textAlign: first ? "left" : "center", font: `800 ${first ? 40 : 34}px ${F.black}`, color: GOLD }}>{s.cta}</div>}
      {!first && !s.cta && i < n - 1 && <div style={{ position: "absolute", bottom: 124, right: 90, font: `700 30px ${F.text}`, color: "rgba(242,239,232,0.7)" }}>ورق بزن ←</div>}
    </AbsoluteFill>
  );
};

export const DaricheCarousels: React.FC = () => (
  <>
    {DECKS.flatMap((d) => d.slides.map((_, i) => <Composition key={`${d.id}-${i}`} id={`DCar-${d.id}-${i + 1}`} component={() => <SlideView d={d} i={i} />} durationInFrames={1} fps={30} width={W} height={H} />))}
  </>
);
