// V97 · Afshin overtrading reel — full edit, v2 (owner notes 2026-11-29):
// cream backdrop like ref 7, blended speaker, mic untouched, Daricheh captions one size smaller + English keyword,
// behind-head words placed high so they read, no LIVE badge, moving loop, centred PiP, 1.1× speed, owner's SFX + AI images.
// All timeline numbers are SOURCE seconds (the original take). Output time = source / SPEED.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import envJson from "./env.json";

const FPS = 30, W = 1080, H = 1920, SPEED = 1.1;
const END_SRC = 78.0;
export const V97_FPS = FPS;
export const V97_FRAMES = Math.round((END_SRC / SPEED) * FPS);

// ── fonts ──────────────────────────────────────────────────────────────────────────────────────────────
const FA = "V97eVazir", FA_B = "V97eVazirBlack", SERIF = "V97eSerif", UI = "V97eInter";
const fontHandle = delayRender("v97 fonts");
Promise.all(
  ([[FA, "fonts/Vazirmatn-Bold.ttf"], [FA_B, "fonts/Vazirmatn-Black.ttf"], [SERIF, "fonts/InstrumentSerif-Italic.ttf"], [UI, "fonts/Inter.ttf"]] as const)
    .map(([f, file]) => new FontFace(f, `url('${staticFile(file)}')`).load().then((x) => document.fonts.add(x))),
).then(() => continueRender(fontHandle)).catch((e) => { console.error(e); continueRender(fontHandle); });

