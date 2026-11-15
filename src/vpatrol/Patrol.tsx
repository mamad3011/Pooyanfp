// Nissan Patrol Y62 SE V8 — showroom walk-around reel (vertical 1080x1920, 30 fps).
// Footage: owner's phone walk-around (uploads/patrol-walkaround.mp4 → public/vpatrol/src60.mp4, 60 fps motion-interpolated for slow-mo).
// Voice: ElevenLabs (public/vpatrol/voice.mp3) starts at VO. Audio is mixed afterwards with ffmpeg (render -Silent).
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

export const PT_FPS = 30;
const W = 1080, H = 1920;
export const VO = 0.3; // voice offset in the timeline
export const PT_END = 49.0;
const FA = "PtFa", FAB = "PtFaB", LAT = "PtLat";
const fh = delayRender("patrol fonts");
Promise.all(
  [[FA, "fonts/Vazirmatn-Black.ttf"], [FAB, "fonts/Vazirmatn-Bold.ttf"], [LAT, "fonts/Michroma-Regular.ttf"]].map(([fam, file]) =>
    new FontFace(fam, `url('${staticFile(file)}')`).load().then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(fh)).catch(() => continueRender(fh));

const GOLD = "#F5C451", INK = "#FFFFFF";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const p = (T: number, a: number, d: number) => clamp((T - a) / d);
const outQ = (x: number) => 1 - Math.pow(1 - clamp(x), 4);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const back = (x: number) => { const c = 1.7; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const fa = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ── shots: [timeline start, source start (s), playbackRate, zoom from, zoom to, focus x, focus y]
type Shot = [number, number, number, number, number, number, number];
const SHOTS: Shot[] = [
  [0.0, 32.2, 0.9, 1.08, 1.0, 0.5, 0.5],    // the lot — «سلام دوستان، خوش اومدین»
  [2.5, 0.0, 0.6, 1.0, 1.1, 0.5, 0.55],     // hero front approach — «امروز یه ماشین آوردیم…»
  [6.0, 2.1, 0.75, 1.12, 1.25, 0.5, 0.5],   // grille + badge — «نیسان پاترول»
  [7.7, 3.37, 0.72, 1.05, 1.12, 0.45, 0.5], // grille → headlight — «این جلوپنجره…»
  [12.4, 6.75, 0.75, 1.0, 1.08, 0.5, 0.5],  // side, mirror, step, handle — «رنگ سرمه‌ای…»
  [18.0, 11.6, 0.62, 1.0, 1.1, 0.5, 0.5],   // getting in — «بریم داخل…»
  [20.6, 15.4, 0.6, 1.05, 1.12, 0.5, 0.55], // leather, wood — «چرم کرم، روکش چوب…»
  [23.4, 13.2, 0.36, 1.2, 1.42, 0.78, 0.6], // All-Mode dial close — «این پیچ رو می‌بینید؟…»
  [29.6, 17.3, 0.85, 1.0, 1.08, 0.5, 0.5],  // rear seats — «صندلی‌های عقبم…»
  [33.35, 24.6, 0.9, 1.0, 1.08, 0.45, 0.6], // rear, PATROL badge — «از پشت… پاترول»
  [35.4, 30.0, 0.9, 1.1, 1.2, 0.3, 0.55],   // SE badge — «تیپ اس‌ای»
  [36.66, 21.0, 1.0, 1.0, 1.06, 0.5, 0.5],  // side walk — «و اما مهم‌ترین قسمت»
  [39.0, 34.6, 0.55, 1.2, 1.45, 0.32, 0.47],// V8 badge — «موتور وی‌هشت، ۴۰۰ اسب»
  [41.8, 23.34, 0.36, 1.0, 1.1, 0.5, 0.45], // side + roof rails — «اگه دنبال…»
];
const shotAt = (T: number) => { let i = 0; for (let n = 0; n < SHOTS.length; n++) if (T >= SHOTS[n][0]) i = n; return i; };
const LAST = 46.3; // end card starts

const Footage: React.FC<{ T: number }> = ({ T }) => {
  const f = useCurrentFrame();
  const i = shotAt(Math.min(T, LAST - 0.001));
  const [a, src, rate, z0, z1, fx, fy] = SHOTS[i];
  const b = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : LAST;
  const k = clamp((Math.min(T, LAST) - a) / (b - a));
  const cutIn = i === 0 ? 1 : outQ(p(T, a, 0.3));
  const scale = lerp(z0, z1, k) * lerp(1.07, 1, cutIn);
  const blur = (1 - outQ(p(T, a, 0.18))) * (i === 0 ? 0 : 10);
  const local = Math.round((T - a) * PT_FPS);
  const endK = outQ(p(T, LAST, 0.8));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Sequence from={f - local} layout="none">
        <OffthreadVideo src={staticFile("vpatrol/src60.mp4")} muted playbackRate={rate} startFrom={Math.round(src * PT_FPS)}
          style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", transformOrigin: `${fx * 100}% ${fy * 100}%`, transform: `scale(${scale})`,
            filter: `saturate(1.12) contrast(1.06) brightness(${lerp(1.02, 0.55, endK)}) blur(${(blur + endK * 18).toFixed(1)}px)` }} />
      </Sequence>
      {/* soft vignette for text legibility */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.62) 100%)" }} />
    </AbsoluteFill>
  );
};

