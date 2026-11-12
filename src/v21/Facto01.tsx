// فکتو · فکت #۱ — «ردپا روی ماه» (Persian text reel on real NASA photos, no narration).
// Brand «فکتو»: space black + electric yellow, Lalezar headlines, keyword in a yellow tag, «جدی؟!» sign-off.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Grain, Media, type FootageClip, type Manifest } from "../footage/footage";
import man from "./footage.json";

export const F21_FPS = 30;
export const F21_END = 39.5;
export const F21_FRAMES = Math.round(F21_END * F21_FPS);
const W = 1080, H = 1920;
export const Y = "#FFD60A"; // brand yellow
export const INK = "#0B0B10"; // brand black
const MAN = man as unknown as Manifest;
const clip = (n: string) => MAN.clips[n] as FootageClip | undefined;

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const outC = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const outBack = (x: number) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const useSec = () => useCurrentFrame() / F21_FPS;

// ───────────── shots (photo bed) ─────────────
type ShotDef = { name: string; at: number; until: number; focus?: [number, number]; pan?: [number, number]; zoom?: number; push?: number; dim?: number; enter: "punch" | "whipL" | "whipR" | "drop" | "none" };
const SHOTS: ShotDef[] = [
  { name: "s01a", at: 0, until: 3.55, focus: [0.5, 0.52], zoom: 1.05, push: 0.16, enter: "none" },
  { name: "s02a", at: 3.55, until: 7.05, focus: [0.36, 0.42], pan: [0.06, 0], zoom: 1.04, push: 0.1, enter: "whipL" },
  { name: "PANO", at: 7.05, until: 12.0, enter: "punch" },
  { name: "s04a", at: 12.0, until: 15.05, focus: [0.55, 0.62], pan: [0, -0.08], zoom: 1.1, push: 0.12, enter: "whipR" },
  { name: "s05a", at: 15.05, until: 18.65, focus: [0.62, 0.36], pan: [-0.05, 0.02], zoom: 1.0, push: 0.1, enter: "drop" },
  { name: "s07a", at: 18.65, until: 21.65, focus: [0.55, 0.42], zoom: 1.1, push: 0.12, dim: 0.5, enter: "punch" },
  { name: "s08a", at: 21.65, until: 26.45, focus: [0.5, 0.45], zoom: 1.05, push: 0.08, dim: 0.72, enter: "whipL" },
  { name: "s09a", at: 26.45, until: 28.4, focus: [0.45, 0.45], zoom: 1.05, push: 0.1, enter: "punch" },
  { name: "s09b", at: 28.4, until: 30.45, focus: [0.5, 0.5], zoom: 1.0, push: 0.14, enter: "whipR" },
  { name: "s10a", at: 30.45, until: 35.65, focus: [0.5, 0.42], zoom: 1.12, push: -0.1, enter: "drop" },
];

