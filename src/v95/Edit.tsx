// باگ ۰۵ «مالیاتِ بی‌پولی» · سبک موشن‌گرافیک باگ ۰۱/۰۳ (قفل)؛ پیشینه: «سبک باگ ۰۱» (صاحب پیج: «با این سبک بساز، خیلی فالوور و ویو آورد») — متن و صدای نهایی (vo4): فیلم واقعی + گرید سینمایی +
// زیرنویس بالای قاب با موج صدا (کلمه‌به‌کلمه) + یک لحظه‌ی علم (برچسب منبع) + ابزار آخر. مشکی و طلایی.
import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageClip, FootageTime, Manifest, Media } from "../footage/footage";
import { C, Chip, F, Hud } from "../v36/Look";
import manJson from "./footage.json";
import man39Json from "../v39/footage.json";
import voJson from "./vo.json";
import envJson from "./env.json";

const man = manJson as unknown as Manifest;
const man39 = man39Json as unknown as Manifest;
type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const B05_FRAMES = Math.ceil((vo.total + 0.1) * 30);
const W = 1080, H = 1920, GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const V36 = (n: string) => ({ file: `v36/footage/${n}.mp4`, kind: "video", ...(["s01a", "s03a"].includes(n) ? { w: 1080, h: 1920 } : { w: 1920, h: 1080 }) }) as FootageClip;

