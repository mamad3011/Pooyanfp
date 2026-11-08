// V10 · «گاراژِ شاه» — Black Garage, series «ماشینِ آدم‌های معروف», built on the 11-step viral formula.
// Footage: Universal Newsreel 1959 (PD), «News of Iran» newsreels 1957 (Wikimedia Commons, PD), Wikimedia Commons photos of the
// Shah's own Maserati 5000 GT «Scià di Persia», Maserati 450S, Bugatti 57C, Mercedes 600, Museum of Historical Cars of Iran (2025).
// Respectful tone toward the late Shah (owner's rule). Times from the owner's narration (videos/10/vo/words.json).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import CAPS from "./captions.json";
import SHOTS from "./shots.json";

export const V10_FPS = 30;
export const V10_DUR = 69.7;
export const V10_FRAMES = Math.round(V10_DUR * V10_FPS);
export const V10_LOOK = [0.0, 0.6, 1.2, 2.5, 4.6, 6.0, 8.2, 11.0, 13.4, 16.3, 20.5, 24.0, 25.6, 27.8, 29.7, 31.6, 34.0, 36.3, 38.0, 39.0, 40.0, 41.8, 44.3, 47.2, 50.0, 53.0, 55.8, 58.4, 61.8, 65.0, 68.0];

const LAT = "V10Lat", LAT2 = "V10Lat2", FA = "V10Fa", FAB = "V10FaB";
const fh = delayRender("v10 fonts");
Promise.all(
  [[LAT, "v04/fonts/InterDisplay-BlackItalic.otf"], [LAT2, "v04/fonts/InterDisplay-ExtraBoldItalic.otf"], [FA, "fonts/Vazirmatn-Black.ttf"], [FAB, "fonts/Vazirmatn-Bold.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(fh)).catch(() => continueRender(fh));

const C = { ink: "#F4F1EA", red: "#E3262C", gold: "#C9A45C", dim: "rgba(244,241,234,0.6)" };
const SH = "0 10px 34px rgba(0,0,0,0.7), 0 2px 6px rgba(0,0,0,0.65)";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (T: number, at: number, out = 1e9, din = 0.25, dout = 0.2) => Math.min(outQ(p(T, at, din)), 1 - p(T, out - dout, dout));

// ---------- shots: [id, start, kind(vid|img|map), src, move] ----------
type Shot = { id: string; a: number; b: number; kind: string; src: string; move: string };
const LIST: Shot[] = (SHOTS as string[][]).map((r, i, all) => ({ id: r[0], a: +r[1], b: i + 1 < all.length ? +all[i + 1][1] : V10_DUR, kind: r[2], src: r[3], move: r[4] }));
const satAt = (T: number) => (T >= 45.5 && T < 57.1 ? 0.95 : 1.0);

const MapShot: React.FC<{ T: number; s: Shot }> = ({ T, s }) => {
  // stylised equirectangular dot-map: Tehran → the world / → Los Angeles / → Karaj road
  const W = 1080, top = 560, H = 760;
  const xy = (lon: number, lat: number) => [((lon + 180) / 360) * W * 2.1 - W * 0.62, top + ((90 - lat) / 180) * H * 1.7 - H * 0.35];
  const teh = xy(51.4, 35.7), la = xy(-118.2, 34.0);
  const k = clamp((T - s.a) / Math.max(0.1, s.b - s.a));
  const dots: React.ReactNode[] = [];
  for (let gx = 0; gx < 40; gx++) for (let gy = 0; gy < 22; gy++) dots.push(<circle key={`${gx}-${gy}`} cx={gx * 28 + 6} cy={top + gy * 34} r={2} fill="rgba(244,241,234,0.12)" />);
  const scatter = s.src === "out";
  const toLA = s.src === "la";
  const home = s.src === "home";
  const targets = [[-118, 34], [8.5, 47.4], [2.3, 48.9], [-74, 40.7], [-0.1, 51.5], [139.7, 35.7], [12.5, 41.9]].map(([lo, la2]) => xy(lo, la2));
  const e = outQ(p(T, s.a + 0.1, 1.2));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #1b1712 0%, #0b0b0c 75%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {dots}
        {scatter ? targets.map(([x, y], j) => {
          const t = outQ(p(T, s.a + 0.15 + j * 0.12, 0.9));
          return <g key={j}><line x1={teh[0]} y1={teh[1]} x2={lerp(teh[0], x, t)} y2={lerp(teh[1], y, t)} stroke="rgba(201,164,92,0.5)" strokeWidth={2} /><circle cx={lerp(teh[0], x, t)} cy={lerp(teh[1], y, t)} r={7} fill={C.gold} /></g>;
        }) : null}
        {toLA ? (() => {
          const mx = (teh[0] + la[0]) / 2, my = Math.min(teh[1], la[1]) - 260;
          const path = `M ${teh[0]} ${teh[1]} Q ${mx} ${my} ${la[0]} ${la[1]}`;
          return <><path d={path} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray={2400} strokeDashoffset={2400 * (1 - e)} /><circle cx={la[0]} cy={la[1]} r={12 + 22 * (1 - p(T, s.a + 1.2, 0.6))} fill="none" stroke={C.gold} strokeWidth={3} opacity={p(T, s.a + 1.0, 0.2)} /><circle cx={la[0]} cy={la[1]} r={10} fill={C.gold} opacity={p(T, s.a + 1.0, 0.2)} /></>;
        })() : null}
        <circle cx={teh[0]} cy={teh[1]} r={home ? 14 + 18 * (0.5 + 0.5 * Math.sin(T * 6)) : 10} fill={home ? C.red : C.ink} opacity={0.9} />
      </svg>
      {home ? <div style={{ position: "absolute", left: teh[0] - 150, top: teh[1] + 30, width: 300, textAlign: "center", fontFamily: LAT2, fontSize: 30, letterSpacing: 5, color: C.ink }}>TEHRAN</div> : null}
      {toLA ? <div style={{ position: "absolute", left: la[0] - 40, top: la[1] + 30, fontFamily: LAT2, fontSize: 30, letterSpacing: 5, color: C.gold, opacity: p(T, s.a + 1.1, 0.3), whiteSpace: "nowrap" }}>LOS ANGELES</div> : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${lerp(1, 1.05, k)})` }} />
    </AbsoluteFill>
  );
};

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = LIST.findIndex((s) => T >= s.a && T < s.b);
  const s = LIST[Math.max(0, i)];
  const local = Math.max(0, Math.round((T - s.a) * V10_FPS));
  const k = clamp((T - s.a) / Math.max(0.1, s.b - s.a));
  const ent = outQ(p(T, s.a, 0.35));
  const fadeIn = 1;
  let tf = `scale(${lerp(1.0, 1.08, k)})`;
  if (s.move === "out") tf = `scale(${lerp(1.12, 1.0, k)})`;
  if (s.move === "pl") tf = `scale(1.12) translateX(${lerp(40, -40, k)}px)`;
  if (s.move === "pr") tf = `scale(1.12) translateX(${lerp(-40, 40, k)}px)`;
  if (s.move === "up") tf = `scale(1.12) translateY(${lerp(50, -50, k)}px)`;
  const grade = `contrast(1.08) saturate(${satAt(T)}) brightness(${(0.92 * fadeIn).toFixed(2)})`;
  let body: React.ReactNode = null;
  if (s.kind === "map") body = <MapShot T={T} s={s} />;
  else if (s.kind === "vid") body = <OffthreadVideo src={staticFile(`v10/clips/${s.src}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: tf, filter: grade }} />;
  else if (s.kind === "word") body = (
    <AbsoluteFill>
      <Img src={staticFile("v10/img/musblur.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", transform: `scale(${lerp(1.25, 1.12, k)})`, filter: "blur(26px) brightness(0.38) saturate(0.6)" }} />
      <div style={{ position: "absolute", top: 860, width: 1080, textAlign: "center", fontFamily: LAT, fontSize: s.src.length > 8 ? 128 : 168, color: C.ink, letterSpacing: 4,
        transform: `scale(${lerp(1.35, 1, outQ(p(T, s.a, 0.25)))})`, filter: `blur(${(1 - outQ(p(T, s.a, 0.2))) * 10}px)`, textShadow: "0 12px 50px rgba(0,0,0,0.8)" }}>{s.src}</div>
    </AbsoluteFill>
  );
  else body = <Img src={staticFile(`v10/img/${s.src}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", transform: tf, filter: grade }} />;
  return (
    <AbsoluteFill style={{ background: "#050506", overflow: "hidden" }}>
      <Sequence from={f - local} layout="none"><AbsoluteFill style={{ opacity: s.kind === "map" || s.id === "s00" ? 1 : lerp(0.25, 1, ent) }}>{body}</AbsoluteFill></Sequence>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 22%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.6) 80%, rgba(0,0,0,0.85) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 75% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- type ----------
const Tag: React.FC<{ T: number; at: number; out: number; text: string; sub?: string; y?: number; color?: string }> = ({ T, at, out, text, sub, y = 300, color = C.ink }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.35));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 16}px)`, opacity: v, textAlign: "center" }}>
      <div style={{ fontFamily: LAT2, fontSize: 40, letterSpacing: 9, paddingLeft: 9, color, textShadow: SH, whiteSpace: "nowrap", direction: "ltr" }}>{text}</div>
      <div style={{ height: 5, width: e * 170, background: C.red, margin: "12px auto 0", transform: "skewX(-15deg)" }} />
      {sub ? <div style={{ fontFamily: LAT2, fontSize: 22, letterSpacing: 6, color: C.dim, marginTop: 12, direction: "ltr", whiteSpace: "nowrap" }}>{sub}</div> : null}
    </div>
  );
};
const Big: React.FC<{ T: number; at: number; out: number; children: React.ReactNode; y?: number; size?: number; fa?: boolean; color?: string }> = ({ T, at, out, children, y = 470, size = 190, fa, color = C.ink }) => {
  const v = vis(T, at, out, 0.18);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.25));
  return <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${lerp(1.35, 1, e) * (1 + p(T, at, 6) * 0.04)})`, opacity: v, filter: `blur(${(1 - e) * 10}px)`, fontFamily: fa ? FA : LAT, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap", direction: fa ? "rtl" : "ltr", textShadow: SH }}>{children}</div>;
};
const Name: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 5.15, 7.0, 0.3, 0.25);
  if (v <= 0) return null;
  const e = outQ(p(T, 5.15, 0.4));
  return (
    <div style={{ position: "absolute", left: 70, top: 1180, opacity: v, direction: "rtl", textAlign: "right", right: 70 }}>
      <div style={{ fontFamily: FA, fontSize: 70, color: C.ink, textShadow: SH, transform: `translateX(${(1 - e) * -30}px)` }}>محمدرضا شاه پهلوی</div>
      <div style={{ height: 5, width: e * 260, background: C.red, marginTop: 10, marginRight: 0, marginLeft: "auto", transform: "skewX(-15deg)" }} />
      <div style={{ fontFamily: LAT2, fontSize: 24, letterSpacing: 6, color: C.dim, marginTop: 12, direction: "ltr", textAlign: "right" }}>SHAH OF IRAN · 1941–1979</div>
    </div>
  );
};
// formula rule 5: a fixed counter from the 'aha' to the end
const Counter: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 31.4, 63.4, 0.4, 0.4);
  if (v <= 0) return null;
  const n = Math.round(lerp(1, 34, outQ(p(T, 31.4, 1.0))));
  return (
    <div style={{ position: "absolute", right: 44, top: 110, opacity: v, direction: "ltr", display: "flex", alignItems: "center", gap: 12, padding: "8px 18px", background: "rgba(11,11,12,0.7)", border: "2px solid rgba(201,164,92,0.5)", borderRadius: 8 }}>
      <span style={{ fontFamily: LAT2, fontSize: 20, letterSpacing: 5, color: C.dim }}>5000 GT</span>
      <span style={{ fontFamily: LAT, fontSize: 38, color: C.gold }}>{n}</span>
      <span style={{ fontFamily: LAT2, fontSize: 20, letterSpacing: 5, color: C.dim }}>MADE</span>
    </div>
  );
};

type W = { w: string; s: number; e: number; kw: boolean };
type Cap = { a: number; b: number; words: W[] };
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const c = (CAPS as Cap[]).find((x) => T >= x.a - 0.05 && T < x.b + 0.12);
  if (!c) return null;
  const v = vis(T, c.a - 0.05, c.b + 0.12, 0.08, 0.1);
  const big = c.words.length <= 2;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1420, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 20px", direction: "rtl", opacity: v }}>
      {c.words.map((w, j) => {
        const on = T >= w.s - 0.04;
        const e = outQ(p(T, w.s - 0.04, 0.14));
        return <span key={j} style={{ fontFamily: FA, fontSize: big ? 96 : 78, lineHeight: 1.25, color: w.kw && on ? C.red : C.ink, opacity: on ? 1 : 0.32, textShadow: "0 6px 24px rgba(0,0,0,0.9)", transform: `translateY(${(1 - e) * 10}px) scale(${on ? lerp(1.1, 1, e) : 1})`, display: "inline-block" }}>{w.w}</span>;
      })}
    </div>
  );
};

const Quote: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 57.0, 60.25, 0.4, 0.3);
  if (v <= 0) return null;
  const e = outQ(p(T, 57.1, 0.6));
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.2) 0%, rgba(11,11,12,0.7) 50%, rgba(11,11,12,0.9) 100%)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 1060, textAlign: "center", direction: "rtl", fontFamily: FA, fontSize: 104, lineHeight: 1.35, color: C.ink, opacity: e, transform: `scale(${lerp(1.06, 1, e)})`, textShadow: SH }}>
        بعضی گاراژها… یه تیکه از <span style={{ color: C.gold }}>تاریخِ ایرانن</span>.
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, 63.5, 1e9, 0.4);
  if (v <= 0) return null;
  const e = outQ(p(T, 64.75, 0.5));
  return (
    <AbsoluteFill style={{ opacity: v, background: "radial-gradient(ellipse 80% 60% at 50% 42%, #1b1712 0%, #0b0b0c 75%)" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ position: "absolute", left: 430, top: 330, width: 220, height: 220, borderRadius: 110 }} />
      <div style={{ position: "absolute", top: 640, width: 1080, textAlign: "center", fontFamily: LAT2, fontSize: 32, letterSpacing: 12, color: C.dim }}>NEXT EPISODE</div>
      <div style={{ position: "absolute", top: 720, width: 1080, textAlign: "center", fontFamily: FA, fontSize: 130, color: C.ink, opacity: e, transform: `scale(${lerp(1.15, 1, e)})`, direction: "rtl", textShadow: SH }}>ملکه، پشتِ فرمون</div>
      <div style={{ position: "absolute", top: 930, width: 1080, textAlign: "center", fontFamily: FAB, fontSize: 52, color: C.ink, opacity: outQ(p(T, 66.9, 0.4)), direction: "rtl" }}>و ولیعهدِ عربستان، روی صندلیِ <span style={{ color: C.red }}>شاگرد</span></div>
      <div style={{ position: "absolute", top: 1700, width: 1080, textAlign: "center", fontFamily: LAT2, fontSize: 28, letterSpacing: 8, color: C.dim }}>@BLACKGARAGE.MEDIA</div>
    </AbsoluteFill>
  );
};

const Credit: React.FC<{ T: number }> = ({ T }) => {
  const s = LIST.find((x) => T >= x.a && T < x.b);
  const CR: Record<string, string> = { modena: "PHOTO: MODENA 1959 · PUBLIC DOMAIN", proto: "PHOTO: WIKIMEDIA COMMONS · CC BY-SA 3.0", engine: "PHOTO: WIKIMEDIA COMMONS · CC BY-SA 3.0",
    bugatti: "PHOTO: TAURUSEMERALD / WIKIMEDIA COMMONS · CC BY-SA 4.0", mus1: "PHOTO: SOBHAN FARAJVAN / TEHRAN PICTURE AGENCY · CC BY 4.0", shah1970: "PHOTO: MARKKU LEPOLA / FINNISH HERITAGE AGENCY · CC BY 4.0" };
  ["mus2", "mus3", "musdark", "mercedes"].forEach((k) => (CR[k] = CR.mus1));
  const txt = !s ? "" : s.kind === "vid" ? "ARCHIVE: NEWSREEL (PUBLIC DOMAIN)" : s.kind === "img" ? CR[s.src] ?? "PHOTO: WIKIMEDIA COMMONS · CC BY 2.0" : "";
  return txt && T < 63.5 ? <div style={{ position: "absolute", left: 44, top: 1630, fontFamily: LAT2, fontSize: 18, letterSpacing: 3, color: "rgba(244,241,234,0.45)" }}>{txt}</div> : null;
};

const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    <Big T={T} at={-0.3} out={4.1} y={420} size={118} fa>فقط برای <span style={{ color: C.red }}>یه نفر</span></Big>
    <Name T={T} />
    <Tag T={T} at={14.6} out={18.1} text="1958 · ۱۳۳۷" sub="TEHRAN" />
    <Tag T={T} at={18.2} out={22.9} text="MODENA · ITALY" sub="OFFICINE ALFIERI MASERATI" />
    <Tag T={T} at={22.95} out={26.2} text="MASERATI 450S" sub="RACE ENGINE · V8" />
    <Big T={T} at={26.3} out={29.1} y={430} size={200}>5000 <span style={{ color: C.red }}>GT</span></Big>
    <Big T={T} at={29.15} out={30.35} y={430} size={84} fa color={C.gold}>«شاهِ ایران»</Big>
    <Big T={T} at={30.4} out={32.95} y={430} size={260}>34</Big>
    <Tag T={T} at={33.0} out={37.4} text="MUSEUM OF HISTORICAL CARS" sub="TEHRAN · 2025" />
    <Big T={T} at={43.2} out={45.5} y={480} size={240} color={C.red}>?</Big>
    <Tag T={T} at={45.65} out={48.95} text="BUGATTI 57C · 1939" sub="WEDDING GIFT · FRENCH GOVERNMENT" />
    <Tag T={T} at={49.0} out={51.2} text="PETERSEN MUSEUM" sub="LOS ANGELES · USA" color={C.gold} />
    <Tag T={T} at={51.3} out={54.75} text="MERCEDES-BENZ 600" sub="BULLETPROOF" />
    <Tag T={T} at={54.85} out={57.0} text="KARAJ ROAD" sub="MUSEUM OF HISTORICAL CARS · TEHRAN" color={C.gold} />
    <Quote T={T} />
    <EndCard T={T} />
  </>
);

export const V10Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V10_FPS;
  const quiet = (T >= 57.0 && T < 60.3) || T >= 63.5;
  return (
    <AbsoluteFill style={{ background: "#0b0b0c" }}>
      <Footage T={T} />
      <Overlays T={T} />
      <Counter T={T} />
      {quiet ? null : <Captions T={T} />}
      <Credit T={T} />
    </AbsoluteFill>
  );
};
export const V10Look: React.FC = () => <V10Video times={V10_LOOK} />;
