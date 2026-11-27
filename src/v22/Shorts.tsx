// V22 The Roswell File · vertical Shorts (1080×1920), same montage engine as src/v20/Shorts.tsx (2026-11-15).
// Times are on the film's narration timeline (src/v22/vo.json). Pages = FBI file 62-HQ-83894 + USAF 1995 report (public/v22/img);
// clips = USAF film "The Roswell Reports" (1997, NARA 341-ROSWELL-1, PD) + one Pixabay desert clip (free licence).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import vo from "./vo.json";
import { C, COND, FPS, clamp01, ease, easeIO, lerp } from "./kit";

type Shot = { t: number; id: string; img?: boolean; from?: number; ox?: number; oy?: number; z?: [number, number]; fill?: string[]; tag?: string };
type Cfg = { segs: [number, number][]; shots: Shot[]; kicker: string; accent: string[]; end?: number };

const WORDS = (vo as { words: { w: string; s: number; e: number }[] }).words;

const IMG = new Set(["fbi-p070", "fbi-p052", "fbi-p002", "fbi-p046", "usaf1995-p-857", "usaf1995-p-858", "usaf1995-p-878", "usaf1995-p-853"]);
const CLIPLEN: Record<string, number> = { nm_desert: 14, rw_aerial_nm: 8, rw_launch: 6, rw_launch2: 4, rw_launch3: 6, rw_balloon_rise: 5, rw_target: 10, rw_target2: 4, rw_radar_truck: 4, rw_c47: 5, rw_archive: 6, rw_shelves: 6, rw_capitol: 4, rw_mogul_letter: 8, tg_ticker: 7, tt_room: 7, tg_operator: 7, np_press2: 7, th_phone: 7, th_dayton: 7, th_plane: 7, cw_ranch: 7, cw_herd: 7, cw_cattle: 7, cw_valley: 7, tt_women: 7, th_archive: 7, tg_rows: 7, tg_envelope: 7, tg_key: 7, np_type: 7, np_phone: 7, tt_machines: 7, gos_phone: 7, tg_wallphone: 7, rw_dummy_airmen: 4, rw_dummy_fall: 8, rw_dummy_ground: 6, rw_dummy_lab: 6, rw_dummy_launch: 6, rw_dummy_recover: 8, rw_kc97: 6, rw_hospital: 5, rw_nuke: 6, mo_square: 7, mo_kremlin: 7, mo_rockets: 7, mo_parade: 7, rw_balloon_high: 6, seis_man: 7, seis_inst: 7, b29_fly: 7, b29_land: 7, th_balloon: 7, th_lab: 7, gos_whisper: 7, gos_women: 7, gos_group: 7 };
const FILMT = "USAF film \u201cThe Roswell Reports\u201d (1997) \u00b7 NARA";
const FBIT = "FBI file 62-HQ-83894 \u00b7 teletype, July 8, 1947";
const USAF = "USAF Roswell report (1995)";
const GAOT = "GAO/NSIAD-95-187 (July 1995)";
const TT = "fbi-p070";
void GAOT;
const TEL = "\u201cTelephone and Telegraph\u201d (1946) \u00b7 Prelinger Archives";
const TGM = "\u201cTelegram for America\u201d (1956) \u00b7 Prelinger Archives";
const NEWS = "\u201cNewspaper Story\u201d (1950) \u00b7 Prelinger Archives";
const COW = "\u201cAmerican Cowboy\u201d (1950) \u00b7 Prelinger Archives";
const GOS = "\u201cGossip\u201d (1953) \u00b7 Prelinger Archives";
const MOS = "May Day parade, Moscow \u00b7 newsreel, NARA";
const SEIS = "\u201cMen, Steel and Earthquakes\u201d (1960) \u00b7 Prelinger Archives";
const B29 = "Army Air Forces film, B-29 Superfortress \u00b7 NARA";
const THUN = "USAF film, Project Thunderstorm, 1947 \u00b7 NARA";

