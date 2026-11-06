// V08 · «زانتیا: ۲۵ سال جلوتر» — vertical reel for Black Garage, built on the 11-step viral formula (docs/viral-formula.md).
// Footage: the owner's Xantia clips and photos (uploads/v08, plates blurred), official Citroën film (Xantia Activa «test de l'élan»
// ad, VideoCitro Activa promo, Activa system animation), km77.com moose-test archive, the 1997 Mercedes A-Class elk test.
// Clips are pre-cut to 1080x1920 by videos/08/tools/prep.py; every time here comes from the owner's narration (videos/08/vo/words.json).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";
import SHOTS from "./shots.json";
import CAPS from "./captions.json";

export const V08_FPS = 30;
export const V08_DUR = 95.0;
export const V08_FRAMES = Math.round(V08_DUR * V08_FPS);
export const V08_LOOK = [0.5, 2.2, 3.5, 5.0, 6.8, 8.8, 11.0, 13.2, 14.8, 16.2, 18.4, 20.8, 23.2, 25.8, 29.5, 32.8, 34.8, 37.2, 39.4, 40.9, 43.2, 45.6, 47.3, 47.7, 48.1, 48.5, 48.9, 50.5, 52.6, 55.0, 57.4, 60.8, 63.8, 65.6, 68.0, 69.0, 70.4, 71.4, 73.5, 76.5, 79.6, 83.0, 86.2, 88.5, 91.5, 94.2];

// ---------- fonts ----------
const LAT = "V08Lat";
const LAT2 = "V08Lat2";
const FA = "V08Fa";
const FAB = "V08FaB";
const fh = delayRender("v08 fonts");
Promise.all(
  [
    [LAT, "v04/fonts/InterDisplay-BlackItalic.otf"],
    [LAT2, "v04/fonts/InterDisplay-ExtraBoldItalic.otf"],
    [FA, "fonts/Vazirmatn-Black.ttf"],
    [FAB, "fonts/Vazirmatn-Bold.ttf"],
  ].map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f))),
)
  .then(() => continueRender(fh))
  .catch(() => continueRender(fh));

// ---------- brand (docs/instagram-black-garage.md) ----------
const C = { ink: "#F4F1EA", red: "#E3262C", black: "#0B0B0C", asph: "#3A3A3D", sepia: "#B98B5E", dim: "rgba(244,241,234,0.55)" };
const SH = "0 10px 34px rgba(0,0,0,0.65), 0 2px 6px rgba(0,0,0,0.6)";

// ---------- math ----------
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - x, 4);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (T: number, at: number, out = 1e9, din = 0.22, dout = 0.18) => Math.min(outQ(p(T, at, din)), 1 - p(T, out - dout, dout));
const jitter = (T: number, amp: number, seed: string) => {
  const n = Math.floor(T * 40);
  return [(random(`x${seed}${n}`) - 0.5) * 2 * amp, (random(`y${seed}${n}`) - 0.5) * 2 * amp];
};

// ---------- story beats (seconds, from the narration) ----------
const B = {
  promise: 10.3, value1: 14.58, loop1: 27.61, value2: 34.02, zero: 40.09, sphere: 41.9, montage: 47.05, invite: 49.1,
  loop2: 53.78, mehr: 60.16, record: 64.21, twist1: 67.6, broke: 69.71, twist2: 72.2, value3: 81.85, cta: 87.4, next: 90.05,
};

// ---------- shots ----------
type Shot = { id: string; a: number; b: number; src: string; mode: string };
const SH_LIST: Shot[] = (SHOTS as (string | number)[][]).map((r, i, all) => ({
  id: r[0] as string, a: r[1] as number, b: i + 1 < all.length ? (all[i + 1][1] as number) : V08_DUR, src: r[2] as string, mode: r[3] as string,
}));
const ARCHIVE: Record<string, string> = {
  km: "ARCHIVE: km77.com", km4: "ARCHIVE: km77.com", acl: "ARCHIVE: 1997 ELK TEST", elk: "FILM: CITROËN", sys: "FILM: CITROËN", ad96: "FILM: CITROËN", ad2: "FILM: CITROËN", fr: "FILM: CITROËN",
};
const WHIP = new Set(["s02", "s05", "s08", "s10", "s19", "s21", "s22", "s27", "s28", "s29", "m1", "m2", "m3", "m4", "m5"]);
const FLASH = new Set(["s01", "s04", "s09", "s22", "m1", "s32"]);
// colour by section: warm memory, cold archive, grey loss
const satAt = (T: number) => {
  let s = 1.06;
  s = lerp(s, 0.35, p(T, B.loop1, 0.6) * (1 - p(T, B.value2, 0.4)));
  s = lerp(s, 0.25, p(T, 61.2, 1.5) * (1 - p(T, B.record, 0.3)));
  s = lerp(s, 0.55, p(T, B.twist2, 0.4) * (1 - p(T, B.cta, 0.6)));
  return s;
};

