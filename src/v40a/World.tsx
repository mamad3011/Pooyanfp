// V40A · low-poly 3D world for the animated version of «اشتباهِ رایج #۲» (Black Garage palette: black + yellow, crimson sunset).
// Everything is code: road, lane dashes, trees, mountains, cars. Driven only by time T (deterministic for Remotion).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export const PAL = { yel: "#FFD21F", red: "#E3262C", white: "#F2EFE8", ground: "#6a2024", road: "#34343e", line: "#F4F1EA", tree: "#14090b", tree2: "#2a0f14", mount: "#22090e", fog: "#6e1a1d" };
export const LANE = 3.6;

export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
export const CamRig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...cam.pos); c.fov = cam.fov; c.near = 0.1; c.far = 900; c.updateProjectionMatrix(); c.lookAt(...cam.look); c.updateMatrixWorld();
  });
  return null;
};
// project a world point to screen pixels with the same camera (for 2D labels over cars)
export const project = (cam: Cam, p: [number, number, number], w = 1080, h = 1920): [number, number, boolean] => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 900); c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, v.z < 1];
};

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0.05, ...extra });

export const Lights: React.FC = () => (<>
  <hemisphereLight args={["#ffd2b0", "#2a1014", 1.1]} />
  <directionalLight position={[-60, 40, -200]} intensity={2.2} color="#ffb07a" />
  <directionalLight position={[40, 60, 80]} intensity={0.6} color="#8a9cff" />
  <ambientLight intensity={0.25} />
  <fog attach="fog" args={[PAL.fog, 140, 620]} />
</>);

// a low-poly car; front faces −z. brake → brighter tail lights
export const Car: React.FC<{ x: number; z: number; color: string; yaw?: number; brake?: number; scale?: number }> = ({ x, z, color, yaw = 0, brake = 0, scale = 1 }) => {
  const m = useMemo(() => ({ body: mat(color, { roughness: 0.4, metalness: 0.2, emissive: new THREE.Color(color), emissiveIntensity: 0.22 }), cab: mat("#15171d", { roughness: 0.3, metalness: 0.4 }), tyre: mat("#0a0a0b"),
    head: new THREE.MeshBasicMaterial({ color: "#fff7d6" }), tail: new THREE.MeshBasicMaterial({ color: "#ff2a2a" }), shadow: new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.45 }) }), [color]);
  m.tail.color.set(brake > 0.5 ? "#ff6060" : "#d01818");
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]} scale={scale}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.shadow}><planeGeometry args={[2.4, 5.0]} /></mesh>
      <mesh position={[0, 0.62, 0]} material={m.body}><boxGeometry args={[1.95, 0.62, 4.5]} /></mesh>
      <mesh position={[0, 0.62, -2.05]} rotation={[0.35, 0, 0]} material={m.body}><boxGeometry args={[1.9, 0.3, 0.6]} /></mesh>
      <mesh position={[0, 1.18, 0.25]} material={m.cab}><boxGeometry args={[1.62, 0.55, 2.3]} /></mesh>
      <mesh position={[0, 1.18, -1.05]} rotation={[-0.6, 0, 0]} material={m.cab}><boxGeometry args={[1.6, 0.05, 0.7]} /></mesh>
      {[[-0.98, -1.45], [0.98, -1.45], [-0.98, 1.45], [0.98, 1.45]].map(([wx, wz], i) => (
        <mesh key={i} position={[wx, 0.38, wz]} rotation={[0, 0, Math.PI / 2]} material={m.tyre}><cylinderGeometry args={[0.38, 0.38, 0.32, 8]} /></mesh>))}
      {[-0.65, 0.65].map((hx) => <mesh key={`h${hx}`} position={[hx, 0.72, -2.26]} material={m.head}><boxGeometry args={[0.45, 0.16, 0.05]} /></mesh>)}
      {[-0.68, 0.68].map((hx) => <mesh key={`t${hx}`} position={[hx, 0.76, 2.26]} material={m.tail}><boxGeometry args={[0.5, 0.16, 0.05]} /></mesh>)}
    </group>
  );
};

// infinite straight road along −z around the camera z (cz). lanes: 4.
export const Road: React.FC<{ cz: number; lanes?: number; len?: number }> = ({ cz, lanes = 4, len = 700 }) => {
  const W = lanes * LANE; const dashRef = useRef<THREE.InstancedMesh>(null);
  const N = 80 * (lanes - 1), SP = 9;
  const mats = useMemo(() => ({ ground: mat(PAL.ground), road: mat(PAL.road, { roughness: 0.95 }), line: new THREE.MeshBasicMaterial({ color: PAL.line }), edge: new THREE.MeshBasicMaterial({ color: PAL.yel }) }), []);
  useLayoutEffect(() => {
    const d = dashRef.current; if (!d) return; const o = new THREE.Object3D(); let k = 0;
    for (let l = 1; l < lanes; l++) for (let i = 0; i < 80; i++) {
      const z = Math.floor((cz - 520) / SP) * SP + i * SP; o.position.set(-W / 2 + l * LANE, 0.03, z); o.updateMatrix(); d.setMatrixAt(k++, o.matrix);
    }
    d.instanceMatrix.needsUpdate = true;
  });
  return (<group>
    <mesh position={[0, 0, cz - len / 2 + 60]} rotation={[-Math.PI / 2, 0, 0]} material={mats.ground}><planeGeometry args={[900, len]} /></mesh>
    <mesh position={[0, 0.01, cz - len / 2 + 60]} rotation={[-Math.PI / 2, 0, 0]} material={mats.road}><planeGeometry args={[W + 1.2, len]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2), 0.03, cz - len / 2 + 60]} rotation={[-Math.PI / 2, 0, 0]} material={mats.edge}><planeGeometry args={[0.22, len]} /></mesh>)}
    <instancedMesh ref={dashRef} args={[undefined, undefined, N]} material={mats.line}><boxGeometry args={[0.16, 0.02, 3.2]} /></instancedMesh>
  </group>);
};

