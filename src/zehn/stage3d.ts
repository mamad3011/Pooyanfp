// ذهن‌آباد 3D: real light, soft shadows, rock chasm, jointed mannequins (white = others, gold = you), DOF + bloom + grain.
// Choreography stays in 2D (kit Pose / skeleton); this file lifts it into 3D: X = px / K, Y = (FLOOR − py) / K.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BlendFunction, BloomEffect, DepthOfFieldEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { FLOOR, Pose, V2, skeleton } from "./kit";

export const K = 160; // px per metre
export const to3 = (p: V2, z = 0) => new THREE.Vector3(p[0] / K, (FLOOR - p[1]) / K, z);

// ---------- camera (shared with the SVG overlay) ----------
export type Cam2 = { cx: number; cy: number; z: number };
export const FOV = 20;
export function camera3(c: Cam2, aspect = 1080 / 1920) {
  const cam = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 200);
  const hVis = 1920 / c.z / K; // metres visible at the subject plane
  const D = hVis / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
  const elev = (4.5 * Math.PI) / 180;
  const target = new THREE.Vector3(c.cx / K, (FLOOR - c.cy) / K, 0);
  cam.position.set(target.x, target.y + D * Math.sin(elev), D * Math.cos(elev));
  cam.lookAt(target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return { cam, target, D };
}
export function project(cam: THREE.PerspectiveCamera, v: THREE.Vector3): { x: number; y: number; s: number; vis: boolean } {
  const p = v.clone().project(cam);
  const dist = cam.position.distanceTo(v);
  return { x: (p.x + 1) * 540, y: (1 - p.y) * 960, s: 1 / dist, vis: p.z < 1 };
}

// ---------- rig ----------
const UP = new THREE.Vector3(0, 1, 0);
type Rig = ReturnType<typeof makeRig>;
function makeRig(mat: THREE.Material, shadows = true) {
  const g = new THREE.Group();
  const sph = new THREE.SphereGeometry(1, 32, 22);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true);
  const taper = new THREE.CylinderGeometry(1, 0.74, 1, 24, 1, true);
  const mk = (geo: THREE.BufferGeometry) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shadows;
    m.receiveShadow = shadows;
    g.add(m);
    return m;
  };
  const side = () => ({ upper: mk(taper), fore: mk(taper), hand: mk(sph), shoulder: mk(sph), elbow: mk(sph), thigh: mk(taper), shin: mk(taper), knee: mk(sph), hipBall: mk(sph), foot: mk(sph), ankle: mk(sph), wrist: mk(sph) });
  return { g, head: mk(sph), neck: mk(cyl), chest: mk(sph), belly: mk(cyl), pelvis: mk(sph), L: side(), R: side() };
}
function seg(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = new THREE.Vector3().subVectors(a, b);
  const len = Math.max(d.length(), 1e-4);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.scale.set(r, len, r);
}
function ball(m: THREE.Mesh, p: THREE.Vector3, r: number, sx = 1, sy = 1, sz = 1) {
  m.position.copy(p);
  m.quaternion.identity();
  m.scale.set(r * sx, r * sy, r * sz);
}
function poseRig(rig: Rig, p: Pose, z: number, visible = true) {
  rig.g.visible = visible;
  if (!visible) return;
  const k = skeleton(p);
  const s = (p.s ?? 1) / 1.2;
  const hip = to3(k.hip, z);
  const sh = to3(k.sh, z);
  const nk = to3(k.neckTop, z);
  const spine = new THREE.Vector3().subVectors(sh, hip).normalize();
  const head = nk.clone().addScaledVector(new THREE.Vector3().subVectors(to3(k.head, z), nk).normalize(), 0.135 * s);
  ball(rig.head, head, 0.128 * s, 0.93, 1.1, 0.95);
  seg(rig.neck, nk.clone().addScaledVector(spine, 0.02), sh, 0.046 * s);
  const chestC = sh.clone().lerp(hip, 0.3);
  rig.chest.position.copy(chestC);
  rig.chest.quaternion.setFromUnitVectors(UP, spine);
  rig.chest.scale.set(0.15 * s, 0.2 * s, 0.13 * s);
  const pelC = hip.clone().addScaledVector(spine, 0.04);
  rig.pelvis.position.copy(pelC);
  rig.pelvis.quaternion.setFromUnitVectors(UP, spine);
  rig.pelvis.scale.set(0.13 * s, 0.11 * s, 0.12 * s);
  seg(rig.belly, chestC, pelC, 0.085 * s);
  const fwd = p.lean !== undefined && p.lean < -0.01 ? -1 : 1;
  (["L", "R"] as const).forEach((sd, i) => {
    const r = rig[sd];
    const zz = z + (i === 0 ? 0.13 : -0.13) * s;
    const shp = to3(k.sho[i], zz);
    const el = to3(k.elbows[i], zz);
    const ha = to3(k.hands[i], zz);
    const hp = to3(k.hips[i], z + (i === 0 ? 0.08 : -0.08) * s);
    const kn = to3(k.knees[i], z + (i === 0 ? 0.09 : -0.09) * s);
    const ft = to3(k.feet[i], z + (i === 0 ? 0.09 : -0.09) * s);
    ball(r.shoulder, shp, 0.058 * s);
    seg(r.upper, shp, el, 0.047 * s);
    ball(r.elbow, el, 0.04 * s);
    seg(r.fore, el, ha, 0.04 * s);
    ball(r.wrist, ha, 0.03 * s);
    ball(r.hand, ha.clone().addScaledVector(new THREE.Vector3().subVectors(ha, el).normalize(), 0.045 * s), 0.05 * s, 0.8, 1.15, 0.6);
    ball(r.hipBall, hp, 0.07 * s);
    seg(r.thigh, hp, kn, 0.07 * s);
    ball(r.knee, kn, 0.056 * s);
    seg(r.shin, kn, ft, 0.054 * s);
    ball(r.ankle, ft, 0.04 * s);
    const footC = ft.clone().add(new THREE.Vector3(0.07 * s * fwd, -0.035 * s, 0));
    ball(r.foot, footC, 0.05 * s, 2.0, 0.62, 0.95);
  });
}

