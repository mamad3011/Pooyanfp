// باگ ۰۳ · «چرا نمی‌تونی فراموشش کنی؟» — قالب «یک عکس» (درس zehnexa): یک عکس اصلی (+ عکس هوک)،
// دوربینِ کد هر ۲.۵ تا ۴ ثانیه کادر تازه می‌گیرد، نور ترک مغز زنده است، زیرنویس سفید درشت روی کادر مشکی بالای قاب.
import React from "react";
import { AbsoluteFill, Html5Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "../v36/Look";
import voJson from "./vo4.json";
import envJson from "./env4.json";

type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
const FPS = 30;
export const ONE_FRAMES = Math.ceil(vo.total * FPS);
const END = ONE_FRAMES / FPS;
const W = 1080, H = 1920, GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const clean = (w: string) => w.replace(/[.،؟:…«»]/g, "");
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && clean(x.w).includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ───────── عکس‌ها (۱۵۳۶×۲۷۵۲، پس‌زمینه‌ی سفید، درزهای جمینای در public/v39/w تمیز شده) ─────────
const IW = 1536, IH = 2752;
type Pt = [number, number];
const IMG = { a: "v39/w/a-cut.png", b: "v39/w/b-cut.png" }; // آدم بُریده‌شده (rembg) روی استودیوی سرمه‌ای، سبک shekarchi // a: چشم بسته، ترک روی صورت · b: نگاه حسرت، هوک
const PT: Record<string, Record<string, Pt>> = {
  a: { brain: [0.593, 0.372], eye: [0.43, 0.432], face: [0.47, 0.46], phone: [0.17, 0.66], crack: [0.55, 0.52] },
  b: { brain: [0.6, 0.372], eye: [0.44, 0.442], face: [0.47, 0.46], phone: [0.14, 0.7], crack: [0.55, 0.52] },
};
/** شات: نقطه‌ی pt از عکس روی ارتفاع y قاب، با زوم z (از ۰ به ۱) */
type Shot = { at: number; img: "a" | "b"; p0: string; p1?: string; y0: number; y1?: number; z0: number; z1: number; hard?: boolean; gray?: number };
const S: Shot[] = [
  { at: 0, img: "b", p0: "face", y0: 630, y1: 600, z0: 1.04, z1: 1.16 },
  { at: L(2).start - 0.1, img: "b", p0: "eye", y0: 670, z0: 1.67, z1: 1.8 },
  { at: L(3).start - 0.05, img: "a", p0: "brain", y0: 530, z0: 1.76, z1: 1.94, hard: true },
  { at: L(4).start - 0.05, img: "a", p0: "face", y0: 610, y1: 590, z0: 1.01, z1: 1.09 },
  { at: wd(4, "تازه") - 0.1, img: "a", p0: "eye", y0: 670, z0: 1.5, z1: 1.6 },
  { at: L(5).start - 0.05, img: "b", p0: "brain", y0: 550, z0: 1.63, z1: 1.85 },
  { at: wd(5, "همون") - 0.1, img: "b", p0: "brain", p1: "face", y0: 550, y1: 610, z0: 1.76, z1: 1.23 },
  { at: L(6).start - 0.05, img: "a", p0: "face", y0: 550, z0: 1.21, z1: 1.3 },
  { at: wd(6, "هرچی") - 0.1, img: "a", p0: "brain", y0: 530, z0: 1.58, z1: 1.76 },
  { at: L(7).start - 0.05, img: "b", p0: "phone", y0: 610, z0: 1.67, z1: 1.85 },
  { at: wd(7, "دوباره") - 0.1, img: "b", p0: "phone", p1: "face", y0: 670, y1: 610, z0: 1.41, z1: 1.14 },
  { at: L(8).start - 0.2, img: "a", p0: "face", y0: 610, z0: 1.0, z1: 1.02, hard: true, gray: 0.7 },
  { at: L(9).start - 0.05, img: "a", p0: "brain", y0: 530, z0: 1.63, z1: 1.76 },
  { at: wd(9, "بخش") - 0.1, img: "b", p0: "face", y0: 610, z0: 1.28, z1: 1.36 },
  { at: L(10).start - 0.05, img: "a", p0: "face", y0: 590, y1: 570, z0: 1.04, z1: 1.13 },
  { at: wd(10, "هرچند") - 0.1, img: "a", p0: "crack", y0: 670, z0: 1.54, z1: 1.65 },
  { at: L(11).start - 0.05, img: "b", p0: "phone", y0: 610, z0: 1.54, z1: 1.67 },
  { at: wd(11, "لیست") - 0.1, img: "a", p0: "face", y0: 430, z0: 1.01, z1: 1.07 },
  { at: L(12).start - 0.05, img: "a", p0: "brain", y0: 550, z0: 1.41, z1: 1.58 },
  { at: L(13).start - 0.05, img: "b", p0: "phone", p1: "face", y0: 670, y1: 610, z0: 1.58, z1: 1.32 },
  { at: L(14).start - 0.1, img: "b", p0: "face", y0: 510, z0: 1.01, z1: 1.1, hard: true, gray: 0.5 },
];
/** استودیوی سرمه‌ای با کف روشن‌تر (مثل shekarchi) */
const STUDIO = "linear-gradient(180deg, #070c18 0%, #0f1a30 45%, #16233d 70%, #2b3b58 74%, #3a4c6c 86%, #33445f 100%)";
const until = (i: number) => (i + 1 < S.length ? S[i + 1].at : END);

const frameImg = (pt: Pt, screenY: number, z: number) => {
  const sc = Math.max(W / IW, H / IH) * z, iw = IW * sc, ih = IH * sc;
  const fx = pt[0], fy = pt[1] + (H / 2 - screenY) / ih;
  const left = Math.min(0, Math.max(W - iw, W / 2 - fx * iw)), top = Math.min(0, Math.max(H - ih, H / 2 - fy * ih));
  return { sc, iw, ih, left, top };
};

/** نور زنده‌ی ترک مغز: تپش، فلش روی «ترک»، خاموش شدن با روزها، طلای آرام در پایان */
const crackGlow = (t: number) => {
  const flash = t >= wd(3, "ترک") - 0.05 && t < wd(3, "ترک") + 0.9 ? 1 - ramp(t, wd(3, "ترک"), wd(3, "ترک") + 0.9) : 0;
  const crave = t >= L(5).start && t < L(7).end ? 0.35 * ease(ramp(t, wd(5, "روشن"), wd(5, "روشن") + 0.6)) : 0;
  const want = t >= wd(6, "مغزت") && t < L(7).start ? 0.3 : 0;
  const dim = t < L(12).start ? ease(ramp(t, L(9).start + 0.3, L(9).end)) : 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * (t < L(9).start ? 5 : 2.2));
  const calm = t >= L(12).start ? 0.25 : 0;
  return { glow: Math.max(0, (0.3 + 0.25 * pulse + crave + want + 1.2 * flash) * (1 - 0.85 * dim) + calm), dim, flash };
};

