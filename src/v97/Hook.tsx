// V97 · Afshin overtrading reel — premium editorial edit (refs: PiP + footage + bilingual keyword, dark room grade).
// Sample = the hook, 0 → 17.4 s of the original take. All times are seconds in the original audio (whisper word times).
import React from "react";
import {
  AbsoluteFill, Html5Audio, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame,
} from "remotion";

const FPS = 30, W = 1080, H = 1920;
export const V97_FPS = FPS;
export const V97_HOOK_FRAMES = Math.round(17.4 * FPS);

// ── fonts ──────────────────────────────────────────────────────────────────────────────────────────────
const FA = "V97Vazir", FA_B = "V97VazirBlack", SERIF = "V97Serif", UI = "V97Inter";
const fontHandle = delayRender("v97 fonts");
Promise.all(
  ([
    [FA, "fonts/Vazirmatn-Bold.ttf"], [FA_B, "fonts/Vazirmatn-Black.ttf"],
    [SERIF, "fonts/InstrumentSerif-Italic.ttf"], [UI, "fonts/Inter.ttf"],
  ] as const).map(([f, file]) => new FontFace(f, `url('${staticFile(file)}')`).load().then((x) => document.fonts.add(x))),
).then(() => continueRender(fontHandle)).catch((e) => { console.error(e); continueRender(fontHandle); });