const Photo: React.FC<{ id: string; k: number; grade: string; lift?: boolean }> = ({ id, k, grade }) => {
  const img = staticFile(`v08/img/${id}.jpg`);
  const tall = id === "ptwo";
  return (
    <>
      <Img src={img} style={{ position: "absolute", left: -400, top: -100, width: 1880, height: 2120, objectFit: "cover", filter: `blur(46px) brightness(0.32)` }} />
      {tall ? (
        <Img src={img} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", transform: `scale(${lerp(1.02, 1.12, k)})`, filter: grade }} />
      ) : (
        <div style={{ position: "absolute", left: 0, top: 420, width: 1080, height: id === "pgar" ? 1060 : 820, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.75)" }}>
          <Img src={img} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${lerp(1.04, 1.18, k)}) translateX(${lerp(12, -12, k)}px)`, filter: grade }} />
        </div>
      )}
    </>
  );
};

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = SH_LIST.findIndex((s) => T >= s.a && T < s.b);
  const s = SH_LIST[Math.max(0, i)];
  const local = Math.max(0, Math.round((T - s.a) * V08_FPS));
  const k = clamp((T - s.a) / (s.b - s.a));
  const ent = outQ(p(T, s.a, s.id.startsWith("m") ? 0.1 : 0.2));
  const whip = WHIP.has(s.id);
  const dir = i % 2 ? 1 : -1;
  let z = lerp(1.0, 1.07, k) + (whip ? 0 : (1 - ent) * 0.07);
  let y = 0;
  if (s.id === "s13") { y = lerp(60, -70, outQ(k)); z = lerp(1.08, 1.12, k); } // the car "rises"
  if (s.id === "s32") { const [jx, jy] = jitter(T, 6 * p(T, 65.0, 1.5), "s32"); y = jy; z += jx * 0.001; }
  const x = whip ? (1 - ent) * 300 * dir : lerp(-8, 8, k) * dir;
  const blur = whip ? (1 - ent) * 26 : (1 - ent) * 3;
  const sat = satAt(T);
  const bright = s.id === "s15" ? 0.6 : 1;
  const grade = `contrast(1.12) saturate(${sat.toFixed(2)}) brightness(${(0.97 * bright).toFixed(2)}) blur(${blur.toFixed(1)}px)`;
  let body: React.ReactNode;
  if (s.mode === "photo") body = <Photo id={s.src} k={k} grade={grade} />;
  else if (s.mode === "black" || s.mode === "end") body = <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 42%, #1c1c20 0%, #0b0b0c 70%, #050506 100%)" }} />;
  else body = <OffthreadVideo src={staticFile(`v08/clips/${s.id}.mp4`)} muted style={{ position: "absolute", inset: 0, width: 1080, height: 1920, transform: `translate(${x}px, ${y}px) scale(${z})`, filter: grade }} />;
  const credit = ARCHIVE[s.src];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#050506" }}>
      <Sequence from={f - local} layout="none">{body}</Sequence>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 18%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 80%, rgba(0,0,0,0.8) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 46%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
      {credit ? <div style={{ position: "absolute", left: 44, top: 1600, fontFamily: LAT2, fontSize: 20, letterSpacing: 3, color: "rgba(244,241,234,0.5)", direction: "ltr" }}>{credit}</div> : null}
      {FLASH.has(s.id) ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.95), rgba(255,255,255,0) 62%)", opacity: (1 - p(T, s.a, 0.2)) * 0.55 }} /> : null}
    </AbsoluteFill>
  );
};

// ---------- type ----------
const Big: React.FC<{ T: number; at: number; out: number; text: React.ReactNode; y?: number; size?: number; fa?: boolean; color?: string }> = ({ T, at, out, text, y = 420, size = 200, fa, color = C.ink }) => {
  const v = vis(T, at, out, 0.16);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.22));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${lerp(1.3, 1, e) * (1 + p(T, at, 5) * 0.04)})`, opacity: v, filter: `blur(${(1 - e) * 12}px)`,
      fontFamily: fa ? FA : LAT, fontSize: size, lineHeight: 1, color, textShadow: SH, whiteSpace: "nowrap", direction: fa ? "rtl" : "ltr", letterSpacing: fa ? 0 : -size * 0.02 }}>{text}</div>
  );
};

