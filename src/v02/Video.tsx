// شناسنامه‌ی ماشین · قسمت ۱: Bugatti Tourbillon (ریلز عمودی ۱۰۸۰×۱۹۲۰)
// Footage and stills: official Bugatti press kit (newsroom.bugatti.com) and Rimac (rimac-automobili.com), credited on screen.
// Numbers, gauges, spec card, the football pitch, the poll and captions are code. Every cue comes from src/v02/vo.json.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Easing, random } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import vo from "./vo.json";
import caps from "./captions.json";

export const V02_FPS = 30;
export const V02_FRAMES = Math.ceil(vo.total * V02_FPS);

// ---------- brand ----------
const C = { bg: "#07090c", white: "#f3f0ea", dim: "rgba(243,240,234,0.62)", blue: "#3d8bff", blueDeep: "#1452c8", line: "rgba(243,240,234,0.18)", red: "#ff4d3d" };
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ---------- timing ----------
const norm = (s: string) => s.replace(/[.،؛:؟…!«»"]/g, "");
const W = (n: number, word: string, k = 0) => {
  const ws = vo.words.filter((w) => w.line === n && norm(w.w) === norm(word));
  return ws[k] ? ws[k].s : vo.segs[n - 1].start;
};
const S = (n: number) => vo.segs[n - 1].start;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const ramp = (T: number, a: number, d = 0.35) => ease(clamp01((T - a) / d));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = (T: number, a: number, b: number, di = 0.25, d0 = 0.25) => Math.min(ramp(T, a, di), 1 - ease(clamp01((T - (b - d0)) / d0)));

// ---------- media ----------
/** a press-kit clip, cover-cropped into the vertical frame; plays from `from` (s) at `rate`; gentle push-in */
const Clip: React.FC<{ src: string; T: number; a: number; b: number; from?: number; rate?: number; x?: number; zoom?: [number, number]; freeze?: number }> = ({ src, T, a, b, from = 0, rate = 1, x = 50, zoom = [1.0, 1.08], freeze }) => {
  const k = clamp01((T - a) / Math.max(0.1, b - a));
  const z = lerp(zoom[0], zoom[1], k);
  return (
    <Sequence from={Math.round(a * V02_FPS)} durationInFrames={Math.max(1, Math.round((b - a) * V02_FPS) + 12)} layout="none">
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile(`v02/footage/${src}.mp4`)}
          startFrom={Math.round(from * V02_FPS)}
          playbackRate={freeze !== undefined ? 0.0001 : rate}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${x}% 50%`, transform: `scale(${z})`, filter: "contrast(1.06) saturate(0.95)" }}
        />
      </AbsoluteFill>
    </Sequence>
  );
};
const Still: React.FC<{ src: string; T: number; a: number; b: number; x?: number; zoom?: [number, number]; pan?: [number, number] }> = ({ src, T, a, b, x = 50, zoom = [1.04, 1.14], pan }) => {
  const k = clamp01((T - a) / Math.max(0.1, b - a));
  const px = pan ? lerp(pan[0], pan[1], Easing.inOut(Easing.quad)(k)) : x;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`v02/img/${src}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${px}% 50%`, transform: `scale(${lerp(zoom[0], zoom[1], k)})`, filter: "contrast(1.05)" }} />
    </AbsoluteFill>
  );
};
/** show children in [a,b) with a fast cross-cut (whip-in) */
const Shot: React.FC<{ T: number; a: number; b: number; children: React.ReactNode }> = ({ T, a, b, children }) => {
  if (T < a || T >= b) return null;
  const k = a <= 0 ? 1 : ramp(T, a, 0.22); // the very first frame never fades in (feed preview)
  return <AbsoluteFill style={{ opacity: lerp(0.2, 1, k), transform: `scale(${lerp(1.06, 1, k)})` }}>{children}</AbsoluteFill>;
};
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.75 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(7,9,12,${top}) 0%, rgba(7,9,12,0) 28%, rgba(7,9,12,0) 55%, rgba(7,9,12,${bottom}) 100%)` }} />
);
const Credit: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 40, bottom: 250, fontFamily: FONT_TEXT, fontSize: 22, color: "rgba(243,240,234,0.55)", direction: "ltr" }}>{text}</div>
);