// ── helpers ────────────────────────────────────────────────────────────────────────────────────────────
const RED = "#FF3B4E", INK = "#0B0D12";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeIO = (x: number) => { const t = clamp(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const useT = () => useCurrentFrame() / FPS;

// ── timeline (seconds) ─────────────────────────────────────────────────────────────────────────────────
// speaker box: 0 = full frame, 1 = corner PiP
const PIP: [number, number][] = [[0, 0], [2.62, 0], [3.02, 1], [11.28, 1], [11.62, 0], [14.5, 0], [14.9, 1], [99, 1]];
const pipAt = (t: number) => {
  for (let i = 0; i < PIP.length - 1; i++) {
    const [t0, v0] = PIP[i], [t1, v1] = PIP[i + 1];
    if (t <= t1) return v0 === v1 ? v0 : lerp(v0, v1, easeIO((t - t0) / (t1 - t0)));
  }
  return 1;
};

type Wd = { w: string; t: number; k?: boolean };
type Phrase = { a: number; b: number; words: Wd[]; en?: [string, string]; enAt?: number };
// en = [plain part, red accent part]
const PHRASES: Phrase[] = [
  { a: 0.0, b: 2.66, words: [{ w: "تا", t: 0 }, { w: "حالا", t: 0.6 }, { w: "شده", t: 0.84 }, { w: "این", t: 1.1 }, { w: "سؤال", t: 1.26 }, { w: "رو", t: 1.46 }, { w: "از", t: 1.64 }, { w: "خودت", t: 1.82 }, { w: "بپرسی؟", t: 2.16 }] },
  { a: 2.72, b: 4.74, words: [{ w: "که", t: 2.72 }, { w: "من", t: 3.0 }, { w: "وقتی", t: 3.12 }, { w: "اوورترید", t: 3.58, k: true }, { w: "می‌کنم", t: 4.28 }], en: ["Over", "trading."], enAt: 3.58 },
  { a: 4.82, b: 8.36, words: [{ w: "به‌واسطه‌ی", t: 4.82 }, { w: "ضررهایی", t: 5.62, k: true }, { w: "که", t: 6.42 }, { w: "از", t: 6.52 }, { w: "اوورترید", t: 6.72 }, { w: "دریافت", t: 7.4 }, { w: "می‌کنم", t: 7.96 }], en: ["", "Losses."], enAt: 5.62 },
  { a: 8.44, b: 11.42, words: [{ w: "درد", t: 8.44, k: true }, { w: "و", t: 8.86, k: true }, { w: "رنج", t: 9.05, k: true }, { w: "زیادی", t: 9.6 }, { w: "به", t: 10.12 }, { w: "خودم", t: 10.26 }, { w: "تحمیل", t: 10.58 }, { w: "می‌کنم", t: 11.08 }], en: ["So much ", "pain."], enAt: 8.6 },
  { a: 11.54, b: 14.86, words: [{ w: "پس", t: 11.54 }, { w: "چرا", t: 11.94, k: true }, { w: "ذهن", t: 12.14 }, { w: "من", t: 12.56 }, { w: "حاضره", t: 12.74 }, { w: "این", t: 13.24 }, { w: "درد", t: 13.54 }, { w: "و", t: 13.8 }, { w: "رنج", t: 13.92 }, { w: "رو", t: 14.18 }, { w: "بپذیره", t: 14.32 }] },
  { a: 14.92, b: 17.36, words: [{ w: "و", t: 14.92 }, { w: "اوورترید", t: 15.38 }, { w: "رو", t: 16.14 }, { w: "رها", t: 16.28, k: true }, { w: "نکنه؟", t: 16.55, k: true }], en: ["can’t let ", "go."], enAt: 16.28 },
];

// ── layers ─────────────────────────────────────────────────────────────────────────────────────────────
// footage: [start, end, file, grade, kenBurns from→to (scale), focus x (0..1 of the 16:9 clip)]
const CLIPS: { a: number; b: number; src: string; filter: string; z0: number; z1: number; fx: number; fy: number }[] = [
  { a: 2.62, b: 4.9, src: "v97/footage/s01a.mp4", filter: "brightness(0.78) contrast(1.12) saturate(0.85)", z0: 1.08, z1: 1.22, fx: 0.62, fy: 0.42 },
  { a: 4.74, b: 8.5, src: "v97/footage/s02a.mp4", filter: "brightness(0.42) contrast(1.1) saturate(0.7) blur(3px)", z0: 1.15, z1: 1.3, fx: 0.7, fy: 0.5 },
  { a: 8.36, b: 11.7, src: "v97/footage/s03a.mp4", filter: "grayscale(1) brightness(0.8) contrast(1.25)", z0: 1.05, z1: 1.16, fx: 0.5, fy: 0.38 },
];

const Footage: React.FC = () => {
  const t = useT();
  return (
    <>
      {CLIPS.map((c, i) => {
        if (t < c.a - 0.05 || t > c.b + 0.05) return null;
        const fadeIn = clamp((t - c.a) / 0.18), fadeOut = clamp((c.b - t) / 0.18);
        const z = lerp(c.z0, c.z1, clamp((t - c.a) / (c.b - c.a)));
        // a 16:9 clip shown full-height in a 9:16 frame: width = H*16/9
        const cw = H * (16 / 9) * z, ch = H * z;
        const left = clamp(W / 2 - cw * c.fx, W - cw, 0), top = clamp(H / 2 - ch * c.fy, H - ch, 0);
        return (
          <Sequence key={i} from={Math.round(c.a * FPS) - 2} layout="none">
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: Math.min(fadeIn, fadeOut) }}>
              <OffthreadVideo src={staticFile(c.src)} muted style={{ position: "absolute", left, top, width: cw, height: ch, maxWidth: "none", filter: c.filter }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,6,10,0.55) 0%, rgba(5,6,10,0.05) 30%, rgba(5,6,10,0.1) 55%, rgba(5,6,10,0.85) 100%)" }} />
            </div>
          </Sequence>
        );
      })}
    </>
  );
};

