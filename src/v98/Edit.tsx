// باگ ۰۷ «بازنویسیِ خاطره» · سیاق قفل‌شده‌ی پیج (موشن مغز + فیلم واقعی، کپشن موجی پایین، لوگو بالا چپ). صدا: Gemini Pro TTS (Algieba).
// زیرنویس بالای قاب با موج صدا (کلمه‌به‌کلمه) + یک لحظه‌ی علم (برچسب منبع) + ابزار آخر. مشکی و طلایی.
import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageClip, FootageTime, Manifest, Media } from "../footage/footage";
import { C, Chip, F, Hud } from "../v36/Look";
import { Draw, Light, BRAIN, GYRI, glow } from "../v39/Line";
import manJson from "./footage.json";
import man39Json from "../v39/footage.json";
import voJson from "./vo.json";
import envJson from "./env.json";

const man = manJson as unknown as Manifest;
const man39 = man39Json as unknown as Manifest;
type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const B07_FRAMES = Math.ceil((vo.total + 0.1) * 30);
const W = 1080, H = 1920, GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const V36 = (n: string) => ({ file: `v36/footage/${n}.mp4`, kind: "video", ...(["s01a", "s03a"].includes(n) ? { w: 1080, h: 1920 } : { w: 1920, h: 1080 }) }) as FootageClip;

type Shot = { at: number; id: string; clip?: FootageClip; filter?: string; focus?: [number, number]; zoom?: number; from?: number; dim?: number; ring?: [number, number, number, string] };
const c = (k: string) => man.clips[k];
const c39 = (k: string) => man39.clips[k];
void c39;
const S: Shot[] = [
  { at: 0, id: "memory", clip: c("s74aa"), focus: [0.5, 0.75], zoom: 1.0, dim: 0, filter: "contrast(1.1) saturate(1.15)" },
  { at: wd(1, "آخرین") - 0.05, id: "photo", clip: c("s62aa"), focus: [0.45, 0.5], zoom: 1.12, dim: 0.1 },
  { at: wd(1, "که") - 0.05, id: "recall", clip: c("s63aa"), zoom: 1.15, dim: 0.1 },
  { at: L(2).start - 0.05, id: "term", clip: c("s65aa"), zoom: 1.2, dim: 0.25, filter: "contrast(1.1) saturate(1.05)" },
  { at: L(3).start - 0.05, id: "film" },
  { at: wd(3, "وقتی") - 0.05, id: "cycle", clip: c("s66aa"), zoom: 1.1, dim: 0.55, filter: "hue-rotate(110deg) saturate(0.7) contrast(1.05)" },
  { at: wd(3, "مثل") - 0.3, id: "wax", clip: c("s67aa"), from: 2.5, zoom: 1.05, dim: 0.05, filter: "contrast(1.08) saturate(1.05)" },
  { at: L(4).start - 0.08, id: "scary", clip: c("s72aa"), zoom: 1.2, dim: 0.55, filter: "grayscale(1) contrast(1.3)" },
  { at: L(5).start - 0.08, id: "mix" },
  { at: wd(5, "مثل") - 0.08, id: "copies" },
  { at: L(6).start - 0.1, id: "miss", clip: c("s68aa"), zoom: 1.1, dim: 0, filter: "brightness(1.35) contrast(1.05) saturate(0.85)" },
  { at: wd(6, "یا") - 0.05, id: "regret", clip: c("s69aa"), focus: [0.45, 0.4], zoom: 1.12, dim: 0.25, filter: "contrast(1.1) saturate(0.6)" },
  { at: wd(6, "شاید") - 0.05, id: "notsame" },
  { at: L(7).start - 0.08, id: "rain", clip: c("s70aa"), zoom: 1.1, dim: 0.2 },
  { at: wd(7, "نسخه‌ایه") - 0.08, id: "hundred" },
  { at: L(8).start - 0.08, id: "ask", clip: c("s61aa"), zoom: 1.08, dim: 0.25 },
  { at: L(9).start - 0.08, id: "send", clip: c("s71aa"), from: 1, zoom: 1.08, dim: 0.2 },
];
const shotIndex = (t: number) => S.reduce((k, s, i) => (t >= s.at ? i : k), 0);

const Bed: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = S[i];
  const until = i + 1 < S.length ? S[i + 1].at : vo.total + 0.3;
  const k = ease(ramp(t, s.at, s.at + 0.3));
  const kk = ease(ramp(t, s.at, s.at + 0.32));
  return (
    <AbsoluteFill style={{ background: "#080808", transform: `scale(${1 + (1 - kk) * 0.16})`, filter: kk < 1 ? `blur(${(1 - kk) * 10}px)` : undefined, opacity: 0.4 + 0.6 * k }}>
      {/* گرید سینمایی: کنتراست، اشباع کم، گرم در روشن‌ها */}
      {s.clip ? (
        <AbsoluteFill style={{ filter: s.filter ?? "contrast(1.12) saturate(0.78) sepia(0.12)" }}>
          <Media clip={s.clip} t0={s.at} len={until - s.at} w={W} h={H} from={s.from ?? 0} focus={s.focus ?? s.clip.focus} zoom={s.zoom ?? 1.06} push={0.06} grade="clean" />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #14213a 0%, #0a0f1c 45%, #05070c 100%)" }} />
      )}
      <AbsoluteFill style={{ background: `rgba(8,8,8,${s.dim ?? 0.2})` }} />
    </AbsoluteFill>
  );
};

