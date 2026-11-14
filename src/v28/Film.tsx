// V28 · «هیرمان می‌گه: مامان، جیش!» — personal potty-training cartoon for TV.
// 1920×1080, 30fps, 62s, loops. 3D sets (three.js) + 2D characters placed in the 3D world by projection.
// Line timings below are placeholders until the family's recordings arrive (then they come from vo.json).
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { CamRig, Env, Lights } from "../v27/Film3D";
import type { Look } from "../v27/Rooftop3D";
import { INK, KBASE, KPose, Kid, KidDefs, MBASE, MPose, Mom, kidHand, V2 } from "./Kids";
import { Bathroom, Playroom, V3, useKidMats } from "./World";
import ENV from "./vo-env.json";

export const V28_FPS = 30;
export const V28_FRAMES = 1860;
export const V28_W = 1920;
export const V28_H = 1080;
export const V28_LOOK = [20, 47, 120, 260, 420, 570, 630, 690, 716, 724, 820, 1000, 1076, 1150, 1170, 1330, 1500, 1700, 1800, 1850];

const FK = "V28Black";
if (typeof window !== "undefined") {
  const h = delayRender("v28 font");
  Promise.all(
    [
      [FK, "fonts/Vazirmatn-Black.ttf"],
      ["V28Lalezar", "fonts/Lalezar-Regular.ttf"],
    ].map(([fam, file]) => new FontFace(fam, `url('${staticFile(file)}') format('truetype')`).load().then((ff) => document.fonts.add(ff))),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
}

// ---------- math ----------
const EIO = Easing.bezier(0.45, 0, 0.25, 1);
const EOUT = Easing.bezier(0.16, 0.8, 0.3, 1);
const EBACK = Easing.bezier(0.3, 1.6, 0.5, 1);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const win = (f: number, a: number, b: number) => cl((f - a) / (b - a));
function kf(f: number, keys: [number, number][], e: (t: number) => number = EIO): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * e(f1 === f0 ? 1 : (f - f0) / (f1 - f0));
  }
  return keys[keys.length - 1][1];
}
function kv(f: number, keys: [number, V3][], e: (t: number) => number = EIO): V3 {
  return [0, 1, 2].map((i) => kf(f, keys.map(([k, v]) => [k, v[i]] as [number, number]), e)) as V3;
}

// ---------- lines (placeholder timing) ----------
type Line = { id: string; at: number; end: number; who: "N" | "M" | "H"; text: string; key?: boolean };
export const LINES: Line[] = [
  { id: "N1", at: 20, end: 104, who: "N", text: "این هیرمانه! داره بازی می‌کنه." },
  { id: "N2", at: 232, end: 308, who: "N", text: "اِ… هیرمان جیش داره!" },
  { id: "H1", at: 392, end: 443, who: "H", text: "مامان! جیش!", key: true },
  { id: "M1", at: 560, end: 687, who: "M", text: "جانم هیرمان؟ آفرین که گفتی! بریم دستشویی." },
  { id: "N3", at: 770, end: 837, who: "N", text: "هیرمان رو لگن جیش می‌کنه." },
  { id: "N4", at: 958, end: 1012, who: "N", text: "دستامونو می‌شوریم!" },
  { id: "M2", at: 1120, end: 1201, who: "M", text: "آفرین هیرمان! آفرین!" },
  { id: "N5", at: 1300, end: 1364, who: "N", text: "هیرمان دیگه بزرگ شده!" },
  { id: "N6", at: 1386, end: 1491, who: "N", text: "هر وقت جیش داشتی، بگو: مامان، جیش!" },
  { id: "H1b", at: 1500, end: 1551, who: "H", text: "مامان! جیش!", key: true },
  { id: "N7", at: 1570, end: 1665, who: "N", text: "هر وقت پی‌پی داشتی، بگو: مامان، پی‌پی!" },
  { id: "H2", at: 1676, end: 1723, who: "H", text: "مامان! پی‌پی!", key: true },
  { id: "H3", at: 1772, end: 1792, who: "H", text: "بای بای!" },
];