// code-made backdrop for the loop diagram (no footage reused)
const Backdrop: React.FC = () => {
  const t = useT();
  const o = clamp((t - 14.5) / 0.4);
  if (o <= 0) return null;
  const drift = (t - 14.5) * 14;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, background: `radial-gradient(70% 45% at 50% 44%, #23202c 0%, #0d0e14 60%, #07080b 100%)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.16 }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <line key={"h" + i} x1={0} x2={W} y1={((i * 90 + drift) % (H + 90)) - 45} y2={((i * 90 + drift) % (H + 90)) - 45} stroke="#ffffff" strokeWidth={1} />
        ))}
        {Array.from({ length: 13 }).map((_, i) => <line key={"v" + i} y1={0} y2={H} x1={i * 90} x2={i * 90} stroke="#ffffff" strokeWidth={1} />)}
      </svg>
    </div>
  );
};

// speaker: full frame ↔ corner PiP. The face window when small = REG (in source pixels).
const BOX = { x: 692, y: 190, w: 340, h: 432, r: 36 };
const REG = { x: 175, y: 230, w: 730, h: 927 }; // same aspect as BOX
const Speaker: React.FC<{ fg?: boolean }> = ({ fg }) => {
  const t = useT();
  const p = pipAt(t);
  // slow push while full (camera breathing), punch-in on «چرا»
  const push = 1 + 0.045 * clamp(t / 2.6) + (t > 11.5 && t < 14.6 ? 0.07 * easeOut((t - 11.9) / 0.35) : 0);
  const bx = lerp(0, BOX.x, p), by = lerp(0, BOX.y, p), bw = lerp(W, BOX.w, p), bh = lerp(H, BOX.h, p), br = lerp(0, BOX.r, p);
  const s1 = BOX.w / REG.w;
  const s = lerp(push, s1, p);
  // anchor: full → scale around face point (540, 620); small → region origin
  const fx = 540, fy = 620;
  const vxFull = fx - fx * push, vyFull = fy - fy * push;
  const vx = lerp(vxFull, -REG.x * s1, p), vy = lerp(vyFull, -REG.y * s1, p);
  const glow = clamp(p * 1.4);
  const src = fg ? "v97/fg.webm" : "v97/base.mp4";
  return (
    <div style={{
      position: "absolute", left: bx, top: by, width: bw, height: bh, borderRadius: br, overflow: "hidden",
      boxShadow: fg ? undefined : `0 0 0 ${2 * glow}px rgba(255,255,255,${0.32 * glow}), 0 0 ${60 * glow}px rgba(255,59,78,${0.28 * glow}), 0 30px 80px rgba(0,0,0,${0.6 * glow})`,
    }}>
      <OffthreadVideo src={staticFile(src)} muted transparent={fg} style={{ position: "absolute", left: vx, top: vy, width: W * s, height: H * s, maxWidth: "none" }} />
      {!fg && p > 0.02 && (
        <div style={{ position: "absolute", left: 16, top: 16, opacity: glow, padding: "6px 14px", borderRadius: 30, background: "rgba(10,10,14,0.62)", border: "1px solid rgba(255,255,255,0.18)", fontFamily: UI, fontWeight: 600, fontSize: 18, letterSpacing: 3, color: "#fff" }}>
          <span style={{ color: RED }}>●</span> LIVE
        </div>
      )}
    </div>
  );
};

// big type behind the head (needs the fg layer on top)
const BehindHead: React.FC = () => {
  const t = useT();
  const a = easeOut((t - 0.12) / 0.5) * clamp((2.6 - t) / 0.2);
  const b = easeOut((t - 11.94) / 0.3) * clamp((14.45 - t) / 0.2);
  return (
    <>
      {a > 0 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 360, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${1 + 0.02 * t})`, filter: `blur(${(1 - a) * 14}px)` }}>
          <div style={{ fontFamily: SERIF, fontSize: 205, lineHeight: 1, color: "#F4F1EC", letterSpacing: -3, textShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
            Over<span style={{ color: RED }}>trading</span>
          </div>
        </div>
      )}
      {b > 0 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 250, textAlign: "center", direction: "rtl", opacity: b, transform: `scale(${lerp(1.25, 1, b) + 0.03 * (t - 12)})`, filter: `blur(${(1 - b) * 16}px)` }}>
          <div style={{ fontFamily: FA_B, fontSize: 470, lineHeight: 1.05, color: RED, textShadow: "0 30px 90px rgba(0,0,0,0.55)" }}>چرا؟</div>
        </div>
      )}
    </>
  );
};

const Kicker: React.FC = () => {
  const t = useT();
  const o = clamp(1 - (t - 2.4) / 0.25);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 205, left: 0, width: W, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 26px", borderRadius: 40, background: "rgba(8,9,12,0.55)", border: "1px solid rgba(255,255,255,0.16)", backdropFilter: "blur(10px)" }}>
        <span style={{ fontFamily: UI, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,0.85)" }}>TRADING PSYCHOLOGY</span>
        <span style={{ width: 7, height: 7, borderRadius: 7, background: RED }} />
        <span style={{ fontFamily: FA, fontSize: 28, color: "#fff", direction: "rtl" }}>روانشناسی ترید</span>
      </div>
    </div>
  );
};