// ───────── زیرنویس پایین (کادر سبک باگ ۰۱) + کلمه‌به‌کلمه موجی + اکوالایزر طلایی ─────────
const NOCAP: number[] = [];
const clean = (w: string) => w.replace(/[.،؟:…«»]/g, "");
const chunks = (() => {
  const out: { ws: Word[]; s: number; e: number }[] = [];
  for (const ln of [...new Set(vo.words.map((w) => w.line))]) {
    if (NOCAP.includes(ln)) continue;
    const ws = vo.words.filter((w) => w.line === ln);
    let cur: Word[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const left = ws.length - i - 1;
      const len = cur.map((x) => x.w).join(" ").length;
      const brk = (/[،.؟:…»]$/.test(w.w) && left !== 1) || ((cur.length >= 3 || len >= 14) && left !== 1) || len >= 17 || i === ws.length - 1;
      if (brk && (cur.length >= 2 || i === ws.length - 1 || /[،.؟:…»]$/.test(w.w))) {
        out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e });
        cur = [];
      }
    });
  }
  out[0].s = 0;
  for (let i = 0; i < out.length; i++) out[i].e = Math.min(i + 1 < out.length ? out[i + 1].s : 1e9, Math.max(out[i].e + 0.35, out[i].s + 0.6));
  return out;
})();
const KEY = ["خاطره", "نمیاد", "آخرین", "بازتثبیتِ", "موم", "ترسناکش", "کپی", "تنگه", "نمی‌بخشی", "بازنویسیش", "نسخه‌ش", "بفرستش", "دریچه"];
const backOut = (x: number) => { const c1 = 1.9, c3 = c1 + 1; const u = clamp(x) - 1; return 1 + c3 * u * u * u + c1 * u * u; };
const envAt = (t: number) => (envJson as number[])[Math.min((envJson as number[]).length - 1, Math.max(0, Math.round(t * 30)))] ?? 0;
const WaveCaption: React.FC<{ t: number }> = ({ t }) => {
  const ch = chunks.find((x) => t >= x.s - 0.04 && t < x.e);
  if (!ch) return null;
  const k = ch.s === 0 ? 1 : backOut(ramp(t, ch.s - 0.08, ch.s + 0.22));
  const amp = envAt(t);
  const len = ch.ws.map((w) => w.w).join(" ").length;
  const fs = len > 15 ? 88 : len > 12 ? 98 : 108;
  return (
    <div style={{ position: "absolute", top: 1250, left: 0, width: W, display: "flex", justifyContent: "center", opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 40}px)` }}>
      <div style={{ position: "relative", padding: 3, borderRadius: 30, background: `conic-gradient(from ${t * 90}deg, rgba(245,166,35,0.95), rgba(127,211,255,0.55), rgba(245,166,35,0.15), rgba(255,214,140,0.95), rgba(245,166,35,0.95))`, boxShadow: `0 0 ${24 + 30 * amp}px rgba(245,166,35,${0.25 + 0.25 * amp}), 0 18px 50px rgba(0,0,0,0.55)` }}>
      <div style={{ position: "relative", overflow: "hidden", direction: "rtl", textAlign: "center", padding: "16px 40px 10px", borderRadius: 27, background: "linear-gradient(180deg, rgba(18,24,42,0.97) 0%, rgba(6,9,16,0.98) 55%, rgba(2,4,8,0.99) 100%)", font: `900 ${fs}px/1.28 ${F.black}`, whiteSpace: "nowrap", color: C.bone }}>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)" }} />
        <div style={{ position: "absolute", top: -40, left: `${((t * 0.35) % 1) * 160 - 30}%`, width: 120, height: 400, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,236,190,0.12), rgba(255,255,255,0))", transform: "rotate(20deg)" }} />
        <div>
          {ch.ws.map((w, i) => {
            const next = ch.ws[i + 1]?.s ?? ch.e;
            const r = ch.s === 0 ? 1 : ramp(t, w.s - 0.1, w.s + 0.24);
            const lift = ch.s === 0 ? 0 : Math.sin(Math.PI * r);
            const active = t >= w.s - 0.03 && t < next;
            const key = KEY.some((kk) => clean(w.w).startsWith(kk));
            const wave = (4 + 12 * amp) * Math.sin(t * 4.5 - i * 0.9);
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: 0.7 + 0.3 * clamp(r * 1.3), color: active || key ? "#FFB52E" : "#ffffff", WebkitTextStroke: "2.2px rgba(0,0,0,0.7)", paintOrder: "stroke fill", transform: `translateY(${-26 * lift + wave}px) rotate(${-4 * lift}deg) scale(${(1 + 0.18 * lift) * (active ? 1.06 : 1)})`, textShadow: active ? "0 0 26px rgba(245,166,35,0.75), 0 4px 10px rgba(0,0,0,0.9)" : "0 4px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)" }}>
                {w.w.replace(/\.\.\.$/, "").replace(/[«»]/g, "")}
              </span>
            );
          })}
        </div>
        {/* اکوالایزر ریز و ظریف: میله‌های نازک قرینه با بازتاب، رنگ طلایی تا یخی، با بلندی صدا */}
        <div style={{ position: "relative", height: 44, marginTop: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 3 }}>
          {Array.from({ length: 75 }, (_, i) => {
            const d = Math.abs(i - 37) / 37;
            const n = 0.3 + 0.7 * Math.abs(Math.sin(i * 1.93 + t * 14) * Math.cos(i * 0.61 - t * 6.5));
            const hgt = 3 + 4 * n * (1 - d) + 36 * amp * (1 - 0.8 * d * d) * n;
            const col = d < 0.45 ? "linear-gradient(180deg, rgba(255,240,200,0.95), #F5A623 45%, #F5A623 55%, rgba(255,240,200,0.95))" : "linear-gradient(180deg, rgba(190,230,255,0.9), rgba(127,211,255,0.9))";
            return <div key={i} style={{ width: 3, height: hgt, borderRadius: 2, background: col, opacity: 1 - 0.65 * d, boxShadow: d < 0.4 ? `0 0 ${4 + 8 * amp}px rgba(245,166,35,0.55)` : "none" }} />;
          })}
          <div style={{ position: "absolute", left: "8%", right: "8%", top: "50%", height: 1, background: "linear-gradient(90deg, transparent, rgba(255,230,170,0.6), transparent)" }} />
        </div>
      </div>
      </div>
    </div>
  );
};

export const Big: React.FC<{ t: number; at: number; y: number; size?: number; children: React.ReactNode; color?: string }> = ({ t, at, y, size = 110, children, color = C.bone }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.3));
  return <div style={{ position: "absolute", top: y, left: 60, width: W - 120, textAlign: "center", direction: "rtl", font: `900 ${size}px/1.3 ${F.black}`, color, opacity: k, transform: `scale(${1.25 - 0.25 * backOut(ramp(t, at, at + 0.35))})`, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined, letterSpacing: `${(1 - k) * 12}px`, textShadow: "0 6px 34px rgba(0,0,0,0.95), 0 0 30px rgba(245,166,35,0.25)" }}>{children}</div>;
};
export const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
export const Tag: React.FC<{ y: number; text: string; t: number; at: number }> = ({ y, text, t, at }) =>
  t < at ? null : (
    <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center", opacity: ease(ramp(t, at, at + 0.3)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 12, background: "rgba(8,8,8,0.78)", border: "1px solid rgba(245,166,35,0.5)", font: `500 28px ${F.hud}`, color: C.bone, letterSpacing: 1 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: GOLD }} />
        {text}
      </div>
    </div>
  );


// ───────── موشن‌گرافیک مغز (لایه‌های زنده روی هر شات) ─────────
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** سیگنال‌های عصبی: نقطه‌های نورانی که روی مسیرهای منحنی می‌دوند */
const NeuralPulses: React.FC<{ t: number; cx: number; cy: number; r: number; n?: number; color?: string }> = ({ t, cx, cy, r, n = 14, color = GOLD }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const a0 = rnd(i) * Math.PI * 2, a1 = a0 + (rnd(i + 9) - 0.5) * 2.4;
      const x0 = cx + Math.cos(a0) * r * 0.15, y0 = cy + Math.sin(a0) * r * 0.15;
      const x2 = cx + Math.cos(a1) * r, y2 = cy + Math.sin(a1) * r;
      const x1 = cx + Math.cos((a0 + a1) / 2 + 0.6) * r * 0.7, y1 = cy + Math.sin((a0 + a1) / 2 + 0.6) * r * 0.7;
      const u = ((t * (0.35 + rnd(i + 3) * 0.5) + rnd(i + 5)) % 1);
      const px = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * x1 + u * u * x2, py = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * y1 + u * u * y2;
      return (
        <g key={i}>
          <path d={`M${x0},${y0} Q${x1},${y1} ${x2},${y2}`} fill="none" stroke={color} strokeOpacity={0.12} strokeWidth={2} />
          <circle cx={px} cy={py} r={5} fill={color} opacity={Math.sin(u * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
        </g>
      );
    })}
  </svg>
);
/** ترکِ طلایی سراسری (بازی با کلمه‌ی «ترک») */
const CrackFlash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.35));
  const pts = [[120, 520], [300, 610], [260, 720], [480, 800], [430, 930], [690, 1010], [640, 1120], [960, 1200]].map(([x, y]) => `${x},${y}`).join(" ");
  const fl = t < at + 0.2 ? 1 : 0.65 + 0.35 * Math.sin(t * 12);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs><filter id="cf"><feGaussianBlur stdDeviation="10" /></filter></defs>
      <polyline points={pts} fill="none" stroke={GOLD} strokeWidth={22} opacity={0.7 * fl} filter="url(#cf)" strokeDasharray="1800" strokeDashoffset={1800 * (1 - k)} />
      <polyline points={pts} fill="none" stroke="#fff3d6" strokeWidth={5} strokeLinejoin="round" strokeDasharray="1800" strokeDashoffset={1800 * (1 - k)} />
    </svg>
  );
};
/** اسکن fMRI: خط اسکن + شبکه + برچسب نواحی */
const ScanSweep: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const y = 520 + ((t - t0) * 420) % 900;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(127,211,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(127,211,255,0.07) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 0, top: y, width: W, height: 3, background: `linear-gradient(90deg, transparent, ${C.ice}, transparent)`, boxShadow: `0 0 24px ${C.ice}` }} />
    </AbsoluteFill>
  );
};
/** اعلان‌های گوشی که روی کلمه‌ها می‌آیند */
const Notif: React.FC<{ t: number; at: number; y: number; icon: string; text: string }> = ({ t, at, y, icon, text }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.3));
  return (
    <div style={{ position: "absolute", top: y, left: 120, width: W - 240, transform: `translateX(${(1 - k) * 120}px)`, opacity: k, display: "flex", alignItems: "center", gap: 20, padding: "22px 28px", borderRadius: 26, background: "rgba(20,22,30,0.82)", border: "1px solid rgba(242,239,232,0.15)", boxShadow: "0 12px 40px rgba(0,0,0,0.6)", direction: "rtl" }}>
      <div style={{ width: 66, height: 66, borderRadius: 18, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38 }}>{icon}</div>
      <div style={{ font: `800 40px ${F.black}`, color: C.bone }}>{text}</div>
    </div>
  );
};
/** پرتوهای نور برای خبر خوب */
const Burst: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.6));
  return (
    <div style={{ position: "absolute", left: W / 2 - 700, top: 900 - 700, width: 1400, height: 1400, opacity: 0.55 * k, transform: `rotate(${t * 8}deg) scale(${0.6 + 0.4 * k})`, background: `repeating-conic-gradient(rgba(245,166,35,0.35) 0deg 4deg, transparent 4deg 18deg)`, WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 60%)", mixBlendMode: "screen" }} />
  );
};
/** هاله‌ی ورود هر شات (نور طلایی از لبه، نه فلش تمام‌قاب) */
const Leak: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const u = (t - at) / 0.35;
  if (u < 0 || u > 1) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${20 + 60 * u}% 30%, rgba(245,166,35,${0.45 * (1 - u)}), rgba(0,0,0,0) 55%)`, mixBlendMode: "screen" }} />;
};
/** آیکون ارسال (هواپیمای کاغذی) */
const SendPlane: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const u = ease(ramp(t, at, at + 1.4));
  return (
    <svg width={140} height={140} viewBox="0 0 24 24" style={{ position: "absolute", left: 200 + 700 * u, top: 1300 - 420 * u, transform: `rotate(${-20 + 10 * u}deg)`, filter: `drop-shadow(0 0 14px ${GOLD})`, opacity: 1 - ramp(t, at + 1.2, at + 1.5) }}>
      <path d="M2 21 23 12 2 3v7l15 2-15 2z" fill={GOLD} />
    </svg>
  );
};

