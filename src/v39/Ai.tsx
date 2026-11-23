// V39 · نسخه‌ی «مجسمه‌ای اختصاصی» با عکس‌های ساخت صاحب پیج (ChatGPT/Gemini) — سبک shekarchi:
// هر عکس با حرکت دوربین (پن/زوم)، هاله‌ی نور روی گوشی و ترک‌ها، ذرات طلایی، رنگ‌دهی یکدست سرمه‌ای‌ـطلایی،
// زیرنویس کادر مشکی، چیپ و لوگوی دریچه.
import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../v36/Look";
import { Big, Hi, Tag, TopCaption } from "./Edit";
import voJson from "./vo.json";

type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const V39A_FRAMES = Math.ceil((vo.total + 0.3) * 30);
const W = 1080, H = 1920, GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

type Pic = { src: string; w: number; h: number };
const P: Record<string, Pic> = {
  room: { src: "v39/ai/img2.jpg", w: 1254, h: 1254 },
  plinth: { src: "v39/ai/img3.jpg", w: 941, h: 1672 },
  greek: { src: "v39/ai/img1.jpg", w: 1402, h: 1122 },
  carve: { src: "v39/ai/img4.jpg", w: 2752, h: 1536 },
  kintsugi: { src: "v39/ai/img5.jpg", w: 2752, h: 1536 },
  chain: { src: "v39/ai/img6.jpg", w: 2752, h: 1536 },
};
/** شات: عکس با پوشش قاب، نقطه‌ی تمرکز از a به b و زوم z0 به z1 */
type Shot = { at: number; pic: Pic; f0: [number, number]; f1: [number, number]; z0: number; z1: number; glow?: [number, number, number][]; tint?: number };
const S: Shot[] = [
  { at: 0, pic: P.room, f0: [0.45, 0.45], f1: [0.5, 0.42], z0: 1.0, z1: 1.12, glow: [[730, 490, 160]], tint: 2 },
  { at: L(2).start - 0.05, pic: P.plinth, f0: [0.5, 0.5], f1: [0.5, 0.45], z0: 1.0, z1: 1.1, glow: [[615, 745, 120]] },
  { at: L(3).start - 0.05, pic: P.chain, f0: [0.3, 0.45], f1: [0.73, 0.3], z0: 1.0, z1: 1.08, glow: [[1995, 385, 260]], tint: 1 },
  { at: L(5).start - 0.05, pic: P.greek, f0: [0.5, 0.45], f1: [0.6, 0.42], z0: 1.0, z1: 1.12, glow: [[790, 450, 130]] },
  { at: L(6).start - 0.05, pic: P.kintsugi, f0: [0.42, 0.45], f1: [0.47, 0.42], z0: 1.0, z1: 1.14, tint: 1 },
  { at: L(8).start - 0.05, pic: P.carve, f0: [0.45, 0.4], f1: [0.6, 0.65], z0: 1.0, z1: 1.1, glow: [[1665, 1238, 200]], tint: 1 },
  { at: L(10).start - 0.05, pic: P.plinth, f0: [0.5, 0.45], f1: [0.5, 0.5], z0: 1.12, z1: 1.0, glow: [[615, 745, 120]] },
];
const shotIndex = (t: number) => S.reduce((k, s, i) => (t >= s.at ? i : k), 0);