// stacked loss notifications (UI made in code)
const NOTES = [
  { t: 5.62, title: "Stop loss hit", sub: "EURUSD · 3 min ago", amt: "−$240" },
  { t: 6.72, title: "Stop loss hit", sub: "XAUUSD · 1 min ago", amt: "−$410" },
  { t: 7.4, title: "Stop loss hit", sub: "XAUUSD · now", amt: "−$680" },
];
const Losses: React.FC = () => {
  const t = useT();
  const out = clamp((8.42 - t) / 0.2);
  if (t < 4.85 || out <= 0) return null;
  const hit = NOTES.filter((n) => t >= n.t).length;
  const bal = 10000 - [0, 240, 650, 1330][hit];
  const balIn = easeOut((t - 4.85) / 0.35);
  return (
    <div style={{ position: "absolute", left: 120, width: 840, top: 650, opacity: out }}>
      <div style={{ opacity: balIn, transform: `translateY(${(1 - balIn) * 24}px)`, marginBottom: 26, display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "0 10px" }}>
        <span style={{ fontFamily: UI, fontWeight: 600, fontSize: 22, letterSpacing: 5, color: "rgba(255,255,255,0.7)" }}>ACCOUNT BALANCE</span>
        <span style={{ fontFamily: UI, fontWeight: 700, fontSize: 54, color: hit ? RED : "#fff", fontVariantNumeric: "tabular-nums" }}>${bal.toLocaleString("en-US")}</span>
      </div>
      {NOTES.map((n, i) => {
        const k = easeOut((t - n.t) / 0.32);
        if (k <= 0) return null;
        const shove = (hit - 1 - i) * 0; // newest on top of the stack visually = order kept
        return (
          <div key={i} style={{
            opacity: k, transform: `translateY(${(1 - k) * -40 + shove}px) scale(${lerp(0.94, 1, k)})`, filter: `blur(${(1 - k) * 8}px)`,
            display: "flex", alignItems: "center", gap: 24, padding: "24px 28px", marginBottom: 18, borderRadius: 28,
            background: "rgba(22,24,32,0.72)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 20px 50px rgba(0,0,0,0.45)", backdropFilter: "blur(14px)",
          }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(255,59,78,0.16)", border: `1px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="30" height="30" viewBox="0 0 30 30"><path d="M4 8 L13 17 L18 12 L26 21" stroke={RED} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M19 21 H26 V14" stroke={RED} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 32, color: "#fff" }}>{n.title}</div>
              <div style={{ fontFamily: UI, fontSize: 22, color: "rgba(255,255,255,0.55)", marginTop: 4 }}>{n.sub}</div>
            </div>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 40, color: RED, fontVariantNumeric: "tabular-nums" }}>{n.amt}</div>
          </div>
        );
      })}
    </div>
  );
};

