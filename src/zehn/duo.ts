// ذهن‌آباد · «دونفره» — a boy (gold) and a girl (rose, ponytail + skirt) in the 3D toon world of ep.1.
// Choreography in 2D px (kit/fk), lifted to 3D by stage: X = px / K, Y = (FLOOR − py) / K. 30 fps.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BlendFunction, BloomEffect, DepthOfFieldEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { EIO, EOUT, FLOOR, Pose, V2, cl, kf, lerp, skeleton, win } from "./kit";
import { Ang, STAND, fkPose, mixAng, runAng, runLift, walkAng } from "./fk";
import { K, to3, FOV } from "./stage3d";

// ---------------- timing ----------------
export const DUO_FRAMES = 390;
export const GL = 560; // chasm edges (px)
export const GR = 760;
export const SB = 1.2; // boy scale
export const SG = 1.04; // girl scale (a head shorter)
export const ZB = 0.26; // boy nearer the camera
export const ZG = -0.3; // girl farther (the 3/4 camera shows both, hands between them)
export const T = {
  peek: 10, back0: 44, back1: 92, boyIn0: 30, boyIn1: 118, offer: 122, take: 146, grip: 152,
  c3: 158, c2: 172, c1: 186, run: 192, take0: 218, land: 254, hop0: 282, hop1: 300, text1: 304, text2: 324,
};

const BX0 = 70;
const BX1 = 286; // boy's mark
const GX0 = 512; // girl at the edge
const GX1 = 326; // girl after stepping back

// ---------------- poses ----------------
const CROUCH: Ang = { lean: 0.5, tilt: 0.08, thigh: [0.95, 0.5], knee: [1.8, 1.4], arm: [-0.9, -0.7], elbow: [0.5, 0.6] };
const TAKEOFF: Ang = { lean: 0.36, tilt: -0.1, thigh: [1.15, -0.5], knee: [1.55, 0.12], arm: [1.9, -0.7], elbow: [0.45, 1.0] };
const FLY1: Ang = { lean: 0.22, tilt: -0.18, thigh: [1.35, -0.15], knee: [0.95, 1.35], arm: [2.5, 1.6], elbow: [0.3, 0.35] };
const FLY2: Ang = { lean: 0.16, tilt: -0.1, thigh: [1.55, 1.15], knee: [0.45, 0.65], arm: [1.3, 1.5], elbow: [0.45, 0.4] };
const LAND: Ang = { lean: 0.6, tilt: 0.05, thigh: [1.25, 0.35], knee: [1.75, 1.45], arm: [0.9, 1.1], elbow: [1.1, 1.2] };
const PEEK: Ang = { lean: 0.42, tilt: 0.55, thigh: [0.02, -0.08], knee: [0.04, 0.12], arm: [-0.25, 0.15], elbow: [0.5, 0.4] };
const SHY: Ang = { lean: -0.02, tilt: 0.32, thigh: [0.03, -0.05], knee: [0.05, 0.1], arm: [0.12, -0.05], elbow: [1.7, 1.5] };
const HOP: Ang = { lean: -0.06, tilt: -0.3, thigh: [0.25, 0.1], knee: [1.1, 1.3], arm: [2.7, 2.9], elbow: [0.3, 0.25] };

// x positions over time
function boyX(f: number) {
  if (f < T.boyIn1) return kf(f, [[T.boyIn0, BX0], [T.boyIn1, BX1]], (t) => (t < 0.85 ? t / 0.85 * 0.93 : 0.93 + EOUT((t - 0.85) / 0.15) * 0.07));
  if (f < T.run) return BX1;
  if (f < T.take0) return kf(f, [[T.run, BX1], [T.take0, GL - 46]], (t) => t * t * 0.55 + t * 0.45);
  return 0; // jump handled separately
}
function girlX(f: number) {
  if (f < T.back0) return GX0;
  if (f < T.back1) return kf(f, [[T.back0, GX0], [T.back1, GX1]], EIO);
  if (f < T.run) return GX1;
  if (f < T.take0) return kf(f, [[T.run, GX1], [T.take0, GL - 14]], (t) => t * t * 0.55 + t * 0.45);
  return 0;
}
const runPhase = (x: number, x0: number, stride: number) => ((x - x0) / stride) * Math.PI * 2;