const ShotView: React.FC<{ s: Shot; t: number; end: number; first: boolean }> = ({ s, t, end, first }) => {
  const u = io(ramp(t, s.at, end));
  const z = s.z0 + (s.z1 - s.z0) * u;
  const A = PT[s.img][s.p0], B = PT[s.img][s.p1 ?? s.p0];
  const pt: Pt = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
  const sy = s.y0 + ((s.y1 ?? s.y0) - s.y0) * u;
  const p = frameImg(pt, sy, z);
  const k = first || s.hard ? 1 : ease(ramp(t, s.at, s.at + 0.22));
  const g = crackGlow(t);
  const bp = PT[s.img].brain;
  const shake = g.flash > 0 ? 10 * g.flash * Math.sin(t * 90) : 0;
  const r = 0.17 * p.iw;
  const cx = p.left + bp[0] * p.iw, cy = p.top + bp[1] * p.ih;
  return (
    <AbsoluteFill style={{ opacity: k, transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      {/* هاله‌ی طلایی پشت سر */}
      <div style={{ position: "absolute", left: cx - 1.6 * r, top: cy - 1.4 * r, width: 3.2 * r, height: 2.8 * r, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(245,166,35,${0.16 + 0.08 * g.glow * (1 - g.dim)}) 0%, rgba(245,166,35,0) 65%)` }} />
      <Img src={staticFile(IMG[s.img])} style={{ position: "absolute", left: p.left, top: p.top, width: p.iw, height: p.ih, maxWidth: "none", filter: `contrast(1.05) saturate(${1 - (s.gray ?? 0)}) drop-shadow(0 30px 40px rgba(0,0,0,0.45))`, WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 72%, transparent 78%)", maskImage: "linear-gradient(180deg, #000 0%, #000 72%, transparent 78%)" }} />
      {/* نور ترک (فقط روی مغز) */}
      <div style={{ position: "absolute", left: cx - r, top: cy - r * 0.8, width: 2 * r, height: 1.6 * r, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,190,70,${Math.min(0.85, 0.42 * g.glow)}) 0%, rgba(245,166,35,${Math.min(0.5, 0.2 * g.glow)}) 35%, rgba(245,166,35,0) 70%)`, mixBlendMode: "screen" }} />
      {/* خاموش شدن وابستگی: طلای مغز خاکستری و کم‌نور می‌شود */}
      {g.dim > 0 ? (
        <>
          <div style={{ position: "absolute", left: cx - r * 1.1, top: cy - r * 0.85, width: 2.2 * r, height: 1.7 * r, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(128,128,128,${0.95 * g.dim}) 0%, rgba(128,128,128,${0.6 * g.dim}) 55%, rgba(128,128,128,0) 72%)`, mixBlendMode: "color" }} />
          <div style={{ position: "absolute", left: cx - r * 1.1, top: cy - r * 0.85, width: 2.2 * r, height: 1.7 * r, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(150,150,150,${0.55 * g.dim}) 0%, rgba(150,150,150,0) 70%)`, mixBlendMode: "multiply" }} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────── زیرنویس: سفید درشت روی کادر مشکی (بالای قاب) ─────────
const KEY = ["یواشکی", "ضعیف", "ترک", "اسکن", "ولع", "اعتیاد", "ناکامی", "عکس", "آهنگ", "پیامِ", "خوب", "آروم‌تر", "کمتر", "بدتر", "لیست", "اذیتم", "ضعف", "بفرست", "منتظرِ", "دو"];
const chunks = (() => {
  const out: { ws: Word[]; s: number; e: number }[] = [];
  for (const ln of [...new Set(vo.words.map((w) => w.line))]) {
    const ws = vo.words.filter((w) => w.line === ln);
    let cur: Word[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const left = ws.length - i - 1;
      const len = cur.map((x) => x.w).join(" ").length;
      const brk = (/[،.؟:…»]$/.test(w.w) && left !== 1) || ((cur.length >= 3 || len >= 13) && left !== 1) || len >= 16 || i === ws.length - 1;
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
const CAP_Y = 1240;
const backOut = (x: number) => { const c1 = 1.9, c3 = c1 + 1; const u = clamp(x) - 1; return 1 + c3 * u * u * u + c1 * u * u; };
const envAt = (t: number) => (envJson as number[])[Math.min((envJson as number[]).length - 1, Math.max(0, Math.round(t * FPS)))] ?? 0;
/** زیرنویس زنده: کلمه‌به‌کلمه هم‌زمان با صدا می‌پرد بالا، کلمه‌ی در حال گفتن طلایی و درشت‌تر، موج ملایم با بلندی صدا، موج صدای طلایی زیر کادر */
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const ch = chunks.find((x) => t >= x.s - 0.04 && t < x.e);
  if (!ch) return null;
  const k = ch.s === 0 ? 1 : backOut(ramp(t, ch.s - 0.08, ch.s + 0.22));
  const amp = envAt(t);
  const len = ch.ws.map((w) => w.w).join(" ").length;
  const fs = len > 15 ? 80 : len > 12 ? 90 : 98;
  return (
    <div style={{ position: "absolute", top: CAP_Y, left: 0, width: W, display: "flex", justifyContent: "center", opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 40}px)` }}>
      <div style={{ direction: "rtl", textAlign: "center", maxWidth: W - 70, padding: "18px 40px 12px", background: "rgba(10,14,24,0.6)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 18, borderBottom: `6px solid ${GOLD}`, font: `900 ${fs}px/1.28 ${F.black}`, whiteSpace: "nowrap", color: "#fff", boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div>
          {ch.ws.map((w, i) => {
            const next = ch.ws[i + 1]?.s ?? ch.e;
            const r = ch.s === 0 ? 1 : ramp(t, w.s - 0.1, w.s + 0.24);
            const lift = ch.s === 0 ? 0 : Math.sin(Math.PI * r);
            const active = t >= w.s - 0.03 && t < next;
            const key = KEY.some((kk) => clean(w.w).startsWith(kk));
            // موج روان: موجی که از راست به چپ روی کلمه‌ها رد می‌شود و با بلندی صدا بزرگ‌تر می‌شود
            const wave = (4 + 12 * amp) * Math.sin(t * 4.5 - i * 0.9);
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: 0.22 + 0.78 * clamp(r * 1.3), color: active || key ? GOLD : "#fff", transform: `translateY(${-26 * lift + wave}px) rotate(${-4 * lift}deg) scale(${(1 + 0.18 * lift) * (active ? 1.06 : 1)})`, textShadow: active ? `0 0 24px rgba(245,166,35,0.6)` : "0 3px 12px rgba(0,0,0,0.5)" }}>
                {w.w.replace(/\.\.\.$/, "").replace(/[«»]/g, "")}
              </span>
            );
          })}
        </div>
        {/* اکوالایزر صدا: میله‌های طلایی قرینه، دقیقاً با بلندی صدای گوینده */}
        <div style={{ height: 54, marginTop: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
          {Array.from({ length: 45 }, (_, i) => {
            const d = Math.abs(i - 22) / 22;
            const n = 0.35 + 0.65 * Math.abs(Math.sin(i * 2.31 + t * 13) * Math.cos(i * 0.73 - t * 7));
            const hgt = 5 + 6 * n * (1 - d) + 44 * amp * (1 - 0.7 * d * d) * n;
            return <div key={i} style={{ width: 5, height: hgt, borderRadius: 3, background: "linear-gradient(180deg, #ffe3a3, #F5A623 50%, #ffe3a3)", opacity: 1 - 0.6 * d, boxShadow: d < 0.3 ? "0 0 8px rgba(245,166,35,0.6)" : "none" }} />;
          })}
        </div>
      </div>
    </div>
  );
};

const Tag: React.FC<{ t: number; at: number; to: number; text: string; y?: number }> = ({ t, at, to, text, y = 1500 }) =>
  t < at || t >= to ? null : (
    <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center", opacity: ease(ramp(t, at, at + 0.3)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 12, background: "rgba(0,0,0,0.75)", border: "1px solid rgba(245,166,35,0.5)", font: `500 28px ${F.hud}`, color: C.bone, letterSpacing: 1 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: GOLD }} />
        {text}
      </div>
    </div>
  );
const Pop: React.FC<{ t: number; at: number; y: number; x: number; icon: string; text: string }> = ({ t, at, y, x, icon, text }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.25));
  return (
    <div style={{ position: "absolute", top: y, left: x, transform: `scale(${0.8 + 0.2 * k})`, opacity: k, display: "flex", alignItems: "center", gap: 16, padding: "14px 26px 14px 18px", borderRadius: 22, background: "rgba(10,12,18,0.88)", border: "1px solid rgba(245,166,35,0.45)", direction: "rtl" }}>
      <div style={{ width: 52, height: 52, borderRadius: 14, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>{icon}</div>
      <div style={{ font: `800 38px ${F.black}`, color: C.bone }}>{text}</div>
    </div>
  );
};

const Dust: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 26 }, (_, i) => {
      const x = (i * 397) % W, sp = 14 + (i % 5) * 7;
      const y = 1350 - ((t * sp + i * 173) % 1300);
      return <div key={i} style={{ position: "absolute", left: x + 18 * Math.sin(t * 0.6 + i), top: y, width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, borderRadius: 6, background: GOLD, opacity: 0.15 + 0.35 * Math.abs(Math.sin(t * 0.8 + i)), boxShadow: `0 0 10px ${GOLD}` }} />;
    })}
  </>
);

const Overlays: React.FC<{ t: number }> = ({ t }) => {
  const o: React.ReactNode[] = [];
  o.push(<Tag key="a" t={t} at={L(4).start + 0.4} to={L(5).end} text="fMRI · Fisher et al. · 2010" />);
  if (t >= wd(6, "جاذبه") - 0.1 && t < L(7).start) {
    const k = ease(ramp(t, wd(6, "جاذبه") - 0.1, wd(6, "جاذبه") + 0.25));
    o.push(
      <div key="nm" style={{ position: "absolute", top: 1010, width: W, textAlign: "center", direction: "rtl", opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>
        <div style={{ display: "inline-block", padding: "14px 34px", border: `2px solid ${GOLD}`, borderRadius: 14, background: "rgba(0,0,0,0.7)", font: `900 64px ${F.black}`, color: GOLD, boxShadow: `0 0 30px rgba(245,166,35,0.35)` }}>جاذبه‌ی ناکامی</div>
        <div style={{ marginTop: 14, font: `500 26px ${F.hud}`, color: "rgba(242,239,232,0.8)", direction: "ltr" }}>“frustration attraction” · Helen Fisher</div>
      </div>,
    );
  }
  if (t >= L(7).start && t < L(8).start - 0.2) {
    o.push(<Pop key="p1" t={t} at={wd(7, "عکس") - 0.05} y={850} x={600} icon="🖼" text="یه عکس" />);
    o.push(<Pop key="p2" t={t} at={wd(7, "آهنگ") - 0.05} y={960} x={580} icon="🎵" text="یه آهنگ" />);
    o.push(<Pop key="p3" t={t} at={wd(7, "پیامِ") - 0.05} y={1070} x={480} icon="💬" text="یه پیامِ قدیمی" />);
  }
  if (t >= L(9).start + 0.2 && t < L(10).start) {
    const d = Math.round(1 + 89 * ease(ramp(t, L(9).start + 0.3, L(9).end)));
    o.push(<div key="d" style={{ position: "absolute", top: 1070, width: W, display: "flex", justifyContent: "center" }}><div style={{ direction: "rtl", padding: "6px 30px 10px", borderRadius: 999, background: "#000", font: `800 44px ${F.black}`, color: "#fff" }}>روزِ <span style={{ font: `72px ${F.num}`, color: GOLD }}>{fa(d)}</span> بعد از جدایی</div></div>);
  }
  o.push(<Tag key="b" t={t} at={L(9).start + 0.3} to={L(10).start} text="Fisher et al. · 2010" />);
  o.push(<Tag key="c" t={t} at={L(10).start + 0.3} to={L(11).start} text="Langeslag & Sanchez · 2018" />);
  if (t >= wd(11, "لیست") - 0.1 && t < L(12).start) {
    const k = ease(ramp(t, wd(11, "لیست") - 0.1, wd(11, "لیست") + 0.3));
    const items = ["همیشه دیر جواب می‌داد", "حرفامو جدی نمی‌گرفت", "…"];
    o.push(
      <div key="list" style={{ position: "absolute", top: 760, left: 150, width: W - 300, padding: "30px 38px", borderRadius: 18, background: "rgba(242,239,232,0.95)", direction: "rtl", opacity: k, transform: `rotate(-2deg) translateY(${(1 - k) * 60}px)`, boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ font: `900 52px ${F.black}`, color: "#111" }}>چی اذیتم می‌کرد؟</div>
        {items.map((it, i) => (
          <div key={i} style={{ marginTop: 16, font: `700 40px ${F.text}`, color: "#333", borderBottom: "2px solid rgba(0,0,0,0.12)", paddingBottom: 6, opacity: t > wd(11, "اذیتم") + 0.3 + i * 0.5 ? 1 : 0 }}>{`${fa(i + 1)}. ${it}`}</div>
        ))}
      </div>,
    );
  }
  if (t >= wd(13, "بفرست") - 0.1 && t < L(14).start - 0.1) {
    const k = ease(ramp(t, wd(13, "بفرست") - 0.1, wd(13, "بفرست") + 0.25));
    o.push(<div key="s" style={{ position: "absolute", top: 1060, width: W, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${6 * Math.sin(t * 6)}px) scale(${0.9 + 0.1 * k})` }}><div style={{ direction: "rtl", padding: "8px 36px 16px", borderRadius: 16, background: GOLD, font: `900 72px ${F.black}`, color: "#000" }}>بفرستش 📤</div></div>);
  }
  if (t >= L(14).start - 0.1) {
    const k = ease(ramp(t, L(14).start - 0.1, L(14).start + 0.3));
    o.push(
      <div key="next" style={{ position: "absolute", top: 880, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, direction: "rtl", opacity: k }}>
        <div style={{ padding: "8px 26px", borderRadius: 999, background: GOLD, font: `800 36px ${F.black}`, color: "#000" }}>باگ بعدی · ۰۴</div>
        <div style={{ padding: "12px 34px 20px", borderRadius: 14, background: "#000", font: `900 60px/1.4 ${F.black}`, color: "#fff", textAlign: "center" }}>ساعت ۲ شب<br />فکرت خاموش نمی‌شه؟</div>
      </div>,
    );
  }
  return <>{o}</>;
};

export const OneFrame: React.FC<{ t: number }> = ({ t }) => {
  const endAt = END - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  return (
    <AbsoluteFill style={{ background: STUDIO }}>
      <div style={{ position: "absolute", left: 0, top: 1360, width: W, height: 4, background: "linear-gradient(90deg, rgba(120,150,200,0), rgba(140,170,220,0.35), rgba(120,150,200,0))", filter: "blur(3px)" }} />
      {S.map((s, i) => {
        const a = Math.round(s.at * FPS), b = Math.min(ONE_FRAMES, Math.round((until(i) + 0.25) * FPS));
        return (
          <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)} layout="none">
            <ShotView s={s} t={t} end={until(i)} first={i === 0} />
          </Sequence>
        );
      })}
      <Dust t={t} />
      <Overlays t={t} />
      {/* چیپ سری */}
      <div style={{ position: "absolute", top: 220, left: 0, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 24px", borderRadius: 999, background: "rgba(0,0,0,0.6)", border: "1px solid rgba(245,166,35,0.5)", font: `800 30px ${F.black}`, color: C.bone, direction: "rtl" }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: GOLD, boxShadow: `0 0 12px ${GOLD}` }} />باگ ۰۳ · <span style={{ color: GOLD }}>مغزِ عاشق</span>
        </div>
      </div>
      <Caption t={t} />
      {/* لوگوی دریچه: گوشه‌ی بالا چپ، کوچک */}
      <div style={{ position: "absolute", top: 205, left: 44, display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 6px 8px", borderRadius: 999, background: "#000" }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 7, height: 18, borderRadius: 2, background: GOLD, boxShadow: `0 0 10px ${GOLD}` }} />
        </div>
        <div style={{ font: `800 26px ${F.black}`, color: "#fff" }}>دریچه</div>
      </div>
      {t >= endAt && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#05080b" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#05080b" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
export const OneSilent: React.FC = () => <OneFrame t={useCurrentFrame() / FPS} />;
export const OneFull: React.FC = () => (
  <>
    <OneSilent />
    <Html5Audio src={staticFile("v39/mix4-norm.wav")} />
  </>
);
export const ONE_LOOK = S.map((s, i) => s.at + Math.min(1.4, (until(i) - s.at) * 0.6));
export const OneLook: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(ONE_LOOK[Math.min(f, ONE_LOOK.length - 1)] * FPS);
  return (
    <Sequence from={f - n} layout="none">
      <OneSilent />
    </Sequence>
  );
};

/** کاور: تیتر دوخطی روی کادر مشکی + چیپ */
export const OneCover: React.FC = () => {
  const p = frameImg(PT.b.face, 720, 1.22);
  return (
    <AbsoluteFill style={{ background: STUDIO }}>
      <Img src={staticFile(IMG.b)} style={{ position: "absolute", left: p.left, top: p.top, width: p.iw, height: p.ih, maxWidth: "none", filter: "contrast(1.05)", WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 72%, transparent 78%)" }} />
      <div style={{ position: "absolute", top: 230, left: 0, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "8px 26px", borderRadius: 999, background: "#000", font: `800 34px ${F.black}`, color: GOLD, direction: "rtl" }}>باگ ۰۳ · دریچه</div>
      </div>
      <div style={{ position: "absolute", top: 1250, left: 0, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, direction: "rtl" }}>
        <div style={{ padding: "16px 36px 24px", background: "#000", borderRadius: 14, font: `900 78px/1.3 ${F.black}`, color: "#fff", textAlign: "center" }}>
          اگه هنوز <span style={{ color: GOLD }}>یواشکی</span><br />پیجشو چک می‌کنی…
        </div>
        <div style={{ padding: "10px 34px 18px", background: GOLD, borderRadius: 14, font: `900 74px ${F.black}`, color: "#000" }}>ضعیف نیستی</div>
      </div>
    </AbsoluteFill>
  );
};