// ---------- cameras ----------
type Cam = { set: "play" | "bath"; pos: V3; look: V3; fov: number };
function camAt(f: number): Cam {
  if (f < 720) {
    if (f < 360)
      return {
        set: "play",
        pos: kv(f, [[0, [0.9, 1.35, 4.4]], [180, [0.7, 1.2, 3.8]], [360, [0.6, 1.05, 3.0]]]),
        look: kv(f, [[0, [0.3, 0.75, -1]], [360, [0.55, 0.7, -1]]]),
        fov: 40,
      };
    if (f < 510) return { set: "play", pos: kv(f, [[360, [0.5, 1.0, 2.8]], [372, [0.4, 0.95, 2.45]], [510, [0.4, 0.95, 2.3]]], EOUT), look: [0.4, 0.82, -1], fov: 40 };
    return {
      set: "play",
      pos: kv(f, [[510, [1.6, 1.4, 5.0]], [530, [1.7, 1.35, 4.7]], [640, [1.6, 1.3, 4.5]], [720, [3.8, 1.3, 4.4]]], EOUT),
      look: kv(f, [[510, [1.6, 1.05, -1]], [640, [1.5, 1.0, -1]], [720, [4.2, 1.0, -1]]], EIO),
      fov: 42,
    };
  }
  if (f < 1080) {
    if (f < 930) return { set: "bath", pos: kv(f, [[720, [1.4, 1.5, 3.8]], [740, [0.8, 1.4, 3.3]], [930, [0.6, 1.3, 2.9]]], EOUT), look: [0.1, 0.75, -1], fov: 42 };
    return { set: "bath", pos: kv(f, [[930, [-2.2, 1.6, 1.8]], [944, [-2.5, 1.5, 1.2]], [1080, [-2.55, 1.45, 1.0]]], EOUT), look: [-2.6, 1.15, -2.5], fov: 42 };
  }
  if (f < 1290) return { set: "play", pos: kv(f, [[1080, [0.6, 1.6, 5.6]], [1096, [0.6, 1.45, 4.8]], [1290, [0.7, 1.4, 4.3]]], EOUT), look: [0.6, 1.0, -1.5], fov: 42 };
  if (f < 1380) return { set: "play", pos: kv(f, [[1290, [0.5, 0.4, 2.9]], [1380, [0.3, 0.38, 2.5]]], EOUT), look: [0, 1.3, -1], fov: 44 };
  if (f < 1740) return { set: "play", pos: kv(f, [[1380, [0, 1.0, 3.4]], [1740, [0, 0.95, 3.0]]], (t) => t), look: [0, 0.8, -1.5], fov: 42 };
  return { set: "play", pos: kv(f, [[1740, [0.6, 1.1, 3.2]], [1860, [0.9, 1.35, 4.4]]], EIO), look: kv(f, [[1740, [0.6, 0.8, -1]], [1860, [0.3, 0.75, -1]]]), fov: 40 };
}

const tmpCam = new THREE.PerspectiveCamera(40, V28_W / V28_H, 0.1, 400);
const tmpV = new THREE.Vector3();
function project(c: Cam, p: V3): { x: number; y: number; d: number } {
  tmpCam.fov = c.fov;
  tmpCam.position.set(...c.pos);
  tmpCam.up.set(0, 1, 0);
  tmpCam.lookAt(...c.look);
  tmpCam.updateMatrixWorld();
  tmpCam.updateProjectionMatrix();
  tmpV.set(...p);
  const d = tmpV.clone().applyMatrix4(tmpCam.matrixWorldInverse).z * -1;
  tmpV.project(tmpCam);
  return { x: (tmpV.x * 0.5 + 0.5) * V28_W, y: (-tmpV.y * 0.5 + 0.5) * V28_H, d };
}
// a character standing at world point p, `meters` tall, drawn `units` tall
function place(c: Cam, p: V3, meters: number, units: number) {
  const a = project(c, p);
  const pxPerM = V28_H / (2 * a.d * Math.tan(((c.fov / 2) * Math.PI) / 180));
  return { x: a.x, y: a.y, s: (meters * pxPerM) / units };
}

// ---------- looks ----------
const ROOM: Look = { skyT: "#7FD0FF", skyM: "#BFE8FF", skyB: "#FFF1D0", sun: "#FFF1D6", sunI: 2.4, hemiS: "#D6F0FF", hemiG: "#E8B07A", hemiI: 1.5, sunPos: [-6, 12, 9], fog: "#FFF1D0", exp: 1.05 };
const BATH: Look = { skyT: "#BFE8FF", skyM: "#DFF4FF", skyB: "#FFF6E6", sun: "#FFF6E6", sunI: 2.0, hemiS: "#E6F7FF", hemiG: "#F0C9A0", hemiI: 1.6, sunPos: [-4, 10, 8], fog: "#FFF6E6", exp: 1.05 };

function ballAt(f: number): { p: V3; spin: number } {
  const x0 = 0.1;
  const z0 = 0.5;
  if (f < 46) return { p: [x0 + Math.sin(f * 0.1) * 0.03, 0.36, z0], spin: Math.sin(f * 0.1) * 0.08 };
  const u = EOUT(win(f, 46, 140));
  const x = x0 + (-1.9 - x0) * u;
  const z = z0 + (-0.3 - z0) * u;
  const bounce = Math.abs(Math.sin(u * Math.PI * 3)) * 0.4 * (1 - u);
  return { p: [x, 0.36 + bounce, z], spin: (x - x0) / 0.36 };
}