const PicShot: React.FC<{ s: Shot; t: number; until: number }> = ({ s, t, until }) => {
  const u = io(ramp(t, s.at, until));
  const z = s.z0 + (s.z1 - s.z0) * u;
  const sc = Math.max(W / s.pic.w, H / s.pic.h) * z;
  const iw = s.pic.w * sc, ih = s.pic.h * sc;
  const fx = s.f0[0] + (s.f1[0] - s.f0[0]) * u, fy = s.f0[1] + (s.f1[1] - s.f0[1]) * u;
  const left = Math.min(0, Math.max(W - iw, W / 2 - fx * iw)), top = Math.min(0, Math.max(H - ih, H / 2 - fy * ih));
  const k = ease(ramp(t, s.at, s.at + 0.35));
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <Img src={staticFile(s.pic.src)} style={{ position: "absolute", left, top, width: iw, height: ih, maxWidth: "none", filter: s.tint === 2 ? "brightness(1.45) contrast(1.05)" : s.tint ? "saturate(0.7) contrast(1.08) brightness(0.92) hue-rotate(-8deg)" : "contrast(1.05)" }} />
      {/* رنگ‌دهی یکدست: سایه‌های سرمه‌ای */}
      {s.tint === 1 ? <AbsoluteFill style={{ background: "linear-gradient(180deg,#1a2a4a,#0c1424)", mixBlendMode: "color", opacity: 0.35 }} /> : null}
      {(s.glow ?? []).map(([gx, gy, r], i) => {
        const p = 0.65 + 0.35 * Math.sin(t * 5 + i);
        return <div key={i} style={{ position: "absolute", left: left + gx * sc - r * sc, top: top + gy * sc - r * sc, width: 2 * r * sc, height: 2 * r * sc, borderRadius: "50%", background: `radial-gradient(circle, rgba(245,166,35,${0.55 * p}) 0%, rgba(245,166,35,0) 70%)`, mixBlendMode: "screen" }} />;
      })}
    </AbsoluteFill>
  );
};