// ── captions: [text, start, end] in voice time; words with * are gold. Words reveal in proportion to their length.
const CAPS: [string, number, number][] = [
  ["سلام دوستان،", 0.1, 0.94], ["*خوش *اومدین!", 1.11, 1.83],
  ["امروز یه ماشین آوردیم", 2.3, 3.9], ["که واقعاً *حرف *نداره…", 3.9, 5.25],
  ["این جلوپنجره رو ببینید؛", 7.51, 9.17], ["*کروم، *پهن، *پرابهت.", 9.52, 11.91],
  ["رنگ *سرمه‌ای، بدنه‌ی *براق،", 12.23, 14.66], ["*رکاب کناری که سوار شدن", 14.9, 16.2], ["رو راحت می‌کنه.", 16.2, 17.44],
  ["بریم داخل…", 17.82, 18.43], ["*چرم کرم، *روکش چوب،", 18.9, 20.9], ["همه‌چی شیک و مرتب.", 20.9, 22.82],
  ["این پیچ رو می‌بینید؟", 23.26, 24.15], ["با یه چرخش حالتش عوض می‌شه.", 27.28, 29.13],
  ["صندلی‌های عقبم *جادارن؛", 29.53, 31.25], ["برای *خانواده عالیه.", 31.49, 32.81],
  ["از پشت…", 33.25, 33.96], ["*پاترول، تیپ *SE", 34.36, 35.96],
  ["و اما مهم‌ترین قسمت:", 36.36, 38.16],
  ["اگه دنبال یه *شاسی‌بلند *واقعی هستید،", 41.5, 44.07], ["بیاید از نزدیک *ببینیدش.", 44.22, 45.78],
];

