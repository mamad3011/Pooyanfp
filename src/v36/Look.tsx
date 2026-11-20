// V36 · دریچه · باگ ۰۱ — سبک «دریچه نئون»: فوتیج امروزی مغز + HUD + یک رنگ «باگ» (نارنجی).
// Look: چهار قاب کلیدی برای تأیید ظاهر (هر فریم = یک صحنه).
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { FootageTime, Manifest, Media } from "../footage/footage";
import manJson from "./footage.json";

const man = manJson as unknown as Manifest;
export const W = 1080, H = 1920;

export const C = {
  bg: "#05070c",
  ice: "#7fd3ff",
  bug: "#ff9a2e",
  bone: "#f2efe8",
  dim: "rgba(242,239,232,0.62)",
};
export const F = { text: "V36Text", black: "V36Black", num: "V36Num", hud: "V36Hud" };
const FONTS: [string, string][] = [
  [F.text, "fonts/Vazirmatn-Bold.ttf"],
  [F.black, "fonts/Vazirmatn-Black.ttf"],
  [F.num, "fonts/Lalezar-Regular.ttf"],
  [F.hud, "fonts/ChakraPetch-Medium.ttf"],
];
const fh = delayRender("v36 fonts");
Promise.all(FONTS.map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}') format('truetype')`).load().then((f) => document.fonts.add(f))))
  .then(() => continueRender(fh))
  .catch(() => continueRender(fh));

// ───────── پایه‌ها ─────────
export const Shade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,12,0.85) 0%, rgba(5,7,12,0) 22%, rgba(5,7,12,0) 55%, rgba(5,7,12,0.92) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
  </>
);

/** گوشه‌های HUD، خواندنی‌های لاتین و خط اسکن */
export const Hud: React.FC<{ t: number; code: string }> = ({ t, code }) => {
  const m = 56, L = 70;
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <div style={{ position: "absolute", left: x, top: y, width: L, height: L, borderTop: sy > 0 ? `3px solid ${C.ice}` : undefined, borderBottom: sy < 0 ? `3px solid ${C.ice}` : undefined, borderLeft: sx > 0 ? `3px solid ${C.ice}` : undefined, borderRight: sx < 0 ? `3px solid ${C.ice}` : undefined, opacity: 0.75 }} />
  );
  const scanY = 260 + ((t * 260) % 1260);
  const hud: React.CSSProperties = { position: "absolute", font: `500 24px ${F.hud}`, color: C.ice, letterSpacing: 3, opacity: 0.8 };
  return (
    <AbsoluteFill>
      {corner(m, 150, 1, 1)}
      {corner(W - m - L, 150, -1, 1)}
      {corner(m, 1480 - L, 1, -1)}
      {corner(W - m - L, 1480 - L, -1, -1)}
      <div style={{ ...hud, left: m + 6, top: 112 }}>DARICHEH // {code}</div>
      <div style={{ ...hud, left: W - m - 260, top: 112, width: 260, textAlign: "right" }}>
        <span style={{ color: C.bug }}>●</span> LIVE {`00:${String(Math.floor(t)).padStart(2, "0")}`}
      </div>
      <div style={{ position: "absolute", left: m, width: W - 2 * m, top: scanY, height: 2, background: `linear-gradient(90deg, transparent, ${C.ice}, transparent)`, opacity: 0.35, boxShadow: `0 0 18px ${C.ice}` }} />
      {/* خط‌کش پایین */}
      <div style={{ position: "absolute", left: m + 90, top: 1460, width: W - 2 * m - 180, height: 14, backgroundImage: `repeating-linear-gradient(90deg, ${C.ice} 0 2px, transparent 2px 24px)`, opacity: 0.35 }} />
    </AbsoluteFill>
  );
};

/** چیپ شیشه‌ای با نقطه‌ی رنگی */
export const Chip: React.FC<{ y: number; label: string; value?: string; dot?: string; size?: number }> = ({ y, label, value, dot = C.bug, size = 34 }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ direction: "rtl", display: "flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: 999, background: "rgba(10,14,22,0.72)", border: "1.5px solid rgba(127,211,255,0.35)", boxShadow: "0 8px 30px rgba(0,0,0,0.45)", font: `700 ${size}px ${F.text}`, color: C.bone }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: dot, boxShadow: `0 0 14px ${dot}` }} />
      <span>{label}</span>
      {value && <span style={{ color: dot }}>{value}</span>}
    </div>
  </div>
);