// ── helpers ────────────────────────────────────────────────────────────────────────────────────────────
const RED = "#E8323F", GOLD = "#FFB52E", INK = "#17171B", CREAM = "#EDE5D6";
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeIO = (x: number) => { const t = clamp(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const backOut = (x: number) => { const c1 = 1.9, c3 = c1 + 1; const u = clamp(x) - 1; return 1 + c3 * u * u * u + c1 * u * u; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const useT = () => (useCurrentFrame() / FPS) * SPEED; // source seconds
const envAt = (t: number) => { const e = envJson as number[]; return e[Math.min(e.length - 1, Math.max(0, Math.round((t / SPEED) * FPS)))] ?? 0; };
const NOMAX: React.CSSProperties = { maxWidth: "none" };

// ── speaker: full frame ↔ corner PiP (1) ──────────────────────────────────────────────────────────────
const PIPK: [number, number][] = [
  [0, 0], [2.62, 0], [2.96, 1], [11.3, 1], [11.62, 0], [14.5, 0], [14.84, 1], [17.3, 1], [17.62, 0],
  [37.8, 0], [38.12, 1], [41.46, 1], [41.78, 0], [46.8, 0], [47.12, 1], [50.0, 1], [50.3, 0],
  [67.2, 0], [67.52, 1], [70.8, 1], [71.12, 0], [99, 0],
];
// full-screen cutaways (images / footage): the speaker steps out completely, then comes back full
const HIDE: [number, number][] = [[17.42, 19.96], [23.32, 26.42], [28.74, 31.82], [35.0, 38.12], [44.82, 47.12], [53.02, 63.62], [73.72, 99]];
const shownAt = (t: number) => {
  let v = 1;
  for (const [a, b] of HIDE) { if (t > a - 0.02 && t < b + 0.2) v = Math.min(v, clamp((a + 0.16 - t) / 0.16) + clamp((t - b) / 0.16)); }
  return clamp(v);
};
const pipAt = (t: number) => {
  for (let i = 0; i < PIPK.length - 1; i++) {
    const [t0, v0] = PIPK[i], [t1, v1] = PIPK[i + 1];
    if (t <= t1) return v0 === v1 ? v0 : lerp(v0, v1, easeIO((t - t0) / (t1 - t0)));
  }
  return 1;
};
// punch-ins while full (variety: push, punch on a word)
const PUNCH: [number, number, number][] = [[11.94, 14.5, 0.045], [21.1, 23.0, 0.035], [27.9, 28.42, 0.05], [33.52, 34.7, 0.04], [42.94, 44.5, 0.04], [51.6, 52.7, 0.035], [65.44, 67.2, 0.04], [71.16, 73.4, 0.05]];
const pushAt = (t: number) => {
  let z = 1.015 + 0.015 * Math.sin(t * 0.35);
  for (const [a, b, k] of PUNCH) if (t > a - 0.05 && t < b) z += k * easeOut((t - a) / 0.25);
  return z;
};
const BOX = { x: 698, y: 200, w: 330, h: 420, r: 34 };
const REG = { x: 164, y: 300, w: 640, h: 815 }; // head centre x≈484 (measured from the matte) → person centred in the box
const Speaker: React.FC<{ fg?: boolean }> = ({ fg }) => {
  const t = useT();
  const p = pipAt(t), push = pushAt(t);
  const bx = lerp(0, BOX.x, p), by = lerp(0, BOX.y, p), bw = lerp(W, BOX.w, p), bh = lerp(H, BOX.h, p), br = lerp(0, BOX.r, p);
  const s1 = BOX.w / REG.w, s = lerp(push, s1, p);
  const fx = 500, fy = 640;
  const vx = lerp(fx - fx * push, -REG.x * s1, p), vy = lerp(fy - fy * push, -REG.y * s1, p);
  const g = clamp(p * 1.4);
  const vis = shownAt(t);
  if (vis <= 0) return null;
  return (
    <div style={{
      position: "absolute", left: bx, top: by, width: bw, height: bh, borderRadius: br, overflow: "hidden", opacity: vis,
      boxShadow: fg ? undefined : `0 0 0 ${2 * g}px rgba(255,248,235,${0.55 * g}), 0 24px 60px rgba(0,0,0,${0.5 * g})`,
    }}>
      {/* full screen = the natural room; corner box = the clean cream version; they cross-fade while the box moves */}
      {(fg || p < 0.999) && <OffthreadVideo src={staticFile(fg ? "v97/fg6q.webm" : "v97/base6q.mp4")} muted transparent={fg} playbackRate={SPEED}
        style={{ ...NOMAX, position: "absolute", left: vx, top: vy, width: W * s, height: H * s }} />}
      {!fg && p > 0.001 && <OffthreadVideo src={staticFile("v97/base3q.mp4")} muted playbackRate={SPEED}
        style={{ ...NOMAX, position: "absolute", left: vx, top: vy, width: W * s, height: H * s, opacity: clamp((p - 0.15) / 0.6) }} />}
    </div>
  );
};

// ── background layers (footage, AI stills, cream graphic cards) ───────────────────────────────────────
type Layer = { a: number; b: number; kind: "clip" | "img" | "cream"; src?: string; filter?: string; z0?: number; z1?: number; fx?: number; fy?: number; fy1?: number; rot?: number; shake?: boolean; beat?: number[] };
const LAYERS: Layer[] = [
  { a: 2.62, b: 4.92, kind: "clip", src: "v97/footage/s01a.mp4", filter: "brightness(0.8) contrast(1.1) saturate(0.85)", z0: 1.06, z1: 1.2, fx: 0.62, fy: 0.42 },
  { a: 4.76, b: 8.5, kind: "clip", src: "v97/footage/s02a.mp4", filter: "brightness(0.42) contrast(1.1) saturate(0.7) blur(3px)", z0: 1.15, z1: 1.3, fx: 0.7, fy: 0.5 },
  { a: 8.36, b: 11.7, kind: "clip", src: "v97/footage/s03a.mp4", filter: "grayscale(1) brightness(0.82) contrast(1.22)", z0: 1.05, z1: 1.16, fx: 0.5, fy: 0.45 },
  { a: 14.5, b: 17.6, kind: "cream" },
  { a: 17.42, b: 20.2, kind: "img", src: "v97/ai/ai01_mirror.jpg", z0: 1.04, z1: 1.2, fx: 0.4, fy: 0.42 },
  { a: 23.1, b: 26.6, kind: "img", src: "v97/ai/ai02_redline.jpg", z0: 1.18, z1: 1.04, fx: 0.5, fy: 0.42, beat: [23.62, 24.58, 25.96] },
  { a: 28.5, b: 32.0, kind: "img", src: "v97/ai/ai03_cracked.jpg", z0: 1.02, z1: 1.16, fx: 0.5, fy: 0.42, beat: [29.66, 30.72] },
  { a: 34.8, b: 38.25, kind: "img", src: "v97/ai/ai04_cover_mirror.jpg", z0: 1.1, z1: 1.18, fx: 0.42, fy: 0.45, rot: -1.2 },
  { a: 38.05, b: 41.95, kind: "cream" },
  { a: 44.6, b: 47.25, kind: "img", src: "v97/ai/ai05_fist_screen.jpg", z0: 1.22, z1: 1.06, fx: 0.55, fy: 0.42, shake: true },
  { a: 47.05, b: 50.3, kind: "cream" },
  { a: 52.85, b: 57.5, kind: "clip", src: "v97/footage/s04a.mp4", filter: "brightness(1.08) contrast(1.1) saturate(0.85)", z0: 1.05, z1: 1.14, fx: 0.40, fy: 0.42 },
  { a: 57.3, b: 60.45, kind: "img", src: "v97/ai/ai06_white_flag.jpg", z0: 1.05, z1: 1.22, fx: 0.5, fy: 0.5, rot: 0.8, beat: [59.48] },
  { a: 60.28, b: 63.8, kind: "img", src: "v97/ai/ai07_kneeling.jpg", z0: 1.22, z1: 1.04, fx: 0.5, fy: 0.5, beat: [62.38] },
  { a: 67.3, b: 71.3, kind: "img", src: "v97/ai/ai08_crowd.jpg", z0: 1.12, z1: 1.2, fx: 0.5, fy: 0.4, fy1: 0.56 },
  { a: 73.5, b: 99, kind: "img", src: "v97/ai/ai09_return.jpg", z0: 1.04, z1: 1.16, fx: 0.48, fy: 0.45 },
];
const Backgrounds: React.FC = () => {
  const t = useT();
  return (
    <>
      {LAYERS.map((L, i) => {
        if (t < L.a - 0.05 || t > L.b + 0.05) return null;
        const inK = easeOut((t - L.a) / 0.22), outK = clamp((L.b - t) / 0.18);
        const prog = clamp((t - L.a) / (L.b - L.a));
        let z = lerp(L.z0 ?? 1, L.z1 ?? 1, easeIO(prog)) * lerp(1.08, 1, inK);
        let beat = 0;
        for (const bt of L.beat ?? []) beat = Math.max(beat, Math.exp(-Math.pow((t - bt) / 0.12, 2)) * (t > bt - 0.3 ? 1 : 0));
        z *= 1 + 0.025 * beat;
        let sx = 0, sy = 0;
        if (L.shake && t - L.a < 0.5) { const k = 1 - (t - L.a) / 0.5; sx = Math.sin(t * 90) * 14 * k; sy = Math.cos(t * 77) * 10 * k; }
        const fy = lerp(L.fy ?? 0.5, L.fy1 ?? L.fy ?? 0.5, prog);
        const op = Math.min(inK * 1.2, outK);
        const blur = (1 - inK) * 10;
        if (L.kind === "cream") return <div key={i} style={{ position: "absolute", inset: 0, opacity: op }}><CreamCard /></div>;
        if (L.kind === "clip") {
          const cw = H * (16 / 9) * z, ch = H * z;
          const left = clamp(W / 2 - cw * (L.fx ?? 0.5), W - cw, 0), top = clamp(H / 2 - ch * fy, H - ch, 0);
          return (
            <Sequence key={i} from={Math.round((L.a / SPEED) * FPS) - 2} layout="none">
              <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: op, filter: ((blur) > 0.05 ? `blur(${blur}px)` : undefined) }}>
                <OffthreadVideo src={staticFile(L.src!)} muted style={{ ...NOMAX, position: "absolute", left: left + sx, top: top + sy, width: cw, height: ch, filter: L.filter }} />
                <Shade />
              </div>
            </Sequence>
          );
        }
        // AI still: cover frame (images are ~9:16), move + subtle light sweep
        const iw = W * z, ih = W * z * (2752 / 1536);
        const left = clamp(W / 2 - iw * (L.fx ?? 0.5), W - iw, 0), top = clamp(H / 2 - ih * fy, H - ih, 0);
        const sweep = ramp(t, L.a, L.a + 0.9);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: op, filter: ((blur) > 0.05 ? `blur(${blur}px)` : undefined) }}>
            <Img src={staticFile(L.src!)} style={{ ...NOMAX, position: "absolute", left: left + sx, top: top + sy, width: iw, height: ih, transform: `rotate(${(L.rot ?? 0) * prog}deg)`, filter: `brightness(${1 + 0.18 * beat}) contrast(1.04)` }} />
            {sweep < 1 && <div style={{ position: "absolute", top: -200, left: `${lerp(-60, 140, sweep)}%`, width: 360, height: H + 400, transform: "rotate(16deg)", background: "linear-gradient(90deg, rgba(255,230,190,0), rgba(255,230,190,0.16), rgba(255,230,190,0))" }} />}
            <Shade />
          </div>
        );
      })}
    </>
  );
};
const Shade: React.FC = () => <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,6,10,0.35) 0%, rgba(5,6,10,0) 26%, rgba(5,6,10,0.05) 52%, rgba(5,6,10,0.72) 100%)" }} />;
const CreamCard: React.FC = () => <Img src={staticFile("v97/cream_card.png")} style={{ ...NOMAX, position: "absolute", left: 0, top: 0, width: W, height: H }} />;

