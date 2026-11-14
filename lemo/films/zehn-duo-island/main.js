// ذهن‌آباد · «نصفِ راه» — Low-poly Isometric Island (Lemo-Opuscar style), vertical 1080×1920, 24 fps, 22.5 s.
// Two islands across water; each step onto open water raises a hex tile with a note (his low, hers high); the last tile rises
// only when they hold hands. Engine pieces (post.js, sea.js) adapted from the library's lowpoly-island demo (MIT).
import * as THREE from 'three';
import { clamp, seg, ss, eio, eo, ei, lerp, hash, monotone } from '/core/lib.js';
import { makePost } from './post.js';
import { makeSea } from './sea.js';
import { makeFigure, poseFigure, STAND, walk, mix } from './rig.js';

const W = 1080, H = 1920, QS = new URLSearchParams(location.search);
const SSAA = +(QS.get('ssaa') ?? 1.5);
const BEAT = .625, b = n => n * BEAT, DUR = 22.5;
const DEG = Math.PI / 180, SQ3 = Math.sqrt(3);
const hx = (q, r = 0) => [SQ3 * (q + r / 2), 1.5 * r];

// —— timeline (seconds) ——
export const T = {
  gStop: 2.75, q: [3.0, 5.0], bTile3: b(9), gTile3: b(11), bTile2: b(13), gTile2: b(15), bTile1: b(16), gTile1: b(16.5),
  reach0: b(19), meet: b(20.5), mid: b(22), stepIn: b(23), hop: b(24.5), bloom0: b(25), title: b(28), end: DUR,
};

// —— renderer / post ——
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-5, 5, 9, -9, 1, 1600);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SSAA, aoRadius: .55, aoScale: 1.4, aoThickness: 1 });
post.bloom.strength = .24; post.bloom.threshold = .95; post.bloom.radius = .5;
const sea = makeSea(scene);

const hemi = new THREE.HemisphereLight('#eef6fb', '#c6b89c', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff6e8', 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
scene.add(sun, sun.target);

// —— materials / palette ——
const MC = new Map();
const mat = (hex, o = {}) => { const k = hex + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: hex, flatShading: true, roughness: .88, metalness: 0, ...o })); return MC.get(k); };
const jit = (hex, a) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s, clamp(h.l * (1 + a))); return '#' + c.getHexString(); };
const PAL = { sandTop: '#f3dfab', sandSide: '#e2c68e', grass: '#93c96c', grass2: '#7fbd62', earth: '#c99c6e', her: '#f6cfc4', herSide: '#e3ab9c', his: '#f5e2a3', hisSide: '#dcc27c', mid: '#fbf3e6', midSide: '#d9d0bf', trunk: '#8a5a3c', leaf: ['#7fc36a', '#9ad06f', '#6fb35e'], pine: ['#3f8a5a', '#4f9c63'] };
const M = (g, m, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };

function hexPrism(h, top, side, y0 = -2.6) {
  const g = new THREE.Group(), bt = h - .1;
  const body = M(new THREE.CylinderGeometry(.985, .985, bt - y0, 6, 1), mat(side)); body.position.y = (bt + y0) / 2; g.add(body);
  const cap = M(new THREE.CylinderGeometry(1, 1, .16, 6, 1), mat(top)); cap.position.y = h - .08; g.add(cap);
  return g;
}

// —— tiles: two islands, their paths, the bridge ——
const TILES = [];
const addTile = (q, r, h, top, side, t0 = -1, who = null, note = null) => { const [x, z] = hx(q, r); const j = (hash(q * 17 + r * 31) - .5) * .08;
  const g = hexPrism(h, jit(top, j), jit(side, j * .7)); g.position.set(x, 0, z); scene.add(g);
  const foam = new THREE.Mesh(new THREE.RingGeometry(.99, 1.12, 6, 1, Math.PI / 6), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .18, depthWrite: false }));
  foam.rotation.x = -Math.PI / 2; foam.position.set(x, .07, z); scene.add(foam);
  const T0 = { q, r, x, z, h, g, foam, t0, who, note }; TILES.push(T0); return T0; };
