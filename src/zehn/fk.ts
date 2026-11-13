// Forward-kinematics posing for natural motion (angles → Pose). Same segment lengths as kit DIM, so skeleton() rebuilds
// exactly these joints. Angles in radians; limb angle measured from straight down, + = forward (toward `dir`).
import { FLOOR, Pose, V2, lerp } from "./kit";

const D = { torso: 74, arm: 50, leg: 58 };
export type Ang = {
  lean: number; // torso, + forward
  tilt?: number;
  thigh: [number, number]; // near, far
  knee: [number, number]; // flex ≥ 0 (shin folds back)
  arm: [number, number];
  elbow: [number, number]; // flex ≥ 0 (forearm folds forward)
};
export function mixAng(a: Ang, b: Ang, t: number): Ang {
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [lerp(x[0], y[0], t), lerp(x[1], y[1], t)];
  return { lean: lerp(a.lean, b.lean, t), tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, t), thigh: m2(a.thigh, b.thigh), knee: m2(a.knee, b.knee), arm: m2(a.arm, b.arm), elbow: m2(a.elbow, b.elbow) };
}

// Build a pose. If `ground` is true the body is lowered/raised so the lowest foot touches the floor (+ lift).
export function fkPose(x: number, hipY: number | null, A: Ang, dir = 1, s = 1.2, lift = 0, gold = false): Pose {
  const leg = D.leg * s;
  const arm = D.arm * s;
  const v = (ang: number, L: number): V2 => [Math.sin(ang) * L * dir, Math.cos(ang) * L];
  const lean = A.lean * dir;
  const build = (hy: number) => {
    const hip: V2 = [x, hy];
    const sh: V2 = [hip[0] + Math.sin(lean) * D.torso * s, hip[1] - Math.cos(lean) * D.torso * s];
    const feet = [0, 1].map((i) => {
      const hp: V2 = [hip[0] + (i ? 6 : -6) * s, hip[1]];
      const k = [hp[0] + v(A.thigh[i], leg)[0], hp[1] + v(A.thigh[i], leg)[1]] as V2;
      const sa = A.thigh[i] - A.knee[i];
      return [k[0] + v(sa, leg)[0], k[1] + v(sa, leg)[1]] as V2;
    }) as [V2, V2];
    const shs: [V2, V2] = [
      [sh[0] - 9 * s * Math.cos(lean), sh[1] - 9 * s * Math.sin(lean)],
      [sh[0] + 9 * s * Math.cos(lean), sh[1] + 9 * s * Math.sin(lean)],
    ];
    const hands = [0, 1].map((i) => {
      const e = [shs[i][0] + v(A.arm[i], arm)[0], shs[i][1] + v(A.arm[i], arm)[1]] as V2;
      const fa = A.arm[i] + A.elbow[i];
      return [e[0] + v(fa, arm)[0], e[1] + v(fa, arm)[1]] as V2;
    }) as [V2, V2];
    return { hip, feet, hands };
  };
  let hy = hipY ?? FLOOR - 2 * leg;
  if (hipY === null) {
    const probe = build(0);
    const low = Math.max(probe.feet[0][1], probe.feet[1][1]);
    hy = FLOOR - low - lift;
  }
  const b = build(hy);
  return {
    hip: b.hip,
    s,
    lean,
    tilt: (A.tilt ?? 0) * dir,
    hands: b.hands,
    feet: b.feet,
    // knee forward of the hip–foot line → sgn −dir; elbow behind the shoulder–hand line → sgn +dir
    legB: [-dir, -dir],
    armB: [dir, dir],
    gold,
  };
}

// ---------- cycles ----------
export function runAng(p: number, lean = 0.3): Ang {
  const leg = (q: number) => ({ t: 0.12 + 0.78 * Math.sin(q), k: 0.22 + 1.45 * Math.pow(Math.max(0, Math.cos(q + 0.25)), 1.2) });
  const a = leg(p);
  const b = leg(p + Math.PI);
  return {
    lean: lean + Math.sin(p * 2) * 0.02,
    tilt: -0.08,
    thigh: [a.t, b.t],
    knee: [a.k, b.k],
    arm: [-0.95 * Math.sin(p), -0.95 * Math.sin(p + Math.PI)],
    elbow: [1.45 + 0.25 * Math.sin(p), 1.45 + 0.25 * Math.sin(p + Math.PI)],
  };
}
// flight lift during the run (two short flight phases per cycle)
export const runLift = (p: number) => Math.max(0, Math.sin(p * 2 - 0.6)) * 10;

export function walkAng(p: number, lean = 0.06, heavy = 0): Ang {
  const leg = (q: number) => ({ t: 0.04 + (0.42 - heavy * 0.12) * Math.sin(q), k: 0.1 + (0.75 + heavy * 0.2) * Math.pow(Math.max(0, Math.cos(q + 0.35)), 1.4) });
  const a = leg(p);
  const b = leg(p + Math.PI);
  return {
    lean: lean + Math.abs(Math.sin(p)) * 0.02,
    thigh: [a.t, b.t],
    knee: [a.k + heavy * 0.25, b.k + heavy * 0.25],
    arm: [-0.35 * Math.sin(p), -0.35 * Math.sin(p + Math.PI)],
    elbow: [0.25, 0.25],
  };
}

export const STAND: Ang = { lean: 0, thigh: [0.03, -0.03], knee: [0.05, 0.05], arm: [0.06, -0.04], elbow: [0.15, 0.12] };