const Tag: React.FC<{ T: number; at: number; out: number; text: string; sub?: string; y: number; size?: number }> = ({ T, at, out, text, sub, y, size = 44 }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const e = outQ(p(T, at, 0.3));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 18}px)`, opacity: v, textAlign: "center" }}>
      <div style={{ fontFamily: LAT2, fontSize: size, letterSpacing: size * 0.22, paddingLeft: size * 0.22, color: C.ink, textShadow: SH, whiteSpace: "nowrap", direction: "ltr" }}>{text}</div>
      <div style={{ height: 6, width: e * size * 4, background: C.red, margin: "12px auto 0", borderRadius: 3, transform: "skewX(-15deg)" }} />
      {sub ? <div style={{ fontFamily: LAT2, fontSize: size * 0.5, letterSpacing: size * 0.12, color: C.dim, marginTop: 12, direction: "ltr", whiteSpace: "nowrap" }}>{sub}</div> : null}
    </div>
  );
};

// engine card (value 1)
const Engines: React.FC<{ T: number }> = ({ T }) => {
  const at = 17.6, out = 19.6;
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const rows: [string, string, string, string][] = [["1.8", "XU7", "~110 HP", "SUPERLUX"], ["2.0", "XU10", "~135 HP", "X · SX"]];
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 300, opacity: v }}>
      {rows.map((r, j) => {
        const e = outQ(p(T, at + j * 0.35, 0.3));
        return (
          <div key={j} style={{ display: "flex", alignItems: "baseline", gap: 26, direction: "ltr", marginBottom: 18, opacity: e, transform: `translateX(${(1 - e) * -60}px)` }}>
            <span style={{ fontFamily: LAT, fontSize: 150, color: j ? C.red : C.ink, textShadow: SH, lineHeight: 1 }}>{r[0]}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: LAT2, fontSize: 40, color: C.ink, letterSpacing: 4, textShadow: SH }}>{r[1]} · {r[2]}</span>
              <span style={{ fontFamily: LAT2, fontSize: 28, color: C.dim, letterSpacing: 6 }}>{r[3]}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
};

// tilt gauge (value 2): others lean, Xantia stays at 0°
const Tilt: React.FC<{ T: number }> = ({ T }) => {
  const at = 36.55, out = 41.85;
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const others = T < B.zero;
  const deg = others ? lerp(4, 17, p(T, at, 3.2)) + Math.sin(T * 9) * 1.2 : lerp(6, 0, outQ(p(T, B.zero, 0.5)));
  const col = others ? C.red : C.ink;
  return (
    <div style={{ position: "absolute", left: 540, top: 470, transform: "translate(-50%,-50%)", opacity: v, textAlign: "center" }}>
      <div style={{ width: 620, height: 8, background: col, borderRadius: 4, transform: `rotate(${others ? -deg : 0}deg)`, boxShadow: `0 0 30px ${others ? "rgba(227,38,44,0.7)" : "rgba(244,241,234,0.5)"}` }} />
      <div style={{ width: 620, height: 2, background: "rgba(244,241,234,0.35)", marginTop: -5 }} />
      <div style={{ fontFamily: LAT, fontSize: 130, color: col, textShadow: SH, marginTop: 26, direction: "ltr" }}>{Math.round(Math.abs(deg))}°</div>
      <div style={{ fontFamily: LAT2, fontSize: 26, letterSpacing: 8, color: C.dim, direction: "ltr" }}>{others ? "BODY ROLL" : "XANTIA ACTIVA"}</div>
    </div>
  );
};

const Label: React.FC<{ T: number; at: number; out: number; x: number; y: number; text: string; sub?: string; fa?: boolean }> = ({ T, at, out, x, y, text, sub, fa }) => {
  const v = vis(T, at, out);
  if (v <= 0) return null;
  const d = outQ(p(T, at, 0.35));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: v }}>
      <div style={{ width: 16, height: 16, borderRadius: 8, background: C.red, boxShadow: "0 0 0 6px rgba(227,38,44,0.3)" }} />
      <div style={{ position: "absolute", left: 8, top: 7, width: 170 * d, height: 4, background: C.red }} />
      <div style={{ position: "absolute", left: 190, top: -34, whiteSpace: "nowrap", fontFamily: fa ? FA : LAT2, fontSize: fa ? 54 : 46, color: C.ink, textShadow: SH, direction: fa ? "rtl" : "ltr", opacity: p(T, at + 0.2, 0.2) }}>{text}</div>
      {sub ? <div style={{ position: "absolute", left: 192, top: 30, whiteSpace: "nowrap", fontFamily: LAT2, fontSize: 24, letterSpacing: 5, color: C.dim, direction: "ltr", opacity: p(T, at + 0.3, 0.2) }}>{sub}</div> : null}
    </div>
  );
};

// the record counter (formula rule 5: a fixed counter on screen)
const Record: React.FC<{ T: number }> = ({ T }) => {
  const on = vis(T, 4.37, 72.0, 0.3, 0.5);
  if (on <= 0) return null;
  const climbing = p(T, B.loop2, 11.0);
  const year = T < B.loop2 ? 1999 : T < 67.69 ? Math.min(2023, Math.round(lerp(1999, 2023, climbing))) : 2024;
  const years = year - 1999;
  const broken = T >= B.broke;
  const shakeAmp = T >= B.loop2 && !broken ? 2 + 7 * p(T, 62.0, 5) : broken ? 16 * (1 - p(T, B.broke, 0.6)) : 0;
  const [jx, jy] = jitter(T, shakeAmp, "rec");
  const big = T >= B.twist1 && T < B.twist2;
  const scale = big ? lerp(1, 1.9, outQ(p(T, B.twist1, 0.5))) : 1;
  const top = big ? lerp(118, 800, outQ(p(T, B.twist1, 0.5))) : 118;
  const col = broken ? C.red : C.ink;
  return (
    <div style={{ position: "absolute", left: 540 + jx, top: top + jy, transform: `translate(-50%,0) scale(${scale})`, opacity: on, direction: "ltr", textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "10px 22px", background: "rgba(11,11,12,0.72)", border: `2px solid ${broken ? C.red : "rgba(244,241,234,0.25)"}`, borderRadius: 8, position: "relative", overflow: "hidden" }}>
        <span style={{ fontFamily: LAT2, fontSize: 22, letterSpacing: 5, color: C.dim }}>ELK TEST RECORD</span>
        <span style={{ fontFamily: LAT, fontSize: 40, color: col }}>85 KM/H</span>
        <span style={{ width: 2, height: 34, background: "rgba(244,241,234,0.25)" }} />
        <span style={{ fontFamily: LAT, fontSize: 40, color: col }}>{broken ? "BROKEN" : `${Math.max(years, T < B.loop2 ? 25 : years)} YEARS`}</span>
        {broken ? (
          <svg width={520} height={80} style={{ position: "absolute", left: 0, top: 0 }}>
            <polyline points="40,0 120,30 98,44 210,58 260,80" fill="none" stroke={C.red} strokeWidth={3} strokeDasharray={400} strokeDashoffset={400 * (1 - outQ(p(T, B.broke, 0.25)))} />
            <polyline points="300,0 330,26 310,40 380,80" fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray={300} strokeDashoffset={300 * (1 - outQ(p(T, B.broke + 0.05, 0.25)))} />
          </svg>
        ) : null}
      </div>
      {T >= B.loop2 && T < B.twist2 ? <div style={{ fontFamily: LAT, fontSize: 30, color: year === 2024 ? C.red : C.dim, marginTop: 8, letterSpacing: 4 }}>{year}</div> : null}
    </div>
  );
};

// ---------- captions ----------
type W = { w: string; s: number; e: number; kw: boolean };
type Cap = { a: number; b: number; words: W[] };
const Captions: React.FC<{ T: number }> = ({ T }) => {
  const c = (CAPS as Cap[]).find((x) => T >= x.a - 0.05 && T < x.b + 0.12);
  if (!c) return null;
  const v = vis(T, c.a - 0.05, c.b + 0.12, 0.08, 0.1);
  const big = c.words.length <= 2;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1405, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 20px", direction: "rtl", opacity: v }}>
      {c.words.map((w, j) => {
        const on = T >= w.s - 0.04;
        const e = outQ(p(T, w.s - 0.04, 0.14));
        return (
          <span key={j} style={{ fontFamily: FA, fontSize: big ? 104 : 84, lineHeight: 1.25, color: w.kw && on ? C.red : C.ink, opacity: on ? 1 : 0.32, textShadow: "0 6px 24px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.9)",
            transform: `translateY(${(1 - e) * 10}px) scale(${on ? lerp(1.12, 1, e) : 1})`, display: "inline-block", WebkitTextStroke: "1px rgba(0,0,0,0.25)" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// value 3: the screenshot sentence as a card
const Quote: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, B.value3 - 0.1, B.cta - 0.1, 0.4, 0.3);
  if (v <= 0) return null;
  const l1 = outQ(p(T, B.value3, 0.5));
  const l2 = outQ(p(T, 84.6, 0.5));
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.2) 0%, rgba(11,11,12,0.75) 45%, rgba(11,11,12,0.9) 100%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1060, direction: "rtl", textAlign: "center" }}>
        <div style={{ fontFamily: FAB, fontSize: 64, lineHeight: 1.6, color: C.ink, opacity: l1, transform: `translateY(${(1 - l1) * 20}px)`, textShadow: SH }}>بعضی ماشین‌ها رو با <span style={{ color: C.dim }}>سرعتشون</span> یادت می‌مونه.</div>
        <div style={{ width: 160, height: 6, background: C.red, margin: "34px auto", transform: "skewX(-15deg)", opacity: l2 }} />
        <div style={{ fontFamily: FA, fontSize: 112, lineHeight: 1.35, color: C.ink, opacity: l2, transform: `translateY(${(1 - l2) * 24}px) scale(${lerp(1.08, 1, l2)})`, textShadow: SH }}>زانتیا رو… با <span style={{ color: C.red }}>نفس‌هاش</span>.</div>
      </div>
    </AbsoluteFill>
  );
};

// step 10: next episode
const EndCard: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, B.next, 1e9, 0.4);
  if (v <= 0) return null;
  const e = outQ(p(T, 90.99, 0.4));
  const s = outQ(p(T, 92.9, 0.35));
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ position: "absolute", left: 540 - 110, top: 330, width: 220, height: 220, borderRadius: 110 }} />
      <div style={{ position: "absolute", top: 640, width: 1080, textAlign: "center", fontFamily: LAT2, fontSize: 34, letterSpacing: 12, color: C.dim, direction: "ltr" }}>NEXT EPISODE</div>
      <div style={{ position: "absolute", top: 720, width: 1080, textAlign: "center", fontFamily: FA, fontSize: 240, color: C.ink, opacity: e, transform: `scale(${lerp(1.2, 1, e)})`, textShadow: SH }}>پیکان</div>
      <div style={{ position: "absolute", top: 1030, width: 1080, textAlign: "center", fontFamily: FAB, fontSize: 64, color: C.ink, opacity: s, direction: "rtl" }}>خط تولیدش… رفت <span style={{ color: C.red }}>سودان</span>؟</div>
      <div style={{ position: "absolute", top: 1700, width: 1080, textAlign: "center", fontFamily: LAT2, fontSize: 30, letterSpacing: 8, color: C.dim, direction: "ltr" }}>@BLACKGARAGE.MEDIA</div>
    </AbsoluteFill>
  );
};

// step 8: 2024 on black
const Break: React.FC<{ T: number }> = ({ T }) => {
  const v = vis(T, B.twist1, B.twist2, 0.1, 0.3);
  if (v <= 0) return null;
  const crack = outQ(p(T, B.broke, 0.25));
  const [jx, jy] = jitter(T, 18 * (1 - p(T, B.broke, 0.5)) * (T >= B.broke ? 1 : 0), "br");
  return (
    <AbsoluteFill style={{ opacity: v, transform: `translate(${jx}px, ${jy}px)` }}>
      <Big T={T} at={67.69} out={B.twist2} text="2024" y={400} size={300} />
      <Big T={T} at={68.59} out={B.twist2} text={<span style={{ fontFamily: LAT2, fontSize: 52, letterSpacing: 6 }}>PORSCHE 718 CAYMAN GT4 RS</span>} y={575} size={52} color={C.red} />
      {T >= B.broke ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[["540,960 380,700 300,520 120,430", 2], ["540,960 720,760 760,560 980,470", 2], ["540,960 330,1120 180,1400", 1.5], ["540,960 760,1180 900,1500 1000,1620", 1.5], ["540,960 560,1300 500,1700", 1]].map(([pts, w], j) => (
            <polyline key={j} points={pts as string} fill="none" stroke={j % 2 ? C.ink : C.red} strokeWidth={(w as number) * 3} strokeDasharray={1200} strokeDashoffset={1200 * (1 - crack)} opacity={0.85} />
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

const Brand: React.FC<{ T: number }> = ({ T }) => {
  const v = 1 - vis(T, B.next, 1e9, 0.3);
  return (
    <div style={{ position: "absolute", left: 44, top: 1660, display: "flex", alignItems: "center", gap: 12, opacity: 0.8 * v, direction: "ltr" }}>
      <Img src={staticFile("v08/bg-logo.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
      <span style={{ fontFamily: LAT2, fontSize: 22, letterSpacing: 4, color: C.dim }}>BLACK GARAGE</span>
    </div>
  );
};

const Overlays: React.FC<{ T: number }> = ({ T }) => (
  <>
    {/* 1 hook */}
    <Big T={T} at={0.0} out={1.47} text={<>85 <span style={{ fontSize: 90, color: C.red }}>KM/H</span></>} y={520} size={230} />
    <Big T={T} at={2.99} out={4.3} text={<span style={{ fontFamily: LAT2, fontSize: 80, letterSpacing: 6 }}>NO BRAKES</span>} y={560} size={80} color={C.red} />
    <Big T={T} at={4.37} out={5.86} text={<>25 <span style={{ fontSize: 100 }}>YEARS</span></>} y={560} size={240} />
    {/* 3 value 1 */}
    <Tag T={T} at={15.3} out={17.55} text="TEHRAN · 1380" sub="SAIPA · CITROËN XANTIA" y={330} />
    <Engines T={T} />
    {/* 4 loop 1 */}
    {/* 5 value 2 */}
    <Tag T={T} at={B.value2} out={36.5} text="SWEDEN · 1999" sub="TEKNIKENS VÄRLD · ELK TEST" y={330} />
    <Tilt T={T} />
    <Label T={T} at={42.97} out={44.75} x={210} y={720} text="N₂ + OIL" sub="HYDROPNEUMATIC SPHERE" />
    <Label T={T} at={45.21} out={47.0} x={120} y={560} text="ACTIVA" sub="2 HYDRAULIC RAMS · COMPUTER" />
    {/* model montage */}
    <Big T={T} at={47.05} out={47.45} text="X1 · 1993" y={420} size={130} />
    <Big T={T} at={47.45} out={47.85} text="XANTIA" y={420} size={130} />
    <Big T={T} at={47.85} out={48.25} text="ACTIVA" y={420} size={130} color={C.red} />
    <Big T={T} at={48.25} out={48.65} text="V6 · 3.0" y={420} size={130} color={C.red} />
    <Big T={T} at={48.65} out={49.15} text={<>X2 <span style={{ fontSize: 70, color: C.red }}>· IRAN</span></>} y={420} size={130} />
    {/* 7 loop 2 */}
    <Tag T={T} at={B.mehr} out={63.3} text="1389 · PARTS ✕ FRANCE" y={330} size={38} />
    {/* 8 twist */}
    <Break T={T} />
    <Big T={T} at={76.43} out={78.7} text={<span style={{ fontFamily: LAT2, fontSize: 70, letterSpacing: 4 }}>ACTIVA <span style={{ color: C.red }}>≠</span> SAIPA</span>} y={520} size={70} />
    <Quote T={T} />
    <EndCard T={T} />
  </>
);

export const V08Video: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const T = times ? times[Math.min(f, times.length - 1)] : f / V08_FPS;
  const inQuote = T >= B.value3 - 0.1 && T < B.cta - 0.1;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Footage T={T} />
      <Overlays T={T} />
      <Record T={T} />
      {inQuote || T >= B.next ? null : <Captions T={T} />}
      <Brand T={T} />
    </AbsoluteFill>
  );
};

export const V08Look: React.FC = () => <V08Video times={V08_LOOK} />;
