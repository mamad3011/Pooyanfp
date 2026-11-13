// ذهن‌آباد · قسمت ۱ (سه‌بعدی) — همان قصه‌ی Ep01 با نور، سایه، صخره و مانکن‌های مفصل‌دار واقعی.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EIN, EIO, EOUT, FB, FLOOR, FT, GOLD, Mark, V2, cl, kf, lerp, skeleton, win } from "./kit";
import { GLYPHS } from "./Ep01";
import { GL, GR, PAPERS, T_LAND, T_TAKE, WX, camAt, gold, white, whiteZ } from "./ep01v3";
import { K, buildStage, camera3, project, to3 } from "./stage3d";

export const Z3_FRAMES = 330;
export const Z3_LOOK = [4, 30, 60, 82, 104, 140, 156, 170, 180, 192, 204, 230, 290];


function paperPos(i: number, f: number): V2 | null {
  const t = PAPERS[i];
  if (f < t) return null;
  const k = cl((f - t) / 14);
  const x0 = WX + 30;
  const y0 = FLOOR - 180;
  const x1 = WX - 50 + ((i * 37) % 110);
  const y1 = FLOOR - 9;
  return [lerp(x0, x1, k), lerp(y0, y1, EIN(k)) - Math.sin(Math.PI * k) * 30];
}

function focusAt(f: number): { p: V2; range: number } {
  const g = gold(f).hip;
  const w = white(f).hip;
  if (f < 150) return { p: [(g[0] + w[0]) / 2, FLOOR - 150], range: 3 };
  if (f < 215) return { p: [g[0], FLOOR - 150], range: 3 };
  return { p: [lerp(g[0], w[0], 0.5), FLOOR - 150], range: kf(f, [[215, 3], [270, 9]]) };
}

const World: React.FC<{ f: number }> = ({ f }) => {
  const { gl, scene, camera, size } = useThree();
  const st = useMemo(() => buildStage(gl, scene, camera as THREE.PerspectiveCamera, size.width, size.height, GL / K, GR / K), [gl, scene, camera, size.width, size.height]);
  useLayoutEffect(() => {
    const fo = focusAt(f);
    st.update({
      cam: camAt(f),
      gold: gold(f),
      white: white(f),
      whiteZ: whiteZ(f),
      ghosts: (() => {
        const a = gold(f).hip;
        const b = gold(f - 1).hip;
        const v = Math.hypot(a[0] - b[0], a[1] - b[1]);
        return v > 7 ? [0.35, 0.7, 1.05].map((d) => gold(f - d * (f >= T_TAKE && f < T_LAND ? 2.2 : 1.2))) : [];
      })(),
      papers: PAPERS.map((_, i) => paperPos(i, f)),
      focus: fo.p,
      focusRange: fo.range,
    });
  }, [f, st]);
  useFrame(() => st.render(), 1);
  return null;
};

