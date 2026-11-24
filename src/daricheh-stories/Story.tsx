// قالب استوری دریچه (۷ ثانیه، ۱۰۸۰×۱۹۲۰): فوتیج متحرک تیره + HUD + متن طلایی.
// منطقه‌ی امن استوری: بالای ۲۶۰ و پایین ۱۵۸۰ (نوار پروفایل و نوار ریپلای اینستاگرام).
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../v36/Look";
import { STORIES, StoryCard } from "./data";

const W = 1080, H = 1920, FPS = 30;
const GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** [[طلایی]] */
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\[\[[^\]]+\]\])/).map((p, i) =>
      p.startsWith("[[") ? <span key={i} style={{ color: GOLD }}>{p.slice(2, -2)}</span> : <React.Fragment key={i}>{p}</React.Fragment>,
    )}
  </>
);
const In: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, children, style }) => {
  const k = ease(ramp(t, at, at + 0.45));
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * 40}px)`, ...style }}>{children}</div>;
};
const Chip: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: 999, background: "rgba(8,8,8,0.75)", border: "1.5px solid rgba(245,166,35,0.45)", font: `700 36px ${F.text}`, color: C.bone, direction: "rtl" }}>
    <span style={{ width: 14, height: 14, borderRadius: 7, background: GOLD, boxShadow: `0 0 14px ${GOLD}` }} />
    {text}
  </div>
);
const Src: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 12, background: "rgba(8,8,8,0.78)", border: "1px solid rgba(245,166,35,0.45)", font: `500 28px ${F.hud}`, color: C.bone, letterSpacing: 1 }}>
    <span style={{ width: 10, height: 10, borderRadius: 5, background: GOLD }} />
    {text}
  </div>
);

const Stroop: React.FC<{ t: number }> = ({ t }) => {
  const words = [["قرمز", "#3fa7ff"], ["سبز", "#ff4d3a"], ["آبی", "#ffd23f"], ["زرد", "#3fdc7a"], ["قرمز", "#3fdc7a"], ["آبی", "#ff4d3a"]];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 360px)", gap: "12px 40px", justifyContent: "center", direction: "rtl" }}>
      {words.map(([w, c], i) => (
        <In key={i} t={t} at={1.2 + i * 0.18}>
          <div style={{ font: `100px/1.1 ${F.num}`, color: c, textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.7)" }}>{w}</div>
        </In>
      ))}
    </div>
  );
};
const BlindSpot: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "relative", width: W, height: 260 }}>
    <div style={{ position: "absolute", left: 110, top: 50, font: `160px/1 ${F.hud}`, color: C.bone }}>+</div>
    <div style={{ position: "absolute", left: 850, top: 85, width: 90, height: 90, borderRadius: 45, background: GOLD, boxShadow: `0 0 ${20 + 10 * Math.sin(t * 4)}px ${GOLD}` }} />
  </div>
);

const Card: React.FC<{ s: StoryCard }> = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = f / FPS, end = durationInFrames / FPS;
  const big = s.kind === "fact";
  return (
    <AbsoluteFill style={{ background: "#080808" }}>
      <AbsoluteFill style={{ transform: `scale(${1.12 + 0.06 * (t / end)})` }}>
        <OffthreadVideo src={staticFile(s.bg)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.45) saturate(0.9)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.75) 0%, rgba(8,8,8,0.25) 35%, rgba(8,8,8,0.35) 65%, rgba(8,8,8,0.9) 100%)" }} />
      {/* HUD */}
      <div style={{ position: "absolute", left: 60, top: 270, font: `500 24px ${F.hud}`, color: C.ice, letterSpacing: 4, opacity: 0.8 }}>DARICHEH // STORY</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1600, height: 4, background: "rgba(245,166,35,0.2)", borderRadius: 2 }}>
        <div style={{ width: `${100 * (t / end)}%`, height: "100%", background: GOLD, borderRadius: 2, boxShadow: `0 0 12px ${GOLD}` }} />
      </div>
      <AbsoluteFill style={{ padding: "330px 80px 0", alignItems: "center", direction: "rtl", textAlign: "center" }}>
        <In t={t} at={0.05}><Chip text={s.kicker} /></In>
        <div style={{ height: big ? 40 : 70 }} />
        {s.kind === "sticker" ? (
          <>
            <In t={t} at={0.3}><div style={{ font: `900 ${s.title.length > 40 ? 78 : 88}px/1.4 ${F.black}`, color: C.bone, textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}><Rich text={s.title} /></div></In>
            {s.sub && <In t={t} at={0.9} style={{ marginTop: 26 }}><div style={{ font: `700 44px/1.5 ${F.text}`, color: "rgba(242,239,232,0.85)" }}>{s.sub}</div></In>}
            {/* جای خالیِ استیکر (نظرسنجی/سؤال/کوییز) که صاحب پیج در اپ می‌گذارد */}
            <In t={t} at={1.3} style={{ marginTop: 40 }}><div style={{ font: `800 42px ${F.black}`, color: GOLD, transform: `translateY(${8 * Math.sin(t * 5)}px)` }}>👇</div></In>
          </>
        ) : s.kind === "vote" ? (
          <>
            <In t={t} at={0.3}><div style={{ font: `900 86px/1.35 ${F.black}`, color: C.bone }}><Rich text={s.title} /></div></In>
            <div style={{ height: 60 }} />
            {s.options!.map((o, i) => (
              <In key={i} t={t} at={0.9 + i * 0.35} style={{ width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "34px 36px", margin: "0 0 30px", borderRadius: 28, background: "rgba(8,8,8,0.7)", border: `2px solid ${i ? "rgba(127,211,255,0.6)" : "rgba(245,166,35,0.7)"}` }}>
                  <div style={{ font: `110px/1 ${F.num}`, color: i ? C.ice : GOLD }}>{["۱", "۲"][i]}</div>
                  <div style={{ font: `800 54px/1.4 ${F.black}`, color: C.bone, textAlign: "right" }}><Rich text={o} /></div>
                </div>
              </In>
            ))}
          </>
        ) : (
          <>
            <In t={t} at={0.3}>
              <div style={{ font: big ? `360px/1 ${F.num}` : `900 ${s.title.length > 60 ? 74 : 86}px/1.4 ${F.black}`, color: C.bone, textShadow: "0 6px 30px rgba(0,0,0,0.85)" }}>
                <Rich text={s.title} />
              </div>
            </In>
            {s.kind === "stroop" && <><div style={{ height: 40 }} /><Stroop t={t} /></>}
            {s.kind === "blindspot" && <><div style={{ height: 80 }} /><BlindSpot t={t} /></>}
            {s.sub && (
              <In t={t} at={s.kind === "stroop" ? 2.6 : 1.0} style={{ marginTop: s.kind === "stroop" ? 24 : 50 }}>
                <div style={{ font: `700 50px/1.55 ${F.text}`, color: "rgba(242,239,232,0.9)" }}>{s.sub}</div>
              </In>
            )}
          </>
        )}
        <div style={{ flex: 1 }} />
      </AbsoluteFill>
      {/* پایین: منبع + دعوت */}
      <div style={{ position: "absolute", top: 1390, left: 0, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        {s.source && <In t={t} at={1.6}><Src text={s.source} /></In>}
        {s.cta && (
          <In t={t} at={2.0}>
            <div style={{ direction: "rtl", font: `800 46px ${F.black}`, color: GOLD, transform: `translateY(${6 * Math.sin(t * 5)}px)` }}>{s.cta}</div>
          </In>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const DaricheStories: React.FC = () => (
  <>
    {STORIES.map((s) => (
      <Composition key={s.id} id={`DStory-${s.id}`} component={() => <Card s={s} />} durationInFrames={Math.round((s.dur ?? 7) * FPS)} fps={FPS} width={W} height={H} />
    ))}
  </>
);
