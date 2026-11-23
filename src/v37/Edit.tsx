// V37 · دریچه · باگ ۰۲ «کوری تغییر» — سبک «دریچه نئون» (مشکی + طلاییِ باگ، HUD).
// زمان‌ها از src/v37/vo.json (تا رسیدن صدا تخمینی است؛ بعد با vo-from-take جایگزین می‌شود).
import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageClip, FootageTime, Manifest, Media } from "../footage/footage";
import { C, F, H, Hud, Shade, W } from "../v36/Look";
import manJson from "./footage.json";
import voJson from "./vo.json";

const man = manJson as unknown as Manifest;
type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const V37_FPS = 30;
export const V37_FRAMES = Math.ceil((vo.total + 0.3) * V37_FPS);

const GOLD = "#F5A623";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs.find((s) => s.n === n)!;
const wd = (line: number, w: string) => (vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…«»]/g, "").includes(w)) ?? { s: L(line).start }).s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ───────── تست چشمک (Rensink 1997: ۲۴۰ms تصویر · ۸۰ms خاکستری) ─────────
const PHOTO = "v37/footage/s01p.jpg";
const PW = 1280, PH = 854;
const SC = H / PH; // پوشش عمودی
const FX = 0.6; // مرکز برش
const IMG_L = W / 2 - FX * PW * SC;
const SIGN = { x: 860, y: 151, w: 40, h: 142 }; // تابلوی نارنجی (پیکسل عکس)
const signBox = { left: IMG_L + SIGN.x * SC, top: SIGN.y * SC, width: SIGN.w * SC, height: SIGN.h * SC };

const Photo: React.FC<{ changed: boolean; zoom?: number; style?: React.CSSProperties }> = ({ changed, zoom = 1, style }) => (
  <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${signBox.left + signBox.width / 2}px ${signBox.top + signBox.height / 2}px`, ...style }}>
    <Img src={staticFile(PHOTO)} style={{ position: "absolute", left: IMG_L, top: 0, width: PW * SC, height: H, maxWidth: "none", filter: "contrast(1.06) saturate(1.08)" }} />
    {changed && (
      <div style={{ position: "absolute", ...signBox, overflow: "hidden" }}>
        <Img src={staticFile(PHOTO)} style={{ position: "absolute", left: IMG_L - signBox.left, top: -signBox.top, width: PW * SC, height: H, maxWidth: "none", filter: "contrast(1.06) saturate(1.08) hue-rotate(185deg) saturate(1.3)" }} />
      </div>
    )}
  </AbsoluteFill>
);
/** چرخه‌ی چشمک: 0 = تصویر A · 1 = خاکستری · 2 = تصویر B · 3 = خاکستری */
const flick = (t: number, t0: number) => {
  const c = ((t - t0) % 0.64 + 0.64) % 0.64;
  return c < 0.24 ? 0 : c < 0.32 ? 1 : c < 0.56 ? 2 : 3;
};
const Flicker: React.FC<{ t: number; t0: number; zoom?: number }> = ({ t, t0, zoom = 1 }) => {
  const ph = flick(t, t0);
  if (ph === 1 || ph === 3) return <AbsoluteFill style={{ background: "#3a3d44" }} />;
  return <Photo changed={ph === 2} zoom={zoom} />;
};

// ───────── قطعه‌های مشترک ─────────
const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const Big: React.FC<{ t: number; at: number; y: number; size?: number; color?: string; children: React.ReactNode }> = ({ t, at, y, size = 96, color = C.bone, children }) => {
  if (t < at) return null;
  const k = easeOut(ramp(t, at, at + 0.2));
  return (
    <div style={{ position: "absolute", top: y, left: 70, width: W - 210, textAlign: "center", direction: "rtl", font: `900 ${size}px/1.3 ${F.black}`, color, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.94 + 0.06 * k})`, textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ y: number; label: string; value?: string; dot?: string; size?: number }> = ({ y, label, value, dot = GOLD, size = 34 }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: 999, background: "rgba(8,8,8,0.74)", border: "1.5px solid rgba(245,166,35,0.35)", font: `700 ${size}px ${F.text}`, color: C.bone }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: dot, boxShadow: `0 0 14px ${dot}` }} />
      <span>{label}</span>
      {value && <span style={{ color: dot }}>{value}</span>}
    </div>
  </div>
);
const Tag: React.FC<{ y: number; text: string }> = ({ y, text }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 12, background: "rgba(8,8,8,0.78)", border: "1px solid rgba(245,166,35,0.45)", font: `500 26px ${F.hud}`, color: C.bone, letterSpacing: 1 }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: GOLD }} />
      {text}
    </div>
  </div>
);
const Glitch: React.FC<{ t: number; at: number; dur?: number }> = ({ t, at, dur = 0.18 }) => {
  if (t < at || t > at + dur) return null;
  const y = 300 + ((Math.floor(t * 60) * 397) % 1200);
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(245,166,35,0.12)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, top: y, width: W, height: 60, background: "rgba(127,211,255,0.3)", mixBlendMode: "screen", transform: "translateX(-30px)" }} />
    </>
  );
};
/** حلقه‌ی طلایی دور جواب */
const Ring: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const k = easeOut(ramp(t, at, at + 0.4));
  const cx = signBox.left + signBox.width / 2, cy = signBox.top + signBox.height / 2;
  const r = 150;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray={`${2 * Math.PI * r * k} 3000`} transform={`rotate(-90 ${cx} ${cy})`} style={{ filter: `drop-shadow(0 0 12px ${GOLD})` }} />
    </svg>
  );
};