// ---------- type ----------
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; k: number; y: number; sub?: string }> = ({ children, size = 220, color = C.white, k, y, sub }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: k, transform: `scale(${lerp(1.25, 1, k)})` }}>
    <div style={{ fontFamily: FONT_NUM, fontSize: size, lineHeight: 1, color, textShadow: "0 10px 50px rgba(0,0,0,0.75)" }}>{children}</div>
    {sub ? <div style={{ fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 46, color: C.white, marginTop: 6, direction: "rtl", textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>{sub}</div> : null}
  </div>
);
const Pill: React.FC<{ children: React.ReactNode; k: number; top: number; color?: string }> = ({ children, k, top, color = C.blue }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
    <div style={{ direction: "rtl", fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 44, color: C.white, background: "rgba(7,9,12,0.72)", border: `2px solid ${color}`, borderRadius: 18, padding: "14px 30px" }}>{children}</div>
  </div>
);
const LockIcon: React.FC<{ open: number; size?: number; color?: string }> = ({ open, size = 120, color = C.white }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
    <path d={`M28 52 V34 a22 22 0 0 1 44 0 V${lerp(52, 30, open)}`} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" transform={`translate(${open * 18} ${-open * 10})`} />
    <rect x="16" y="50" width="68" height="58" rx="12" fill={color} />
    <circle cx="50" cy="76" r="8" fill={C.bg} />
  </svg>
);
const KeyIcon: React.FC<{ turn: number }> = ({ turn }) => (
  <svg width={210} height={110} viewBox="0 0 210 110" style={{ transform: `rotate(${turn * 90}deg)` }}>
    <circle cx="45" cy="55" r="34" fill="none" stroke={C.white} strokeWidth="10" />
    <path d="M79 55 H195 M160 55 v24 M182 55 v18" stroke={C.white} strokeWidth="10" strokeLinecap="round" />
  </svg>
);

// ---------- captions (word by word, y ≈ 1330) ----------
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const c = caps.find((x) => T >= x.s - 0.05 && T < x.e + 0.1);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1300, display: "flex", justifyContent: "center" }}>
      <div style={{ direction: "rtl", textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 60, lineHeight: 1.45, color: C.white, background: "rgba(7,9,12,0.55)", padding: "10px 26px", borderRadius: 20 }}>
        {c.words.map((w, i) => {
          const on = T >= w.s - 0.04;
          const now = T >= w.s - 0.04 && T < w.e + 0.08;
          return (
            <span key={i} style={{ color: w.kw ? C.blue : C.white, opacity: on ? 1 : 0.38, display: "inline-block", transform: now ? "scale(1.08)" : "none", marginLeft: 14 }}>
              {w.w.replace(/\*/g, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- spec card (complete and still for 3 s, for screenshots) ----------
const SPEC: [string, string, boolean?][] = [
  ["موتور", "V16 تنفس طبیعی ۸٫۳ لیتر · Cosworth · ۹۰۰۰ دور"],
  ["قدرت", "۱۰۰۰ + ۸۰۰ (۳ موتور برقی) = ۱۸۰۰ اسب (PS)", true],
  ["گشتاور مجموع", "۲۳۰۰ نیوتون‌متر"],
  ["صفر تا صد", "زیر ۲ ثانیه · صفر تا ۴۰۰: زیر ۲۵ ث *", true],
  ["حداکثر سرعت", "۳۸۰ · با کلید سرعت ۴۴۵ km/h", true],
  ["وزن", "۱۹۹۵ کیلو · فقط موتور ۲۵۲ کیلو"],
  ["برقی خالص", "حدود ۶۰ کیلومتر"],
  ["تیراژ و قیمت", "۲۵۰ دستگاه · ۳٫۸ میلیون یورو"],
];
const SpecCard: React.FC<{ T: number; a: number; b: number }> = ({ T, a, b }) => {
  const o = inOut(T, a, b, 0.3, 0.3);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 250, opacity: o, transform: `translateY(${(1 - ramp(T, a, 0.4)) * 40}px)`, direction: "rtl", background: "rgba(10,13,18,0.82)", border: `1.5px solid ${C.line}`, borderRadius: 34, padding: "34px 40px 26px", backdropFilter: "blur(10px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 46, color: C.white }}>شناسنامه‌ی Tourbillon</div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 24, color: C.blue, letterSpacing: "0.08em" }}>BUGATTI</div>
      </div>
      {SPEC.map(([k, v, hot], i) => {
        const r = ramp(T, a + 0.25 + i * 0.42, 0.3);
        return (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 20, padding: "15px 0", borderTop: `1px solid ${C.line}`, opacity: r, transform: `translateX(${(1 - r) * -30}px)` }}>
            <div style={{ fontFamily: FONT_TEXT, fontWeight: 600, fontSize: 32, color: C.dim, whiteSpace: "nowrap" }}>{k}</div>
            <div style={{ fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 33, color: hot ? C.blue : C.white, textAlign: "left", direction: "rtl" }}>{v}</div>
          </div>
        );
      })}
      <div style={{ fontFamily: FONT_TEXT, fontSize: 22, color: C.dim, marginTop: 8 }}>* ادعای سازنده · منبع: Bugatti</div>
    </div>
  );
};

// ---------- football pitch (top-down, vertical) ----------
const Pitch: React.FC<{ T: number; a: number }> = ({ T, a }) => {
  const W0 = 600, H0 = 900, x0 = (1080 - W0) / 2, y0 = 300;
  const t = T - a;
  const run = (start: number) => clamp01((T - start) / 1.0);
  const r1 = run(W(4, "هر")), r2 = run(W(4, "هر", 1));
  const p = r2 > 0 ? r2 : r1;
  const len = (124 / 105) * H0 * p; // 124 m in 1 s against a 105 m pitch
  const sec = p;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="trail" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={C.blue} stopOpacity="0" />
            <stop offset="1" stopColor={C.blue} stopOpacity="1" />
          </linearGradient>
        </defs>
        <g opacity={ramp(T, a, 0.4)}>
          <rect x={x0} y={y0} width={W0} height={H0} rx="6" fill="rgba(40,120,70,0.22)" stroke="rgba(243,240,234,0.7)" strokeWidth="4" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={x0} y={y0 + (i * H0) / 8} width={W0} height={H0 / 16} fill="rgba(255,255,255,0.03)" />
          ))}
          <line x1={x0} y1={y0 + H0 / 2} x2={x0 + W0} y2={y0 + H0 / 2} stroke="rgba(243,240,234,0.7)" strokeWidth="4" />
          <circle cx={540} cy={y0 + H0 / 2} r="80" fill="none" stroke="rgba(243,240,234,0.7)" strokeWidth="4" />
          <rect x={540 - 170} y={y0} width="340" height="140" fill="none" stroke="rgba(243,240,234,0.7)" strokeWidth="4" />
          <rect x={540 - 170} y={y0 + H0 - 140} width="340" height="140" fill="none" stroke="rgba(243,240,234,0.7)" strokeWidth="4" />
        </g>
        {p > 0 ? (
          <>
            <rect x={540 - 9} y={y0 + H0 - len} width="18" height={len} fill="url(#trail)" rx="9" />
            <circle cx={540} cy={y0 + H0 - len} r="20" fill={C.white} style={{ filter: `drop-shadow(0 0 18px ${C.blue})` }} />
          </>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: x0 + W0 + 16, top: y0 + H0 / 2 - 40, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 30, color: C.dim, direction: "rtl", opacity: ramp(T, a + 0.4, 0.4) }}>
        ۱۰۵
        <br />
        متر
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: FONT_NUM, fontSize: 120, color: C.white, opacity: ramp(T, W(4, "هر"), 0.2) }}>
        {fa(sec.toFixed(2))} <span style={{ fontSize: 60, fontFamily: FONT_TEXT, fontWeight: 700 }}>ثانیه</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1220, textAlign: "center", opacity: ramp(T, W(4, "صد"), 0.3) }}>
        <span style={{ fontFamily: FONT_NUM, fontSize: 64, color: C.blue }}>{fa(Math.round(124 * Math.max(r1 > 0 && r2 === 0 ? r1 : 1, 0)))}</span>
        <span style={{ fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: C.white }}> متر در ثانیه</span>
      </div>
      {t < 0 ? null : null}
    </AbsoluteFill>
  );
};