// ───────── موشن‌گرافیک نورون: جسم سلولی، دندریت‌ها، آکسون، سیناپس (صاحب پیج: «مردم درکش می‌کنن») ─────────
type Br = { d: string; len: number; w: number };
/** درخت دندریت قطعی از یک نقطه */
const dendrites = (x: number, y: number, seed: number, n: number, L0: number): Br[] => {
  const out: Br[] = [];
  const grow = (x0: number, y0: number, a: number, L: number, w: number, depth: number, sd: number) => {
    if (depth === 0 || L < 18) return;
    const bend = (rnd(sd) - 0.5) * 0.9;
    const x1 = x0 + Math.cos(a + bend * 0.5) * L * 0.5, y1 = y0 + Math.sin(a + bend * 0.5) * L * 0.5;
    const x2 = x0 + Math.cos(a + bend) * L, y2 = y0 + Math.sin(a + bend) * L;
    out.push({ d: `M${x0.toFixed(1)},${y0.toFixed(1)} Q${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, len: L * 1.05, w });
    const k = 2 + (rnd(sd + 1) > 0.6 ? 1 : 0);
    for (let j = 0; j < k; j++) grow(x2, y2, a + bend + (j - (k - 1) / 2) * 0.7 + (rnd(sd + j + 2) - 0.5) * 0.3, L * (0.55 + 0.15 * rnd(sd + j + 5)), w * 0.62, depth - 1, sd * 1.7 + j * 13.1);
  };
  for (let i = 0; i < n; i++) grow(x, y, (i / n) * Math.PI * 2 + rnd(seed + i) * 0.6, L0 * (0.8 + 0.4 * rnd(seed + i + 7)), 7, 4, seed * 3.1 + i * 7.7);
  return out;
};
/** یک نورون زنده: جسم سلولی درخشان، دندریت‌هایی که رشد می‌کنند، آکسون با سیگنال‌های دونده */
const Neuron: React.FC<{ t: number; at: number; x: number; y: number; seed: number; size?: number; color?: string; axon?: [number, number][]; rate?: number; fade?: number }> = ({ t, at, x, y, seed, size = 150, color = GOLD, axon, rate = 1.2, fade = 0 }) => {
  if (t < at) return null;
  const g = ease(ramp(t, at, at + 1.0));
  const br = React.useMemo(() => dendrites(x, y, seed, 6, size), [x, y, seed, size]);
  const pulse = 0.75 + 0.25 * Math.sin(t * 6 + seed);
  const alive = 1 - fade;
  const id = `ng${seed}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={id}><stop offset="0%" stopColor="#fff6dc" /><stop offset="35%" stopColor={color} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient>
        <filter id={`${id}f`}><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <g opacity={0.35 + 0.65 * alive}>
        {br.map((b, i) => (
          <path key={i} d={b.d} fill="none" stroke={color} strokeWidth={b.w} strokeLinecap="round" strokeOpacity={0.85 * alive + 0.15} strokeDasharray={b.len} strokeDashoffset={b.len * (1 - g)} />
        ))}
        {br.map((b, i) => (i % 3 === 0 ? <path key={`h${i}`} d={b.d} fill="none" stroke={color} strokeWidth={b.w * 3} strokeOpacity={0.25 * alive} filter={`url(#${id}f)`} strokeDasharray={b.len} strokeDashoffset={b.len * (1 - g)} /> : null))}
      </g>
      {axon ? (
        <>
          <polyline points={axon.map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={6} strokeOpacity={0.55 * g * (0.4 + 0.6 * alive)} strokeLinecap="round" />
          {Array.from({ length: 3 }, (_, j) => {
            const u = (((t - at) * rate * 0.45 + j / 3) % 1 + 1) % 1;
            const seg = u * (axon.length - 1), k0 = Math.floor(seg), f = seg - k0;
            const p0 = axon[k0], p1 = axon[Math.min(axon.length - 1, k0 + 1)];
            return <circle key={j} cx={p0[0] + (p1[0] - p0[0]) * f} cy={p0[1] + (p1[1] - p0[1]) * f} r={9} fill="#fff1c9" opacity={g * alive} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />;
          })}
        </>
      ) : null}
      <circle cx={x} cy={y} r={size * 0.42 * pulse} fill={`url(#${id})`} opacity={g * (0.4 + 0.6 * alive)} />
      <circle cx={x} cy={y} r={size * 0.13} fill="#fff3d6" opacity={g * (0.5 + 0.5 * alive)} />
    </svg>
  );
};
/** سیناپس: کیسه‌های دوپامین آزاد می‌شوند، از شکاف رد می‌شوند و گیرنده‌ها روشن می‌شوند */
const Synapse: React.FC<{ t: number; at: number; cx: number; cy: number; label?: string; gap?: number }> = ({ t, at, cx, cy, label = "DOPAMINE", gap = 120 }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.5));
  const top = cy - gap / 2, bot = cy + gap / 2;
  const recv = Array.from({ length: 7 }, (_, i) => cx - 210 + i * 70);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
      <defs><radialGradient id="ves"><stop offset="0%" stopColor="#fff3d6" /><stop offset="100%" stopColor={GOLD} /></radialGradient></defs>
      {/* پایانه‌ی آکسون */}
      <path d={`M${cx - 260},${top - 260} C${cx - 260},${top - 40} ${cx - 240},${top} ${cx},${top} C${cx + 240},${top} ${cx + 260},${top - 40} ${cx + 260},${top - 260}`} fill="rgba(245,166,35,0.12)" stroke={GOLD} strokeWidth={5} style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={cx - 160 + (i % 5) * 80 + (i > 4 ? 40 : 0)} cy={top - 70 - (i > 4 ? 70 : 0) + 6 * Math.sin(t * 3 + i)} r={22} fill="url(#ves)" opacity={0.85} />
      ))}
      {/* غشای پس‌سیناپسی */}
      <path d={`M${cx - 280},${bot + 200} C${cx - 280},${bot + 30} ${cx - 240},${bot} ${cx},${bot} C${cx + 240},${bot} ${cx + 280},${bot + 30} ${cx + 280},${bot + 200}`} fill="rgba(127,211,255,0.08)" stroke={C.ice} strokeWidth={4} />
      {recv.map((rx, i) => {
        const hit = 0.5 + 0.5 * Math.sin(t * 7 + i * 1.3);
        return <rect key={i} x={rx - 14} y={bot - 6} width={28} height={22} rx={6} fill={hit > 0.6 ? GOLD : "rgba(127,211,255,0.6)"} style={{ filter: hit > 0.6 ? `drop-shadow(0 0 12px ${GOLD})` : undefined }} />;
      })}
      {/* مولکول‌هایی که از شکاف رد می‌شوند */}
      {Array.from({ length: 26 }, (_, i) => {
        const u = (((t - at) * (0.8 + rnd(i) * 0.6) + rnd(i + 3)) % 1 + 1) % 1;
        const px = cx - 200 + rnd(i + 9) * 400 + 20 * Math.sin(t * 2 + i);
        return <circle key={i} cx={px} cy={top + u * (bot - top)} r={6} fill="#ffd27a" opacity={Math.sin(u * Math.PI)} style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />;
      })}
      <rect x={cx + 150} y={cy - 26} width={200} height={50} rx={10} fill="rgba(5,7,12,0.85)" stroke={GOLD} strokeWidth={1.5} />
      <text x={cx + 250} y={cy + 9} textAnchor="middle" style={{ font: `500 24px ${F.hud}`, fill: C.bone, letterSpacing: 2 }}>{label}</text>
    </svg>
  );
};