const ISL = { g: [-8, 0], b: [8, 0] };
for (const [who, [cq, cr]] of Object.entries(ISL)) {
  for (const [dq, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]]) {
    const centre = dq === 0 && dr === 0;
    addTile(cq + dq, cr + dr, centre ? .82 : .62 + hash(dq * 3 + dr * 7 + cq) * .14, centre ? PAL.grass2 : PAL.grass, PAL.earth);
  }
}
// her path (rises under her walk in the opening), his path (already there)
const HER_PATH = [[-6, b(1), 74], [-5, b(2), 76], [-4, b(3), 78]];
HER_PATH.forEach(([q, t0, n]) => addTile(q, 0, .42, PAL.her, PAL.herSide, t0, 'g', n));
[[-7, 0], [6, 0], [5, 0], [4, 0]].forEach(([q]) => q > 0 ? addTile(q, 0, .42, PAL.his, PAL.hisSide) : null);
// the bridge, call and answer: his low (marimba), hers high (kalimba)
const BRIDGE = [[3, T.bTile3, 'b', 57], [-3, T.gTile3, 'g', 81], [2, T.bTile2, 'b', 59], [-2, T.gTile2, 'g', 83], [1, T.bTile1, 'b', 62], [-1, T.gTile1, 'g', 86]];
BRIDGE.forEach(([q, t0, who, n]) => addTile(q, 0, .42, who === 'g' ? PAL.her : PAL.his, who === 'g' ? PAL.herSide : PAL.hisSide, t0, who, n));
const MID = addTile(0, 0, .46, PAL.mid, PAL.midSide, T.mid, 'both', 62);

// rise: 0.5 s cubic up from below the sea, then a damped overshoot (event time = settle time)
function tileY(tl, t) {
  if (tl.t0 < 0) return 0;
  const s = t - tl.t0;
  if (s < -.5) return -4;
  if (s < 0) { const u = (s + .5) / .5; return lerp(-tl.h - .9, 0, 1 - Math.pow(1 - u, 3)); }
  return Math.sin(13 * s) * Math.exp(-7 * s) * .18;
}
function groundAt(x) {   // top of the tile under x on row r=0 (with its animation)
  const q = Math.round(x / SQ3), tl = TILES.find(k => k.r === 0 && k.q === q);
  return tl ? tl.h + tileY(tl, CUR_T) : -.2;
}
let CUR_T = 0;

// splash rings + droplets
const SPL = TILES.filter(k => k.t0 >= 0).map(tl => {
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.05, 6, 1, Math.PI / 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(tl.x, .1, tl.z); scene.add(ring);
  const drops = Array.from({ length: tl.who === 'both' ? 22 : 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0, depthWrite: false })); scene.add(m);
    return { m, a: hash(i * 7 + tl.q) * Math.PI * 2, v: 1.8 + hash(i * 3 + tl.q * 5) * 2.2, up: 2.5 + hash(i + tl.q * 11) * 2.5 }; });
  return { tl, ring, drops };
});
function splashes(t) {
  for (const S of SPL) {
    const s = t - (S.tl.t0 - .12), big = S.tl.who === 'both' ? 1.5 : 1;
    const on = s >= 0 && s < 1.1;
    S.ring.visible = on; if (on) { const k = 1 + eo(clamp(s / .8)) * .9 * big; S.ring.scale.set(k, k, 1); S.ring.material.opacity = .75 * (1 - clamp(s / .9)); }
    for (const d of S.drops) {
      const vis = s >= 0 && s < .75; d.m.visible = vis; if (!vis) continue;
      d.m.position.set(S.tl.x + Math.cos(d.a) * (.9 + d.v * s * .55 * big), .1 + d.up * s * big - 9.8 * s * s, S.tl.z + Math.sin(d.a) * (.9 + d.v * s * .55 * big));
      d.m.material.opacity = .85 * (1 - clamp(s / .75));
    }
  }
}