const World: React.FC<{ f: number }> = ({ f }) => {
  const km = useKidMats();
  const c = camAt(f);
  const b = ballAt(f);
  if (c.set === "bath") {
    return (
      <>
        <Env look={BATH} near={40} far={200} />
        <CamRig pos={c.pos} look={c.look} fov={c.fov} />
        <Lights look={BATH} target={[0, 0, -1]} span={10} />
        <pointLight position={[0, 3.6, 1.5]} color="#FFE7C2" intensity={18} distance={12} decay={2} />
        <Bathroom f={f} km={km} bubbles={f >= 940 && f < 1080 ? win(f, 950, 975) : 0} />
      </>
    );
  }
  return (
    <>
      <Env look={ROOM} near={40} far={200} />
      <CamRig pos={c.pos} look={c.look} fov={c.fov} />
      <Lights look={ROOM} target={[0, 0, -1]} span={12} />
      <pointLight position={[-3.2, 3, -3.2]} color="#FFF4C8" intensity={14} distance={9} decay={2} />
      <pointLight position={[2, 3.4, 3]} color="#FFE2B8" intensity={10} distance={12} decay={2} />
      <Playroom f={f} km={km} ball={b.p} ballSpin={b.spin} confetti={f >= 1080 && f < 1300 ? 1 : 0} />
    </>
  );
};

// ---------- acting ----------
const walk = (f: number, amp = 18) => ({ legL: Math.sin(f * 0.42) * amp, legR: -Math.sin(f * 0.42) * amp, bob: -Math.abs(Math.sin(f * 0.42)) * 10 });
const blink = (f: number, e: KPose["eyes"]): KPose["eyes"] => (e === "o" && f % 83 < 4 ? "b" : e);
const blink2 = (f: number, e: KPose["eyes"]): KPose["eyes"] => (e === "o" && (f + 37) % 97 < 4 ? "b" : e);
const jaw = (f: number, who: Line["who"]) => {
  const l = LINES.find((x) => x.who === who && f >= x.at && f < x.end);
  if (!l) return false;
  const e = (ENV as Record<string, number[]>)[l.id.replace("H1b", "H1")];
  const v = e ? e[f - l.at] ?? 0 : 0;
  return v > 0.32;
};