export const SHORTS: Record<string, Cfg> = {
  // 1 · "The FBI's 1947 UFO telegram" → ends: "SO WHAT DID WRIGHT FIELD FIND?" (lines 1, 14, 16, 17b)
  a: {
    segs: [[0.4, 13.7], [144.52, 151.85], [159.88, 166.75], [173.7, 179.75]],
    kicker: "FLYING DISC \u00b7 RECOVERED",
    accent: ["urgent", "flying", "disc", "recovered", "Roswell,", "hexagonal", "balloon", "not", "borne", "special", "plane."],
    end: 0.35,
    // video-first rebuild (2026-11-22): moving film on every line; the page itself only as two ≤2 s pop-ins on the quoted lines
    shots: [
      { t: 0.4, id: "tg_ticker", from: 0.5, ox: 0.62, z: [1.05, 1.15], tag: TGM },
      { t: 2.85, id: "tt_room", from: 1, ox: 0.4, z: [1.0, 1.1], tag: TEL },
      { t: 5.5, id: "tg_operator", from: 1, ox: 0.55, z: [1.05, 1.12], tag: TGM },
      { t: 8.6, id: TT, ox: 0.35, oy: 0.337, z: [2.1, 2.25], tag: FBIT },
      { t: 10.35, id: "np_press2", from: 1, ox: 0.45, z: [1.05, 1.14], tag: NEWS },
      { t: 12.05, id: "rw_aerial_nm", from: 1, ox: 0.5, tag: FILMT },
      { t: 144.52, id: "rw_target", from: 1, ox: 0.6, z: [1.0, 1.08], tag: FILMT },
      { t: 146.85, id: "rw_launch2", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 149.7, id: "rw_balloon_rise", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 159.88, id: "th_phone", from: 1, ox: 0.6, z: [1.0, 1.08], tag: THUN },
      { t: 163.85, id: "th_dayton", from: 2, ox: 0.4, z: [1.05, 1.12], tag: THUN },
      { t: 164.95, id: TT, ox: 0.66, oy: 0.517, z: [2.4, 2.55], tag: FBIT },
      { t: 173.7, id: "rw_c47", from: 0, ox: 0.5, tag: FILMT },
      { t: 178.35, id: "th_plane", from: 1, ox: 0.5, z: [1.0, 1.08], tag: THUN },
    ],
  },
  // 2 · "The Roswell debris had flowers on it" → ends: "WHY WOULD A FLYING SAUCER HAVE FLOWERED TAPE?" (lines 9b, 9a, 10, 12)
  b: {
    segs: [[105.95, 110.2], [98.25, 103.3], [110.6, 119.45], [122.92, 129.8]],
    kicker: "ROSWELL DEBRIS \u00b7 1947",
    accent: ["Rubber", "Tinfoil.", "sticks.", "five", "pounds.", "flowers", "Twice.", "either"],
    end: 0.35,
    // video-first rebuild (2026-11-22): ranch + radar-target film on every line; the USAF page only as two ≤1.6 s pop-ins
    shots: [
      { t: 98.25, id: "cw_ranch", from: 1, ox: 0.35, z: [1.0, 1.1], tag: COW },
      { t: 99.9, id: "cw_valley", from: 1, ox: 0.5, z: [1.0, 1.08], tag: COW },
      { t: 101.6, id: "cw_herd", from: 1, ox: 0.6, z: [1.05, 1.12], tag: COW },
      { t: 105.95, id: "rw_target", from: 1, ox: 0.4, z: [1.15, 1.3], tag: FILMT },
      { t: 107.05, id: "rw_target2", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 108.0, id: "usaf1995-p-878", ox: 0.5, oy: 0.35, z: [1.3, 1.45], tag: `${USAF} \u00b7 Mogul radar targets` },
      { t: 109.5, id: "rw_target", from: 5, ox: 0.6, z: [1.05, 1.15], tag: FILMT },
      { t: 110.6, id: "cw_cattle", from: 1, ox: 0.55, z: [1.0, 1.08], tag: COW },
      { t: 112.6, id: "rw_radar_truck", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 114.0, id: "rw_launch2", from: 0.3, ox: 0.5, tag: FILMT },
      { t: 115.8, id: "rw_target2", from: 2, ox: 0.5, z: [1.1, 1.25], tag: FILMT },
      { t: 117.85, id: "usaf1995-p-878", ox: 0.4, oy: 0.25, z: [1.9, 2.05], tag: `${USAF} \u00b7 Mogul radar targets` },
      { t: 122.92, id: "rw_launch", from: 1, ox: 0.5, tag: FILMT },
      { t: 126.15, id: "rw_balloon_rise", from: 1.5, ox: 0.5, tag: FILMT },
      { t: 127.05, id: "rw_launch3", from: 1, ox: 0.5, tag: FILMT },
    ],
  },
  // 3 · "Two documents survived" → ends: "SO WHAT WAS THE ARMY HIDING?" (lines 23a+b, 21a, 22, 23c)
  c: {
    segs: [[241.98, 250.95], [222.5, 229.65], [232.68, 239.85], [251.48, 256.45]],
    kicker: "ROSWELL RECORDS \u00b7 DESTROYED",
    accent: ["destroyed.", "every", "two", "teletype.", "who", "when.", "authority."],
    end: 0.35,
    // video-first rebuild (2026-11-24): moving film on every line; the two surviving documents only as pop-ins (1.4 s + 1.15 s)
    shots: [
      { t: 241.98, id: "tt_women", from: 1, ox: 0.5, z: [1.0, 1.08], tag: TEL },
      { t: 244.3, id: "th_archive", from: 1, ox: 0.6, z: [1.05, 1.12], tag: THUN },
      { t: 246.55, id: "tg_rows", from: 1, ox: 0.6, z: [1.0, 1.1], tag: TGM },
      { t: 248.5, id: "tg_envelope", from: 1, ox: 0.4, z: [1.05, 1.15], tag: TGM },
      { t: 249.75, id: "tg_key", from: 1, ox: 0.6, z: [1.05, 1.12], tag: TGM },
      { t: 222.5, id: "rw_capitol", from: 0.3, ox: 0.5, tag: FILMT },
      { t: 225.0, id: "rw_archive", from: 0.5, ox: 0.4, z: [1.0, 1.08], tag: FILMT },
      { t: 227.6, id: "rw_shelves", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 232.68, id: "np_phone", from: 1, ox: 0.6, z: [1.0, 1.1], tag: NEWS },
      { t: 236.5, id: "usaf1995-p-853", ox: 0.5, oy: 0.2, z: [1.3, 1.45], tag: "Combined History, 509th Bomb Group & Roswell AAF, 1947" },
      { t: 237.9, id: "tt_machines", from: 1, ox: 0.45, z: [1.0, 1.08], tag: TEL },
      { t: 238.7, id: TT, ox: 0.5, oy: 0.35, z: [1.05, 1.15], tag: FBIT },
      { t: 251.48, id: "gos_phone", from: 1, ox: 0.45, z: [1.0, 1.08], tag: GOS },
      { t: 253.65, id: "tg_wallphone", from: 1, ox: 0.4, z: [1.05, 1.12], tag: TGM },
      { t: 254.75, id: "th_phone", from: 2, ox: 0.6, z: [1.0, 1.08], tag: THUN },
    ],
  },
  // 4 · "The Roswell bodies were crash-test dummies" (lines 34 + 37), video-first: all moving film
  d: {
    segs: [[417.17, 439.71], [464.25, 473.33]],
    kicker: "THE ROSWELL BODIES \u00b7 FOUND",
    accent: ["bodies?", "sixty-seven", "crash-test", "dummies", "tanker", "eleven", "July.", "secret,", "fill", "truth."],
    end: 0.35,
    shots: [
      { t: 417.17, id: "rw_dummy_fall", from: 3.6, ox: 0.4, z: [1.1, 1.2], tag: FILMT },
      { t: 418.2, id: "rw_dummy_lab", from: 1, ox: 0.5, z: [1.0, 1.08], tag: FILMT },
      { t: 421.4, id: "rw_dummy_launch", from: 1, ox: 0.5, z: [1.0, 1.08], tag: FILMT },
      { t: 425.1, id: "rw_dummy_ground", from: 1, ox: 0.5, z: [1.05, 1.12], tag: FILMT },
      { t: 427.75, id: "rw_balloon_high", from: 1, ox: 0.5, tag: FILMT },
      { t: 430.35, id: "rw_kc97", from: 0.5, ox: 0.5, z: [1.0, 1.08], tag: FILMT },
      { t: 433.3, id: "rw_hospital", from: 0.5, ox: 0.5, z: [1.0, 1.08], tag: FILMT },
      { t: 435.1, id: "rw_dummy_recover", from: 1, ox: 0.5, z: [1.0, 1.08], tag: FILMT },
      { t: 437.3, id: "rw_dummy_airmen", from: 0.5, ox: 0.5, z: [1.05, 1.12], tag: FILMT },
      { t: 464.25, id: "gos_phone", from: 1, ox: 0.45, z: [1.0, 1.08], tag: GOS },
      { t: 466.55, id: "gos_whisper", from: 1, ox: 0.5, z: [1.0, 1.08], tag: GOS },
      { t: 468.95, id: "gos_group", from: 1, ox: 0.5, z: [1.0, 1.08], tag: GOS },
      { t: 470.3, id: "gos_women", from: 1, ox: 0.5, z: [1.0, 1.08], tag: GOS },
    ],
  },
  // 5 · "Microphones in the sky" (lines 25 + 26), video-first: all moving film
  e: {
    segs: [[269.08, 280.76], [281.87, 301.19]],
    kicker: "PROJECT MOGUL \u00b7 TOP SECRET",
    accent: ["Soviet", "atomic", "bomb.", "sealed", "hear", "Mogul.", "microphones,", "nuclear", "blast", "Top", "Secret.", "weather"],
    end: 0.35,
    shots: [
      { t: 269.08, id: "rw_nuke", from: 0.5, ox: 0.5, z: [1.05, 1.15], tag: FILMT },
      { t: 272.7, id: "mo_parade", from: 2, ox: 0.5, z: [1.0, 1.08], tag: MOS },
      { t: 275.65, id: "mo_kremlin", from: 1, ox: 0.5, z: [1.0, 1.08], tag: MOS },
      { t: 277.75, id: "mo_rockets", from: 1, ox: 0.5, z: [1.0, 1.08], tag: MOS },
      { t: 278.85, id: "th_lab", from: 1, ox: 0.4, z: [1.0, 1.08], tag: THUN },
      { t: 281.87, id: "rw_launch", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 285.1, id: "rw_launch2", from: 0.3, ox: 0.5, tag: FILMT },
      { t: 287.95, id: "rw_balloon_high", from: 0.5, ox: 0.5, tag: FILMT },
      { t: 290.75, id: "seis_inst", from: 1, ox: 0.5, z: [1.05, 1.12], tag: SEIS },
      { t: 292.4, id: "rw_nuke", from: 3, ox: 0.5, z: [1.0, 1.08], tag: FILMT },
      { t: 295.5, id: "rw_mogul_letter", from: 2.5, ox: 0.5, z: [1.05, 1.15], tag: FILMT },
      { t: 298.0, id: "th_balloon", from: 1, ox: 0.5, z: [1.0, 1.08], tag: THUN },
    ],
  },
  // 6 · "The irony" (line 32 end + line 33), video-first: all moving film
  f: {
    segs: [[385.41, 390.95], [392.89, 415.49]],
    kicker: "THE ROSWELL SECRET \u00b7 MOSCOW",
    accent: ["real.", "Moscow.", "irony?", "expensive.", "seismic", "planes", "first", "atomic", "microphone", "caught", "radioactive"],
    end: 0.35,
    shots: [
      { t: 385.41, id: "rw_balloon_rise", from: 1.5, ox: 0.5, z: [1.0, 1.1], tag: FILMT },
      { t: 389.0, id: "mo_kremlin", from: 3, ox: 0.5, z: [1.05, 1.12], tag: MOS },
      { t: 392.89, id: "rw_launch3", from: 1, ox: 0.5, tag: FILMT },
      { t: 394.2, id: "th_balloon", from: 3, ox: 0.5, z: [1.0, 1.08], tag: THUN },
      { t: 397.3, id: "th_archive", from: 3, ox: 0.5, z: [1.0, 1.08], tag: THUN },
      { t: 400.5, id: "seis_man", from: 1, ox: 0.5, z: [1.0, 1.08], tag: SEIS },
      { t: 401.75, id: "b29_fly", from: 2, ox: 0.5, z: [1.0, 1.06], tag: B29 },
      { t: 403.8, id: "mo_parade", from: 1, ox: 0.5, z: [1.0, 1.08], tag: MOS },
      { t: 406.6, id: "rw_nuke", from: 0.5, ox: 0.5, z: [1.05, 1.15], tag: FILMT },
      { t: 408.15, id: "rw_balloon_high", from: 2, ox: 0.5, tag: FILMT },
      { t: 410.9, id: "b29_land", from: 1, ox: 0.5, z: [1.0, 1.06], tag: B29 },
      { t: 413.0, id: "rw_nuke", from: 3, ox: 0.5, z: [1.0, 1.1], tag: FILMT },
    ],
  },
};