// —— props: trees and lanterns, some there from the start, the rest bloom at the end (one per eighth) ——
function makeTree(kind, s) {
  const g = new THREE.Group();
  if (kind === 'pine') {
    const tr = M(new THREE.CylinderGeometry(.06, .08, .3, 5), mat(PAL.trunk)); tr.position.y = .15; g.add(tr);
    const c1 = M(new THREE.ConeGeometry(.36, .62, 6), mat(PAL.pine[0])); c1.position.y = .55; g.add(c1);
    const c2 = M(new THREE.ConeGeometry(.26, .5, 6), mat(PAL.pine[1])); c2.position.y = .92; c2.rotation.y = .5; g.add(c2);
  } else if (kind === 'lamp') {
    const p = M(new THREE.CylinderGeometry(.03, .04, .8, 5), mat('#5b5e6b')); p.position.y = .4; g.add(p);
    const l = M(new THREE.BoxGeometry(.14, .16, .14), new THREE.MeshStandardMaterial({ color: '#ffe6a8', emissive: '#ffc676', emissiveIntensity: 1.6, flatShading: true }), false); l.position.y = .86; g.add(l);
    const c = M(new THREE.ConeGeometry(.12, .1, 4), mat('#5b5e6b')); c.position.y = .99; c.rotation.y = Math.PI / 4; g.add(c);
  } else if (kind === 'flower') {
    for (let k = 0; k < 3; k++) { const f = M(new THREE.IcosahedronGeometry(.07, 0), mat(['#f2869c', '#f7df8f', '#fbf3e6'][k])); f.position.set((k - 1) * .13, .08, (hash(k + s * 9) - .5) * .16); g.add(f); }
  } else {
    const tr = M(new THREE.CylinderGeometry(.06, .08, .34, 5), mat(PAL.trunk)); tr.position.y = .17; g.add(tr);
    const c = M(new THREE.IcosahedronGeometry(.36, 0), mat(PAL.leaf[Math.floor(s * 3) % 3])); c.position.y = .6; c.rotation.set(s * 3, s * 5, 0); g.add(c);
  }
  return g;
}
const PROPS = [];
const prop = (kind, x, z, y, t0, note = null) => { const g = makeTree(kind, hash(x * 3 + z)); g.position.set(x, y, z); g.rotation.y = hash(x + z * 7) * 6; scene.add(g); PROPS.push({ g, t0, note, kind }); };
// at the start: one pine each
const at = (q, r, dx = 0, dz = 0) => { const [x, z] = hx(q, r); return [x + dx, z + dz]; };
prop('pine', ...at(-8, 0, -.3, -.35), .82, -1); prop('pine', ...at(8, 0, .3, .35), .82, -1);
// bloom list: alternate islands, notes climbing the pentatonic cascade and resolving on D
const BL = [
  ['round', ...at(-9, 1, .1, .1)], ['round', ...at(9, -1, -.1, -.1)], ['flower', ...at(-8, 1, .2, -.1)], ['flower', ...at(8, -1, -.2, .1)], ['lamp', ...at(-7, 0, -.2, -.6)], ['lamp', ...at(7, 0, .2, -.6)],
  ['round', ...at(-8, -1, -.1, .1)], ['pine', ...at(8, 1, .1, -.1)], ['flower', ...at(-9, 0, .1, .3)], ['flower', ...at(9, 0, -.1, .3)], ['lamp', ...at(0, 0, .15, -.62)], ['round', ...at(-7, -1, 0, .2)],
];
const CASCADE = [74, 76, 78, 81, 83, 86, 83, 81, 78, 81, 74, 86];
BL.forEach(([k, x, z], i) => { const tl = TILES.find(t => Math.abs(t.x - x) < 1 && Math.abs(t.z - z) < 1); prop(k, x, z, tl ? tl.h : .46, T.bloom0 + i * BEAT / 2, CASCADE[i]); });
function pops(t) {
  for (const P of PROPS) {
    if (P.t0 < 0) { P.g.scale.setScalar(1); P.g.visible = true; continue; }
    const s = t - P.t0; P.g.visible = s >= 0; if (s < 0) continue;
    P.g.scale.setScalar(Math.max(.001, 1 - Math.exp(-9 * s) * Math.cos(17 * s)));
  }
}

// —— characters ——
const GIRL = makeFigure({ limb: '#ee7d96', body: '#fbf3e6', hair: '#c94466', skirt: '#ee7d96', scale: .9 });
const BOY = makeFigure({ limb: '#f2c14e', body: '#fbf3e6', scale: 1 });
scene.add(GIRL.g, BOY.g);
BOY.g.rotation.y = Math.PI;   // faces −x (toward her)

