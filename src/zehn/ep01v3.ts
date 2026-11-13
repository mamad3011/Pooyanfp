// ذهن‌آباد ۱ · choreography v3 — forward-kinematics bodies with weight: heavy carry, measured hesitation, sprint, long jump.
import { EIO, EOUT, FLOOR, Pose, V2, cl, joints, kf, lerp, win } from "./kit";
import { Ang, STAND, fkPose, mixAng, runAng, runLift, walkAng } from "./fk";

export const S = 1.2;
export const GL = 560;
export const GR = 760;
export const WX = 520;
export const T_TAKE = 168;
export const T_LAND = 200;
export const PAPERS = [176, 204, 230, 254, 278, 302];

// gold x over time (px) and run phase from travelled distance (feet stick to the floor)
const goldX = (f: number) => {
  if (f < 66) return kf(f, [[0, 170], [66, 470]], (t) => t);
  if (f < 112) return 470;
  if (f < 138) return kf(f, [[112, 470], [138, 300]], EIO);
  if (f < 146) return 300;
  if (f < T_TAKE) return kf(f, [[146, 300], [T_TAKE, GL - 14]], (t) => t * t * 0.55 + t * 0.45);
  if (f < T_LAND) return 0; // handled by the jump
  if (f < 214) return kf(f, [[T_LAND, GR + 56], [214, GR + 110]], EOUT);
  return GR + 110 + (f - 214) * 9.5;
};
function runPhase(f: number): number {
  // integrate distance for the sprint and the run-off
  const a = f < T_TAKE ? Math.max(0, goldX(f) - 300) : f >= 214 ? goldX(f) - (GR + 110) + 400 : 0;
  return (a / 190) * Math.PI * 2;
}

const CROUCH: Ang = { lean: 0.55, tilt: 0.1, thigh: [1.0, 0.55], knee: [1.9, 1.5], arm: [-1.1, -0.9], elbow: [0.5, 0.6] };
const TAKEOFF: Ang = { lean: 0.38, tilt: -0.1, thigh: [1.15, -0.5], knee: [1.55, 0.12], arm: [1.9, -0.7], elbow: [0.45, 1.0] };
const FLY1: Ang = { lean: 0.25, tilt: -0.15, thigh: [1.35, -0.15], knee: [0.95, 1.35], arm: [2.6, 1.7], elbow: [0.3, 0.35] };
const FLY2: Ang = { lean: 0.18, tilt: -0.1, thigh: [1.55, 1.15], knee: [0.45, 0.65], arm: [1.3, 1.5], elbow: [0.45, 0.4] };
const LAND: Ang = { lean: 0.62, tilt: 0.05, thigh: [1.25, 0.35], knee: [1.75, 1.45], arm: [0.9, 1.1], elbow: [1.1, 1.2] };

export function gold(f: number): Pose {
  if (f < 66) {
    const p = (f / 32) * Math.PI * 2;
    const A = walkAng(p, 0.62 + Math.sin(p * 2) * 0.03, 1);
    A.arm = [-0.75 + Math.sin(p) * 0.05, -0.65];
    A.elbow = [1.0, 1.1];
    A.tilt = 0.25;
    return fkPose(goldX(f), null, A, 1, S, 0, true);
  }
  if (f < 112) {
    const k = EIO(win(f, 66, 96));
    const settle = walkAng(Math.PI * 2, 0.62, 1);
    const A = mixAng(settle, STAND, k);
    A.tilt = lerp(0.25, f > 98 ? 0.22 : 0, win(f, 96, 104));
    A.arm = [lerp(-0.6, 0.08, k), lerp(-0.6, -0.05, k)];
    return fkPose(470, null, A, 1, S, 0, true);
  }
  if (f < 138) {
    const p = -((f - 112) / 26) * Math.PI * 2;
    const A = walkAng(p, 0.02);
    return fkPose(goldX(f), null, A, 1, S, 0, true);
  }
  if (f < 146) {
    const A = mixAng(STAND, CROUCH, EOUT(win(f, 138, 145)));
    return fkPose(300, null, A, 1, S, 0, true);
  }
  if (f < T_TAKE) {
    const p = runPhase(f);
    const A = mixAng(CROUCH, runAng(p, 0.42), EOUT(win(f, 146, 152)));
    return fkPose(goldX(f), null, A, 1, S, runLift(p) * win(f, 150, 156), true);
  }
  if (f < T_LAND) {
    // slow motion around the apex
    const raw = (f - T_TAKE) / (T_LAND - T_TAKE);
    const t = raw < 0.5 ? 0.5 * Math.pow(raw / 0.5, 0.6) : 1 - 0.5 * Math.pow((1 - raw) / 0.5, 0.6);
    const x = lerp(GL - 14, GR + 56, t);
    const y0 = FLOOR - 2 * 58 * S * 0.93;
    const y = lerp(y0, y0 + 26, t) - Math.sin(Math.PI * t) * 200;
    const A = t < 0.35 ? mixAng(TAKEOFF, FLY1, EIO(t / 0.35)) : t < 0.8 ? mixAng(FLY1, FLY2, EIO((t - 0.35) / 0.45)) : mixAng(FLY2, LAND, EIO((t - 0.8) / 0.2));
    return fkPose(x, y, A, 1, S, 0, true);
  }
  if (f < 214) {
    const p = runPhase(214);
    const A = mixAng(LAND, runAng(p, 0.34), EIO(win(f, T_LAND + 4, 214)));
    return fkPose(goldX(f), null, A, 1, S, 0, true);
  }
  const p = runPhase(f);
  return fkPose(goldX(f), null, runAng(p, 0.3), 1, S, runLift(p), true);
}