function jump(f: number, x0: number, x1: number, S: number, lag: number): Pose {
  const raw = cl((f - T.take0 - lag) / (T.land - T.take0));
  // slow motion around the apex
  const t = raw < 0.5 ? 0.5 * Math.pow(raw / 0.5, 0.62) : 1 - 0.5 * Math.pow((1 - raw) / 0.5, 0.62);
  const x = lerp(x0, x1, t);
  const y0 = FLOOR - 2 * 58 * S * 0.93;
  const y = lerp(y0, y0 + 22 * S, t) - Math.sin(Math.PI * t) * 190;
  const A = t < 0.35 ? mixAng(TAKEOFF, FLY1, EIO(t / 0.35)) : t < 0.8 ? mixAng(FLY1, FLY2, EIO((t - 0.35) / 0.45)) : mixAng(FLY2, LAND, EIO((t - 0.8) / 0.2));
  return fkPose(x, y, A, 1, S);
}

const B_LAND = GR + 30;
const G_LAND = GR + 66;
function after(f: number, x: number, S: number, girl: boolean): Pose {
  // land → recover → (girl) a little hop of joy → stand, breathing
  const k = EIO(win(f, T.land + 2, T.land + 22));
  let A = mixAng(LAND, STAND, k);
  let lift = 0;
  if (girl && f >= T.hop0 - 6 && f < T.hop1 + 8) {
    const a = EOUT(win(f, T.hop0 - 6, T.hop0)); // dip
    const b = win(f, T.hop0, T.hop1); // air
    const c = EIO(win(f, T.hop1, T.hop1 + 8)); // settle
    A = mixAng(mixAng(STAND, CROUCH, a * 0.5 * (1 - b)), HOP, Math.sin(Math.PI * b) * (1 - c));
    lift = Math.sin(Math.PI * b) * 46;
  }
  if (!girl && f >= T.hop0) A = mixAng(A, { ...STAND, lean: -0.04, tilt: -0.12 }, EIO(win(f, T.hop0, T.hop0 + 14)));
  A.tilt = (A.tilt ?? 0) + Math.sin(f * 0.07 + (girl ? 1 : 0)) * 0.02;
  const settleX = x + (1 - k) * 6;
  return fkPose(settleX, null, A, 1, S, lift);
}

export function boy(f: number): Pose {
  if (f < T.boyIn0) return fkPose(-400, null, STAND, 1, SB);
  if (f < T.boyIn1) {
    const x = boyX(f);
    const A = walkAng(runPhase(x, BX0, 150), 0.07);
    const k = win(f, T.boyIn1 - 10, T.boyIn1);
    return fkPose(x, null, mixAng(A, STAND, EIO(k)), 1, SB);
  }
  if (f < T.c3 - 4) {
    // offer the hand (near arm forward, palm up)
    const k = EOUT(win(f, T.offer, T.offer + 14));
    const A: Ang = { ...STAND, lean: 0.02 + k * 0.03, tilt: 0.12 * k, arm: [0.06, lerp(-0.04, 0.62, k)], elbow: [0.15, lerp(0.12, 0.5, k)] };
    return fkPose(BX1, null, A, 1, SB);
  }
  if (f < T.run) {
    const k = EIO(win(f, T.c3 - 4, T.c1 + 4));
    const A = mixAng(STAND, CROUCH, k * 0.85);
    return fkPose(BX1, null, A, 1, SB);
  }
  if (f < T.take0) {
    const x = boyX(f);
    const p = runPhase(x, BX1, 190);
    const A = mixAng(CROUCH, runAng(p, 0.4), EOUT(win(f, T.run, T.run + 6)));
    return fkPose(x, null, A, 1, SB, runLift(p) * win(f, T.run + 4, T.run + 10));
  }
  if (f < T.land) return jump(f, GL - 46, B_LAND, SB, 0);
  return after(f, B_LAND, SB, false);
}

