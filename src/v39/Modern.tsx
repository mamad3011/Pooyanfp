// V39 · نسخه‌ی «مدرن» با تصویر و ویدیوی ساخت صاحب پیج (Gemini): آدمِ امروزی با مغزِ شفاف و نورانی.
// یک سبک تمیز: کات‌های نرم هر ۲ تا ۳ ثانیه، حرکت آرام دوربین، زیرنویس کادر مشکی، کم‌ترین افکت.
import React from "react";
import { AbsoluteFill, Html5Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "../v36/Look";
import { Big, Hi, Tag, TopCaption } from "./Edit";
import voJson from "./vo.json";

type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
const FPS = 30;
export const V39M_FRAMES = Math.ceil((vo.total + 0.3) * FPS);
const END = V39M_FRAMES / FPS;
const W = 1080, H = 1920, GOLD = "#F5A623", XF = 0.35;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

const IW = 1536, IH = 2752;
type Shot =
  | { at: number; vid: string; from: number; z0?: number; z1?: number }
  | { at: number; img: string; f0: [number, number]; f1: [number, number]; z0: number; z1: number };
const c = (n: number) => L(n).start - 0.05;
const S: Shot[] = [
  { at: 0, vid: "v39/m/vid2.mp4", from: 0, z0: 1.0, z1: 1.06 },
  { at: c(2), vid: "v39/m/vid1.mp4", from: 2.8, z0: 1.04, z1: 1.1 },
  { at: c(3), img: "v39/m/img1.jpg", f0: [0.45, 0.5], f1: [0.47, 0.45], z0: 1.0, z1: 1.08 },
  { at: 6.8, img: "v39/m/img1.jpg", f0: [0.5, 0.36], f1: [0.5, 0.34], z0: 1.55, z1: 1.75 },
  { at: c(4), vid: "v39/m/vid1.mp4", from: 6.0, z0: 1.0, z1: 1.05 },
  { at: 11.8, vid: "v39/m/vid2.mp4", from: 3.6, z0: 1.05, z1: 1.12 },
  { at: c(5), img: "v39/m/img2.jpg", f0: [0.4, 0.66], f1: [0.55, 0.42], z0: 1.45, z1: 1.15 },
  { at: c(6), vid: "v39/m/vid1.mp4", from: 0.3, z0: 1.08, z1: 1.0 },
  { at: c(7), img: "v39/m/img1.jpg", f0: [0.48, 0.42], f1: [0.5, 0.38], z0: 1.2, z1: 1.32 },
  { at: c(8), img: "v39/m/img3.jpg", f0: [0.5, 0.5], f1: [0.55, 0.48], z0: 1.0, z1: 1.08 },
  { at: 28.2, img: "v39/m/img3.jpg", f0: [0.62, 0.74], f1: [0.66, 0.76], z0: 1.7, z1: 1.85 },
  { at: c(9), img: "v39/m/img3.jpg", f0: [0.62, 0.36], f1: [0.62, 0.32], z0: 1.45, z1: 1.6 },
  { at: c(10), vid: "v39/m/vid2.mp4", from: 6.05, z0: 1.0, z1: 1.08 },
];
const until = (i: number) => (i + 1 < S.length ? S[i + 1].at : END);
const GRADE = "contrast(1.06) saturate(0.95)";

/** نقطه‌ی تمرکز f و زوم z → جای عکس در قاب */
const frameImg = (f: [number, number], z: number) => {
  const sc = Math.max(W / IW, H / IH) * z, iw = IW * sc, ih = IH * sc;
  const left = Math.min(0, Math.max(W - iw, W / 2 - f[0] * iw)), top = Math.min(0, Math.max(H - ih, H / 2 - f[1] * ih));
  return { sc, iw, ih, left, top };
};

const ShotView: React.FC<{ s: Shot; t: number; end: number; first: boolean; dim?: number }> = ({ s, t, end, first, dim = 0 }) => {
  const u = io(ramp(t, s.at, end));
  const k = first ? 1 : ease(ramp(t, s.at, s.at + XF));
  if ("vid" in s) {
    const z = (s.z0 ?? 1) + ((s.z1 ?? 1) - (s.z0 ?? 1)) * u;
    return (
      <AbsoluteFill style={{ opacity: k, transform: `scale(${z})` }}>
        <OffthreadVideo src={staticFile(s.vid)} startFrom={Math.round(s.from * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADE }} />
      </AbsoluteFill>
    );
  }
  const z = s.z0 + (s.z1 - s.z0) * u;
  const f: [number, number] = [s.f0[0] + (s.f1[0] - s.f0[0]) * u, s.f0[1] + (s.f1[1] - s.f0[1]) * u];
  const p = frameImg(f, z);
  // تپش خیلی ملایم نور مغز (زنده بودن قاب ثابت)
  const pulse = 1 + 0.04 * Math.sin(t * 3.2);
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <Img src={staticFile(s.img)} style={{ position: "absolute", left: p.left, top: p.top, width: p.iw, height: p.ih, maxWidth: "none", filter: `${GRADE} brightness(${(1 - 0.45 * dim) * pulse}) saturate(${1 - 0.5 * dim})` }} />
      {dim > 0 ? (
        // خاموش شدن تدریجی نور مغز (وابستگی کمتر با گذشت روزها)
        <div style={{ position: "absolute", left: p.left + 0.5 * p.iw - 0.3 * p.iw, top: p.top + 0.33 * p.ih - 0.16 * p.ih, width: 0.6 * p.iw, height: 0.32 * p.ih, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(4,10,18,${0.85 * dim}) 0%, rgba(4,10,18,${0.5 * dim}) 45%, rgba(4,10,18,0) 72%)` }} />
      ) : null}
    </AbsoluteFill>
  );
};

const Notif: React.FC<{ t: number; at: number; y: number; icon: string; text: string }> = ({ t, at, y, icon, text }) => {
  if (t < at) return null;
  const k = ease(ramp(t, at, at + 0.3));
  return (
    <div style={{ position: "absolute", top: y, left: 60, width: 460, transform: `translateX(${(1 - k) * 120}px)`, opacity: k, display: "flex", alignItems: "center", gap: 18, padding: "16px 24px", borderRadius: 24, background: "rgba(10,14,22,0.82)", border: "1px solid rgba(245,166,35,0.35)", direction: "rtl" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{icon}</div>
      <div style={{ font: `800 38px ${F.black}`, color: C.bone }}>{text}</div>
    </div>
  );
};

const Overlays: React.FC<{ t: number }> = ({ t }) => {
  const o: React.ReactNode[] = [];
  if (t >= S[3].at && t < c(4)) o.push(<Tag key="f" y={1500} text="fMRI · Fisher et al. · 2010" t={t} at={S[3].at + 0.2} />);
  if (t >= c(4) && t < c(5)) o.push(<Tag key="r" y={1500} text="REWARD · CRAVING" t={t} at={wd(4, "ولع") - 0.1} />);
  if (t >= c(5) && t < c(6)) {
    o.push(<Notif key="n1" t={t} at={wd(5, "عکس") - 0.05} y={360} icon="🖼" text="یه عکس" />);
    o.push(<Notif key="n2" t={t} at={wd(5, "آهنگ") - 0.05} y={480} icon="🎵" text="یه آهنگ" />);
    o.push(<Notif key="n3" t={t} at={wd(5, "پیامِ") - 0.05} y={600} icon="💬" text="یه پیامِ قدیمی" />);
  }
  if (t >= c(6) && t < c(7)) o.push(<Big key="g" t={t} at={L(6).start} y={1375} size={100}><Hi>۲</Hi> تا خبرِ خوب</Big>);
  if (t >= c(7) && t < c(8)) {
    const d = Math.round(1 + 89 * ease(ramp(t, L(7).start + 0.2, L(8).start - 0.4)));
    o.push(<div key="d" style={{ position: "absolute", top: 1385, width: W, textAlign: "center", direction: "rtl", font: `800 44px ${F.black}`, color: C.bone, textShadow: "0 4px 20px #000" }}>روزِ <span style={{ font: `76px ${F.num}`, color: GOLD }}>{fa(d)}</span> بعد از جدایی · وابستگی ↓</div>);
  }
  if (t >= c(8) && t < c(9)) o.push(<Tag key="t" y={1500} text="Langeslag & Sanchez · 2018" t={t} at={L(8).start + 0.3} />);
  if (t >= c(9) && t < c(10)) {
    const k = ease(ramp(t, L(9).start + 0.2, L(9).start + 0.6));
    o.push(
      <div key="card" style={{ position: "absolute", top: 340, left: 170, width: W - 340, padding: "26px 32px", borderRadius: 16, background: "rgba(10,14,22,0.85)", border: `1.5px solid ${GOLD}`, direction: "rtl", opacity: k }}>
        <div style={{ font: `900 48px ${F.black}`, color: GOLD }}>«چی اذیتم می‌کرد؟»</div>
        <div style={{ marginTop: 12, font: `700 36px ${F.text}`, color: C.bone, opacity: t > L(9).start + 1.3 ? 1 : 0 }}>۱. همیشه دیر جواب می‌داد</div>
      </div>,
    );
  }
  if (t >= c(10)) o.push(<Big key="s" t={t} at={L(10).start + 0.3} y={1395} size={72} color={GOLD}>بفرستش 📤</Big>);
  return <>{o}</>;
};

export const V39MSilent: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const dim = ease(ramp(t, L(7).start + 0.2, L(8).start - 0.4));
  const endAt = vo.total - 0.7;
  const dk = ease(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);
  return (
    <AbsoluteFill style={{ background: "#060a12" }}>
      {S.map((s, i) => {
        const a = Math.round(s.at * FPS), b = Math.min(V39M_FRAMES, Math.round((until(i) + XF) * FPS));
        return (
          <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)} layout="none">
            <ShotView s={s} t={t} end={until(i)} first={i === 0} dim={i === 8 ? dim : 0} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,8,14,0.65) 0%, rgba(4,8,14,0) 24%, rgba(4,8,14,0) 58%, rgba(4,8,14,0.75) 100%)" }} />
      <Overlays t={t} />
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
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: "#060a12" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: "#060a12" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
export const V39MFull: React.FC = () => (
  <>
    <V39MSilent />
    <Html5Audio src={staticFile("v39/mix.wav")} />
  </>
);
export const V39M_LOOK = S.map((s, i) => s.at + Math.min(1.5, (until(i) - s.at) * 0.7));
export const V39MLook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    // جابه‌جایی زمان: فریم f این کامپوزیشن = فریم N نسخه‌ی کامل
    <Sequence from={f - Math.round(V39M_LOOK[Math.min(f, V39M_LOOK.length - 1)] * FPS)} layout="none">
      <V39MSilent />
    </Sequence>
  );
};
