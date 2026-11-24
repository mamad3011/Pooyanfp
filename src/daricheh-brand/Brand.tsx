// برند «دریچه»: قالب کاور و نمای پیج (۱۰۸۰×۱۹۲۰). امضای بصری: هر تصویر از پشت یک «دریچه»ی طاق‌دار با لبه‌ی طلایی دیده می‌شود.
// منطقه‌ی امن گرید اینستاگرام (۳:۴): y بین ۲۴۰ و ۱۶۸۰. همه‌ی اجزای اصلی کاور داخل همین منطقه‌اند.
import React from "react";
import { AbsoluteFill, Composition, Img, staticFile } from "remotion";
import { C, F } from "../v36/Look";

const W = 1080, H = 1920, GOLD = "#F5A623", BG = "#080808";
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

export type CoverData = { id: string; bug: number; l1: string; l2: string; img: string; focus?: [number, number]; zoom?: number; sample?: boolean };

/** نمونه‌های گرید (جدیدترین اول). باگ ۰۱ و ۰۲ منتشر شده‌اند؛ بقیه نمونه‌ی برنامه‌اند. */
export const COVERS: CoverData[] = [
  { id: "b09", bug: 9, l1: "استرس داری؟", l2: "اسمشو بذار «هیجان»", img: "v39/ai/img2.jpg", focus: [0.5, 0.45], sample: true },
  { id: "b08", bug: 8, l1: "چرا یه انتقاد", l2: "از ۱۰ تا تعریف بیشتر می‌مونه؟", img: "v39/ai/img4.jpg", focus: [0.6, 0.55], sample: true },
  { id: "b07", bug: 7, l1: "طرد شدن", l2: "واقعاً درد داره", img: "v39/ai/img5.jpg", focus: [0.45, 0.45], sample: true },
  { id: "b06", bug: 6, l1: "فکر می‌کنی همه", l2: "دارن نگات می‌کنن؟", img: "v39/ai/img3.jpg", focus: [0.5, 0.45], sample: true },
  { id: "b05", bug: 5, l1: "تو تنبل نیستی؛", l2: "مغزت داره از یه حس فرار می‌کنه", img: "v39/ai/img6.jpg", focus: [0.55, 0.45], sample: true },
  { id: "b04", bug: 4, l1: "ساعت ۲ شب", l2: "چرا فکرت خاموش نمی‌شه؟", img: "v39/m/img3.jpg", focus: [0.55, 0.42], zoom: 1.15, sample: true },
  { id: "b03", bug: 3, l1: "اگه هنوز پیجشو چک می‌کنی", l2: "ضعیف نیستی", img: "v39/m/img1.jpg", focus: [0.5, 0.42], zoom: 1.1 },
  { id: "b02", bug: 2, l1: "یه چیزی جلوی چشمته", l2: "و نمی‌بینیش", img: "v39/ai/img1.jpg", focus: [0.55, 0.45] },
  { id: "b01", bug: 1, l1: "۲۱ روز برای عادت؟", l2: "دروغه", img: "v39/m/img2.jpg", focus: [0.45, 0.5], zoom: 1.1 },
];

