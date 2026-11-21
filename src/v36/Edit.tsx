// V36 · دریچه · باگ ۰۱ «۲۱ روز دروغه» — نسخه‌ی کامل (سبک «دریچه نئون»).
// همه‌ی زمان‌ها از src/v36/vo.json (صدای ElevenLabs صاحب پیج، tempo 1.17، مکث‌های کارگردانی).
import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageClip, FootageTime, Manifest, Media } from "../footage/footage";
import manJson from "./footage.json";
import voJson from "./vo.json";
import { C, Chip, F, H, Hud, Shade, Source, W } from "./Look";

const man = manJson as unknown as Manifest;
type Word = { w: string; s: number; e: number; line: number };
const vo = voJson as unknown as { total: number; words: Word[]; segs: { n: number; start: number; end: number }[] };
export const V36_FPS = 30;
export const V36_FRAMES = Math.ceil((vo.total + 0.3) * V36_FPS);

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (n: number) => vo.segs[n - 1];
const wd = (line: number, w: string) => vo.words.find((x) => x.line === line && x.w.replace(/[.،؟:…]/g, "").includes(w))!.s;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ───────── شات‌ها ─────────
type Shot = { at: number; clip?: string; from?: number; focus?: [number, number]; zoom?: number; push?: number; grade?: "clean" | "cool" | "vivid"; dim?: number; boost?: string; box?: boolean };
const S: Shot[] = [
  { at: 0, clip: "s01a", focus: [0.5, 0.42], zoom: 1.05, push: 0.08 }, // A هوک
  { at: L(2).start - 0.05, clip: "s02a", focus: [0.45, 0.5], zoom: 1.15, push: 0.1, boost: "brightness(1.6)" }, // B ثابتش می‌کنم
  { at: L(3).start - 0.1, clip: "s01a", from: 4, focus: [0.5, 0.42], zoom: 1.3, dim: 0.62 }, // C تست
  { at: L(6).start - 0.05, clip: "s13a", focus: [0.5, 0.45], zoom: 1.05 }, // E1 همین حس عجیب
  { at: wd(6, "رژیم") - 0.05, clip: "s05b", grade: "clean", zoom: 1.05 }, // E2 رژیم
  { at: wd(6, "ورزش") - 0.05, clip: "s05c", grade: "clean", zoom: 1.05 }, // E3 ورزش
  { at: wd(6, "تصمیم") - 0.05, clip: "s05d", grade: "clean", zoom: 1.05 }, // E4 تصمیم تازه
  { at: L(7).start - 0.05, clip: "s06a", focus: [0.5, 0.5], zoom: 1.1, dim: 0.35 }, // F ۲۱ معروف؟
  { at: L(9).start - 0.05, clip: "s03a", focus: [0.5, 0.45], zoom: 1.05 }, // G ۲٪
  { at: L(10).start - 0.05, clip: "s07a", focus: [0.5, 0.45], zoom: 1.1 }, // H ۲۰٪
  { at: L(11).start - 0.05, clip: "s03a", from: 2, focus: [0.5, 0.45], zoom: 1.14 }, // I خلبان خودکار
  { at: L(12).start - 0.05, clip: "s09a", focus: [0.5, 0.5], zoom: 1.1, dim: 0.2, boost: "grayscale(1) sepia(1) hue-rotate(170deg) saturate(2.4) brightness(0.9)" }, // J خاموش
  { at: L(14).start - 0.05, clip: "s06a", from: 9, zoom: 1.3, dim: 0.72 }, // K تقویم ۲۱
  { at: L(15).start - 0.05, clip: "s11a", grade: "cool", zoom: 1.05 }, // L UCL لندن
  { at: L(16).start - 0.05, clip: "s05a", focus: [0.55, 0.5], zoom: 1.1, dim: 0.35 }, // M ۶۶
  { at: L(18).start - 0.05, clip: "s02a", from: 6, focus: [0.6, 0.5], zoom: 1.2, dim: 0.45 }, // N سؤال
  { at: L(19).start - 0.05, clip: "s06a", from: 6, focus: [0.5, 0.5], zoom: 1.25, dim: 0.5 }, // O از کجا؟
  { at: L(20).start - 0.08, clip: "s08b", box: true }, // P جراح
  { at: L(22).start - 0.05, clip: "s15a", grade: "cool", focus: [0.74, 0.42], zoom: 1.05 }, // R آینه
  { at: L(24).start - 0.05, clip: "s08b", from: 5, box: true }, // S نه به یه عادت تازه
  { at: L(25).start - 0.05, clip: "s02a", from: 9, zoom: 1.3, dim: 0.72 }, // T تقویم ۶۶
  { at: L(26).start - 0.05, clip: "s17a", focus: [0.5, 0.5], zoom: 1.0, boost: "grayscale(1) sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(0.95)" }, // U روز ۲۱ هنوز سخته
  { at: L(27).start - 0.05, clip: "s18a", grade: "clean", focus: [0.5, 0.45], zoom: 1.05 }, // V شکست نخوردی
  { at: L(28).start - 0.05, clip: "s19a", focus: [0.5, 0.5], zoom: 1.1, dim: 0.5, boost: "saturate(0.55) brightness(0.85)" }, // W نقشه از نو
  { at: L(29).start - 0.05, clip: "s18a", from: 9, grade: "cool", focus: [0.5, 0.42], zoom: 1.1 }, // X باگ ۰۲: آدم ۱
  { at: L(29).start + 1.15, clip: "s15a", from: 6, grade: "cool", focus: [0.74, 0.42], zoom: 1.1 }, // X آدم ۲ (عوض شد)
  { at: L(29).start + 2.55, clip: "s18a", from: 11, grade: "cool", focus: [0.5, 0.42], zoom: 1.1 }, // X آدم ۱
  { at: L(30).start - 0.1, clip: "s01a", from: 1, focus: [0.5, 0.42], zoom: 1.12 }, // Y لوپ
];
const shotIndex = (t: number) => {
  let i = 0;
  for (let k = 0; k < S.length; k++) if (t >= S[k].at) i = k;
  return i;
};