/** چیپ منبع لاتین */
export const Source: React.FC<{ y: number; text: string }> = ({ y, text }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 12, background: "rgba(10,14,22,0.75)", border: "1px solid rgba(255,154,46,0.4)", font: `500 26px ${F.hud}`, color: C.bone, letterSpacing: 1 }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: C.bug }} />
      {text}
    </div>
  </div>
);

/** زیرنویس: کلمه‌ی کلیدی نارنجی */
export const Caption: React.FC<{ text: string; key1?: string; y?: number }> = ({ text, key1, y = 1300 }) => {
  const parts = key1 ? text.split(key1) : [text];
  return (
    <div style={{ position: "absolute", top: y, left: 90, width: W - 230, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", textAlign: "center", padding: "16px 34px 22px", borderRadius: 26, background: "rgba(5,7,12,0.62)", backdropFilter: "blur(6px)", font: `900 60px/1.45 ${F.black}`, color: C.bone, textShadow: "0 3px 18px rgba(0,0,0,0.8)" }}>
        {parts.map((p, i) => (
          <React.Fragment key={i}>
            {p}
            {i < parts.length - 1 && <span style={{ color: C.bug }}>{key1}</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const Bed: React.FC<{ name: string; t: number; focus?: [number, number]; zoom?: number; grade?: "clean" | "cool" | "vivid"; boost?: string }> = ({ name, t, focus, zoom = 1.04, grade = "vivid", boost }) => (
  <FootageTime.Provider value={t}>
    <AbsoluteFill style={{ filter: boost }}>
    <Media clip={man.clips[name]} name={name} t0={0} len={6} w={W} h={H} focus={focus ?? man.clips[name]?.focus} zoom={zoom} grade={grade} />
    </AbsoluteFill>
  </FootageTime.Provider>
);

// ───────── صحنه‌ها ─────────
/** ۱ · هوک: تست زنده */
const S1: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Bed name="s01a" t={t} focus={[0.5, 0.42]} zoom={1.08} />
    <Shade />
    <Hud t={t} code="BUG.01 · TEST" />
    <Chip y={200} label="باگ ۰۱ ·" value="مقاومت در برابر تغییر" />
    <div style={{ position: "absolute", top: 1105, left: 0, width: W, textAlign: "center", font: `500 30px ${F.hud}`, color: C.bug, letterSpacing: 8 }}>LIVE TEST · 3 SEC</div>
    <Caption text="دستاتو تو هم قلاب کن." key1="قلاب" y={1175} />
  </AbsoluteFill>
);

/** ۲ · خلبان خودکار: عمق مغز نارنجی */
const S2: React.FC<{ t: number }> = ({ t }) => {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Bed name="s03a" t={t} focus={[0.5, 0.45]} zoom={1.12} />
      <Shade />
      {/* هسته‌های قاعده‌ای: درخشش نارنجی در عمق */}
      <div style={{ position: "absolute", left: 540 - 170, top: 820 - 130, width: 340, height: 260, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,154,46,0.95) 0%, rgba(255,154,46,0.45) 35%, rgba(255,154,46,0) 70%)`, mixBlendMode: "screen", filter: "blur(4px)" }} />
      <div style={{ position: "absolute", left: 540 - 95, top: 820 - 70, width: 190, height: 140, borderRadius: "50%", border: `2.5px dashed ${C.bug}`, opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 450, top: 790, width: 250, height: 2, background: C.bug, transform: "rotate(-150deg)", transformOrigin: "0 0", boxShadow: `0 0 10px ${C.bug}` }} />
      <div style={{ position: "absolute", left: 96, top: 600, padding: "12px 18px", borderRadius: 10, background: "rgba(5,7,12,0.7)", border: `1.5px solid ${C.bug}`, font: `500 26px ${F.hud}`, color: C.bug, letterSpacing: 2, lineHeight: 1.35 }}>
        BASAL GANGLIA
        <div style={{ font: `700 30px ${F.text}`, direction: "rtl", textAlign: "right", color: C.bone }}>مرکز عادت‌ها</div>
      </div>
      <Hud t={t} code="BUG.01 · AUTOPILOT" />
      <Chip y={200} label="خلبان خودکار:" value="روشن" />
      <Caption text="هر کاری رو زیاد تکرار کنی، می‌سپره به خلبان خودکار." key1="خلبان خودکار" y={1255} />
    </AbsoluteFill>
  );
};

/** ۳ · آها: ۲۱ خط می‌خورد، ۶۶ */
const S3: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Bed name="s05a" t={t} focus={[0.55, 0.5]} zoom={1.1} />
    <Shade />
    <AbsoluteFill style={{ background: "rgba(5,7,12,0.35)" }} />
    <Hud t={t} code="BUG.01 · DATA" />
    <Chip y={200} label="باگ ۰۱ ·" value="مقاومت در برابر تغییر" />
    {/* ۲۱ خط‌خورده */}
    <div style={{ position: "absolute", top: 400, left: 0, width: W, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", direction: "rtl", font: `110px ${F.num}`, color: C.dim }}>
        ۲۱ روز
        <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 9, background: C.bug, transform: "rotate(-7deg)", boxShadow: `0 0 18px ${C.bug}` }} />
      </div>
    </div>
    {/* ۶۶ قهرمان */}
    <div style={{ position: "absolute", top: 560, left: 0, width: W, textAlign: "center", font: `430px/1 ${F.num}`, color: C.bug, textShadow: `0 0 60px rgba(255,154,46,0.55), 0 12px 40px rgba(0,0,0,0.6)` }}>۶۶</div>
    <div style={{ position: "absolute", top: 1010, left: 0, width: W, textAlign: "center", direction: "rtl", font: `900 64px ${F.black}`, color: C.bone }}>روزِ میانگین</div>
    <Source y={1115} text="Lally et al. · UCL · 2010" />
    <Caption text="میانگین؟ شصت‌وشش روز." key1="شصت‌وشش روز" y={1240} />
  </AbsoluteFill>
);

/** ۴ · غافلگیری: جراح زیبایی، ۱۹۶۰ */
const S4: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <FootageTime.Provider value={t}>
      <div style={{ position: "absolute", left: 0, top: 220, width: W, height: 1080, filter: "brightness(2.2) contrast(1.15) saturate(1.3)" }}>
        <Media clip={man.clips.s08b} t0={0} len={6} w={W} h={1080} focus={[0.53, 0.5]} zoom={1} push={0.03} grade="clean" />
      </div>
    </FootageTime.Provider>
    <Shade />
    {/* خطوط نشانه‌گذاری جراحی روی صورت */}
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g fill="none" stroke={C.bug} strokeWidth={3.5} strokeDasharray="14 10" opacity={0.95} style={{ filter: `drop-shadow(0 0 8px ${C.bug})` }}>
        <path d="M 440 640 Q 540 600 640 640" />
        <path d="M 455 1000 Q 540 1060 625 1000" />
        <path d="M 540 660 L 540 840" />
      </g>
      <g fill={C.bug}>
        <circle cx={440} cy={640} r={6} />
        <circle cx={640} cy={640} r={6} />
        <circle cx={540} cy={840} r={6} />
      </g>
    </svg>
    <Hud t={t} code="BUG.01 · ORIGIN" />
    <Chip y={200} label="منشأ عدد ۲۱:" value="پیدا شد" />
    {/* کارت ماشین‌تحریری */}
    <div style={{ position: "absolute", top: 1085, left: 130, width: W - 260, padding: "18px 28px", background: "rgba(242,239,232,0.93)", borderRadius: 6, boxShadow: "0 18px 50px rgba(0,0,0,0.6)", transform: "rotate(-1.5deg)" }}>
      <div style={{ font: `500 30px ${F.hud}`, color: "#1b1d22", letterSpacing: 2 }}>PSYCHO-CYBERNETICS · 1960</div>
      <div style={{ direction: "rtl", font: `700 32px/1.5 ${F.text}`, color: "#1b1d22", marginTop: 8 }}>
        حداقل حدود <span style={{ color: "#d9620f" }}>۲۱ روز</span> طول می‌کشه تا بیمار به صورت تازه‌ش عادت کنه.
      </div>
    </div>
    <Caption text="نه به یه عادت تازه." key1="عادت تازه" y={1290} />
  </AbsoluteFill>
);

export const V36_LOOK_TIMES = [1.2, 2.4, 3.0, 2.2];

export const V36Look: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, f);
  const t = V36_LOOK_TIMES[i];
  return [<S1 t={t} />, <S2 t={t} />, <S3 t={t} />, <S4 t={t} />][i];
};