// moves: [t0, t1, x0, x1] eased; walking phase from the travelled distance
const G_MOVES = [[0, 2.85, -12.6, -7.25, 'lin-out'], [7.1, 8.0, -7.25, -5.5], [9.5, 10.3, -5.5, -3.75], [10.45, 11.4, -3.75, -.92], [T.stepIn, T.stepIn + .55, -.92, -.36]];
const B_MOVES = [[5.75, 6.6, 7.25, 5.5], [8.25, 9.1, 5.5, 3.75], [10.1, 11.1, 3.75, .92], [T.stepIn + .05, T.stepIn + .6, .92, .36]];
function track(moves, x00, t) {
  let x = x00, speed = 0;
  for (const [a, c, x0, x1, kind] of moves) {
    if (t < a) break;
    const u = clamp((t - a) / (c - a));
    const e = kind === 'lin-out' ? (u < .8 ? u / .8 * .9 : .9 + eo((u - .8) / .2) * .1) : eio(u);
    x = lerp(x0, x1, e);
    if (t <= c) { const du = 1e-3, e2 = kind === 'lin-out' ? (u + du < .8 ? (u + du) / .8 * .9 : .9 + eo(Math.min(1, (u + du - .8) / .2)) * .1) : eio(Math.min(1, u + du)); speed = Math.abs((e2 - e) * (x1 - x0) / (du * (c - a))); }
  }
  return { x, speed };
}
const gX = t => track(G_MOVES, -12.6, t), bX = t => track(B_MOVES, 7.25, t);
const dist = (moves, x00, t) => { let d = 0; for (const [a, c, x0, x1] of moves) { if (t < a) break; d += Math.abs(track([[a, c, x0, x1]], x0, Math.min(t, c)).x - x0); } return d; };

// her hop of joy and the ponytail / skirt dynamics (deterministic: simulated from 0 on a fixed step, cached)
const hopY = t => { const s = (t - T.hop) / .5; return s > 0 && s < 1 ? Math.sin(Math.PI * s) * .38 : 0; };
const SIM = [{ th: .5, w: 0 }], SIM_DT = 1 / 240;
function girlHead(t) { const p = gX(t); return [p.x, groundAt(p.x) + hopY(t) + 1.35]; }
function hairAt(t) {
  const n = Math.floor(t / SIM_DT);
  while (SIM.length <= n) {
    const i = SIM.length, tt = i * SIM_DT, { th, w } = SIM[i - 1];
    const sv = CUR_T; CUR_T = tt; const a = girlHead(tt - SIM_DT), c = girlHead(tt), d = girlHead(tt + SIM_DT); CUR_T = sv;
    const ax = (d[0] - 2 * c[0] + a[0]) / (SIM_DT * SIM_DT), ay = (d[1] - 2 * c[1] + a[1]) / (SIM_DT * SIM_DT);
    const L = .22, g = 9.8;
    const acc = -(g + ay) / L * Math.sin(th) + (clamp(ax, -60, 60) / L) * Math.cos(th) - 3.4 * w - 12 * (th - .5);
    const w2 = w + acc * SIM_DT; SIM.push({ th: clamp(th + w2 * SIM_DT, -.3, 2.2), w: w2 });
  }
  return SIM[n];
}