// ---------- toon rig: round tubes, solid head with a gap, two-tone torso ----------
type Toon = ReturnType<typeof makeToon>;
function makeToon(limbM: THREE.Material, bodyM: THREE.Material, backM: THREE.Material, shadows = true) {
  const g = new THREE.Group();
  const sph = new THREE.SphereGeometry(1, 36, 24);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true);
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material) => {
    const me = new THREE.Mesh(geo, m);
    me.castShadow = shadows;
    me.receiveShadow = false;
    g.add(me);
    return me;
  };
  const limb = () => ({ a: mk(cyl, limbM), b: mk(cyl, limbM), j0: mk(sph, limbM), j1: mk(sph, limbM), j2: mk(sph, limbM) });
  return { g, head: mk(sph, bodyM), torso: mk(cyl, bodyM), tTop: mk(sph, bodyM), tBot: mk(sph, bodyM), back: mk(cyl, backM), bTop: mk(sph, backM), bBot: mk(sph, backM), armN: limb(), armF: limb(), legN: limb(), legF: limb() };
}
function poseToon(t: Toon, p: Pose, z: number, visible = true) {
  t.g.visible = visible;
  if (!visible) return;
  const k = skeleton(p);
  const s = (p.s ?? 1) / 1.2;
  const rl = 0.052 * s;
  const rt = 0.082 * s;
  const hip = to3(k.hip, z);
  const sh = to3(k.sh, z);
  const spine = new THREE.Vector3().subVectors(sh, hip).normalize();
  const tB = hip.clone().addScaledVector(spine, 0.03);
  const tT = sh.clone().addScaledVector(spine, -0.02);
  seg(t.torso, tT, tB, rt);
  ball(t.tTop, tT, rt);
  ball(t.tBot, tB, rt);
  const dir = (p.lean ?? 0) < -0.001 ? -1 : 1;
  const back = new THREE.Vector3(spine.y * dir, -spine.x * dir, 0).multiplyScalar(-1).normalize();
  const off = back.clone().multiplyScalar(rt * 0.42).add(new THREE.Vector3(0, 0, rt * 0.2));
  const bT = tT.clone().add(off);
  const bB = tB.clone().add(off);
  seg(t.back, bT, bB, rt * 0.68);
  ball(t.bTop, bT, rt * 0.68);
  ball(t.bBot, bB, rt * 0.68);
  const hd = new THREE.Vector3().subVectors(to3(k.head, z), to3(k.neckTop, z)).normalize().lerp(spine, 0.5).normalize();
  ball(t.head, sh.clone().addScaledVector(hd, 0.215 * s), 0.118 * s);
  const limbs: [Toon["armN"], V2, V2, V2, number][] = [
    [t.armN, k.sho[0], k.elbows[0], k.hands[0], 0.1],
    [t.armF, k.sho[1], k.elbows[1], k.hands[1], -0.1],
    [t.legN, k.hips[0], k.knees[0], k.feet[0], 0.07],
    [t.legF, k.hips[1], k.knees[1], k.feet[1], -0.07],
  ];
  limbs.forEach(([L, a2, b2, c2, dz], i) => {
    const r = i < 2 ? rl * 0.9 : rl;
    const a = to3(a2, z + dz * s);
    const b = to3(b2, z + dz * s);
    const c = to3(c2, z + dz * s);
    seg(L.a, a, b, r);
    seg(L.b, b, c, r);
    ball(L.j0, a, r);
    ball(L.j1, b, r);
    ball(L.j2, c, r);
  });
}

