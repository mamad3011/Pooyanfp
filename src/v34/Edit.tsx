import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TL } from "./timeline";

export const V34_FPS = 30;
export const V34_FRAMES = Math.round(TL.end * V34_FPS);

const FONTS: [string, string][] = [
  ["V34Black", "fonts/Vazirmatn-Black.ttf"],
  ["V34Bold", "fonts/Vazirmatn-Bold.ttf"],
  ["V34Head", "fonts/Lalezar-Regular.ttf"],
  ["V34Wide", "fonts/Michroma-Regular.ttf"],
  ["V34Ital", "fonts/ChakraPetch-BoldItalic.ttf"],
];
const fontHandle = delayRender("v34 fonts");
Promise.all(
  FONTS.map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}') format('truetype')`).load().then((f) => document.fonts.add(f)),
  ),
)
  .then(() => continueRender(fontHandle))
  .catch(() => continueRender(fontHandle));

const RED = "#ff2b2b";
const GOLD = "#ffcf5a";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const isLatin = (s: string) => /^[A-Za-z0-9 .]+$/.test(s);
type P = { t: number; frame: number; fps: number };

// FJ colours (approximate paint tones, for swatches only)
const C = {
  white: "#f2f2ee",
  black: "#141414",
  gray: "#8d9196",
  blue: "#2f5f9e",
  green: "#5b6b45",
  khaki: "#c2a878",
  red: "#b3262b",
};

// ---------- camera ----------
const PUNCHES: [number, number, number?][] = [
  [0.24, 0.12, 0.9],
  [1.6, 0.05],
  [5.8, 0.1],
  [6.7, 0.05],
  [11.0, 0.06],
  [13.1, 0.05],
  [14.4, 0.05],
  [26.5, 0.05],
  [27.4, 0.05],
  [29.1, 0.05],
  [35.2, 0.08],
  [38.8, 0.05],
  [39.3, 0.06],
  [41.6, 0.1],
  [45.3, 0.05],
  [46.9, 0.14, 0.8],
  ...[47.59, 48.29, 48.98, 49.67, 50.37, 51.06, 51.75].map((t) => [t, 0.05, 0.4] as [number, number, number]),
];
const SHAKES = [0.24, 41.6, 46.9];
const PUSHES: [number, number, number][] = [
  [1.0, 4.6, 0.05],
  [9.65, 11.0, 0.04],
  [15.45, 19.7, 0.06],
  [19.7, 25.0, 0.07],
  [29.35, 33.3, 0.06],
  [42.15, 45.25, 0.07],
  [52.45, 55.2, 0.08],
];
const camera = (t: number) => {
  let s = 1.0;
  for (const [a, b, amt] of PUSHES) if (t >= a && t <= b + 0.3) s += amt * Math.min(1, Math.max(0, (t - a) / (b - a)));
  for (const [pt, amp, dur = 0.55] of PUNCHES) {
    if (t >= pt && t < pt + dur) {
      const k = (t - pt) / dur;
      s += amp * (k < 0.15 ? k / 0.15 : Math.pow(1 - (k - 0.15) / 0.85, 2));
    }
  }
  let x = 0;
  let y = 0;
  for (const st of SHAKES) {
    if (t >= st && t < st + 0.3) {
      const k = 1 - (t - st) / 0.3;
      x += Math.sin(t * 90) * 14 * k;
      y += Math.cos(t * 77) * 10 * k;
    }
  }
  return { s, x, y };
};

const pop = (frame: number, startSec: number, fps: number, damping = 11) =>
  spring({ frame: frame - Math.round(startSec * fps), fps, config: { damping, stiffness: 180, mass: 0.6 } });
const outFade = (t: number, end: number, len = 0.25) => interpolate(t, [end - len, end], [1, 0], clamp);
const outline = (px: number, c = "#000") =>
  [`${px}px 0 ${c}`, `-${px}px 0 ${c}`, `0 ${px}px ${c}`, `0 -${px}px ${c}`, `${px}px ${px}px ${c}`, `-${px}px ${px}px ${c}`, `${px}px -${px}px ${c}`, `-${px}px -${px}px ${c}`, `0 8px 24px rgba(0,0,0,0.6)`].join(",");