// fill: between a key shot and the next one, add hard cuts on narration words ≥ 1 s apart, cycling the listed shots
const VAR: { ox: number; oy: number; z: [number, number] }[] = [
  { ox: 0.35, oy: 0.4, z: [1.0, 1.1] },
  { ox: 0.65, oy: 0.6, z: [1.12, 1.02] },
  { ox: 0.5, oy: 0.3, z: [1.2, 1.3] },
  { ox: 0.45, oy: 0.7, z: [1.05, 1.15] },
];
const expand = (cfg: Cfg): Shot[] => {
  const base = [...cfg.shots].sort((x, y) => x.t - y.t);
  const out: Shot[] = [];
  const onsets = WORDS.map((w) => w.s).filter((s) => cfg.segs.some(([a, b]) => s >= a && s < b));
  base.forEach((s, i) => {
    out.push(s);
    if (!s.fill) return;
    const next = base[i + 1]?.t ?? cfg.segs[cfg.segs.length - 1][1];
    let last = s.t, j = 0;
    for (const o of onsets) {
      if (o - 0.08 > last + 1.0 && o < next - 0.8) {
        const id = s.fill[j % s.fill.length];
        const v = VAR[(j + 1) % VAR.length];
        out.push({ t: o - 0.08, id, from: (s.from ?? 0) + 1.5 + j * 2.2, ox: v.ox, oy: v.oy, z: v.z, tag: s.tag });
        last = o - 0.08;
        j++;
      }
    }
  });
  return out.map((s) => ({ ...s, img: IMG.has(s.id) }));
};