// ───────── شات‌ها ─────────
type Shot = { at: number; id: string; clip?: string; from?: number; focus?: [number, number]; zoom?: number; grade?: "clean" | "cool" | "vivid"; dim?: number; boost?: string };
const S: Shot[] = [
  { at: 0, id: "test" }, // ۱-۴ تست زنده
  { at: L(5).start - 0.05, id: "ped", clip: "s03b", grade: "cool", zoom: 1.06 }, // عابر
  { at: L(6).start - 0.05, id: "door" }, // در
  { at: L(8).start - 0.05, id: "half", clip: "s06a", zoom: 1.1, dim: 0.25 }, // نصف نفهمیدن
  { at: L(10).start - 0.05, id: "you", clip: "s07a", from: 2, focus: [0.4, 0.5], zoom: 1.15, dim: 0.3 }, // تو کدوم نصفی
  { at: L(11).start - 0.05, id: "spot" }, // کوری تغییر + نورافکن
  { at: L(14).start - 0.05, id: "crime", clip: "s09a", zoom: 1.1, dim: 0.35 }, // شاهد جرم
  { at: L(15).start - 0.05, id: "dna", clip: "s10a", zoom: 1.05, dim: 0.2 }, // ۶۹٪
  { at: L(16).start - 0.05, id: "gavel", clip: "s11a", zoom: 1.1, dim: 0.25 }, // شهادت اشتباه
  { at: L(17).start - 0.05, id: "eye", clip: "s12a", zoom: 1.05, dim: 0.35 }, // با چشمای خودم
  { at: L(19).start - 0.05, id: "answer" }, // جواب
  { at: L(20).start - 0.05, id: "replay" }, // برگرد ببین
  { at: L(22).start - 0.05, id: "next", clip: "s03a", grade: "cool", zoom: 1.08, dim: 0.45 }, // باگ بعدی
];
const shotIndex = (t: number) => S.reduce((k, s, i) => (t >= s.at ? i : k), 0);

const Bed: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = S[i];
  const until = i + 1 < S.length ? S[i + 1].at : vo.total + 0.3;
  const k = easeOut(ramp(t, s.at, s.at + 0.22));
  const clip: FootageClip | undefined = s.clip ? man.clips[s.clip] : undefined;
  return (
    <AbsoluteFill style={{ background: "#080808", transform: `scale(${1 + (1 - k) * 0.08})` }}>
      {clip && (
        <AbsoluteFill style={{ filter: s.boost }}>
          <Media clip={clip} t0={s.at} len={until - s.at} w={W} h={H} from={s.from ?? 0} focus={s.focus ?? clip.focus} zoom={s.zoom ?? 1.04} grade={s.grade ?? "vivid"} />
        </AbsoluteFill>
      )}
      {s.dim ? <AbsoluteFill style={{ background: `rgba(8,8,8,${s.dim})` }} /> : null}
    </AbsoluteFill>
  );
};

