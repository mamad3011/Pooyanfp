// Faceted stick people for the low-poly world: 6-sided tube limbs, icosahedron head and joints, flat shading.
// Poses are sagittal angles (as the Zehnabad fk rig): lean, tilt (head), thigh/knee/arm/elbow per side [near(right), far(left)].
// Local frame: +x forward, +y up, +z the figure's right. The group's rotation.y turns it to face its heading.
import * as THREE from 'three';
import { lerp, clamp } from '/core/lib.js';

const UP = new THREE.Vector3(0, 1, 0);
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .82, metalness: 0, ...o });

export const DIM = { leg: .42, torso: .52, neck: .07, head: .15, arm1: .36, arm2: .34, hipW: .085, shW: .15 };

export function makeFigure({ limb, body, hair = null, skirt = null, scale = 1 }) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const tube = new THREE.CylinderGeometry(1, 1, 1, 6, 1, false);
  const taper = new THREE.CylinderGeometry(.55, 1, 1, 6, 1, false);
  const ico = new THREE.IcosahedronGeometry(1, 1);
  const ico0 = new THREE.IcosahedronGeometry(1, 0);
  const mk = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; inner.add(x); return x; };
  const mL = M(limb), mB = M(body);
  const limbSet = () => ({ a: mk(tube, mL), b: mk(tube, mL), j0: mk(ico0, mL), j1: mk(ico0, mL), j2: mk(ico0, mL) });
  const F = {
    g, inner, scale,
    head: mk(ico, mB), torso: mk(tube, mB), tTop: mk(ico0, mB), tBot: mk(ico0, mB), stripe: mk(tube, mL),
    arm: [limbSet(), limbSet()], leg: [limbSet(), limbSet()],
    hair: hair ? { tie: mk(ico0, M(hair)), s1: mk(taper, M(hair)), s2: mk(taper, M(hair)), tip: mk(ico0, M(hair)) } : null,
    skirt: skirt ? mk(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), M(skirt, { side: THREE.DoubleSide })) : null,
  };
  return F;
}

function seg(m, a, b, r) {
  const d = new THREE.Vector3().subVectors(a, b), len = Math.max(d.length(), 1e-4);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.scale.set(r, len, r);
}
function ball(m, p, r) { m.position.copy(p); m.quaternion.identity(); m.scale.set(r, r, r); }

// two-bone IK in 3D: shoulder s, target t, lengths l1 l2, pole direction (where the elbow points) → [elbow, hand]
export function ik2(s, t, l1, l2, pole) {
  const d = new THREE.Vector3().subVectors(t, s); let L = d.length();
  const maxL = (l1 + l2) * .999; if (L > maxL) { d.setLength(maxL); L = maxL; }
  L = Math.max(L, Math.abs(l1 - l2) + 1e-3);
  const dir = d.clone().normalize();
  const a = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const e = s.clone().addScaledVector(dir, a).addScaledVector(p, h);
  return [e, s.clone().add(d)];
}