const Caption: React.FC<{ T: number }> = ({ T }) => {
  const t = T - VO;
  let idx = -1;
  for (let n = 0; n < CAPS.length; n++) {
    const nextStart = n + 1 < CAPS.length ? CAPS[n + 1][1] : 99;
    if (t >= CAPS[n][1] - 0.05 && t < Math.min(CAPS[n][2] + 0.6, nextStart - 0.05)) idx = n;
  }
  if (idx < 0) return null;
  const [text, s, e] = CAPS[idx];
  const words = text.split(" ");
  const lens = words.map((w) => w.replace("*", "").length + 1);
  const total = lens.reduce((x, y) => x + y, 0);
  let acc = 0;
  const nextStart = idx + 1 < CAPS.length ? CAPS[idx + 1][1] : 99;
  const hide = Math.min(e + 0.6, nextStart - 0.05);
  const o = 1 - p(t, hide - 0.12, 0.12);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1430, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 22px", direction: "rtl", opacity: o }}>
      {words.map((w, j) => {
        const at = s + ((e - s) * acc) / total - 0.04;
        acc += lens[j];
        const gold = w.startsWith("*");
        const word = gold ? w.slice(1) : w;
        const k = outQ(p(t, at, 0.18));
        const latin = /^[A-Za-z0-9]+$/.test(word);
        return (
          <span key={j} style={{ fontFamily: latin ? LAT : FA, fontSize: latin ? 76 : 88, lineHeight: 1.25, color: gold ? GOLD : INK, opacity: k, display: "inline-block",
            transform: `translateY(${(1 - k) * 26}px) scale(${lerp(0.86, 1, back(p(t, at, 0.24)))})`,
            textShadow: "0 6px 26px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.9)" }}>{word}</span>
        );
      })}
    </div>
  );
};

// ── title «نیسان پاترول» on the badge
const Title: React.FC<{ T: number }> = ({ T }) => {
  const a = 5.95 + VO, out = 7.62;
  if (T < a - 0.05 || T > out) return null;
  const e = outQ(p(T, a, 0.35));
  const o = 1 - p(T, out - 0.15, 0.15);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", opacity: e * o }}>
      <div style={{ fontFamily: FA, fontSize: 170, color: INK, direction: "rtl", lineHeight: 1.1, transform: `scale(${lerp(1.35, 1, e)})`, filter: `blur(${(1 - e) * 10}px)`, textShadow: "0 12px 50px rgba(0,0,0,0.8)" }}>نیسان پاترول</div>
      <div style={{ fontFamily: LAT, fontSize: 40, letterSpacing: lerp(30, 16, e), color: GOLD, marginTop: 10, background: "rgba(0,0,0,0.45)", padding: "8px 22px", borderRadius: 8 }}>NISSAN PATROL</div>
    </div>
  );
};

// ── All-Mode 4x4 chips: جاده · شن · سنگ · برف
const MODES: [string, number][] = [["جاده", 24.41], ["شن", 24.95], ["سنگ", 25.75], ["برف", 26.6]];
const Modes: React.FC<{ T: number }> = ({ T }) => {
  const t = T - VO;
  if (t < 24.3 || t > 29.25) return null;
  const o = 1 - p(t, 29.05, 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ fontFamily: LAT, fontSize: 32, letterSpacing: 10, color: GOLD, opacity: outQ(p(t, 24.3, 0.3)), textShadow: "0 4px 18px rgba(0,0,0,0.9)", marginBottom: 26 }}>ALL MODE 4×4</div>
      <div style={{ display: "flex", direction: "rtl", gap: 22 }}>
        {MODES.map(([w, at], j) => {
          const k = back(p(t, at, 0.3));
          const lit = t >= at;
          return (
            <div key={j} style={{ fontFamily: FA, fontSize: 64, color: lit ? "#111" : INK, background: lit ? GOLD : "rgba(0,0,0,0.35)", borderRadius: 999, padding: "10px 34px 18px",
              opacity: clamp(p(t, at - 0.1, 0.1)), transform: `scale(${lerp(0.5, 1, k)})`, boxShadow: "0 10px 30px rgba(0,0,0,0.45)", direction: "rtl" }}>{w}</div>
          );
        })}
      </div>
    </div>
  );
};

