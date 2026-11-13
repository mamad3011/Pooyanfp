// Sample product reel for an online kids-clothing shop: «۳ اشتباه موقع خرید لباس بچه» → CTA.
// No narration: on-screen text + music + sfx (mixed afterwards with ffmpeg). Footage: Coverr / Mixkit (free licences).
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { FootageTime, Media, useT, type Manifest } from "../footage/footage";
import man from "./footage.json";

const MAN = man as unknown as Manifest;
export const SHOP_FPS = 30;
const W = 1080, H = 1920;
// palette: warm cream + coral (one family), dark cocoa text
const CREAM = "#FFF4E8", CORAL = "#FF6F59", COCOA = "#3B2A22", GREEN = "#2FB37A";
const BRAND = "پوشینو";

// cuts on the music's beat grid (120 BPM, music starts on a downbeat at t=0)
type S = { name: string; at: number; until: number; focus: [number, number]; pan?: [number, number]; from?: number; push?: number };
const SHOTS: S[] = [
  { name: "s01a", at: 0, until: 3.5, focus: [0.56, 0.4], push: 0.08 },
  { name: "s02a", at: 3.5, until: 7.5, focus: [0.36, 0.5], pan: [0.06, 0] },
  { name: "s03a", at: 7.5, until: 11.5, focus: [0.5, 0.5], pan: [-0.05, 0], push: 0.1, from: 1.5 },
  { name: "s04a", at: 11.5, until: 15.5, focus: [0.55, 0.45] },
  { name: "s05a", at: 15.5, until: 19.5, focus: [0.36, 0.5], pan: [0.04, 0] },
  { name: "s06a", at: 19.5, until: 25.5, focus: [0.68, 0.5], pan: [-0.04, 0] },
];
export const SHOP_END = 25.5;
export const SHOP_FRAMES = Math.round(SHOP_END * SHOP_FPS);

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const out3 = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
/** overshoot ease: arrives fast, settles soft */
const back = (x: number) => { const c = 1.9; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
/** 0→1 over d seconds starting at a */
const k = (t: number, a: number, d = 0.35) => clamp((t - a) / d);
/** visible between a and b with soft edges */
const win = (t: number, a: number, b: number, fin = 0.3, fout = 0.25) => clamp((t - a) / fin) * clamp((b - t) / fout);

// ───────── footage track: zoom-punch + motion blur on every cut ─────────
const Bed: React.FC = () => {
  const t = useT();
  const i = Math.max(0, SHOTS.findIndex((s, n) => t >= s.at && (n === SHOTS.length - 1 || t < SHOTS[n + 1].at)));
  const s = SHOTS[i];
  const p = k(t, s.at, 0.38);
  const scale = 1 + 0.16 * (1 - out3(p));
  const blur = 14 * (1 - out3(p * 1.4));
  const dx = i === 0 ? 0 : (i % 2 ? -1 : 1) * 140 * (1 - out3(p));
  const end = i === SHOTS.length - 1;
  return (
    <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <Media clip={MAN.clips[s.name]} name={s.name} t0={s.at} len={s.until - s.at} w={W} h={H} from={s.from} focus={s.focus} pan={s.pan} push={s.push ?? 0.06} grade="warm" />
      {end && <AbsoluteFill style={{ background: `rgba(40,24,18,${0.62 * out3(k(t, s.at + 0.2, 0.6))})`, backdropFilter: `blur(${8 * out3(k(t, s.at + 0.2, 0.6))}px)` }} />}
    </AbsoluteFill>
  );
};

// ───────── small vector icons (no emoji: they render differently on every phone) ─────────
const XIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#E8453C" /><path d="M32 32 L68 68 M68 32 L32 68" stroke="#fff" strokeWidth="11" strokeLinecap="round" /></svg>
);
const Check: React.FC<{ size: number; draw?: number }> = ({ size, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill={GREEN} /><path d="M28 52 L44 67 L73 36" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="70" strokeDashoffset={70 * (1 - draw)} /></svg>
);
const Hanger: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M50 22 C50 14 58 12 58 6 C58 1 54 -1 50 -1 C46 -1 43 2 43 6" transform="translate(0 6)" /><path d="M50 28 L6 54 C3 56 4 59 8 59 L92 59 C96 59 97 56 94 54 Z" /></svg>
);
const Truck: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 100 70" fill="none" stroke={color} strokeWidth="6" strokeLinejoin="round"><path d="M4 10 H60 V52 H4 Z" /><path d="M60 24 H80 L94 38 V52 H60" /><circle cx="22" cy="56" r="8" fill={color} /><circle cx="78" cy="56" r="8" fill={color} /></svg>
);
const Bookmark: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size * 0.75} height={size} viewBox="0 0 75 100"><path d="M8 6 H67 V94 L37.5 72 L8 94 Z" fill={color} /></svg>
);