const Bed: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const s = S[i];
  const until = i + 1 < S.length ? S[i + 1].at : vo.total + 0.3;
  const k = easeOut(ramp(t, s.at, s.at + 0.22));
  const kick = 1 + (1 - k) * 0.1; // ورود: زوم کوتاه
  const clip: FootageClip | undefined = s.clip ? man.clips[s.clip] : undefined;
  const filt = s.box ? "brightness(2.2) contrast(1.15) saturate(1.3)" : s.boost;
  return (
    <AbsoluteFill style={{ background: C.bg, transform: `scale(${kick})`, filter: `brightness(${0.75 + 0.25 * k + (1 - k) * 0.6})` }}>
      {clip && !s.box && (
        <AbsoluteFill style={{ filter: filt }}>
          <Media clip={clip} t0={s.at} len={until - s.at} w={W} h={H} from={s.from ?? 0} focus={s.focus ?? clip.focus} zoom={s.zoom ?? 1.04} push={s.push} grade={s.grade ?? "vivid"} />
        </AbsoluteFill>
      )}
      {clip && s.box && (
        <div style={{ position: "absolute", left: 0, top: 220, width: W, height: 1080, filter: filt }}>
          <Media clip={clip} t0={s.at} len={until - s.at} w={W} h={1080} from={s.from ?? 0} focus={[0.53, 0.5]} zoom={1} push={0.04} grade="clean" />
        </div>
      )}
      {s.dim ? <AbsoluteFill style={{ background: `rgba(5,7,12,${s.dim})` }} /> : null}
    </AbsoluteFill>
  );
};