function kidAt(f: number): { p: KPose; at: V3 } {
  const talk = jaw(f, "H");
  if (f < 180) {
    // plays: bounces, kicks the ball (46), then claps and laughs watching it roll
    const ballX = ballAt(f).p[0];
    const look = Math.max(-14, Math.min(4, (ballX - 0.6) * 9));
    if (f < 40) {
      const hop = Math.abs(Math.sin(f * 0.2));
      return { at: [0.6, 0, 0.2], p: { ...KBASE, l: { a1: 60 + hop * 50, a2: 30 }, r: { a1: 60 + hop * 50, a2: 30 }, eyes: blink(f, "o"), mouth: "g", bob: -hop * 22, sq: hop < 0.12 ? 0.35 : 0, lx: -8, ly: 10, tilt: -4 } };
    }
    if (f < 60) {
      const k = kf(f, [[40, 0], [46, 1], [52, 0.3], [60, 0]], EOUT);
      return { at: [0.6, 0, 0.2], p: { ...KBASE, legL: kf(f, [[40, 10], [46, -38], [56, 0]], EOUT), kneeL: k, l: { a1: 70, a2: 20 }, r: { a1: 50, a2: 40 }, eyes: "o", mouth: f < 46 ? "k" : "o", lx: look, ly: 8, tilt: kf(f, [[40, 4], [48, -8], [60, -4]]), sq: f >= 46 && f < 50 ? 0.3 : 0 } };
    }
    const clap = Math.abs(Math.sin(f * 0.3));
    return {
      at: [0.6, 0, 0.2],
      p: { ...KBASE, l: { a1: 0, a2: 0, to: [-18 - clap * 46, -268] }, r: { a1: 0, a2: 0, to: [18 + clap * 46, -268] }, eyes: blink(f, f % 100 < 50 ? "h" : "o"), mouth: "g", bob: -Math.abs(Math.sin(f * 0.15)) * 12, lx: look, ly: 6, tilt: Math.sin(f * 0.12) * 6, blush: 0.4 },
    };
  }
  if (f < 360) {
    // stops: hands on tummy, potty dance
    const dance = f > 215 ? Math.sin(f * 0.5) : 0;
    return {
      at: [0.6, 0, 0.2],
      p: {
        ...KBASE,
        l: { a1: 0, a2: 0, to: [-30, -200] },
        r: { a1: 0, a2: 0, to: [34, -190] },
        eyes: f < 196 ? "o" : "w",
        mouth: f < 196 ? "s" : "w",
        brow: 0.8,
        legL: dance * 8,
        legR: dance * 8,
        bob: -Math.abs(dance) * 8,
        tilt: dance * 4,
        lx: 0,
        ly: -6,
        sq: f > 196 && f < 206 ? Math.sin(win(f, 196, 206) * Math.PI) : 0,
      },
    };
  }
  if (f < 510) {
    // calls mom
    const call = f >= 386 && f < 458;
    return {
      at: [0.4, 0, 0.2],
      p: {
        ...KBASE,
        l: call ? { a1: 0, a2: 0, to: [-82, -404] } : { a1: 20, a2: 10 },
        r: call ? { a1: 0, a2: 0, to: [82, -404] } : { a1: 20, a2: 10 },
        eyes: call ? "c" : "o",
        mouth: call ? (talk ? "call" : "o") : "s",
        brow: 0.6,
        bob: call ? -Math.abs(Math.sin(f * 0.3)) * 12 : 0,
        tilt: call ? -6 : 0,
        sq: f > 386 && f < 396 ? Math.sin(win(f, 386, 396) * Math.PI) : 0,
        ly: -4,
      },
    };
  }
  if (f < 720) {
    const leave = f >= 650;
    const w = leave ? { ...walk(f, 22), kneeL: Math.max(0, Math.sin(f * 0.42)) * 0.5, kneeR: Math.max(0, -Math.sin(f * 0.42)) * 0.5 } : { legL: 0, legR: 0, bob: 0 };
    const x = kf(f, [[650, 0.6], [720, 3.6]], (t) => t);
    const waving = f >= 556 && f < 600;
    return {
      at: [x, 0, 0.3],
      p: {
        ...KBASE,
        ...w,
        l: leave ? { a1: 18 + Math.sin(f * 0.42) * 22, a2: 12 } : { a1: 18, a2: 10 },
        r: waving ? { a1: 150, a2: Math.sin(f * 0.5) * 30 } : { a1: f > 600 ? 118 : 20, a2: 10 },
        eyes: blink(f, f < 600 ? "o" : "h"),
        mouth: f < 540 ? "s" : "g",
        lx: kf(f, [[510, 0], [530, 14]]),
        ly: -10,
        tilt: kf(f, [[510, 0], [530, 8]]),
        blush: f > 600 ? 0.5 : 0,
      },
    };
  }
  if (f < 930) {
    // on the potty
    const sh = f > 790 && f < 880 ? Math.sin(f * 0.6) * 1.5 : 0;
    return {
      at: [0.6, 0.02, -0.25],
      p: { ...KBASE, sit: 1, l: { a1: 20, a2: 30 }, r: { a1: 20, a2: 30 }, eyes: blink(f, f < 860 ? "o" : "h"), mouth: f < 860 ? "k" : "g", tilt: sh, lx: -6, ly: 4, blush: f > 860 ? 0.6 : 0 },
    };
  }
  if (f < 1080) {
    // washing hands on the stool
    const rub = Math.sin(f * 0.7) * 10;
    return {
      at: [-2.6, 0.4, -1.55],
      p: { ...KBASE, l: { a1: 0, a2: 0, to: [-28 + rub, -318] }, r: { a1: 0, a2: 0, to: [28 - rub, -314] }, eyes: blink(f, "h"), mouth: "g", tilt: Math.sin(f * 0.15) * 4 },
    };
  }
  if (f < 1290) {
    const u = f > 1140 ? ((f - 1140) % 36) / 36 : -1;
    const air = u >= 0.18 && u < 0.86 ? Math.sin(((u - 0.18) / 0.68) * Math.PI) : 0;
    const squash = u >= 0 && (u < 0.18 || u >= 0.86) ? 0.55 : 0;
    return {
      at: [-0.4, 0, 0.6],
      p: { ...KBASE, l: { a1: 110 + air * 60, a2: 10 }, r: { a1: 110 + air * 60, a2: 10 }, eyes: "h", mouth: "g", bob: -air * 90, sq: squash - air * 0.3, kneeL: air * 0.5, kneeR: air * 0.5, star: kf(f, [[1100, 0], [1112, 1]], EBACK), blush: 0.7 },
    };
  }
  if (f < 1380) {
    return {
      at: [0, 0, 0.6],
      p: { ...KBASE, l: { a1: 40, a2: 100 }, r: { a1: 168, a2: 0 }, eyes: "h", mouth: "g", cape: 1, star: 1, tilt: -4, bob: -Math.sin(win(f, 1290, 1310) * Math.PI) * 40 },
    };
  }
  if (f < 1740) {
    const calling = (f >= 1494 && f < 1560) || (f >= 1670 && f < 1732);
    return {
      at: [0, 0, 0.6],
      p: {
        ...KBASE,
        star: 1,
        l: calling ? { a1: 0, a2: 0, to: [-82, -404] } : { a1: 20, a2: 10 },
        r: calling ? { a1: 0, a2: 0, to: [82, -404] } : { a1: 20, a2: 10 },
        eyes: calling ? "c" : blink(f, "o"),
        mouth: calling ? (talk ? "call" : "o") : "s",
        bob: calling ? -Math.abs(Math.sin(f * 0.3)) * 12 : 0,
        tilt: calling ? -6 : Math.sin(f * 0.05) * 3,
      },
    };
  }
  const wave = Math.sin(f * 0.35) * 25;
  return { at: [0.6, 0, 0.2], p: { ...KBASE, star: 1, r: { a1: 118, a2: 22 + wave }, l: { a1: 18, a2: 10 }, eyes: blink(f, "h"), mouth: talk ? "call" : "g", tilt: Math.sin(f * 0.1) * 5 } };
}