function poseChars(t) {
  const gp = gX(t), bp = bX(t);
  const gk = clamp(gp.speed / 1.8), bk = clamp(bp.speed / 1.8);
  // girl
  let GP = mix(STAND, walk(dist(G_MOVES, -12.6, t) / .6 * Math.PI, .08), gk);
  if (t > T.gStop - .2 && t < T.gTile3) {   // the stop at the edge: she leans, looks down at the water, then straightens
    const k = ss(seg(t, T.gStop - .1, T.gStop + .35)) * (1 - ss(seg(t, 4.6, 5.4)));
    GP = mix(GP, { lean: .3, tilt: .55, thigh: [.02, -.08], knee: [.04, .12], arm: [-.3, .2], elbow: [.6, .4] }, k);
    const look = ss(seg(t, 4.4, 5.2)) * (1 - ss(seg(t, 6.9, 7.2)));   // she sees him: head up
    GP = mix(GP, { ...STAND, tilt: -.12, arm: [.1, -.05], elbow: [1.5, 1.4] }, look);
  }
  if (t > T.gTile1 + .8) {
    const k = ss(seg(t, 11.4, 12.0)), lean = lerp(0, .28, ss(seg(t, T.reach0, T.meet))) * (1 - ss(seg(t, T.mid, T.stepIn + .5)));
    GP = mix(GP, { ...STAND, lean, tilt: -.05 - .1 * k }, k);
  }
  if (t > T.hop - .2 && t < T.hop + .7) {
    const s = (t - T.hop) / .5, crouch = ss(seg(t, T.hop - .2, T.hop)) * (1 - ss(seg(t, T.hop, T.hop + .08))) + ss(seg(t, T.hop + .45, T.hop + .55)) * (1 - ss(seg(t, T.hop + .55, T.hop + .7)));
    GP = mix(GP, { lean: .25, tilt: .1, thigh: [.8, .5], knee: [1.5, 1.2], arm: [-.4, -.3], elbow: [.4, .4] }, crouch * .6);
    if (s > 0 && s < 1) GP = mix(GP, { lean: -.08, tilt: -.35, thigh: [.3, .1], knee: [1.0, 1.3], arm: [.2, 2.8], elbow: [.4, .2] }, Math.sin(Math.PI * s));
  }
  // boy
  let BP = mix(STAND, walk(dist(B_MOVES, 7.25, t) / .66 * Math.PI, .07), bk);
  if (t > 4.9 && t < T.bTile3 + .2) {   // anticipation before his first step: looks down at the water, a small dip
    const k = ss(seg(t, 4.9, 5.25)) * (1 - ss(seg(t, 5.55, 5.8)));
    BP = mix(BP, { lean: .22, tilt: .4, thigh: [.35, .2], knee: [.55, .45], arm: [-.25, -.2], elbow: [.3, .3] }, k);
  }
  if (t > T.bTile1 + 1.0) {
    const k = ss(seg(t, 11.1, 11.7)), lean = lerp(0, .3, ss(seg(t, T.reach0, T.meet))) * (1 - ss(seg(t, T.mid, T.stepIn + .5)));
    BP = mix(BP, { ...STAND, lean, tilt: -.05 }, k);
    if (t > T.hop) BP = mix(BP, { ...STAND, tilt: -.25, lean: -.05 }, ss(seg(t, T.hop, T.hop + .4)));
  }
  const gy = groundAt(gp.x) + hopY(t), by = groundAt(bp.x);
  GIRL.g.position.set(gp.x, gy, 0); BOY.g.position.set(bp.x, by, 0);
  GIRL.g.updateMatrixWorld(); BOY.g.updateMatrixWorld();
  // hands: the grip point between them (world), each reaching with the hand on the camera side (her right, his left)
  const grip = ss(seg(t, T.reach0 + .2, T.meet));
  let reachG = null, reachB = null, stretch = 1;
  if (grip > 0) {
    const hy = Math.max(gy, by) + 1.0 - .1 * ss(seg(t, T.stepIn, T.stepIn + .5)) + hopY(t) * .5;
    const W0 = new THREE.Vector3((gp.x + bp.x) / 2, hy, .16);
    const rest = (F, i) => { const o = poseFigure(F, F === GIRL ? GP : BP, {}); return F.g.localToWorld(o.hands[i].clone()); };
    const gH = rest(GIRL, 0), bH = rest(BOY, 1);
    const tg = gH.clone().lerp(W0, grip), tb = bH.clone().lerp(W0, grip);
    reachG = [GIRL.g.worldToLocal(tg), null]; reachB = [null, BOY.g.worldToLocal(tb)];
    stretch = 1 + .14 * grip * (1 - ss(seg(t, T.stepIn, T.stepIn + .5)));
  }
  const air = clamp(Math.abs(hopY(t + .02) - hopY(t)) / .02 / 1.5);
  const hs = hairAt(t);
  const og = poseFigure(GIRL, GP, { reach: reachG, stretch, hairTh: hs.th, hairW: hs.w, air });
  poseFigure(BOY, BP, { reach: reachB, stretch });
  return { gp, bp, gHead: GIRL.g.localToWorld(og.headC.clone()) };
}