export function girl(f: number): Pose {
  if (f < T.back0) {
    const k = EIO(win(f, T.peek, T.peek + 16)) * (1 - EIO(win(f, T.back0 - 10, T.back0)));
    const A = mixAng(STAND, PEEK, k);
    A.tilt = (A.tilt ?? 0) + Math.sin(f * 0.25) * 0.03 * k;
    return fkPose(GX0, null, A, 1, SG);
  }
  if (f < T.back1) {
    // small steps backwards, eyes still on the gap
    const x = girlX(f);
    const A = walkAng(-runPhase(x, GX0, -95), 0.0);
    A.tilt = 0.2;
    A.arm = [0.2, -0.1];
    A.elbow = [1.6, 1.5];
    return fkPose(x, null, mixAng(A, SHY, EIO(win(f, T.back1 - 8, T.back1))), 1, SG);
  }
  if (f < T.c3 - 4) {
    const k = EIO(win(f, T.take - 6, T.grip + 4)); // she looks at his hand, then reaches
    const A: Ang = mixAng(SHY, { ...STAND, tilt: 0.05 }, k);
    A.tilt = (A.tilt ?? 0) + Math.sin(f * 0.09) * 0.02 + (f > T.offer && f < T.take ? 0.12 * win(f, T.offer, T.offer + 10) : 0);
    return fkPose(GX1, null, A, 1, SG);
  }
  if (f < T.run) {
    const k = EIO(win(f, T.c3 - 2, T.c1 + 6));
    return fkPose(GX1, null, mixAng(STAND, CROUCH, k * 0.8), 1, SG);
  }
  if (f < T.take0) {
    const x = girlX(f);
    const p = runPhase(x, GX1, 165) + 0.9;
    const A = mixAng(CROUCH, runAng(p, 0.38), EOUT(win(f, T.run, T.run + 6)));
    return fkPose(x, null, A, 1, SG, runLift(p) * 0.8 * win(f, T.run + 4, T.run + 10));
  }
  if (f < T.land) return jump(f, GL - 14, G_LAND, SG, 0);
  return after(f, G_LAND, SG, true);
}

// ---------------- holding hands ----------------
// grip strength 0..1 and the shared hand point (2D px) — boy's far hand [1] and girl's near hand [0]
export function grip(f: number): number {
  return EOUT(win(f, T.take, T.grip));
}
export function withGrip(f: number): { b: Pose; g: Pose; k: number; at: V2 | null } {
  const b = boy(f);
  const g = girl(f);
  const k = grip(f);
  if (k <= 0) return { b, g, k, at: null };
  const kb = skeleton(b);
  const kg = skeleton(g);
  // the meeting point sits between the two shoulders, a little lower, so both arms reach naturally
  const mid: V2 = [(kb.sho[1][0] + kg.sho[0][0]) / 2 + 4, Math.max(kb.sho[1][1], kg.sho[0][1]) + 66];
  const air = f >= T.take0 && f < T.land ? Math.sin(Math.PI * win(f, T.take0, T.land)) : 0;
  const at: V2 = [mid[0] + air * 10, mid[1] - air * 34];
  const reach = (from: V2): V2 => [lerp(from[0], at[0], k), lerp(from[1], at[1], k)];
  const bh: [V2, V2] = [b.hands[0], reach(b.hands[1])];
  const gh: [V2, V2] = [reach(g.hands[0]), g.hands[1]];
  return { b: { ...b, hands: bh }, g: { ...g, hands: gh }, k, at };
}

// ---------------- ponytail and skirt dynamics (deterministic: simulated from frame 0) ----------------
type Sim = { th: number; w: number; air: number };
const simCache: Sim[] = [];
const headPx = (f: number) => skeleton(girl(f)).head;
const hipPx = (f: number) => girl(f).hip;
export function girlSim(f: number): Sim {
  const n = Math.max(0, Math.floor(f));
  if (simCache.length === 0) simCache.push({ th: 0.35, w: 0, air: 0 });
  for (let i = simCache.length; i <= n; i++) {
    const prev = simCache[i - 1];
    let { th, w } = prev;
    const sub = 6;
    const dt = 1 / 30 / sub;
    const L = 0.22 * K; // px
    const g = 9.8 * K;
    const h0 = headPx(i - 2);
    const h1 = headPx(i - 1);
    const h2 = headPx(i);
    // head acceleration (px/s²), screen y down → physics y up
    const ax = (h2[0] - 2 * h1[0] + h0[0]) * 900;
    const ay = -(h2[1] - 2 * h1[1] + h0[1]) * 900;
    for (let s = 0; s < sub; s++) {
      // pendulum hanging from the back of the head; th = angle from straight down, + = swings backwards (−x)
      const acc = -(g + ay) / L * Math.sin(th) + (ax / L) * Math.cos(th) - 3.2 * w - 14 * (th - 0.45);
      w += acc * dt;
      th += w * dt;
    }
    th = cl(th, -0.4, 2.3);
    const v = (hipPx(i)[1] - hipPx(i - 1)[1]) * 30; // px/s, + = falling
    const air = lerp(prev.air, cl(Math.abs(v) / 500, 0, 1), 0.35);
    simCache.push({ th, w, air });
  }
  return simCache[n];
}