function momAt(f: number, kidHandScreen: V2 | null): { p: MPose; at: V3; flip: boolean } | null {
  const talk = jaw(f, "M");
  if (f >= 520 && f < 720) {
    const arrive = kf(f, [[520, 5.6], [590, 2.4]], EOUT);
    const leave = kf(f, [[650, 0], [720, 3.0]], (t) => t);
    const x = f < 650 ? arrive : 2.4 + leave;
    const moving = f < 590 || f >= 650;
    const w = moving ? walk(f, 16) : { legL: 0, legR: 0, bob: 0 };
    const hold = f >= 606 && kidHandScreen;
    const swing = moving ? Math.sin(f * 0.42) * 16 : 0;
    return {
      at: [x, 0, -0.2],
      flip: false,
      p: {
        ...MBASE,
        ...w,
        lean: kf(f, [[590, 0], [606, -10], [650, -8], [670, -3]]),
        l: hold ? { a1: 0, a2: 0, to: kidHandScreen! } : { a1: 18 + swing, a2: 10 },
        r: { a1: 18 - swing, a2: 10 },
        eyes: blink2(f, talk ? "o" : "h"),
        mouth: talk ? "g" : "s",
        tilt: -6,
        lx: -10,
        ly: 10,
      },
    };
  }
  if (f >= 720 && f < 930) {
    const clap = f > 860 ? Math.abs(Math.sin(f * 0.35)) : 0;
    return {
      at: [-0.9, 0, -0.9],
      flip: false,
      p: { ...MBASE, l: { a1: 40, a2: 70 + clap * 20 }, r: { a1: 40, a2: 70 + clap * 20 }, eyes: "h", mouth: f > 860 ? "g" : "s", tilt: 6, lx: 8, ly: 10 },
    };
  }
  if (f >= 1080 && f < 1290) {
    const clap = Math.abs(Math.sin(f * 0.32));
    return {
      at: [1.6, 0, -0.4],
      flip: false,
      p: { ...MBASE, l: { a1: 50, a2: 80 + clap * 25 }, r: { a1: 50, a2: 80 + clap * 25 }, eyes: talk ? "o" : "h", mouth: talk ? "g" : "g", tilt: -6, lx: -10, ly: 6, bob: -clap * 6 },
    };
  }
  return null;
}

