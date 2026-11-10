// V16 · «دهدشت: شهری که مردمش رفتن» — vertical documentary reel (~72 s), narration by the owner (Aran - Parsi).
// Real photos (Wikimedia Commons / Internet Archive / NASA, credited on screen) + coded motion graphics:
// Iran map, Shapur timeline, Safavid girih card, the old-city plan that empties, soil strata down to 7,000 years.
// Every cue comes from the narration (vo.json via wordAt). Look: `V16-Look` (one still per shot).
import React from "react";
import { AbsoluteFill, Composition, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FootageTime, Grain, Vignette, useT } from "../footage/footage";
import { Captions } from "../footage/captions";
import { chunksFrom, narration, wordAt } from "../footage/vo";
import voRaw from "./vo.json";
import provinces from "./iran-provinces.json";

// ── fonts ──
const NASKH = "V16Naskh", BLACK = "V16Black", TXT = "V16Text";
const fh = delayRender("v16 fonts");
Promise.all(
  [[NASKH, "fonts/NotoNaskhArabic.ttf"], [BLACK, "fonts/Vazirmatn-Black.ttf"], [TXT, "fonts/Vazirmatn-SemiBold.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)).catch(() => null),
  ),
).then(() => continueRender(fh));

// ── palette: Zagros earth, one accent (kilim madder red) ──
const INK = "#120e0a", SAND = "#efe3cc", OCHRE = "#d9a54e", RED = "#c23b2c", DUST = "rgba(239,227,204,0.62)";
const W = 1080, H = 1920, FPS = 30;
const GRAIN = true; // SVG film grain on every frame

const VO = narration(voRaw as never);
const w = (line: number, word: string, occ = 1, edge: "s" | "e" = "s") => wordAt(VO, line, word, occ, edge);
const L = (n: number) => VO.words.filter((x) => x.line === n);
const ls = (n: number) => L(n)[0].s, le = (n: number) => L(n)[L(n).length - 1].e;
export const V16_END = +(VO.total + 0.25).toFixed(2);

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (t: number, a: number, b: number) => cl((t - a) / Math.max(1e-3, b - a));
const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const faN = (n: number) => fa(Math.round(n).toLocaleString("en-US").replace(/,/g, "٬"));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── photos (credits shown on screen while each is up) ──
type Pic = { src: string; w: number; h: number; credit: string };
const P: Record<string, Pic> = {
  arches: { src: "v16/img/arches.jpg", w: 960, h: 718, credit: "بلادشاپور · Mojtabrastgoo · CC BY-SA 4.0" },
  dome: { src: "v16/img/dome.jpg", w: 960, h: 720, credit: "بلادشاپور · Mojtabrastgoo · CC BY-SA 4.0" },
  danceA: { src: "v16/img/dance-a.jpg", w: 960, h: 540, credit: "دهدشت · Shadegan · CC BY-SA 4.0" },
  danceB: { src: "v16/img/dance-b.jpg", w: 720, h: 425, credit: "دهدشت · Shadegan · CC BY-SA 4.0" },
  zagros: { src: "v16/img/zagros.jpg", w: 960, h: 640, credit: "زاگرس، کهگیلویه و بویراحمد · Ninara · CC BY 2.0" },
  iss: { src: "v16/img/iss-zagros.jpg", w: 960, h: 639, credit: "ایران از ایستگاه فضایی · NASA · مالکیت عمومی" },
  kilims: { src: "v16/img/kilims.jpg", w: 960, h: 636, credit: "دستبافت لرهای کهگیلویه · Khashab · مالکیت عمومی" },
  oaks: { src: "v16/img/oaks.jpg", w: 960, h: 636, credit: "خرسان، کهگیلویه و بویراحمد · Alireza Javaheri · CC BY 3.0" },
  carav: { src: "v16/img/caravanserai-imouri.jpg", w: 1800, h: 4000, credit: "کاروانسرای دهدشت · Mohammadreza Imouri · CC BY-SA 4.0" },
};

// ── building blocks ──
/** a photo filling the frame, slow camera move (focus point + zoom + pan) */
const Photo: React.FC<{ p: Pic; a: number; b: number; focus?: [number, number]; z?: [number, number]; pan?: [number, number]; grade?: string; blur?: number }> = ({ p, a, b, focus = [0.5, 0.5], z = [1.04, 1.14], pan = [0, 0], grade = "", blur = 0 }) => {
  const t = useT();
  const k = eIO(io(t, a, b));
  const s = Math.max(W / p.w, H / p.h) * lerp(z[0], z[1], k);
  const vw = p.w * s, vh = p.h * s;
  const fx = focus[0] + pan[0] * k, fy = focus[1] + pan[1] * k;
  const left = Math.min(0, Math.max(W - vw, W / 2 - fx * vw)), top = Math.min(0, Math.max(H - vh, H / 2 - fy * vh));
  return <Img src={staticFile(p.src)} style={{ position: "absolute", left, top, width: vw, height: vh, maxWidth: "none", filter: `${grade} ${blur ? `blur(${blur}px)` : ""}` }} />;
};

/** a print: the photo as a bordered card in 3D on a blurred, darkened copy of itself (for small photos) */
const Print: React.FC<{ p: Pic; a: number; b: number; y?: number; pw?: number; tilt?: [number, number, number, number]; z?: [number, number]; focus?: [number, number]; grade?: string; bgGrade?: string; children?: React.ReactNode }> = ({ p, a, b, y = 600, pw = 930, tilt = [8, -10, 2, 6], z = [1, 1.06], focus = [0.5, 0.5], grade = "", bgGrade = "", children }) => {
  const t = useT();
  const k = eIO(io(t, a, b));
  const inn = eOut(io(t, a, a + 0.45));
  const ph = (pw * p.h) / p.w;
  const rx = lerp(tilt[0], tilt[2], k) + (1 - inn) * 14, ry = lerp(tilt[1], tilt[3], k);
  return (
    <>
      <Photo p={p} a={a} b={b} z={[1.25, 1.35]} focus={focus} grade={`brightness(0.38) saturate(0.7) ${bgGrade}`} blur={28} />
      <div style={{ position: "absolute", left: (W - pw) / 2, top: y + (1 - inn) * 90, width: pw, height: ph, perspective: 1700 }}>
        <div style={{ position: "absolute", inset: 0, transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${lerp(z[0], z[1], k)})`, transformStyle: "preserve-3d" }}>
          <div style={{ position: "absolute", inset: -16, background: "#f3ead8", boxShadow: "0 50px 90px rgba(0,0,0,0.65), 0 10px 24px rgba(0,0,0,0.45)" }} />
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            <Img src={staticFile(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: grade }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${120 + 30 * k}deg, rgba(255,255,255,0.13), rgba(255,255,255,0) 40%)` }} />
          </div>
          {children}
        </div>
      </div>
    </>
  );
};