// ── big words behind the head (placed high so they stay readable) ─────────────────────────────────────
const BEHIND: { a: number; b: number; top: number; node: (k: number) => React.ReactNode }[] = [
  { a: 0.1, b: 2.6, top: 196, node: () => <div style={{ fontFamily: SERIF, fontSize: 200, lineHeight: 1, color: "#F4F1EC", letterSpacing: -3, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>Over<span style={{ color: RED }}>trading</span></div> },
  { a: 11.94, b: 14.45, top: 92, node: () => <div style={{ fontFamily: FA_B, fontSize: 250, lineHeight: 1.1, color: RED, direction: "rtl" }}>چرا؟</div> },
  { a: 27.88, b: 28.4, top: 150, node: () => <div style={{ fontFamily: SERIF, fontSize: 250, lineHeight: 1, color: RED, letterSpacing: -4 }}>you.</div> },
  { a: 71.16, b: 73.38, top: 96, node: () => <div style={{ fontFamily: FA_B, fontSize: 250, lineHeight: 1.1, color: RED, direction: "rtl" }}>۹۰٪</div> },
];
const behindActive = (t: number) => BEHIND.some((b) => t > b.a - 0.05 && t < b.b + 0.25);
const BehindHead: React.FC = () => {
  const t = useT();
  return (
    <>
      {BEHIND.map((b, i) => {
        const k = easeOut((t - b.a) / 0.35) * clamp((b.b + 0.2 - t) / 0.2);
        if (k <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 0, width: W, top: b.top, textAlign: "center", opacity: k, perspective: 1200, filter: (((1 - k) * 14) > 0.05 ? `blur(${(1 - k) * 14}px)` : undefined), transform: `translateY(${(1 - k) * 36}px) scale(${lerp(1.12, 1, k) + 0.012 * (t - b.a)}) rotateX(${(1 - k) * 55}deg)`, transformOrigin: "50% 100%" }}>
            {b.node(k)}
          </div>
        );
      })}
    </>
  );
};