// ───────── قطعه‌ها ─────────
const Big: React.FC<{ t: number; at: number; y: number; size?: number; color?: string; children: React.ReactNode; font?: string }> = ({ t, at, y, size = 96, color = C.bone, children, font = F.black }) => {
  const k = easeOut(ramp(t, at, at + 0.2));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 70, width: W - 210, textAlign: "center", direction: "rtl", font: `900 ${size}px/1.3 ${font}`, color, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.94 + 0.06 * k})`, textShadow: "0 4px 30px rgba(0,0,0,0.85)" }}>
      {children}
    </div>
  );
};
const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.bug }}>{children}</span>;

/** زیرنویس کلمه‌به‌کلمه، تکه‌های ۲ تا ۴ کلمه‌ای */
const KEY = ["تغییرت", "قلاب", "برعکس", "رژیم", "ورزش", "تصمیم", "بیست‌ویک", "خلبان", "خودکار", "خاموش", "شصت‌وشش", "صد", "جراح", "زیبایی", "صورتِ", "تازه‌شون", "نخوردی.", "نقشه", "دووم", "عادتِ", "خاموش...", "باگ"];
const NOCAP = [1, 2, 5, 16, 17, 18, 19, 21, 27, 28];
const chunks = (() => {
  const out: { line: number; ws: Word[]; s: number; e: number }[] = [];
  const lines = [...new Set(vo.words.map((w) => w.line))];
  for (const ln of lines) {
    if (NOCAP.includes(ln)) continue;
    const ws = vo.words.filter((w) => w.line === ln);
    let cur: Word[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const left = ws.length - i - 1;
      const long = cur.map((x) => x.w).join(" ").length >= 17;
      const brk = (/[،.؟:…]$/.test(w.w) && left !== 1) || ((cur.length >= 4 || long) && left !== 1) || i === ws.length - 1;
      if (brk && (cur.length >= 2 || i === ws.length - 1)) {
        out.push({ line: ln, ws: cur, s: cur[0].s, e: cur[cur.length - 1].e });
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
      <div style={{ direction: "rtl", textAlign: "center", padding: "12px 30px 18px", borderRadius: 24, background: "rgba(5,7,12,0.66)", font: `900 64px/1.4 ${F.black}`, color: C.bone, transform: `scale(${0.92 + 0.08 * k})`, opacity: k }}>
        {c.ws.map((w, i) => {
          const on = t >= w.s - 0.03;
          const key = KEY.some((x) => w.w.startsWith(x.replace(/[.…]/g, "")));
          return (
            <span key={i} style={{ color: key ? C.bug : C.bone, opacity: on ? 1 : 0.38 }}>
              {w.w.replace(/\.\.\.$/, "")}
              {i < c.ws.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** شمارش ۳ ۲ ۱ دور یک حلقه */
const Countdown: React.FC<{ t: number; at: number; y?: number; sc?: number }> = ({ t, at, y = 560, sc = 1 }) => {
  if (t < at || t > at + 3.2) return null;
  const n = 3 - Math.floor((t - at) / 0.9);
  const ph = ((t - at) % 0.9) / 0.9;
  const r = 170;
  return (
    <div style={{ position: "absolute", left: W / 2 - 220, top: y, width: 440, height: 440, transform: `scale(${sc})`, transformOrigin: "50% 0" }}>
      <svg width={440} height={440}>
        <circle cx={220} cy={220} r={r} fill="rgba(5,7,12,0.55)" stroke="rgba(127,211,255,0.25)" strokeWidth={10} />
        <circle cx={220} cy={220} r={r} fill="none" stroke={C.ice} strokeWidth={10} strokeDasharray={`${2 * Math.PI * r * (1 - ph)} 2000`} transform="rotate(-90 220 220)" style={{ filter: `drop-shadow(0 0 10px ${C.ice})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `230px ${F.num}`, color: C.bone, transform: `scale(${1.25 - 0.25 * easeOut(ph * 3)})` }}>{fa(Math.max(1, n))}</div>
    </div>
  );
};

