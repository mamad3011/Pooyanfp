import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TL } from "./timeline";

export const V33_FPS = 30;
export const V33_FRAMES = Math.round(TL.end * V33_FPS);

// ---------- fonts ----------
const FONTS: [string, string][] = [
  ["V33Black", "fonts/Vazirmatn-Black.ttf"],
  ["V33Bold", "fonts/Vazirmatn-Bold.ttf"],
  ["V33Head", "fonts/Lalezar-Regular.ttf"],
  ["V33Wide", "fonts/Michroma-Regular.ttf"],
  ["V33Ital", "fonts/ChakraPetch-BoldItalic.ttf"],
];
const fontHandle = delayRender("v33 fonts");
Promise.all(
  FONTS.map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}') format('truetype')`).load().then((f) => document.fonts.add(f)),
  ),
)
  .then(() => continueRender(fontHandle))
  .catch(() => continueRender(fontHandle));

const RED = "#ff2b2b";
const GOLD = "#ffcf5a";
const sec = (f: number) => f / V33_FPS;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const isLatin = (s: string) => /^[A-Za-z0-9 .]+$/.test(s);

// ---------- camera: punches, pushes, shake ----------
type Punch = { t: number; amp: number; dur?: number };
const PUNCHES: Punch[] = [
  { t: 1.44, amp: 0.1 },
  { t: 2.46, amp: 0.16, dur: 1.1 },
  { t: 5.18, amp: 0.06 },
  { t: 9.53, amp: 0.1 },
  { t: 10.47, amp: 0.05 },
  { t: 11.51, amp: 0.05 },
  { t: 12.35, amp: 0.05 },
  { t: 38.09, amp: 0.1 },
  { t: 51.59, amp: 0.12, dur: 1.2 },
  // montage beat pulses (every second beat of the music)
  ...[18.59, 19.8, 20.99, 22.19, 23.39, 24.59, 25.79, 26.99, 28.19, 29.39, 30.59, 31.8, 32.99, 34.19, 35.39].map(
    (t) => ({ t, amp: 0.04, dur: 0.45 }),
  ),
];
const SHAKES = [2.46, 9.53, 32.99, 51.59];

const camera = (t: number) => {
  let s = 1.0;
  // slow push-ins on calm lines
  const pushes: [number, number, number][] = [
    [0, 1.44, 0.05],
    [3.62, 7.8, 0.06],
    [7.8, 9.5, 0.14],
    [13.75, 18.07, 0.08],
    [40.05, 44.2, 0.07],
    [53.0, 56.0, 0.08],
  ];
  for (const [a, b, amt] of pushes) {
    if (t >= a && t <= b + 0.4) s += amt * Math.min(1, Math.max(0, (t - a) / (b - a)));
  }
  for (const p of PUNCHES) {
    const d = p.dur ?? 0.6;
    if (t >= p.t && t < p.t + d) {
      const k = (t - p.t) / d;
      s += p.amp * (k < 0.15 ? k / 0.15 : Math.pow(1 - (k - 0.15) / 0.85, 2));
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

// ---------- small helpers ----------
const pop = (frame: number, startSec: number, fps: number, damping = 11) =>
  spring({ frame: frame - Math.round(startSec * fps), fps, config: { damping, stiffness: 180, mass: 0.6 } });

const outFade = (t: number, end: number, len = 0.25) => interpolate(t, [end - len, end], [1, 0], clamp);

const Glass: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: "linear-gradient(135deg, rgba(20,22,26,0.82), rgba(8,9,11,0.72))",
      border: "1.5px solid rgba(255,255,255,0.18)",
      borderRadius: 26,
      boxShadow: "0 18px 50px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
      backdropFilter: "blur(10px)",
      ...style,
    }}
  >
    {children}
  </div>
);

const outline = (px: number, c = "#000") =>
  [
    `${px}px 0 ${c}`,
    `-${px}px 0 ${c}`,
    `0 ${px}px ${c}`,
    `0 -${px}px ${c}`,
    `${px}px ${px}px ${c}`,
    `-${px}px ${px}px ${c}`,
    `${px}px -${px}px ${c}`,
    `-${px}px -${px}px ${c}`,
    `0 8px 24px rgba(0,0,0,0.6)`,
  ].join(",");