// ---------- rock slab with a jagged gap face ----------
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
  // a few sharp ledges
  return n + Math.max(0, vnoise(y * 0.9, z * 0.4 + 3) - 0.4) * 1.4;
}
function slab(x0: number, x1: number, jagX: number, mats: THREE.Material[]) {
  const w = x1 - x0;
  const h = 16;
  const d = 22;
  const geo = new THREE.BoxGeometry(w, h, d, 3, 110, 160);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const faceX = jagX > x0 + w / 2 ? w / 2 : -w / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (Math.abs(x - faceX) < 1e-4) {
      const yy = y + h / 2; // 0 at bottom … h at the top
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

export type Stage = ReturnType<typeof buildStage>;
export function buildStage(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, W: number, H: number, gapL: number, gapR: number) {
  gl.toneMapping = THREE.NoToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const bg = new THREE.Color("#262628");
  scene.background = bg;
  scene.fog = new THREE.Fog(bg, 30, 80);
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  camera.near = 0.1;
  camera.far = 200;
  camera.fov = FOV;
  camera.aspect = W / H;
  camera.updateProjectionMatrix();

  // materials
  const top = new THREE.MeshStandardMaterial({ color: "#5B5B5E", roughness: 0.9, metalness: 0 });
  const rock = new THREE.MeshStandardMaterial({ color: "#242426", roughness: 0.95, metalness: 0 });
  const front = new THREE.MeshStandardMaterial({ color: "#3A3A3D", roughness: 0.9 });
  const mats = [rock, rock, top, rock, front, rock];
  scene.add(slab(-40, gapL, gapL, mats));
  scene.add(slab(gapR, 60, gapR, mats));

  // cyclorama wall far behind, catches a soft halo
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(140, 50), new THREE.MeshStandardMaterial({ color: "#2E2E31", roughness: 1 }));
  wall.position.set(5, 10, -14);
  wall.receiveShadow = true;
  scene.add(wall);

  // lights
  const key = new THREE.SpotLight("#FFF8EE", 3.2, 0, 0.5, 0.95, 0);
  key.position.set(1.5, 11, 8);
  key.target.position.set(4, 0.5, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 30;
  scene.add(key, key.target);
  const halo = new THREE.SpotLight("#ffffff", 2.4, 0, 0.5, 1, 0);
  halo.position.set(4, 5, 2);
  halo.target.position.set(4.5, 3.2, -14);
  scene.add(halo, halo.target);
  const rim = new THREE.DirectionalLight("#CFD8FF", 1.1);
  rim.position.set(-3, 5, -7);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight("#ffffff", "#2a2a2a", 1.1));

  // rigs
  const toonM = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0, emissive: c, emissiveIntensity: 0.16 });
  const W_ = toonM("#F1F1F1");
  const Y_ = toonM("#F5C214");
  const rW = makeToon(W_, W_, Y_);
  const rG = makeToon(Y_, W_, Y_);
  const ghostMats = [0.26, 0.16, 0.09].map((o) => ({
    y: new THREE.MeshBasicMaterial({ color: "#F5C214", transparent: true, opacity: o, depthWrite: false }),
    w: new THREE.MeshBasicMaterial({ color: "#F1F1F1", transparent: true, opacity: o, depthWrite: false }),
  }));
  const ghosts = ghostMats.map((m) => makeToon(m.y, m.w, m.y, false));
  scene.add(rW.g, rG.g, ...ghosts.map((r) => r.g));
  void makeRig;

  // crumpled paper balls
  const paperGeo = new THREE.IcosahedronGeometry(1, 2);
  const pp = paperGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pp.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pp, i);
    const n = 1 + Math.sin(v.x * 9 + v.y * 5) * 0.12 + Math.sin(v.y * 13 - v.z * 7) * 0.1;
    v.multiplyScalar(n);
    pp.setXYZ(i, v.x, v.y, v.z);
  }
  paperGeo.computeVertexNormals();
  const paperM = new THREE.MeshStandardMaterial({ color: "#E8E6E0", roughness: 0.95, flatShading: true });
  const papers = Array.from({ length: 6 }).map(() => {
    const m = new THREE.Mesh(paperGeo, paperM);
    m.castShadow = true;
    m.scale.setScalar(0.065);
    m.visible = false;
    scene.add(m);
    return m;
  });

  // post
  const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
  composer.addPass(new RenderPass(scene, camera));
  const dof = new DepthOfFieldEffect(camera, { focusDistance: 10, focusRange: 4, bokehScale: 2.6, resolutionScale: 0.6 });
  dof.target = new THREE.Vector3();
  composer.addPass(new EffectPass(camera, dof));
  const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.95, luminanceSmoothing: 0.1, intensity: 0.2, radius: 0.7 });
  const vignette = new VignetteEffect({ darkness: 0.5, offset: 0.35 });
  composer.addPass(new EffectPass(camera, bloom, vignette, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));
  const noiseFx = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false });
  noiseFx.blendMode.opacity.value = 0.14;
  composer.addPass(new EffectPass(camera, noiseFx));
  composer.setSize(W, H);

  return {
    update(o: {
      cam: Cam2;
      gold: Pose;
      white: Pose;
      whiteZ: number;
      ghosts: Pose[];
      papers: (V2 | null)[];
      focus: V2;
      focusRange?: number;
    }) {
      const c = camera3(o.cam, W / H);
      camera.position.copy(c.cam.position);
      camera.quaternion.copy(c.cam.quaternion);
      camera.updateMatrixWorld();
      poseToon(rG, o.gold, 0);
      poseToon(rW, o.white, o.whiteZ);
      ghosts.forEach((r, i) => poseToon(r, o.ghosts[i] ?? o.gold, 0, !!o.ghosts[i]));
      void poseRig;
      papers.forEach((m, i) => {
        const p = o.papers[i];
        m.visible = !!p;
        if (p) {
          m.position.copy(to3(p, o.whiteZ + 0.35 - (i % 3) * 0.12));
          m.rotation.set(i * 1.3 + p[1] * 0.02, i * 0.7, p[0] * 0.03);
        }
      });
      dof.target!.copy(to3(o.focus, 0));
      dof.cocMaterial.focusRange = o.focusRange ?? 4;
    },
    render() {
      composer.render();
    },
  };
}