// ───────── زیرنویس ─────────
const KEY = ["عوض", "پیداش", "آخرِ", "در", "دیگه", "نصفِ", "نفهمیدن.", "نصفی؟", "کوریِ", "آپدیت", "جرمه.", "شصت‌ونه", "اشتباهِ", "چشمای", "مطمئن", "نارنجیِ", "آبی", "دوباره", "نبینیش.", "وکیلِ"];
const NOCAP = [1, 2, 3, 4, 8, 9, 10, 18];
const chunks = (() => {
  const out: { ws: Word[]; s: number; e: number }[] = [];
  for (const ln of [...new Set(vo.words.map((w) => w.line))]) {
    if (NOCAP.includes(ln)) continue;
    const ws = vo.words.filter((w) => w.line === ln);
    let cur: Word[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const left = ws.length - i - 1;
      const long = cur.map((x) => x.w).join(" ").length >= 17;
      const vlong = cur.map((x) => x.w).join(" ").length >= 21;
      const brk = (/[،.؟:…»]$/.test(w.w) && left !== 1) || ((cur.length >= 4 || long) && left !== 1) || vlong || i === ws.length - 1;
      if (brk && (cur.length >= 2 || i === ws.length - 1)) {
        out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e });
        cur = [];
      }
    });
  }
  for (let i = 0; i < out.length; i++) out[i].e = Math.min(i + 1 < out.length ? out[i + 1].s : 1e9, Math.max(out[i].e + 0.35, out[i].s + 0.6));
  return out;
})();
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = chunks.find((x) => t >= x.s - 0.04 && t < x.e);
  if (!c) return null;
  const k = easeOut(ramp(t, c.s - 0.04, c.s + 0.1));
  return (
    <div style={{ position: "absolute", top: 1300, left: 80, width: W - 220, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", textAlign: "center", padding: "12px 30px 18px", borderRadius: 24, background: "rgba(8,8,8,0.7)", font: `900 64px/1.4 ${F.black}`, color: C.bone, transform: `scale(${0.92 + 0.08 * k})`, opacity: k }}>
        {c.ws.map((w, i) => (
          <span key={i} style={{ color: KEY.some((x) => w.w.startsWith(x)) ? GOLD : C.bone, opacity: t >= w.s - 0.03 ? 1 : 0.38 }}>
            {w.w.replace(/\.\.\.$/, "")}
            {i < c.ws.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

// ───────── صحنه‌ی در (بازسازی Simons & Levin 1998 با موشن) ─────────
const Person: React.FC<{ x: number; color: string; h: number; label?: string; o?: number }> = ({ x, color, h, label, o = 1 }) => (
  <div style={{ position: "absolute", left: x - 70, top: 1180 - h, width: 140, height: h, opacity: o }}>
    <div style={{ position: "absolute", left: 35, top: 0, width: 70, height: 70, borderRadius: 35, background: color, boxShadow: `0 0 30px ${color}` }} />
    <div style={{ position: "absolute", left: 10, top: 80, width: 120, height: h - 80, borderRadius: "50px 50px 12px 12px", background: color, boxShadow: `0 0 30px ${color}` }} />
    {label && <div style={{ position: "absolute", top: -56, width: 140, textAlign: "center", font: `500 24px ${F.hud}`, color: C.bone, letterSpacing: 3 }}>{label}</div>}
  </div>
);
const DoorScene: React.FC<{ t: number; t0: number; swapAt: number }> = ({ t, t0, swapAt }) => {
  const doorX = -380 + 1840 * ramp(t, t0 + 0.6, swapAt + 1.0);
  const swapped = t >= swapAt;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #1a1c22 0%, #080808 70%)" }} />
      <div style={{ position: "absolute", left: 60, top: 1180, width: W - 120, height: 3, background: "rgba(127,211,255,0.4)" }} />
      <Person x={300} color="#4a5160" h={420} label="PEDESTRIAN" />
      {!swapped ? <Person x={760} color="#7fd3ff" h={440} label="MAN A" /> : <Person x={760} color={GOLD} h={470} label="MAN B" />}
      {/* در */}
      <div style={{ position: "absolute", left: doorX, top: 560, width: 380, height: 680, background: "linear-gradient(90deg,#3b2a1c,#5a4128)", border: "6px solid #24180f", borderRadius: 6, boxShadow: "0 20px 60px rgba(0,0,0,0.8)" }}>
        <div style={{ position: "absolute", right: 40, top: 330, width: 26, height: 26, borderRadius: 13, background: GOLD }} />
      </div>
      <Tag y={420} text="SIMONS & LEVIN · CORNELL · 1998" />
      {swapped && <Big t={t} at={swapAt} y={500} size={58} color={GOLD}>لباس ≠ · صدا ≠ · صورت ≠</Big>}
    </AbsoluteFill>
  );
};

// ───────── نورافکن توجه (استعاره‌ی اصلی) ─────────
const Spotlight: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const u = t - t0;
  const cx = 540 + 280 * Math.sin(u * 1.3), cy = 820 + 260 * Math.sin(u * 0.9 + 1);
  const mask = `radial-gradient(circle 190px at ${cx}px ${cy}px, #000 70%, transparent 100%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(10px) grayscale(0.85) brightness(0.45)" }}>
        <Photo changed={false} />
      </AbsoluteFill>
      <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <Photo changed={false} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: cx - 190, top: cy - 190, width: 380, height: 380, borderRadius: 190, border: `3px solid ${GOLD}`, boxShadow: `0 0 30px ${GOLD}` }} />
      <div style={{ position: "absolute", left: cx - 60, top: cy - 230, font: `500 24px ${F.hud}`, color: GOLD, letterSpacing: 3 }}>UPDATING</div>
      <div style={{ position: "absolute", left: 90, top: 1140, font: `500 24px ${F.hud}`, color: C.dim, letterSpacing: 3 }}>REST OF SCENE: CACHED</div>
    </AbsoluteFill>
  );
};

// ───────── ویدیو ─────────
export const V37Frame: React.FC<{ t: number }> = ({ t }) => {
  const i = shotIndex(t);
  const s = S[i];
  let chip: React.ReactNode = <Chip y={200} label="باگ ۰۲ ·" value="کوری تغییر" />;
  let code = "BUG.02";
  const over: React.ReactNode[] = [];
  const loopOpen = t >= L(4).start && t < L(19).start;

  switch (s.id) {
    case "test": {
      code = "BUG.02 · LIVE TEST";
      over.push(<Flicker key="f" t={t} t0={0} />);
      over.push(<AbsoluteFill key="sh" style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.75) 0%, rgba(8,8,8,0) 30%, rgba(8,8,8,0) 62%, rgba(8,8,8,0.85) 100%)" }} />);
      over.push(<Big key="h" t={t} at={-0.3} y={1060} size={84}>یه چیزی داره <Hi>عوض</Hi> می‌شه</Big>);
      if (t >= L(2).start && t < L(3).start) over.push(<Big key="h2" t={t} at={L(2).start} y={1250} size={110} color={GOLD}>پیداش کن.</Big>);
      // نوار زمان ۵ ثانیه
      const p = ramp(t, 0, L(3).start);
      over.push(<div key="bar" style={{ position: "absolute", left: 120, top: 1490, width: (W - 240) * (1 - p), height: 8, borderRadius: 4, background: GOLD, boxShadow: `0 0 14px ${GOLD}` }} />);
      if (t >= L(3).start) {
        over.push(<Glitch key="g" t={t} at={L(3).start} />);
        over.push(<Big key="q" t={t} at={L(3).start} y={1250} size={84}>پیدا <Hi>نکردی؟</Hi></Big>);
      }
      if (t >= L(4).start) over.push(<Big key="a" t={t} at={L(4).start} y={1380} size={52} color={C.ice}>جوابش آخر ویدیو 👀</Big>);
      break;
    }
    case "ped":
      over.push(<Tag key="t" y={430} text="CORNELL · 1998" />);
      break;
    case "door":
      over.push(<DoorScene key="d" t={t} t0={s.at} swapAt={wd(7, "عوض") - 0.25} />);
      break;
    case "half": {
      const n = 20;
      over.push(
        <div key="g" style={{ position: "absolute", top: 560, left: 0, width: W, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 110px)", gap: 26 }}>
            {Array.from({ length: n }, (_, k) => {
              const miss = [0, 2, 3, 6, 7, 9, 11, 14, 15, 18].includes(k);
              const on = t >= wd(9, "نفهمیدن") + k * 0.02;
              return <div key={k} style={{ width: 110, height: 110, borderRadius: 55, border: `3px solid ${on && miss ? GOLD : "rgba(127,211,255,0.6)"}`, background: on && miss ? "rgba(245,166,35,0.35)" : "rgba(8,8,8,0.5)", display: "flex", alignItems: "center", justifyContent: "center", font: `60px ${F.num}`, color: on && miss ? GOLD : C.ice }}>{on ? (miss ? "?" : "✓") : ""}</div>;
            })}
          </div>
        </div>,
      );
      over.push(<Big key="b" t={t} at={L(8).start} y={330} size={96}>تقریباً <Hi>نصفِ</Hi> عابرها</Big>);
      if (t >= L(9).start) over.push(<Big key="n" t={t} at={L(9).start} y={1180} size={110} color={GOLD}>اصلاً نفهمیدن.</Big>);
      break;
    }
    case "you":
      over.push(<Big key="y" t={t} at={s.at} y={720} size={120}>تو جزو <Hi>کدوم نصفی؟</Hi></Big>);
      break;
    case "spot":
      code = "BUG.02 · MECHANISM";
      over.push(<Spotlight key="sp" t={t} t0={s.at} />);
      over.push(<Tag key="t" y={330} text="CHANGE BLINDNESS · کوری تغییر" />);
      break;
    case "dna": {
      const val = Math.round(69 * easeOut(ramp(t, s.at + 0.2, wd(15, "شصت‌ونه") + 0.4)));
      over.push(<div key="n" style={{ position: "absolute", top: 460, width: W, textAlign: "center", font: `330px/1 ${F.num}`, color: GOLD, textShadow: "0 0 50px rgba(245,166,35,0.5)" }}>{fa(val)}٪</div>);
      over.push(<Big key="l" t={t} at={s.at + 0.3} y={830} size={56}>بی‌گناه‌هایی که با DNA تبرئه شدن</Big>);
      over.push(<Tag key="s" y={1010} text="INNOCENCE PROJECT · 1989–2020" />);
      break;
    }
    case "gavel":
      over.push(<Big key="g" t={t} at={s.at} y={600} size={104}>شهادتِ <Hi>اشتباه</Hi></Big>);
      over.push(<Tag key="s" y={820} text="EYEWITNESS MISIDENTIFICATION" />);
      break;
    case "eye":
      if (t >= L(18).start) over.push(<Big key="w" t={t} at={L(18).start} y={540} size={104}>مطمئن بودن<br /><Hi>≠</Hi><br />درست دیدن</Big>);
      break;
    case "answer": {
      code = "BUG.02 · ANSWER";
      chip = <Chip y={200} label="جوابِ تست:" value="پیدا شد" />;
      over.push(<Flicker key="f" t={t} t0={s.at} zoom={1 + 0.25 * easeOut(ramp(t, s.at, s.at + 1.2))} />);
      over.push(<Ring key="r" t={t} at={s.at + 0.2} />);
      break;
    }
    case "replay":
      code = "BUG.02 · REPLAY";
      over.push(<Flicker key="f" t={t} t0={s.at} />);
      over.push(<Big key="r" t={t} at={s.at} y={1060} size={84}>↺ برگرد و <Hi>دوباره</Hi> ببین</Big>);
      break;
    case "next":
      chip = <Chip y={200} label="باگ بعدی ·" value="وکیلِ دروغگو" dot={C.ice} />;
      over.push(<Big key="n" t={t} at={s.at + 0.2} y={620} size={96}>باگ ۰۳<br /><Hi>وکیلِ دروغگوی</Hi><br />تو سرت</Big>);
      break;
  }

  // پایان: دریچه‌ی نور بسته می‌شود
  const endAt = vo.total - 0.7;
  const dk = easeOut(ramp(t, endAt, endAt + 0.6));
  const half = (W / 2) * (1 - dk);

  return (
    <AbsoluteFill style={{ background: "#080808" }}>
      <Bed i={i} t={t} />
      {s.clip && <Shade />}
      {over}
      <Hud t={t} code={code} />
      {chip}
      {loopOpen && (
        <div style={{ position: "absolute", top: 290, left: 0, width: W, display: "flex", justifyContent: "center", opacity: 0.85 }}>
          <div style={{ direction: "rtl", font: `700 26px ${F.text}`, color: C.ice, padding: "6px 16px", borderRadius: 8, border: "1px dashed rgba(127,211,255,0.5)", background: "rgba(8,8,8,0.5)" }}>پرونده‌ی باز: جوابِ تست ؟</div>
        </div>
      )}
      <Captions t={t} />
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

export const V37Silent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <V37Frame t={f / fps} />;
};
export const V37Full: React.FC = () => (
  <>
    <V37Silent />
    <Html5Audio src={staticFile("v37/mix.wav")} />
  </>
);
/** Look: نقطه‌های کلیدی */
export const V37_LOOK = [0.1, 1.5, ...S.slice(1).map((s, i) => { const u = i + 2 < S.length ? S[i + 2].at : vo.total; return s.at + Math.min(1.3, (u - s.at) * 0.7); })];
export const V37Look: React.FC = () => {
  const f = useCurrentFrame();
  const t = V37_LOOK[Math.min(f, V37_LOOK.length - 1)];
  return (
    <FootageTime.Provider value={t}>
      <V37Frame t={t} />
    </FootageTime.Provider>
  );
};