// ---------- icons ----------
const Bolt = () => (
  <svg width="54" height="54" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill={RED} /></svg>
);
const Crown: React.FC<{ size?: number; color?: string }> = ({ size = 54, color = GOLD }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 30 24">
    <path d="M2 20 L4 6 L10 12 L15 3 L20 12 L26 6 L28 20 Z" fill={color} stroke="#7a5200" strokeWidth="1" />
    <rect x="2" y="20" width="26" height="3" rx="1" fill={color} />
  </svg>
);
const Shield = () => (
  <svg width="50" height="54" viewBox="0 0 24 26">
    <path d="M12 1 22 5v7c0 7-5 11-10 13C7 23 2 19 2 12V5z" fill="#2f8cff" />
    <path d="M7 13l3.5 3.5L17 9" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </svg>
);
const Pin = () => (
  <svg width="40" height="52" viewBox="0 0 20 26">
    <path d="M10 0C4.5 0 0 4.4 0 9.8 0 17 10 26 10 26s10-9 10-16.2C20 4.4 15.5 0 10 0z" fill={RED} />
    <circle cx="10" cy="10" r="3.6" fill="#fff" />
  </svg>
);

// ---------- captions ----------
const Captions: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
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
              fontFamily: latin ? "V33Ital" : "V33Black",
              fontSize: latin ? 80 : 86,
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

// ---------- hook: "but Japan makes history" ----------
const Hook: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < 1.4 || t > 3.75) return null;
  const a = pop(frame, 1.44, fps, 12);
  const sun = pop(frame, 2.04, fps, 10);
  const b = pop(frame, 2.46, fps, 8);
  const o = outFade(t, 3.75, 0.2);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, rgba(0,0,0,0.0), rgba(0,0,0,0.45) 70%)" }} />
      <div
        style={{
          position: "absolute",
          left: 540 - 190,
          top: 250,
          width: 380,
          height: 380,
          borderRadius: "50%",
          background: "radial-gradient(circle, #ff3030 0%, #d60000 60%, rgba(214,0,0,0) 72%)",
          transform: `scale(${sun})`,
          opacity: 0.92 * sun,
          filter: "blur(1px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 300,
          width: "100%",
          textAlign: "center",
          direction: "rtl",
          fontFamily: "V33Head",
          fontSize: 120,
          color: "#fff",
          textShadow: outline(5),
          transform: `translateY(${(1 - a) * -60}px)`,
          opacity: a,
        }}
      >
        ولی ژاپن
      </div>
      <div
        style={{
          position: "absolute",
          top: 470,
          width: "100%",
          textAlign: "center",
          direction: "rtl",
          fontFamily: "V33Head",
          fontSize: 150,
          color: "#fff",
          textShadow: `${outline(6)}, 0 0 40px rgba(255,40,40,0.9)`,
          transform: `scale(${t < 2.46 ? 0 : 1.7 - 0.7 * b})`,
          opacity: t < 2.46 ? 0 : 1,
        }}
      >
        تاریخ می‌سازه
      </div>
    </AbsoluteFill>
  );
};