/** small credit line for the photo on screen */
const Credit: React.FC<{ text: string; a: number; b: number }> = ({ text, a, b }) => {
  const t = useT();
  const o = cl((t - a) / 0.3) * cl((b - t) / 0.2);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 40, top: 238, direction: "rtl", font: `20px "${TXT}"`, color: "rgba(255,255,255,0.78)", padding: "5px 12px", background: "rgba(0,0,0,0.38)", borderRadius: 8, opacity: o }}>{text}</div>;
};

/** a label with a leader line to a point — dot grows, line draws, pill slides in */
const Tag: React.FC<{ text: string; at: number; x: number; y: number; dx?: number; dy?: number; until?: number; color?: string; size?: number }> = ({ text, at, x, y, dx = 0, dy = -120, until = 1e9, color = SAND, size = 40 }) => {
  const t = useT();
  if (t < at) return null;
  const k = eOut(io(t, at, at + 0.35)), o = cl((until - t) / 0.25);
  const ex = x + dx * k, ey = y + dy * k;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={x} cy={y} r={10 * eOut(io(t, at, at + 0.2))} fill={color} />
        <circle cx={x} cy={y} r={10 + 30 * io(t, at, at + 0.8)} fill="none" stroke={color} strokeWidth={3} opacity={1 - io(t, at, at + 0.8)} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: ex, top: ey, transform: `translate(-50%, ${dy < 0 ? "-100%" : "0"}) scale(${0.85 + 0.15 * k})`, direction: "rtl", whiteSpace: "nowrap", font: `${size}px "${BLACK}"`, color: INK, background: color, padding: "6px 22px 10px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>{text}</div>
    </div>
  );
};

/** red rubber stamp, slams in */
const Stamp: React.FC<{ text: string; sub?: string; at: number; x: number; y: number; rot?: number; until?: number; size?: number }> = ({ text, sub, at, x, y, rot = -8, until = 1e9, size = 64 }) => {
  const t = useT();
  if (t < at) return null;
  const k = io(t, at, at + 0.16), s = lerp(1.9, 1, eOut(k)), o = cl((until - t) / 0.25);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o * (0.35 + 0.65 * k), direction: "rtl", textAlign: "center", color: RED, border: `6px double ${RED}`, padding: "8px 30px 12px", borderRadius: 10, font: `${size}px "${BLACK}"`, lineHeight: 1.15, mixBlendMode: "normal", textShadow: "0 0 1px rgba(194,59,44,0.6)", background: "rgba(239,227,204,0.08)" }}>
      {text}
      {sub && <div style={{ font: `${size * 0.42}px "${TXT}"`, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};

/** big serif-like (Naskh) title revealed right-to-left by a wipe */
const Title: React.FC<{ text: string; at: number; y: number; size?: number; color?: string; until?: number; glow?: boolean; dur?: number }> = ({ text, at, y, size = 150, color = SAND, until = 1e9, glow = false, dur = 0.55 }) => {
  const t = useT();
  if (t < at - 0.05) return null;
  const k = eOut(io(t, at, at + dur)), o = cl((until - t) / 0.3);
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, textAlign: "center", direction: "rtl", opacity: o }}>
      <span style={{ display: "inline-block", font: `700 ${size}px/1.25 "${NASKH}"`, color, clipPath: `inset(0 0 0 ${(1 - k) * 100}%)`, transform: `translateY(${(1 - k) * 18}px)`, textShadow: glow ? `0 0 40px rgba(217,165,78,0.55), 0 8px 40px rgba(0,0,0,0.7)` : "0 8px 40px rgba(0,0,0,0.75)" }}>{text}</span>
    </div>
  );
};

/** counting number */
const Count: React.FC<{ from: number; to: number; a: number; b: number; x?: number; y: number; size?: number; color?: string; prefix?: string; suffix?: string; until?: number; sub?: string }> = ({ from, to, a, b, x = W / 2, y, size = 150, color = SAND, prefix = "", suffix = "", until = 1e9, sub }) => {
  const t = useT();
  if (t < a - 0.2) return null;
  const v = lerp(from, to, eOut(io(t, a, b))), o = cl((t - a + 0.2) / 0.2) * cl((until - t) / 0.25);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", textAlign: "center", direction: "rtl", opacity: o, whiteSpace: "nowrap" }}>
      <div style={{ font: `${size}px/1 "${BLACK}"`, color, textShadow: "0 10px 40px rgba(0,0,0,0.7)" }}>{prefix}{faN(v)}{suffix}</div>
      {sub && <div style={{ font: `${size * 0.26}px "${TXT}"`, color: DUST, marginTop: 10 }}>{sub}</div>}
    </div>
  );
};

/** drifting dust in the light */
const Dust: React.FC<{ n?: number; o?: number; seed?: number }> = ({ n = 60, o = 0.55, seed = 1 }) => {
  const t = useT();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const r = rnd(i + seed * 100), q = rnd(i * 3 + seed);
        const x = ((r * W + t * (12 + 30 * q)) % (W + 40)) - 20, y = ((q * H - t * (8 + 22 * r)) % H + H) % H;
        return <circle key={i} cx={x} cy={y} r={1 + 2.6 * rnd(i * 7 + seed)} fill={SAND} opacity={0.25 + 0.6 * rnd(i * 11)} />;
      })}
    </svg>
  );
};