const Enter: React.FC<{ kind: ShotDef["enter"]; t: number; children: React.ReactNode }> = ({ kind, t, children }) => {
  const k = outC(t / 0.28);
  let tr = "", blur = 0;
  if (kind === "punch") { tr = `scale(${1.22 - 0.22 * k})`; blur = (1 - k) * 14; }
  if (kind === "whipL") { tr = `translateX(${-(1 - k) * 420}px)`; blur = (1 - k) * 22; }
  if (kind === "whipR") { tr = `translateX(${(1 - k) * 420}px)`; blur = (1 - k) * 22; }
  if (kind === "drop") { tr = `translateY(${-(1 - k) * 360}px) scale(${1.08 - 0.08 * k})`; blur = (1 - k) * 16; }
  return <AbsoluteFill style={{ transform: tr, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

// Apollo 17 panorama: a wide strip under the real black lunar sky, panning sideways
const Pano: React.FC<{ t0: number; len: number }> = ({ t0, len }) => {
  const t = useSec();
  const c = clip("s03a");
  if (!c) return null;
  const hh = 900, ww = (c.w / c.h) * hh;
  const p = (t - t0) / len;
  const x = -(ww - W) * (0.18 + 0.5 * p);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Stars seed={3} count={0} />
      <Img src={staticFile(c.file)} style={{ position: "absolute", left: x, top: 760, width: ww, height: hh, maxWidth: "none", filter: "contrast(1.08) brightness(1.02)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 740, height: 160, background: "linear-gradient(#000, rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(rgba(0,0,0,0), #000 70%)" }} />
    </AbsoluteFill>
  );
};

const Bed: React.FC = () => {
  const t = useSec();
  const s = [...SHOTS].reverse().find((x) => t >= x.at);
  if (!s || t >= s.until) return null;
  const len = s.until - s.at;
  return (
    <Enter kind={s.enter} t={t - s.at}>
      {s.name === "PANO" ? (
        <Pano t0={s.at} len={len} />
      ) : (
        <Media clip={clip(s.name)} name={s.name} t0={s.at} len={len} w={W} h={H} focus={s.focus} pan={s.pan} zoom={s.zoom} push={s.push} grade="clean" />
      )}
      {s.dim ? <AbsoluteFill style={{ background: `rgba(5,5,10,${s.dim})` }} /> : null}
    </Enter>
  );
};

// ───────────── text ─────────────
// words separated by spaces; ^word = keyword in the yellow tag; "|" = a beat (0.45 s) before the next word
type Line = { at: number; until: number; text: string; y: number; size: number; step?: number; color?: string; font?: string };
const LINES: Line[] = [
  { at: 0.12, until: 3.42, text: "این ردپای یه آدمه | روی ^ماه!", y: 700, size: 124, step: 0.2 },
  { at: 3.7, until: 6.95, text: "و احتمالاً تا ^میلیون‌ها ^سال دیگه | همونجا می‌مونه.", y: 1190, size: 90, step: 0.16 },
  { at: 7.15, until: 8.5, text: "^چرا؟", y: 330, size: 190 },
  { at: 8.2, until: 11.9, text: "ماه نه ^باد داره، | نه ^بارون، | نه ^هوا.", y: 1330, size: 86, step: 0.14 },
  { at: 12.15, until: 14.95, text: "پس هیچی نیست | که ^پاکش کنه.", y: 1200, size: 100, step: 0.16 },
  { at: 15.2, until: 18.55, text: "ولی فضانوردها یه چیز ^دیگه هم | اونجا جا گذاشتن", y: 1180, size: 86, step: 0.15 },
  { at: 18.8, until: 21.55, text: "حدس بزن ^چی؟", y: 760, size: 160, step: 0.22 },
  { at: 19.9, until: 21.55, text: "قبل از اینکه بگم، تو کامنت بنویس", y: 1060, size: 50, step: 0.06, color: "rgba(255,255,255,0.85)", font: FONT_TEXT },
  { at: 23.0, until: 26.35, text: "کیسه، | پر از ^ادرار و ^مدفوع!", y: 1360, size: 92, step: 0.18 },
  { at: 26.6, until: 30.35, text: "برای اینکه جا باز کنن | تا ^سنگ‌های ^ماه رو | بیارن زمین.", y: 1240, size: 84, step: 0.15 },
  { at: 30.6, until: 35.55, text: "حالا بعضی دانشمندا می‌خوان برن ^سراغشون | ببینن ^میکروب‌هاش | هنوز زنده‌ان یا نه!", y: 1160, size: 78, step: 0.13 },
];

type Tok = { w: string; kw: boolean; t: number };
const tokens = (l: Line): Tok[] => {
  const out: Tok[] = [];
  let t = l.at;
  for (const raw of l.text.split(" ")) {
    if (raw === "|") { t += 0.45; continue; }
    const kw = raw.startsWith("^");
    out.push({ w: kw ? raw.slice(1) : raw, kw, t });
    t += l.step ?? 0.18;
  }
  return out;
};

const TextLine: React.FC<{ l: Line }> = ({ l }) => {
  const t = useSec();
  if (t < l.at - 0.05 || t > l.until + 0.25) return null;
  const exit = clamp((l.until + 0.22 - t) / 0.22);
  const font = l.font ?? FONT_NUM;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: l.y, direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: l.size * 0.26, rowGap: l.size * 0.12, opacity: exit, transform: `translateY(${(1 - exit) * -24}px)` }}>
      {tokens(l).map((k, i) => {
        const p = clamp((t - k.t) / 0.22);
        const s = 0.6 + 0.4 * outBack(p);
        return (
          <span key={i} style={{ display: "inline-block", font: `${l.size}px/1.25 "${font}"`, color: k.kw ? INK : l.color ?? "#fff", opacity: clamp(p * 3), transform: `translateY(${(1 - outC(p)) * 30}px) scale(${s}) rotate(${k.kw ? -2.5 : 0}deg)`, background: k.kw ? Y : "transparent", padding: k.kw ? `${l.size * 0.02}px ${l.size * 0.18}px ${l.size * 0.06}px` : 0, borderRadius: k.kw ? l.size * 0.14 : 0, textShadow: k.kw ? "none" : "0 4px 24px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.7)", boxShadow: k.kw ? "0 10px 30px rgba(0,0,0,0.45)" : "none" }}>
            {k.w}
          </span>
        );
      })}
    </div>
  );
};

// ───────────── graphics ─────────────
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Stars: React.FC<{ seed: number; count?: number; top?: number }> = ({ seed, count = 140, top = 0 }) => {
  const t = useSec();
  return (
    <AbsoluteFill>
      {Array.from({ length: count }, (_, i) => {
        const x = rnd(i + seed * 1000) * W, y = top + rnd(i * 7 + seed) * (H - top), r = 1 + rnd(i * 13) * 2.4;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + rnd(i) * 2) + i));
        return <div key={i} style={{ position: "absolute", left: x, top: y - t * 6 * r, width: r, height: r, borderRadius: r, background: "#fff", opacity: tw * 0.8 }} />;
      })}
    </AbsoluteFill>
  );
};