// ───────── top progress: «اشتباه ۱ از ۳» ─────────
const Progress: React.FC = () => {
  const t = useT();
  const o = win(t, 3.5, 15.5, 0.3, 0.3);
  if (o <= 0) return null;
  const n = t < 7.5 ? 0 : t < 11.5 ? 1 : 2;
  return (
    <div style={{ position: "absolute", top: 228, left: 0, width: W, display: "flex", justifyContent: "center", gap: 14, direction: "rtl", opacity: o }}>
      {[0, 1, 2].map((i) => {
        const fill = i < n ? 1 : i > n ? 0 : clamp((t - [3.5, 7.5, 11.5][i]) / 4);
        return (
          <div key={i} style={{ width: 190, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.35)", overflow: "hidden", direction: "rtl" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: CORAL, marginLeft: "auto" }} />
          </div>
        );
      })}
    </div>
  );
};

// ───────── 0–3.5 s: the hook ─────────
const Hook: React.FC = () => {
  const t = useT();
  if (t > 3.6) return null;
  const leave = clamp((3.5 - t) / 0.22);
  const a = back(k(t, 0.05, 0.4)), b = back(k(t, 0.45, 0.45)), c = out3(k(t, 1.0, 0.4)), x = back(k(t, 1.5, 0.3));
  const shake = t > 0.45 && t < 0.9 ? Math.sin(t * 90) * 6 * (0.9 - t) * 2 : 0;
  return (
    <div style={{ position: "absolute", top: 330, left: 0, width: W, direction: "rtl", textAlign: "center", opacity: leave, transform: `translateY(${(1 - leave) * -60}px)` }}>
      <div style={{ font: `118px/1.1 "${FONT_NUM}"`, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.55), 0 8px 40px rgba(0,0,0,0.45)", opacity: clamp(a * 2), transform: `scale(${0.6 + 0.4 * a})` }}>مامان‌ها!</div>
      <div style={{ position: "relative", display: "inline-block", marginTop: 6, font: `250px/1.0 "${FONT_NUM}"`, color: CORAL, textShadow: "0 10px 50px rgba(0,0,0,0.35)", opacity: clamp(b * 2), transform: `scale(${0.4 + 0.6 * b}) translateX(${shake}px) rotate(${-3 + shake * 0.2}deg)` }}>
        ۳ اشتباه
        <div style={{ position: "absolute", left: -135, top: 20, transform: `scale(${x}) rotate(${(1 - x) * -40}deg)`, opacity: clamp(x * 3) }}><XIcon size={120} /></div>
      </div>
      <div style={{ marginTop: 26, display: "inline-block", padding: "14px 40px 22px", borderRadius: 26, background: CREAM, font: `78px/1.25 "${FONT_NUM}"`, color: COCOA, opacity: c, transform: `translateY(${(1 - c) * 40}px)`, boxShadow: "0 18px 50px rgba(0,0,0,0.25)" }}>
        موقع خرید لباس بچه
      </div>
    </div>
  );
};

// ───────── 3.5–15.5 s: the three mistakes ─────────
const TIPS = [
  { at: 3.5, n: "۱", bad: "سایز دقیق نخرید", fix: ["بچه زود بزرگ می‌شه؛", "یه سایز بزرگ‌تر بگیرید"], hl: "بزرگ‌تر" },
  { at: 7.5, n: "۲", bad: "فقط رنگ رو نبینید", fix: ["اول جنس رو ببینید:", "نخ‌پنبه، نرم و خنک"], hl: "نخ‌پنبه" },
  { at: 11.5, n: "۳", bad: "راحتی رو فراموش نکنید", fix: ["دکمه‌ی جلوباز بگیرید؛", "پوشیدن و درآوردن راحت"], hl: "جلوباز" },
];
const Tip: React.FC<{ tip: (typeof TIPS)[number] }> = ({ tip }) => {
  const t = useT();
  const a = tip.at, b = tip.at + 4;
  const o = win(t, a, b, 0.05, 0.2);
  if (o <= 0) return null;
  const nb = back(k(t, a + 0.12, 0.38)), tl = out3(k(t, a + 0.3, 0.35)), fx = out3(k(t, a + 1.25, 0.35)), ck = k(t, a + 1.35, 0.35);
  const mark = (line: string) => {
    const [x, ...rest] = line.split(tip.hl);
    return rest.length ? <>{x}<span style={{ color: "#FFB39F" }}>{tip.hl}</span>{rest.join(tip.hl)}</> : line;
  };
  return (
    <div style={{ position: "absolute", top: 1010, left: 0, width: W, direction: "rtl", opacity: o, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* number badge */}
      <div style={{ width: 170, height: 170, borderRadius: 85, background: CORAL, display: "flex", alignItems: "center", justifyContent: "center", font: `150px/1 "${FONT_NUM}"`, color: "#fff", paddingTop: 22, boxSizing: "border-box", boxShadow: "0 14px 40px rgba(0,0,0,0.3), inset 0 0 0 6px rgba(255,255,255,0.35)", transform: `scale(${nb}) rotate(${(1 - nb) * 90}deg)`, opacity: clamp(nb * 3) }}>{tip.n}</div>
      {/* the mistake */}
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 20, padding: "16px 34px 24px", borderRadius: 28, background: CREAM, boxShadow: "0 18px 50px rgba(0,0,0,0.28)", opacity: tl, transform: `translateX(${(1 - tl) * 120}px)` }}>
        <XIcon size={74} />
        <div style={{ font: `88px/1.2 "${FONT_NUM}"`, color: COCOA, whiteSpace: "nowrap" }}>{tip.bad}</div>
      </div>
      {/* the fix */}
      <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, maxWidth: 960, padding: "18px 30px 22px", borderRadius: 24, background: "rgba(30,20,16,0.78)", opacity: fx, transform: `translateY(${(1 - fx) * 36}px)` }}>
        <Check size={64} draw={ck} />
        <div style={{ font: `600 56px/1.45 "${FONT_TEXT}"`, color: "#fff", whiteSpace: "nowrap" }}>
          {mark(tip.fix[0])}<br />{mark(tip.fix[1])}
        </div>
      </div>
    </div>
  );
};

