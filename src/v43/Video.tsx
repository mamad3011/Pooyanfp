// Omitted (@OmittedHQ) · Video 43 · "The Secret Flood China Hid for 30 Years" (Banqiao Dam & Typhoon Nina, Aug 1975)
// Exports: V43Video (with narration), V43Silent (picture-only for chunked render + mux), V43Look (review frame sampler), V43_FRAMES, V43_LOOK.
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import footage from "./footage.json";
import {
  C, COND, Chapter, Dust, E, FPS, FilmLook, GeoKey, Grain, Kicker, LL, S, SANS, SERIF, SERIF_I, Star, TOTAL, Tag, Vignette, W, clamp01, ease, easeIO, inOut, lerp, proj, ramp,
} from "./kit";
import { DamCrossSection, DominoCascade, RainfallChart, TollChart, TypeQuote } from "./graphics";

export const V43_FPS = FPS;
export const V43_FRAMES = TOTAL;

const clipMeta = (footage as { clips?: Record<string, { dur?: number }> }).clips ?? {};

type R = (T: number) => React.ReactNode;
type Shot = { id: string; t: number; from?: number; z?: [number, number]; ox?: number; oy?: number; dim?: number; tag?: string; film?: number };

// Archival & modern moving footage clip with slow Ken Burns push & film grade; safely loops via footage.json duration if a beat exceeds cut length.
const Clip: React.FC<{ id: string; T: number; a: number; b: number; from?: number; z?: [number, number]; ox?: number; oy?: number; dim?: number; tag?: string; film?: number }> = ({
  id, T, a, b, from = 0, z = [1.02, 1.09], ox = 0.5, oy = 0.5, dim = 0.1, tag, film = 0.72,
}) => {
  const f = useCurrentFrame();
  const local = Math.max(0, Math.round((T - a + from) * FPS));
  const k = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const scale = lerp(z[0], z[1], k);
  const slug = id.replace(/_/g, "-");
  const loopFrames = Math.max(90, Math.floor(((clipMeta[slug]?.dur ?? 10) - 0.15) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#05080f" }}>
      <Sequence from={f - local} layout="none">
        <Loop durationInFrames={loopFrames} layout="none">
          <OffthreadVideo
            src={staticFile(`v43/footage/${slug}.mp4`)}
            muted
            style={{
              position: "absolute",
              inset: 0,
              width: 1920,
              height: 1080,
              objectFit: "cover",
              transform: `scale(${scale})`,
              transformOrigin: `${ox * 100}% ${oy * 100}%`,
            }}
          />
        </Loop>
      </Sequence>
      {dim ? <AbsoluteFill style={{ background: `rgba(5,8,15,${dim})` }} /> : null}
      {film ? <FilmLook frame={f} strength={film} /> : null}
      {tag ? <Tag T={T} at={a + 0.15} until={b - 0.1}>{tag}</Tag> : null}
    </AbsoluteFill>
  );
};

const Montage: React.FC<{ T: number; shots: Shot[]; end: number }> = ({ T, shots, end }) => {
  let i = shots.length - 1;
  while (i > 0 && T < shots[i].t) i--;
  const s = shots[i];
  const b = i + 1 < shots.length ? shots[i + 1].t : end;
  return <Clip key={s.id} id={s.id} T={T} a={s.t} b={b} from={s.from} z={s.z} ox={s.ox} oy={s.oy} dim={s.dim ?? 0.12} tag={s.tag} film={s.film ?? 0.72} />;
};

// High-resolution photo still with animated pan/zoom (max ~4.5s per insert to keep >= 70% moving video).
const Still: React.FC<{ img: string; T: number; a: number; b: number; z?: [number, number]; pan?: [number, number]; tag: string; dim?: number }> = ({
  img, T, a, b, z = [1.03, 1.14], pan = [0, -18], tag, dim = 0.16,
}) => {
  const f = useCurrentFrame();
  const k = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const slug = img.replace(/_/g, "-");
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#05080f" }}>
      <Img
        src={staticFile(`v43/footage/${slug}.jpg`)}
        style={{
          position: "absolute",
          inset: 0,
          width: 1920,
          height: 1080,
          objectFit: "cover",
          transform: `translate(${lerp(0, pan[0], k)}px, ${lerp(0, pan[1], k)}px) scale(${lerp(z[0], z[1], k)})`,
        }}
      />
      {dim ? <AbsoluteFill style={{ background: `rgba(5,8,15,${dim})` }} /> : null}
      <FilmLook frame={f} strength={0.55} />
      <Tag T={T} at={a + 0.15} until={b - 0.1}>{tag}</Tag>
    </AbsoluteFill>
  );
};

// Kinetic typography overlays on dark translucent plates (legible on every frame).
const Term: React.FC<{ T: number; at: number; until?: number; kick?: string; text: string; sub?: string; y?: number; color?: string }> = ({
  T, at, until = 1e9, kick, text, sub, y = 390, color = C.cream,
}) => {
  const k = inOut(T, at, until, 0.25, 0.35);
  if (k <= 0) return null;
  const s = lerp(1.1, 1, ease(clamp01((T - at) / 0.32)));
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1920, textAlign: "center", opacity: k, transform: `scale(${s})`, pointerEvents: "none" }}>
      <div style={{ display: "inline-block", padding: "16px 46px 20px", background: "rgba(5,8,15,0.72)", borderRadius: 6, border: "1px solid rgba(239,230,210,0.12)" }}>
        {kick ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: "0.22em", color: C.red, textTransform: "uppercase", marginBottom: 6 }}>{kick}</div> : null}
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 138, lineHeight: 0.98, color, letterSpacing: "0.03em", textShadow: "0 6px 28px rgba(0,0,0,0.95)" }}>{text}</div>
        {sub ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: C.cream, marginTop: 10, letterSpacing: "0.08em" }}>{sub}</div> : null}
      </div>
    </div>
  );
};

const Big: React.FC<{ T: number; at: number; until?: number; children: React.ReactNode; size?: number; y?: number; color?: string }> = ({
  T, at, until = 1e9, children, size = 76, y = 430, color = C.cream,
}) => {
  const k = inOut(T, at, until, 0.28, 0.32);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 160, top: y, width: 1600, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 18}px)`, pointerEvents: "none" }}>
      <span style={{ display: "inline-block", background: "rgba(5,8,15,0.78)", padding: "18px 36px", borderRadius: 6, fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 1.24, color, textShadow: "0 4px 20px rgba(0,0,0,0.9)" }}>
        {children}
      </span>
    </div>
  );
};

const DateCard: React.FC<{ T: number; at: number; until: number; text: string; sub?: string; x?: number; y?: number }> = ({
  T, at, until, text, sub, x = 92, y = 740,
}) => {
  const k = inOut(T, at, until, 0.35, 0.35);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateX(${(1 - k) * -22}px)`, background: "rgba(10,16,28,0.84)", borderLeft: `6px solid ${C.red}`, padding: "14px 28px", borderRadius: 4 }}>
      <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 52, color: C.cream, letterSpacing: "0.04em", lineHeight: 1.05 }}>{text}</div>
      {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.cream2, letterSpacing: "0.14em", textTransform: "uppercase", marginTop: 4 }}>{sub}</div> : null}
    </div>
  );
};

