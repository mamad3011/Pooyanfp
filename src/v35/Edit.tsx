import React from "react";
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CARS, Car, END, INTRO, OUTRO_START, TOTAL_FRAMES } from "./data";

export const V35_FPS = 30;
export const V35_FRAMES = TOTAL_FRAMES;

const FONTS: [string, string][] = [
  ["V35Black", "fonts/Vazirmatn-Black.ttf"],
  ["V35Bold", "fonts/Vazirmatn-Bold.ttf"],
  ["V35Head", "fonts/Lalezar-Regular.ttf"],
  ["V35Wide", "fonts/Michroma-Regular.ttf"],
  ["V35Ital", "fonts/ChakraPetch-BoldItalic.ttf"],
];
const fontHandle = delayRender("v35 fonts");
Promise.all(
  FONTS.map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}') format('truetype')`).load().then((f) => document.fonts.add(f)),
  ),
)
  .then(() => continueRender(fontHandle))
  .catch(() => continueRender(fontHandle));

const RED = "#ff2b2b";
const GOLD = "#ffcf5a";
const SILVER = "linear-gradient(90deg, #8d969f, #ffffff 60%, #cfd5db)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const pop = (frame: number, s: number, fps: number, damping = 11) =>
  spring({ frame: frame - Math.round(s * fps), fps, config: { damping, stiffness: 180, mass: 0.6 } });
const outline = (px: number, c = "#000") =>
  [`${px}px 0 ${c}`, `-${px}px 0 ${c}`, `0 ${px}px ${c}`, `0 -${px}px ${c}`, `0 8px 24px rgba(0,0,0,0.6)`].join(",");
const isLatin = (s: string) => /^[A-Za-z0-9 .\-]+$/.test(s);

// ---------- background ----------
const Bg: React.FC<{ t: number }> = ({ t }) => {
  const sweep = ((t * 0.08) % 1) * 140 - 20;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #24262b 0%, #0c0d10 55%, #030304 100%)" }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,255,255,0.05) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`,
        }}
      />
      {/* ceiling light bars */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 40 + i * 26,
            left: 200 + i * 60,
            right: 200 + i * 60,
            height: 3,
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))",
            opacity: 0.6 - i * 0.15,
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 940, height: 2, background: "linear-gradient(90deg, rgba(255,43,43,0), rgba(255,43,43,0.6), rgba(255,43,43,0))" }} />
    </AbsoluteFill>
  );
};