// loss → revenge trade → bigger loss, drawn as a loop (explainer graphic)
const Loop: React.FC = () => {
  const t = useT();
  const o = clamp((t - 14.62) / 0.35);
  if (o <= 0) return null;
  const cx = 540, cy = 930, R = 250;
  const nodes = [
    { a: -90, fa: "ضرر", en: "Loss", t: 14.9, red: true },
    { a: 30, fa: "ترید انتقامی", en: "Revenge trade", t: 15.38 },
    { a: 150, fa: "ضرر بیشتر", en: "Bigger loss", t: 16.14, red: true },
  ];
  const rot = (t - 14.6) * 9;
  const arc = (i: number) => {
    const a0 = ((nodes[i].a + 28) * Math.PI) / 180, a1 = ((nodes[i].a + 120 - 28) * Math.PI) / 180;
    return `M ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}`;
  };
  const L = (2 * Math.PI * R * (120 - 56)) / 360;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, transform: `rotate(${rot}deg)`, transformOrigin: `${cx}px ${cy}px` }}>
        <circle cx={cx} cy={cy} r={R} stroke="rgba(255,255,255,0.08)" strokeWidth={2} fill="none" />
        {nodes.map((n, i) => {
          const d = easeOut((t - n.t - 0.15) / 0.5);
          const a1 = ((n.a + 92) * Math.PI) / 180;
          const hx = cx + R * Math.cos(a1), hy = cy + R * Math.sin(a1), ang = n.a + 92 + 90;
          return (
            <g key={i}>
              <path d={arc(i)} stroke={i === 2 ? RED : "rgba(255,255,255,0.75)"} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - d)} />
              {d > 0.95 && <path d="M -14 -11 L 4 0 L -14 11" transform={`translate(${hx} ${hy}) rotate(${ang})`} stroke={i === 2 ? RED : "rgba(255,255,255,0.8)"} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
      </svg>
      {nodes.map((n, i) => {
        const k = easeOut((t - n.t) / 0.3);
        const ang = ((n.a + rot) * Math.PI) / 180;
        const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
        return (
          <div key={i} style={{ position: "absolute", left: x - 170, top: y - 62, width: 340, textAlign: "center", opacity: k, transform: `scale(${lerp(0.8, 1, k)})`, filter: `blur(${(1 - k) * 8}px)` }}>
            <div style={{ display: "inline-block", padding: "14px 30px", borderRadius: 26, background: n.red ? "rgba(255,59,78,0.16)" : "rgba(28,30,40,0.85)", border: `1.5px solid ${n.red ? RED : "rgba(255,255,255,0.28)"}`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
              <div style={{ fontFamily: FA, fontSize: 42, color: "#fff", direction: "rtl", lineHeight: 1.25 }}>{n.fa}</div>
              <div style={{ fontFamily: UI, fontSize: 19, letterSpacing: 3, color: n.red ? "#ff9aa4" : "rgba(255,255,255,0.6)", textTransform: "uppercase" }}>{n.en}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: cx - 120, top: cy - 70, width: 240, textAlign: "center", fontFamily: SERIF, fontSize: 120, color: "rgba(255,255,255,0.9)", opacity: easeOut((t - 16.3) / 0.4) }}>loop</div>
    </div>
  );
};

// captions: Persian phrase, word-by-word blur reveal; English keyword line in serif italic
const Captions: React.FC = () => {
  const t = useT();
  const ph = PHRASES.find((p) => t >= p.a - 0.04 && t < p.b + 0.12);
  if (!ph) return null;
  const out = clamp((ph.b + 0.12 - t) / 0.14);
  const enK = ph.en && ph.enAt !== undefined ? easeOut((t - ph.enAt) / 0.4) : 0;
  return (
    <div style={{ position: "absolute", left: 70, width: W - 140, top: 1250, textAlign: "center", opacity: out }}>
      <div style={{ direction: "rtl", fontFamily: FA, fontSize: 60, lineHeight: 1.5, color: "#fff" }}>
        {ph.words.map((w, i) => {
          const k = easeOut((t - w.t + 0.02) / 0.22);
          return (
            <span key={i} style={{
              display: "inline-block", margin: "0 9px", opacity: k, filter: `blur(${(1 - k) * 10}px)`, transform: `translateY(${(1 - k) * 12}px)`,
              color: w.k ? RED : "#FFFFFF", textShadow: "0 3px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)",
            }}>{w.w}</span>
          );
        })}
      </div>
      {ph.en && enK > 0 && (
        <div style={{ marginTop: 6, fontFamily: SERIF, fontSize: 120, lineHeight: 1.05, color: "#F4F1EC", opacity: enK, filter: `blur(${(1 - enK) * 12}px)`, transform: `translateY(${(1 - enK) * 18}px)`, textShadow: "0 8px 40px rgba(0,0,0,0.7)" }}>
          {ph.en[0]}<span style={{ color: RED }}>{ph.en[1]}</span>
        </div>
      )}
    </div>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id="g97"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} /></filter>
      <rect width={W} height={H} filter="url(#g97)" />
    </svg>
  );
};

export const V97Hook: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const t = useT();
  const behind = (t < 2.7) || (t > 11.8 && t < 14.5);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Footage />
      <Backdrop />
      <Losses />
      <Loop />
      <Speaker />
      {behind && <><BehindHead /><Speaker fg /></>}
      <Kicker />
      <Captions />
      <Grain />
      {!silent && <Html5Audio src={staticFile("v97/voice.wav")} />}
    </AbsoluteFill>
  );
};
export const V97HookSilent: React.FC = () => <V97Hook silent />;