const Glass: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: "linear-gradient(135deg, rgba(20,22,26,0.84), rgba(8,9,11,0.74))",
      border: "1.5px solid rgba(255,255,255,0.18)",
      borderRadius: 26,
      boxShadow: "0 18px 50px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- captions ----------
const Captions: React.FC<P> = ({ t, frame, fps }) => {
  const c = TL.captions.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const inK = pop(frame, c.s, fps, 14);
  const hi: readonly number[] = "hi" in c ? (c as { hi: readonly number[] }).hi : [];
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1265,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        direction: "rtl",
        gap: "6px 22px",
        opacity: outFade(t, c.e, 0.12),
        transform: `translateY(${(1 - inK) * 30}px) scale(${0.9 + 0.1 * inK})`,
      }}
    >
      {c.w.map(([w, ws], i) => {
        const on = t >= ws;
        const k = pop(frame, ws, fps, 9);
        const latin = isLatin(w);
        const isHi = hi.includes(i);
        return (
          <span
            key={i}
            style={{
              fontFamily: latin ? "V34Ital" : "V34Black",
              fontSize: latin ? 80 : 84,
              lineHeight: 1.25,
              direction: latin ? "ltr" : "rtl",
              color: on ? (isHi ? "#ffd84a" : "#fff") : "rgba(255,255,255,0.45)",
              textShadow: outline(5),
              transform: `scale(${on ? 1 + 0.18 * (1 - k) * (isHi ? 1.6 : 1) : 1})`,
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- 1. the count: 9 FJs ----------
const FJIcon: React.FC<{ on: number; color: string }> = ({ on, color }) => (
  <svg width="74" height="50" viewBox="0 0 74 50" style={{ opacity: 0.25 + 0.75 * on, transform: `scale(${0.7 + 0.3 * on})` }}>
    <path d="M6 34 L8 18 Q9 12 16 12 L52 12 Q58 12 60 18 L64 26 L68 28 L68 38 L6 38 Z" fill={color} stroke="#000" strokeWidth="2" />
    <rect x="14" y="16" width="14" height="9" rx="2" fill="#1d2633" />
    <rect x="31" y="16" width="14" height="9" rx="2" fill="#1d2633" />
    <rect x="10" y="10" width="40" height="3" rx="1.5" fill="#f5f5f5" />
    <circle cx="20" cy="39" r="7" fill="#111" stroke="#666" strokeWidth="2" />
    <circle cx="54" cy="39" r="7" fill="#111" stroke="#666" strokeWidth="2" />
  </svg>
);
const Count: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 0.2 || t > 3.0) return null;
  const k = pop(frame, 0.24, fps, 9);
  const n = Math.min(9, Math.max(1, Math.floor(interpolate(t, [0.24, 1.5], [1, 9.99], clamp))));
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  const cols = [C.white, C.black, C.blue, C.green, C.white, C.gray, C.white, C.black, C.white];
  const o = outFade(t, 3.0, 0.25);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 22%, rgba(0,0,0,0.55), rgba(0,0,0,0) 45%)" }} />
      <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", transform: `scale(${0.4 + 0.6 * k})` }}>
        <div style={{ fontFamily: "V34Head", fontSize: 300, lineHeight: 1, color: "#fff", textShadow: `${outline(6)}, 0 0 50px rgba(255,40,40,0.85)` }}>
          {fa[n]}
        </div>
        <div style={{ fontFamily: "V34Ital", fontSize: 70, color: "#fff", marginTop: -10, textShadow: outline(4), letterSpacing: 2 }}>FJ CRUISER</div>
      </div>
      <div style={{ position: "absolute", top: 560, width: "100%", display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", padding: "0 120px" }}>
        {cols.map((c, i) => (
          <FJIcon key={i} color={c} on={n > i ? 1 : 0} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. years ----------
const Years: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 8.0 || t > 11.05) return null;
  const items: [string, number][] = [["2011", 8.1], ["2012", 9.0], ["2013", 9.3]];
  const o = outFade(t, 11.05, 0.25);
  const line = interpolate(t, [8.1, 9.5], [0, 1], clamp);
  const kt = pop(frame, 8.0, fps, 12);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Glass style={{ position: "absolute", top: 170, left: 230, width: 800, height: 300, transform: `translateY(${(1 - kt) * -80}px)`, opacity: kt }}>
        <div style={{ position: "absolute", top: 26, width: "100%", textAlign: "center", fontFamily: "V34Black", fontSize: 50, color: "#fff", direction: "rtl" }}>
          سال‌های ورود به ایران
        </div>
        <div style={{ position: "absolute", top: 196, left: 110, width: 580 * line, height: 6, background: RED, boxShadow: `0 0 14px ${RED}` }} />
        {items.map(([y, ts], i) => {
          const k = pop(frame, ts, fps, 10);
          return (
            <div key={y} style={{ position: "absolute", left: 110 + i * 290 - 75, top: 120, width: 150, textAlign: "center", opacity: t >= ts ? 1 : 0.15 }}>
              <div style={{ fontFamily: "V34Ital", fontSize: 58, color: t >= ts ? "#fff" : "#888", transform: `scale(${t >= ts ? 0.6 + 0.4 * k : 1})` }}>{y}</div>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: t >= ts ? RED : "#444", margin: "6px auto 0", border: "4px solid #fff" }} />
            </div>
          );
        })}
      </Glass>
    </AbsoluteFill>
  );
};

// ---------- 3. colours: all, then the empty khaki & red slots ----------
const Swatches: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 10.95 || t > 16.5) return null;
  const list: [string, string][] = [
    [C.white, "سفید"],
    [C.black, "مشکی"],
    [C.gray, "نوک‌مدادی"],
    [C.blue, "آبی"],
    [C.green, "سبز"],
    [C.khaki, "خاکی"],
    [C.red, "قرمز"],
  ];
  const o = outFade(t, 16.5, 0.3);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Glass style={{ position: "absolute", top: 180, left: 230, width: 810, height: 240 }}>
        <div style={{ display: "flex", flexDirection: "row-reverse", justifyContent: "space-around", alignItems: "center", height: "100%", padding: "0 20px" }}>
          {list.map(([col, name], i) => {
            const k = pop(frame, 11.0 + i * 0.07, fps, 10);
            const emptyAt = name === "خاکی" ? 13.1 : name === "قرمز" ? 14.4 : 999;
            const empty = t >= emptyAt;
            const ke = pop(frame, emptyAt, fps, 9);
            return (
              <div key={name} style={{ textAlign: "center", transform: `scale(${k})` }}>
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: "50%",
                    background: empty ? "transparent" : col,
                    border: empty ? `5px dashed ${RED}` : "4px solid rgba(255,255,255,0.85)",
                    boxShadow: empty ? "none" : "0 6px 18px rgba(0,0,0,0.6)",
                    transform: `scale(${empty ? 1 + 0.25 * (1 - ke) : 1})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "V34Black",
                    fontSize: 54,
                    color: RED,
                  }}
                >
                  {empty ? "؟" : ""}
                </div>
                <div style={{ fontFamily: "V34Bold", fontSize: 26, color: empty ? RED : "#fff", marginTop: 10, direction: "rtl" }}>{empty ? "جای خالی" : name}</div>
              </div>
            );
          })}
        </div>
      </Glass>
    </AbsoluteFill>
  );
};

// ---------- 4. top-3 colours + rarity bars ----------
const Top3: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 26.4 || t > 36.0) return null;
  const items: [string, string, number][] = [
    [C.khaki, "خاکی", 26.5],
    [C.green, "سبز", 27.4],
    [C.blue, "آبی", 29.1],
  ];
  const o = outFade(t, 36.0, 0.3);
  const fa = ["۱", "۲", "۳"];
  const barsOn = t >= 33.3;
  const kb = pop(frame, 33.3, fps, 13);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {!barsOn &&
        items.map(([col, name, ts], i) => {
          if (t < ts) return null;
          const k = pop(frame, ts, fps, 11);
          return (
            <div
              key={name}
              style={{
                position: "absolute",
                top: 170,
                right: 60 + i * 265,
                width: 250,
                height: 380,
                borderRadius: 28,
                background: `linear-gradient(160deg, ${col}, rgba(0,0,0,0.85))`,
                border: "3px solid rgba(255,255,255,0.4)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
                transform: `translateY(${(1 - k) * -300}px) rotate(${(1 - k) * 8}deg)`,
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", top: 18, right: 22, fontFamily: "V34Head", fontSize: 110, color: "rgba(255,255,255,0.92)", textShadow: outline(3) }}>{fa[i]}</div>
              <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: "V34Black", fontSize: 62, color: "#fff", textShadow: outline(3), direction: "rtl" }}>{name}</div>
              <div style={{ position: "absolute", bottom: 110, width: "100%", textAlign: "center", fontFamily: "V34Wide", fontSize: 20, color: "rgba(255,255,255,0.8)", letterSpacing: 4 }}>TOP {i + 1}</div>
            </div>
          );
        })}
      {t >= 27.0 && !barsOn && (
        <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: "V34Black", fontSize: 50, color: GOLD, textShadow: outline(4), direction: "rtl" }}>
          جذاب‌ترین رنگ‌های اف‌جی
        </div>
      )}
      {barsOn && (
        <Glass style={{ position: "absolute", top: 170, left: 230, width: 800, height: 470, opacity: kb, transform: `translateY(${(1 - kb) * -60}px)` }}>
          <div style={{ position: "absolute", top: 24, width: "100%", textAlign: "center", fontFamily: "V34Black", fontSize: 46, color: "#fff", direction: "rtl" }}>
            تعداد در بازار
          </div>
          <div style={{ position: "absolute", bottom: 40, left: 60, right: 60, height: 320, display: "flex", flexDirection: "row-reverse", alignItems: "flex-end", justifyContent: "space-between" }}>
            {(
              [
                [C.white, "سفید", 1.0, 34.4],
                [C.black, "مشکی", 0.85, 34.8],
                [C.khaki, "خاکی", 0.3, 35.2],
                [C.green, "سبز", 0.26, 35.25],
                [C.blue, "آبی", 0.28, 35.3],
              ] as [string, string, number, number][]
            ).map(([col, name, h, ts]) => {
              const k = interpolate(t, [ts, ts + 0.35], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
              const rare = h < 0.5;
              return (
                <div key={name} style={{ width: 110, textAlign: "center" }}>
                  {rare && t >= ts + 0.3 && <div style={{ fontFamily: "V34Black", fontSize: 26, color: GOLD, direction: "rtl" }}>کمیاب</div>}
                  <div style={{ height: 230 * h * k, background: col, borderRadius: 10, border: "3px solid rgba(255,255,255,0.7)", boxShadow: rare ? `0 0 18px ${GOLD}` : "none" }} />
                  <div style={{ fontFamily: "V34Bold", fontSize: 30, color: "#fff", marginTop: 8, direction: "rtl" }}>{name}</div>
                </div>
              );
            })}
          </div>
        </Glass>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5. stock badge + price ----------
const Price: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 36.2 || t > 45.3) return null;
  const kb = pop(frame, 36.2, fps, 12);
  const kp = pop(frame, 39.2, fps, 12);
  const o = outFade(t, 45.3, 0.3);
  const lo = 14.5;
  const hi = interpolate(t, [40.6, 41.7], [14.5, 28], clamp);
  const faNum = (x: number) =>
    (Math.round(x * 10) / 10)
      .toString()
      .replace(".", "٫")
      .replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Glass
        style={{
          position: "absolute",
          top: 170,
          right: 60,
          height: 110,
          padding: "0 34px",
          display: "flex",
          flexDirection: "row-reverse",
          alignItems: "center",
          gap: 18,
          transform: `translateX(${(1 - kb) * 600}px)`,
        }}
      >
        <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#3ddc6a", boxShadow: "0 0 14px #3ddc6a" }} />
        <span style={{ fontFamily: "V34Black", fontSize: 50, color: "#fff", direction: "rtl" }}>۹ دستگاه FJ موجود</span>
      </Glass>
      {t >= 39.2 && (
        <Glass style={{ position: "absolute", top: 320, left: 230, width: 800, height: 330, transform: `scale(${0.7 + 0.3 * kp})`, opacity: kp, border: `2px solid ${GOLD}` }}>
          <div style={{ position: "absolute", top: 22, width: "100%", textAlign: "center", fontFamily: "V34Black", fontSize: 44, color: GOLD, direction: "rtl" }}>
            محدوده‌ی قیمت
          </div>
          <div style={{ position: "absolute", top: 90, width: "100%", display: "flex", flexDirection: "row-reverse", justifyContent: "center", alignItems: "baseline", gap: 26, direction: "rtl" }}>
            <span style={{ fontFamily: "V34Bold", fontSize: 44, color: "#ccc" }}>از</span>
            <span style={{ fontFamily: "V34Head", fontSize: 116, color: "#fff", textShadow: outline(3) }}>{faNum(lo)}</span>
            <span style={{ fontFamily: "V34Bold", fontSize: 44, color: "#ccc" }}>تا</span>
            <span style={{ fontFamily: "V34Head", fontSize: 116, color: t >= 40.6 ? RED : "#666", textShadow: outline(3) }}>{faNum(hi)}</span>
            <span style={{ fontFamily: "V34Bold", fontSize: 44, color: "#ccc" }}>تومن</span>
          </div>
          {t >= 42.2 && (
            <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: "V34Bold", fontSize: 36, color: "rgba(255,255,255,0.8)", direction: "rtl" }}>
              بسته به مشخصات هر ماشین
            </div>
          )}
        </Glass>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6. montage tags ----------
const Montage: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 46.9 || t > 52.45) return null;
  const k = pop(frame, 46.9, fps, 10);
  const flash = interpolate(t, [46.9, 47.0, 47.3], [0, 0.6, 0], clamp);
  const tags: [number, number, string, string][] = [
    [46.9, 47.59, C.green, "سبز"],
    [47.59, 48.29, C.blue, "آبی"],
    [48.29, 48.98, C.white, "سفید"],
  ];
  const tag = tags.find(([a, b]) => t >= a && t < b);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0) 40%)" }} />
      <div style={{ position: "absolute", left: 70, top: 1240, transform: `translateX(${(1 - k) * -700}px)` }}>
        <div style={{ fontFamily: "V34Wide", fontSize: 32, color: "rgba(255,255,255,0.75)", letterSpacing: 10 }}>TOYOTA</div>
        <div style={{ fontFamily: "V34Ital", fontSize: 120, color: "#fff", lineHeight: 1.05, textShadow: "0 6px 26px rgba(0,0,0,0.7)" }}>FJ CRUISER</div>
        <div style={{ width: 520, height: 6, background: RED, marginTop: 8, boxShadow: `0 0 18px ${RED}` }} />
      </div>
      {tag && (
        <div style={{ position: "absolute", left: 70, top: 1480, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: tag[2], border: "4px solid #fff" }} />
          <span style={{ fontFamily: "V34Black", fontSize: 50, color: "#fff", textShadow: outline(3), direction: "rtl" }}>{tag[3]}</span>
        </div>
      )}
      {t >= 49.67 && t < 51.06 && (
        <div style={{ position: "absolute", left: 70, top: 1480, padding: "10px 26px", borderRadius: 14, background: RED, fontFamily: "V34Black", fontSize: 46, color: "#fff", direction: "rtl" }}>
          جزئیات آفرودی
        </div>
      )}
      {t >= 51.06 && (
        <div
          style={{
            position: "absolute",
            top: 330,
            width: "100%",
            textAlign: "center",
            direction: "rtl",
            fontFamily: "V34Head",
            fontSize: 120,
            color: "#fff",
            textShadow: `${outline(5)}, 0 0 40px rgba(255,40,40,0.8)`,
            transform: `scale(${0.6 + 0.4 * pop(frame, 51.06, fps, 9)})`,
          }}
        >
          ۹ اف‌جی، یک سقف
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- logo ----------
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
const LogoBadge: React.FC<P> = ({ t, frame, fps }) => {
  if (t > 52.7) return null;
  const k = pop(frame, 0.05, fps, 12);
  const o = outFade(t, 52.7, 0.3);
  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        top: 150,
        width: 168,
        height: 168,
        borderRadius: "50%",
        overflow: "hidden",
        opacity: 0.93 * o * k,
        transform: `scale(${0.6 + 0.4 * k})`,
        boxShadow: "0 8px 28px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.25)",
      }}
    >
      <Img src={staticFile("v33/logo2.png")} style={{ width: "100%", height: "100%" }} />
      <Shine t={t} start={0.35} />
      <Shine t={t} start={26.5} />
      <Shine t={t} start={46.95} />
    </div>
  );
};
const EndCard: React.FC<P> = ({ t, frame, fps }) => {
  if (t < 52.45) return null;
  const k = pop(frame, 52.5, fps, 12);
  const k2 = pop(frame, 53.1, fps, 12);
  const dark = interpolate(t, [52.45, 52.9], [0, 0.8], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#050506", opacity: dark }} />
      <div
        style={{
          position: "absolute",
          left: 540 - 290,
          top: 290,
          width: 580,
          height: 580,
          borderRadius: "50%",
          overflow: "hidden",
          transform: `scale(${0.7 + 0.3 * k})`,
          opacity: k,
          boxShadow: "0 0 60px rgba(255,40,40,0.35)",
        }}
      >
        <Img src={staticFile("v33/logo2.png")} style={{ width: "100%", height: "100%" }} />
        <Shine t={t} start={52.9} />
      </div>
      <div style={{ position: "absolute", top: 910, width: "100%", textAlign: "center", direction: "rtl", fontFamily: "V34Head", fontSize: 96, color: "#fff", textShadow: outline(4), opacity: k2, transform: `translateY(${(1 - k2) * 40}px)` }}>
        رنگ موردعلاقه‌ت کدومه؟
      </div>
      <div style={{ position: "absolute", top: 1050, left: 540 - 220, width: 440, display: "flex", flexDirection: "row-reverse", justifyContent: "space-between", opacity: k2 }}>
        {[C.khaki, C.green, C.blue, C.white, C.black].map((c, i) => (
          <div key={i} style={{ width: 70, height: 70, borderRadius: "50%", background: c, border: "4px solid #fff", transform: `scale(${pop(frame, 53.2 + i * 0.08, fps, 10)})` }} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1170,
          left: 540 - 330,
          width: 660,
          padding: "18px 0",
          textAlign: "center",
          borderRadius: 60,
          background: RED,
          direction: "rtl",
          fontFamily: "V34Black",
          fontSize: 50,
          color: "#fff",
          opacity: k2,
          transform: `scale(${0.8 + 0.2 * k2 + 0.03 * Math.sin(t * 8)})`,
          boxShadow: `0 0 30px ${RED}`,
        }}
      >
        کامنت کن و فالو کن
      </div>
    </AbsoluteFill>
  );
};

// ---------- main ----------
export const V34Edit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = camera(t);
  const cuts = TL.edl.map((e) => e.o).filter((o) => o > 0);
  const whip = cuts.map((w) => interpolate(t, [w - 0.08, w, w + 0.12], [0, 1, 0], clamp)).reduce((a, b) => a + b, 0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, filter: `contrast(1.08) saturate(1.15) brightness(1.02) blur(${whip * 5}px)` }}>
        {TL.edl.map((e, i) => {
          const from = Math.round(e.o * fps);
          const dur = Math.round(e.e * fps) - from;
          const rate = "rate" in e ? (e as { rate: number }).rate : 1;
          return (
            <Sequence key={i} from={from} durationInFrames={dur}>
              <OffthreadVideo
                src={staticFile("v34/clip.mp4")}
                muted
                startFrom={Math.round(e.src * fps)}
                playbackRate={rate}
                style={{ width: 1080, height: 1920, objectFit: "cover" }}
              />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <Count t={t} frame={frame} fps={fps} />
      <Years t={t} frame={frame} fps={fps} />
      <Swatches t={t} frame={frame} fps={fps} />
      <Top3 t={t} frame={frame} fps={fps} />
      <Price t={t} frame={frame} fps={fps} />
      <Montage t={t} frame={frame} fps={fps} />
      {t < 46.9 && <Captions t={t} frame={frame} fps={fps} />}
      <LogoBadge t={t} frame={frame} fps={fps} />
      <EndCard t={t} frame={frame} fps={fps} />
      <div style={{ position: "absolute", top: 0, left: 0, height: 7, width: `${(frame / V34_FRAMES) * 100}%`, background: RED, boxShadow: `0 0 12px ${RED}` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: whip * 0.15 }} />
    </AbsoluteFill>
  );
};