const RIDE: Ang = { lean: 0.5, tilt: 0.15, thigh: [1.35, 1.25], knee: [1.85, 1.75], arm: [0.85, 0.7], elbow: [1.75, 1.9] };
const MEASURE = (f: number, crumple: number): Ang => ({
  lean: 0.04 + Math.sin(f * 0.06) * 0.015,
  tilt: 0.28 + Math.sin(f * 0.09) * 0.05,
  thigh: [0.04, -0.03],
  knee: [0.06, 0.08],
  arm: [lerp(1.0, 0.5, crumple), 0.32],
  elbow: [lerp(0.45, 1.9, crumple), 2.65 + Math.sin(f * 0.2) * 0.08],
});
export function white(f: number): Pose {
  if (f < 70) {
    const g = gold(f);
    const j = joints(g);
    const anchor: V2 = [lerp(g.hip[0], j.sh[0], 0.55) - 22, lerp(g.hip[1], j.sh[1], 0.55) - 30];
    const A = { ...RIDE, lean: RIDE.lean + Math.sin(f * 0.4) * 0.02 };
    return fkPose(anchor[0], anchor[1], A, 1, S);
  }
  if (f < 94) {
    const k = EIO(win(f, 70, 92));
    const g = gold(70);
    const j = joints(g);
    const from: V2 = [lerp(g.hip[0], j.sh[0], 0.55) - 22, lerp(g.hip[1], j.sh[1], 0.55) - 30];
    const endP = fkPose(WX, null, MEASURE(f, 0), 1, S);
    const A = mixAng(RIDE, MEASURE(f, 0), k);
    const hx = lerp(from[0], endP.hip[0], k);
    const hy = lerp(from[1], endP.hip[1], k) - Math.sin(Math.PI * k) * 46;
    const p = fkPose(hx, hy, A, 1, S);
    // never below the floor
    const low = Math.max(p.feet[0][1], p.feet[1][1]);
    if (low > FLOOR) return fkPose(hx, hy - (low - FLOOR), A, 1, S);
    return p;
  }
  const crumple = PAPERS.reduce((m, t) => Math.max(m, cl(1 - Math.abs(f - (t - 6)) / 7)), 0);
  return fkPose(WX, null, MEASURE(f, crumple), 1, S);
}
export const whiteZ = (f: number) => (f < 70 ? 0.02 : -0.55 * EIO(win(f, 70, 92)));

export function camAt(f: number) {
  if (f < 150) return { cx: kf(f, [[0, 300], [66, 450], [150, 470]]), cy: 1110, z: kf(f, [[0, 1.5], [150, 1.36]], (t) => t) };
  if (f < 214) return { cx: kf(f, [[150, 470], [T_LAND, 660], [214, 680]]), cy: kf(f, [[150, 1110], [214, 1100]]), z: kf(f, [[150, 1.36], [214, 1.12]]) };
  return { cx: kf(f, [[214, 680], [280, 760]]), cy: kf(f, [[214, 1100], [280, 1070]]), z: kf(f, [[214, 1.12], [280, 0.76], [330, 0.72]]) };
}
