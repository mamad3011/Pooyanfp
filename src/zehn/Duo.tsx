// ذهن‌آباد · «دونفره» — پسر (طلایی) و دختر (صورتی، دم‌اسبی و دامن) دست‌به‌دست از روی شکاف می‌پرند. ۱۳ ثانیه، عمودی.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EOUT, FB, FT, GOLD, Mark, cl, skeleton, win } from "./kit";
import { DUO_FRAMES, GR, T, ZB, ZG, boy, buildDuo, camAt, duoCamera, girl } from "./duo";
import { K, project, to3 } from "./stage3d";

export { DUO_FRAMES };
export const DUO_LOOK = [4, 26, 60, 100, 130, 150, 160, 186, 204, 226, 236, 248, 262, 290, 330, 380];

const World: React.FC<{ f: number }> = ({ f }) => {
  const { gl, scene, camera, size } = useThree();
  const st = useMemo(() => buildDuo(gl, scene, camera as THREE.PerspectiveCamera, size.width, size.height), [gl, scene, camera, size.width, size.height]);
  useLayoutEffect(() => st.update(f), [f, st]);
  useFrame(() => st.render(), 1);
  return null;
};

const Overlay: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = duoCamera(camAt(f));
  const P = (v: THREE.Vector3) => project(cam, v);
  const nodes: React.ReactNode[] = [];
  const gHead = to3(skeleton(girl(f)).head, ZG);
  const bHead = to3(skeleton(boy(f)).head, ZB);
  // her doubt at the edge
  {
    const o = EOUT(win(f, 20, 30)) * (1 - win(f, 70, 84));
    if (o > 0) {
      const v = P(gHead.clone().add(new THREE.Vector3(0.05, 0.3 + 0.03 * Math.sin(f * 0.2), 0)));
      nodes.push(
        <text key="q" x={v.x} y={v.y} fontFamily={FB} fontSize={66 * v.s * 20} fill="#F3F3F3" textAnchor="middle" opacity={o}>
          ؟
        </text>,
      );
    }
  }
  // countdown over their heads
  [
    [T.c3, "۳"],
    [T.c2, "۲"],
    [T.c1, "۱"],
  ].forEach(([t, d], i) => {
    const a = (f - (t as number)) / 14;
    if (a < 0 || a > 1) return;
    const mid = gHead.clone().lerp(bHead, 0.5).add(new THREE.Vector3(0, 0.42, 0));
    const v = P(mid);
    const pop = 0.75 + EOUT(cl(a * 3)) * 0.35 - a * 0.1;
    nodes.push(
      <text key={`c${i}`} x={v.x} y={v.y} fontFamily={FB} fontSize={120 * pop * v.s * 20} fill={i === 2 ? GOLD : "#F4F4F4"} textAnchor="middle" opacity={(1 - Math.pow(a, 3)) * EOUT(cl(a * 4))}>
        {d}
      </text>,
    );
  });
  // landing dust, one puff per pair of feet
  [
    [T.land, GR / K + 0.2, ZB],
    [T.land + 1, GR / K + 0.42, ZG],
    [T.hop1, GR / K + 0.42, ZG],
  ].forEach(([t0, x, z], j) => {
    const t = (f - t0) / 22;
    if (t < 0 || t > 1) return;
    const c = P(new THREE.Vector3(x, 0.02, z));
    const big = j === 2 ? 0.5 : 1;
    [-1, 1].forEach((sd) =>
      nodes.push(<ellipse key={`d${j}${sd}`} cx={c.x + sd * (22 + t * 80) * big} cy={c.y - t * 10} rx={(24 + t * 38) * big} ry={(7 + t * 8) * big} fill="#CFCFCF" opacity={(1 - t) * 0.32} filter="url(#blurO)" />),
    );
  });
  return <g>{nodes}</g>;
};

const FinalLine: React.FC<{ f: number }> = ({ f }) => {
  const l1 = EOUT(win(f, T.text1, T.text1 + 16));
  const l2 = EOUT(win(f, T.text2, T.text2 + 16));
  return (
    <g>
      <text x={540} y={500 - 14 * (1 - l1)} fontFamily={FT} fontSize={64} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l1}>
        یه وقتایی
      </text>
      <text x={540} y={606 - 14 * (1 - l2)} fontFamily={FB} fontSize={76} fill="#EDEDED" textAnchor="middle" direction="rtl" opacity={l2}>
        فقط یه <tspan fill={GOLD}>دست</tspan> لازمه.
      </text>
    </g>
  );
};

export const ZehnDuo: React.FC<{ times?: number[] }> = ({ times }) => {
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
        <Mark y={1560} o={0.8 * (0.35 + 0.65 * win(f, T.text2, T.text2 + 20))} />
      </svg>
    </AbsoluteFill>
  );
};
export const ZehnDuoLook: React.FC = () => <ZehnDuo times={DUO_LOOK} />;