// ───────── موشن‌گرافیک سطح بالا (قفل صاحب پیج، 2026-11-24) ─────────
/** حلقه‌های هدف‌گیری HUD که روی مغز «قفل» می‌شوند */
const TargetRing: React.FC<{ t: number; at: number; cx: number; cy: number; r: number; label: string }> = ({ t, at, cx, cy, r, label }) => {
  const k = backOut(ramp(t, at + 0.1, at + 0.55));
  if (t < at + 0.1) return null;
  const sc = 1.5 - 0.5 * k;
  const lock = t > at + 0.55;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: clamp(k * 1.3) }}>
      <g transform={`translate(${cx},${cy}) scale(${sc})`}>
        <circle r={r} fill="none" stroke={C.ice} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="6 14" transform={`rotate(${t * 25})`} />
        <circle r={r * 0.78} fill="none" stroke={GOLD} strokeOpacity={0.8} strokeWidth={3} strokeDasharray={`${r * 0.9} ${r * 0.5}`} transform={`rotate(${-t * 40})`} style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />
        {Array.from({ length: 36 }, (_, i) => (
          <line key={i} x1={0} y1={-r * 1.08} x2={0} y2={-r * (i % 3 ? 1.04 : 1.0)} stroke={C.ice} strokeOpacity={0.6} strokeWidth={2} transform={`rotate(${i * 10 + t * 8})`} />
        ))}
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d={`M ${-r * 0.35} ${-r * 1.18} L ${-r * 0.55} ${-r * 1.18} L ${-r * 0.55} ${-r * 0.98}`} fill="none" stroke={GOLD} strokeWidth={5} transform={`rotate(${a})`} />
        ))}
        <circle r={7} fill={GOLD} opacity={lock ? 0.6 + 0.4 * Math.sin(t * 10) : 0} />
      </g>
      <g opacity={lock ? 1 : 0}>
        <line x1={cx + r * 0.7} y1={cy - r * 0.7} x2={cx + r * 1.05} y2={cy - r * 1.05} stroke={GOLD} strokeWidth={2} />
        <rect x={Math.min(W - 330, cx + r * 1.05)} y={cy - r * 1.05 - 26} width={300} height={52} rx={10} fill="rgba(5,7,12,0.8)" stroke={GOLD} strokeWidth={1.5} />
        <text x={Math.min(W - 330, cx + r * 1.05) + 150} y={cy - r * 1.05 + 9} textAnchor="middle" style={{ font: `500 24px ${F.hud}`, fill: C.bone, letterSpacing: 2 }}>{label}</text>
      </g>
    </svg>
  );
};
/** نوار نور طلایی که روی هر کات رد می‌شود */
const CutSweep: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const u = (t - at) / 0.4;
  if (u < 0 || u > 1) return null;
  const x = -300 + (W + 600) * ease(u);
  return <div style={{ position: "absolute", left: x - 120, top: 0, width: 240, height: H, background: "linear-gradient(90deg, rgba(245,166,35,0), rgba(255,210,140,0.35), rgba(245,166,35,0))", transform: "skewX(-12deg)", mixBlendMode: "screen" }} />;
};
/** دانه‌ی فیلم */
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={540} height={960} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id={`gr${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={f % 6} /></filter>
    <rect width="100%" height="100%" filter={`url(#gr${f % 6})`} />
  </svg>
);
/** ذرات طلایی معلق (عمق) */
const Bokeh: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 18 }, (_, i) => {
      const x = (i * 263) % W, sp = 10 + (i % 4) * 6, sz = 4 + (i % 4) * 3;
      const y = 1500 - ((t * sp + i * 211) % 1400);
      return <div key={i} style={{ position: "absolute", left: x + 20 * Math.sin(t * 0.5 + i), top: y, width: sz, height: sz, borderRadius: sz, background: GOLD, opacity: 0.12 + 0.3 * Math.abs(Math.sin(t * 0.7 + i)), boxShadow: `0 0 ${sz * 3}px ${GOLD}`, filter: i % 3 === 0 ? "blur(2px)" : undefined }} />;
    })}
  </>
);
/** نمایشگر سیگنال کنار قاب (با بلندی صدای گوینده) */
const SignalMeter: React.FC<{ t: number }> = ({ t }) => {
  const a = envAt(t);
  return (
    <div style={{ position: "absolute", left: 74, top: 270, display: "flex", flexDirection: "column", gap: 6, opacity: 0.85 }}>
      <div style={{ font: `500 18px ${F.hud}`, color: C.ice, letterSpacing: 3 }}>SIGNAL</div>
      {Array.from({ length: 8 }, (_, i) => {
        const on = a * 8 > 7 - i;
        return <div key={i} style={{ width: 34, height: 8, borderRadius: 2, background: on ? (i < 2 ? "#ff6a3d" : GOLD) : "rgba(127,211,255,0.18)", boxShadow: on ? `0 0 8px ${GOLD}` : undefined }} />;
      })}
    </div>
  );
};