// ---------- car slot ----------
const Slot: React.FC<{ car: Car; i: number; u: number; frame: number; fps: number; start: number }> = ({ car, i, u, frame, fps, start }) => {
  const kIn = pop(frame, start, fps, 13);
  const LEN = car.end - car.start;
  const M = car.m - car.start;
  const G = car.g - car.start;
  const DD = car.d - car.start;
  const out = interpolate(u, [LEN - 0.25, LEN], [0, 1], clamp);
  const scale = Math.min(900 / car.w, 430 / car.h);
  const cw = car.w * scale;
  const ch = car.h * scale;
  const melliK = ease(interpolate(u, [M - 0.3, M + 0.5], [0, 1], clamp));
  const gozarK = ease(interpolate(u, [G - 0.3, G + 0.4], [0, 1], clamp));
  const ratio = car.melli ? car.gozar / car.melli : 1;
  const diff = car.melli ? car.melli - car.gozar : 0;
  const pct = car.melli ? Math.round((diff / car.melli) * 100) : 0;
  const kDiff = pop(frame, start + DD, fps, 8);
  const kPct = pop(frame, start + DD + 0.45, fps, 11);
  const drift = interpolate(u, [0, LEN], [0, -18]);
  const zoom = 1 + 0.04 * (u / LEN);
  const escalade = car.melli === null;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateX(${-out * 160}px)` }}>
      {/* counter */}
      <div
        style={{
          position: "absolute",
          top: 168,
          left: 540 - 80,
          width: 160,
          height: 52,
          borderRadius: 26,
          border: "1.5px solid rgba(255,255,255,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "V35Bold",
          fontSize: 28,
          color: "rgba(255,255,255,0.85)",
          direction: "ltr",
          opacity: kIn,
        }}
      >
        {fa(String(i + 1).padStart(2, "0"))} / {fa("08")}
      </div>
      {/* title */}
      <div
        style={{
          position: "absolute",
          top: 236,
          width: "100%",
          textAlign: "center",
          direction: "rtl",
          fontFamily: isLatin(car.fa) ? "V35Ital" : "V35Head",
          fontSize: car.fa.length > 8 ? 88 : 118,
          color: "#fff",
          textShadow: outline(3),
          transform: `translateY(${(1 - kIn) * -60}px)`,
          opacity: kIn,
          lineHeight: 1.1,
        }}
      >
        {car.fa}
      </div>
      <div
        style={{
          position: "absolute",
          top: 386,
          width: "100%",
          textAlign: "center",
          fontFamily: "V35Wide",
          fontSize: 24,
          letterSpacing: 8,
          color: GOLD,
          opacity: kIn,
        }}
      >
        {car.en}
      </div>
      {/* spotlight */}
      <div
        style={{
          position: "absolute",
          left: 540 - 430,
          top: 520,
          width: 860,
          height: 420,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(255,255,255,0.16), rgba(255,43,43,0.08) 45%, rgba(0,0,0,0) 70%)",
          opacity: kIn,
        }}
      />
      {/* car + reflection */}
      <div
        style={{
          position: "absolute",
          left: 540 - cw / 2 + drift,
          top: 930 - ch,
          width: cw,
          height: ch,
          transform: `translateX(${(1 - kIn) * 900}px) scale(${zoom})`,
          transformOrigin: "50% 100%",
          filter: `drop-shadow(0 22px 30px rgba(0,0,0,0.75)) blur(${(1 - kIn) * 6}px)`,
        }}
      >
        <Img src={staticFile(`v35/cars/${car.img}`)} style={{ width: "100%", height: "100%" }} />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: ch,
            width: cw,
            height: ch,
            transform: "scaleY(-1)",
            opacity: 0.18,
            maskImage: "linear-gradient(to top, rgba(0,0,0,1), rgba(0,0,0,0) 35%)",
            WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1), rgba(0,0,0,0) 35%)",
          }}
        >
          <Img src={staticFile(`v35/cars/${car.img}`)} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
      {/* price card */}
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 1000,
          height: 330,
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(26,28,33,0.95), rgba(10,11,13,0.95))",
          border: "1.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          transform: `translateY(${(1 - pop(frame, start + 0.35, fps, 13)) * 120}px)`,
          opacity: pop(frame, start + 0.35, fps, 13),
        }}
      >
        {/* national plate */}
        <div style={{ position: "absolute", top: 38, left: 44, right: 44, display: "flex", flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: "V35Black", fontSize: 44, color: escalade ? "rgba(255,255,255,0.45)" : "#fff", direction: "rtl", textDecoration: escalade ? "line-through" : "none" }}>
            پلاک ملی
          </span>
          {escalade ? (
            <span style={{ fontFamily: "V35Black", fontSize: 40, color: RED, direction: "rtl", opacity: interpolate(u, [M - 0.2, M + 0.1], [0, 1], clamp) }}>امکان‌پذیر نیست</span>
          ) : (
            <span style={{ direction: "rtl", display: "flex", gap: 10, alignItems: "baseline" }}>
              <span style={{ fontFamily: "V35Head", fontSize: 66, color: "#fff" }}>{fa(Math.round((car.melli ?? 0) * melliK))}</span>
              <span style={{ fontFamily: "V35Bold", fontSize: 30, color: "rgba(255,255,255,0.7)" }}>میلیارد</span>
            </span>
          )}
        </div>
        <div style={{ position: "absolute", top: 128, left: 44, right: 44, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.08)" }}>
          {!escalade && <div style={{ position: "absolute", right: 0, width: `${melliK * 100}%`, height: "100%", borderRadius: 8, background: SILVER, boxShadow: "0 0 14px rgba(255,255,255,0.35)" }} />}
        </div>
        {/* temporary pass */}
        <div style={{ position: "absolute", top: 186, left: 44, right: 44, display: "flex", flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: "V35Black", fontSize: 44, color: "#fff", direction: "rtl" }}>گذر موقت</span>
          <span style={{ direction: "rtl", display: "flex", gap: 10, alignItems: "baseline", opacity: interpolate(u, [G - 0.35, G - 0.2], [0, 1], clamp) }}>
            <span style={{ fontFamily: "V35Head", fontSize: 66, color: RED }}>{fa(Math.round(car.gozar * gozarK))}</span>
            <span style={{ fontFamily: "V35Bold", fontSize: 30, color: "rgba(255,255,255,0.7)" }}>میلیارد</span>
          </span>
        </div>
        <div style={{ position: "absolute", top: 276, left: 44, right: 44, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.08)" }}>
          <div
            style={{
              position: "absolute",
              right: 0,
              width: `${gozarK * ratio * 100}%`,
              height: "100%",
              borderRadius: 8,
              background: `linear-gradient(90deg, #ff6a3d, ${RED})`,
              boxShadow: `0 0 16px ${RED}`,
            }}
          />
        </div>
      </div>
      {/* difference */}
      {u >= DD && (
        <div
          style={{
            position: "absolute",
            top: 1372,
            left: 540 - 330,
            width: 660,
            height: 100,
            borderRadius: 50,
            background: `linear-gradient(180deg, #ffe08a, ${GOLD} 50%, #d59a1e)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            direction: "rtl",
            transform: `scale(${0.5 + 0.5 * kDiff})`,
            boxShadow: "0 0 40px rgba(255,207,90,0.45)",
          }}
        >
          {escalade ? (
            <span style={{ fontFamily: "V35Black", fontSize: 48, color: "#1a1206" }}>فقط با گذر موقت!</span>
          ) : (
            <>
              <span style={{ fontFamily: "V35Black", fontSize: 40, color: "#1a1206" }}>اختلاف:</span>
              <span style={{ fontFamily: "V35Head", fontSize: 64, color: "#1a1206" }}>{fa(diff)}</span>
              <span style={{ fontFamily: "V35Black", fontSize: 40, color: "#1a1206" }}>میلیارد</span>
            </>
          )}
        </div>
      )}
      {!escalade && u >= DD + 0.45 && (
        <div
          style={{
            position: "absolute",
            top: 1490,
            width: "100%",
            textAlign: "center",
            direction: "rtl",
            fontFamily: "V35Black",
            fontSize: 44,
            color: "#fff",
            textShadow: outline(3),
            opacity: kPct,
            transform: `translateY(${(1 - kPct) * 20}px)`,
          }}
        >
          <span style={{ color: "#3ddc84" }}>{fa(pct)}٪</span> ارزون‌تر با گذر موقت
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- intro ----------
const Intro: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t > INTRO) return null;
  const k1 = pop(frame, -0.4, fps, 12);
  const k2 = pop(frame, 0.75, fps, 9);
  const n = Math.round(145 * ease(interpolate(t, [1.5, 2.4], [0, 1], clamp)));
  const k3 = pop(frame, 1.5, fps, 9);
  const out = interpolate(t, [INTRO - 0.25, INTRO], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: "V35Head", fontSize: 130, color: "#fff", textShadow: outline(4), direction: "rtl", transform: `scale(${0.6 + 0.4 * k1})`, opacity: k1 }}>
        اختلاف قیمت
      </div>
      <div style={{ position: "absolute", top: 500, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 30, direction: "rtl", opacity: k2, transform: `translateY(${(1 - k2) * 40}px)` }}>
        <span style={{ padding: "12px 34px", borderRadius: 40, background: SILVER, fontFamily: "V35Black", fontSize: 50, color: "#111" }}>پلاک ملی</span>
        <span style={{ fontFamily: "V35Ital", fontSize: 60, color: GOLD }}>VS</span>
        <span style={{ padding: "12px 34px", borderRadius: 40, background: RED, fontFamily: "V35Black", fontSize: 50, color: "#fff" }}>گذر موقت</span>
      </div>
      {t >= 1.5 && (
        <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", direction: "rtl", transform: `scale(${0.6 + 0.4 * k3})` }}>
          <div style={{ fontFamily: "V35Black", fontSize: 54, color: "rgba(255,255,255,0.85)" }}>تا</div>
          <div style={{ fontFamily: "V35Head", fontSize: 260, lineHeight: 1, color: RED, textShadow: `${outline(5)}, 0 0 60px rgba(255,43,43,0.6)` }}>{fa(n)}</div>
          <div style={{ fontFamily: "V35Black", fontSize: 64, color: "#fff", textShadow: outline(3) }}>میلیارد تومان!</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- outro ----------
const Outro: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < OUTRO_START) return null;
  const lines: [string, number, string][] = [
    ["حالا تو بگو", 53.5, "#fff"],
    ["با این اختلاف قیمت", 54.5, "#fff"],
    ["کدومو انتخاب می‌کنی؟!", 55.6, GOLD],
  ];
  const kc = pop(frame, 56.8, fps, 10);
  return (
    <AbsoluteFill>
      {lines.map(([l, ts, c], i) => {
        const k = pop(frame, ts, fps, 11);
        return (
          <div
            key={l}
            style={{
              position: "absolute",
              top: 200 + i * 110,
              width: "100%",
              textAlign: "center",
              direction: "rtl",
              fontFamily: "V35Head",
              fontSize: i === 2 ? 96 : 76,
              color: c,
              textShadow: outline(3),
              opacity: t >= ts ? k : 0,
              transform: `translateY(${(1 - k) * 30}px)`,
            }}
          >
            {l}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 560, left: 60, right: 60, display: "flex", flexWrap: "wrap", flexDirection: "row-reverse", justifyContent: "space-between", rowGap: 22 }}>
        {CARS.map((c, i) => {
          const k = pop(frame, 54.9 + i * 0.09, fps, 12);
          const sc = Math.min(210 / c.w, 110 / c.h);
          return (
            <div key={c.id} style={{ width: 225, height: 230, borderRadius: 20, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", transform: `scale(${k})`, position: "relative" }}>
              <Img src={staticFile(`v35/cars/${c.img}`)} style={{ position: "absolute", left: (225 - c.w * sc) / 2, top: 125 - c.h * sc, width: c.w * sc, height: c.h * sc }} />
              <div style={{ position: "absolute", top: 136, width: "100%", textAlign: "center", fontFamily: isLatin(c.fa) ? "V35Ital" : "V35Black", fontSize: 26, color: "#fff", direction: "rtl" }}>{c.fa}</div>
              <div style={{ position: "absolute", top: 176, width: "100%", textAlign: "center", fontFamily: "V35Black", fontSize: 26, color: RED, direction: "rtl" }}>{fa(c.gozar)} میلیارد</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1100,
          left: 540 - 300,
          width: 600,
          padding: "20px 0",
          textAlign: "center",
          borderRadius: 60,
          background: `linear-gradient(180deg, #ffe08a, ${GOLD} 50%, #d59a1e)`,
          fontFamily: "V35Black",
          fontSize: 50,
          color: "#1a1206",
          direction: "rtl",
          opacity: t >= 56.8 ? kc : 0,
          transform: `scale(${0.7 + 0.3 * kc + 0.03 * Math.sin(t * 8)})`,
          boxShadow: "0 0 40px rgba(255,207,90,0.5)",
        }}
      >
        تو کامنتا بنویس
      </div>
    </AbsoluteFill>
  );
};

// ---------- branding ----------
const Shine: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const p = interpolate(t, [start, start + 0.7], [-60, 160], clamp);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(115deg, rgba(255,255,255,0) ${p - 20}%, rgba(255,255,255,0.55) ${p}%, rgba(255,255,255,0) ${p + 20}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};
const Brand: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  const k = pop(frame, -0.4, fps, 12);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 150,
          width: 160,
          height: 160,
          borderRadius: "50%",
          overflow: "hidden",
          opacity: 0.95 * k,
          transform: `scale(${0.6 + 0.4 * k})`,
          boxShadow: "0 8px 28px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.25)",
        }}
      >
        <Img src={staticFile("v35/logo.png")} style={{ width: "100%", height: "100%" }} />
        <Shine t={t} start={0.4} />
        <Shine t={t} start={OUTRO_START + 0.2} />
      </div>
      <div style={{ position: "absolute", top: 1600, width: "100%", textAlign: "center", opacity: k }}>
        <div
          style={{
            fontFamily: "V35Wide",
            fontSize: 40,
            letterSpacing: 14,
            background: "linear-gradient(180deg, #ffffff, #cfd5db 45%, #7d868f 55%, #f4f6f8)",
            WebkitBackgroundClip: "text",
            color: "transparent",
            filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.8))",
          }}
        >
          AUTOMANDIAN
        </div>
        <div style={{ width: 360, height: 3, margin: "14px auto 0", background: `linear-gradient(90deg, rgba(255,43,43,0), ${RED}, rgba(255,43,43,0))`, boxShadow: `0 0 12px ${RED}` }} />
        <div style={{ marginTop: 12, fontFamily: "V35Bold", fontSize: 24, color: "rgba(255,255,255,0.5)", direction: "rtl" }}>قیمت‌ها تقریبی · آبان ۱۴۰۵</div>
      </div>
    </>
  );
};

export const V35Edit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = CARS.findIndex((c) => t >= c.start && t < c.end);
  const progress = frame / V35_FRAMES;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Bg t={t} />
      <Intro t={t} frame={frame} fps={fps} />
      {t >= INTRO && idx >= 0 && idx < CARS.length && (
        <Slot car={CARS[idx]} i={idx} u={t - CARS[idx].start} frame={frame} fps={fps} start={CARS[idx].start} />
      )}
      <Outro t={t} frame={frame} fps={fps} />
      <Brand t={t} frame={frame} fps={fps} />
      <div style={{ position: "absolute", top: 0, left: 0, height: 7, width: `${progress * 100}%`, background: RED, boxShadow: `0 0 12px ${RED}` }} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(t, [END - 0.4, END], [0, 0.6], clamp) }} />
    </AbsoluteFill>
  );
};