const Dust: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 30 }, (_, i) => {
      const x = (i * 397) % W, sp = 16 + (i % 5) * 8;
      const y = H - ((t * sp + i * 173) % (H + 200));
      return <div key={i} style={{ position: "absolute", left: x + 20 * Math.sin(t * 0.7 + i), top: y, width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, borderRadius: 6, background: GOLD, opacity: 0.2 + 0.4 * Math.abs(Math.sin(t + i)), boxShadow: `0 0 10px ${GOLD}` }} />;
    })}
  </>
);
const Notif: React.FC<{ t: number; at: number; y: number; icon: string; text: string }> = ({ t, at, y, icon, text }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.3));
  return (
    <div style={{ position: "absolute", top: y, left: 150, width: W - 300, transform: `translateX(${(1 - k) * 120}px)`, opacity: k, display: "flex", alignItems: "center", gap: 18, padding: "18px 24px", borderRadius: 24, background: "rgba(14,16,24,0.85)", border: "1px solid rgba(245,166,35,0.35)", direction: "rtl" }}>
      <div style={{ width: 58, height: 58, borderRadius: 16, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>{icon}</div>
      <div style={{ font: `800 38px ${F.black}`, color: C.bone }}>{text}</div>
    </div>
  );
};

export const V39AFrame: React.FC<{ t: number }> = ({ t }) => {
  const i = shotIndex(t);
  const s = S[i];
  const until = i + 1 < S.length ? S[i + 1].at : vo.total + 0.3;
  const over: React.ReactNode[] = [];
  if (i === 1) over.push(<Big key="w" t={t} at={L(2).start} y={330} size={116}>مغزت داره <Hi>ترک</Hi> می‌کنه.</Big>);
  if (i === 2) {
    over.push(<Tag key="t" y={1500} text="fMRI · Fisher et al. · 2010" t={t} at={L(3).start + 0.3} />);
    if (t >= L(4).start) over.push(<Tag key="t2" y={1560} text="REWARD · CRAVING" t={t} at={L(4).start + 0.4} />);
  }
  if (i === 3) {
    over.push(<Notif key="n1" t={t} at={wd(5, "عکس") - 0.05} y={360} icon="🖼" text="یه عکس" />);
    over.push(<Notif key="n2" t={t} at={wd(5, "آهنگ") - 0.05} y={490} icon="🎵" text="یه آهنگ" />);
    over.push(<Notif key="n3" t={t} at={wd(5, "پیامِ") - 0.05} y={620} icon="💬" text="یه پیامِ قدیمی" />);
  }
  if (i === 4) {
    if (t < L(7).start) over.push(<Big key="g" t={t} at={L(6).start} y={330} size={116}><Hi>۲</Hi> تا خبرِ خوب</Big>);
    else {
      const d = Math.round(1 + 89 * ease(ramp(t, L(7).start + 0.2, L(8).start - 0.3)));
      over.push(<div key="d" style={{ position: "absolute", top: 360, width: W, textAlign: "center", direction: "rtl", font: `800 46px ${F.black}`, color: C.bone, textShadow: "0 4px 20px #000" }}>روزِ <span style={{ font: `80px ${F.num}`, color: GOLD }}>{fa(d)}</span> بعد از جدایی<br /><span style={{ font: `700 38px ${F.text}` }}>وابستگی ↓</span></div>);
      over.push(<Tag key="t" y={1500} text="Fisher et al. · 2010" t={t} at={L(7).start + 0.3} />);
    }
  }
  if (i === 5) {
    over.push(<Tag key="t" y={1500} text="Langeslag & Sanchez · 2018" t={t} at={L(8).start + 0.4} />);
    if (t >= L(9).start) {
      const k = ease(ramp(t, L(9).start + 0.2, L(9).start + 0.6));
      over.push(
        <div key="card" style={{ position: "absolute", top: 340, left: 170, width: W - 340, padding: "26px 32px", borderRadius: 16, background: "rgba(10,12,20,0.85)", border: `1.5px solid ${GOLD}`, direction: "rtl", opacity: k }}>
          <div style={{ font: `900 48px ${F.black}`, color: GOLD }}>«چی اذیتم می‌کرد؟»</div>
          <div style={{ marginTop: 12, font: `700 36px ${F.text}`, color: C.bone, opacity: t > L(9).start + 1.3 ? 1 : 0 }}>۱. همیشه دیر جواب می‌داد</div>
        </div>,
      );
    }
  }
  if (i === 6) over.push(<Big key="s" t={t} at={L(10).start + 0.3} y={340} size={64} color={GOLD}>بفرستش 📤</Big>);
  const endAt = vo.total - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  return (
    <AbsoluteFill style={{ background: "#070b14" }}>
      <PicShot s={s} t={t} until={until} />
      <Dust t={t} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,14,0.7) 0%, rgba(5,8,14,0) 26%, rgba(5,8,14,0) 60%, rgba(5,8,14,0.8) 100%)" }} />
      {over}
      <div style={{ position: "absolute", top: 230, left: 0, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 24px", borderRadius: 999, background: "rgba(8,10,18,0.6)", border: "1px solid rgba(245,166,35,0.4)", font: `700 30px ${F.text}`, color: C.bone, direction: "rtl" }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: GOLD, boxShadow: `0 0 12px ${GOLD}` }} />دریچه · <span style={{ color: GOLD }}>مغزِ عاشق</span>
        </div>
      </div>
      <TopCaption t={t} />
      <div style={{ position: "absolute", top: 1640, left: W / 2 - 40, width: 80, height: 80, borderRadius: 40, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(8,10,18,0.7)" }}>
        <div style={{ width: 14, height: 34, borderRadius: 3, background: GOLD, boxShadow: `0 0 18px ${GOLD}` }} />
      </div>
      {t >= endAt && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#070b14" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#070b14" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
export const V39ASilent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <V39AFrame t={f / fps} />;
};
export const V39AFull: React.FC = () => (
  <>
    <V39ASilent />
    <Html5Audio src={staticFile("v39/mix.wav")} />
  </>
);
export const V39A_LOOK = [0.6, L(2).start + 0.8, L(3).start + 0.6, L(4).start + 1.8, L(5).start + 2.0, L(6).start + 0.8, L(7).start + 2.0, L(8).start + 1.2, L(9).start + 1.8, L(10).start + 0.9];
export const V39ALook: React.FC = () => {
  const f = useCurrentFrame();
  return <V39AFrame t={V39A_LOOK[Math.min(f, V39A_LOOK.length - 1)]} />;
};