// ---------------- camera ----------------
// camera: like ep.1 (zoom z = 1920 px / visible height), plus an azimuth (+ = from the front, 3/4) and elevation
export type DuoCam = { cx: number; cy: number; z: number; az: number; el: number };
export function duoCamera(c: DuoCam, aspect = 1080 / 1920) {
  const cam = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 200);
  const hVis = 1920 / c.z / K;
  const D = hVis / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
  const el = (c.el * Math.PI) / 180;
  const az = (c.az * Math.PI) / 180;
  const target = new THREE.Vector3(c.cx / K, (FLOOR - c.cy) / K, 0);
  cam.position.set(target.x + D * Math.cos(el) * Math.sin(az), target.y + D * Math.sin(el), D * Math.cos(el) * Math.cos(az));
  cam.lookAt(target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return { cam, target, D };
}
export function camAt(f: number): DuoCam {
  const hand = (a: number) => Math.sin(f * 0.031 + a) * 4 + Math.sin(f * 0.073 + a * 2) * 2;
  let c: { cx: number; cy: number; z: number };
  if (f < T.boyIn1) c = { cx: kf(f, [[0, 545], [T.back0, 525], [T.back1, 430], [T.boyIn1, 380]]), cy: kf(f, [[0, 1085], [T.back1, 1100], [T.boyIn1, 1110]]), z: kf(f, [[0, 2.35], [T.back0, 2.2], [T.back1, 1.75], [T.boyIn1, 1.6]]) };
  else if (f < T.run) c = { cx: kf(f, [[T.boyIn1, 380], [T.grip, 312], [T.run, 360]]), cy: kf(f, [[T.boyIn1, 1110], [T.grip, 1120], [T.run, 1110]]), z: kf(f, [[T.boyIn1, 1.6], [T.grip, 2.5], [T.c3, 2.3], [T.c1, 2.0], [T.run, 1.55]]) };
  else if (f < T.land + 20) c = { cx: kf(f, [[T.run, 360], [T.take0, 560], [T.land, 720], [T.land + 20, 760]]), cy: kf(f, [[T.run, 1120], [T.take0 + 18, 1060], [T.land + 20, 1110]]), z: kf(f, [[T.run, 1.55], [T.take0, 1.3], [T.land, 1.35], [T.land + 20, 1.6]]) };
  else c = { cx: kf(f, [[T.land + 20, 760], [T.hop1, 800], [DUO_FRAMES, 690]]), cy: kf(f, [[T.land + 20, 1110], [T.text1, 1090], [DUO_FRAMES, 1040]]), z: kf(f, [[T.land + 20, 1.6], [T.hop1, 1.55], [T.text1 + 10, 1.25], [DUO_FRAMES, 1.12]]) };
  const az = kf(f, [[0, 14], [T.back1, 18], [T.grip, 26], [T.c1, 20], [T.take0, 6], [T.land + 20, 10], [T.text1, 18], [DUO_FRAMES, 22]]);
  const el = kf(f, [[0, 6], [T.grip, 7], [T.take0, 4], [T.land + 20, 6], [DUO_FRAMES, 9]]);
  return { cx: c.cx + hand(0), cy: c.cy + hand(1.7), z: c.z, az, el };
}

// ---------------- 3D stage ----------------
const UP = new THREE.Vector3(0, 1, 0);
function seg(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(a, b);
  const len = Math.max(d.length(), 1e-4);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.scale.set(r, len, r);
}
function ball(m: THREE.Mesh, p: THREE.Vector3, r: number) {
  m.position.copy(p);
  m.quaternion.identity();
  m.scale.set(r, r, r);
}