// pose in the figure's local frame. P: { lean, tilt, thigh:[n,f], knee:[n,f], arm:[n,f], elbow:[n,f], spread?:[n,f] }
// opt.hipY: hip height above the feet's ground (null = feet on the ground); opt.reach: [null|Vector3 local, null|Vector3 local]
export function poseFigure(F, P, opt = {}) {
  const s = F.scale, D = DIM;
  const v = (ang, L) => new THREE.Vector3(Math.sin(ang) * L, -Math.cos(ang) * L, 0);
  const legL = D.leg * s;
  const footsAt = hy => [0, 1].map(i => {
    const hp = new THREE.Vector3(0, hy, (i ? -1 : 1) * D.hipW * s);
    const k = hp.clone().add(v(P.thigh[i], legL)), sa = P.thigh[i] - P.knee[i];
    return { hp, k, f: k.clone().add(v(sa, legL)) };
  });
  let hy = opt.hipY;
  if (hy == null) { const pr = footsAt(0); hy = -Math.min(pr[0].f.y, pr[1].f.y) + (opt.lift || 0); }
  const legs = footsAt(hy);
  const hip = new THREE.Vector3(0, hy, 0);
  const sp = new THREE.Vector3(Math.sin(P.lean), Math.cos(P.lean), 0);
  const sh = hip.clone().addScaledVector(sp, D.torso * s);
  const tB = hip.clone().addScaledVector(sp, .03 * s), tT = sh.clone().addScaledVector(sp, -.02 * s);
  const rt = .1 * s, rl = .055 * s;
  seg(F.torso, tT, tB, rt); ball(F.tTop, tT, rt); ball(F.tBot, tB, rt);
  // a stripe down the back in the limb colour (the two-tone torso of the Zehnabad figures)
  const back = new THREE.Vector3(-Math.cos(P.lean), Math.sin(P.lean), 0).multiplyScalar(rt * .55);
  seg(F.stripe, tT.clone().add(back), tB.clone().add(back), rt * .62);
  const ha = P.lean + (P.tilt || 0);
  const headC = sh.clone().addScaledVector(sp, D.neck * s).add(new THREE.Vector3(Math.sin(ha), Math.cos(ha), 0).multiplyScalar(D.head * s * 1.05));
  ball(F.head, headC, D.head * s);
  // arms
  const shs = [0, 1].map(i => sh.clone().add(new THREE.Vector3(0, -.015 * s, (i ? -1 : 1) * D.shW * s)));
  const hands = [];
  [0, 1].forEach(i => {
    const A = F.arm[i], S = shs[i];
    let el, hd;
    const tgt = opt.reach && opt.reach[i];
    if (tgt) {
      const st = opt.stretch || 1;
      const pole = new THREE.Vector3(-.4, -1, (i ? -1 : 1) * .8);
      [el, hd] = ik2(S, tgt, D.arm1 * s * st, D.arm2 * s * st, pole);
    } else {
      const spread = (P.spread ? P.spread[i] : .12) * (i ? -1 : 1);
      const up = v(P.arm[i], D.arm1 * s); up.z = Math.sin(spread) * D.arm1 * s;
      el = S.clone().add(up);
      const lo = v(P.arm[i] + P.elbow[i], D.arm2 * s); lo.z = Math.sin(spread * .6) * D.arm2 * s;
      hd = el.clone().add(lo);
    }
    seg(A.a, S, el, rl * .88); seg(A.b, el, hd, rl * .82); ball(A.j0, S, rl * .95); ball(A.j1, el, rl * .9); ball(A.j2, hd, rl * 1.25);
    hands.push(hd);
  });
  legs.forEach((L, i) => {
    const A = F.leg[i];
    seg(A.a, L.hp, L.k, rl); seg(A.b, L.k, L.f, rl * .92); ball(A.j0, L.hp, rl); ball(A.j1, L.k, rl * .95);
    // foot: a flattened icosahedron pointing forward
    A.j2.position.copy(L.f).add(new THREE.Vector3(.05 * s, -.025 * s, 0)); A.j2.quaternion.identity(); A.j2.scale.set(.09 * s, .04 * s, .055 * s);
  });
  // ponytail: root at the back-top of the head; th = swing angle (0 = hanging, + = flying backwards)
  if (F.hair) {
    const th = opt.hairTh ?? .5, th2 = th * 1.3 + (opt.hairW || 0) * .03;
    const root = headC.clone().add(new THREE.Vector3(-Math.cos(.95) * D.head * s, Math.sin(.95) * D.head * s, 0));
    const d1 = new THREE.Vector3(-Math.sin(th), -Math.cos(th), 0), d2 = new THREE.Vector3(-Math.sin(th2), -Math.cos(th2), 0);
    const m1 = root.clone().addScaledVector(d1, .17 * s), m2 = m1.clone().addScaledVector(d2, .15 * s);
    ball(F.hair.tie, root, .045 * s); seg(F.hair.s1, m1, root, .06 * s); seg(F.hair.s2, m2, m1, .045 * s); ball(F.hair.tip, m2, .028 * s);
  }
  if (F.skirt) {
    const air = clamp(opt.air || 0), waist = tB.clone().addScaledVector(sp, rt * .7);
    const len = .24 * s, rw = rt * 1.1, rh = rt * (2.1 + air * .7);
    const geo = F.skirt.geometry, pos = geo.attributes.position;
    if (!F.skirt.userData.base) F.skirt.userData.base = Float32Array.from(pos.array);
    const b = F.skirt.userData.base;
    for (let k = 0; k < pos.count; k++) {
      const x = b[k * 3], y = b[k * 3 + 1], z = b[k * 3 + 2], u = .5 - y, ang = Math.atan2(z, x);
      const r = lerp(rw, rh, u) * (1 + air * .1 * Math.sin(ang * 4 + u * 3) * u);
      pos.setXYZ(k, Math.cos(ang) * r, -u * len, Math.sin(ang) * r);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    F.skirt.position.copy(waist);
    const dn = sp.clone().negate().lerp(new THREE.Vector3(-Math.sin(.25 * air), -1, 0).normalize(), .5).normalize();
    F.skirt.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dn); F.skirt.scale.set(1, 1, 1);
  }
  return { hands, shs, headC, hip, hy };
}

// —— angle presets (radians), [near, far] ——
export const STAND = { lean: 0, tilt: 0, thigh: [.03, -.03], knee: [.05, .05], arm: [.05, -.03], elbow: [.15, .12] };
export function walk(p, lean = .06) {
  const leg = q => ({ t: .04 + .42 * Math.sin(q), k: .1 + .75 * Math.pow(Math.max(0, Math.cos(q + .35)), 1.4) });
  const a = leg(p), b = leg(p + Math.PI);
  return { lean: lean + Math.abs(Math.sin(p)) * .02, tilt: 0, thigh: [a.t, b.t], knee: [a.k, b.k], arm: [-.35 * Math.sin(p), -.35 * Math.sin(p + Math.PI)], elbow: [.25, .25] };
}
export function mix(a, b, t) {
  const m2 = (x, y) => [lerp(x[0], y[0], t), lerp(x[1], y[1], t)];
  return { lean: lerp(a.lean, b.lean, t), tilt: lerp(a.tilt || 0, b.tilt || 0, t), thigh: m2(a.thigh, b.thigh), knee: m2(a.knee, b.knee), arm: m2(a.arm, b.arm), elbow: m2(a.elbow, b.elbow),
    spread: m2(a.spread || [.12, .12], b.spread || [.12, .12]) };
}