// ───────── 15.5–19.5 s: our promise ─────────
const ITEMS = ["نخ‌پنبه‌ای و نرم", "سایزبندی کامل", "دست‌چین‌شده و باکیفیت"];
const Promise_: React.FC = () => {
  const t = useT();
  const a = 15.5, o = win(t, a, 19.5, 0.05, 0.22);
  if (o <= 0) return null;
  const h = back(k(t, a + 0.1, 0.4));
  return (
    <div style={{ position: "absolute", top: 1000, left: 0, width: W, direction: "rtl", opacity: o, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ font: `96px/1.15 "${FONT_NUM}"`, color: "#fff", textShadow: "0 8px 36px rgba(0,0,0,0.5)", transform: `scale(${0.7 + 0.3 * h})`, opacity: clamp(h * 2) }}>
        لباس‌های <span style={{ color: CORAL }}>{BRAND}</span>
      </div>
      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16, alignItems: "stretch" }}>
        {ITEMS.map((s, i) => {
          const p = out3(k(t, a + 0.7 + i * 0.5, 0.3));
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 30px 18px 40px", borderRadius: 22, background: CREAM, boxShadow: "0 12px 34px rgba(0,0,0,0.25)", opacity: p, transform: `translateX(${(1 - p) * 140}px)` }}>
              <Check size={58} draw={k(t, a + 0.8 + i * 0.5, 0.3)} />
              <div style={{ font: `64px/1.25 "${FONT_NUM}"`, color: COCOA }}>{s}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ───────── 19.5–25.5 s: brand + call to action ─────────
const Cta: React.FC = () => {
  const t = useT();
  const a = 19.5;
  if (t < a) return null;
  const logo = back(k(t, a + 0.3, 0.5)), line = out3(k(t, a + 0.8, 0.35)), btn = back(k(t, a + 1.3, 0.4)), ship = out3(k(t, a + 1.9, 0.35)), save = back(k(t, a + 2.6, 0.4));
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((t - a - 1.7) * Math.PI * 2)) * (t > a + 1.7 ? 1 : 0);
  return (
    <div style={{ position: "absolute", top: 520, left: 0, width: W, direction: "rtl", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ transform: `scale(${logo})`, opacity: clamp(logo * 2), display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Hanger size={170} color={CORAL} />
        <div style={{ font: `220px/1.0 "${FONT_NUM}"`, color: CREAM, marginTop: 8, textShadow: "0 10px 50px rgba(0,0,0,0.4)" }}>{BRAND}</div>
      </div>
      <div style={{ marginTop: 6, font: `600 50px/1.4 "${FONT_TEXT}"`, color: "#FFD9CC", opacity: line, transform: `translateY(${(1 - line) * 24}px)` }}>لباس بچه‌ی نخ‌پنبه‌ای، از نوزاد تا ۸ سال</div>
      <div style={{ marginTop: 60, padding: "22px 70px 34px", borderRadius: 60, background: CORAL, font: `92px/1.15 "${FONT_NUM}"`, color: "#fff", boxShadow: "0 20px 60px rgba(255,111,89,0.45)", transform: `scale(${btn * pulse})`, opacity: clamp(btn * 2) }}>سفارش از دایرکت</div>
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 20, font: `600 54px/1.4 "${FONT_TEXT}"`, color: CREAM, opacity: ship, transform: `translateY(${(1 - ship) * 24}px)` }}>
        <Truck size={86} color={CREAM} />ارسال به همه‌ی شهرها
      </div>
      <div style={{ marginTop: 70, display: "flex", alignItems: "center", gap: 16, padding: "12px 34px 18px", borderRadius: 40, background: "rgba(255,244,232,0.14)", border: "2px solid rgba(255,244,232,0.4)", font: `600 44px/1.4 "${FONT_TEXT}"`, color: CREAM, transform: `scale(${save})`, opacity: clamp(save * 2) }}>
        <Bookmark size={50} color={CORAL} />سیو کن که یادت نره
      </div>
    </div>
  );
};

const Frame: React.FC<{ t: number }> = ({ t }) => (
  <FootageTime.Provider value={t}>
    <AbsoluteFill style={{ background: "#1c120e" }}>
      <Bed />
      {/* readability shades: top for the hook, bottom-middle for the cards */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(25,14,10,0.55) 0%, rgba(25,14,10,0) 34%, rgba(25,14,10,0) 46%, rgba(25,14,10,0.5) 72%, rgba(25,14,10,0.62) 100%)" }} />
      <Progress />
      <Hook />
      {TIPS.map((tp) => <Tip key={tp.n} tip={tp} />)}
      <Promise_ />
      <Cta />
    </AbsoluteFill>
  </FootageTime.Provider>
);

export const ShopReel: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Frame t={times ? times[f] ?? 0 : f / fps} />;
};

export const SHOP_LOOK = [0.3, 1.0, 2.2, 3.62, 5.6, 8.0, 10.0, 13.5, 16.3, 18.6, 20.3, 23.5];
export const ShopComps: React.FC = () => (
  <>
    <Composition id="Shop01" component={ShopReel} durationInFrames={SHOP_FRAMES} fps={SHOP_FPS} width={W} height={H} />
    <Composition id="Shop01-Look" component={ShopReel} durationInFrames={SHOP_LOOK.length} fps={SHOP_FPS} width={W} height={H} defaultProps={{ times: SHOP_LOOK }} />
  </>
);