function makeToon(limbM: THREE.Material, bodyM: THREE.Material, backM: THREE.Material, extra: { hairM?: THREE.Material; skirtM?: THREE.Material } = {}, shadows = true) {
  const g = new THREE.Group();
  const sph = new THREE.SphereGeometry(1, 48, 32);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true);
  const taper = new THREE.CylinderGeometry(0.55, 1, 1, 28, 1, true); // tip (top) thinner
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material, cast = shadows) => {
    const me = new THREE.Mesh(geo, m);
    me.castShadow = cast;
    me.receiveShadow = false;
    g.add(me);
    return me;
  };
  const limb = () => ({ a: mk(cyl, limbM), b: mk(cyl, limbM), j0: mk(sph, limbM), j1: mk(sph, limbM), j2: mk(sph, limbM) });
  const hair = extra.hairM
    ? { tie: mk(sph, extra.hairM), s1: mk(taper, extra.hairM), s2: mk(taper, extra.hairM), b1: mk(sph, extra.hairM), b2: mk(sph, extra.hairM), tip: mk(sph, extra.hairM) }
    : null;
  let skirt: THREE.Mesh | null = null;
  if (extra.skirtM) {
    skirt = mk(new THREE.CylinderGeometry(1, 1, 1, 56, 4, true), extra.skirtM);
  }
  return { g, head: mk(sph, bodyM), torso: mk(cyl, bodyM), tTop: mk(sph, bodyM), tBot: mk(sph, bodyM), back: mk(cyl, backM), bTop: mk(sph, backM), bBot: mk(sph, backM), armN: limb(), armF: limb(), legN: limb(), legF: limb(), hair, skirt };
}
type Toon = ReturnType<typeof makeToon>;

// shape the skirt: an open cone, waist radius rw, hem radius rh, swing angle (radians, + = hem trails backwards)
function shapeSkirt(m: THREE.Mesh, waist: THREE.Vector3, spine: THREE.Vector3, rw: number, rh: number, len: number, swing: number, flutter: number) {
  const geo = m.geometry as THREE.CylinderGeometry;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  if (!m.userData.base) m.userData.base = Float32Array.from(pos.array as Float32Array);
  const base = m.userData.base as Float32Array;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1]; // +0.5 top (waist) … −0.5 hem
    const z = base[i * 3 + 2];
    const t = 0.5 - y; // 0 waist … 1 hem
    const ang = Math.atan2(z, x);
    const ripple = 1 + flutter * 0.08 * Math.sin(ang * 7 + t * 2) * t;
    const r = lerp(rw, rh, Math.pow(t, 0.85)) * ripple;
    pos.setXYZ(i, Math.cos(ang) * r, -t * len, Math.sin(ang) * r);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  m.position.copy(waist);
  // lean the cone along the spine, then trail the hem backwards (−x) by `swing`
  const down = spine.clone().negate();
  const trail = new THREE.Vector3(-Math.sin(swing), -Math.cos(swing), 0);
  const dir = down.lerp(trail, 0.6).normalize();
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  m.scale.set(1, 1, 1);
}