// low-poly pine trees in two bands, wrapping around the camera so they never run out
export const Trees: React.FC<{ cz: number; inner?: number; seed?: number }> = ({ cz, inner = 11, seed = 1 }) => {
  const N = 260; const crowns = useRef<THREE.InstancedMesh>(null), trunks = useRef<THREE.InstancedMesh>(null);
  const base = useMemo(() => Array.from({ length: N }, (_, i) => {
    const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453; return x - Math.floor(x); };
    const side = i % 2 ? 1 : -1; return { x: side * (inner + r(1) * 70), z: r(2) * 600, s: 0.8 + r(3) * 1.6, red: r(4) > 0.9 };
  }), [inner, seed]);
  const m = useMemo(() => ({ crown: mat(PAL.tree), trunk: mat("#1a0c08") }), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    base.forEach((b, i) => {
      const z = cz - 540 + ((b.z - (cz % 600) + 1200) % 600);
      o.position.set(b.x, 2.6 * b.s, z); o.scale.set(b.s, b.s, b.s); o.rotation.set(0, i, 0); o.updateMatrix(); crowns.current?.setMatrixAt(i, o.matrix);
      crowns.current?.setColorAt(i, c.set(b.red ? "#8e1a1e" : i % 3 ? PAL.tree : PAL.tree2));
      o.position.set(b.x, 0.6 * b.s, z); o.updateMatrix(); trunks.current?.setMatrixAt(i, o.matrix);
    });
    if (crowns.current) { crowns.current.instanceMatrix.needsUpdate = true; if (crowns.current.instanceColor) crowns.current.instanceColor.needsUpdate = true; }
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
  });
  return (<group>
    <instancedMesh ref={crowns} args={[undefined, undefined, N]} material={m.crown}><coneGeometry args={[1.4, 4.2, 6]} /></instancedMesh>
    <instancedMesh ref={trunks} args={[undefined, undefined, N]} material={m.trunk}><cylinderGeometry args={[0.22, 0.28, 1.2, 5]} /></instancedMesh>
  </group>);
};

// faceted mountains on the horizon, travelling with the camera (slight parallax)
export const Mountains: React.FC<{ cz: number }> = ({ cz }) => {
  const peaks = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: -420 + i * 56 + Math.sin(i * 3.1) * 20, h: 70 + Math.abs(Math.sin(i * 1.7)) * 120, r: 60 + Math.abs(Math.cos(i * 2.3)) * 50, z: -380 - Math.abs(Math.sin(i * 5.3)) * 80 })), []);
  const m = useMemo(() => mat(PAL.mount, { roughness: 1 }), []);
  return <group position={[0, 0, cz * 0.92]}>{peaks.map((p, i) => <mesh key={i} position={[p.x, p.h / 2 - 4, p.z]} rotation={[0, i * 0.7, 0]} material={m}><coneGeometry args={[p.r, p.h, 5]} /></mesh>)}</group>;
};

// road blocks: barrier + cones (braking scene)
export const Barrier: React.FC<{ z: number; w?: number }> = ({ z, w = 14 }) => {
  const m = useMemo(() => ({ red: mat(PAL.red), white: mat("#f2efe8"), cone: mat("#ff5a1f"), band: mat("#f2efe8") }), []);
  return (<group position={[0, 0, z]}>
    {Array.from({ length: 7 }).map((_, i) => <mesh key={i} position={[-w / 2 + 1 + i * ((w - 2) / 6), 1.0, 0]} material={i % 2 ? m.white : m.red}><boxGeometry args={[(w - 2) / 6, 0.6, 0.3]} /></mesh>)}
    {[-w / 2 + 0.6, w / 2 - 0.6].map((x) => <mesh key={x} position={[x, 0.65, 0]} material={m.white}><boxGeometry args={[0.2, 1.3, 0.2]} /></mesh>)}
    {Array.from({ length: 6 }).map((_, i) => <group key={i} position={[-w / 2 + 1.6 + i * ((w - 3.2) / 5), 0, -2.2]}>
      <mesh position={[0, 0.45, 0]} material={m.cone}><coneGeometry args={[0.32, 0.9, 8]} /></mesh>
      <mesh position={[0, 0.5, 0]} material={m.band}><cylinderGeometry args={[0.21, 0.24, 0.12, 8]} /></mesh></group>)}
  </group>);
};

// the sky + sun behind the transparent canvas
export const Sky: React.FC<{ horizon?: number; sun?: number }> = ({ horizon = 0.46, sun = 1 }) => (<>
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #07050a 0%, #1c0a14 ${horizon * 100 - 30}%, #5e1420 ${horizon * 100 - 14}%, #c4321f ${horizon * 100 - 3}%, #ff8a3a ${horizon * 100}%, #3a0f12 ${horizon * 100 + 4}%, #12080a 100%)` }} />
  <div style={{ position: "absolute", left: 540 - 260, top: 1920 * horizon - 300, width: 520, height: 520, borderRadius: 260, opacity: sun, background: "radial-gradient(circle, rgba(255,214,120,0.95) 0%, rgba(255,140,60,0.75) 38%, rgba(255,90,40,0.18) 62%, rgba(255,90,40,0) 72%)" }} />
</>);