// ── graphics ───────────────────────────────────────────────────────────────────────────────────────────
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
    <div style={{ position: "absolute", left: 110, width: 860, top: 690, opacity: out }}>
      <div style={{ opacity: balIn, transform: `translateY(${(1 - balIn) * 24}px)`, marginBottom: 24, display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "0 10px" }}>
        <span style={{ fontFamily: UI, fontWeight: 600, fontSize: 22, letterSpacing: 5, color: "rgba(255,255,255,0.75)" }}>ACCOUNT BALANCE</span>
        <span style={{ fontFamily: UI, fontWeight: 700, fontSize: 54, color: hit ? "#FF5A66" : "#fff", fontVariantNumeric: "tabular-nums" }}>${bal.toLocaleString("en-US")}</span>
      </div>
      {NOTES.map((n, i) => {
        const k = easeOut((t - n.t) / 0.32);
        if (k <= 0) return null;
        return (
          <div key={i} style={{ opacity: k, transform: `translateY(${(1 - k) * -40}px) scale(${lerp(0.94, 1, k)})`, filter: (((1 - k) * 8) > 0.05 ? `blur(${(1 - k) * 8}px)` : undefined), display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", marginBottom: 16, borderRadius: 28, background: "rgba(22,24,32,0.74)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
            <div style={{ width: 62, height: 62, borderRadius: 18, background: "rgba(232,50,63,0.18)", border: `1px solid #FF5A66`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="30" height="30" viewBox="0 0 30 30"><path d="M4 8 L13 17 L18 12 L26 21" stroke="#FF5A66" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M19 21 H26 V14" stroke="#FF5A66" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 32, color: "#fff" }}>{n.title}</div>
              <div style={{ fontFamily: UI, fontSize: 22, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>{n.sub}</div>
            </div>
            <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 40, color: "#FF5A66", fontVariantNumeric: "tabular-nums" }}>{n.amt}</div>
          </div>
        );
      })}
    </div>
  );
};

// loss → revenge trade → bigger loss: glass panel (ref 7 style), glass node cards with icons, drawn arrows,
// flowing light along the path, comets with trails, spin that speeds up with motion blur
const LoopIcon: React.FC<{ kind: number; color: string }> = ({ kind, color }) => (
  <svg width="34" height="34" viewBox="0 0 34 34">
    {kind === 0 && <><path d="M4 9 L14 19 L19 14 L30 25" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 25 H30 V17" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
    {kind === 1 && <><path d="M27 17 A10 10 0 1 1 22 8.3" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M21 3 L23 9 L17 11" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
    {kind === 2 && <><path d="M8 7 L17 16 L26 7" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 17 L17 26 L26 17" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
  </svg>
);
const Loop: React.FC = () => {
  const t = useT();
  const o = clamp((t - 14.6) / 0.3) * clamp((17.55 - t) / 0.2);
  if (o <= 0) return null;
  const panel = { x: 80, y: 650, w: 880, h: 598 };
  const cx = 520, cy = 992, R = 208;
  const nodes = [
    { a: -90, fa: "ضرر", en: "LOSS", t: 14.92, red: true, icon: 0 },
    { a: 30, fa: "ترید انتقامی", en: "REVENGE TRADE", t: 15.38, red: false, icon: 1 },
    { a: 150, fa: "ضرر بیشتر", en: "BIGGER LOSS", t: 16.14, red: true, icon: 2 },
  ];
  const tt = Math.max(0, t - 14.6), late = Math.max(0, t - 16.25);
  const rot = 9 * tt + 60 * late * late;
  const pin = backOut((t - 14.62) / 0.5);
  const arcPath = (i: number) => {
    const a0 = ((nodes[i].a + 34) * Math.PI) / 180, a1 = ((nodes[i].a + 86) * Math.PI) / 180;
    return `M ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}`;
  };
  const L = (2 * Math.PI * R * 52) / 360;
  const allIn = ramp(t, 16.3, 16.7);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {/* glass panel */}
      <div style={{ position: "absolute", left: panel.x, top: panel.y, width: panel.w, height: panel.h, borderRadius: 46, background: "linear-gradient(160deg, rgba(255,255,255,0.72), rgba(255,250,240,0.42))", border: "1.5px solid rgba(255,255,255,0.9)", boxShadow: "0 40px 90px rgba(80,60,30,0.22), inset 0 1px 0 rgba(255,255,255,0.9)", transform: `translateY(${(1 - clamp(pin)) * 40}px) scale(${lerp(0.94, 1, clamp(pin))})`, opacity: clamp(pin * 1.4) }}>
        <div style={{ position: "absolute", left: 34, right: 34, top: 26, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: UI, fontWeight: 600, fontSize: 19, letterSpacing: 5, color: "rgba(30,26,20,0.5)" }}>THE OVERTRADING LOOP</span>
          <span style={{ fontFamily: FA, fontSize: 28, color: INK, direction: "rtl" }}>چرخه‌ی معیوب</span>
        </div>
        <div style={{ position: "absolute", left: 34, right: 34, top: 76, height: 1, background: "linear-gradient(90deg, transparent, rgba(30,26,20,0.18), transparent)" }} />
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
        <defs>
          <linearGradient id="lg0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2B2722" /><stop offset="1" stopColor={RED} /></linearGradient>
          <radialGradient id="cglow"><stop offset="0" stopColor={RED} stopOpacity="0.85" /><stop offset="1" stopColor={RED} stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R} stroke="rgba(30,26,20,0.10)" strokeWidth={2} fill="none" strokeDasharray="3 9" strokeDashoffset={-t * 50} />
        {nodes.map((n, i) => {
          const d = easeOut((t - n.t - 0.1) / 0.45);
          const a1 = ((n.a + 86) * Math.PI) / 180;
          const hx = cx + R * Math.cos(a1), hy = cy + R * Math.sin(a1), ang = n.a + 86 + 90;
          const col = i === 2 ? RED : "url(#lg0)";
          return (
            <g key={i}>
              <path d={arcPath(i)} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - d)} />
              {d > 0.9 && <path d={arcPath(i)} stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="10 44" strokeDashoffset={-t * 180 - i * 20} opacity={0.85} />}
              {d > 0.97 && <path d="M -16 -13 L 6 0 L -16 13" transform={`translate(${hx} ${hy}) rotate(${ang})`} stroke={i === 2 ? RED : "#2B2722"} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
        {allIn > 0 && [0, 1, 2].map((k) => (
          <g key={k} opacity={allIn}>
            {[0, 1, 2, 3, 4, 5].map((j) => {
              const a = ((t * 300 + k * 120 - j * 7) * Math.PI) / 180;
              return <circle key={j} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={j === 0 ? 9 : 9 - j * 1.3} fill={j === 0 ? "#fff" : RED} opacity={j === 0 ? 1 : 0.6 - j * 0.09} />;
            })}
            <circle cx={cx + R * Math.cos(((t * 300 + k * 120) * Math.PI) / 180)} cy={cy + R * Math.sin(((t * 300 + k * 120) * Math.PI) / 180)} r={20} fill="url(#cglow)" />
          </g>
        ))}
        </g>
      </svg>
      {nodes.map((n, i) => {
        if (t < n.t) return null;
        const k = backOut((t - n.t) / 0.4);
        const ripple = clamp((t - n.t) / 0.6);
        const pulse = Math.exp(-Math.pow((t - n.t - 0.12) / 0.18, 2));
        const ang = ((n.a + rot) * Math.PI) / 180;
        const rr = R * clamp(k);
        const x = cx + rr * Math.cos(ang), y = cy + rr * Math.sin(ang);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: 70, border: `2px solid ${n.red ? RED : "#2B2722"}`, opacity: (1 - ripple) * 0.6, transform: `scale(${lerp(0.4, 2.2, ripple)})` }} />
            <div style={{ position: "absolute", left: x - 135, top: y - 46, width: 270, height: 92, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 14, padding: "0 18px", direction: "rtl", borderRadius: 26,
              background: n.red ? "linear-gradient(160deg, #F2434F, #C9202D)" : "linear-gradient(160deg, rgba(255,255,255,0.96), rgba(250,245,236,0.9))",
              border: `1.5px solid ${n.red ? "rgba(255,190,190,0.7)" : "rgba(255,255,255,1)"}`,
              boxShadow: `0 18px 40px rgba(60,40,20,0.25), 0 0 ${50 * pulse}px rgba(232,50,63,${0.65 * pulse})`,
              opacity: clamp(k * 1.3), transform: `scale(${lerp(0.5, 1, k) + 0.07 * pulse})`, filter: (((1 - clamp(k)) * 8) > 0.05 ? `blur(${(1 - clamp(k)) * 8}px)` : undefined) }}>
              <div style={{ width: 56, height: 56, flex: "0 0 56px", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", background: n.red ? "rgba(255,255,255,0.18)" : "rgba(232,50,63,0.10)" }}>
                <LoopIcon kind={n.icon} color={n.red ? "#FFFFFF" : RED} />
              </div>
              <div style={{ flex: 1, textAlign: "right" }}>
                <div style={{ fontFamily: FA_B, fontSize: 30, lineHeight: 1.2, color: n.red ? "#fff" : INK }}>{n.fa}</div>
                <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 14, letterSpacing: 3, color: n.red ? "rgba(255,255,255,0.8)" : "rgba(30,26,20,0.5)", direction: "ltr", textAlign: "right" }}>{n.en}</div>
              </div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: cx - 110, top: cy - 62, width: 220, textAlign: "center", fontFamily: SERIF, fontSize: 104, lineHeight: 1, color: INK, opacity: easeOut((t - 16.3) / 0.4), transform: `scale(${lerp(0.7, 1, easeOut((t - 16.3) / 0.4)) + 0.03 * Math.sin(t * 7)})`, filter: (((1 - easeOut((t - 16.3) / 0.4)) * 10) > 0.05 ? `blur(${(1 - easeOut((t - 16.3) / 0.4)) * 10}px)` : undefined) }}>
        loop<span style={{ color: RED }}>.</span>
      </div>
    </div>
  );
};

// «انکار»: a mirror with you in it; the black cloth drops over it
const Denial: React.FC = () => {
  const t = useT();
  const o = clamp((t - 38.12) / 0.3) * clamp((41.9 - t) / 0.2);
  if (o <= 0) return null;
  const mx = 190, my = 640, mw = 440, mh = 590;
  const inK = backOut((t - 38.12) / 0.5);
  const me = easeOut((t - 40.56) / 0.3);
  const drop = easeOut((t - 40.98) / 0.32);
  const sway = Math.sin((t - 40.98) * 9) * 10 * Math.exp(-Math.max(0, t - 41.1) * 3) * (t > 40.98 ? 1 : 0);
  const word = easeOut((t - 41.05) / 0.35);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: mx - 20, top: my + mh - 10, width: mw + 40, height: 40, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(60,40,20,0.35), rgba(60,40,20,0))", opacity: clamp(inK) }} />
      <div style={{ position: "absolute", left: mx, top: my, width: mw, height: mh, transform: `scale(${lerp(0.85, 1, inK)}) rotate(${-1.5 + sway * 0.1}deg)`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 240, border: "14px solid #8C6B3E", boxShadow: "inset 0 0 0 4px #C9A56A, 0 30px 60px rgba(60,40,20,0.35)", background: "linear-gradient(160deg, #F7F3EC 0%, #CFC6B8 55%, #B8AE9F 100%)", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.0) 30%, rgba(255,255,255,0.55) 42%, rgba(255,255,255,0) 52%)", transform: `translateX(${lerp(-60, 60, ramp(t, 38.1, 41))}%)` }} />
          {/* reflection: head + shoulders silhouette */}
          <svg width={mw - 28} height={mh - 28} style={{ position: "absolute", left: 0, top: 0 }}>
            <defs><radialGradient id="sil" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#5A4F43" /><stop offset="1" stopColor="#2A241E" /></radialGradient></defs>
            <ellipse cx={(mw - 28) / 2} cy={215} rx={88} ry={108} fill="url(#sil)" opacity={0.9} />
            <path d={`M ${(mw - 28) / 2 - 190} ${mh} Q ${(mw - 28) / 2 - 170} 345 ${(mw - 28) / 2} 335 Q ${(mw - 28) / 2 + 170} 345 ${(mw - 28) / 2 + 190} ${mh} Z`} fill="url(#sil)" opacity={0.9} />
          </svg>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(60% 50% at 50% 40%, rgba(255,255,255,0) 40%, rgba(60,45,30,0.25) 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", direction: "rtl", fontFamily: FA_B, fontSize: 60, color: "#FFF8EE", opacity: me, transform: `scale(${lerp(0.8, 1, me)})` }}>خودم؟</div>
          {/* the black cloth */}
          <div style={{ position: "absolute", left: -20, right: -20, top: lerp(-mh - 60, -10, drop), height: mh + 60, background: "linear-gradient(180deg, #121214 0%, #1E1E22 70%, #0C0C0E 100%)", borderRadius: "0 0 40% 30% / 0 0 60px 90px", transform: `skewX(${sway * 0.5}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, width: 620, top: 270, textAlign: "center", opacity: word, transform: `translateY(${(1 - word) * 20}px)`, filter: (((1 - word) * 10) > 0.05 ? `blur(${(1 - word) * 10}px)` : undefined) }}>
        <span style={{ fontFamily: SERIF, fontSize: 170, color: RED }}>Denial.</span><div style={{ fontFamily: FA_B, fontSize: 52, color: INK, direction: "rtl", marginTop: -6 }}>انکار</div>
      </div>
    </div>
  );
};

// «ولی خودش رو مقصر ندونه»: everyone gets blamed — except me
const BlameIcon: React.FC<{ kind: number }> = ({ kind }) => {
  const c = "#2B2722";
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      {kind === 0 && <><path d="M9 6 V28" /><rect x="6" y="11" width="6" height="10" rx="1.5" fill={RED} stroke={RED} /><path d="M24 4 V26" /><rect x="21" y="9" width="6" height="12" rx="1.5" /></>}
      {kind === 1 && <><path d="M5 29 H29" /><path d="M8 29 V13 H26 V29" /><path d="M4 13 L17 5 L30 13" /><path d="M13 18 V25 M17 18 V25 M21 18 V25" /></>}
      {kind === 2 && <><rect x="6" y="6" width="22" height="22" rx="5" /><circle cx="12" cy="12" r="1.8" fill={c} /><circle cx="22" cy="22" r="1.8" fill={c} /><circle cx="17" cy="17" r="1.8" fill={c} /></>}
      {kind === 3 && <><rect x="5" y="7" width="20" height="21" rx="3" /><path d="M25 12 H29 V25 A3 3 0 0 1 26 28 H8" /><path d="M9 12 H21 M9 17 H21 M9 22 H16" /></>}
    </svg>
  );
};
const BLAME = [{ fa: "بازار", t: 47.2 }, { fa: "بروکر", t: 47.5 }, { fa: "شانس", t: 47.8 }, { fa: "اخبار", t: 48.1 }];
const Blame: React.FC = () => {
  const t = useT();
  const o = clamp((t - 47.12) / 0.3) * clamp((50.08 - t) / 0.16);
  if (o <= 0) return null;
  const me = backOut((t - 48.28) / 0.4);
  const strike = easeOut((t - 49.54) / 0.35);
  const title = easeOut((t - 47.15) / 0.35);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 0, width: W, top: 650, textAlign: "center", direction: "rtl", opacity: title }}>
        <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: "rgba(30,26,20,0.5)" }}>WHO’S TO BLAME?</div>
        <div style={{ fontFamily: FA_B, fontSize: 58, color: INK, marginTop: 6 }}>مقصر این استاپ‌ها کیه؟</div>
      </div>
      <div style={{ position: "absolute", left: 150, width: 780, top: 800, display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center", direction: "rtl" }}>
        {BLAME.map((b, i) => {
          const k = backOut((t - b.t) / 0.35);
          if (t < b.t) return null;
          return (
            <div key={i} style={{ width: 360, height: 104, display: "flex", alignItems: "center", gap: 16, padding: "0 22px", borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,0.97), rgba(250,245,236,0.9))", border: "1.5px solid #fff", boxShadow: "0 18px 40px rgba(60,40,20,0.2)", opacity: clamp(k), transform: `translateY(${(1 - clamp(k)) * 30}px) scale(${lerp(0.7, 1, k)})`, filter: (((1 - clamp(k)) * 8) > 0.05 ? `blur(${(1 - clamp(k)) * 8}px)` : undefined), position: "relative" }}>
              <div style={{ width: 60, height: 60, flex: "0 0 60px", borderRadius: 18, background: "rgba(30,26,20,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}><BlameIcon kind={i} /></div>
              <span style={{ flex: 1, textAlign: "right", fontFamily: FA_B, fontSize: 48, color: INK }}>{b.fa}</span>
              <span style={{ position: "absolute", left: -12, top: -12, width: 40, height: 40, borderRadius: 20, background: RED, color: "#fff", fontFamily: UI, fontWeight: 800, fontSize: 24, lineHeight: "40px", textAlign: "center", boxShadow: "0 6px 16px rgba(232,50,63,0.45)", transform: `scale(${backOut((t - b.t - 0.15) / 0.3)})` }}>!</span>
            </div>
          );
        })}
      </div>
      {t > 48.28 && (
        <div style={{ position: "absolute", left: 290, width: 500, top: 1078, textAlign: "center", opacity: clamp(me) * lerp(1, 0.45, strike), transform: `scale(${lerp(0.7, 1, me) - 0.06 * strike})` }}>
          <div style={{ position: "relative", display: "inline-block", padding: "14px 80px", borderRadius: 30, background: INK, boxShadow: "0 20px 44px rgba(0,0,0,0.3)" }}>
            <span style={{ fontFamily: FA_B, fontSize: 64, color: "#fff", direction: "rtl" }}>خودم</span>
            <div style={{ position: "absolute", left: 30, right: 30, top: "52%", height: 9, borderRadius: 5, background: RED, transform: `scaleX(${strike})`, transformOrigin: "right center", boxShadow: "0 0 14px rgba(232,50,63,0.7)" }} />
          </div>
        </div>
      )}
    </div>
  );
};

// ۹۰٪ counter over the crowd
const Ninety: React.FC = () => {
  const t = useT();
  const o = clamp((t - 67.5) / 0.25) * clamp((71.2 - t) / 0.2);
  if (o <= 0) return null;
  const c = easeOut((t - 67.5) / 0.9);
  const v = Math.round(90 * c);
  const fa = String(v).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  const R = 200, L = 2 * Math.PI * R;
  const cx = 440, cy = 560;
  const lbl = easeOut((t - 68.76) / 0.35);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: cx - 250, top: cy - 250, width: 500, height: 500, borderRadius: 250, background: "rgba(10,10,12,0.55)", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} stroke="rgba(255,255,255,0.15)" strokeWidth={16} fill="none" />
        <circle cx={cx} cy={cy} r={R} stroke={RED} strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - 0.9 * c)} transform={`rotate(-90 ${cx} ${cy})`} style={{ filter: "drop-shadow(0 0 12px rgba(232,50,63,0.8))" }} />
      </svg>
      <div style={{ position: "absolute", left: cx - 220, top: cy - 120, width: 440, textAlign: "center", direction: "rtl", fontFamily: FA_B, fontSize: 170, lineHeight: 1.2, color: "#fff" }}>{fa}٪</div>
      <div style={{ position: "absolute", left: cx - 260, top: cy + 270, width: 520, textAlign: "center", direction: "rtl", opacity: lbl, fontFamily: FA, fontSize: 40, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>افراد توی بازار</div>
    </div>
  );
};

// ── captions: Daricheh box style, one size smaller; English keyword line above the box ────────────────
type Wd = { w: string; t: number; k?: boolean; end?: boolean };
const RAW = `تا@0 حالا@0.6 شده@0.84 این@1.1 سؤال@1.26 رو@1.46 از@1.64 خودت@1.82 بپرسی؟@2.16|
که@2.72 من@3.0 وقتی@3.12 *اوورترید@3.58 می‌کنم@4.28|
به‌واسطه‌ی@4.82 *ضررهایی@5.62 که@6.42 از@6.52 اوورترید@6.72 دریافت@7.4 می‌کنم@7.96|
*درد@8.44 *و@8.86 *رنج@9.05 زیادی@9.6 به@10.12 خودم@10.26 تحمیل@10.58 می‌کنم@11.08|
پس@11.54 *چرا@11.94 ذهن@12.14 من@12.56 حاضره@12.74 این@13.24 درد@13.54 و@13.8 رنج@13.92 رو@14.18 بپذیره@14.32|
و@14.92 اوورترید@15.38 رو@16.14 *رها@16.28 *نکنه؟@16.55|
همه‌چیز@17.44 برمی‌گرده@18.1 به@18.86 وجود@19.04 *خودت@19.54|
ذهن@19.96 تو@20.86 می‌دونه@21.1 که@21.9 *عامل@22.18 *اصلی@22.72 این@23.34 استاپ‌ها@23.62 و@24.32 ضررهایی@24.58 که@25.24 به@25.5 بالانس@25.96 حساب@26.48 شما@26.92 وارد@27.22 شده@27.54 *خودتونی@27.9|
و@28.62 این@29.28 *دردناک‌ترین@29.66 نقطه‌ست@30.72 که@31.46 یه@31.58 انسان@31.78 قبول@32.36 کنه@32.8 خودش@33.08 *مقصر@33.52 همه‌چیز@34.04 بوده@34.62|
پس@35.0 برای@35.74 اینکه@36.0 از@36.42 این@36.64 واقعیت@36.74 *فرار@37.26 کنه@37.64 حاضره@38.12 هر@39.0 کاری@39.32 بکنه@39.72 که@40.18 خودش@40.56 رو@40.84 *انکار@40.98 کنه@41.44|
پس@41.76 حاضر@42.26 می‌شه@42.72 حتی@42.94 ضرر@43.28 اوورترید@43.78 و@44.72 تریدهای@44.82 *انتقامی@45.34 رو@46.04 به@46.18 جون@46.32 بخره@46.52|
ولی@47.12 خودش@47.82 رو@48.16 *مقصر@48.28 این@48.7 استاپ‌ها@48.96 ندونه@49.54|
در@50.1 حقیقت@50.74 ذهن@51.1 انسان@51.6 می‌دونه@52.04 که@52.44 اگه@52.62 *دست@53.08 از@53.46 ادامه‌ی@53.68 ترید@54.12 *برداره@54.58 و@55.2 اون@55.68 روز@55.98 دیگه@56.18 ترید@56.44 نکنه@56.86|
در@57.34 حقیقت@57.6 قبول@58.06 کرده@58.56 که@58.96 اون@59.16 روز@59.28 *شکست@59.48 *خورده@59.84|
و@60.32 قبول@60.74 این@61.56 شکست@61.74 *سخت‌ترین@62.38 چیز@63.24 برای@63.64 هر@64.06 فردیه@64.46 و@65.0 هر@65.44 کسی@65.84 نمی‌تونه@66.14 اینو@66.64 قبول@66.94 کنه@67.2|
*۹۰@67.5 *درصد@68.16 افراد@68.76 توی@69.3 بازار@69.52 حاضر@70.12 نیستن@71.16 قبول@71.48 کنن@71.92 اون@72.2 روز@72.48 *شکست@72.7 خوردن@73.1|
و@73.66 *فردا@74.12 برای@74.64 جبران@74.92 بالانسشون@75.46 بیان@76.22 به@76.36 بازار@76.56 *برگردن@76.96`;
const SENTS: Wd[][] = RAW.split("|").map((s) => s.trim().split(/\s+/).filter(Boolean).map((tok) => {
  const [w0, ts] = tok.split("@");
  return { w: w0.replace(/^\*/, ""), t: +ts, k: w0.startsWith("*") };
}));
const CHUNKS = (() => {
  const out: { ws: Wd[]; s: number; e: number }[] = [];
  for (const ws of SENTS) {
    let cur: Wd[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const left = ws.length - i - 1;
      const len = cur.map((x) => x.w).join(" ").length;
      const brk = i === ws.length - 1 || (left !== 1 && (cur.length >= 3 || len >= 14)) || len >= 18;
      if (brk) { out.push({ ws: cur, s: cur[0].t, e: 0 }); cur = []; }
    });
  }
  for (let i = 0; i < out.length; i++) {
    const last = out[i].ws[out[i].ws.length - 1].t;
    out[i].e = Math.min(i + 1 < out.length ? out[i + 1].s : 1e9, last + 0.75);
  }
  return out;
})();
// English keyword line: [from, to, plain, accent]
const EN: [number, number, string, string][] = [
  [3.58, 4.74, "Over", "trading."], [5.62, 8.36, "", "Losses."], [8.6, 11.42, "So much ", "pain."],
  [19.04, 19.94, "back to ", "you."], [22.18, 23.3, "the real ", "cause."], [29.66, 31.4, "the most ", "painful."], [33.52, 34.95, "to ", "blame."],
  [37.26, 38.1, "", "Escape."], [44.82, 47.05, "Revenge ", "trades."], [53.08, 55.9, "Walk ", "away."],
  [59.48, 60.3, "", "Defeat."], [62.38, 63.6, "the ", "hardest."], [64.06, 67.45, "for ", "everyone."], [74.12, 77.9, "Back ", "tomorrow."],
];
const Captions: React.FC = () => {
  const t = useT();
  const ch = CHUNKS.find((x) => t >= x.s - 0.04 && t < x.e);
  const en = EN.find(([a, b]) => t >= a && t < b + 0.1);
  const amp = envAt(t);
  return (
    <>
      {en && (() => {
        // English keyword: letters arrive one by one (blur + rise + slight 3D tilt), then a soft breathing glow
        const out = clamp((en[1] + 0.1 - t) / 0.14);
        const letters = [...(en[2] + en[3])];
        const split = [...en[2]].length;
        const settle = easeOut((t - en[0] - 0.05 * letters.length) / 0.4);
        return (
          <div style={{ position: "absolute", left: 0, width: W, top: 1098, textAlign: "center", opacity: out, perspective: 900 }}>
            <div style={{ display: "inline-block", fontFamily: SERIF, fontSize: 104, whiteSpace: "pre", transform: `scale(${1 + 0.015 * Math.sin((t - en[0]) * 2.2) * settle})` }}>
              {letters.map((ch, i) => {
                const k = easeOut((t - en[0] - 0.035 * i) / 0.32);
                const red = i >= split;
                return (
                  <span key={i} style={{
                    display: "inline-block", opacity: k, color: red ? "#FF4A57" : "#FFFFFF",
                    transform: `translateY(${(1 - k) * 26}px) rotateX(${(1 - k) * 70}deg)`, transformOrigin: "50% 100%",
                    filter: (1 - k) * 9 > 0.05 ? `blur(${(1 - k) * 9}px)` : undefined,
                    textShadow: red ? `0 6px 30px rgba(0,0,0,0.75), 0 0 ${18 * settle}px rgba(255,74,87,0.45)` : "0 6px 30px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.6)",
                  }}>{ch}</span>
                );
              })}
            </div>
          </div>
        );
      })()}
      {ch && (() => {
        const k = ch.s === 0 ? 1 : backOut(ramp(t, ch.s - 0.08, ch.s + 0.2));
        const len = ch.ws.map((w) => w.w).join(" ").length;
        const fs = len > 15 ? 70 : len > 12 ? 78 : 86;
        return (
          <div style={{ position: "absolute", top: 1262, left: 0, width: W, display: "flex", justifyContent: "center", opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 34}px)` }}>
            <div style={{ position: "relative", padding: 3, borderRadius: 28, background: `conic-gradient(from ${t * 90}deg, rgba(245,166,35,0.95), rgba(255,236,200,0.55), rgba(245,166,35,0.15), rgba(255,214,140,0.95), rgba(245,166,35,0.95))`, boxShadow: `0 0 ${20 + 26 * amp}px rgba(245,166,35,${0.22 + 0.22 * amp}), 0 16px 44px rgba(0,0,0,0.5)` }}>
              <div style={{ position: "relative", overflow: "hidden", direction: "rtl", textAlign: "center", padding: "12px 34px 8px", borderRadius: 25, background: "linear-gradient(180deg, rgba(24,22,26,0.96) 0%, rgba(10,9,12,0.97) 55%, rgba(4,4,6,0.98) 100%)", font: `900 ${fs}px/1.3 ${FA_B}`, whiteSpace: "nowrap", color: "#fff" }}>
                <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)" }} />
                <div style={{ position: "absolute", top: -40, left: `${((t * 0.35) % 1) * 160 - 30}%`, width: 110, height: 360, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,236,190,0.12), rgba(255,255,255,0))", transform: "rotate(20deg)" }} />
                <div>
                  {ch.ws.map((w, i) => {
                    const next = ch.ws[i + 1]?.t ?? ch.e;
                    const r = ch.s === 0 ? 1 : ramp(t, w.t - 0.1, w.t + 0.22);
                    const lift = ch.s === 0 ? 0 : Math.sin(Math.PI * r);
                    const active = t >= w.t - 0.03 && t < next;
                    const wave = (3 + 9 * amp) * Math.sin(t * 4.5 - i * 0.9);
                    const col = w.k ? "#FF4A57" : active ? GOLD : "#FFFFFF";
                    return (
                      <span key={i} style={{ display: "inline-block", margin: "0 9px", opacity: t < w.t - 0.1 ? 0.35 : 0.75 + 0.25 * clamp(r * 1.3), color: col, transform: `translateY(${-20 * lift + wave}px) rotate(${-3 * lift}deg) scale(${(1 + 0.15 * lift) * (active ? 1.05 : 1)})`, textShadow: active ? "0 0 22px rgba(245,166,35,0.7), 0 4px 10px rgba(0,0,0,0.9)" : "0 4px 10px rgba(0,0,0,0.95)" }}>
                        {w.w}
                      </span>
                    );
                  })}
                </div>
                <div style={{ position: "relative", height: 36, marginTop: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 3 }}>
                  {Array.from({ length: 61 }, (_, i) => {
                    const d = Math.abs(i - 30) / 30;
                    const n = 0.3 + 0.7 * Math.abs(Math.sin(i * 1.93 + t * 14) * Math.cos(i * 0.61 - t * 6.5));
                    const hgt = 3 + 3 * n * (1 - d) + 28 * amp * (1 - 0.8 * d * d) * n;
                    return <div key={i} style={{ width: 3, height: hgt, borderRadius: 2, background: "linear-gradient(180deg, rgba(255,240,200,0.95), #F5A623 45%, #F5A623 55%, rgba(255,240,200,0.95))", opacity: 1 - 0.65 * d }} />;
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile(`v97/grain${f % 8}.png`)} style={{ ...NOMAX, position: "absolute", left: 0, top: 0, width: W, height: H, opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }} />;
};

export const V97Edit: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Backgrounds />
      <Losses />
      <Loop />
      <Denial />
      <Blame />
      <Ninety />
      <Speaker />
      {behindActive(t) && <><BehindHead /><Speaker fg /></>}
      <Captions />
      <Grain />
    </AbsoluteFill>
  );
};

// SFX cue sheet (source seconds) is read by tools-side mix script: videos/97/sfx-cues.json