const Icon: React.FC<{ kind: "wind" | "rain" | "air" }> = ({ kind }) => (
  <svg width={150} height={150} viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
    {kind === "wind" && (<><path d="M6 24h34a8 8 0 1 0-8-8" /><path d="M6 36h44a8 8 0 1 1-8 8" /><path d="M6 48h20" /></>)}
    {kind === "rain" && (<><path d="M18 34a10 10 0 0 1 2-19.8A13 13 0 0 1 45 18a9 9 0 0 1 1 16z" /><path d="M22 42l-3 8M32 42l-3 8M42 42l-3 8" /></>)}
    {kind === "air" && (<><circle cx="24" cy="38" r="12" /><circle cx="44" cy="22" r="8" /><circle cx="46" cy="46" r="5" /></>)}
  </svg>
);

const NoBadges: React.FC = () => {
  const t = useSec();
  if (t < 8.1 || t > 12.0) return null;
  const items: { k: "wind" | "rain" | "air"; at: number }[] = [
    { k: "wind", at: 8.35 }, { k: "rain", at: 9.3 }, { k: "air", at: 10.2 },
  ];
  const exit = clamp((11.95 - t) / 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", direction: "rtl", justifyContent: "center", gap: 40, opacity: exit }}>
      {items.map((it, i) => {
        const p = outBack((t - it.at) / 0.3);
        const x = clamp((t - it.at - 0.32) / 0.25);
        return (
          <div key={i} style={{ position: "relative", width: 260, height: 260, borderRadius: 54, background: "rgba(20,20,28,0.72)", border: "3px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, opacity: clamp((t - it.at) / 0.1) }}>
            <Icon kind={it.k} />
            <svg width={260} height={260} viewBox="0 0 190 190" style={{ position: "absolute", inset: 0 }}>
              <line x1={34} y1={34} x2={34 + 122 * x} y2={34 + 122 * x} stroke="#FF3B3B" strokeWidth={14} strokeLinecap="round" />
              <line x1={156} y1={34} x2={156 - 122 * clamp(x * 2 - 1)} y2={34 + 122 * clamp(x * 2 - 1)} stroke="#FF3B3B" strokeWidth={14} strokeLinecap="round" />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

const Bag: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 40 46">
    <path d="M14 3 L20 10 L26 3 L23.5 1.5 L20 5 L16.5 1.5 Z" fill="#e9e9ee" />
    <path d="M15 10 Q20 13 25 10 L27 13 Q20 16 13 13 Z" fill="#cfcfd6" />
    <path d="M9 16 Q20 11 31 16 L36 38 Q20 47 4 38 Z" fill="#f4f4f7" />
    <path d="M12 22 Q14 30 11 37" stroke="#c9c9d1" strokeWidth={1.6} fill="none" />
    <path d="M27 21 Q25 29 29 36" stroke="#c9c9d1" strokeWidth={1.6} fill="none" />
  </svg>
);

const BagCount: React.FC = () => {
  const t = useSec();
  const t0 = 21.85, fill = 1.15;
  if (t < t0 || t > 26.45) return null;
  const n = Math.min(96, Math.floor(96 * clamp((t - t0) / fill) ** 0.85));
  const done = t - t0 - fill;
  const bump = done > 0 ? 1 + 0.12 * Math.exp(-done * 7) * Math.cos(done * 30) : 1;
  const exit = clamp((26.4 - t) / 0.2);
  const lift = outC((t - 23.0) / 0.4);
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 250 - lift * 30, textAlign: "center", font: `300px/1 "${FONT_NUM}"`, color: Y, transform: `scale(${bump})`, textShadow: "0 12px 50px rgba(0,0,0,0.6)" }}>{fa(n)}</div>
      <div style={{ position: "absolute", left: (W - 12 * 62 - 11 * 12) / 2, top: 640 - lift * 30, width: 12 * 62 + 11 * 12, display: "flex", flexWrap: "wrap", gap: 12, direction: "rtl" }}>
        {Array.from({ length: 96 }, (_, i) => {
          const p = clamp((n - i) / 4);
          return <div key={i} style={{ width: 62, height: 71, opacity: p, transform: `scale(${0.4 + 0.6 * outBack(p)}) rotate(${(rnd(i) - 0.5) * 16}deg)` }}><Bag size={62} /></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// brand bug + fact counter (signature, top-right under Instagram's bar)
export const Logo: React.FC<{ size: number; spark?: number }> = ({ size, spark = 1 }) => (
  <div style={{ position: "relative", display: "inline-block", background: Y, borderRadius: size * 0.32, padding: `${size * 0.04}px ${size * 0.34}px ${size * 0.12}px`, transform: "rotate(-3deg)", boxShadow: `0 ${size * 0.08}px ${size * 0.3}px rgba(0,0,0,0.45)` }}>
    <span style={{ font: `${size}px/1.2 "${FONT_NUM}"`, color: INK, direction: "rtl", display: "block" }}>فکتو</span>
    <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 40 40" style={{ position: "absolute", right: -size * 0.42, top: -size * 0.4, opacity: spark, transform: `scaleX(-1) scale(${0.6 + 0.4 * spark})` }}>
      <g stroke={Y} strokeWidth={4.5} strokeLinecap="round"><path d="M20 4v9" /><path d="M6 12l6 6" /><path d="M4 28h9" /></g>
    </svg>
  </div>
);

const Bug: React.FC = () => {
  const t = useSec();
  const k = outC((t - 0.4) / 0.4) * clamp((35.6 - t) / 0.2);
  return (
    <div style={{ position: "absolute", right: 46, top: 196, display: "flex", direction: "rtl", alignItems: "center", gap: 18, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
      <Logo size={50} spark={0} />
      <div style={{ font: `600 30px/1 "${FONT_TEXT}"`, color: "#fff", background: "rgba(0,0,0,0.5)", padding: "10px 18px", borderRadius: 30, direction: "rtl" }}>فکت شماره‌ی {fa(1)}</div>
    </div>
  );
};

// end card: «جدی؟!» then the logo
const EndCard: React.FC = () => {
  const t = useSec();
  const t0 = 35.65;
  if (t < t0) return null;
  const a = t - t0;
  const pj = outBack(a / 0.32);
  const shake = a < 0.5 ? Math.sin(a * 90) * 14 * (1 - a / 0.5) : 0;
  const pl = outBack((a - 1.25) / 0.4);
  const pf = outC((a - 1.9) / 0.4);
  const jUp = outC((a - 1.2) / 0.45);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, #1a1a24 0%, ${INK} 70%)` }}>
      <Stars seed={9} count={120} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640 - jUp * 230, textAlign: "center", direction: "rtl", font: `${250 - jUp * 70}px/1.1 "${FONT_NUM}"`, color: Y, transform: `scale(${pj}) translateX(${shake}px) rotate(${-4 + 4 * clamp(a / 0.3)}deg)`, textShadow: "0 0 60px rgba(255,214,10,0.35)" }}>جدی؟!</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", transform: `scale(${pl})`, opacity: clamp(pl) }}>
        <Logo size={150} spark={clamp((a - 1.5) / 0.3)} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1180, textAlign: "center", direction: "rtl", font: `600 54px/1.6 "${FONT_TEXT}"`, color: "#fff", opacity: pf, transform: `translateY(${(1 - pf) * 30}px)` }}>
        هر روز یه فکت که <span style={{ color: Y }}>باورت نمی‌شه</span>
        <div style={{ font: `600 40px/1.6 "${FONT_TEXT}"`, color: "rgba(255,255,255,0.7)", marginTop: 18 }}>فالو کن که فکت بعدی رو از دست ندی</div>
      </div>
    </AbsoluteFill>
  );
};

const Shade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420, background: "linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1000, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.72) 70%)" }} />
  </AbsoluteFill>
);

const Credit: React.FC = () => {
  const t = useSec();
  if (t > 35.6) return null;
  return <div style={{ position: "absolute", left: 46, top: 214, direction: "ltr", font: `600 22px monospace`, letterSpacing: 2, color: "rgba(255,255,255,0.7)" }}>PHOTOS: NASA</div>;
};

export const Facto01: React.FC<{ audio?: boolean }> = ({ audio = true }) => (
  <AbsoluteFill style={{ background: INK }}>
    <Bed />
    <Shade />
    <NoBadges />
    <BagCount />
    {LINES.map((l, i) => <TextLine key={i} l={l} />)}
    <Grain w={W} h={H} amount={0.07} />
    <Bug />
    <Credit />
    <EndCard />
    {audio && <Audio src={staticFile("v21/mix.m4a")} />}
  </AbsoluteFill>
);
export const Facto01Silent: React.FC = () => <Facto01 audio={false} />;

// profile picture (1080×1080; Instagram crops it to a circle)
export const FactoAvatar: React.FC = () => (
  <AbsoluteFill style={{ background: Y, alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "relative", font: `420px/1.2 "${FONT_NUM}"`, color: INK, direction: "rtl", transform: "rotate(-4deg) translateY(-50px)" }}>
      فکتو
      <svg width={200} height={200} viewBox="0 0 40 40" style={{ position: "absolute", right: -150, top: -40, transform: "scaleX(-1)" }}>
        <g stroke={INK} strokeWidth={4.5} strokeLinecap="round"><path d="M20 4v9" /><path d="M6 12l6 6" /><path d="M4 28h9" /></g>
      </svg>
    </div>
  </AbsoluteFill>
);