function poseToon(t: Toon, p: Pose, z: number, opt: { gripZ?: number; gripArm?: 0 | 1; gripK?: number; sim?: Sim; thin?: number } = {}) {
  const k = skeleton(p);
  const s = (p.s ?? 1) / 1.2;
  const rl = 0.052 * s * (opt.thin ?? 1);
  const rt = 0.082 * s * (opt.thin ?? 1);
  const hip = to3(k.hip, z);
  const sh = to3(k.sh, z);
  const spine = new THREE.Vector3().subVectors(sh, hip).normalize();
  const tB = hip.clone().addScaledVector(spine, 0.03);
  const tT = sh.clone().addScaledVector(spine, -0.02);
  seg(t.torso, tT, tB, rt);
  ball(t.tTop, tT, rt);
  ball(t.tBot, tB, rt);
  const dir = (p.lean ?? 0) < -0.2 ? -1 : 1;
  const back = new THREE.Vector3(spine.y * dir, -spine.x * dir, 0).multiplyScalar(-1).normalize();
  const off = back.clone().multiplyScalar(rt * 0.42).add(new THREE.Vector3(0, 0, rt * 0.2));
  const bT = tT.clone().add(off);
  const bB = tB.clone().add(off);
  seg(t.back, bT, bB, rt * 0.68);
  ball(t.bTop, bT, rt * 0.68);
  ball(t.bBot, bB, rt * 0.68);
  const hd = new THREE.Vector3().subVectors(to3(k.head, z), to3(k.neckTop, z)).normalize().lerp(spine, 0.5).normalize();
  const headC = sh.clone().addScaledVector(hd, 0.215 * s);
  const hr = 0.118 * s * (opt.thin ? 1.04 : 1);
  ball(t.head, headC, hr);
  const limbs: [Toon["armN"], V2, V2, V2, number][] = [
    [t.armN, k.sho[0], k.elbows[0], k.hands[0], 0.1],
    [t.armF, k.sho[1], k.elbows[1], k.hands[1], -0.1],
    [t.legN, k.hips[0], k.knees[0], k.feet[0], 0.07],
    [t.legF, k.hips[1], k.knees[1], k.feet[1], -0.07],
  ];
  limbs.forEach(([L, a2, b2, c2, dz], i) => {
    const r = i < 2 ? rl * 0.9 : rl;
    const z0 = z + dz * s;
    // a gripping hand bends toward the shared z between the two bodies
    const zEnd = opt.gripArm === i && opt.gripZ !== undefined ? lerp(z0, opt.gripZ, opt.gripK ?? 1) : z0;
    const a = to3(a2, z0);
    const b = to3(b2, lerp(z0, zEnd, 0.45));
    const c = to3(c2, zEnd);
    seg(L.a, a, b, r);
    seg(L.b, b, c, r);
    ball(L.j0, a, r);
    ball(L.j1, b, r);
    ball(L.j2, c, r * (i < 2 ? 1.18 : 1));
  });
  // ponytail: from the back-top of the head, two tapered segments that lag (the tip swings further)
  if (t.hair && opt.sim) {
    const th = opt.sim.th;
    const back2 = new THREE.Vector3(-Math.cos(0.9), Math.sin(0.9), 0); // up-and-back on the skull
    const root = headC.clone().addScaledVector(back2, hr * 0.98);
    const d1 = new THREE.Vector3(-Math.sin(th), -Math.cos(th), 0);
    const th2 = th * 1.35 + opt.sim.w * 0.025;
    const d2 = new THREE.Vector3(-Math.sin(th2), -Math.cos(th2), 0);
    const L1 = 0.15 * s;
    const L2 = 0.14 * s;
    const m1 = root.clone().addScaledVector(d1, L1);
    const m2 = m1.clone().addScaledVector(d2, L2);
    ball(t.hair.tie, root, hr * 0.36);
    seg(t.hair.s1, m1, root, hr * 0.5); // taper: top of the geometry (thin) at m1
    seg(t.hair.s2, m2, m1, hr * 0.42);
    ball(t.hair.b1, root.clone().addScaledVector(d1, L1 * 0.18), hr * 0.46);
    ball(t.hair.b2, m1, hr * 0.3);
    ball(t.hair.tip, m2, hr * 0.2);
  }
  if (t.skirt && opt.sim) {
    const waist = tB.clone().addScaledVector(spine, rt * 0.9);
    const air = opt.sim.air;
    const swing = cl(-(p.lean ?? 0) * 0.25 + air * 0.35, -0.3, 0.6);
    shapeSkirt(t.skirt, waist, spine, rt * 1.15, rt * (2.15 + air * 0.6), 0.19 * s, swing, air);
  }
}