const Stamp: React.FC<{ T: number; at: number; until?: number; text: string; y?: number }> = ({ T, at, until = 1e9, text, y = 410 }) => {
  const k = inOut(T, at, until, 0.22, 0.35);
  if (k <= 0) return null;
  const sc = lerp(1.45, 1, ease(clamp01((T - at) / 0.25)));
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1920, textAlign: "center", opacity: k, transform: `rotate(-5deg) scale(${sc})`, pointerEvents: "none" }}>
      <span style={{ display: "inline-block", border: `6px solid ${C.red}`, background: "rgba(10,16,28,0.88)", color: C.red, fontFamily: COND, fontWeight: 700, fontSize: 78, letterSpacing: "0.12em", padding: "12px 42px", boxShadow: "0 20px 60px rgba(0,0,0,0.85)" }}>
        {text}
      </span>
    </div>
  );
};

// Signature (<= 2.5s lock) and Next Episode card on Omitted navy background.
const Signature: React.FC<{ T: number; at: number; title: string; sub?: string }> = ({ T, at, title, sub = "The official record ends here" }) => {
  const f = useCurrentFrame();
  const k = ramp(T, at, 0.35, ease);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 78%)`, justifyContent: "center", alignItems: "center" }}>
      <Dust T={T} n={24} o={0.35} />
      <div style={{ textAlign: "center", opacity: k, transform: `scale(${lerp(0.96, 1, k)})` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 18 }}>
          <Star size={54} color={C.red} />
          <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 96, color: C.cream, letterSpacing: "0.08em" }}>OMITTED</span>
        </div>
        <div style={{ width: 220 * k, height: 2, background: C.red, margin: "0 auto 20px" }} />
        <div style={{ fontFamily: SERIF, fontSize: 38, color: C.cream }}>{title}</div>
        <div style={{ fontFamily: SERIF_I, fontSize: 28, color: C.cream2, marginTop: 12 }}>{sub}</div>
      </div>
      <FilmLook frame={f} strength={0.35} />
    </AbsoluteFill>
  );
};

const NextCard: React.FC<{ T: number; at: number }> = ({ T, at }) => {
  const f = useCurrentFrame();
  const k = ramp(T, at, 0.5, ease);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${C.bg2} 0%, ${C.bg} 78%)`, overflow: "hidden" }}>
      <Img
        src={staticFile("v43/footage/i08-earth-obs-storm.jpg")}
        style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: 0.22 * k, filter: "contrast(1.1) saturate(0.5)" }}
      />
      <Dust T={T} n={28} o={0.4} />
      <div style={{ position: "absolute", left: 160, right: 160, top: 340, textAlign: "center", opacity: k }}>
        <Kicker size={22} color={C.red}>NEXT DECLASSIFIED FILE</Kicker>
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 106, color: C.cream, marginTop: 16, letterSpacing: "0.04em" }}>THULE, GREENLAND · 1968</div>
        <div style={{ fontFamily: SERIF_I, fontSize: 34, color: C.cream2, marginTop: 18 }}>Four hydrogen bombs over Arctic ice — and one secret Washington denied.</div>
      </div>
      <Tag T={T} at={at + 0.3} until={1e9} left>Image: NASA Earth Observatory · Public domain</Tag>
      <FilmLook frame={f} strength={0.35} />
    </AbsoluteFill>
  );
};