const timeline = (cfg: Cfg) => {
  let acc = 0;
  const map = cfg.segs.map(([a, b]) => {
    const m = { a, b, at: acc };
    acc += b - a;
    return m;
  });
  const toShort = (t: number) => {
    const m = map.find((x) => t >= x.a - 1e-6 && t <= x.b + 1e-6) ?? map[map.length - 1];
    return m.at + (t - m.a);
  };
  return { map, toShort, len: acc };
};
export const shortFrames = (k: string) => Math.ceil((timeline(SHORTS[k]).len + (SHORTS[k].end ?? 0.3)) * FPS);

const VFilm: React.FC<{ frame: number }> = ({ frame }) => {
  const flick = 0.05 + 0.04 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  const life = Math.floor(frame / 15);
  const sc = random(`vs-${life}`) < 0.5 ? random(`vx-${life}`) * 1080 : null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(12,9,6,${flick})` }} />
      {sc !== null ? <div style={{ position: "absolute", left: sc, top: 0, width: 2, height: 1920, background: "rgba(240,230,210,0.12)" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ s: Shot; T: number; a: number; b: number }> = ({ s, T, a, b }) => {
  const f = useCurrentFrame();
  const p = easeIO(clamp01((T - a) / Math.max(0.4, b - a)));
  const [z0, z1] = s.z ?? [1.0, 1.07];
  const pop = 1 + 0.035 * (1 - ease(clamp01((T - a) / 0.13)));
  const z = lerp(z0, z1, p) * pop;
  const pos = `${(s.ox ?? 0.5) * 100}% ${(s.oy ?? 0.5) * 100}%`;
  const style: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", objectPosition: pos, transform: `scale(${z})`, transformOrigin: pos };
  const len = CLIPLEN[s.id] ?? 99;
  const fromS = (s.from ?? 0) % Math.max(0.5, len - Math.max(1.5, b - a) - 0.2);
  const local = Math.max(0, Math.round((T - a + fromS) * FPS));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {s.img ? (
        <Img src={staticFile(s.id.startsWith("sh_") ? `v22/img/${s.id}.jpg` : `v22/img/${s.id}.jpg`)} style={{ ...style, filter: s.id.startsWith("fbi-") ? "grayscale(0.9) contrast(1.18) brightness(1.02)" : "contrast(1.08) brightness(1.03)" }} />
      ) : (
        <Sequence from={f - local} layout="none">
          <OffthreadVideo src={staticFile(s.id === "film" ? "v22/film.mp4" : `v22/clips/${s.id}.mp4`)} muted style={s.id === "film" ? style : { ...style, filter: s.id.startsWith("rw_") ? "contrast(1.15) brightness(1.1)" : "contrast(1.1) brightness(1.05)" }} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const Short: React.FC<{ k: string }> = ({ k }) => {
  const cfg = SHORTS[k];
  const f = useCurrentFrame();
  const T = f / FPS;
  const tl = timeline(cfg);
  // segments can run out of film order (v2 cold opens): keep shots inside a segment, ordered on the Short clock
  const shots = expand(cfg).filter((s) => cfg.segs.some(([a, bb]) => s.t >= a - 1e-6 && s.t < bb)).map((s) => ({ s, a: tl.toShort(s.t) })).sort((x, y) => x.a - y.a);
  let i = shots.length - 1;
  while (i > 0 && T < shots[i].a) i--;
  const b = i + 1 < shots.length ? shots[i + 1].a : tl.len + 1;
  // words inside the cut, on the short's clock; chunks of ≤ 3, broken after punctuation
  const words = WORDS.filter((w) => cfg.segs.some(([a, bb]) => w.s >= a && w.s < bb)).map((w) => { const sg = cfg.segs.findIndex(([a, bb]) => w.s >= a && w.s < bb); return { w: w.w, s: tl.toShort(w.s), e: tl.toShort(Math.min(w.e, cfg.segs[sg][1])), sg }; }).sort((x, y) => x.s - y.s);
  for (let i = 0; i + 1 < words.length; i++) if (words[i].w === "six" && words[i + 1].w === "hundred") { words[i] = { ...words[i], w: "600", e: words[i + 1].e }; words.splice(i + 1, 1); }
  // spoken years as digits ("nineteen thirty." → "1930.")
  const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70 };
  const ONES: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
  for (let i = 0; i + 1 < words.length; i++) {
    if (words[i].w.toLowerCase() !== "nineteen") continue;
    const m = words[i + 1].w.match(/^([a-z]+)(?:-([a-z]+))?([.,;:!?]*)$/i);
    if (!m || !(m[1].toLowerCase() in TENS)) continue;
    const yy = 1900 + TENS[m[1].toLowerCase()] + (m[2] ? ONES[m[2].toLowerCase()] ?? 0 : 0);
    words[i] = { ...words[i], w: `${yy}${m[3]}`, e: words[i + 1].e };
    words.splice(i + 1, 1);
  }
  // spoken numbers that split badly across caption chunks ("…hundred | and eighty feet") are shown as digits
  for (let i = 0; i + 2 < words.length; i++) {
    if (words[i].w === "hundred" && words[i + 1].w === "and" && words[i + 2].w === "eighty") {
      if (i > 0 && words[i - 1].w === "a") { words[i - 1] = { ...words[i - 1], w: "180", e: words[i + 2].e }; words.splice(i, 3); }
      else { words[i] = { ...words[i], w: "180", e: words[i + 2].e }; words.splice(i + 1, 2); }
    }
  }
  const chunks: (typeof words)[] = [];
  let cur: typeof words = [];
  const PUNCT = /[.,;:!?"”…]$/;
  words.forEach((w, n) => {
    if (cur.length && cur[0].sg !== w.sg) { chunks.push(cur); cur = []; } // never across a cut
    cur.push(w);
    const nx = words[n + 1];
    // break after punctuation or 3 words, but never leave one orphan word before the sentence ends ("What do you | do?")
    const orphan = cur.length >= 3 && nx && nx.sg === w.sg && !PUNCT.test(w.w) && PUNCT.test(nx.w);
    if ((cur.length >= 3 && !orphan) || PUNCT.test(w.w) || cur.length >= 4) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  const ci = chunks.findIndex((c, n) => T >= c[0].s - 0.08 && T < (chunks[n + 1]?.[0].s ?? 1e9) - 0.08 && T < c[c.length - 1].e + 0.9);
  const chunk = ci >= 0 ? chunks[ci] : null;
  const kick = 1; // headline visible from frame 0 (Shorts first-frame rule)
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ShotView key={i} s={shots[i].s} T={T} a={shots[i].a} b={b} />
      <VFilm frame={f} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.2) 100%)" }} />
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", opacity: kick }}>
        <div style={{ display: "inline-block", padding: "16px 28px 14px", background: "rgba(5,7,12,0.62)", borderRadius: 8 }}>
        <div style={{ width: 64, height: 4, background: C.red, margin: "0 auto 18px" }} />
        <div style={{ fontFamily: COND, fontWeight: 700, fontSize: 64, letterSpacing: "0.06em", color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 3px 16px rgba(0,0,0,0.9)" }}>
          {cfg.kicker.split(" \u00b7 ").map((part, n) => <span key={n} style={{ color: n === 0 ? "#E62117" : "#FFFFFF" }}>{n ? " " : ""}{part}</span>)}
        </div>
        </div>
      </div>
      {shots[i].s.tag ? (
        <div style={{ position: "absolute", top: 346, left: 0, right: 0, textAlign: "center" }}>
          <span style={{ fontFamily: COND, fontSize: 30, letterSpacing: "0.08em", color: C.cream2, background: "rgba(5,7,12,0.6)", padding: "6px 14px", borderRadius: 6, textTransform: "uppercase" }}>{shots[i].s.tag}</span>
        </div>
      ) : null}
      {chunk ? (
        <div style={{ position: "absolute", top: 1150, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "14px 18px 18px", background: "rgba(5,7,12,0.66)", borderRadius: 12, fontFamily: COND, fontWeight: 700, fontSize: 112, lineHeight: 1.06, textTransform: "uppercase", letterSpacing: "0.01em" }}>
          {chunk.map((w, n) => {
            const on = T >= w.s - 0.05;
            const acc = cfg.accent.includes(w.w);
            const pop = on ? 1 + 0.12 * (1 - ease(clamp01((T - w.s + 0.05) / 0.16))) : 1;
            return (
              <span key={n} style={{ display: "inline-block", margin: "0 14px", color: acc ? C.red : C.cream, opacity: on ? 1 : 0.35, transform: `scale(${pop})`, textShadow: "0 4px 24px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)" }}>
                {w.w.replace(/^["“]|["”]$/g, "").replace(/[.,:;]$/, "")}
              </span>
            );
          })}
        </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const V22ShortA: React.FC = () => <Short k="a" />;
export const V22ShortB: React.FC = () => <Short k="b" />;
export const V22ShortC: React.FC = () => <Short k="c" />;
export const V22ShortD: React.FC = () => <Short k="d" />;
export const V22ShortE: React.FC = () => <Short k="e" />;
export const V22ShortF: React.FC = () => <Short k="f" />;