// ---------- 2D extras ----------
const Drop: React.FC<{ s: number; c?: string }> = ({ s, c = "#49C6F5" }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -60 C24 -26 40 -4 40 18 C40 42 22 58 0 58 C-22 58 -40 42 -40 18 C-40 -4 -24 -26 0 -60 Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={-14} cy={4} rx={9} ry={15} fill="#fff" opacity={0.7} />
    <circle cx={-12} cy={24} r={5} fill={INK} />
    <circle cx={12} cy={24} r={5} fill={INK} />
    <path d="M-10 38 Q0 46 10 38" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const Poo: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 50 Q-70 20 -40 12 Q-50 -16 -18 -22 Q-20 -50 8 -56 Q4 -40 22 -30 Q48 -24 38 0 Q70 6 62 44 Q0 62 -60 50 Z" fill="#9A5B2E" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-36 18 Q0 28 34 6" stroke="#B9763F" strokeWidth={6} fill="none" />
    <circle cx={-16} cy={30} r={6} fill={INK} />
    <circle cx={16} cy={30} r={6} fill={INK} />
    <path d="M-10 42 Q0 50 10 42" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const MomIcon: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M-80 10 C-92 -100 92 -100 80 10 C80 60 60 90 0 96 C-60 90 -80 60 -80 10 Z" fill="url(#mscarf)" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={10} r={60} fill="url(#kskin)" stroke={INK} strokeWidth={7} />
    <path d="M-66 30 C-78 -80 78 -80 66 30 C60 -20 40 -50 0 -50 C-40 -50 -60 -20 -66 30 Z" fill="url(#mscarf)" stroke={INK} strokeWidth={6} />
    <path d="M-30 12 q8 -10 16 0 M14 12 q8 -10 16 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M-18 36 Q0 52 18 36" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
const Bubble: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-70} cy={150} r={14} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={-40} cy={110} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={110} ry={100} fill="#fff" stroke={INK} strokeWidth={8} />
    {children}
  </g>
);
const Sparkle: React.FC<{ x: number; y: number; s: number; c?: string; rot?: number }> = ({ x, y, s, c = "#FFD23F", rot = 0 }) => (
  <path transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`} d="M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
);
const Waves: React.FC<{ x: number; y: number; f: number; dir: number }> = ({ x, y, f, dir }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const ph = ((f * 0.06 + i / 3) % 1);
      const r = 40 + ph * 120;
      return <path key={i} d={`M${x + dir * r * 0.5} ${y - r * 0.8} Q${x + dir * r} ${y} ${x + dir * r * 0.5} ${y + r * 0.8}`} stroke="#fff" strokeWidth={10 * (1 - ph) + 2} fill="none" strokeLinecap="round" opacity={1 - ph} />;
    })}
  </g>
);

const KEY_OUT = Array.from({ length: 16 })
  .map((_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * 10).toFixed(1)}px ${(Math.sin(a) * 10).toFixed(1)}px 0 #2A1A10`;
  })
  .join(",");
const SUB_OUT = KEY_OUT.replace(/10\.0px|[0-9.]+px/g, (m) => `${(parseFloat(m) * 0.6).toFixed(1)}px`);

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const l = LINES.find((x) => f >= x.at - 4 && f < x.end + 10);
  if (!l) return null;
  const k = f - l.at + 4;
  const pop = k < 8 ? EBACK(cl(k / 8)) : 1;
  if (l.key) {
    const words = l.text.split(" ");
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", gap: 40, direction: "rtl", fontFamily: "V28Lalezar", fontSize: 190, lineHeight: 1.1, textShadow: `${KEY_OUT}, 0 18px 0 rgba(0,0,0,0.3)` }}>
        {words.map((w, i) => {
          const kk = k - i * 10;
          const p = kk < 0 ? 0 : kk < 9 ? EBACK(cl(kk / 9)) : 1;
          const wob = Math.sin((f + i * 8) * 0.25) * 4;
          return (
            <span key={i} style={{ color: i === 0 ? "#FF6FA8" : "#FFD23F", transform: `scale(${p}) rotate(${wob}deg)`, display: "inline-block" }}>
              {w}
            </span>
          );
        })}
      </div>
    );
  }
  const words = l.text.split(" ");
  const cur = Math.floor(((f - l.at) / Math.max(1, l.end - l.at)) * words.length);
  return (
    <div style={{ position: "absolute", left: 100, right: 100, top: 892, display: "flex", justifyContent: "center", gap: 18, direction: "rtl", fontFamily: FK, fontSize: 72, color: "#fff", textShadow: `${SUB_OUT}, 0 8px 0 rgba(0,0,0,0.3)`, transform: `scale(${0.6 + pop * 0.4})` }}>
      {words.map((w, i) => (
        <span key={i} style={{ display: "inline-block", color: i === cur ? "#FFD23F" : "#fff", opacity: i <= cur || f >= l.end ? 1 : 0.55, transform: `scale(${i === cur ? 1.12 : 1}) translateY(${i === cur ? -6 : 0}px)` }}>
          {w}
        </span>
      ))}
    </div>
  );
};