// ---------- overlay ----------
const Overlay: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = camera3(camAt(f));
  const P = (x: number, y: number, z: number) => project(cam, new THREE.Vector3(x, y, z));
  const G = gold(f);
  const Wp = white(f);
  const wz = whiteZ(f);
  const headW = to3(skeleton(Wp).head, wz);
  const nodes: React.ReactNode[] = [];
  const labO = 1 - win(f, 236, 250);
  // labels
  {
    const a = P(headW.x, headW.y + 0.5, wz);
    const sz = 30 * a.s * 20;
    nodes.push(
      <text key="lw" x={a.x} y={a.y} fontFamily={FB} fontSize={sz} fill="#ECECEC" textAnchor="middle" direction="rtl" opacity={labO}>
        فکرِ زیاد
      </text>,
    );
    const gx = G.hip[0] / K;
    const b = P(gx, -0.42, 1.32);
    nodes.push(
      <text key="lg" x={b.x} y={b.y} fontFamily={FB} fontSize={30 * b.s * 20} fill={GOLD} textAnchor="middle" direction="rtl" opacity={labO * (gx < 9 ? 1 : 0)}>
        عمل
      </text>,
    );
  }
  // thoughts orbiting his head (true 3D orbit)
  GLYPHS.forEach((g, i) => {
    const a = f * 0.05 + (i / GLYPHS.length) * Math.PI * 2;
    const v = P(headW.x + Math.cos(a) * 0.38, headW.y + 0.1 + (i % 3) * 0.06, wz + Math.sin(a) * 0.38);
    const depth = (Math.sin(a) + 1) / 2;
    nodes.push(
      <text key={`g${i}`} x={v.x} y={v.y} fontFamily={FT} fontSize={(15 + depth * 9) * v.s * 20} fill="#F0F0F0" opacity={(f < 72 ? 0.6 : 1) * (0.25 + depth * 0.6)} textAnchor="middle" direction="rtl">
        {g}
      </text>,
    );
  });
  // protractor at the edge + dashed trajectory
  const k1 = EOUT(win(f, 100, 118));
  const k2 = EIO(win(f, 116, 146));
  if (k1 > 0) {
    const ex = GL / K - 0.04;
    const o = P(ex, 0.01, 0.6);
    const r = 0.5;
    const arc: string[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = ((i / 16) * 45 * k1 * Math.PI) / 180;
      const q = P(ex + Math.cos(t) * r, 0.01 + Math.sin(t) * r, 0.6);
      arc.push(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
    }
    const ray0 = P(ex + r * 1.3, 0.01, 0.6);
    const t45 = (45 * Math.PI) / 180;
    const ray1 = P(ex + Math.cos(t45) * r * 1.35 * k1, 0.01 + Math.sin(t45) * r * 1.35 * k1, 0.6);
    const lab = P(ex + 0.62, 0.22, 0.6);
    nodes.push(
      <g key="prot">
        <line x1={o.x} y1={o.y} x2={ray0.x} y2={ray0.y} stroke="#E0E0E0" strokeWidth={2.5} opacity={0.85 * k1} />
        <line x1={o.x} y1={o.y} x2={ray1.x} y2={ray1.y} stroke="#E0E0E0" strokeWidth={2.5} opacity={0.85} />
        <path d={"M" + arc.join(" L")} stroke={GOLD} strokeWidth={3.5} fill="none" />
        <text x={lab.x} y={lab.y} fontFamily={FT} fontSize={30} fill={GOLD} textAnchor="middle" opacity={k1}>
          ۴۵°
        </text>
      </g>,
    );
    const pts: string[] = [];
    const n = Math.max(2, Math.round(40 * k2));
    for (let i = 0; i <= n; i++) {
      const t = (i / 40) * 1;
      const x = lerp(GL / K, GR / K, t);
      const y = Math.sin(Math.PI * t) * 1.25;
      const q = P(x, y + 0.01, 0.6);
      pts.push(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
    }
    if (k2 > 0) nodes.push(<path key="traj" d={"M" + pts.join(" L")} stroke="#E8E8E8" strokeWidth={2.5} fill="none" strokeDasharray="10 11" opacity={0.75} />);
    const apex = P((GL + GR) / 2 / K, 1.45, 0.6);
    nodes.push(
      <text key="q" x={apex.x} y={apex.y} fontFamily={FB} fontSize={46} fill="#F2F2F2" textAnchor="middle" opacity={win(f, 140, 150)}>
        ؟
      </text>,
    );
  }
  // floating doubts
  [
    { t: "۲.۳ متر", at: 122, dx: 0.55, dy: 0.75 },
    { t: "اگه نشه؟", at: 150, dx: -0.55, dy: 0.95 },
    { t: "فردا شاید…", at: 214, dx: 0.5, dy: 1.1 },
    { t: "یه بار دیگه حساب کنم", at: 246, dx: -0.1, dy: 1.35 },
  ].forEach((n, i) => {
    const k = EOUT(win(f, n.at, n.at + 12));
    if (k <= 0) return;
    const o = k * (1 - win(f, n.at + 70, n.at + 86));
    const v = P(headW.x + n.dx, headW.y + n.dy + k * 0.05, wz);
    nodes.push(
      <text key={`n${i}`} x={v.x} y={v.y} fontFamily={FT} fontSize={24 * v.s * 20} fill="#DCDCDC" opacity={o} textAnchor="middle" direction="rtl">
        {n.t}
      </text>,
    );
  });
  // landing dust
  {
    const t = (f - T_LAND) / 20;
    if (t >= 0 && t <= 1) {
      const c = P(GR / K + 0.3, 0.02, 0);
      [-1, 1].forEach((sd) =>
        nodes.push(<ellipse key={`d${sd}`} cx={c.x + sd * (30 + t * 90)} cy={c.y - t * 12} rx={30 + t * 40} ry={9 + t * 9} fill="#C8C8C8" opacity={(1 - t) * 0.35} filter="url(#blurO)" />),
      );
    }
  }
  return <g>{nodes}</g>;
};

const FinalLine: React.FC<{ f: number }> = ({ f }) => {
  const l1 = EOUT(win(f, 246, 262));
  const l2 = EOUT(win(f, 266, 282));
  return (
    <g>
      <text x={540} y={560 - 14 * (1 - l1)} fontFamily={FT} fontSize={56} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l1}>
        تا تو حسابش رو بکنی،
      </text>
      <text x={540} y={652 - 14 * (1 - l2)} fontFamily={FB} fontSize={62} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l2}>
        یکی دیگه <tspan fill={GOLD}>پریده.</tspan>
      </text>
    </g>
  );
};

export const ZehnEp01_3D: React.FC<{ times?: number[] }> = ({ times }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = times ? times[Math.min(frame, times.length - 1)] : frame;
  return (
    <AbsoluteFill style={{ background: "#121214" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}>
        <World f={f} />
      </ThreeCanvas>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="blurO" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>
        <Overlay f={f} />
        <FinalLine f={f} />
        <Mark y={1500} />
      </svg>
    </AbsoluteFill>
  );
};
export const ZehnEp01_3DLook: React.FC = () => <ZehnEp01_3D times={Z3_LOOK} />;