// —— sky keyframes (zenith, horizon, deep, shallow, sun, sunI, hemi sky, hemi ground, hemiI, sun elevation, azimuth) ——
const C = h => new THREE.Color(h);
const SKY = [
  [0, '#88c8e8', '#eaf5f2', '#38a5bc', '#86e2d4', '#fff6e8', 2.6, '#eef6fb', '#c6b89c', 1.1, 42, -40],
  [12.5, '#8cc3e6', '#f1efe6', '#3ba0b8', '#8ae0d2', '#fff1dc', 2.6, '#f1f4f6', '#cbb79a', 1.08, 36, -30],
  [17.5, '#94a9da', '#ffd9b4', '#4a92b0', '#a2e0cf', '#ffd09a', 2.5, '#f6ece6', '#c9ae92', 1.0, 22, -20],
  [DUR, '#8f9bd2', '#ffc9a0', '#4c8aaa', '#a6dcc8', '#ffc488', 2.4, '#f5e6e0', '#c5a88e', .98, 18, -16],
].map(k => ({ t: k[0], zen: C(k[1]), hor: C(k[2]), deep: C(k[3]), shal: C(k[4]), sun: C(k[5]), sunI: k[6], hs: C(k[7]), hg: C(k[8]), hI: k[9], el: k[10], az: k[11] }));
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1].t) i++;
  const a = SKY[i], c = SKY[i + 1], u = ss(seg(t, a.t, c.t)), o = {};
  for (const k of ['zen', 'hor', 'deep', 'shal', 'sun', 'hs', 'hg']) o[k] = a[k].clone().lerp(c[k], u);
  for (const k of ['sunI', 'hI', 'el', 'az']) o[k] = lerp(a[k], c[k], u);
  return o;
}

// —— camera (orthographic; frustum height = zoom) ——
let CAM = {};
function cam(t, P) {
  let tg = [0, .6, 0], az = -60, el = 34, fh = 12, hzA = .1, hzB = .52, tiltB = .3;
  if (t < 2.6) {   // 1 · trailing her: the path rises ahead
    tg = [P.gp.x + .8, 1.35, 0]; az = lerp(-14, -22, t / 2.6); el = 27; fh = 4.3;
  } else if (t < b(8)) {   // 2 · the stop, then a pure zoom out + turn that finds him across the water
    const u = eio(seg(t, 2.9, b(8))), k = eio(seg(t, 3.4, b(8)));
    tg = [lerp(P.gp.x + .7, 0, k), lerp(1.35, .5, k), 0]; az = lerp(-22, -72, k); el = lerp(27, 36, k); fh = lerp(4.3, 18.5, Math.pow(u, 1.3));
  } else if (t < b(11)) {   // 3 · close on his first step (cut on the beat)
    const u = seg(t, b(8), b(11));
    tg = [lerp(6.3, 5.6, u), .95, 0]; az = lerp(-48, -54, u); el = 26; fh = lerp(4.6, 4.1, u); tiltB = .26;
  } else if (t < b(16)) {   // 4 · wide: the duet reads as shape
    const u = seg(t, b(11), b(16));
    tg = [0, .5, 0]; az = lerp(-64, -58, u); el = 35; fh = lerp(15, 14, u);
  } else if (t < b(18)) {   // 5 · lateral truck along the bridge while it accelerates
    const u = eio(seg(t, b(16), b(18)));
    tg = [lerp(-2.4, 1.2, u), .8, 0]; az = -72; el = 30; fh = 7.5;
  } else if (t < b(25)) {   // 6–7 · side two-shot over the last gap, slow push; low angle for the rise
    const u = seg(t, b(18), b(25));
    tg = [0, lerp(1.2, 1.1, u), 0]; az = lerp(-50, -40, u); el = lerp(19, 14, eio(u)); fh = lerp(4.5, 3.9, eio(seg(t, b(18), b(22)))); tiltB = .32; hzA = .02; hzB = .42;
  } else {   // 8 · the world: zoom out and up, golden light
    const u = eio(seg(t, b(25), b(33)));
    tg = [lerp(0, 6.8, u), lerp(1.1, .2, u), lerp(0, -1.45, u)]; az = lerp(-40, -78, u); el = lerp(14, 44, u); fh = lerp(3.9, 34, Math.pow(u, 1.15)); hzA = lerp(.02, .1, u); hzB = lerp(.42, .52, u);
  }
  const D = Math.max(300, fh * 3), ce = Math.cos(el * DEG);
  camera.position.set(tg[0] + D * ce * Math.sin(az * DEG), tg[1] + D * Math.sin(el * DEG), tg[2] + D * ce * Math.cos(az * DEG));
  camera.up.set(0, 1, 0); camera.lookAt(tg[0], tg[1], tg[2]);
  const fw = fh * W / H; camera.left = -fw / 2; camera.right = fw / 2; camera.top = fh / 2; camera.bottom = -fh / 2; camera.near = 1; camera.far = D + fh * 5 + 800; camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const cot = 1 / Math.tan(el * DEG);
  post.comp.camDist.value = D; post.comp.hz0.value = hzA * fh * cot; post.comp.hz1.value = hzB * fh * cot;
  post.tilt.fy.value = .5; post.tilt.band.value = tiltB;
  CAM = { tg, az, el, fh };
}
const toScreen = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };

// —— 2D layer: «؟», the closing line, the mark ——
const ov = document.getElementById('ov'), g = ov.getContext('2d');
function hud(t, P) {
  g.clearRect(0, 0, W, H);
  // her doubt
  const qa = ss(seg(t, T.q[0], T.q[0] + .25)) * (1 - ss(seg(t, T.q[1] - .4, T.q[1])));
  if (qa > 0) {
    const [x, y] = toScreen(P.gHead.clone().add(new THREE.Vector3(.1, .45, 0)));
    const pop = 1 + Math.exp(-9 * (t - T.q[0])) * Math.sin(17 * (t - T.q[0])) * .3;
    g.save(); g.globalAlpha = qa; g.font = `700 ${Math.round(clamp(7 / CAM.fh, .4, 1.4) * 92 * pop)}px Vazirmatn`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(20,40,70,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 3; g.fillStyle = '#ffffff'; g.fillText('؟', x, y); g.restore();
  }
  // the closing line: each word rises from under a thin water line, overshoots and settles (like a tile)
  if (t >= T.title) {
    const words = [{ txt: 'هرکدوم،', y: 330, size: 86, col: '#fffdf8', at: T.title }, { txt: 'نصفِ راه.', y: 462, size: 118, col: '#ffd36e', at: T.title + .55 }];
    g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = 'rtl';
    for (const w of words) {
      const s = t - w.at; if (s < 0) continue;
      const off = s < .3 ? 120 * Math.pow(1 - s / .3, 2) : -Math.sin((s - .3) * 14) * Math.exp(-(s - .3) * 8) * 12;
      g.save(); g.beginPath(); g.rect(0, 0, W, w.y + 24); g.clip();
      g.font = `${w.size > 100 ? 900 : 600} ${w.size}px Vazirmatn`;
      g.shadowColor = 'rgba(20,40,80,.45)'; g.shadowBlur = 22; g.shadowOffsetY = 5; g.fillStyle = w.col; g.fillText(w.txt, W / 2, w.y + off); g.restore();
    }
    const wl = ss(seg(t, T.title, T.title + .8)); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(W / 2 - 250 * wl, 502); g.lineTo(W / 2 + 250 * wl, 502); g.stroke();
    g.restore();
  }
  // mark
  const ma = .3 + .55 * ss(seg(t, T.title + 1, T.title + 2));
  g.save(); g.globalAlpha = ma; g.translate(W - 150, 1772);
  g.strokeStyle = '#ffd36e'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-20, -8); g.lineTo(0, -28); g.lineTo(20, -8); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -12); g.lineTo(-14, 9); g.lineTo(14, 9); g.lineTo(14, -12); g.stroke();
  g.font = '700 28px Vazirmatn'; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.direction = 'rtl'; g.shadowColor = 'rgba(20,40,80,.4)'; g.shadowBlur = 10; g.fillText('ذهن‌آباد', 0, 52);
  g.restore();
}