/** تقویم: n خانه که پشت‌سرهم تیک می‌خورند */
const Calendar: React.FC<{ t: number; t0: number; t1: number; n: number; cols: number; skip?: number; top: number }> = ({ t, t0, t1, n, cols, skip, top }) => {
  const size = Math.min(110, Math.floor((W - 200) / cols) - 10);
  const done = Math.floor(clamp((t - t0) / (t1 - t0)) * n);
  return (
    <div style={{ position: "absolute", top, left: 0, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 10 }}>
        {Array.from({ length: n }, (_, i) => {
          const on = i < done;
          const miss = skip === i && on;
          return (
            <div key={i} style={{ width: size, height: size * 0.82, borderRadius: 10, border: `2px solid ${on ? (miss ? C.dim : C.bug) : "rgba(127,211,255,0.3)"}`, background: on && !miss ? "rgba(255,154,46,0.22)" : "rgba(10,14,22,0.6)", display: "flex", alignItems: "center", justifyContent: "center", font: `${Math.round(size * 0.36)}px ${F.num}`, color: on ? (miss ? C.dim : C.bone) : "rgba(242,239,232,0.35)", boxShadow: on && !miss ? `0 0 14px rgba(255,154,46,0.45)` : undefined }}>
              {miss ? "—" : fa(i + 1)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** نقطه‌های «صد نفر» */
const Dots: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", top: 520, left: 0, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 46px)", gap: 18, padding: 26, borderRadius: 20, background: "rgba(5,7,12,0.55)" }}>
        {Array.from({ length: 100 }, (_, i) => {
          const k = easeOut(ramp(t, at + i * 0.008, at + i * 0.008 + 0.15));
          return <div key={i} style={{ width: 46, height: 46, borderRadius: 23, background: C.ice, opacity: 0.15 + 0.85 * k, transform: `scale(${0.4 + 0.6 * k})`, boxShadow: `0 0 12px ${C.ice}` }} />;
        })}
      </div>
    </div>
  );
};

const Glitch: React.FC<{ t: number; at: number; dur?: number }> = ({ t, at, dur = 0.18 }) => {
  if (t < at || t > at + dur) return null;
  const y = 300 + ((Math.floor(t * 60) * 397) % 1200);
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(255,154,46,0.12)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, top: y, width: W, height: 60, background: "rgba(127,211,255,0.35)", mixBlendMode: "screen", transform: "translateX(-30px)" }} />
      <div style={{ position: "absolute", left: 0, top: y + 140, width: W, height: 24, background: "rgba(255,154,46,0.4)", mixBlendMode: "screen" }} />
    </>
  );
};

/** پایان: دریچه‌ی نور بسته می‌شود */
const DoorClose: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const k = easeOut(ramp(t, at, at + 0.6));
  const half = (W / 2) * (1 - k);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: W / 2 - half, height: H, background: C.bg }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: W / 2 - half, height: H, background: C.bg }} />
      <div style={{ position: "absolute", left: W / 2 - half - 3, top: 0, width: 6, height: H, background: C.bug, boxShadow: `0 0 40px ${C.bug}`, opacity: 1 - ramp(t, at + 0.55, at + 0.85) }} />
      <div style={{ position: "absolute", left: W / 2 + half - 3, top: 0, width: 6, height: H, background: C.bug, boxShadow: `0 0 40px ${C.bug}`, opacity: 1 - ramp(t, at + 0.55, at + 0.85) }} />
    </AbsoluteFill>
  );
};