/** دریچه: طاق ایرانی (بالای نیم‌دایره) با لبه‌ی طلایی */
const AW = 780, AH = 900, AX = (W - AW) / 2, AY = 560;
const archPath = (x: number, y: number, w: number, h: number) => {
  const r = w / 2;
  return `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`;
};
export const Window: React.FC<{ img: string; focus?: [number, number]; zoom?: number; children?: React.ReactNode }> = ({ img, focus = [0.5, 0.5], zoom = 1, children }) => {
  const clip = `path('${archPath(0, 0, AW, AH)}')`;
  return (
    <div style={{ position: "absolute", left: AX, top: AY, width: AW, height: AH }}>
      {/* هاله‌ی نور پشت دریچه */}
      <div style={{ position: "absolute", inset: -60, background: "radial-gradient(ellipse at 50% 45%, rgba(245,166,35,0.16), rgba(245,166,35,0) 65%)" }} />
      <div style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden", background: "#111" }}>
        <Img src={staticFile(img)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%`, transform: `scale(${zoom})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%` }} />
        {children}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,8,8,0) 70%, rgba(8,8,8,0.55) 100%)" }} />
      </div>
      <svg width={AW} height={AH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={archPath(2, 2, AW - 4, AH - 4)} fill="none" stroke={GOLD} strokeWidth={4} style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />
      </svg>
    </div>
  );
};

export const Logo: React.FC<{ y: number; size?: number }> = ({ y, size = 84 }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, direction: "rtl" }}>
    <div style={{ width: size, height: size, borderRadius: size / 2, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(8,10,18,0.7)" }}>
      <div style={{ width: size * 0.17, height: size * 0.42, borderRadius: 3, background: GOLD, boxShadow: `0 0 16px ${GOLD}` }} />
    </div>
    <div style={{ font: `900 44px ${F.black}`, color: C.bone }}>دریچه</div>
  </div>
);

export const BugChip: React.FC<{ n: number; y: number }> = ({ n, y }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 26px", borderRadius: 999, border: "1.5px solid rgba(245,166,35,0.6)", font: `800 34px ${F.black}`, color: GOLD, direction: "rtl" }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: GOLD }} />باگ {fa(String(n).padStart(2, "0"))}
    </div>
  </div>
);

export const Cover: React.FC<{ c: CoverData }> = ({ c }) => {
  const n = Math.max(c.l1.length, c.l2.length);
  const size = n > 24 ? 62 : n > 16 ? 72 : 90; // هر خط حتماً یک خط بماند
  return (
    <AbsoluteFill style={{ background: BG }}>
      <div style={{ position: "absolute", top: 290, left: 70, width: W - 140, textAlign: "center", direction: "rtl", font: `900 ${size}px/1.3 ${F.black}` }}>
        <div style={{ color: C.bone }}>{c.l1}</div>
        <div style={{ color: GOLD }}>{c.l2}</div>
      </div>
      <Window img={c.img} focus={c.focus} zoom={c.zoom} />
      <BugChip n={c.bug} y={1490} />
      <Logo y={1575} size={70} />
    </AbsoluteFill>
  );
};

/** نمای پیج: هدر + گرید ۳ ستونه (برش ۳:۴ هر کاور) */
const GW = 356, GH = (GW * 4) / 3, GAP = 6;
const Profile: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b0b0b", direction: "rtl" }}>
    <div style={{ position: "absolute", top: 60, right: 50, display: "flex", alignItems: "center", gap: 40 }}>
      <div style={{ width: 210, height: 210, borderRadius: 105, background: BG, border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 40, height: 96, borderRadius: 6, background: GOLD, boxShadow: `0 0 30px ${GOLD}` }} />
      </div>
      <div style={{ font: `500 40px ${F.hud}`, color: C.bone, direction: "ltr" }}>daricheh.story</div>
    </div>
    <div style={{ position: "absolute", top: 300, right: 50, left: 50, font: `700 38px/1.6 ${F.text}`, color: C.bone }}>
      <div style={{ font: `900 44px ${F.black}` }}>دریچه 🪟</div>
      <div>باگ‌های مغز، به زبون ساده | با منبع علمی</div>
      <div style={{ color: GOLD }}>هر هفته یه باگ تازه از مغزت</div>
      <div style={{ direction: "ltr", textAlign: "right", font: `500 34px ${F.hud}`, color: "rgba(242,239,232,0.75)" }}>Debug your mind</div>
    </div>
    <div style={{ position: "absolute", top: 600, right: 50, display: "flex", gap: 44 }}>
      {["باگ‌ها", "تست‌ها", "منبع‌ها", "درباره‌ی ما"].map((h) => (
        <div key={h} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div style={{ width: 150, height: 150, borderRadius: 75, border: "2px solid rgba(245,166,35,0.6)", background: BG, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={70} height={80}><path d={archPath(4, 4, 62, 72)} fill="none" stroke={GOLD} strokeWidth={4} /></svg>
          </div>
          <div style={{ font: `700 30px ${F.text}`, color: C.bone }}>{h}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", top: 870, left: 0, width: W, display: "grid", gridTemplateColumns: `repeat(3, ${GW}px)`, gap: GAP, direction: "rtl" }}>
      {COVERS.map((c) => (
        <div key={c.id} style={{ width: GW, height: GH, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: -240 * (GW / W), width: W, height: H, transform: `scale(${GW / W})`, transformOrigin: "0 0" }}>
            <Cover c={c} />
          </div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const DaricheBrand: React.FC = () => (
  <>
    {COVERS.map((c) => (
      <Composition key={c.id} id={`DCover-${c.id}`} component={() => <Cover c={c} />} durationInFrames={1} fps={30} width={W} height={H} />
    ))}
    <Composition id="DBrand-Profile" component={Profile} durationInFrames={1} fps={30} width={W} height={870 + 3 * GH + 2 * GAP} />
  </>
);