// —— render ——
function render(t) {
  CUR_T = t;
  const sk = skyAt(t);
  for (const tl of TILES) { const y = tileY(tl, t); tl.g.visible = y > -3.9; tl.g.position.y = y; tl.foam.visible = tl.g.visible && y > -.3; }
  splashes(t); pops(t);
  const P = poseChars(t);
  cam(t, P);
  sea.U.uTime.value = t; sea.U.uAmp.value = 1; sea.U.uDeep.value.copy(sk.deep); sea.U.uShal.value.copy(sk.shal); sea.U.uFoam.value.set('#ffffff');
  sea.drawShallow(TILES.map(tl => [tl.x, tl.z, 2.1, tl.t0 < 0 ? 1 : clamp((t - tl.t0 + .4) / .9)]));
  hemi.color.copy(sk.hs); hemi.groundColor.copy(sk.hg); hemi.intensity = sk.hI;
  const se = sk.el * DEG, sa = sk.az * DEG;
  sun.color.copy(sk.sun); sun.intensity = sk.sunI; sun.target.position.set(0, 0, 0);
  sun.position.set(Math.cos(se) * Math.sin(sa) * 70, Math.sin(se) * 70, Math.cos(se) * Math.cos(sa) * 70);
  post.comp.zen.value.copy(sk.zen); post.comp.hor.value.copy(sk.hor); post.comp.stars.value = 0; post.comp.time.value = t;
  const gd = post.grade; gd.sat.value = 1.06; gd.contrast.value = .07; gd.lift.value.setRGB(.018, .016, .024); gd.vig.value = .16;
  { const f = new THREE.Vector3(); camera.getWorldDirection(f); const fl = Math.hypot(f.x, f.z) || 1; sea.U.uFwd.value.set(f.x / fl, f.z / fl); sea.U.uTgt.value.set(CAM.tg[0], CAM.tg[2]); sea.U.uSpanF.value = CAM.fh / Math.tan(CAM.el * DEG) * .5; sea.U.uNight.value = 0; }
  post.composer.render();
  hud(t, P);
}

// —— events for the score and the mix ——
function events() {
  const ev = [];
  TILES.filter(k => k.t0 >= 0).forEach(k => ev.push({ t: +k.t0.toFixed(4), type: 'rise', who: k.who, note: k.note, big: k.who === 'both' ? 1 : 0 }));
  PROPS.filter(p => p.t0 >= 0).forEach(p => ev.push({ t: +p.t0.toFixed(4), type: 'pop', kind: p.kind, note: p.note }));
  // footsteps: one per half walking cycle, while moving
  for (const [who, moves, x0, cyc] of [['g', G_MOVES, -12.6, .6], ['b', B_MOVES, 7.25, .66]]) {
    let last = 0;
    for (let t = 0; t < DUR; t += 1 / 96) { const n = Math.floor(dist(moves, x0, t) / cyc + .5); if (n > last) { ev.push({ t: +t.toFixed(4), type: 'step', who }); last = n; } }
  }
  ev.push({ t: T.q[0], type: 'q' }, { t: T.meet, type: 'grip' }, { t: T.hop, type: 'hop' }, { t: T.hop + .5, type: 'land' }, { t: T.title, type: 'title' }, { t: T.title + .55, type: 'title2' });
  ev.push({ t: 4.95, type: 'antic' });
  for (const k of Object.keys(T)) if (!Array.isArray(T[k])) ev.push({ t: T[k], type: 'cue', name: k });
  return ev.sort((a, c) => a.t - c.t);
}

window.render = render; window.DUR = DUR; window.EV = events();
window.TEXTS = t => t >= T.title ? [{ id: 'l1', text: 'هرکدوم،', x0: 300, y0: 250, x1: 780, y1: 350 }, { id: 'l2', text: 'نصفِ راه.', x0: 240, y0: 350, x1: 840, y1: 480 }] : [];
await Promise.all(['600 86px Vazirmatn', '900 118px Vazirmatn', '700 92px Vazirmatn', '700 28px Vazirmatn'].map(f => document.fonts.load(f, 'هرکدوم')));
render(parseFloat(QS.get('t') ?? '0'));
window.READY = true;