// ---------------- rock slab with a jagged gap face (as ep.1) ----------------
function hash(x: number, y: number) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
function noise(y: number, z: number) {
  let n = 0;
  let amp = 1;
  let fr = 1.3;
  for (let o = 0; o < 5; o++) {
    n += vnoise(y * fr + o * 17.3, z * fr * 0.8 - o * 9.1) * amp;
    amp *= 0.5;
    fr *= 2.1;
  }
  return n + Math.max(0, vnoise(y * 0.9, z * 0.4 + 3) - 0.4) * 1.4;
}
function slab(x0: number, x1: number, jagX: number, mats: THREE.Material[]) {
  const w = x1 - x0;
  const h = 16;
  const d = 22;
  const geo = new THREE.BoxGeometry(w, h, d, 3, 120, 170);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const faceX = jagX > x0 + w / 2 ? w / 2 : -w / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (Math.abs(x - faceX) < 1e-4) {
      const yy = y + h / 2;
      const depthK = Math.min(1, (h - yy) / 0.6 + 0.35);
      pos.setX(i, x + Math.sign(faceX) * noise(yy, z) * 0.13 * depthK);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mats);
  m.position.set(x0 + w / 2, -h / 2, -d / 2 + 1.3);
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

export function buildDuo(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, W: number, H: number) {
  gl.toneMapping = THREE.NoToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const bg = new THREE.Color("#252528");
  scene.background = bg;
  scene.fog = new THREE.Fog(bg, 26, 80);
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.36;
  camera.near = 0.1;
  camera.far = 200;
  camera.fov = FOV;
  camera.aspect = W / H;
  camera.updateProjectionMatrix();

  const top = new THREE.MeshStandardMaterial({ color: "#5D5D61", roughness: 0.92 });
  const rock = new THREE.MeshStandardMaterial({ color: "#232326", roughness: 0.96 });
  const front = new THREE.MeshStandardMaterial({ color: "#3A3A3E", roughness: 0.9 });
  const mats = [rock, rock, top, rock, front, rock];
  scene.add(slab(-40, GL / K, GL / K, mats));
  scene.add(slab(GR / K, 60, GR / K, mats));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(140, 50), new THREE.MeshStandardMaterial({ color: "#2E2E32", roughness: 1 }));
  wall.position.set(5, 10, -14);
  wall.receiveShadow = true;
  scene.add(wall);

  // lights: warm key from above-front, cool rim from behind, a halo on the back wall
  const key = new THREE.SpotLight("#FFF6EA", 3.4, 0, 0.55, 0.95, 0);
  key.position.set(2.5, 11, 8);
  key.target.position.set(3.8, 0.5, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.015;
  key.shadow.radius = 5;
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 30;
  scene.add(key, key.target);
  const halo = new THREE.SpotLight("#ffffff", 2.4, 0, 0.5, 1, 0);
  halo.position.set(4, 5, 2);
  halo.target.position.set(4.4, 3.2, -14);
  scene.add(halo, halo.target);
  const rim = new THREE.DirectionalLight("#CFD8FF", 1.35);
  rim.position.set(-3, 5, -7);
  scene.add(rim);
  const warmRim = new THREE.DirectionalLight("#FFD9B0", 0.55);
  warmRim.position.set(7, 3, -6);
  scene.add(warmRim);
  scene.add(new THREE.HemisphereLight("#ffffff", "#2a2a2a", 1.05));

  // materials: soft vinyl toy (a touch of clearcoat)
  const toonM = (c: string, e = 0.15) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.72, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.55, emissive: c, emissiveIntensity: e });
  const Wm = toonM("#F2F2F0");
  const Gold = toonM("#F5C214");
  const Rose = toonM("#EE6F8E", 0.14);
  const Hair = toonM("#C94466", 0.1);
  const RoseSkirt = toonM("#EE6F8E", 0.14);
  RoseSkirt.side = THREE.DoubleSide;
  const rB = makeToon(Gold, Wm, Gold);
  const rG = makeToon(Rose, Wm, Rose, { hairM: Hair, skirtM: RoseSkirt });
  scene.add(rB.g, rG.g);
  // motion ghosts for the fast part (cheap unlit copies)
  const ghostOp = [0.24, 0.14, 0.08];
  const ghost = (c: string, o: number, girl: boolean) => {
    const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
    const w = new THREE.MeshBasicMaterial({ color: "#F2F2F0", transparent: true, opacity: o, depthWrite: false });
    const sk = m.clone();
    sk.side = THREE.DoubleSide;
    return makeToon(m, w, m, girl ? { hairM: m, skirtM: sk } : {}, false);
  };
  const gB = ghostOp.map((o) => ghost("#F5C214", o, false));
  const gG = ghostOp.map((o) => ghost("#EE6F8E", o, true));
  [...gB, ...gG].forEach((r) => scene.add(r.g));

  // pebbles that tumble into the chasm at take-off
  const pebGeo = new THREE.IcosahedronGeometry(1, 1);
  const pebM = new THREE.MeshStandardMaterial({ color: "#6A6A6E", roughness: 0.95, flatShading: true });
  const pebbles = Array.from({ length: 7 }).map((_, i) => {
    const m = new THREE.Mesh(pebGeo, pebM);
    m.castShadow = true;
    m.scale.setScalar(0.018 + (i % 3) * 0.008);
    m.visible = false;
    scene.add(m);
    return m;
  });
  // dust motes drifting in the key light (they bloom softly when out of focus)
  const moteGeo = new THREE.SphereGeometry(1, 8, 6);
  const moteM = new THREE.MeshBasicMaterial({ color: "#FFF4DD", transparent: true, opacity: 0.2, depthWrite: false });
  const motes = new THREE.InstancedMesh(moteGeo, moteM, 28);
  scene.add(motes);
  const mPos = Array.from({ length: 28 }).map((_, i) => [hash(i, 1) * 8, hash(i, 2) * 2.6 + 0.3, hash(i, 3) * 3 + 2.2, 0.008 + hash(i, 4) * 0.008] as const);
  const dummy = new THREE.Object3D();

  const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
  composer.addPass(new RenderPass(scene, camera));
  const dof = new DepthOfFieldEffect(camera, { focusDistance: 10, focusRange: 4, bokehScale: 2.8, resolutionScale: 0.6 });
  dof.target = new THREE.Vector3();
  composer.addPass(new EffectPass(camera, dof));
  const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.9, luminanceSmoothing: 0.12, intensity: 0.28, radius: 0.72 });
  const vignette = new VignetteEffect({ darkness: 0.52, offset: 0.33 });
  composer.addPass(new EffectPass(camera, bloom, vignette, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));
  const noiseFx = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false });
  noiseFx.blendMode.opacity.value = 0.13;
  composer.addPass(new EffectPass(camera, noiseFx));
  composer.setSize(W, H);

  const gripZ = (ZB + ZG) / 2;
  return {
    update(f: number) {
      const c = duoCamera(camAt(f), W / H);
      camera.position.copy(c.cam.position);
      camera.quaternion.copy(c.cam.quaternion);
      camera.updateMatrixWorld();
      const P = withGrip(f);
      const sim = girlSim(f);
      rB.g.visible = f >= T.boyIn0;
      poseToon(rB, P.b, ZB, { gripArm: 1, gripZ, gripK: P.k });
      poseToon(rG, P.g, ZG, { gripArm: 0, gripZ, gripK: P.k, sim, thin: 0.9 });
      // ghosts while fast
      const speed = Math.abs(boy(f).hip[0] - boy(f - 1).hip[0]);
      const fastK = f >= T.run + 6 && f < T.land + 6 && speed > 5 ? 1 : 0;
      ghostOp.forEach((_, i) => {
        const d = (i + 1) * (f >= T.take0 ? 2.0 : 1.1);
        gB[i].g.visible = !!fastK;
        gG[i].g.visible = !!fastK;
        if (fastK) {
          const Q = withGrip(f - d);
          poseToon(gB[i], Q.b, ZB, { gripArm: 1, gripZ, gripK: Q.k });
          poseToon(gG[i], Q.g, ZG, { gripArm: 0, gripZ, gripK: Q.k, sim: girlSim(f - d), thin: 0.9 });
        }
      });
      // pebbles
      pebbles.forEach((m, i) => {
        const t0 = T.take0 + (i % 3) * 2;
        const t = (f - t0) / 30;
        m.visible = t >= 0 && t < 2.2;
        if (!m.visible) return;
        const x0 = GL / K - 0.05 - (i % 4) * 0.05;
        m.position.set(x0 + t * (0.25 + i * 0.03), 0.02 + t * 0.4 - 4.9 * t * t, (i % 2 ? ZB : ZG) + (i - 3) * 0.04);
        m.rotation.set(t * 7 + i, t * 5, t * 3);
      });
      // motes
      mPos.forEach(([x, y, z, r], i) => {
        dummy.position.set(x + Math.sin(f * 0.012 + i) * 0.25, y + Math.sin(f * 0.017 + i * 1.7) * 0.18, z);
        dummy.scale.setScalar(r);
        dummy.updateMatrix();
        motes.setMatrixAt(i, dummy.matrix);
      });
      motes.instanceMatrix.needsUpdate = true;
      // focus: between them; the girl alone at the start
      const g = P.g.hip;
      const b = P.b.hip;
      const fx = f < T.boyIn1 - 20 ? g[0] : (g[0] + b[0]) / 2;
      dof.target!.copy(to3([fx, FLOOR - 140], 0));
      dof.cocMaterial.focusRange = f > T.text1 ? kf(f, [[T.text1, 3.5], [T.text2 + 20, 7]]) : 3.2;
    },
    render() {
      composer.render();
    },
  };
}