// ───────── ویدیو ─────────
export const V36Frame: React.FC<{ t: number }> = ({ t }) => {
  const i = shotIndex(t);
  const s = S[i];
  const lt = t - s.at;
  const shake = t > wd(12, "خاموش") && t < wd(12, "خاموش") + 0.35 ? Math.sin(t * 90) * 10 : 0;
  const loopOpen = t >= wd(8, "آخرش") && t < wd(24, "نه");
  const sixtySix = wd(17, "شصت‌وشش");

  let chip: React.ReactNode = <Chip y={200} label="باگ ۰۱ ·" value="مقاومت در برابر تغییر" />;
  let code = "BUG.01";
  const over: React.ReactNode[] = [];

  switch (i) {
    case 0:
      over.push(
        <Big key="h" t={t} at={-0.3} y={560} size={104}>
          مغزت داره جلوی <Hi>تغییرت</Hi> رو می‌گیره
        </Big>,
      );
      break;
    case 1:
      over.push(<Big key="h" t={t} at={L(2).start} y={760} size={130}>ثابتش <Hi>می‌کنم.</Hi></Big>);
      break;
    case 2:
      code = "BUG.01 · LIVE TEST";
      over.push(<div key="lt" style={{ position: "absolute", top: 545, width: W, textAlign: "center", font: `500 32px ${F.hud}`, color: C.bug, letterSpacing: 10 }}>LIVE TEST</div>);
      if (t < L(5).start - 0.05) {
        const flip = t >= wd(4, "برعکس");
        const hk = easeOut(ramp(t, L(3).start - 0.1, L(3).start + 0.25));
        over.push(
          <div key="hands" style={{ position: "absolute", left: 0, top: 600, width: W, height: 720, overflow: "hidden", opacity: hk, WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 14%, #000 82%, transparent 100%)" }}>
            <Img src={staticFile("v36/footage/s03h.jpg")} style={{ position: "absolute", left: 0, top: 0, width: W, height: 720, objectFit: "cover", transform: `scaleX(${flip ? -1 : 1}) scale(${1.04 + 0.05 * ramp(t, L(3).start, L(5).start)})`, filter: flip ? "sepia(0.5) saturate(1.6) hue-rotate(-12deg) brightness(1.15)" : "brightness(1.2) contrast(1.05)" }} />
            <div style={{ position: "absolute", inset: 0, border: `2px solid ${flip ? C.bug : C.ice}`, opacity: 0.5, borderRadius: 4 }} />
          </div>,
        );
        over.push(<Countdown key="cd" t={t} at={L(3).start} y={300} sc={0.5} />);
      }
      if (t >= wd(4, "برعکس") && t < L(5).start - 0.05) over.push(<Big key="w" t={t} at={wd(4, "برعکس")} y={1180} size={56} color={C.bug}>⚠ الگوی ناآشنا</Big>);
      over.push(<Glitch key="g" t={t} at={wd(4, "برعکس")} dur={0.25} />);
      if (t >= L(5).start) {
        over.push(<Big key="q" t={t} at={L(5).start} y={720} size={150}>حس <Hi>کردی؟</Hi></Big>);
        over.push(<Glitch key="g2" t={t} at={L(5).start} />);
      }
      break;
    case 4: case 5: case 6: {
      const tag = i === 4 ? "رژیم" : i === 5 ? "ورزش" : "تصمیم تازه";
      over.push(<Chip key="tg" y={560} label={tag} dot={C.ice} size={48} />);
      if (i === 6 && t >= wd(6, "زود")) {
        over.push(<Big key="x" t={t} at={wd(6, "زود")} y={680} size={170} color={C.bug}>✕</Big>);
        over.push(<Glitch key="g" t={t} at={wd(6, "زود")} />);
      }
      break;
    }
    case 7: {
      const fl = 0.75 + 0.25 * Math.sin(t * 40);
      over.push(<div key="21" style={{ position: "absolute", top: 470, width: W, textAlign: "center", font: `520px/1 ${F.num}`, color: C.bone, opacity: fl, textShadow: `0 0 50px rgba(127,211,255,0.6)` }}>{fa(21)}<span style={{ color: C.bug, fontSize: 300 }}>؟</span></div>);
      over.push(<div key="r" style={{ position: "absolute", top: 1030, width: W, textAlign: "center", direction: "rtl", font: `900 64px ${F.black}`, color: C.bone }}>روزِ معروف</div>);
      break;
    }
    case 8: case 9: {
      const big = i === 8 ? 2 : 20;
      const val = Math.round(big * easeOut(ramp(lt, 0.15, 0.9)));
      over.push(<div key="n" style={{ position: "absolute", top: i === 8 ? 345 : 470, width: W, textAlign: "center", font: `300px/1 ${F.num}`, color: i === 8 ? C.ice : C.bug, textShadow: "0 8px 40px rgba(0,0,0,0.8)" }}>{fa(val)}٪</div>);
      over.push(<div key="l" style={{ position: "absolute", top: i === 8 ? 650 : 790, width: W, textAlign: "center", direction: "rtl", font: `900 56px ${F.black}`, color: C.bone, textShadow: "0 4px 20px #000" }}>{i === 8 ? "وزن بدنت" : "انرژی بدنت"}</div>);
      break;
    }
    case 10:
    case 11: {
      const on = i === 10;
      chip = <Chip y={200} label="خلبان خودکار:" value={on ? "روشن" : "خاموش"} dot={on ? C.bug : "#ff4d3a"} size={40} />;
      code = "BUG.01 · AUTOPILOT";
      if (on) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 6);
        over.push(<div key="gl" style={{ position: "absolute", left: 540 - 190, top: 840 - 150, width: 380, height: 300, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,154,46,${0.95 * pulse}) 0%, rgba(255,154,46,0.4) 35%, rgba(255,154,46,0) 70%)`, mixBlendMode: "screen" }} />);
        over.push(<div key="rg" style={{ position: "absolute", left: 540 - 105, top: 840 - 80, width: 210, height: 160, borderRadius: "50%", border: `3px dashed ${C.bug}`, transform: `rotate(${t * 20}deg)` }} />);
        over.push(<div key="lb" style={{ position: "absolute", left: 96, top: 560, padding: "12px 18px", borderRadius: 10, background: "rgba(5,7,12,0.72)", border: `1.5px solid ${C.bug}`, font: `500 26px ${F.hud}`, color: C.bug, letterSpacing: 2, lineHeight: 1.35 }}>BASAL GANGLIA<div style={{ font: `700 30px ${F.text}`, direction: "rtl", textAlign: "right", color: C.bone }}>مرکز عادت‌ها</div></div>);
      } else {
        over.push(<AbsoluteFill key="red" style={{ background: "rgba(255,77,58,0.12)", mixBlendMode: "screen" }} />);
        over.push(<Glitch key="g" t={t} at={wd(12, "خاموش")} dur={0.3} />);
      }
      break;
    }
    case 12:
      code = "BUG.01 · MYTH";
      over.push(<Big key="t" t={t} at={s.at} y={470} size={92}>«<Hi>{fa(21)} روز</Hi> تحمل کن»</Big>);
      over.push(<Calendar key="c" t={t} t0={wd(14, "بیست‌ویک")} t1={wd(14, "عادت") + 0.4} n={21} cols={7} top={690} />);
      break;
    case 13:
      over.push(<Source key="s" y={430} text="UCL · LONDON" />);
      over.push(<Dots key="d" t={t} at={wd(15, "حدود")} />);
      break;
    case 14: {
      code = "BUG.01 · DATA";
      if (t < sixtySix) over.push(<Big key="m" t={t} at={L(16).start} y={760} size={130}>میانگین<Hi>؟</Hi></Big>);
      else {
        const k = easeOut(ramp(t, sixtySix, sixtySix + 0.18));
        over.push(<div key="21" style={{ position: "absolute", top: 400, width: W, display: "flex", justifyContent: "center" }}><div style={{ position: "relative", direction: "rtl", font: `110px ${F.num}`, color: C.dim }}>{fa(21)} روز<div style={{ position: "absolute", left: -20, top: "52%", height: 9, width: `${110 * k}%`, background: C.bug, transform: "rotate(-7deg)", boxShadow: `0 0 18px ${C.bug}` }} /></div></div>);
        over.push(<div key="66" style={{ position: "absolute", top: 560, width: W, textAlign: "center", font: `430px/1 ${F.num}`, color: C.bug, transform: `scale(${1.4 - 0.4 * k})`, opacity: k, textShadow: `0 0 60px rgba(255,154,46,0.55)` }}>{fa(66)}</div>);
        over.push(<div key="r" style={{ position: "absolute", top: 1010, width: W, textAlign: "center", direction: "rtl", font: `900 64px ${F.black}`, color: C.bone, opacity: k }}>روزِ میانگین</div>);
        over.push(<Source key="s" y={1115} text="Lally et al. · UCL · 2010" />);
      }
      break;
    }
    case 15:
      over.push(<Big key="q" t={t} at={s.at} y={600} size={96}>تو تا حالا <Hi>چند روز</Hi> دووم آوردی؟</Big>);
      over.push(<Big key="c" t={t} at={s.at + 0.5} y={1000} size={54} color={C.ice}>عددتو تو کامنت بنویس 👇</Big>);
      break;
    case 16: {
      const k = ramp(lt, 0, 2.4);
      over.push(<div key="21" style={{ position: "absolute", top: 520, width: W, textAlign: "center", font: `420px/1 ${F.num}`, color: C.bone, transform: `scale(${1.15 - 0.3 * k})`, textShadow: `0 0 50px rgba(127,211,255,0.6)` }}>{fa(21)}<span style={{ color: C.bug, fontSize: 260 }}>؟</span></div>);
      over.push(<div key="o" style={{ position: "absolute", top: 1030, width: W, textAlign: "center", direction: "rtl", font: `900 60px ${F.black}`, color: C.bone }}>از کجا اومد؟</div>);
      break;
    }
    case 17: case 19: {
      code = "BUG.01 · ORIGIN";
      const draw = easeOut(ramp(lt, 0.1, 0.9));
      over.push(
        <svg key="mk" width={W} height={H} style={{ position: "absolute" }}>
          <g fill="none" stroke={C.bug} strokeWidth={4} strokeDasharray="14 10" style={{ filter: `drop-shadow(0 0 8px ${C.bug})` }} opacity={draw}>
            <path d="M 440 640 Q 540 600 640 640" />
            <path d="M 455 1000 Q 540 1060 625 1000" />
            <path d={`M 540 660 L 540 ${660 + 180 * draw}`} />
          </g>
        </svg>,
      );
      if (i === 17) {
        chip = <Chip y={200} label="منشأ عدد ۲۱:" value="پیدا شد" />;
        over.push(<Source key="s" y={1110} text="PLASTIC SURGEON · 1960" />);
        if (t >= L(21).start) over.push(<div key="y" style={{ position: "absolute", top: 380, width: W, textAlign: "center", font: `230px/1 ${F.num}`, color: C.bone, opacity: easeOut(ramp(t, L(21).start, L(21).start + 0.2)), textShadow: "0 0 40px rgba(127,211,255,0.7)" }}>{fa(1960)}</div>);
      }
      if (i === 19) {
        chip = <Chip y={200} label="منشأ عدد ۲۱:" value="پیدا شد" />;
        over.push(
          <div key="card" style={{ position: "absolute", top: 1085, left: 130, width: W - 260, padding: "18px 28px", background: "rgba(242,239,232,0.94)", borderRadius: 6, boxShadow: "0 18px 50px rgba(0,0,0,0.6)", transform: `rotate(-1.5deg) translateY(${(1 - draw) * 40}px)`, opacity: draw }}>
            <div style={{ font: `500 30px ${F.hud}`, color: "#1b1d22", letterSpacing: 2 }}>PSYCHO-CYBERNETICS · 1960</div>
            <div style={{ direction: "rtl", font: `700 32px/1.5 ${F.text}`, color: "#1b1d22", marginTop: 8 }}>
              حداقل حدود <span style={{ color: "#d9620f" }}>۲۱ روز</span> تا بیمار به <b>صورت تازه‌ش</b> عادت کنه.
            </div>
          </div>,
        );
      }
      break;
    }
    case 24: case 25: case 26: {
      code = "BUG.02 · NEXT";
      const x0 = L(29).start;
      chip = <Chip y={200} label="باگ بعدی ·" value="کوری تغییر" dot={C.ice} />;
      over.push(<Glitch key="g" t={t} at={x0 + 1.12} dur={0.22} />);
      over.push(<Glitch key="g2" t={t} at={x0 + 2.52} dur={0.22} />);
      over.push(<Big key="n" t={t} at={x0} y={420} size={84} color={C.ice}>باگ ۰۲ · به‌زودی</Big>);
      over.push(<div key="sw" style={{ position: "absolute", top: 560, width: W, textAlign: "center", font: `500 26px ${F.hud}`, color: C.bug, letterSpacing: 6 }}>{i === 25 ? "SUBJECT B" : "SUBJECT A"}</div>);
      break;
    }
    case 18:
      over.push(<Source key="s" y={430} text="Maltz, 1960 · حداقل ۲۱ روز" />);
      break;
    case 20:
      code = "BUG.01 · GOOD NEWS";
      over.push(<Big key="t" t={t} at={s.at} y={420} size={66}>یه روز جا انداختی؟ <Hi>اشکال نداره</Hi></Big>);
      over.push(<Calendar key="c" t={t} t0={s.at + 0.2} t1={L(26).start - 0.2} n={66} cols={11} skip={33} top={600} />);
      over.push(<Source key="s" y={1180} text="Lally et al. · 2010" />);
      break;
    case 22:
      over.push(<Big key="v" t={t} at={s.at} y={330} size={130}>شکست <Hi>نخوردی.</Hi></Big>);
      break;
    case 23:
      over.push(
        <Big key="w" t={t} at={s.at + 0.1} y={560} size={92}>
          مغزت هنوز داره
          <br />
          <Hi>نقشه رو از نو</Hi>
          <br />
          می‌کشه.
        </Big>,
      );
      over.push(<div key="sig" style={{ position: "absolute", top: 1180, width: W, textAlign: "center", font: `500 28px ${F.hud}`, color: C.ice, letterSpacing: 6 }}>DARICHEH</div>);
      break;
    case 27:
      chip = <Chip y={200} label="باگ بعدی ·" value="کوری تغییر" dot={C.ice} />;
      over.push(<Big key="nx" t={t} at={s.at + 0.2} y={1110} size={60} color={C.ice}>باگ ۰۲ · به‌زودی</Big>);
      over.push(<div key="lt" style={{ position: "absolute", top: 470, width: W, textAlign: "center", font: `500 32px ${F.hud}`, color: C.bug, letterSpacing: 10 }}>LIVE TEST · AGAIN</div>);
      break;
  }

  return (
    <AbsoluteFill style={{ background: C.bg, transform: `translateX(${shake}px)` }}>
      <Bed i={i} t={t} />
      <Shade />
      <Hud t={t} code={code} />
      {chip}
      {loopOpen && i !== 17 && i !== 19 && (
        <div style={{ position: "absolute", top: 290, left: 0, width: W, display: "flex", justifyContent: "center", opacity: 0.85 }}>
          <div style={{ direction: "rtl", font: `700 26px ${F.text}`, color: C.ice, padding: "6px 16px", borderRadius: 8, border: "1px dashed rgba(127,211,255,0.5)" }}>پرونده‌ی باز: منشأ ۲۱ روز ؟</div>
        </div>
      )}
      {over}
      <Captions t={t} />
      <DoorClose t={t} at={vo.total - 0.75} />
    </AbsoluteFill>
  );
};

export const V36Silent: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <V36Frame t={f / fps} />;
};

export const V36Full: React.FC = () => (
  <>
    <V36Silent />
    <Html5Audio src={staticFile("v36/mix.wav")} />
  </>
);

/** Look: یک فریم وسط هر شات */
export const V36_LOOK = S.map((s, i) => {
  const until = i + 1 < S.length ? S[i + 1].at : vo.total;
  return s.at + Math.min(1.2, (until - s.at) * 0.6);
});
export const V36EditLook: React.FC = () => {
  const f = useCurrentFrame();
  const t = V36_LOOK[Math.min(f, V36_LOOK.length - 1)];
  return (
    <FootageTime.Provider value={t}>
      <V36Frame t={t} />
    </FootageTime.Provider>
  );
};