const Overlay: React.FC<{ f: number }> = ({ f }) => {
  const c = camAt(f);
  const k = kidAt(f);
  const kp = place(c, k.at, 1.2, 600);
  const kh = kidHand(k.p, "r");
  const kidHandScreen: V2 = [kp.x + kh[0] * kp.s, kp.y + k.p.bob * kp.s + kh[1] * kp.s];
  const m = momAt(f, kidHandScreen);
  const mp = m ? place(c, m.at, 1.95, 940) : null;
  const headY = kp.y + (-470 + k.p.sit * 120) * kp.s;
  const kidFirst = m && mp ? (m.at[2] > k.at[2] ? false : true) : true;
  const kidNode = <Kid x={kp.x} y={kp.y} s={kp.s} p={k.p} f={f} />;
  const momNode = m && mp ? <Mom x={mp.x} y={mp.y} s={mp.s} p={m.p} f={f} flip={m.flip} /> : null;
  // chorus cards
  const chorus = f >= 1380 && f < 1740;
  const pooMode = f >= 1560;
  const c0 = pooMode ? 1570 : 1386;
  const card = (i: number) => kf(f, [[c0 + i * 12, 0], [c0 + i * 12 + 10, 1]], EBACK);
  return (
    <g>
      {chorus && <rect width={1920} height={1080} fill="#FFF6E0" opacity={0.25} />}
      {kidFirst ? (
        <>
          {kidNode}
          {momNode}
        </>
      ) : (
        <>
          {momNode}
          {kidNode}
        </>
      )}
      {/* need-to-pee bubble */}
      {f >= 205 && f < 372 && (
        <Bubble x={kp.x + 230 * kp.s * 1.2} y={headY - 260 * kp.s} s={kf(f, [[205, 0], [215, 1]], EBACK) * kp.s * 1.1 * (f > 362 ? 1 - win(f, 362, 372) : 1)}>
          <g transform={`translate(0 ${Math.sin(f * 0.2) * 6})`}>
            <Drop s={1.15} />
          </g>
        </Bubble>
      )}
      {/* calling waves */}
      {((f >= 386 && f < 458) || (f >= 1494 && f < 1560) || (f >= 1670 && f < 1732)) && (
        <>
          <Waves x={kp.x - 150 * kp.s} y={headY + 60 * kp.s} f={f} dir={-1} />
          <Waves x={kp.x + 150 * kp.s} y={headY + 60 * kp.s} f={f} dir={1} />
        </>
      )}
      {/* potty sparkles + ششش */}
      {f >= 790 && f < 930 &&
        [0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2 + f * 0.03;
          const pulse = 0.6 + Math.sin(f * 0.2 + i) * 0.4;
          return <Sparkle key={i} x={kp.x + Math.cos(a) * 260 * kp.s} y={headY + 200 * kp.s + Math.sin(a) * 160 * kp.s} s={pulse * 1.1} rot={f * 2} c={i % 2 ? "#FFD23F" : "#7FE0FF"} />;
        })}
      {/* celebration sparkles */}
      {f >= 1100 && f < 1290 &&
        Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + f * 0.02;
          return <Sparkle key={i} x={kp.x + Math.cos(a) * 330 * kp.s} y={headY + 120 * kp.s + Math.sin(a) * 300 * kp.s} s={0.8 + Math.sin(f * 0.25 + i) * 0.4} rot={f * 3} c={["#FFD23F", "#FF6FA8", "#7FE0FF", "#7CE38B"][i % 4]} />;
        })}
      {/* hero wind lines */}
      {f >= 1290 && f < 1380 &&
        [0, 1, 2, 3].map((i) => {
          const t = ((f * 0.04 + i * 0.25) % 1);
          return <path key={i} d={`M${1900 - t * 1900} ${300 + i * 140} q80 -30 160 0`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin(t * Math.PI) * 0.8} />;
        })}
      {/* chorus cards: (pee|poo) → Hirman calls → mom, right to left */}
      {chorus && (
        <g>
          <g transform={`translate(1640 560) scale(${card(0)})`}>
            <circle r={140} fill="#fff" stroke={INK} strokeWidth={8} />
            {pooMode ? <Poo s={1.5} /> : <Drop s={1.6} />}
          </g>
          <g transform={`translate(1370 600) scale(${card(1) * 0.8})`}>
            <path d="M60 -30 L-20 -30 L-20 -70 L-90 0 L-20 70 L-20 30 L60 30 Z" fill="#FFD23F" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          </g>
          <g transform={`translate(560 600) scale(${card(2) * 0.8})`}>
            <path d="M60 -30 L-20 -30 L-20 -70 L-90 0 L-20 70 L-20 30 L60 30 Z" fill="#FFD23F" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          </g>
          <g transform={`translate(280 560) scale(${card(3)})`}>
            <circle r={140} fill="#fff" stroke={INK} strokeWidth={8} />
            <MomIcon s={1.35} />
          </g>
        </g>
      )}
      {/* foreground sink while washing hands */}
      {f >= 930 && f < 1080 && (
        <g transform={`translate(${kp.x} ${kp.y}) scale(${kp.s})`}>
          <path d="M-230 -262 L230 -262 Q220 -110 0 -100 Q-220 -110 -230 -262 Z" fill="#FFFFFF" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <ellipse cx={0} cy={-262} rx={230} ry={30} fill="#E8F6FF" stroke={INK} strokeWidth={8} />
          <ellipse cx={0} cy={-258} rx={190} ry={18} fill="#9FE3F5" />
          <path d="M-150 -215 Q-120 -140 -40 -122" stroke="#DCEBF5" strokeWidth={14} fill="none" strokeLinecap="round" />
          {Array.from({ length: 9 }).map((_, i) => {
            const t = ((f * 0.03 + i * 0.13) % 1);
            return <circle key={i} cx={-70 + i * 18 + Math.sin(f * 0.2 + i) * 10} cy={-300 - t * 140} r={10 + (i % 3) * 5} fill="#fff" stroke="#9FD8EE" strokeWidth={3} opacity={1 - t} />;
          })}
        </g>
      )}
    </g>
  );
};