/** shades top and bottom so text and Instagram's UI read */
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.45, bottom = 0.7 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,${bottom}) 100%)` }} />
);

/** paper / earth backdrop for coded scenes */
const Paper: React.FC<{ tint?: string }> = ({ tint = "#1d1610" }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${50 + 10 * Math.sin(t * 0.3)}% 38%, ${tint} 0%, ${INK} 70%)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07 }}>
        {Array.from({ length: 24 }, (_, i) => <line key={"v" + i} x1={i * 48} y1={0} x2={i * 48} y2={H} stroke={SAND} strokeWidth={1} />)}
        {Array.from({ length: 41 }, (_, i) => <line key={"h" + i} x1={0} y1={i * 48} x2={W} y2={i * 48} stroke={SAND} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

// ── scene: Iran map → Kohgiluyeh and Boyer-Ahmad → Dehdasht ──
const KB = "کهگیلویه و بویر احمد";
const DEH: [number, number] = [221, 364]; // Dehdasht on the 654×593 map (30.79 N, 50.56 E, linear fit to Iran's extent)
const IranMap: React.FC<{ a: number; zoomAt: number; b: number; cta?: boolean }> = ({ a, zoomAt, b, cta = false }) => {
  const t = useT();
  const zk = eIO(io(t, zoomAt - 0.2, zoomAt + 1.1));
  const s0 = 1000 / 654, s1 = cta ? s0 : 3.2;
  const s = lerp(s0, s1, zk) * (1 + 0.02 * io(t, a, b));
  const cx = lerp(327, DEH[0] + 10, zk), cy = lerp(296, DEH[1], zk);
  const draw = eOut(io(t, a, a + 0.9));
  const hi = io(t, zoomAt - 0.1, zoomAt + 0.4);
  const pin = eOut(io(t, a + 0.1, a + 0.45));
  return (
    <AbsoluteFill>
      <Paper />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mglow"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <g transform={`translate(${W / 2} ${H * 0.42}) scale(${s}) translate(${-cx} ${-cy})`}>
          {(provinces as { title: string; d: string }[]).map((p, i) => {
            const kb = p.title === KB;
            const q = cta && !kb ? 0.5 + 0.5 * Math.sin(t * 4 + i) : 0;
            return <path key={i} d={p.d} fill={kb ? `rgba(217,165,78,${0.15 + 0.55 * hi})` : `rgba(239,227,204,${0.05 + 0.06 * q})`} stroke={kb ? OCHRE : "rgba(239,227,204,0.55)"} strokeWidth={(kb ? 1.6 : 0.7) / (s / s0)} strokeDasharray="2000" strokeDashoffset={2000 * (1 - draw)} />;
          })}
          <circle cx={DEH[0]} cy={DEH[1]} r={(14 + 10 * Math.sin(t * 5)) / s} fill={RED} opacity={0.35 * pin} filter="url(#mglow)" />
          <circle cx={DEH[0]} cy={DEH[1]} r={(7 * pin) / s} fill={RED} stroke={SAND} strokeWidth={2 / s} />
        </g>
      </svg>
      {!cta && <Tag text="دهدشت" at={a + 0.15} x={W / 2 + (DEH[0] - cx) * s} y={H * 0.42 + (DEH[1] - cy) * s} dx={-150} dy={-150} until={b} color={SAND} size={46} />}
      {!cta && <Tag text="استان کهگیلویه و بویراحمد" at={zoomAt + 0.5} x={W / 2 + 60} y={H * 0.42 + 120} dx={60} dy={170} until={b} color={OCHRE} size={34} />}
      {!cta && <div style={{ position: "absolute", left: 0, width: W, top: 300, textAlign: "center", direction: "rtl", font: `30px "${TXT}"`, color: DUST, letterSpacing: 2, opacity: cl((t - a) / 0.4) }}>۳۰°۴۷′ شمالی · ۵۰°۳۴′ شرقی</div>}
    </AbsoluteFill>
  );
};

// ── scene: timeline back to Shapur I ──
const Timeline: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const t = useT();
  const k = eIO(io(t, a, w(6, "ساسانی") + 0.2));
  const PX = 0.42; // px per year
  const nowYear = 2026, target = 256; // midpoint of Shapur I's reign (241–272)
  const camYear = lerp(nowYear, target, k);
  const ticks = [];
  for (let yr = 0; yr <= 2100; yr += 100) ticks.push(yr);
  const y0 = 980;
  return (
    <AbsoluteFill>
      <Photo p={P.arches} a={a} b={b} z={[1.5, 1.6]} focus={[0.5, 0.45]} grade="brightness(0.32) saturate(0.45) sepia(0.45)" blur={14} />
      <div style={{ position: "absolute", left: 0, width: W, top: 1180, textAlign: "center", font: `700 260px "${NASKH}"`, color: "rgba(239,227,204,0.06)", direction: "rtl" }}>ساسانی</div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} y1={y0} x2={W} y2={y0} stroke={SAND} strokeWidth={3} opacity={0.7} />
        {ticks.map((yr) => {
          const xx = W / 2 + (yr - camYear) * PX;
          if (xx < -60 || xx > W + 60) return null;
          const big = yr % 500 === 0;
          return (
            <g key={yr}>
              <line x1={xx} y1={y0 - (big ? 34 : 18)} x2={xx} y2={y0 + (big ? 34 : 18)} stroke={SAND} strokeWidth={big ? 4 : 2} opacity={0.8} />
              {big && <text x={xx} y={y0 + 90} fill={DUST} fontSize={34} fontFamily={TXT} textAnchor="middle">{fa(yr)}</text>}
            </g>
          );
        })}
        {/* Shapur's reign band */}
        <rect x={W / 2 + (241 - camYear) * PX} y={y0 - 14} width={31 * PX * 3} height={28} fill={RED} opacity={cl((t - w(6, "شاپور")) / 0.3)} />
        {/* today marker */}
        <circle cx={W / 2 + (nowYear - camYear) * PX} cy={y0} r={12} fill={OCHRE} />
      </svg>
      <div style={{ position: "absolute", right: 40, top: y0 - 80, font: `26px "${TXT}"`, color: DUST, direction: "rtl" }}>سال میلادی</div>
      <Title text="شاپور اول ساسانی" at={w(6, "شاپور") - 0.05} y={560} size={104} color={SAND} until={b} />
      <div style={{ position: "absolute", left: 0, width: W, top: 720, textAlign: "center", direction: "rtl", font: `36px "${TXT}"`, color: OCHRE, opacity: cl((t - w(6, "ساسانی")) / 0.3) * cl((b - t) / 0.3) }}>پادشاهی: {fa(241)} تا {fa(272)} میلادی</div>
      <Count from={0} to={1800} a={w(6, "حدود")} b={w(6, "سال") + 0.2} y={1130} size={110} color={SAND} prefix="حدود " suffix=" سال پیش" until={b} />
      <Tag text="امروز" at={a + 0.1} x={W / 2 + (nowYear - camYear) * PX} y={y0} dx={0} dy={-110} until={w(6, "ساسانی")} color={OCHRE} size={34} />
    </AbsoluteFill>
  );
};

// ── scene: Safavid girih card ──
const Girih: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const t = useT();
  const d = eOut(io(t, a, a + 1.4));
  const star = (cx: number, cy: number, r: number, key: string) => {
    const pts: string[] = [];
    for (let i = 0; i < 16; i++) { const ang = (Math.PI * 2 * i) / 16 - Math.PI / 2; const rr = i % 2 ? r * 0.55 : r; pts.push(`${cx + rr * Math.cos(ang)},${cy + rr * Math.sin(ang)}`); }
    return <polygon key={key} points={pts.join(" ")} fill="none" stroke={OCHRE} strokeWidth={2.2} strokeDasharray="900" strokeDashoffset={900 * (1 - d)} opacity={0.5} />;
  };
  const items = [];
  for (let r = -1; r < 12; r++) for (let c = -1; c < 7; c++) items.push(star(c * 180 + (r % 2 ? 90 : 0), r * 160 + ((t - a) * 18) % 160, 74, `${r}-${c}`));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.55 * cl((b - t) / 0.3) }}>
      {items}
    </svg>
  );
};

// ── scene: the old city plan (symbolic) that fills, burns and empties ──
const HOUSES = Array.from({ length: 230 }, (_, i) => {
  const ang = rnd(i) * Math.PI * 2, rad = 120 + Math.sqrt(rnd(i * 5 + 1)) * 300;
  return { x: 540 + rad * Math.cos(ang) * 1.05, y: 900 + rad * Math.sin(ang) * 0.92, s: 13 + 9 * rnd(i * 9), r: (rnd(i * 13) - 0.5) * 30, out: rnd(i * 17) };
}).filter((hh) => !(Math.abs(hh.x - 540) < 120 && Math.abs(hh.y - 900) < 120));
const WALL = Array.from({ length: 28 }, (_, i) => { const a = (Math.PI * 2 * i) / 28; const r = 450 + 22 * Math.sin(i * 1.7); return [540 + r * Math.cos(a) * 1.05, 900 + r * Math.sin(a) * 0.95]; });
const CityPlan: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const t = useT();
  const wallD = "M" + WALL.map((p) => p.join(",")).join(" L") + " Z";
  const build = io(t, ls(8) - 0.2, le(8));
  const war = w(10, "جنگ"), loot1 = w(10, "غارت"), loot2 = w(10, "غارت", 2), fear = w(10, "ناامنی");
  const leaveA = ls(11), leaveB = le(11) + 0.2;
  const shake = (t > war && t < war + 0.3 ? 8 : 0) + (t > loot1 && t < loot1 + 0.25 ? 6 : 0) + (t > loot2 && t < loot2 + 0.25 ? 6 : 0) + (t > fear && t < fear + 0.35 ? 9 : 0);
  const sx = shake * Math.sin(t * 90), sy = shake * Math.cos(t * 77);
  const burn = cl((t - war) / 0.6);
  const desat = cl((t - fear) / 0.8);
  const cam = 0.84 + 0.05 * io(t, a, b);
  const icon = (x: number, y: number, at: number, kind: string, label: string) => {
    if (t < at) return null;
    const k = eOut(io(t, at, at + 0.3));
    return (
      <g key={kind} transform={`translate(${x} ${y}) scale(${k})`}>
        {kind === "arg" && <><rect x={-60} y={-60} width={120} height={120} fill="#3a2c1e" stroke={SAND} strokeWidth={4} />{[-60, -30, 0, 30].map((xx) => <rect key={xx} x={xx} y={-74} width={16} height={14} fill={SAND} />)}</>}
        {kind === "bath" && <>{[[-30, 0], [30, 0], [0, -34]].map(([xx, yy], i) => <circle key={i} cx={xx} cy={yy} r={28} fill="#3a2c1e" stroke={SAND} strokeWidth={4} />)}</>}
        {kind === "mosque" && <><circle cx={0} cy={0} r={40} fill="#3a2c1e" stroke={SAND} strokeWidth={4} /><rect x={48} y={-70} width={16} height={110} fill={SAND} /></>}
        {kind === "school" && <><rect x={-55} y={-45} width={110} height={90} fill="none" stroke={SAND} strokeWidth={10} /><rect x={-20} y={-12} width={40} height={24} fill={OCHRE} /></>}
        <text x={0} y={kind === "arg" ? 110 : 90} fill={OCHRE} fontSize={38} fontFamily={BLACK} textAnchor="middle" style={{ direction: "rtl" }}>{label}</text>
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Paper tint={`rgb(${lerp(42, 60, burn * (1 - desat))},${lerp(32, 22, burn)},${lerp(22, 16, burn)})`} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `saturate(${1 - 0.8 * desat})` }}>
        <g transform={`translate(${540 + sx} ${900 + sy}) scale(${cam}) translate(-540 -900)`}>
          <path d={wallD} fill="rgba(239,227,204,0.04)" stroke={SAND} strokeWidth={6} strokeDasharray="3200" strokeDashoffset={3200 * (1 - eOut(io(t, a, a + 0.8)))} />
          {WALL.filter((_, i) => i % 4 === 0).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={18 * eOut(io(t, a + 0.4 + i * 0.05, a + 0.7 + i * 0.05))} fill={INK} stroke={SAND} strokeWidth={4} />)}
          {/* bazaar: a long covered street */}
          <rect x={360} y={1060} width={360 * eOut(io(t, a + 0.3, a + 1))} height={26} fill={OCHRE} opacity={0.75} />
          {HOUSES.map((hh, i) => {
            const on = build * HOUSES.length > i;
            if (!on) return null;
            const gone = t > leaveA ? cl((t - (leaveA + hh.out * (leaveB - leaveA - 0.3))) / 0.25) : 0;
            const looted = (t > loot1 && hh.out < 0.18) || (t > loot2 && hh.out > 0.82);
            const fire = t > war && hh.out > 0.4 && hh.out < 0.52 ? 0.5 + 0.5 * Math.sin(t * 30 + i) : 0;
            const fill = fire ? RED : looted ? "#2b2119" : SAND;
            return <rect key={i} x={hh.x - hh.s / 2} y={hh.y - hh.s / 2} width={hh.s} height={hh.s} transform={`rotate(${hh.r} ${hh.x} ${hh.y})`} fill={fill} opacity={(0.82 - 0.4 * (looted ? 1 : 0)) * (1 - gone)} />;
          })}
          {icon(540, 860, w(8, "ارگ"), "arg", "ارگ")}
          {icon(330, 760, w(8, "حموم‌های"), "bath", "حمام")}
          {icon(760, 760, w(8, "مسجد"), "mosque", "مسجد")}
          {icon(700, 1180, w(8, "مدرسه"), "school", "مدرسه")}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 40, top: 238, direction: "rtl", font: `22px "${TXT}"`, color: DUST, padding: "5px 12px", background: "rgba(0,0,0,0.38)", borderRadius: 8 }}>طرح نمادین شهر قدیم · نه نقشه‌ی دقیق</div>
    </AbsoluteFill>
  );
};

// ── scene: soil strata down to the prehistoric village ──
const Strata: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const t = useT();
  const k = eIO(io(t, a, w(12, "هفت") + 0.1));
  const depth = lerp(0, 1500, k);
  const layers = [
    { h: 420, c: "#5a4630", label: "خرابه‌های شهر قدیم" },
    { h: 380, c: "#4a3826", label: "دوره‌های اسلامی" },
    { h: 340, c: "#3b2c1e", label: "" },
    { h: 300, c: "#2f2318", label: "" },
    { h: 700, c: "#241a12", label: "هزاره‌ی ششم و پنجم پیش از میلاد" },
  ];
  let y = 700;
  const glow = io(t, w(12, "روستای"), w(12, "هفت"));
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 0, top: -depth, width: W, height: 4000 }}>
        {/* sky + ruin silhouettes */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 700, background: "linear-gradient(180deg,#2a2018 0%, #6b4f33 100%)" }} />
        <svg width={W} height={700} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M0,700 L0,560 L120,560 L120,500 L170,470 L220,500 L220,560 L380,560 L380,520 Q430,440 480,520 L480,560 L700,560 L700,480 L760,480 L760,560 L900,560 L900,530 L1080,530 L1080,700 Z" fill="#1a130d" />
        </svg>
        {layers.map((l, i) => {
          const top = y; y += l.h;
          const deep = i === layers.length - 1;
          return (
            <div key={i} style={{ position: "absolute", left: 0, top, width: W, height: l.h, background: `repeating-linear-gradient(${i % 2 ? 12 : -8}deg, ${l.c} 0 18px, rgba(0,0,0,0.12) 18px 22px), ${l.c}`, borderTop: "3px solid rgba(0,0,0,0.35)" }}>
              {l.label && <div style={{ position: "absolute", right: 60, top: deep ? 580 : 40, direction: "rtl", font: `40px "${BLACK}"`, color: deep ? OCHRE : DUST }}>{l.label}</div>}
              {deep && (
                <svg width={W} height={l.h} style={{ position: "absolute", inset: 0 }}>
                  <ellipse cx={540} cy={300} rx={380} ry={120} fill={OCHRE} opacity={0.18 + 0.3 * glow} filter="blur(30px)" />
                  {[[380, 280], [520, 320], [640, 270], [740, 330], [450, 360]].map(([x, yy], j) => (
                    <path key={j} d={`M${x},${yy} q30,-34 60,0 q-30,22 -60,0`} fill={OCHRE} opacity={0.4 + 0.6 * glow} transform={`rotate(${j * 23 - 30} ${x + 30} ${yy})`} />
                  ))}
                  {[[300, 420], [800, 400], [560, 440]].map(([x, yy], j) => <rect key={"q" + j} x={x} y={yy} width={70} height={40} rx={6} fill="none" stroke={OCHRE} strokeWidth={4} opacity={0.3 + 0.6 * glow} />)}
                </svg>
              )}
            </div>
          );
        })}
      </div>
      {/* depth gauge */}
      <div style={{ position: "absolute", left: 50, top: 420, width: 8, height: 900, background: "rgba(239,227,204,0.15)", borderRadius: 4 }}>
        <div style={{ position: "absolute", left: -8, top: 900 * k - 12, width: 24, height: 24, borderRadius: 12, background: OCHRE }} />
      </div>
      <Count from={0} to={7000} a={w(12, "هفت") - 0.15} b={w(12, "ساله") + 0.1} y={520} size={170} color={OCHRE} prefix="تا " suffix=" سال" until={b} sub="ردّ یک روستای پیش از تاریخ" />
    </AbsoluteFill>
  );
};

// ── the film ──
const Frame: React.FC<{ t: number }> = ({ t }) => {
  const S = {
    hookA: 0, hookB: w(1, "که") - 0.05, hookC: w(1, "که") - 0.05, hookEnd: ls(2) - 0.05,
    split: ls(2) - 0.05, live: w(2, "یه") - 0.05, mapA: ls(3) - 0.08, issA: w(3, "تو") - 0.05,
    zag: ls(4) - 0.05, dance: w(4, "مردمی") - 0.05, kil: w(4, "گویش") - 0.05,
    ghost: ls(5) - 0.08, time: ls(6) - 0.06, safa: ls(7) - 0.06, plan: ls(8) - 0.25, q: ls(9) - 0.08,
    war: ls(10) - 0.1, leave: ls(11) - 0.05, black: le(11) + 0.35, dig: ls(12) - 0.05, strata: w(12, "خرابه‌ها") - 0.1,
    carav: ls(13) - 0.08, close: ls(14) - 0.1, cta: ls(15) - 0.08, end: V16_END,
  };
  const on = (a: number, b: number) => t >= a && t < b;
  const punch = (a: number) => 1 + 0.035 * (1 - eOut(io(t, a, a + 0.35)));
  return (
    <FootageTime.Provider value={t}>
      <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
        {/* 1 · hook: a whole city… */}
        {on(S.hookA, S.hookB) && (
          <AbsoluteFill style={{ transform: `scale(${punch(0)})` }}>
            <Photo p={P.arches} a={0} b={S.hookB} focus={[0.5, 0.5]} z={[1.0, 1.12]} grade="contrast(1.08) saturate(0.95) sepia(0.12)" />
            <Shade />
            <Dust n={50} o={0.5} />
            <Tag text="بازار" at={w(1, "بازار")} x={330} y={1060} dx={-60} dy={-170} until={S.hookB} />
            <Tag text="کاروانسرا" at={w(1, "کاروانسرا")} x={760} y={900} dx={40} dy={-200} until={S.hookB} />
            <Count from={0} to={1000} a={w(1, "بیشتر")} b={w(1, "خونه…")} y={1080} size={120} prefix="بیش از " suffix=" خونه" until={S.hookB} />
            <Credit text={P.arches.credit} a={0} b={S.hookB} />
          </AbsoluteFill>
        )}
        {/* …that nobody lives in */}
        {on(S.hookC, S.hookEnd) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.hookC)})` }}>
            <Print p={P.dome} a={S.hookC} b={S.hookEnd + 0.3} y={380} tilt={[6, 12, 2, -4]} grade="saturate(0.35) contrast(1.1) brightness(0.9)" />
            <Dust n={70} o={0.6} seed={2} />
            <Count from={1000} to={0} a={w(1, "هیچ‌کس")} b={w(1, "نمی‌کنه.") + 0.2} y={1120} size={140} color={RED} suffix=" نفر" sub="جمعیت امروز" />
            <Credit text={P.dome.credit} a={S.hookC} b={S.hookEnd} />
          </AbsoluteFill>
        )}
        {/* 2 · and right next to it, a living city: Dehdasht (split screen: grey ruins / colour life) */}
        {on(S.split, S.mapA) && (
          <AbsoluteFill>
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: lerp(H / 2, 0, eIO(io(t, S.live, S.live + 0.6))), overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: "translateY(-25%)" }}>
                <Photo p={P.arches} a={S.split} b={S.live + 1} focus={[0.3, 0.5]} z={[1.2, 1.25]} grade="grayscale(1) brightness(0.7)" />
              </div>
            </div>
            <div style={{ position: "absolute", left: 0, top: lerp(H / 2, 0, eIO(io(t, S.live, S.live + 0.6))), width: W, height: H, overflow: "hidden" }}>
              <Photo p={P.danceA} a={S.split} b={S.mapA} focus={[0.55, 0.55]} z={[1.0, 1.1]} pan={[0.08, 0]} grade="saturate(1.1) contrast(1.05)" />
            </div>
            <div style={{ position: "absolute", left: 0, top: lerp(H / 2, 0, eIO(io(t, S.live, S.live + 0.6))) - 3, width: W, height: 6, background: OCHRE, opacity: 1 - io(t, S.live, S.live + 0.6) }} />
            <Shade top={0.5} bottom={0.75} />
            <div style={{ position: "absolute", right: 50, top: 300, direction: "rtl", font: `34px "${BLACK}"`, color: SAND, opacity: 1 - io(t, S.live, S.live + 0.3) }}>شهر قدیم</div>
            <div style={{ position: "absolute", right: 50, top: H / 2 + 30, direction: "rtl", font: `34px "${BLACK}"`, color: OCHRE, opacity: 1 - io(t, S.live, S.live + 0.3) }}>شهر امروز</div>
            <Title text="دهدشت" at={w(2, "دهدشت.") - 0.05} y={430} size={230} glow />
            <Credit text={P.danceA.credit} a={S.split} b={S.mapA} />
          </AbsoluteFill>
        )}
        {/* 3 · county seat of Kohgiluyeh, on the slopes of the Zagros */}
        {on(S.mapA, S.issA) && <IranMap a={S.mapA} zoomAt={w(3, "کهگیلویه‌ست،")} b={S.issA} />}
        {on(S.issA, S.zag) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.issA)})` }}>
            <Photo p={P.iss} a={S.issA} b={S.zag} focus={[0.5, 0.5]} z={[1.0, 1.18]} pan={[0.06, 0]} grade="brightness(0.62) contrast(1.15) saturate(0.9) sepia(0.25)" />
            <Shade />
            <Title text="زاگرس" at={w(3, "زاگرس.") - 0.05} y={560} size={200} />
            <Credit text={P.iss.credit} a={S.issA} b={S.zag} />
          </AbsoluteFill>
        )}
        {/* 4 · ~60,000 people; Lurs, handkerchief dance, Luri */}
        {on(S.zag, S.dance) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.zag)})` }}>
            <Photo p={P.zagros} a={S.zag} b={S.dance} focus={[0.6, 0.5]} z={[1.0, 1.1]} pan={[-0.1, 0]} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,5,0.75) 0%, rgba(10,7,5,0.55) 30%, rgba(10,7,5,0) 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.7) 100%)" }} />
            <Count from={0} to={57036} a={w(4, "شصت") - 0.1} b={w(4, "نفر") + 0.4} y={480} size={140} suffix=" نفر" sub="جمعیت دهدشت · سرشماری ۱۳۹۵" />
            <Credit text={P.zagros.credit} a={S.zag} b={S.dance} />
          </AbsoluteFill>
        )}
        {on(S.dance, S.kil) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.dance)})` }}>
            <Print p={P.danceB} a={S.dance} b={S.kil + 0.4} y={560} tilt={[4, -12, 2, 6]} />
            <Tag text="لُر" at={w(4, "لُر،")} x={640} y={760} dx={80} dy={-260} />
            <Tag text="رقص دستمال" at={w(4, "رقص")} x={420} y={820} dx={-80} dy={-330} />
            <Credit text={P.danceB.credit} a={S.dance} b={S.kil} />
          </AbsoluteFill>
        )}
        {on(S.kil, S.ghost) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.kil)})` }}>
            <Photo p={P.kilims} a={S.kil} b={S.ghost} focus={[0.5, 0.75]} z={[1.15, 1.3]} grade="brightness(0.6) contrast(1.05)" />
            <Shade />
            <Title text="گویش لری" at={w(4, "گویش")} y={560} size={130} />
            <Credit text={P.kilims.credit} a={S.kil} b={S.ghost} />
          </AbsoluteFill>
        )}
        {/* 5 · but the empty city next to them: Belad-e Shapur */}
        {on(S.ghost, S.time) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.ghost)})` }}>
            <Photo p={P.arches} a={S.ghost} b={S.time} focus={[0.8, 0.5]} z={[1.35, 1.2]} grade="saturate(0.5) sepia(0.35) contrast(1.1) brightness(0.8)" />
            <Shade top={0.55} />
            <Dust n={60} o={0.55} seed={3} />
            <Title text="بلادشاپور" at={w(5, "بلادشاپوره.") - 0.05} y={470} size={190} />
            <Stamp text="ثبت ملی" sub={`${fa(1364)} خورشیدی`} at={w(5, "بلادشاپوره.") + 0.55} x={760} y={830} rot={-9} size={58} />
            <Credit text={P.arches.credit} a={S.ghost} b={S.time} />
          </AbsoluteFill>
        )}
        {/* 6 · Shapur I, ~1,800 years ago */}
        {on(S.time, S.safa) && <Timeline a={S.time} b={S.safa} />}
        {/* 7 · peak under the Safavids: Dar al-Molk */}
        {on(S.safa, S.plan) && (
          <AbsoluteFill>
            <Photo p={P.carav} a={S.safa} b={S.plan} focus={[0.5, 0.22]} z={[1.05, 1.15]} grade="brightness(0.42) sepia(0.45) saturate(0.8)" />
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(18,14,10,0.15) 0%, rgba(18,14,10,0.8) 75%)" }} />
            <Girih a={S.safa} b={S.plan} />
            <Title text="صفوی" at={w(7, "صفوی") - 0.1} y={420} size={120} color={OCHRE} />
            <Title text="دارالمُلک" at={w(7, "«دارالمُلک»") - 0.05} y={640} size={200} glow />
            <div style={{ position: "absolute", left: 0, width: W, top: 930, textAlign: "center", direction: "rtl", font: `46px "${BLACK}"`, color: SAND, opacity: cl((t - w(7, "کهگیلویه")) / 0.3) }}>پایتخت ولایت کهگیلویه</div>
          </AbsoluteFill>
        )}
        {/* 8–11 · the city fills… why did it empty? war, looting, insecurity… people left */}
        {on(S.plan, S.black) && <CityPlan a={S.plan} b={S.black} />}
        {on(S.q, S.war) && (
          <AbsoluteFill style={{ background: "rgba(10,7,5,0.72)" }}>
            <Title text="چرا خالی شد؟" at={w(9, "پس")} y={700} size={150} color={OCHRE} dur={0.4} />
          </AbsoluteFill>
        )}
        {on(S.war, S.leave) && (
          <AbsoluteFill>
            {[["جنگ", w(10, "جنگ")], ["غارت", w(10, "غارت")], ["ناامنی", w(10, "ناامنی")]].map(([txt, at], i) => (
              <Stamp key={i} text={txt as string} at={at as number} x={[300, 780, 540][i]} y={[390, 450, 900][i]} rot={[-10, 7, -4][i]} size={[92, 92, 120][i]} />
            ))}
          </AbsoluteFill>
        )}
        {on(S.leave, S.black) && (
          <AbsoluteFill>
            <div style={{ position: "absolute", left: 0, width: W, top: 262, textAlign: "center", direction: "rtl", font: `40px "${BLACK}"`, color: OCHRE, opacity: cl((t - w(11, "قاجار،")) / 0.3) }}>دوره‌ی قاجار</div>
            <Count from={1000} to={0} a={w(11, "مردم")} b={le(11) + 0.2} y={330} size={96} color={RED} suffix=" خونه‌ی روشن" />
          </AbsoluteFill>
        )}
        {/* act break: 1.4 s of dark, dust and wind */}
        {on(S.black, S.dig) && (
          <AbsoluteFill style={{ background: "#060403" }}>
            <Dust n={40} o={0.35} seed={7} />
          </AbsoluteFill>
        )}
        {/* 12 · 1404: archaeologists under these ruins… a village up to 7,000 years old */}
        {on(S.dig, S.strata) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.dig)})` }}>
            <Print p={P.dome} a={S.dig} b={S.strata + 0.3} y={520} tilt={[10, 8, 3, -6]} z={[1, 1.1]} grade="contrast(1.08) sepia(0.2)" />
            <Stamp text={`آذر ${fa(1404)}`} at={w(12, "سال") - 0.05} x={300} y={460} rot={-7} size={64} />
            <Tag text="کاوش باستان‌شناسی" at={w(12, "باستان‌شناس‌ها")} x={600} y={1000} dx={60} dy={170} color={OCHRE} size={40} />
            <Credit text={P.dome.credit} a={S.dig} b={S.strata} />
          </AbsoluteFill>
        )}
        {on(S.strata, S.carav) && <Strata a={S.strata} b={S.carav} />}
        {/* 13 · the caravanserai: UNESCO World Heritage */}
        {on(S.carav, S.close) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.carav)})` }}>
            <Photo p={P.carav} a={S.carav} b={S.close} focus={[0.5, 0.36]} z={[1.0, 1.22]} grade="contrast(1.05) saturate(1.05) sepia(0.08)" />
            <Shade top={0.4} bottom={0.75} />
            <Tag text="کاروانسرای دهدشت · صفوی" at={w(13, "کاروانسرای")} x={540} y={1000} dx={0} dy={-330} color={SAND} size={40} />
            <Stamp text="میراث جهانی یونسکو" sub={fa(2023)} at={w(13, "ثبت")} x={540} y={1120} rot={-5} size={66} />
            <Credit text={P.carav.credit} a={S.carav} b={S.close} />
          </AbsoluteFill>
        )}
        {/* 14 · a city whose people left… its story isn't over */}
        {on(S.close, S.cta) && (
          <AbsoluteFill style={{ transform: `scale(${punch(S.close)})` }}>
            <Photo p={P.oaks} a={S.close} b={S.cta} focus={[0.5, 0.5]} z={[1.0, 1.12]} pan={[0.06, -0.03]} grade="sepia(0.18) saturate(1.05) contrast(1.03)" />
            <Shade top={0.55} bottom={0.75} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,5,0) 12%, rgba(10,7,5,0.72) 20%, rgba(10,7,5,0.72) 40%, rgba(10,7,5,0) 50%)" }} />
            <Title text="شهری که مردمش رفتن…" at={ls(14)} y={420} size={84} />
            <Title text="ولی قصه‌ش هنوز تموم نشده." at={w(14, "ولی")} y={560} size={84} color={OCHRE} glow />
            <Credit text={P.oaks.credit} a={S.close} b={S.cta} />
          </AbsoluteFill>
        )}
        {/* 15 · which city next? */}
        {on(S.cta, S.end + 1) && (
          <AbsoluteFill>
            <IranMap a={S.cta} zoomAt={S.cta + 99} b={S.end} cta />
            <Title text="شهر بعدی کجا باشه؟" at={ls(15)} y={1160} size={92} color={SAND} dur={0.45} />
            <div style={{ position: "absolute", left: 0, width: W, top: 1300, textAlign: "center", direction: "rtl", font: `46px "${BLACK}"`, color: OCHRE, opacity: cl((t - w(15, "کامنت")) / 0.3) }}>تو کامنت بنویس ✍️</div>
          </AbsoluteFill>
        )}
        {GRAIN && <Grain w={W} h={H} amount={0.12} />}
        <Vignette strength={0.5} />
        {/* captions: word by word, out of the way of titles */}
        {!on(S.cta, S.end + 1) && !on(S.black, S.dig) && <Captions chunks={CHUNKS} y={1330} w={W} size={54} max={900} font={TXT} accent={OCHRE} />}
      </AbsoluteFill>
    </FootageTime.Provider>
  );
};

const CHUNKS = chunksFrom(VO, 4, ["بلادشاپوره.", "دهدشت.", "زاگرس.", "صفوی", "«دارالمُلک»", "جنگ", "غارت", "غارت،", "ناامنی.", "هفت", "یونسکوئه.", "هیچ‌کس"]);

export const V16Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <Frame t={times ? times[f] ?? 0 : f / fps} />;
};


/** reel cover (1080×1920; the 4:5 middle is what the grid shows) */
export const V16Cover: React.FC = () => (
  <FootageTime.Provider value={2.0}>
    <AbsoluteFill style={{ background: INK }}>
      <Photo p={P.arches} a={0} b={10} focus={[0.5, 0.5]} z={[1.08, 1.08]} grade="contrast(1.12) saturate(1.05) sepia(0.15) brightness(0.95)" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,5,0.2) 0%, rgba(10,7,5,0.1) 30%, rgba(10,7,5,0.55) 62%, rgba(10,7,5,0.9) 100%)" }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 1010, textAlign: "center", direction: "rtl", font: `700 196px/1.2 "${NASKH}"`, color: SAND, textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>شهرِ خالی</div>
      <div style={{ position: "absolute", left: W / 2, top: 1330, transform: "translateX(-50%) rotate(-4deg)", direction: "rtl", whiteSpace: "nowrap", font: `92px "${BLACK}"`, color: RED, border: `8px double ${RED}`, padding: "4px 34px 12px", borderRadius: 12, background: "rgba(10,7,5,0.55)" }}>جمعیت: ۰</div>
      <div style={{ position: "absolute", left: 0, width: W, top: 300, textAlign: "center", direction: "rtl", font: `46px "${BLACK}"`, color: INK }}>
        <span style={{ background: OCHRE, padding: "6px 26px 12px", borderRadius: 12 }}>دهدشت · بلادشاپور</span>
      </div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  </FootageTime.Provider>
);

export const V16_LOOK = [0.5, 2.6, 4.6, 6.4, 8.2, 10.5, 12.4, 14.7, 16.6, 19.9, 21.2, 24.8, 27.0, 29.8, 34.4, 37.9, 40.0, 43.6, 47.6, 49.3, 51.6, 55.0, 57.9, 61.5, 66.4, 69.9];
export const V16Comps: React.FC = () => (
  <>
    <Composition id="V16-Silent" component={V16Video} durationInFrames={Math.round(V16_END * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="V16-Cover" component={V16Cover} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="V16-Look" component={V16Video} durationInFrames={V16_LOOK.length} fps={FPS} width={W} height={H} defaultProps={{ times: V16_LOOK }} />
  </>
);