// ---------- location + stamp ----------
const Location: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < 4.3 || t > 9.6) return null;
  const k = pop(frame, 4.32, fps, 12);
  const st = pop(frame, 5.18, fps, 9);
  const o = outFade(t, 9.6, 0.3);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Glass
        style={{
          position: "absolute",
          top: 170,
          left: 540 - 300,
          width: 600,
          height: 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          transform: `translateY(${(1 - k) * -140}px)`,
          opacity: k,
        }}
      >
        <Pin />
        <span style={{ fontFamily: "V33Wide", fontSize: 40, color: "#fff", letterSpacing: 4 }}>AUTO LAND</span>
        <span style={{ fontFamily: "V33Bold", fontSize: 40, color: "rgba(255,255,255,0.75)", direction: "rtl" }}>یاسوج</span>
      </Glass>
      {t >= 5.18 && (
        <div
          style={{
            position: "absolute",
            top: 340,
            left: 540 - 250,
            width: 500,
            height: 150,
            border: `9px solid ${RED}`,
            borderRadius: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            background: "rgba(0,0,0,0.35)",
            transform: `rotate(-8deg) scale(${2.4 - 1.4 * st})`,
            opacity: Math.min(1, st * 1.4),
            boxShadow: "0 0 30px rgba(255,40,40,0.45)",
          }}
        >
          <div style={{ width: 62, height: 62, borderRadius: "50%", background: RED }} />
          <span style={{ fontFamily: "V33Black", fontSize: 64, color: RED, direction: "rtl", textShadow: "0 2px 0 rgba(0,0,0,0.5)" }}>
            سفارت ژاپن
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- power / authenticity / prestige chips ----------
const Chips: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < 10.4 || t > 14.2) return null;
  const items: [string, number, React.ReactNode][] = [
    ["قدرت", 10.47, <Bolt key="b" />],
    ["اصالت", 11.51, <Crown key="c" />],
    ["اعتبار", 12.35, <Shield key="s" />],
  ];
  const o = outFade(t, 14.2, 0.3);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {items.map(([w, ts, icon], i) => {
        if (t < ts) return null;
        const k = pop(frame, ts, fps, 11);
        return (
          <Glass
            key={w}
            style={{
              position: "absolute",
              top: 200 + i * 150,
              right: 70,
              width: 400,
              height: 126,
              display: "flex",
              flexDirection: "row-reverse",
              alignItems: "center",
              gap: 24,
              padding: "0 30px",
              transform: `translateX(${(1 - k) * 480}px)`,
              borderRight: `8px solid ${i === 0 ? RED : i === 1 ? GOLD : "#2f8cff"}`,
            }}
          >
            {icon}
            <span style={{ fontFamily: "V33Black", fontSize: 66, color: "#fff", direction: "rtl" }}>{w}</span>
          </Glass>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- montage car cards ----------
const CarCard: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  const c = TL.cars.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const k = pop(frame, c.s, fps, 13);
  const k2 = pop(frame, c.s + 0.25, fps, 13);
  const o = outFade(t, c.e, 0.2);
  const flash = interpolate(t, [c.s, c.s + 0.12, c.s + 0.35], [0, 0.55, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0) 40%)" }} />
      <div style={{ position: "absolute", left: 70, top: 1230, transform: `translateX(${(1 - k) * -700}px)` }}>
        <div style={{ fontFamily: "V33Wide", fontSize: 34, color: "rgba(255,255,255,0.72)", letterSpacing: 10 }}>{c.brand}</div>
        <div
          style={{
            fontFamily: "V33Ital",
            fontSize: c.model.length > 10 ? 96 : 124,
            color: "#fff",
            lineHeight: 1.05,
            textShadow: "0 6px 26px rgba(0,0,0,0.7)",
          }}
        >
          {c.model}
        </div>
        <div style={{ width: 160 + 380 * k, height: 6, background: RED, marginTop: 8, boxShadow: `0 0 18px ${RED}` }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 1470,
          padding: "10px 26px",
          borderRadius: 14,
          background: RED,
          fontFamily: "V33Black",
          fontSize: 46,
          color: "#fff",
          direction: "rtl",
          transform: `translateX(${(1 - k2) * -700}px)`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        }}
      >
        {c.spec}
      </div>
    </AbsoluteFill>
  );
};

// ---------- "giants" list ----------
const List: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < 44.9 || t > 51.45) return null;
  const o = outFade(t, 51.45, 0.25);
  const fa = ["۱", "۲", "۳", "۴", "۵"];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {TL.list.map(([name, ts], i) => {
        if (t < ts) return null;
        const k = pop(frame, ts, fps, 12);
        const latin = isLatin(name);
        const last = i === TL.list.length - 1;
        return (
          <Glass
            key={name}
            style={{
              position: "absolute",
              top: 190 + i * 118,
              right: 50,
              width: 600,
              height: 100,
              display: "flex",
              flexDirection: "row-reverse",
              alignItems: "center",
              gap: 22,
              padding: "0 26px",
              transform: `translateX(${(1 - k) * 700}px)`,
              border: last ? `2px solid ${GOLD}` : undefined,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 14,
                background: last ? GOLD : RED,
                color: last ? "#000" : "#fff",
                fontFamily: "V33Black",
                fontSize: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {fa[i]}
            </div>
            <span
              style={{
                fontFamily: latin ? "V33Ital" : "V33Black",
                fontSize: latin ? 50 : 52,
                color: last ? GOLD : "#fff",
                direction: latin ? "ltr" : "rtl",
                flex: 1,
                textAlign: "right",
              }}
            >
              {name}
            </span>
            {last && <Crown size={56} />}
          </Glass>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- the sultan ----------
const Sultan: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < 51.5 || t > 55.4) return null;
  const k = pop(frame, 51.59, fps, 8);
  const k2 = pop(frame, 53.71, fps, 12);
  const o = outFade(t, 55.4, 0.25);
  const glow = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,200,80,0.18), rgba(0,0,0,0) 45%)" }} />
      <div
        style={{
          position: "absolute",
          left: 540 - 110,
          top: 300,
          transform: `translateY(${(1 - k) * -420}px) rotate(${(1 - k) * -25}deg)`,
          filter: `drop-shadow(0 0 ${20 + 20 * glow}px rgba(255,200,80,0.9))`,
        }}
      >
        <Crown size={220} />
      </div>
      {t < 53.71 && (
        <div
          style={{
            position: "absolute",
            top: 520,
            width: "100%",
            textAlign: "center",
            direction: "rtl",
            fontFamily: "V33Head",
            fontSize: 110,
            color: GOLD,
            textShadow: `${outline(4)}, 0 0 30px rgba(255,200,80,0.6)`,
            transform: `scale(${0.6 + 0.4 * k})`,
            opacity: k,
          }}
        >
          سلطانِ نمایشگاه
        </div>
      )}
      {t >= 53.71 && (
        <div
          style={{
            position: "absolute",
            top: 520,
            width: "100%",
            textAlign: "center",
            fontFamily: "V33Ital",
            fontSize: 120,
            color: GOLD,
            textShadow: "0 6px 30px rgba(0,0,0,0.8)",
            transform: `scale(${0.6 + 0.4 * k2})`,
            opacity: k2,
          }}
        >
          LX 570
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- logo: shine sweep + corner badge ----------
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

const LogoBadge: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t > 55.6) return null;
  const k = pop(frame, 0.05, fps, 12);
  const o = outFade(t, 55.6, 0.3);
  const size = 168;
  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        top: 150,
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        opacity: 0.93 * o * k,
        transform: `scale(${0.6 + 0.4 * k})`,
        boxShadow: "0 8px 28px rgba(0,0,0,0.65), 0 0 0 2px rgba(255,255,255,0.25)",
      }}
    >
      <Img src={staticFile("v33/logo2.png")} style={{ width: "100%", height: "100%" }} />
      <Shine t={t} start={0.35} />
      <Shine t={t} start={18.1} />
      <Shine t={t} start={36.8} />
    </div>
  );
};

// ---------- montage title & end card ----------
const EndCard: React.FC<{ t: number; frame: number; fps: number }> = ({ t, frame, fps }) => {
  if (t < 55.4) return null;
  const k = pop(frame, 55.5, fps, 12);
  const k2 = pop(frame, 56.1, fps, 12);
  const dark = interpolate(t, [55.4, 55.9], [0, 0.82], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#050506", opacity: dark }} />
      <div
        style={{
          position: "absolute",
          left: 540 - 290,
          top: 300,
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
        <Shine t={t} start={55.9} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 920,
          width: "100%",
          textAlign: "center",
          direction: "rtl",
          fontFamily: "V33Head",
          fontSize: 104,
          color: "#fff",
          textShadow: outline(4),
          opacity: k2,
          transform: `translateY(${(1 - k2) * 40}px)`,
        }}
      >
        کدومش مال توئه؟
      </div>
      <div
        style={{
          position: "absolute",
          top: 1080,
          left: 540 - 330,
          width: 660,
          padding: "18px 0",
          textAlign: "center",
          borderRadius: 60,
          background: RED,
          direction: "rtl",
          fontFamily: "V33Black",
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
export const V33Edit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = sec(frame);
  const cam = camera(t);
  const whip = [7.8, 18.07, 36.7].map((w) => interpolate(t, [w - 0.12, w, w + 0.15], [0, 1, 0], clamp)).reduce((a, b) => a + b, 0);
  const progress = frame / V33_FRAMES;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`,
          filter: `contrast(1.1) saturate(1.18) brightness(1.03) blur(${whip * 6}px)`,
        }}
      >
        <OffthreadVideo
          src={staticFile("v33/clip.mp4")}
          muted
          endAt={V33_FRAMES + 2}
          style={{ width: 1080, height: 1920, objectFit: "cover" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <Hook t={t} frame={frame} fps={fps} />
      <Location t={t} frame={frame} fps={fps} />
      <Chips t={t} frame={frame} fps={fps} />
      <CarCard t={t} frame={frame} fps={fps} />
      <List t={t} frame={frame} fps={fps} />
      <Sultan t={t} frame={frame} fps={fps} />
      {t < 55.4 && <Captions t={t} frame={frame} fps={fps} />}
      <LogoBadge t={t} frame={frame} fps={fps} />
      <EndCard t={t} frame={frame} fps={fps} />
      <div style={{ position: "absolute", top: 0, left: 0, height: 7, width: `${progress * 100}%`, background: RED, boxShadow: `0 0 12px ${RED}` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: whip * 0.18 }} />
    </AbsoluteFill>
  );
};

// frames used for review stills
export const V33_LOOK = [20, 75, 90, 140, 175, 250, 330, 380, 470, 580, 700, 850, 1000, 1150, 1260, 1380, 1440, 1560, 1600, 1720];
export const V33Look: React.FC = () => {
  return <V33Edit />;
};