type Shot = { at: number; id: string; clip: FootageClip; focus?: [number, number]; zoom?: number; from?: number; dim?: number; ring?: [number, number, number, string] };
const c = (k: string) => man.clips[k];
const c39 = (k: string) => man39.clips[k];
void c39;
const S: Shot[] = [
  { at: 0, id: "digits", clip: c("s30aa"), focus: [0.5, 0.5], zoom: 1.08, dim: 0.35, ring: [540, 760, 250, "WORKING MEMORY"] },
  { at: L(8).start - 0.1, id: "landlord", clip: c("s35aa"), focus: [0.4, 0.4], zoom: 1.08, dim: 0.15 },
  { at: L(10).start - 0.15, id: "blank", clip: V36("s08b"), zoom: 1.1, dim: 0.6 },
  { at: L(11).start - 0.05, id: "notyou", clip: c("s31aa"), focus: [0.5, 0.4], zoom: 1.1, dim: 0.15 },
  { at: L(12).start - 0.05, id: "rich", clip: c("s20aa"), zoom: 1.15, dim: 0.25 },
  { at: L(13).start - 0.05, id: "empty", clip: c("s30aa"), focus: [0.62, 0.5], zoom: 1.15, dim: 0.25, ring: [470, 640, 220, "RAM · FREE"] },
  { at: L(14).start - 0.05, id: "ram", clip: c("s32aa"), zoom: 1.1, dim: 0.25, ring: [540, 820, 280, "WORKING MEMORY"] },
  { at: L(16).start - 0.05, id: "expense", clip: c("s21aa"), zoom: 1.12, dim: 0.25 },
  { at: L(17).start - 0.05, id: "iq", clip: c("s37aa"), focus: [0.5, 0.35], zoom: 1.1, dim: 0.35 },
  { at: L(19).start - 0.05, id: "farm", clip: c("s22aa"), zoom: 1.1, dim: 0.15 },
  { at: L(20).start - 0.05, id: "before", clip: c("s23aa"), zoom: 1.12, dim: 0.25 },
  { at: L(21).start - 0.05, id: "after", clip: c("s30aa"), focus: [0.3, 0.5], zoom: 1.3, dim: 0.4 },
  { at: L(23).start - 0.05, id: "same", clip: c("s31aa"), focus: [0.5, 0.4], zoom: 1.22, dim: 0.15, ring: [470, 640, 220, "SAME BRAIN"] },
  { at: L(25).start - 0.05, id: "tunnel", clip: c("s24aa"), zoom: 1.08, dim: 0.1 },
  { at: L(27).start - 0.05, id: "today", clip: c("s25aa"), zoom: 1.15, dim: 0.15 },
  { at: L(29).start - 0.05, id: "loan", clip: c("s36aa"), zoom: 1.12, dim: 0.25 },
  { at: L(31).start - 0.05, id: "tool", clip: c("s38aa"), zoom: 1.08, dim: 0.3 },
  { at: L(33).start - 0.05, id: "positive", clip: c("s32aa"), focus: [0.7, 0.5], zoom: 1.3, dim: 0.5 },
  { at: L(34).start - 0.05, id: "weapon", clip: c("s31aa"), focus: [0.5, 0.35], zoom: 1.35, dim: 0.35 },
  { at: L(36).start - 0.05, id: "send", clip: c("s39aa"), zoom: 1.08, dim: 0.2 },
  { at: L(38).start - 0.1, id: "again", clip: V36("s08b"), zoom: 1.1, dim: 0.55 },
  { at: L(39).start - 0.05, id: "next", clip: c("s34aa"), zoom: 1.1, dim: 0.2 },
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
      <AbsoluteFill style={{ filter: s.clip.file.startsWith("v36") ? "contrast(1.08) saturate(1.1)" : "contrast(1.12) saturate(0.78) sepia(0.12)" }}>
        <Media clip={s.clip} t0={s.at} len={until - s.at} w={W} h={H} from={s.from ?? 0} focus={s.focus ?? s.clip.focus} zoom={s.zoom ?? 1.06} push={0.06} grade="clean" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(8,8,8,${s.dim ?? 0.2})` }} />
    </AbsoluteFill>
  );
};

// ───────── زیرنویس پایین (کادر سبک باگ ۰۱) + کلمه‌به‌کلمه موجی + اکوالایزر طلایی ─────────
const NOCAP = [10, 38];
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
const KEY = ["حفظ", "اجاره", "سی", "تقصیرِ", "علم", "خالی‌تره", "ناگهانی", "سیزده", "آی‌کیو", "کشاورزا", "بی‌پول", "بهتر", "مغز", "جیبش", "تونل", "امروز", "فردا", "قسطِ", "گرون‌تر", "بزرگ", "مثبت", "احمق", "پُر", "بفرست", "مقصره", "عدد", "آروم"];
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

void CrackFlash; void Synapse;
export const B05Frame: React.FC<{ t: number }> = ({ t }) => {
  const i = shotIndex(t);
  const s = S[i];
  const over: React.ReactNode[] = [];
  over.push(<Leak key="lk" t={t} at={s.at} />);
  over.push(<CutSweep key="sw" t={t} at={s.at} />);
  if (s.ring) over.push(<TargetRing key="rg" t={t} at={s.at} cx={s.ring[0]} cy={s.ring[1]} r={s.ring[2]} label={s.ring[3]} />);
  const DIG = ["۷","۴","۸","۲","۹","۱"];
  const Slots: React.FC<{ q?: boolean }> = ({ q }) => (
    <div style={{ position: "absolute", top: 640, width: W, display: "flex", justifyContent: "center", gap: 22, direction: "ltr" }}>
      {DIG.map((_, k) => <div key={k} style={{ width: 110, height: 150, borderBottom: `8px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", font: `120px ${F.num}`, color: "rgba(242,239,232,0.85)", boxShadow: "0 12px 20px -14px rgba(245,166,35,0.8)" }}>{q ? "؟" : ""}</div>)}
    </div>
  );
  const Bar: React.FC<{ label: string; v: number; y: number; color?: string; t0: number }> = ({ label, v, y, color = GOLD, t0 }) => (
    <div style={{ position: "absolute", top: y, left: 160, width: W - 320, direction: "rtl" }}>
      <div style={{ display: "flex", justifyContent: "space-between", font: `800 40px ${F.black}`, color: C.bone }}><span>{label}</span><span style={{ font: `56px ${F.num}`, color }}>{fa(Math.round(v * 100 * ease(ramp(t, t0, t0 + 0.8))))}٪</span></div>
      <div style={{ marginTop: 10, height: 28, borderRadius: 14, background: "rgba(242,239,232,0.15)", overflow: "hidden" }}><div style={{ width: `${v * 100 * ease(ramp(t, t0, t0 + 0.8))}%`, height: "100%", marginLeft: "auto", background: color, boxShadow: `0 0 18px ${color}` }} /></div>
    </div>
  );
  switch (s.id) {
    case "digits": {
      over.push(<NeuralPulses key="np" t={t} cx={540} cy={760} r={480} n={14} />);
      const lock = t >= L(7).end + 0.05;
      over.push(
        <div key="dg" style={{ position: "absolute", top: 640, width: W, display: "flex", justifyContent: "center", gap: 22, direction: "ltr", transform: lock ? `scale(${1 + 0.06 * (1 - ramp(t, L(7).end + 0.05, L(7).end + 0.3))})` : undefined }}>
          {DIG.map((d, k) => { const at = L(k + 2).start - 0.03; const on = t >= at; const kk = backOut(ramp(t, at, at + 0.25)); return <div key={k} style={{ width: 110, height: 150, borderRadius: 14, border: `3px solid ${lock ? GOLD : "rgba(245,166,35,0.45)"}`, background: "rgba(5,7,12,0.75)", display: "flex", alignItems: "center", justifyContent: "center", font: `120px ${F.num}`, color: GOLD, textShadow: `0 0 30px ${GOLD}`, opacity: on ? 1 : 0.25, transform: `translateY(${(1 - kk) * 40}px) scale(${0.7 + 0.3 * kk})` }}>{on ? d : ""}</div>; })}
        </div>,
      );
      over.push(<Big key="hk" t={t} at={0} y={430} size={70}>این عدد رو <Hi>حفظ</Hi> کن</Big>);
      break;
    }
    case "landlord":
      over.push(<Notif key="n" t={t} at={L(9).start - 0.05} y={520} icon="🏠" text="صاحبخونه: اجاره ۳۰٪ میره بالا" />);
      break;
    case "blank":
      over.push(<Slots key="sl" />);
      over.push(<Big key="q" t={t} at={L(10).start} y={1250} size={104}>عدد <Hi>چی</Hi> بود؟</Big>);
      break;
    case "rich":
      over.push(<Tag key="t" y={1530} text="SCARCITY · Mullainathan & Shafir · 2013" t={t} at={s.at + 0.3} />);
      break;
    case "empty":
      over.push(<Bar key="b" label="اشغالِ رَمِ ذهن" v={0.25} y={1060} t0={s.at + 0.3} color={C.ice} />);
      break;
    case "ram":
      over.push(<ScanSweep key="sc" t={t} t0={s.at} />);
      over.push(<Bar key="b" label="اشغالِ رَمِ ذهن" v={0.35} y={1060} t0={s.at + 0.4} color={C.ice} />);
      over.push(<Tag key="t" y={1530} text="working memory · limited capacity" t={t} at={s.at + 0.3} />);
      break;
    case "expense":
      over.push(<Notif key="n" t={t} at={wd(16, "خرجِ") - 0.05} y={520} icon="💸" text="خرجِ ناگهانی!" />);
      over.push(<Bar key="b" label="اشغالِ رَمِ ذهن" v={0.92} y={1060} t0={wd(16, "خرجِ")} color="#ff6a3d" />);
      over.push(<Tag key="t" y={1530} text="Mani et al. · Science · 2013" t={t} at={s.at + 0.3} />);
      break;
    case "iq": {
      const at = wd(17, "سیزده") - 0.05, k = ease(ramp(t, at, at + 0.5));
      const flick = t > at && t < at + 0.6 ? (Math.sin(t * 60) > 0 ? 1 : 0.4) : 1;
      over.push(<div key="iq" style={{ position: "absolute", top: 520, width: W, textAlign: "center", opacity: flick }}>
        <div style={{ font: `220px/1 ${F.num}`, color: t > at ? "#ff6a3d" : GOLD, textShadow: `0 0 40px ${t > at ? "#ff6a3d" : GOLD}`, direction: "ltr" }}>{t > at ? "−۱۳" : "IQ"}</div>
        <div style={{ margin: "20px auto 0", width: 520, height: 70, borderRadius: 12, border: `4px solid ${C.bone}`, padding: 6, position: "relative" }}>
          <div style={{ width: `${100 - 45 * k}%`, height: "100%", borderRadius: 6, background: k > 0.5 ? "#ff6a3d" : "#6ee7a8", marginLeft: "auto" }} />
        </div>
        <div style={{ marginTop: 16, font: `700 34px ${F.text}`, color: C.bone, direction: "rtl" }}>≈ یه شب نخوابیدن</div>
      </div>);
      over.push(<Tag key="t" y={1530} text="Mani et al. · Science · 2013" t={t} at={s.at + 0.2} />);
      break;
    }
    case "farm":
      over.push(<Tag key="t" y={1530} text="sugarcane farmers · India · Mani et al. 2013" t={t} at={s.at + 0.3} />);
      break;
    case "before":
      over.push(<Bar key="b" label="قبل از برداشت · بی‌پول" v={0.55} y={1060} t0={s.at + 0.2} color="#ff6a3d" />);
      break;
    case "after":
      over.push(<Bar key="b1" label="قبل از برداشت" v={0.55} y={980} t0={s.at} color="#ff6a3d" />);
      over.push(<Bar key="b2" label="بعد از برداشت" v={0.85} y={1110} t0={L(22).start} color="#6ee7a8" />);
      over.push(<Neuron key="n1" t={t} at={s.at} x={540} y={700} seed={23} size={150} color={C.ice} />);
      break;
    case "same":
      over.push(<Neuron key="n1" t={t} at={s.at + 0.2} x={820} y={1050} seed={5} size={110} axon={[[800, 1030], [700, 900], [560, 760]]} rate={2.2} />);
      break;
    case "tunnel": {
      const k = ease(ramp(t, s.at, s.at + 1.4));
      over.push(<AbsoluteFill key="tn" style={{ background: `radial-gradient(ellipse ${60 - 35 * k}% ${45 - 25 * k}% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.92) 100%)` }} />);
      break;
    }
    case "today":
      over.push(<Big key="a" t={t} at={wd(27, "امروز") - 0.05} y={560} size={110} color={GOLD}>🔥 امروز</Big>);
      if (t >= L(28).start - 0.05) over.push(<div key="b" style={{ position: "absolute", top: 760, width: W, textAlign: "center", font: `900 100px ${F.black}`, color: "rgba(242,239,232,0.25)", textDecoration: "line-through", direction: "rtl", opacity: 1 - 0.6 * ramp(t, L(28).start, L(28).end) }}>فردا</div>);
      break;
    case "loan": {
      const at = wd(29, "قسطِ") - 0.05, k = backOut(ramp(t, at, at + 0.3));
      over.push(<div key="st" style={{ position: "absolute", top: 560, width: W, display: "flex", justifyContent: "center", opacity: ramp(t, at - 0.05, at + 0.05) }}>
        <div style={{ transform: `rotate(-12deg) scale(${2.2 - 1.2 * k})`, padding: "16px 40px", border: "8px solid #ff4d3a", borderRadius: 18, font: `900 90px ${F.black}`, color: "#ff4d3a", direction: "rtl", background: "rgba(5,7,12,0.4)" }}>قسطِ گرون ✔</div>
      </div>);
      break;
    }
    case "tool":
      over.push(<div key="cd" style={{ position: "absolute", top: 560, left: 150, width: W - 300, padding: "30px 38px", borderRadius: 18, background: "rgba(242,239,232,0.95)", direction: "rtl", transform: "rotate(-1.5deg)", opacity: ease(ramp(t, s.at + 0.2, s.at + 0.6)), boxShadow: "0 20px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ font: `900 48px ${F.black}`, color: "#1b1d22" }}>قبل از تصمیمِ بزرگ:</div>
        {["نگرانیاتو بنویس", "واسه هر کدوم یه قدمِ کوچیک", "بعد تصمیم بگیر"].map((x, k) => <div key={k} style={{ marginTop: 14, font: `700 38px ${F.text}`, color: "#3a3d44", opacity: t > s.at + 0.6 + k * 0.4 ? 1 : 0 }}><span style={{ color: "#d9620f" }}>{fa(k + 1)}.</span> {x}</div>)}
      </div>);
      over.push(<Tag key="t" y={1530} text="Masicampo & Baumeister · 2011" t={t} at={s.at + 0.3} />);
      break;
    case "positive":
      over.push(<div key="q" style={{ position: "absolute", top: 600, width: W, textAlign: "center", direction: "rtl", font: `900 90px ${F.black}`, color: C.bone, opacity: ease(ramp(t, s.at + 0.1, s.at + 0.4)) }}>
        «فقط <span style={{ position: "relative" }}>مثبت فکر کن<span style={{ position: "absolute", left: 0, right: 0, top: "52%", height: 10, background: "#ff4d3a", transform: `scaleX(${ease(ramp(t, L(33).end - 0.3, L(33).end + 0.2))})`, transformOrigin: "right" }} /></span>»
      </div>);
      break;
    case "weapon":
      over.push(<Burst key="b" t={t} at={L(34).start} />);
      over.push(<Big key="w" t={t} at={L(34).start} y={600} size={112}>من <Hi>احمق</Hi> نیستم</Big>);
      break;
    case "send":
      over.push(<SendPlane key="sp" t={t} at={wd(36, "بفرست") - 0.1} />);
      over.push(<Big key="s" t={t} at={wd(36, "بفرست")} y={600} size={80} color={GOLD}>بفرستش 📤</Big>);
      break;
    case "again":
      over.push(<Slots key="sl" q />);
      over.push(<Big key="q" t={t} at={L(38).start} y={1250} size={104}>حالا... عدد چی بود؟</Big>);
      break;
    case "next": {
      const k = ease(ramp(t, s.at, s.at + 0.4));
      over.push(<div key="nx" style={{ position: "absolute", top: 600, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, direction: "rtl", opacity: k }}>
        <div style={{ padding: "8px 28px", borderRadius: 999, background: GOLD, font: `800 38px ${F.black}`, color: "#000" }}>فالو کن · باگِ بعدی</div>
        <div style={{ font: `900 76px/1.35 ${F.black}`, color: C.bone, textAlign: "center", textShadow: "0 6px 30px #000" }}>چرا حتی وقتی <Hi>پول داری</Hi>،<br />آروم نیستی؟</div>
      </div>);
      break;
    }
  }
  const endAt = vo.total - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  const hits = [L(7).end + 0.08, wd(9, "سی"), wd(17, "سیزده"), wd(29, "قسطِ"), L(34).start];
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
      <Hud t={t} code="BUG.05" />
      <Chip y={200} label="باگ ۰۵ ·" value="مالیاتِ بی‌پولی" />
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

export const B05Silent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <B05Frame t={f / fps} />;
};
export const B05Full: React.FC = () => (
  <>
    <B05Silent />
    <Html5Audio src={staticFile("v95/mix-norm.wav")} />
  </>
);
export const B05_LOOK = S.map((s, i) => { const u = i + 1 < S.length ? S[i + 1].at : vo.total; return s.at + Math.min(1.4, (u - s.at) * 0.7); });
export const B05Look: React.FC = () => {
  const f = useCurrentFrame();
  const t = B05_LOOK[Math.min(f, B05_LOOK.length - 1)];
  return (
    <FootageTime.Provider value={t}>
      <B05Frame t={t} />
    </FootageTime.Provider>
  );
};
