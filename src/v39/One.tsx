// باگ ۰۳ · «چرا نمی‌تونی فراموشش کنی؟» — قالب «یک عکس» (درس zehnexa): یک عکس اصلی (+ عکس هوک)،
// دوربینِ کد هر ۲.۵ تا ۴ ثانیه کادر تازه می‌گیرد، نور ترک مغز زنده است، زیرنویس سفید درشت روی کادر مشکی بالای قاب.
import React from "react";
import { AbsoluteFill, Html5Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "../v36/Look";
import voJson from "./vo4.json";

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

// ───────── عکس‌ها (۱۵۳۶×۲۷۵۲) و نقطه‌های مهم (نسبی) ─────────
const IW = 1536, IH = 2752;
const IMG = { main: "v39/one/main.jpg", hook: "v39/one/hook.jpg", alt: "v39/one/alt.jpg" };
const P = {
  brain: [0.59, 0.377] as [number, number], // مرکز ترک (main)
  eye: [0.43, 0.447] as [number, number],
  face: [0.45, 0.47] as [number, number],
  phone: [0.16, 0.7] as [number, number],
  thread: [0.33, 0.6] as [number, number],
  hBrain: [0.54, 0.377] as [number, number], // hook.jpg
  hFace: [0.43, 0.47] as [number, number],
  hPhone: [0.17, 0.705] as [number, number],
};
type Shot = { at: number; img: string; f0: [number, number]; f1: [number, number]; z0: number; z1: number; hard?: boolean; dark?: number };
const S: Shot[] = [
  { at: 0, img: IMG.hook, f0: [0.47, 0.5], f1: P.hFace, z0: 1.12, z1: 1.3 },
  { at: L(2).start - 0.1, img: IMG.hook, f0: P.hPhone, f1: [0.24, 0.66], z0: 1.9, z1: 2.05 },
  { at: L(3).start - 0.05, img: IMG.main, f0: P.brain, f1: P.brain, z0: 2.0, z1: 2.2, hard: true },
  { at: L(4).start - 0.05, img: IMG.main, f0: [0.5, 0.5], f1: [0.5, 0.45], z0: 1.0, z1: 1.08 },
  { at: wd(4, "تازه") - 0.1, img: IMG.main, f0: P.eye, f1: P.eye, z0: 1.6, z1: 1.75 },
  { at: L(5).start - 0.05, img: IMG.main, f0: P.brain, f1: P.brain, z0: 1.8, z1: 2.1 },
  { at: wd(5, "همون") - 0.1, img: IMG.main, f0: P.brain, f1: P.thread, z0: 2.1, z1: 1.5 },
  { at: L(6).start - 0.05, img: IMG.main, f0: P.thread, f1: [0.4, 0.5], z0: 1.35, z1: 1.45 },
  { at: wd(6, "هرچی") - 0.1, img: IMG.main, f0: P.brain, f1: P.brain, z0: 1.7, z1: 1.95 },
  { at: L(7).start - 0.05, img: IMG.main, f0: P.phone, f1: P.phone, z0: 2.0, z1: 2.2 },
  { at: wd(7, "دوباره") - 0.1, img: IMG.main, f0: P.phone, f1: P.face, z0: 1.6, z1: 1.35 },
  { at: L(8).start - 0.2, img: IMG.alt, f0: [0.5, 0.5], f1: [0.5, 0.48], z0: 1.0, z1: 1.04, dark: 0.55, hard: true },
  { at: L(9).start - 0.05, img: IMG.main, f0: P.brain, f1: P.brain, z0: 1.9, z1: 2.05 },
  { at: wd(9, "بخش") - 0.1, img: IMG.main, f0: P.face, f1: P.face, z0: 1.45, z1: 1.55 },
  { at: L(10).start - 0.05, img: IMG.hook, f0: [0.45, 0.55], f1: [0.42, 0.58], z0: 1.15, z1: 1.25, dark: 0.35 },
  { at: wd(10, "هرچند") - 0.1, img: IMG.main, f0: P.eye, f1: P.eye, z0: 1.7, z1: 1.8 },
  { at: L(11).start - 0.05, img: IMG.hook, f0: P.hPhone, f1: P.hPhone, z0: 1.7, z1: 1.85, dark: 0.3 },
  { at: wd(11, "لیست") - 0.1, img: IMG.main, f0: [0.5, 0.5], f1: [0.5, 0.47], z0: 1.05, z1: 1.12, dark: 0.35 },
  { at: L(12).start - 0.05, img: IMG.main, f0: P.brain, f1: P.brain, z0: 1.55, z1: 1.75 },
  { at: L(13).start - 0.05, img: IMG.hook, f0: P.hPhone, f1: [0.25, 0.64], z0: 1.6, z1: 1.75 },
  { at: L(14).start - 0.1, img: IMG.alt, f0: [0.5, 0.45], f1: [0.5, 0.42], z0: 1.15, z1: 1.25, dark: 0.6, hard: true },
];
const until = (i: number) => (i + 1 < S.length ? S[i + 1].at : END);

const frameImg = (f: [number, number], z: number) => {
  const sc = Math.max(W / IW, H / IH) * z, iw = IW * sc, ih = IH * sc;
  const left = Math.min(0, Math.max(W - iw, W / 2 - f[0] * iw)), top = Math.min(0, Math.max(H - ih, H / 2 - f[1] * ih));
  return { sc, iw, ih, left, top };
};

/** نور زنده‌ی ترک مغز: تپش، فلش روی «ترک»، خاموش شدن با روزها، طلای آرام در پایان */
const crackGlow = (t: number) => {
  const flash = t >= wd(3, "ترک") - 0.05 && t < wd(3, "ترک") + 0.9 ? 1 - ramp(t, wd(3, "ترک"), wd(3, "ترک") + 0.9) : 0;
  const crave = t >= L(5).start && t < L(7).end ? 0.35 * ease(ramp(t, wd(5, "روشن"), wd(5, "روشن") + 0.6)) : 0;
  const want = t >= wd(6, "مغزت") && t < L(7).start ? 0.3 : 0;
  const dim = ease(ramp(t, L(9).start + 0.3, L(9).end));
  const pulse = 0.5 + 0.5 * Math.sin(t * (t < L(9).start ? 5 : 2.2));
  const calm = t >= L(12).start ? 0.25 : 0;
  return { glow: Math.max(0, (0.3 + 0.25 * pulse + crave + want + 1.2 * flash) * (1 - 0.8 * dim) + calm), dim, flash };
};

const ShotView: React.FC<{ s: Shot; t: number; end: number; first: boolean }> = ({ s, t, end, first }) => {
  const u = io(ramp(t, s.at, end));
  const z = s.z0 + (s.z1 - s.z0) * u;
  const f: [number, number] = [s.f0[0] + (s.f1[0] - s.f0[0]) * u, s.f0[1] + (s.f1[1] - s.f0[1]) * u];
  const p = frameImg(f, z);
  const k = first || s.hard ? 1 : ease(ramp(t, s.at, s.at + 0.22));
  const g = crackGlow(t);
  const isMain = s.img === IMG.main || s.img === IMG.alt;
  const bp = isMain ? P.brain : P.hBrain;
  const shake = g.flash > 0 ? 10 * g.flash * Math.sin(t * 90) : 0;
  const r = 0.2 * p.iw;
  return (
    <AbsoluteFill style={{ opacity: k, transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <Img src={staticFile(s.img)} style={{ position: "absolute", left: p.left, top: p.top, width: p.iw, height: p.ih, maxWidth: "none", filter: `contrast(1.06) brightness(${1 - (s.dark ?? 0)})` }} />
      {/* نور ترک */}
      <div style={{ position: "absolute", left: p.left + bp[0] * p.iw - r, top: p.top + bp[1] * p.ih - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,196,90,${Math.min(0.9, 0.45 * g.glow)}) 0%, rgba(245,166,35,${Math.min(0.6, 0.25 * g.glow)}) 30%, rgba(245,166,35,0) 68%)`, mixBlendMode: "screen" }} />
      {/* خاموش شدن وابستگی */}
      {g.dim > 0 && t < L(12).start ? (
        <div style={{ position: "absolute", left: p.left + bp[0] * p.iw - r * 1.3, top: p.top + bp[1] * p.ih - r * 1.1, width: 2.6 * r, height: 2.2 * r, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(6,12,16,${0.7 * g.dim}) 0%, rgba(6,12,16,${0.35 * g.dim}) 50%, rgba(6,12,16,0) 75%)` }} />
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
      const brk = (/[،.؟:…»]$/.test(w.w) && left !== 1) || ((cur.length >= 4 || len >= 17) && left !== 1) || len >= 21 || i === ws.length - 1;
      if (brk && (cur.length >= 2 || i === ws.length - 1)) {
        out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e });
        cur = [];
      }
    });
  }
  out[0].s = 0;
  for (let i = 0; i < out.length; i++) out[i].e = Math.min(i + 1 < out.length ? out[i + 1].s : 1e9, Math.max(out[i].e + 0.35, out[i].s + 0.6));
  return out;
})();
const CAP_Y = 1270;
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const ch = chunks.find((x) => t >= x.s - 0.04 && t < x.e);
  if (!ch) return null;
  const k = ch.s === 0 ? 1 : ease(ramp(t, ch.s - 0.04, ch.s + 0.1));
  return (
    <div style={{ position: "absolute", top: CAP_Y, left: 0, width: W, display: "flex", justifyContent: "center", opacity: k }}>
      <div style={{ direction: "rtl", textAlign: "center", maxWidth: W - 120, padding: "18px 40px 26px", background: "#000", borderRadius: 14, borderBottom: `8px solid ${GOLD}`, font: `900 84px/1.3 ${F.black}`, color: "#fff", transform: `scale(${0.94 + 0.06 * k})`, boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        {ch.ws.map((w, i) => (
          <span key={i} style={{ color: KEY.some((kk) => clean(w.w).startsWith(kk)) ? GOLD : "#fff", opacity: t >= w.s - 0.03 || ch.s === 0 ? 1 : 0.45 }}>
            {w.w.replace(/\.\.\.$/, "").replace(/[«»]/g, "")}
            {i < ch.ws.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

const Tag: React.FC<{ t: number; at: number; to: number; text: string; y?: number }> = ({ t, at, to, text, y = 1460 }) =>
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

const Overlays: React.FC<{ t: number }> = ({ t }) => {
  const o: React.ReactNode[] = [];
  o.push(<Tag key="a" t={t} at={L(4).start + 0.4} to={L(5).end} text="fMRI · Fisher et al. · 2010" />);
  if (t >= wd(6, "جاذبه") - 0.1 && t < L(7).start) {
    const k = ease(ramp(t, wd(6, "جاذبه") - 0.1, wd(6, "جاذبه") + 0.25));
    o.push(
      <div key="nm" style={{ position: "absolute", top: 1090, width: W, textAlign: "center", direction: "rtl", opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>
        <div style={{ display: "inline-block", padding: "14px 34px", border: `2px solid ${GOLD}`, borderRadius: 14, background: "rgba(0,0,0,0.7)", font: `900 64px ${F.black}`, color: GOLD, boxShadow: `0 0 30px rgba(245,166,35,0.35)` }}>جاذبه‌ی ناکامی</div>
        <div style={{ marginTop: 14, font: `500 26px ${F.hud}`, color: "rgba(242,239,232,0.8)", direction: "ltr" }}>“frustration attraction” · Helen Fisher</div>
      </div>,
    );
  }
  if (t >= L(7).start && t < L(8).start - 0.2) {
    o.push(<Pop key="p1" t={t} at={wd(7, "عکس") - 0.05} y={940} x={600} icon="🖼" text="یه عکس" />);
    o.push(<Pop key="p2" t={t} at={wd(7, "آهنگ") - 0.05} y={1050} x={580} icon="🎵" text="یه آهنگ" />);
    o.push(<Pop key="p3" t={t} at={wd(7, "پیامِ") - 0.05} y={1160} x={480} icon="💬" text="یه پیامِ قدیمی" />);
  }
  if (t >= L(9).start + 0.2 && t < L(10).start) {
    const d = Math.round(1 + 89 * ease(ramp(t, L(9).start + 0.3, L(9).end)));
    o.push(<div key="d" style={{ position: "absolute", top: 1130, width: W, textAlign: "center", direction: "rtl", font: `800 46px ${F.black}`, color: C.bone, textShadow: "0 4px 24px #000" }}>روزِ <span style={{ font: `90px ${F.num}`, color: GOLD }}>{fa(d)}</span> بعد از جدایی</div>);
  }
  o.push(<Tag key="b" t={t} at={L(9).start + 0.3} to={L(10).start} text="Fisher et al. · 2010" />);
  o.push(<Tag key="c" t={t} at={L(10).start + 0.3} to={L(11).start} text="Langeslag & Sanchez · 2018" />);
  if (t >= wd(11, "لیست") - 0.1 && t < L(12).start) {
    const k = ease(ramp(t, wd(11, "لیست") - 0.1, wd(11, "لیست") + 0.3));
    const items = ["همیشه دیر جواب می‌داد", "حرفامو جدی نمی‌گرفت", "…"];
    o.push(
      <div key="list" style={{ position: "absolute", top: 820, left: 150, width: W - 300, padding: "30px 38px", borderRadius: 18, background: "rgba(242,239,232,0.95)", direction: "rtl", opacity: k, transform: `rotate(-2deg) translateY(${(1 - k) * 60}px)`, boxShadow: "0 24px 60px rgba(0,0,0,0.7)" }}>
        <div style={{ font: `900 52px ${F.black}`, color: "#111" }}>چی اذیتم می‌کرد؟</div>
        {items.map((it, i) => (
          <div key={i} style={{ marginTop: 16, font: `700 40px ${F.text}`, color: "#333", borderBottom: "2px solid rgba(0,0,0,0.12)", paddingBottom: 6, opacity: t > wd(11, "اذیتم") + 0.3 + i * 0.5 ? 1 : 0 }}>{`${fa(i + 1)}. ${it}`}</div>
        ))}
      </div>,
    );
  }
  if (t >= wd(13, "بفرست") - 0.1 && t < L(14).start - 0.1) {
    const k = ease(ramp(t, wd(13, "بفرست") - 0.1, wd(13, "بفرست") + 0.25));
    o.push(<div key="s" style={{ position: "absolute", top: 1150, width: W, textAlign: "center", direction: "rtl", opacity: k, font: `900 76px ${F.black}`, color: GOLD, textShadow: "0 6px 30px #000", transform: `translateY(${6 * Math.sin(t * 6)}px)` }}>بفرستش 📤</div>);
  }
  if (t >= L(14).start - 0.1) {
    const k = ease(ramp(t, L(14).start - 0.1, L(14).start + 0.3));
    o.push(
      <div key="next" style={{ position: "absolute", top: 960, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, direction: "rtl", opacity: k }}>
        <div style={{ padding: "8px 26px", borderRadius: 999, border: `1.5px solid ${GOLD}`, font: `800 36px ${F.black}`, color: GOLD }}>باگ بعدی · ۰۴</div>
        <div style={{ font: `900 60px/1.4 ${F.black}`, color: C.bone, textAlign: "center", textShadow: "0 4px 24px #000" }}>ساعت ۲ شب<br />فکرت خاموش نمی‌شه؟</div>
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
    <AbsoluteFill style={{ background: "#05080b" }}>
      {S.map((s, i) => {
        const a = Math.round(s.at * FPS), b = Math.min(ONE_FRAMES, Math.round((until(i) + 0.25) * FPS));
        return (
          <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)} layout="none">
            <ShotView s={s} t={t} end={until(i)} first={i === 0} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,6,9,0.55) 0%, rgba(3,6,9,0) 28%, rgba(3,6,9,0) 62%, rgba(3,6,9,0.7) 100%)" }} />
      <Overlays t={t} />
      {/* چیپ سری */}
      <div style={{ position: "absolute", top: 220, left: 0, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 24px", borderRadius: 999, background: "rgba(0,0,0,0.6)", border: "1px solid rgba(245,166,35,0.5)", font: `800 30px ${F.black}`, color: C.bone, direction: "rtl" }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: GOLD, boxShadow: `0 0 12px ${GOLD}` }} />باگ ۰۳ · <span style={{ color: GOLD }}>مغزِ عاشق</span>
        </div>
      </div>
      <Caption t={t} />
      {/* لوگو */}
      <div style={{ position: "absolute", top: 1660, left: W / 2 - 38, width: 76, height: 76, borderRadius: 38, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.6)" }}>
        <div style={{ width: 13, height: 32, borderRadius: 3, background: GOLD, boxShadow: `0 0 16px ${GOLD}` }} />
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
  const p = frameImg([0.5, 0.42], 1.12);
  return (
    <AbsoluteFill style={{ background: "#05080b" }}>
      <Img src={staticFile(IMG.main)} style={{ position: "absolute", left: p.left, top: p.top, width: p.iw, height: p.ih, maxWidth: "none", filter: "contrast(1.06)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,6,9,0.6) 0%, rgba(3,6,9,0) 32%, rgba(3,6,9,0) 70%, rgba(3,6,9,0.6) 100%)" }} />
      <div style={{ position: "absolute", top: 300, left: 0, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, direction: "rtl" }}>
        <div style={{ padding: "16px 36px 24px", background: "rgba(0,0,0,0.8)", borderRadius: 8, font: `900 76px/1.3 ${F.black}`, color: "#fff", textAlign: "center" }}>
          اگه هنوز <span style={{ color: GOLD }}>یواشکی</span><br />پیجشو چک می‌کنی…
        </div>
        <div style={{ padding: "10px 32px 18px", background: GOLD, borderRadius: 8, font: `900 72px ${F.black}`, color: "#000" }}>ضعیف نیستی</div>
      </div>
      <div style={{ position: "absolute", top: 1430, left: 0, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "8px 26px", borderRadius: 999, background: "rgba(0,0,0,0.65)", border: `1.5px solid ${GOLD}`, font: `800 36px ${F.black}`, color: GOLD, direction: "rtl" }}>باگ ۰۳ · دریچه</div>
      </div>
    </AbsoluteFill>
  );
};