const IRIS = [720, 1080];
function irisR(f: number): number | null {
  for (const c of IRIS) {
    if (f >= c - 12 && f < c) return 1500 * (1 - Easing.in(Easing.cubic)(win(f, c - 12, c)));
    if (f >= c && f < c + 14) return 1500 * Easing.out(Easing.cubic)(win(f, c, c + 14));
  }
  return null;
}
function starPath(cx: number, cy: number, r: number, rot: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = rot + (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.48 : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return "M" + pts.join(" L") + " Z";
}
const Iris: React.FC<{ f: number }> = ({ f }) => {
  const r = irisR(f);
  if (r === null || r > 1450) return null;
  const sp = starPath(960, 540, Math.max(0.1, r), f * 0.05);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="irisG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF6FA8" />
          <stop offset="1" stopColor="#FFC93C" />
        </linearGradient>
      </defs>
      <path d={`M-10 -10 H1930 V1090 H-10 Z ${sp}`} fill="url(#irisG)" fillRule="evenodd" />
      <path d={sp} fill="none" stroke="#2A1A10" strokeWidth={14} strokeLinejoin="round" />
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + f * 0.04;
        const rr = r + 160 + (i % 3) * 60;
        return <path key={i} d={starPath(960 + Math.cos(a) * rr, 540 + Math.sin(a) * rr * 0.6, 26 + (i % 3) * 8, f * 0.1)} fill="#FFF6C8" stroke="#2A1A10" strokeWidth={5} opacity={0.9} />;
      })}
    </svg>
  );
};

function blurAt(f: number): number {
  const cuts = [372, 930, 1290, 1380, 1740];
  let b = 0;
  for (const c of cuts) {
    if (f >= c - 6 && f < c) b = Math.max(b, win(f, c - 6, c) * 12);
    if (f >= c && f < c + 7) b = Math.max(b, (1 - win(f, c, c + 7)) * 12);
  }
  if (f >= 1380 && f < 1740) b = Math.max(b, 7);
  return b;
}

export const HirmanFrame: React.FC<{ f: number }> = ({ f }) => {
  const b = blurAt(f);
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF1D0" }}>
      <div style={{ position: "absolute", inset: 0, filter: `blur(${(0.8 + b).toFixed(2)}px) saturate(1.2) contrast(1.05)` }}>
        <ThreeCanvas width={V28_W} height={V28_H} shadows gl={{ antialias: true, stencil: false, preserveDrawingBuffer: true }}>
          <World f={f} />
        </ThreeCanvas>
      </div>
      <svg width={V28_W} height={V28_H} viewBox={`0 0 ${V28_W} ${V28_H}`} style={{ position: "absolute", inset: 0, filter: b > 0 && !(f >= 1380 && f < 1740) ? `blur(${(b * 0.5).toFixed(2)}px)` : undefined }}>
        <KidDefs />
        <defs>
          <radialGradient id="kvig" cx="50%" cy="50%" r="75%">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#3A1A40" stopOpacity="0.35" />
          </radialGradient>
        </defs>
        <Overlay f={f} />
        <rect width={V28_W} height={V28_H} fill="url(#kvig)" />
      </svg>
      <Captions f={f} />
      <Iris f={f} />
    </AbsoluteFill>
  );
};

export const V28Film: React.FC = () => <HirmanFrame f={useCurrentFrame()} />;
export const V28Look: React.FC = () => {
  const i = useCurrentFrame();
  return <HirmanFrame f={V28_LOOK[Math.min(i, V28_LOOK.length - 1)]} />;
};