// ---------- clockwork gears (watch layer over the dial) ----------
const Gear: React.FC<{ r: number; teeth: number; x: number; y: number; rot: number; o: number }> = ({ r, teeth, x, y, rot, o }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.86 : r;
    pts.push(`${x + rr * Math.cos(a + rot)},${y + rr * Math.sin(a + rot)}`);
  }
  return (
    <g opacity={o}>
      <polygon points={pts.join(" ")} fill="none" stroke="rgba(243,240,234,0.85)" strokeWidth="3" />
      <circle cx={x} cy={y} r={r * 0.25} fill="none" stroke="rgba(243,240,234,0.85)" strokeWidth="3" />
    </g>
  );
};

// ---------- the film ----------
export const V02Video: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent, times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V02_FPS;
  const t1 = W(1, "ولی"), t2 = S(2), t3 = S(3), tKey = W(3, "کنار"), tZero = W(3, "صفر"), t4 = S(4), t5 = S(5), tBehind = W(5, "پشت");
  const t6 = S(6), t600 = W(6, "ششصد"), tScreen = W(6, "صفحه‌نمایشش"), tBec = W(6, "چون"), t7 = S(7), tNev = W(7, "حدود"), tYani = W(7, "یعنی"), tAsk = W(7, "شما");
  const t8 = S(8);
  const END = vo.total;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* 1 · hook */}
      <Shot T={T} a={0} b={t1}>
        <Clip src="d-front" T={T} a={0} b={t1} from={0} rate={0.68} zoom={[1.0, 1.1]} />
        <Shade top={0.35} bottom={0.6} />
        <Big k={1} y={330} sub="اسب بخار">
          {fa(Math.round(lerp(900, 1800, ease(clamp01((T - W(1, "هزار") + 0.1) / 0.9)))))}
        </Big>
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={t1} b={t2}>
        <Clip src="cluster" T={T} a={t1} b={t2} from={14.2} rate={0.35} zoom={[1.0, 1.08]} />
        <Shade />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,9,12,0) 36%, rgba(7,9,12,0.8) 42%, rgba(7,9,12,0.8) 55%, rgba(7,9,12,0) 60%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: ramp(T, W(1, "سیصد") - 0.1, 0.25) }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 170, color: C.white, textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>{fa(380)}</div>
          <div style={{ transform: `scale(${lerp(1.6, 1, ramp(T, W(1, "قفله") - 0.1, 0.25))})`, opacity: ramp(T, W(1, "قفله") - 0.1, 0.2) }}>
            <LockIcon open={0} size={130} color={C.red} />
          </div>
        </div>
        <Credit text="© Bugatti" />
      </Shot>
      {/* 2 · the second key */}
      <Shot T={T} a={t2} b={t3}>
        <Clip src="cluster" T={T} a={t2} b={t3} from={15.0} rate={2.15} zoom={[1.0, 1.1]} />
        <Shade />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,9,12,0) 36%, rgba(7,9,12,0.8) 42%, rgba(7,9,12,0.8) 55%, rgba(7,9,12,0) 60%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
          <div style={{ opacity: 1 - ramp(T, W(2, "چهارصد") - 0.2, 0.2) }}>
            <KeyIcon turn={ramp(T, W(2, "بزنی") - 0.1, 0.35)} />
          </div>
          <div style={{ opacity: 1 - ramp(T, W(2, "چهارصد") - 0.2, 0.2) }}>
            <LockIcon open={ramp(T, W(2, "باز") - 0.1, 0.35)} size={110} color={ramp(T, W(2, "باز"), 0.2) > 0.5 ? C.blue : C.red} />
          </div>
        </div>
        <Big k={ramp(T, W(2, "چهارصد") - 0.1, 0.25)} y={790} size={170} color={C.blue} sub="کیلومتر بر ساعت">
          {fa(445)}
        </Big>
        <Credit text="© Bugatti" />
      </Shot>
      {/* 3 · engine, motors, launch (spec card on top) */}
      <Shot T={T} a={t3} b={tKey}>
        <Clip src="engine" T={T} a={t3} b={tKey} from={0} rate={1} x={55} zoom={[1.0, 1.1]} />
        <Shade />
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={tKey} b={tZero}>
        <Clip src="chassis" T={T} a={tKey} b={tZero} from={3} rate={1} x={52} zoom={[1.0, 1.06]} />
        <Shade />
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={tZero} b={t4}>
        <Clip src="s-chase" T={T} a={tZero} b={t4} from={0} rate={1} x={55} zoom={[1.0, 1.06]} />
        <Shade />
        <Credit text="© Bugatti" />
      </Shot>
      <SpecCard T={T} a={t3 + 0.2} b={t4 + 0.6} />
      {/* 4 · 124 m every second */}
      <Shot T={T} a={t4} b={t5}>
        <Clip src="s-aerial" T={T} a={t4} b={t5} from={0} rate={0.33} x={50} zoom={[1.0, 1.08]} />
        <AbsoluteFill style={{ background: "rgba(7,9,12,0.62)" }} />
        <Pitch T={T} a={t4} />
        <Credit text="© Bugatti" />
      </Shot>
      {/* 5 · behind the wheel */}
      <Shot T={T} a={t5} b={t5 + 1.15}>
        <Clip src="d-engine" T={T} a={t5} b={t5 + 1.15} from={0} rate={0.76} x={50} zoom={[1.0, 1.06]} />
        <Shade />
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={t5 + 1.15} b={tBehind}>
        <Clip src="d-cockpit" T={T} a={t5 + 1.15} b={tBehind} from={0} rate={1} x={40} zoom={[1.0, 1.06]} />
        <Shade />
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={tBehind} b={t6}>
        <Clip src="d-wheel" T={T} a={tBehind} b={t6} from={0} rate={0.8} x={50} zoom={[1.0, 1.06]} />
        <Shade />
        <Credit text="© Bugatti" />
      </Shot>
      {/* 6 · the watch */}
      <Shot T={T} a={t6} b={t600}>
        <Clip src="wheel" T={T} a={t6} b={t600} from={3} rate={0.8} x={50} zoom={[1.12, 1.26]} />
        <Shade />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {(() => {
            const o = ramp(T, W(6, "مکانیزم"), 0.5) * 0.45;
            const rot = (T - t6) * 0.9;
            return (
              <>
                <Gear r={170} teeth={24} x={300} y={560} rot={rot} o={o} />
                <Gear r={110} teeth={16} x={560} y={480} rot={-rot * 1.5} o={o} />
                <Gear r={80} teeth={12} x={720} y={640} rot={rot * 2.1} o={o} />
                <Gear r={60} teeth={10} x={470} y={700} rot={-rot * 2.8} o={o} />
              </>
            );
          })()}
        </svg>
        <Pill k={ramp(T, W(6, "توربیون") - 0.1, 0.3)} top={1160}>
          توربیون = مکانیزم ساعت مچی
        </Pill>
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={t600} b={tScreen}>
        <Clip src="cluster" T={T} a={t600} b={tScreen} from={1} rate={2.4} zoom={[1.0, 1.08]} />
        <Shade />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,9,12,0) 36%, rgba(7,9,12,0.8) 42%, rgba(7,9,12,0.8) 55%, rgba(7,9,12,0) 60%)" }} />
        <Big k={ramp(T, t600 - 0.1, 0.3)} y={790} size={170} sub="قطعه در صفحه‌آمپر">
          +{fa(Math.round(600 * ease(clamp01((T - t600) / 0.8))))}
        </Big>
        <Pill k={ramp(T, W(6, "سوئیسی") - 0.4, 0.3)} top={130}>
          تیتانیوم · سنگ قیمتی · ساعت‌سازهای سوئیسی
        </Pill>
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={tScreen} b={tBec}>
        <Clip src="int" T={T} a={tScreen} b={tBec} from={8.5} rate={1} x={48} zoom={[1.1, 1.2]} />
        <Shade />
        {(() => {
          const hide = ramp(T, W(6, "قایم") - 0.2, 0.6);
          return (
            <div style={{ position: "absolute", left: 300, top: 380, width: 480, height: 300, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: hide * 290, height: 280, borderRadius: 20, background: "linear-gradient(160deg,#1c2533,#0b0f15)", border: `2px solid ${C.blue}`, boxShadow: `0 0 40px rgba(61,139,255,0.5)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 34, color: C.white, direction: "rtl" }}>صفحه‌نمایش جمع‌شونده</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: C.white, opacity: 0.6, borderRadius: 4 }} />
            </div>
          );
        })()}
        <div style={{ position: "absolute", left: 300, top: 700, width: 480, textAlign: "center", fontFamily: FONT_TEXT, fontSize: 30, color: C.white, opacity: 0.75 }}>طرح گرافیکی</div>
        <Credit text="© Bugatti" />
      </Shot>
      <Shot T={T} a={tBec} b={t7}>
        <Clip src="d-rear" T={T} a={tBec} b={t7} from={0} rate={0.75} x={50} zoom={[1.0, 1.08]} />
        <Shade />
        <div style={{ position: "absolute", left: 60, right: 60, top: 300, direction: "rtl", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 62, color: C.white, opacity: ramp(T, W(6, "صفحه‌نمایش", 0) > tBec ? W(6, "صفحه‌نمایش") : W(6, "کهنه") - 0.6, 0.3), textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>صفحه‌نمایش کهنه می‌شه</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 130, color: C.blue, marginTop: 10, opacity: ramp(T, W(6, "ساعت", 1) - 0.1, 0.3), transform: `scale(${lerp(1.3, 1, ramp(T, W(6, "ساعت", 1) - 0.1, 0.3))})`, textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>ساعت نه.</div>
        </div>
        <Credit text="© Bugatti" />
      </Shot>
      {/* 7 · same company, deliberate choice, question */}
      <Shot T={T} a={t7} b={tNev}>
        <Still src="nev-side" T={T} a={t7} b={tNev} x={40} zoom={[1.08, 1.2]} />
        <AbsoluteFill style={{ background: `rgba(7,9,12,${0.8 - 0.45 * ramp(T, W(7, "ریماک") - 0.2, 0.4)})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", direction: "ltr" }}>
          <div style={{ fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 84, letterSpacing: "0.12em", color: C.white, opacity: ramp(T, W(7, "همین") - 0.1, 0.3) }}>BUGATTI RIMAC</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 120, marginTop: 30, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 44, color: C.dim }}>
            <span style={{ opacity: ramp(T, W(7, "شرکت"), 0.3) }}>Bugatti</span>
            <span style={{ color: C.blue, opacity: ramp(T, W(7, "ریماک") - 0.1, 0.3) }}>Rimac Nevera</span>
          </div>
        </div>
        <Credit text="© Rimac Automobili" />
      </Shot>
      <Shot T={T} a={tNev} b={tYani}>
        <Still src="nev-int" T={T} a={tNev} b={tYani} x={35} zoom={[1.05, 1.15]} />
        <Shade />
        <Big k={ramp(T, W(7, "هزار") - 0.1, 0.3)} y={300} sub="اسب (PS) · تمام‌برقی">
          {fa(1900)}
        </Big>
        <Credit text="© Rimac Automobili" />
      </Shot>
      <Shot T={T} a={tYani} b={tAsk}>
        {(() => {
          const deliberate = ramp(T, W(7, "عمداً") - 0.1, 0.4);
          return (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 960, overflow: "hidden", opacity: lerp(1, 0.35, deliberate) }}>
                <Still src="nev-int" T={T} a={tYani} b={tAsk} x={30} zoom={[1.15, 1.2]} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 52, color: C.white, direction: "rtl", textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>نورا: صفحه‌نمایش · بی‌موتور</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 960, overflow: "hidden", borderTop: `4px solid ${deliberate > 0.5 ? C.blue : C.line}` }}>
                <Clip src="cluster" T={T} a={tYani} b={tAsk} from={20} rate={0.5} zoom={[1.12, 1.2]} />
                <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 52, color: C.white, direction: "rtl", textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
                  توربیون: <span style={{ color: C.blue }}>عمداً</span> V16 و عقربه
                </div>
              </div>
            </>
          );
        })()}
      </Shot>
      <Shot T={T} a={tAsk} b={t8}>
        <Clip src="d-side" T={T} a={tAsk} b={t8} from={0} rate={0.9} x={50} zoom={[1.0, 1.06]} />
        <AbsoluteFill style={{ background: "rgba(7,9,12,0.55)" }} />
        <div style={{ position: "absolute", left: 90, right: 90, top: 380, direction: "rtl" }}>
          <div style={{ fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 58, color: C.white, textAlign: "center", marginBottom: 40 }}>شما کدوم رو برمی‌دارید؟</div>
          {[
            ["۱۶ سیلندر و عقربه", C.blue],
            ["تمام‌برقی و صفحه‌نمایش", C.white],
          ].map(([l, col], i) => {
            const k = ramp(T, tAsk + 0.15 + i * 0.25, 0.3);
            return (
              <div key={i} style={{ marginTop: 26, padding: "30px 36px", borderRadius: 26, background: "rgba(7,9,12,0.8)", border: `3px solid ${col}`, fontFamily: FONT_TEXT, fontWeight: 800, fontSize: 50, color: C.white, opacity: k, transform: `translateX(${(1 - k) * (i ? -60 : 60)}px)` }}>
                {i === 0 ? "🅰" : "🅱"} {l}
              </div>
            );
          })}
          <div style={{ fontFamily: FONT_TEXT, fontSize: 34, color: C.dim, textAlign: "center", marginTop: 36, opacity: ramp(T, tAsk + 0.8, 0.3) }}>تو کامنت بنویس</div>
        </div>
        <Credit text="© Bugatti" />
      </Shot>
      {/* 8 · loop back to the hook */}
      <Shot T={T} a={t8} b={END + 1}>
        <Clip src="d-doors" T={T} a={t8} b={END} from={0} rate={1} zoom={[1.08, 1.0]} />
        <Shade />
        <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: ramp(T, W(8, "کلید") - 0.1, 0.3) }}>
          <KeyIcon turn={1 - ramp(T, W(8, "کلید"), 0.5)} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: C.dim, direction: "rtl", opacity: ramp(T, W(8, "نذارید"), 0.4) }}>شناسنامه‌ی ماشین · قسمت ۱</div>
        <Credit text="© Bugatti" />
      </Shot>

      {/* series tag + captions on top of everything */}
      <div style={{ position: "absolute", right: 50, top: 90, direction: "rtl", fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 30, color: C.white, background: "rgba(7,9,12,0.55)", border: `1.5px solid ${C.line}`, borderRadius: 14, padding: "8px 18px" }}>
        شناسنامه‌ی ماشین <span style={{ color: C.blue }}>۰۱</span>
      </div>
      <Captions T={T} />
      {silent || times ? null : <Audio src={staticFile("v02/vo.wav")} />}
      {/* tiny film-dust so still frames never look frozen */}
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: random(`x${i}`) * 1080, top: ((random(`y${i}`) * 1920 - T * (20 + i * 6)) % 1920 + 1920) % 1920, width: 3, height: 3, borderRadius: 3, background: "rgba(243,240,234,0.25)" }} />
      ))}
    </AbsoluteFill>
  );
};
export const V02Silent: React.FC = () => <V02Video silent />;