// Mercator satellite map component using src/v43/geo.json & proj() (2400x1350 base mapped cleanly into 1920x1080).
type Pin = { ll: LL; at: number; label: string; red?: boolean; ring?: number; left?: boolean; dy?: number };
type Route = { pts: LL[]; at: number; dur?: number; red?: boolean };
const GeoMap: React.FC<{
  T: number;
  g: GeoKey;
  a: number;
  b: number;
  from: [number, number, number];
  to: [number, number, number];
  pins: Pin[];
  routes?: Route[];
  note?: string;
}> = ({ T, g, a, b, from, to, pins, routes = [], note }) => {
  const f = useCurrentFrame();
  const p = easeIO(clamp01((T - a) / Math.max(0.5, b - a)));
  const fz = Math.max(1, lerp(from[2], to[2], p));
  const half = 0.5 / fz;
  const fx = Math.min(1 - half, Math.max(half, lerp(from[0], to[0], p)));
  const fy = Math.min(1 - half, Math.max(half, lerp(from[1], to[1], p)));
  const sx = 1920 / 2400;
  const sy = 1080 / 1350;
  const tf = `translate(${960 - fx * 1920 * fz}px, ${540 - fy * 1080 * fz}px) scale(${fz})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#07101c" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: tf }}>
        <Img src={staticFile(`v43/geo/${g}.jpg`)} style={{ width: 1920, height: 1080, filter: "contrast(1.06) brightness(0.88)" }} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {routes.map((rt, idx) => {
            const k = clamp01((T - rt.at) / (rt.dur ?? 2.2));
            if (k <= 0) return null;
            const pts = rt.pts.map((ll) => {
              const [px, py] = proj(g, ll);
              return [px * sx, py * sy] as [number, number];
            });
            const len = pts.slice(1).reduce((sum, q, j) => sum + Math.hypot(q[0] - pts[j][0], q[1] - pts[j][1]), 0);
            return (
              <path
                key={idx}
                d={"M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L")}
                fill="none"
                stroke={rt.red ? C.red : C.cream}
                strokeWidth={5 / fz}
                strokeDasharray={`${len}`}
                strokeDashoffset={len * (1 - k)}
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 8px rgba(0,0,0,0.85))" }}
              />
            );
          })}
        </svg>
        {pins.map((q, idx) => {
          const [px, py, ok] = proj(g, q.ll);
          if (!ok) return null;
          const x = px * sx, y = py * sy;
          const k = ramp(T, q.at, 0.4);
          if (k <= 0) return null;
          const col = q.red ? C.red : C.cream;
          const screenX = 960 + (x - fx * 1920) * fz;
          const screenY = 540 + (y - fy * 1080) * fz;
          const off = q.ring ? q.ring + 14 : 20;
          const align = q.left || screenX + off + q.label.length * 24 > 1860 ? { right: off / fz, textAlign: "right" as const } : { left: off / fz };
          const dy = screenY < 90 ? 16 : screenY > 980 ? -56 : -20;
          return (
            <div key={idx} style={{ position: "absolute", left: x, top: y, opacity: k }}>
              {q.ring ? (
                <div style={{ position: "absolute", left: -q.ring / fz, top: -q.ring / fz, width: (2 * q.ring) / fz, height: (2 * q.ring) / fz, borderRadius: "50%", border: `${4 / fz}px solid ${col}`, transform: `scale(${lerp(1.4, 1, k)})` }} />
              ) : (
                <div style={{ position: "absolute", left: -8 / fz, top: -8 / fz, width: 16 / fz, height: 16 / fz, borderRadius: "50%", background: col, boxShadow: "0 0 0 4px rgba(0,0,0,0.55)" }} />
              )}
              <div style={{ position: "absolute", ...align, top: (dy + (q.dy ?? 0)) / fz, whiteSpace: "nowrap", fontFamily: COND, fontWeight: 700, fontSize: 34 / fz, letterSpacing: "0.06em", color: col, background: "rgba(5,8,15,0.78)", padding: `${3 / fz}px ${10 / fz}px`, borderRadius: 4 / fz }}>
                {q.label}
              </div>
            </div>
          );
        })}
      </div>
      <FilmLook frame={f} strength={0.35} />
      <Tag T={T} at={a + 0.15} until={b - 0.1} top={64}>Satellite basemap · NASA Blue Marble & Natural Earth</Tag>
      {note ? (
        <div style={{ position: "absolute", left: 0, bottom: 52, width: 1920, textAlign: "center", pointerEvents: "none" }}>
          <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: "0.14em", color: C.cream, background: "rgba(10,16,28,0.84)", padding: "8px 22px", borderRadius: 4, textTransform: "uppercase" }}>{note}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Source tag strings
const USBR = "Wikimedia Commons · U.S. dam spillway & flood archive (illustrative)";
const NASA = "NASA Scientific Visualization Studio · Public domain";
const EUR = "Europeana historical flood & waterworks film archive · Public domain";
const MIX = "Archive stock motion footage (illustrative)";
const ARC = "Internet Archive · Mid-century China documentary film (1940s–1970s)";
const TVA = "Tennessee Valley Authority film archive · Internet Archive";
const NOAA = "NOAA / Wikimedia Commons satellite & typhoon observation";
const COV = "Coverr open motion archive (illustrative)";

// Coordinates (Henan / Zhumadian / Ru River / Typhoon Nina)
const PT = {
  beijing: [39.9, 116.4] as LL,
  banqiao: [32.976, 113.621] as LL,
  shimantan: [33.27, 113.52] as LL,
  daowencheng: [32.96, 113.86] as LL,
  zhumadian: [32.98, 114.02] as LL,
  linzhuang: [33.03, 113.45] as LL,
  zhengzhou: [34.75, 113.62] as LL,
  funiu: [33.75, 111.75] as LL,
  tongbai: [32.36, 113.28] as LL,
  huai: [32.6, 116.6] as LL,
  phSea: [18.5, 132.0] as LL,
  taiwan: [23.9, 121.0] as LL,
  fujian: [24.9, 118.9] as LL,
};

// Scene registry keyed strictly to lines 1..80 in vo.json
type Scene = { n: number; r: R };
const SCENES: Scene[] = [];
const sc = (n: number, r: R) => SCENES.push({ n, r });

// --- COLD OPEN / HOOK (Lines 1–7, 0.25s – 85.37s) ---
sc(1, (T) => (
  <>
    <Montage T={T} end={S(2)} shots={[
      { id: "c01_oroville_spill", t: 0, z: [1.02, 1.09], tag: USBR },
      { id: "c02_oroville_erosion", t: 3.8, z: [1.02, 1.1], tag: USBR },
      { id: "c03_muddy_rapids", t: W(1, "sixty-two") - 0.15, z: [1.04, 1.12], tag: MIX },
    ]} />
    <DateCard T={T} at={S(1)} until={W(1, "sixty-two") - 0.2} text="AUG. 8, 1975 · 01:00 AM" sub="Henan Province, China" />
    <Term T={T} at={W(1, "sixty-two")} kick="One Night · Central China" text="62 DAMS GONE" color={C.red} />
  </>
));

sc(2, (T) => (
  <>
    <Montage T={T} end={S(3)} shots={[
      { id: "c04_gpm_flood_town", t: S(2) - 0.15, z: [1.02, 1.08], tag: NASA },
      { id: "c05_flash_monsoon_river", t: W(2, "thirty-three") - 0.2, z: [1.02, 1.1], tag: NASA },
    ]} />
    <Term T={T} at={W(2, "thirty-three")} kick="600 Million Cubic Meters" text="33 FT WAVE" sub="30 mph down the Ru River valley" />
  </>
));

sc(3, (T) => (
  <>
    <Montage T={T} end={S(4)} shots={[
      { id: "c06_historic_flood_street", t: S(3) - 0.15, z: [1.02, 1.09], tag: "U.S. Coast Guard · Wikimedia Commons" },
      { id: "c07_historic_flood_boat", t: W(3, "twelve") - 0.15, z: [1.02, 1.1], tag: EUR },
    ]} />
    <Term T={T} at={W(3, "twelve")} kick="Inland Sea" text="12,000 KM²" sub="10 million people trapped on roofs & trees" color={C.red} />
  </>
));

sc(4, (T) => (
  <>
    <Montage T={T} end={S(5)} shots={[
      { id: "c08_swot_river", t: S(4) - 0.15, z: [1.02, 1.08], tag: NASA },
      { id: "c63_typewriter_1", t: W(4, "No", 0) - 0.1, z: [1.03, 1.1], tag: MIX },
    ]} />
    <Stamp T={T} at={W(4, "secret") - 0.4} text="STATE SECRET · 30 YEARS" />
  </>
));

sc(5, (T) => (
  <>
    <Montage T={T} end={S(6)} shots={[
      { id: "c10_dam_26_gates", t: S(5) - 0.15, z: [1.02, 1.08], dim: 0.24, tag: USBR },
      { id: "c37_blueprint_pencil", t: W(5, "silence") - 0.15, z: [1.02, 1.1], dim: 0.24, tag: MIX },
    ]} />
    <Big T={T} at={S(5) + 0.2} until={W(5, "silence") - 0.15} size={68}>How do you build an "unbreakable" dam—</Big>
    <Big T={T} at={W(5, "silence")} size={66} color={C.red}>and bury the deadliest structural collapse in history?</Big>
  </>
));

sc(6, (T) => (
  <>
    <Montage T={T} end={S(7)} shots={[
      { id: "c61_morse_sending_1", t: S(6) - 0.15, z: [1.02, 1.08], dim: 0.24, tag: "U.S. Signal Corps / Internet Archive" },
      { id: "c66_storm_europeana", t: W(6, "And") - 0.15, z: [1.03, 1.1], dim: 0.24, tag: EUR },
    ]} />
    <Big T={T} at={S(6) + 0.1} until={W(6, "And") - 0.15} size={70}>Why did emergency telegrams fail?</Big>
    <Big T={T} at={W(6, "And")} size={70} color={C.red}>And how many died after the water stopped?</Big>
  </>
));

sc(7, (T) => {
  const sigAt = E(7) - 2.4;
  return T < sigAt ? (
    <Clip id="c72_lock_dam_6" T={T} a={S(7) - 0.15} b={sigAt} z={[1.02, 1.1]} tag={USBR} />
  ) : (
    <Signature T={T} at={sigAt} title="Banqiao, 1975" />
  );
});

// --- ACT I: THE IRON DAM (Lines 8–17) ---
sc(8, (T) => (
  <>
    <GeoMap
      T={T}
      g="china"
      a={S(8) - 0.15}
      b={S(9)}
      from={[0.52, 0.44, 1.0]}
      to={[0.41, 0.38, 1.72]}
      pins={[
        { ll: PT.beijing, at: S(8) + 0.8, label: "BEIJING", dy: 28 },
        { ll: PT.banqiao, at: S(8) + 2.2, label: "BANQIAO DAM", red: true, ring: 28 },
      ]}
      note="Henan Province · Central China"
    />
    <Chapter T={T} at={S(8) + 0.3} n="01" title="ACT I · THE IRON DAM" />
  </>
));

sc(9, (T) => (
  <GeoMap
    T={T}
    g="henan"
    a={S(9) - 0.15}
    b={S(10)}
    from={[0.45, 0.5, 1.05]}
    to={[0.53, 0.54, 1.55]}
    pins={[
      { ll: PT.zhengzhou, at: S(9) + 0.5, label: "ZHENGZHOU" },
      { ll: PT.huai, at: S(9) + 1.5, label: "HUAI RIVER BASIN" },
      { ll: PT.zhumadian, at: S(9) + 3.0, label: "ZHUMADIAN", red: true, ring: 22 },
    ]}
    note="Flat floodplain · vulnerable to summer typhoons"
  />
));

sc(10, (T) => (
  <>
    <Montage T={T} end={S(11)} shots={[
      { id: "c16_china_roots_1", t: S(10) - 0.15, z: [1.02, 1.08], tag: ARC },
      { id: "c18_china_communism_1", t: W(10, "backed") - 0.15, z: [1.03, 1.1], tag: ARC },
    ]} />
    <DateCard T={T} at={S(10) + 0.2} until={E(10)} text="1951" sub="Huai River Campaign" />
  </>
));

sc(11, (T) => (
  <>
    <Clip id="c17_china_roots_2" T={T} a={S(11) - 0.15} b={S(12)} z={[1.02, 1.09]} tag={ARC} />
    <DateCard T={T} at={W(11, "June") - 0.1} until={E(11)} text="JUNE 1952" sub="Banqiao Dam Completed" />
  </>
));

sc(12, (T) => (
  T < W(12, "After") - 0.15
    ? <Clip id="c30_tva_dam_1" T={T} a={S(12) - 0.15} b={W(12, "After")} z={[1.02, 1.08]} tag={TVA} />
    : <DamCrossSection T={T} at={W(12, "After") - 0.1} overAt={1e9} />
));

sc(13, (T) => (
  T < W(13, "three") - 0.2
    ? <Clip id="c31_tva_dam_2" T={T} a={S(13) - 0.15} b={W(13, "three")} z={[1.02, 1.09]} tag={TVA} />
    : <Clip id="c09_dam_flow_top" T={T} a={W(13, "three") - 0.2} b={S(14)} z={[1.03, 1.1]} tag={MIX} />
));

sc(14, (T) => (
  <>
    <Montage T={T} end={S(15)} shots={[
      { id: "c38_hydro_anim", t: S(14) - 0.15, z: [1.02, 1.07], tag: USBR },
      { id: "c11_medvode_gates", t: W(14, "three") - 0.2, z: [1.03, 1.1], tag: USBR },
    ]} />
    <Term T={T} at={W(14, "one-in-a-thousand-year") > 0 ? W(14, "promised") + 1.0 : S(14) + 3.5} kick="Design Margin" text="~300 MM / 24H" sub="Labeled a 1-in-1,000-year safeguard" />
  </>
));

sc(15, (T) => (
  <>
    <Clip id="c64_typewriter_2" T={T} a={S(15) - 0.15} b={S(16)} z={[1.02, 1.1]} tag={MIX} />
    <Stamp T={T} at={W(15, "Iron") - 0.2} text="“THE IRON DAM”" />
  </>
));

sc(16, (T) => (
  <>
    <Clip id="c26_here_is_china" T={T} a={S(16) - 0.15} b={S(17)} z={[1.02, 1.09]} tag={ARC} />
    {T >= W(16, "questioning") - 0.2 && T < W(16, "questioning") + 5.8 ? (
      <TypeQuote
        T={T}
        at={W(16, "questioning") - 0.2}
        overFilm
        head="HISTORICAL ENGINEERING CONTEXT · BANQIAO DAM"
        text="Once a structure is declared politically invincible, questioning its safety margin starts sounding like treason."
        src="Structural summary · Human Rights Watch & China MWR reviews"
      />
    ) : null}
  </>
));

sc(17, (T) => (
  <>
    <Clip id="c27_china_flag" T={T} a={S(17) - 0.15} b={S(18)} z={[1.02, 1.09]} tag={MIX} />
    <Big T={T} at={S(17) + 3.2} size={64} color={C.red}>Inside the team, one hydrologist saw the trap</Big>
  </>
));

// --- ACT II: MELONS ON A VINE & CHEN XING (Lines 18–30) ---
sc(18, (T) => (
  <>
    <Clip id="c20_barefoot_1" T={T} a={S(18) - 0.15} b={S(19)} z={[1.02, 1.08]} tag={ARC} />
    <Chapter T={T} at={S(18) + 0.15} n="02" title="ACT II · FIVE GATES INSTEAD OF TWELVE" />
    <Term T={T} at={W(18, "Chen")} kick="Chief Hydrologist" text="CHEN XING" />
  </>
));

sc(19, (T) => (
  <>
    <Clip id="c21_barefoot_2" T={T} a={S(19) - 0.15} b={S(20)} z={[1.02, 1.09]} tag={ARC} />
    <DateCard T={T} at={S(19) + 0.3} until={E(19)} text="LATE 1950s" sub="Great Leap Forward Water Campaign" />
  </>
));

sc(20, (T) => (
  <>
    <Clip id="c22_barefoot_3" T={T} a={S(20) - 0.15} b={S(21)} z={[1.03, 1.1]} tag={ARC} />
    <Term T={T} at={W(20, "melons")} kick="Basin Policy" text="MELONS ON A VINE" sub="Dozens of linked earth dams & ponds across one plain" />
  </>
));

sc(21, (T) => (
  <>
    <Clip id="c23_barefoot_4" T={T} a={S(21) - 0.15} b={S(22)} z={[1.02, 1.09]} tag={ARC} />
    <Term T={T} at={S(21) + 3.4} kick="Official Slogan" text="STORE ALL WATER" sub="Drainage sacrificed for storage quotas" />
  </>
));

sc(22, (T) => (
  <GeoMap
    T={T}
    g="basin"
    a={S(22) - 0.15}
    b={S(23)}
    from={[0.45, 0.45, 1.05]}
    to={[0.5, 0.52, 1.35]}
    pins={[
      { ll: PT.shimantan, at: S(22) + 0.6, label: "SHIMANTAN" },
      { ll: PT.banqiao, at: S(22) + 1.4, label: "BANQIAO DAM", red: true, ring: 24, left: true },
      { ll: PT.zhumadian, at: S(22) + 2.4, label: "ZHUMADIAN PLAIN" },
    ]}
    routes={[{ pts: [PT.shimantan, PT.banqiao, PT.daowencheng, PT.zhumadian], at: S(22) + 3.0, red: true }]}
    note="Enclosed river basin · blocked drainage outlets"
  />
));

sc(23, (T) => (
  <Montage T={T} end={S(24)} shots={[
    { id: "c13_dam_drone_dike", t: S(23) - 0.15, z: [1.02, 1.08], tag: MIX },
    { id: "c12_dam_aerial_ukr", t: W(23, "takes") - 0.15, z: [1.03, 1.1], tag: MIX },
  ]} />
));

sc(24, (T) => (
  <DamCrossSection T={T} at={S(24) - 0.2} overAt={1e9} />
));

sc(25, (T) => (
  <>
    <Clip id="c28_hoover_dam_1" T={T} a={S(25) - 0.15} b={S(26)} z={[1.02, 1.08]} tag="U.S. Bureau of Reclamation · Wikimedia Commons" />
    <Term T={T} at={W(25, "five")} kick="Gates Slashed" text="12 → 5" color={C.red} sub="Over 58% of emergency spillway capacity cut" />
  </>
));

sc(26, (T) => (
  <>
    <Clip id="c32_stuwdam_maas" T={T} a={S(26) - 0.15} b={S(27)} z={[1.02, 1.09]} tag={EUR} />
    <Big T={T} at={W(26, "Because")} size={62}>Higher water storage on paper · Higher crop quotas</Big>
  </>
));

sc(27, (T) => (
  <>
    <Montage T={T} end={S(28)} shots={[
      { id: "c33_zuiderzee_dike", t: S(27) - 0.15, z: [1.02, 1.08], tag: EUR },
      { id: "c34_earthwork_rail", t: W(27, "recalled") - 0.2, z: [1.03, 1.1], tag: EUR },
    ]} />
    <DateCard T={T} at={W(27, "recalled") - 0.1} until={E(27)} text="1961 – 1962" sub="Leaks & Structural Cracks Appear" />
  </>
));

sc(28, (T) => (
  <>
    <Clip id="c24_barefoot_5" T={T} a={S(28) - 0.15} b={S(29)} z={[1.02, 1.09]} tag={ARC} />
    <Big T={T} at={S(28) + 3.4} size={64}>Too much water · too few outlets</Big>
  </>
));

sc(29, (T) => (
  <>
    <Clip id="c29_hoover_dam_2" T={T} a={S(29) - 0.15} b={S(30)} z={[1.02, 1.08]} tag="U.S. Bureau of Reclamation · Wikimedia Commons" />
    <Stamp T={T} at={W(29, "rightist") - 0.2} text="BRANDED A RIGHTIST · EXPELLED" />
  </>
));

sc(30, (T) => (
  <>
    <Clip id="c14_dam_aerial_river" T={T} a={S(30) - 0.15} b={S(31)} z={[1.02, 1.1]} tag={MIX} />
    <DateCard T={T} at={S(30) + 2.8} until={S(30) + 7.5} text="5 GATES REMAIN" sub="Chen Xing's Plans Locked Away" />
    <Big T={T} at={S(30) + 7.6} size={64} color={C.red}>Waiting for a storm sworn never to happen</Big>
  </>
));

// --- ACT III: TYPHOON NINA (Lines 31–44) ---
sc(31, (T) => (
  <>
    <Clip id="c39_typhoon_rita_78" T={T} a={S(31) - 0.15} b={S(32)} z={[1.02, 1.08]} tag={NOAA} />
    <Chapter T={T} at={S(31) + 0.15} n="03" title="ACT III · THE STORM THAT STOPPED" />
    <DateCard T={T} at={W(31, "July") - 0.1} until={E(31)} text="JULY 29, 1975" sub="Philippine Sea" />
  </>
));

sc(32, (T) => (
  <>
    {T < S(32) + 4.4 ? (
      <Still img="i08_earth_obs_storm" T={T} a={S(32) - 0.15} b={S(32) + 4.4} tag="NASA Earth Observatory storm view · Public domain" />
    ) : (
      <Clip id="c40_typhoon_wynne_80" T={T} a={S(32) + 4.4} b={S(33)} z={[1.02, 1.09]} tag={NOAA} />
    )}
    <Term T={T} at={W(32, "Nina")} kick="Aug. 3, 1975" text="TYPHOON NINA" sub="Crosses Taiwan at Super Typhoon strength" />
  </>
));

sc(33, (T) => (
  <Montage T={T} end={S(34)} shots={[
    { id: "c41_typhoon_sinlaku", t: S(33) - 0.15, z: [1.02, 1.07], tag: NOAA },
    { id: "c42_typhoon_hagibis", t: S(33) + 4.5, z: [1.03, 1.09], tag: NOAA },
  ]} />
));

sc(34, (T) => (
  <>
    <Clip id="c43_typhoon_philippines" T={T} a={S(34) - 0.15} b={S(35)} z={[1.02, 1.09]} tag={NOAA} />
    <Big T={T} at={S(34) + 3.2} size={64}>Cut off from ocean heat, storms usually die</Big>
  </>
));

sc(35, (T) => (
  <>
    <Clip id="c46_tropics_anim" T={T} a={S(35) - 0.15} b={S(36)} z={[1.02, 1.07]} dim={0.22} tag={NOAA} />
    <Big T={T} at={S(35) + 0.15} size={74} color={C.red}>Why did Typhoon Nina grow deadlier far inland?</Big>
  </>
));

sc(36, (T) => (
  <GeoMap
    T={T}
    g="china"
    a={S(36) - 0.15}
    b={S(37)}
    from={[0.62, 0.65, 1.1]}
    to={[0.42, 0.36, 1.9]}
    pins={[
      { ll: PT.phSea, at: S(36) + 0.2, label: "ORIGIN · JULY 29" },
      { ll: PT.taiwan, at: S(36) + 1.2, label: "TAIWAN · AUG 3", dy: 16 },
      { ll: PT.fujian, at: S(36) + 2.2, label: "COAST LANDFALL · AUG 4", left: true, dy: -16 },
      { ll: PT.banqiao, at: S(36) + 3.8, label: "STALLED · HENAN", red: true, ring: 30 },
    ]}
    routes={[{ pts: [PT.phSea, PT.taiwan, PT.fujian, [28.2, 116.1], PT.banqiao], at: S(36) + 0.4, dur: 4.5, red: true }]}
    note="Reconstructed track of Typhoon Nina · NOAA / China MWR"
  />
));

sc(37, (T) => (
  <GeoMap
    T={T}
    g="henan"
    a={S(37) - 0.15}
    b={S(38)}
    from={[0.5, 0.52, 1.1]}
    to={[0.48, 0.56, 1.55]}
    pins={[
      { ll: PT.funiu, at: S(37) + 1.5, label: "FUNIU MTS", left: true },
      { ll: PT.tongbai, at: S(37) + 2.4, label: "TONGBAI MTS", left: true },
      { ll: PT.banqiao, at: S(37) + 3.2, label: "TRAPPED MOISTURE CELL", red: true, ring: 28 },
    ]}
    note="Cold continental air mass collides with mountain ridges"
  />
));

sc(38, (T) => (
  <>
    <Clip id="c47_earth_orbit_storm" T={T} a={S(38) - 0.15} b={S(39)} z={[1.02, 1.09]} tag={NASA} />
    <Term T={T} at={W(38, "seventy-two")} kick="Zhumadian Basin" text="72 HOURS" sub="Continuous tropical rain conveyor" color={C.red} />
  </>
));

sc(39, (T) => (
  <Clip id="c44_monsoon_life_1" T={T} a={S(39) - 0.15} b={S(40)} z={[1.02, 1.08]} tag={NASA} />
));

sc(40, (T) => (
  <>
    <Clip id="c77_indiana_flooding" T={T} a={S(40) - 0.15} b={S(41)} z={[1.02, 1.1]} tag={NOAA} />
    <Term T={T} at={W(40, "eight")} kick="Linzhuang Station · 6 Hours" text="830 MM" color={C.red} />
  </>
));

sc(41, (T) => (
  <RainfallChart T={T} at={S(41) - 0.2} />
));

sc(42, (T) => (
  <Montage T={T} end={S(43)} shots={[
    { id: "c45_monsoon_repeat_1", t: S(42) - 0.15, z: [1.02, 1.08], tag: NASA },
    { id: "c48_noaa_bw_hurricane", t: S(42) + 4.0, z: [1.02, 1.1], tag: NOAA },
  ]} />
));

sc(43, (T) => (
  <>
    <Clip id="c49_otis_nolabel" T={T} a={S(43) - 0.15} b={S(44)} z={[1.02, 1.09]} tag={NOAA} />
    <Term T={T} at={S(43) + 1.2} kick="1,060 MM vs 300 MM" text="3.5× LIMIT" color={C.red} />
  </>
));

sc(44, (T) => (
  <>
    <Clip id="c50_hurricane_nicholas" T={T} a={S(44) - 0.15} b={S(45)} z={[1.02, 1.1]} tag={NOAA} />
    <DateCard T={T} at={S(44) + 0.3} until={E(44)} text="1,600+ MM" sub="Multi-Day Total at Banqiao Crest" />
  </>
));

// --- ACT IV: DARKNESS & OVERTOPPING (Lines 45–55) ---
sc(45, (T) => (
  <>
    <Clip id="c51_intense_bw_storms" T={T} a={S(45) - 0.15} b={S(46)} z={[1.02, 1.08]} tag={NOAA} />
    <Chapter T={T} at={S(45) + 0.15} n="04" title="ACT IV · ONE FOOT TOO HIGH" />
    <DateCard T={T} at={S(45) + 0.4} until={E(45)} text="AUG. 6, 1975" sub="Banqiao Control Room" />
  </>
));

sc(46, (T) => (
  <Montage T={T} end={S(47)} shots={[
    { id: "c52_heavy_rain_arch", t: S(46) - 0.15, z: [1.02, 1.09], tag: "Internet Archive storm film" },
    { id: "c53_foliage_rain", t: S(46) + 4.5, z: [1.02, 1.1], tag: "Internet Archive storm film" },
  ]} />
));

sc(47, (T) => (
  <Clip id="c54_mud_puddle_rain" T={T} a={S(47) - 0.15} b={S(48)} z={[1.02, 1.08]} tag="Internet Archive storm film" />
));

sc(48, (T) => (
  <>
    <Clip id="c55_downspout_rain" T={T} a={S(48) - 0.15} b={S(49)} z={[1.02, 1.1]} dim={0.22} tag="Internet Archive storm film" />
    <Big T={T} at={W(48, "downstream")} size={66}>Every full gate meant flooding towns already underwater</Big>
  </>
));

sc(49, (T) => (
  <>
    <Clip id="c56_dark_clouds_rain" T={T} a={S(49) - 0.15} b={S(50)} z={[1.02, 1.09]} tag={MIX} />
    {T >= S(49) + 1.2 && T < S(49) + 6.4 ? (
      <TypeQuote
        T={T}
        at={S(49) + 1.2}
        overFilm
        head="PROVINCIAL COMMAND DILEMMA · AUG. 6–7"
        text="No regional official wanted a signature on an order that flooded downstream farms while the rain might still stop."
        src="Historical reconstruction · Banqiao decision delay reports"
      />
    ) : null}
  </>
));

sc(50, (T) => (
  <>
    <Clip id="c59_lightning_clouds" T={T} a={S(50) - 0.15} b={S(51)} z={[1.02, 1.12]} tag={MIX} />
    <DateCard T={T} at={W(50, "snapped") - 0.1} until={E(50)} text="LINES SEVERED" sub="Power & Telephone Blackout" />
  </>
));

sc(51, (T) => (
  <>
    <Clip id="c62_morse_radio_train" T={T} a={S(51) - 0.15} b={S(52)} z={[1.02, 1.08]} tag="U.S. Signal Corps · Wikimedia Commons" />
    <DateCard T={T} at={S(51) + 0.2} until={E(51)} text="AUG. 7, 1975 · BLACKOUT" sub="Morse SOS Relays" />
  </>
));

sc(52, (T) => (
  <>
    <Montage T={T} end={S(53)} shots={[
      { id: "c57_dark_clouds_before", t: S(52) - 0.15, z: [1.02, 1.09], dim: 0.2, tag: MIX },
      { id: "c58_dark_rain_clouds", t: S(52) + 6.0, z: [1.03, 1.1], dim: 0.2, tag: MIX },
    ]} />
    <Big T={T} at={S(52) + 0.5} until={S(52) + 6.0} size={66} color={C.red}>Telegraph relays jammed for hours</Big>
  </>
));

sc(53, (T) => (
  <Clip id="c35_excavation_shovel" T={T} a={S(53) - 0.15} b={S(54)} z={[1.02, 1.08]} tag={EUR} />
));

sc(54, (T) => (
  <>
    <Clip id="c60_stormy_waves" T={T} a={S(54) - 0.15} b={S(55)} z={[1.02, 1.1]} tag={COV} />
    <DateCard T={T} at={S(54) + 0.2} until={W(54, "Shimantan")} text="00:30 AM · AUG. 8" sub="20 Miles Upstream" />
    <Term T={T} at={W(54, "Shimantan")} kick="First Breach" text="SHIMANTAN FALLS" sub="+40 cm overtop · 120 million m³ surge" color={C.red} />
  </>
));

sc(55, (T) => (
  <>
    <DamCrossSection T={T} at={S(55) - 0.2} overAt={W(55, "foot") - 0.4} />
    <DateCard T={T} at={S(55) + 0.3} until={W(55, "melted")} text="01:00 AM · AUG. 8" sub="Banqiao Dam Crest" />
  </>
));

// --- ACT V: SIXTY-TWO DAMS & HUMAN TOLL (Lines 56–68) ---
sc(56, (T) => (
  <>
    <Clip id="c65_storm_noodweer" T={T} a={S(56) - 0.15} b={S(57)} z={[1.02, 1.1]} tag={EUR} />
    <Chapter T={T} at={S(56) + 0.15} n="05" title="ACT V · SIXTY-TWO DAMS" />
  </>
));

sc(57, (T) => (
  T < W(57, "Practically") - 0.15 ? (
    <GeoMap
      T={T}
      g="basin"
      a={S(57) - 0.15}
      b={W(57, "Practically")}
      from={[0.45, 0.48, 1.25]}
      to={[0.55, 0.5, 1.8]}
      pins={[
        { ll: PT.banqiao, at: S(57), label: "BANQIAO BREACH", red: true, ring: 22 },
        { ll: PT.daowencheng, at: W(57, "Daowencheng") - 0.1, label: "DAOWENCHENG (~9,600)", red: true, ring: 30 },
      ]}
      routes={[{ pts: [PT.banqiao, PT.daowencheng], at: S(57) + 0.3, dur: 2.2, red: true }]}
      note="Ru River valley · pitch dark at 1:00 AM"
    />
  ) : (
    <Clip id="c68_flood_agnes_1" T={T} a={W(57, "Practically") - 0.15} b={S(58)} z={[1.02, 1.09]} tag="NOAA / Archive.org 1972 flood film" />
  )
));

sc(58, (T) => (
  <DominoCascade T={T} at={S(58) - 0.2} />
));

sc(59, (T) => (
  <>
    <Clip id="c69_flood_agnes_2" T={T} a={S(59) - 0.15} b={S(60)} z={[1.02, 1.08]} tag="NOAA / Archive.org 1972 flood film" />
    <Term T={T} at={W(59, "sixty-two")} kick="Before Sunrise" text="62 DAMS GONE" color={C.red} />
  </>
));

sc(60, (T) => (
  <>
    <Clip id="c70_ky_mo_flood" T={T} a={S(60) - 0.15} b={S(61)} z={[1.02, 1.09]} tag="Wikimedia Commons flood aerial" />
    <Term T={T} at={S(60) + 0.8} until={W(60, "Imagine") - 0.15} kick="Submerged" text="12,000 KM²" color={C.red} />
    <Big T={T} at={W(60, "Imagine") + 3.0} size={64}>Who could possibly reach you?</Big>
  </>
));

sc(61, (T) => (
  <>
    <Clip id="c67_rescue_heli" T={T} a={S(61) - 0.15} b={S(62)} z={[1.02, 1.1]} tag={MIX} />
    <Big T={T} at={S(61) + 0.6} until={W(61, "Storm")} size={64}>Bridges washed out · Railways bent into steel ribbons</Big>
  </>
));

sc(62, (T) => (
  <Still img="i03_jpss_china_flood" T={T} a={S(62) - 0.15} b={S(63)} tag="NOAA JPSS Flood Satellite Imagery · Public domain" />
));

sc(63, (T) => (
  <>
    <Clip id="c19_china_communism_2" T={T} a={S(63) - 0.15} b={S(64)} z={[1.02, 1.09]} tag={ARC} />
    <Term T={T} at={W(63, "ten")} kick="Marooned" text="10 MILLION" sub="Displaced in August heat" color={C.red} />
  </>
));

sc(64, (T) => (
  T < S(64) + 4.0
    ? <Still img="i05_flood_dam_max" T={T} a={S(64) - 0.15} b={S(64) + 4.0} tag="Europeana flood damage archive · Public domain" />
    : <Clip id="c75_uscg_flood_boat" T={T} a={S(64) + 4.0} b={S(65)} z={[1.02, 1.09]} tag="U.S. Coast Guard Flood Rescue · Wikimedia Commons" />
));

sc(65, (T) => (
  <>
    <Clip id="c76_rheinwald_flood" T={T} a={S(65) - 0.15} b={S(66)} z={[1.02, 1.1]} dim={0.22} tag="Wikimedia Commons flood footage · Public domain" />
    <Term T={T} at={S(65) + 1.0} kick="No Clean Water" text="EPIDEMICS" sub="Dysentery · Typhoid · Hepatitis · Famine" color={C.red} />
  </>
));

sc(66, (T) => (
  <>
    <Clip id="c73_kakhovka_flood_1" T={T} a={S(66) - 0.15} b={S(67)} z={[1.02, 1.08]} tag="National Guard Flood Response · Wikimedia Commons" />
    <Term T={T} at={W(66, "twenty-six")} kick="Initial Internal Count" text="~26,000" sub="Direct flood drownings recorded at first" />
  </>
));

sc(67, (T) => (
  <>
    <Clip id="c74_kakhovka_flood_2" T={T} a={S(67) - 0.15} b={S(68)} z={[1.02, 1.09]} tag={NOAA} />
    <Big T={T} at={S(67) + 4.8} size={64} color={C.red}>Omitted: tens of thousands lost in the weeks after</Big>
  </>
));

sc(68, (T) => <TollChart T={T} at={S(68) - 0.2} />);

// --- ACT VI: STATE SECRET "75·8" & WHY IT MATTERS (Lines 69–80) ---
sc(69, (T) => (
  <>
    <Clip id="c15_rotterdam_concrete" T={T} a={S(69) - 0.15} b={S(70)} z={[1.02, 1.08]} tag={EUR} />
    <Chapter T={T} at={S(69) + 0.15} n="06" title="ACT VI · CODE NAME 75·8" />
  </>
));

sc(70, (T) => (
  <>
    <Clip id="c36_concrete_mixer" T={T} a={S(70) - 0.15} b={S(71)} z={[1.02, 1.09]} tag={EUR} />
    <Stamp T={T} at={W(70, "seventy-five") - 0.2} text="CODE NAME: 75·8" />
  </>
));

sc(71, (T) => (
  T < S(71) + 4.0
    ? <Still img="i04_menufia_canal" T={T} a={S(71) - 0.15} b={S(71) + 4.0} z={[1.1, 1.18]} pan={[0, -28]} tag="Wellcome Collection waterworks archive · Public domain" />
    : <Clip id="c80_retro_typewriter" T={T} a={S(71) + 4.0} b={S(72)} z={[1.02, 1.09]} tag={MIX} />
));

sc(72, (T) => (
  <>
    <Clip id="c71_colorado_floodplain" T={T} a={S(72) - 0.15} b={S(73)} z={[1.02, 1.09]} tag={NASA} />
    {T >= W(72, "reinstated") - 0.3 && T < W(72, "reinstated") + 5.2 ? (
      <TypeQuote
        T={T}
        at={W(72, "reinstated") - 0.3}
        overFilm
        head="REHABILITATION OF CHIEF ENGINEER CHEN XING"
        text="Exiled for warning against cutting 12 gates to 5 — quietly recalled afterward to rewrite flood-control safety standards."
        src="Historical record · Dai Qing / The Economic Observer (2005)"
      />
    ) : null}
  </>
));

sc(73, (T) => (
  <>
    <Clip id="c25_western_china" T={T} a={S(73) - 0.15} b={S(74)} z={[1.02, 1.09]} tag={ARC} />
    <Term T={T} at={S(73) + 1.8} kick="Public Record" text="30 YEARS SILENT" sub="Most citizens never knew the collapse occurred" />
  </>
));

sc(74, (T) => (
  <>
    {T < S(74) + 4.2
      ? <Still img="i02_yangtze_spill" T={T} a={S(74) - 0.15} b={S(74) + 4.2} tag="NASA Earth Observatory Yangtze Spillway · Public domain" />
      : <Clip id="c79_timelapse_storm" T={T} a={S(74) + 4.2} b={S(75)} z={[1.02, 1.09]} tag={MIX} />}
    {T >= W(74, "Qing's") - 0.2 && T < W(74, "Qing's") + 6.4 ? (
      <TypeQuote
        T={T}
        at={W(74, "Qing's") - 0.2}
        overFilm
        head="DECLASSIFICATION · 1998 – 2005"
        text="1998: Dai Qing publishes 'The River Dragon Has Come.' 2005: Beijing declassifies internal '75·8' files — three decades later."
        src="Sources: The Economic Observer (2005) · Britannica · Human Rights Watch"
      />
    ) : null}
  </>
));

sc(75, (T) => (
  <>
    <Still img="i01_three_gorges_nat" T={T} a={S(75) - 0.15} b={S(76)} tag="ESA Sentinel / Wikimedia Commons · CC BY-SA 2.0" />
    <DateCard T={T} at={S(75) + 1.0} until={E(75)} text="REBUILT · 1993" sub="Expanded Spillway & Crest" />
  </>
));

sc(76, (T) => (
  <GeoMap
    T={T}
    g="basin"
    a={S(76) - 0.15}
    b={S(77)}
    from={[0.5, 0.5, 1.08]}
    to={[0.48, 0.48, 1.3]}
    pins={[
      { ll: PT.banqiao, at: S(76) + 0.5, label: "BANQIAO · TODAY", red: true, ring: 28 },
      { ll: PT.zhumadian, at: S(76) + 1.5, label: "MILLIONS DOWNSTREAM" },
    ]}
    note="50 years later · extreme rainfall events are accelerating"
  />
));

sc(77, (T) => (
  <>
    <Clip id="c78_nisar_infra" T={T} a={S(77) - 0.15} b={S(78)} z={[1.02, 1.09]} tag={NASA} />
    <Term T={T} at={W(77, "pride") - 0.2} kick="Structural Lesson" text="PRIDE OVER MATH" color={C.red} />
  </>
));

sc(78, (T) => (
  <>
    <GeoMap
      T={T}
      g="china"
      a={S(78) - 0.15}
      b={S(79)}
      from={[0.42, 0.35, 1.8]}
      to={[0.5, 0.45, 1.0]}
      pins={[{ ll: PT.banqiao, at: S(78) + 0.2, label: "BANQIAO · 1975", red: true, ring: 30 }]}
      note="When you silence the engineer, the water writes the final report."
    />
    <Big T={T} at={W(78, "slogans") - 0.1} size={62}>Nature does not negotiate with slogans.</Big>
  </>
));

sc(79, (T) => <NextCard T={T} at={S(79) - 0.15} />);

sc(80, (T) => <Signature T={T} at={S(80) - 0.2} title="Banqiao, 1975" sub="The official record ends here · This is Omitted" />);

// Main frame renderer selecting active scene by T (from vo.segs[i].start)
const Body: React.FC<{ T: number }> = ({ T }) => {
  let idx = SCENES.length - 1;
  while (idx > 0 && T < S(SCENES[idx].n) - 0.15) idx--;
  const active = SCENES[idx];
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {active.r(T)}
      <Grain frame={f} o={0.07} />
      <Vignette o={0.68} />
    </AbsoluteFill>
  );
};

export const V43Silent: React.FC = () => {
  const f = useCurrentFrame();
  return <Body T={f / FPS} />;
};

export const V43Video: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Body T={f / FPS} />
      <Audio src={staticFile("v43/mix.wav")} />
    </AbsoluteFill>
  );
};

// Sample key frames across the entire 14.5-min timeline for fast QA inspection
const lookTimes = [
  2.0, 8.2, 16.0, 31.0, 48.0, 68.0, 84.0, // Hook & Signature
  90.0, 114.0, 140.0, 166.0, 184.0, 192.0, // Act I
  214.0, 234.0, 260.0, 286.0, 300.0, 344.0, // Act II
  365.0, 376.0, 410.0, 454.0, 470.0, // Act III (includes RainfallChart at 454s)
  490.0, 526.0, 548.0, 582.0, 597.0, // Act IV
  616.0, 630.0, 642.0, 679.0, 712.0, 736.0, // Act V (DominoCascade 630s, TollChart 736s)
  752.0, 778.0, 800.0, 846.0, 858.0, 870.0, // Act VI, NextCard, Final Sign-off
];
export const V43_LOOK = lookTimes.map((t) => Math.min(V43_FRAMES - 2, Math.max(0, Math.round(t * FPS))));

export const V43Look: React.FC = () => {
  const f = useCurrentFrame();
  const targetFrame = V43_LOOK[Math.min(V43_LOOK.length - 1, f)] ?? 0;
  return <Body T={targetFrame / FPS} />;
};