// ———— گرافیک‌های توضیحی باگ ۰۷ ————
const PHOTO = "v98/footage/s75aa.jpg";
/** عکس قدیمی؛ gen = نسل کپی (۰ = اصل). هر نسل: تارتر، کنتراست بیشتر، کج‌تر، رنگ‌پریده‌تر. */
export const PhotoCard: React.FC<{ x: number; y: number; w: number; gen?: number; rot?: number; tint?: number; erase?: number; mag?: number; label?: string; lc?: string; op?: number }> = ({ x, y, w, gen = 0, rot = 0, tint = 0, erase = 0, mag = 0, label, lc = GOLD, op = 1 }) => {
  const h = w * 0.72;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg)`, background: "#efe6d4", padding: w * 0.035, boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#222" }}>
        <Img src={staticFile(PHOTO)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", top: 0, filter: `grayscale(1) sepia(${0.35 + gen * 0.08}) blur(${gen * 0.75}px) contrast(${1 + gen * 0.12}) brightness(${1 + gen * 0.06})`, transform: `skewX(${gen * 1.6}deg) scaleX(${1 + gen * 0.03})` }} />
        {tint > 0 && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(60,120,255,0.55), rgba(255,80,140,0.45))", mixBlendMode: "color", opacity: tint }} />}
        {erase > 0 && <div style={{ position: "absolute", left: "62%", top: "8%", width: "34%", height: "80%", background: "radial-gradient(ellipse, #efe6d4 55%, rgba(239,230,212,0) 75%)", opacity: erase * 0.92, filter: "blur(10px)" }} />}
        {gen > 0 && <div style={{ position: "absolute", inset: 0, opacity: Math.min(0.5, gen * 0.1), background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, rgba(255,255,255,0.06) 2px 4px)" }} />}
        {mag > 0 && (() => { const iw = w * 0.93, ih = h * 0.93, cl = iw * 0.24, ct = ih * 0.12, cw = iw * 0.34, chh = ih * 0.6; return (
          <div style={{ position: "absolute", left: cl, top: ct, width: cw, height: chh, borderRadius: "50%", border: `5px solid ${GOLD}`, overflow: "hidden", transform: `scale(${0.6 + 0.4 * mag})`, opacity: mag, boxShadow: `0 0 30px ${GOLD}`, background: "#222" }}>
            <div style={{ position: "absolute", left: -cl, top: -ct, width: iw, height: ih, transform: "scale(2.1)", transformOrigin: `${cl + cw / 2}px ${ct + chh / 2}px` }}>
              <Img src={staticFile(PHOTO)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", top: 0, filter: "grayscale(1) sepia(0.4) contrast(1.15)" }} />
            </div>
          </div>
        ); })()}
      </div>
      {label && <div style={{ position: "absolute", left: 0, right: 0, bottom: -64, textAlign: "center", font: `800 40px ${F.black}`, color: lc, direction: "rtl", textShadow: "0 3px 12px #000" }}>{label}</div>}
    </div>
  );
};
const Pill: React.FC<{ y: number; text: string; color: string; k: number }> = ({ y, text, color, k }) => (
  <div style={{ position: "absolute", top: y, width: W, display: "flex", justifyContent: "center", opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>
    <div style={{ direction: "rtl", padding: "10px 30px", borderRadius: 999, background: "rgba(5,7,12,0.88)", border: `2px solid ${color}`, font: `900 50px ${F.black}`, color }}>{text}</div>
  </div>
);
/** نوار فیلم: «حافظه فیلمِ ضبط‌شده نیست» */
const FilmStrip: React.FC<{ t: number; at: number; strikeAt: number }> = ({ t, at, strikeAt }) => {
  const k = ease(ramp(t, at, at + 0.4)), x = -((t - at) * 140) % 260, st = ease(ramp(t, strikeAt, strikeAt + 0.35));
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <div style={{ position: "absolute", top: 640, left: -260, width: W + 520, height: 330, background: "#0b0b0b", borderTop: "3px solid #2a2a2a", borderBottom: "3px solid #2a2a2a", transform: `translateX(${x}px) rotate(-4deg)` }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 20 + i * 260, top: 52, width: 220, height: 226, overflow: "hidden", background: "#222" }}>
              <Img src={staticFile(PHOTO)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `grayscale(1) sepia(0.3) brightness(${0.9 + (i % 3) * 0.05})` }} />
            </div>
            {Array.from({ length: 4 }).map((__, j) => <div key={j} style={{ position: "absolute", left: 14 + i * 260 + j * 62, top: 12, width: 34, height: 24, borderRadius: 5, background: "#e9e4d8" }} />)}
            {Array.from({ length: 4 }).map((__, j) => <div key={"b" + j} style={{ position: "absolute", left: 14 + i * 260 + j * 62, bottom: 12, width: 34, height: 24, borderRadius: 5, background: "#e9e4d8" }} />)}
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1030, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", direction: "rtl", padding: "12px 34px", borderRadius: 18, background: "rgba(5,7,12,0.9)", border: "2px solid rgba(242,239,232,0.5)", font: `900 72px ${F.black}`, color: "#fff" }}>
          فیلمِ ضبط‌شده
          <div style={{ position: "absolute", left: 16, right: 16, top: "50%", height: 11, background: "#ff3b30", transform: `scaleX(${st}) rotate(-3deg)`, transformOrigin: "right", boxShadow: "0 0 18px rgba(255,59,48,0.8)" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
/** چرخه‌ی بازتثبیت: یادآوری ← ناپایدار ← ذخیره‌ی دوباره */
const Cycle: React.FC<{ t: number; a1: number; a2: number; a3: number }> = ({ t, a1, a2, a3 }) => {
  const nodes: [string, string, number][] = [["یادآوری", "RECALL", a1], ["ناپایدار", "UNSTABLE", a2], ["ذخیره‌ی دوباره", "RE-SAVE", a3]];
  const pos = [[540, 640], [800, 1010], [280, 1010]];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => { const [x1, y1] = pos[i], [x2, y2] = pos[(i + 1) % 3]; const on = t >= nodes[(i + 1) % 3][2]; return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? GOLD : "rgba(242,239,232,0.25)"} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-t * 60} style={{ filter: on ? glow(GOLD, 6) : undefined }} />; })}
      </svg>
      {nodes.map(([fa_, en, at], i) => { const on = ease(ramp(t, at, at + 0.3)); const [x, y] = pos[i]; return (
        <div key={i} style={{ position: "absolute", left: x - 150, top: y - 90, width: 300, height: 180, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: 26, background: "rgba(5,7,12,0.88)", border: `3px solid ${on > 0.5 ? GOLD : "rgba(242,239,232,0.3)"}`, boxShadow: on > 0.5 ? `0 0 ${30 * on}px rgba(245,166,35,0.6)` : "none", transform: `scale(${0.9 + 0.12 * on})` }}>
          <div style={{ font: `900 48px ${F.black}`, color: on > 0.5 ? GOLD : C.bone, direction: "rtl" }}>{fa_}</div>
          <div style={{ font: `500 24px ${F.hud}`, color: C.ice, letterSpacing: 3 }}>{en}</div>
        </div>
      ); })}
    </AbsoluteFill>
  );
};

/** عکس خانوادگی که از گوشه آتیش می‌گیره و می‌سوزه (هوک) */
const BurnPhoto: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const p = ramp(t, a, b), R = 128 * Math.pow(p, 1.7), w = 860, h = w * 0.72;
  const mask = `radial-gradient(circle at 88% 100%, transparent ${R}%, #000 ${R + 4}%)`;
  return (
    <div style={{ position: "absolute", left: (W - w) / 2, top: 650, width: w, height: h, transform: `rotate(-3deg) scale(${1 + p * 0.04})`, WebkitMaskImage: mask, maskImage: mask }}>
      <div style={{ position: "absolute", inset: 0, background: "#efe6d4", padding: w * 0.035, boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
          <Img src={staticFile(PHOTO)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", top: 0, filter: "grayscale(1) sepia(0.45) contrast(1.1)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 88% 100%, rgba(0,0,0,0) ${R}%, rgba(255,190,60,1) ${R + 1}%, rgba(255,90,0,0.9) ${R + 3}%, rgba(60,20,0,0.85) ${R + 7}%, rgba(60,20,0,0) ${R + 16}%)`, mixBlendMode: "normal" }} />
    </div>
  );
};
/** ذره‌های طلایی که از تصویر بلند می‌شن (محو شدن خاطره) */
const Dust: React.FC<{ t: number; at: number; n?: number }> = ({ t, at, n = 70 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = (i * 9301 + 49297) % 233280 / 233280, r2 = (i * 4271 + 1237) % 1000 / 1000;
      const life = (t - at) * (0.35 + r2 * 0.4) + r;
      const y = H * (0.85 - (life % 1) * 0.8), x = W * (0.15 + 0.7 * r) + Math.sin(t * 1.5 + i) * 30;
      const o = Math.sin((life % 1) * Math.PI) * ease(ramp(t, at, at + 0.8));
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4 + r2 * 6, height: 4 + r2 * 6, borderRadius: 6, background: GOLD, opacity: o * 0.85, boxShadow: `0 0 10px ${GOLD}` }} />;
    })}
  </AbsoluteFill>
);
void CrackFlash; void Synapse;
export const B07Frame: React.FC<{ t: number }> = ({ t }) => {
  const i = shotIndex(t);
  const s = S[i];
  const over: React.ReactNode[] = [];
  over.push(<Leak key="lk" t={t} at={s.at} />);
  over.push(<CutSweep key="sw" t={t} at={s.at} />);
  if (s.ring) over.push(<TargetRing key="rg" t={t} at={s.at} cx={s.ring[0]} cy={s.ring[1]} r={s.ring[2]} label={s.ring[3]} />);
  const A = wd(1, "آخرین");
  if (s.id === "memory") {
    over.push(<BurnPhoto key="burn" t={t} a={0.1} b={A} />);
    over.push(<Dust key="emb" t={t} at={0.2} n={50} />);
    over.push(<AbsoluteFill key="warm" style={{ background: "radial-gradient(ellipse at 50% 90%, rgba(255,120,20,0.25), rgba(0,0,0,0) 60%)", opacity: 0.85 + 0.15 * Math.sin(t * 37) }} />);
  }
  if (t < L(2).start) {
    const k = ease(ramp(t, 0, 0.18)), g = t >= A - 0.12 && t < A + 0.2, pre = t < A;
    const jit = g ? Math.sin(t * 170) * 12 : 0;
    over.push(<div key="hook" style={{ position: "absolute", top: 300, width: W, textAlign: "center", direction: "rtl", opacity: k }}>
      <div style={{ display: "inline-block", padding: "16px 38px 22px", borderRadius: 22, background: "rgba(5,7,12,0.86)", border: `2px solid ${GOLD}`, font: `900 ${pre ? 86 : 70}px/1.35 ${F.black}`, color: "#fff", boxShadow: "0 10px 40px rgba(0,0,0,0.6)", transform: `translateX(${jit}px)`, textShadow: g ? `${-jit}px 0 #ff3b30, ${jit}px 0 #48d1ff` : "none" }}>
        {pre ? <>اون خاطره رو<br /><span style={{ color: GOLD }}>یادت نمیاد.</span></> : <>فقط آخرین باری رو<br /><span style={{ color: GOLD }}>که بهش فکر کردی</span></>}
      </div>
    </div>);
    if (t >= A - 0.05) {
      const n = Math.min(47, Math.floor(1 + 46 * ease(ramp(t, A, A + 2.6))));
      over.push(<div key="rp" style={{ position: "absolute", top: 590, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ direction: "ltr", padding: "8px 24px", borderRadius: 10, background: "rgba(5,7,12,0.82)", border: "1.5px solid rgba(255,59,48,0.85)", font: `600 36px ${F.hud}`, color: "#fff", letterSpacing: 3 }}><span style={{ color: "#ff3b30", opacity: Math.sin(t * 9) > 0 ? 1 : 0.3 }}>● </span>REPLAY #{String(n).padStart(3, "0")}</div>
      </div>);
    }
    if (g) over.push(<AbsoluteFill key="fl" style={{ background: "rgba(255,255,255,0.4)", mixBlendMode: "screen" }} />);
  }

  switch (s.id) {
    case "term": {
      const k = backOut(ramp(t, wd(2, "«بازتثبیتِ") - 0.1, wd(2, "«بازتثبیتِ") + 0.4));
      over.push(<TargetRing key="tr" t={t} at={s.at} cx={540} cy={560} r={210} label="MEMORY TRACE" />);
      over.push(<div key="term" style={{ position: "absolute", top: 860, left: 80, width: W - 160, padding: "26px 30px", borderRadius: 26, background: "rgba(5,7,12,0.86)", border: `3px solid ${GOLD}`, textAlign: "center", opacity: clamp(k * 1.3), transform: `scale(${0.85 + 0.15 * k})`, boxShadow: "0 0 50px rgba(245,166,35,0.3)" }}>
        <div style={{ font: `900 88px ${F.black}`, color: GOLD, direction: "rtl" }}>بازتثبیتِ حافظه</div>
        <div style={{ font: `500 34px ${F.hud}`, color: C.ice, letterSpacing: 4 }}>MEMORY RECONSOLIDATION</div>
      </div>);
      over.push(<Tag key="src" y={1130} text="Nader, Schafe & LeDoux · Nature · 2000" t={t} at={wd(2, "حافظه»") - 0.2} />);
      break;
    }
    case "film":
      over.push(<FilmStrip key="fs" t={t} at={s.at} strikeAt={wd(3, "نیست.")} />);
      break;
    case "cycle":
      over.push(<Cycle key="cy" t={t} a1={wd(3, "بیرون") - 0.1} a2={wd(3, "می‌تونه")} a3={99} />);
      break;
    case "wax":
      over.push(<Big key="w" t={t} at={wd(3, "موم") - 0.1} y={560} size={110} color={GOLD}>مثل موم، نرم</Big>);
      break;
    case "scary":
      over.push(<CrackFlash key="cf" t={t} at={s.at + 0.05} />);
      over.push(<Big key="v" t={t} at={s.at + 0.05} y={720} size={150}>ولی…</Big>);
      break;
    case "mix": {
      const kin = ease(ramp(t, s.at, s.at + 0.5));
      const tint = ease(ramp(t, wd(5, "امروزت") - 0.1, wd(5, "امروزت") + 0.5));
      const er = ease(ramp(t, wd(5, "پاک") - 0.05, wd(5, "پاک") + 0.4));
      const mg = ease(ramp(t, wd(5, "بزرگ...") - 0.1, wd(5, "بزرگ...") + 0.4));
      const sv = backOut(ramp(t, wd(5, "ذخیره‌ش") - 0.05, wd(5, "ذخیره‌ش") + 0.35));
      over.push(<NeuralPulses key="np" t={t} cx={540} cy={820} r={520} n={8} color={C.ice} />);
      over.push(<PhotoCard key="pc" x={540} y={820 + (1 - kin) * 60} w={820} rot={-2} tint={tint * 0.8} erase={er} mag={mg} op={kin} />);
      const step = t >= wd(5, "ذخیره‌ش") - 0.05 ? null : t >= wd(5, "بزرگ...") - 0.1 ? ["× بزرگ‌نمایی", GOLD] : t >= wd(5, "پاک") - 0.05 ? ["− پاک شد", "#ff6b5e"] : t >= wd(5, "امروزت") - 0.1 ? ["+ حسِ امروزت", "#7fb2ff"] : null;
      if (step) over.push(<Pill key={"p" + step[0]} y={430} text={step[0]} color={step[1]} k={1} />);
      if (sv > 0) over.push(<div key="sv" style={{ position: "absolute", top: 700, width: W, display: "flex", justifyContent: "center", opacity: clamp(sv * 1.4), transform: `rotate(-12deg) scale(${1.6 - 0.6 * sv})` }}><div style={{ padding: "10px 34px", border: "7px solid #ff3b30", borderRadius: 14, font: `900 84px ${F.black}`, color: "#ff3b30", direction: "rtl", background: "rgba(5,7,12,0.35)" }}>ذخیره شد ✓</div></div>);
      break;
    }
    case "copies": {
      const gens = [0, 1, 2, 3, 4];
      gens.forEach((g) => {
        const at = s.at + g * 0.28, k = ease(ramp(t, at, at + 0.35));
        over.push(<PhotoCard key={"g" + g} x={540 + (g - 2) * 26} y={560 + g * 150} w={600 - g * 20} gen={g * 1.6} rot={-6 + g * 3} op={k} label={g === 4 ? "کپیِ کپیِ کپی…" : undefined} lc="#ff6b5e" />);
      });
      const fade = 1 - ramp(t, L(5).end + 0.3, L(6).start - 0.1);
      if (fade < 1) over.push(<AbsoluteFill key="blk" style={{ background: "#05070c", opacity: 1 - fade }} />);
      break;
    }
    case "miss":
      over.push(<Dust key="d" t={t} at={s.at + 0.6} />);
      break;
    case "notsame": {
      const k1 = ease(ramp(t, s.at, s.at + 0.4)), k2 = ease(ramp(t, wd(6, "همونی") - 0.1, wd(6, "همونی") + 0.4)), ne = backOut(ramp(t, wd(6, "نیست") - 0.05, wd(6, "نیست") + 0.3));
      over.push(<PhotoCard key="a" x={300} y={760} w={440} rot={-4} op={k1} label="اون روز" lc={C.bone} />);
      over.push(<PhotoCard key="b" x={790} y={800} w={440} gen={6} rot={5} op={k2} label="نسخه‌ی امروز" lc="#ff6b5e" />);
      over.push(<div key="ne" style={{ position: "absolute", top: 690, left: 470, width: 140, textAlign: "center", font: `900 150px ${F.num}`, color: "#ff3b30", opacity: clamp(ne), transform: `scale(${ne})`, textShadow: "0 0 30px rgba(255,59,48,0.7)" }}>≠</div>);
      break;
    }
    case "hundred": {
      const a = s.at, n = Math.min(100, Math.floor(47 + 53 * ease(ramp(t, wd(7, "صد") - 0.6, wd(7, "بار") + 0.3))));
      over.push(<AbsoluteFill key="br" style={{ transform: "translate(-52px, -10px) scale(1.3)" }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: glow(C.ice, 10) }}>
          <Draw d={BRAIN} t={t} a={a} dur={1.1} w={5} c={C.ice} />
          {GYRI.map((d, i) => <Draw key={i} d={d} t={t} a={a + 0.4 + i * 0.12} dur={0.6} w={3} c={GOLD} />)}
        </svg>
        {[[420, 650], [620, 600], [760, 720], [520, 820], [680, 860]].map(([x, y], i) => <Light key={i} x={x} y={y} t={t - a - 0.8 - i * 0.25} s={1.1} />)}
      </AbsoluteFill>);
      over.push(<div key="rp" style={{ position: "absolute", top: 1010, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ direction: "ltr", padding: "10px 28px", borderRadius: 12, background: "rgba(5,7,12,0.85)", border: "2px solid rgba(255,59,48,0.85)", font: `600 46px ${F.hud}`, color: "#fff", letterSpacing: 3 }}><span style={{ color: "#ff3b30", opacity: Math.sin(t * 9) > 0 ? 1 : 0.3 }}>● </span>REWRITE #{String(n).padStart(3, "0")}</div>
      </div>);
      break;
    }
    case "ask": {
      const k1 = backOut(ramp(t, wd(8, "این") - 0.1, wd(8, "این") + 0.3)), k2 = backOut(ramp(t, wd(8, "یا") - 0.1, wd(8, "یا") + 0.3));
      over.push(<div key="q1" style={{ position: "absolute", top: 520, width: W, display: "flex", justifyContent: "center", opacity: clamp(k1), transform: `scale(${0.85 + 0.15 * k1})` }}><div style={{ direction: "rtl", padding: "16px 38px", borderRadius: 22, background: "rgba(5,7,12,0.88)", border: `2px solid ${C.bone}`, font: `900 72px ${F.black}`, color: "#fff" }}>خودِ اتفاقه؟</div></div>);
      over.push(<div key="q2" style={{ position: "absolute", top: 700, width: W, display: "flex", justifyContent: "center", opacity: clamp(k2), transform: `scale(${0.85 + 0.15 * k2})` }}><div style={{ direction: "rtl", padding: "16px 38px", borderRadius: 22, background: "rgba(5,7,12,0.88)", border: `3px solid ${GOLD}`, font: `900 72px ${F.black}`, color: GOLD, boxShadow: "0 0 40px rgba(245,166,35,0.35)" }}>یا آخرین نسخه‌ش؟</div></div>);
      break;
    }
    case "send": {
      over.push(<SendPlane key="sp" t={t} at={wd(9, "بفرستش") - 0.1} />);
      const k = ease(ramp(t, wd(9, "گذشته"), wd(9, "گذشته") + 0.4));
      over.push(<div key="b3" style={{ position: "absolute", top: 1130, width: W, display: "flex", justifyContent: "center", opacity: k }}><div style={{ direction: "rtl", padding: "10px 26px", borderRadius: 14, background: "rgba(5,7,12,0.88)", border: "1.5px solid rgba(245,166,35,0.7)", font: `800 38px ${F.black}`, color: C.bone }}>دلت هنوز گیره؟ <span style={{ color: GOLD }}>باگ ۰۳</span> تو پیجه 👆</div></div>);
      break;
    }
  }

  const endAt = vo.total - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  const hits: number[] = [];
  const sh = hits.reduce((m, h) => (t >= h - 0.02 && t < h + 0.45 ? 16 * (1 - (t - h) / 0.45) : m), 0);
  return (
    <AbsoluteFill style={{ background: "#080808" }}>
      <AbsoluteFill style={{ transform: `translate(${sh * Math.sin(t * 95)}px, ${sh * 0.7 * Math.cos(t * 83)}px)` }}>
      <Bed i={i} t={t} />
      <Bokeh t={t} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.85) 0%, rgba(8,8,8,0.15) 30%, rgba(8,8,8,0) 55%, rgba(8,8,8,0.75) 100%)" }} />
      {over}
      </AbsoluteFill>
      <Grain f={Math.round(t * 30)} />
      <SignalMeter t={t} />
      <Hud t={t} code="BUG.07" />
      <Chip y={200} label="باگ ۰۷ ·" value="بازنویسیِ خاطره" />
      <div style={{ position: "absolute", top: 172, left: 74, display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 6px 8px", borderRadius: 999, background: "rgba(5,7,12,0.75)", border: "1px solid rgba(245,166,35,0.45)" }}>
        <div style={{ width: 38, height: 38, borderRadius: 19, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 7, height: 17, borderRadius: 2, background: GOLD, boxShadow: `0 0 10px ${GOLD}` }} />
        </div>
        <div style={{ font: `800 25px ${F.black}`, color: "#fff" }}>دریچه</div>
      </div>
      <WaveCaption t={t} />
      <div style={{ position: "absolute", top: 1640, width: W, textAlign: "center", font: `500 24px ${F.hud}`, color: "rgba(242,239,232,0.6)", letterSpacing: 6 }}>DARICHEH</div>
      {t >= endAt && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#080808" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#080808" }} />
          <div style={{ position: "absolute", left: W / 2 - half - 3, top: 0, width: 6, height: H, background: GOLD, boxShadow: `0 0 40px ${GOLD}`, opacity: 1 - dk }} />
          <div style={{ position: "absolute", left: W / 2 + half - 3, top: 0, width: 6, height: H, background: GOLD, boxShadow: `0 0 40px ${GOLD}`, opacity: 1 - dk }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const B07Silent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <B07Frame t={f / fps} />;
};
export const B07Full: React.FC = () => (
  <>
    <B07Silent />
    <Html5Audio src={staticFile("v98/mix-norm.wav")} />
  </>
);
export const B07_LOOK = S.map((s, i) => { const u = i + 1 < S.length ? S[i + 1].at : vo.total; return s.at + Math.min(1.4, (u - s.at) * 0.7); });
export const B07Look: React.FC = () => {
  const f = useCurrentFrame();
  const t = B07_LOOK[Math.min(f, B07_LOOK.length - 1)];
  return (
    <FootageTime.Provider value={t}>
      <B07Frame t={t} />
    </FootageTime.Provider>
  );
};

void NeuralPulses; void Burst; void SendPlane; void fa; void V36; void ScanSweep; void Notif; void Neuron;