// ── V8 spec slam
const Spec: React.FC<{ T: number }> = ({ T }) => {
  const t = T - VO;
  const a = 38.75, b = 39.55;
  if (t < a - 0.05 || t > 41.35) return null;
  const e = outQ(p(t, a, 0.22));
  const e2 = back(p(t, b, 0.35));
  const o = 1 - p(t, 41.15, 0.2);
  const shake = t < a + 0.35 ? Math.sin(t * 90) * 10 * (1 - p(t, a, 0.35)) : 0;
  return (
    <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 22% at 50% 25%, rgba(0,0,0,0.6), rgba(0,0,0,0) 100%)", opacity: o * e }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, transform: `translateX(${shake}px)` }}>
      <div style={{ fontFamily: LAT, fontSize: 260, color: INK, lineHeight: 1, opacity: e, transform: `scale(${lerp(1.8, 1, e)})`, filter: `blur(${(1 - e) * 12}px)`, textShadow: "0 14px 60px rgba(0,0,0,0.85)" }}>V8</div>
      <div style={{ display: "flex", direction: "rtl", alignItems: "baseline", gap: 18, marginTop: 30, opacity: clamp(p(t, b - 0.05, 0.1)), transform: `scale(${lerp(0.6, 1, e2)})` }}>
        <span style={{ fontFamily: FA, fontSize: 130, color: GOLD, textShadow: "0 10px 40px rgba(0,0,0,0.85)" }}>{fa("400")}</span>
        <span style={{ fontFamily: FA, fontSize: 64, color: INK, textShadow: "0 8px 30px rgba(0,0,0,0.85)" }}>اسب بخار</span>
      </div>
      <div style={{ fontFamily: FAB, fontSize: 44, color: "rgba(255,255,255,0.85)", direction: "rtl", marginTop: 8, opacity: clamp(p(t, b + 0.4, 0.25)), textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>{fa("حجم موتور ۵.۶ لیتر")}</div>
    </div>
    </>
  );
};

// ── end card
const EndCard: React.FC<{ T: number }> = ({ T }) => {
  if (T < LAST) return null;
  const e1 = outQ(p(T, LAST + 0.1, 0.5)), e2 = outQ(p(T, LAST + 0.45, 0.5)), e3 = outQ(p(T, LAST + 0.85, 0.5));
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
      <div style={{ fontFamily: LAT, fontSize: 36, letterSpacing: 16, color: GOLD, opacity: e1 }}>NISSAN</div>
      <div style={{ fontFamily: FA, fontSize: 190, color: INK, lineHeight: 1.15, opacity: e1, transform: `translateY(${(1 - e1) * 40}px)`, textShadow: "0 12px 50px rgba(0,0,0,0.7)" }}>پاترول</div>
      <div style={{ fontFamily: LAT, fontSize: 54, letterSpacing: 12, color: INK, opacity: e2, marginTop: 6 }}>SE · V8</div>
      <div style={{ width: lerp(0, 420, e2), height: 4, background: GOLD, borderRadius: 2, margin: "44px 0 40px" }} />
      <div style={{ fontFamily: FA, fontSize: 72, color: INK, opacity: e3, transform: `translateY(${(1 - e3) * 24}px)` }}>از نزدیک ببینیدش</div>
    </AbsoluteFill>
  );
};

export const Patrol: React.FC = () => {
  const T = useCurrentFrame() / PT_FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Footage T={T} />
      <Title T={T} />
      <Modes T={T} />
      <Spec T={T} />
      <Caption T={T} />
      <EndCard T={T} />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - p(T, 0, 0.25) + p(T, PT_END - 0.5, 0.5), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// one still per shot, for review
const LOOK_T = [1.2, 4.2, 6.9, 10.4, 15.0, 19.3, 22.0, 26.5, 31.5, 35.0, 36.0, 38.0, 40.6, 44.0, 48.0];
const PatrolLook: React.FC = () => {
  const f = useCurrentFrame();
  return <Sequence from={f - Math.round(LOOK_T[Math.min(f, LOOK_T.length - 1)] * PT_FPS)} layout="none"><Patrol /></Sequence>;
};

export const PatrolComps: React.FC = () => (
  <>
    <Composition id="Patrol-Silent" component={Patrol} durationInFrames={Math.round(PT_END * PT_FPS)} fps={PT_FPS} width={W} height={H} />
    <Composition id="Patrol-Look" component={PatrolLook} durationInFrames={LOOK_T.length} fps={PT_FPS} width={W} height={H} />
  </>
);
