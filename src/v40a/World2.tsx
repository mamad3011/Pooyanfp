// V40A · HIGH-LEVEL world: sculpted low-poly cars (extruded profile, glass, rims, clear-coat paint with env reflections),
// real shadows, ACES tone mapping + Unreal bloom (lights, sun and light trails glow), sky dome with sun, dust, light trails.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const P2 = { yel: "#FFC814", red: "#E3262C", white: "#EDEAE4", ground: "#4a1418", road: "#2a2a31", tree: "#1a0a0d", tree2: "#2c0e13", mount: "#1c070b", fog: "#7a1f1c" };
export const LANE2 = 3.6;
const ENV: { tex: THREE.Texture | null } = { tex: null };
export type Cam2 = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };

// camera + post-processing (bloom) + env map; renders through the composer
export const Rig2: React.FC<{ cam: Cam2; bloom?: number; sunDir: [number, number, number]; shadowAt: [number, number, number] }> = ({ cam, bloom = 0.85, sunDir, shadowAt }) => {
  const { gl, scene, camera, size } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const comp = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    if (!ENV.tex) { const pm = new THREE.PMREMGenerator(gl); ENV.tex = pm.fromScene(new RoomEnvironment(), 0.04).texture; }
    const c = new EffectComposer(gl); c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), bloom, 0.35, 1.3)); c.addPass(new OutputPass()); return c;
  }, [gl, scene, camera, size.width, size.height, bloom]);
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera; c.position.set(...cam.pos); c.fov = cam.fov; c.near = 0.1; c.far = 2000; c.updateProjectionMatrix();
    c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0); c.lookAt(...cam.look); c.updateMatrixWorld();
    const L = sun.current; if (L) { L.position.set(shadowAt[0] + sunDir[0] * 60, sunDir[1] * 60, shadowAt[2] + sunDir[2] * 60); L.target.position.set(...shadowAt); L.target.updateMatrixWorld(); }
    comp.setSize(size.width, size.height);
  });
  useFrame(() => { comp.render(); }, 1);
  return (<>
    <hemisphereLight args={["#ffc9a8", "#2a0c10", 0.75]} />
    <directionalLight ref={sun} intensity={2.5} color="#ffb27a" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-34} shadow-camera-right={34} shadow-camera-top={34} shadow-camera-bottom={-34} shadow-camera-near={1} shadow-camera-far={200} shadow-bias={-0.0004} shadow-normalBias={0.04} />
    <directionalLight position={[40, 50, 80]} intensity={0.5} color="#8aa0ff" />
    <fog attach="fog" args={[P2.fog, 160, 700]} />
  </>);
};
export const project2 = (cam: Cam2, p: [number, number, number], w = 1080, h = 1920): [number, number, boolean] => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 2000); c.position.set(...cam.pos); c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0); c.lookAt(...cam.look); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, v.z < 1];
};

// sky dome: night-to-sunset gradient + a glowing sun disc (bloom makes it flare)
export const SkyDome: React.FC<{ cz: number; sunAz?: number }> = ({ cz, sunAz = 0 }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {},
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; void main(){ float y = vP.y;
      vec3 top=vec3(0.02,0.015,0.035), hi=vec3(0.16,0.03,0.07), mid=vec3(0.55,0.09,0.08), hor=vec3(1.0,0.34,0.12), low=vec3(0.12,0.03,0.04);
      vec3 c = y>0.35? mix(hi,top,smoothstep(0.35,0.9,y)) : y>0.1? mix(mid,hi,smoothstep(0.1,0.35,y)) : y>0.0? mix(hor,mid,smoothstep(0.0,0.1,y)) : mix(hor,low,smoothstep(0.0,-0.08,y));
      gl_FragColor = vec4(c,1.0); }` }), []);
  const sunM = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.6, 1.1), fog: false, toneMapped: false }), []);
  return (<group position={[0, 0, cz]}>
    <mesh material={m}><sphereGeometry args={[1500, 32, 16]} /></mesh>
    <mesh position={[Math.sin(sunAz) * 1300, 70, -Math.cos(sunAz) * 1300]} material={sunM}><circleGeometry args={[70, 48]} /></mesh>
  </group>);
};

// a sculpted low-poly car (front faces −z)
const carGeo = (() => {
  const s = new THREE.Shape(); // x = −z (front +), y up
  const pts: [number, number][] = [[2.28, 0.32], [2.3, 0.62], [2.12, 0.8], [1.1, 0.9], [0.42, 1.36], [-0.85, 1.4], [-1.72, 1.0], [-2.22, 0.94], [-2.28, 0.6], [-2.24, 0.32]];
  s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 2, steps: 1 });
  g.rotateY(Math.PI / 2); g.translate(-0.86, 0, 0); g.computeVertexNormals(); return g;
})();
const glassGeo = (() => {
  const s = new THREE.Shape(); const pts: [number, number][] = [[1.04, 0.93], [0.44, 1.31], [-0.84, 1.35], [-1.64, 1.01]];
  s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.98, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-0.99, 0.0, 0); return g;
})();
export const Car2: React.FC<{ x: number; z: number; color: string; yaw?: number; trail?: number; brake?: number }> = ({ x, z, color, yaw = 0, trail = 0, brake = 0 }) => {
  const m = useMemo(() => ({
    paint: new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, flatShading: true, envMap: ENV.tex, envMapIntensity: 0.45 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#05070b", roughness: 0.08, metalness: 0.9, flatShading: true, envMap: ENV.tex, envMapIntensity: 0.6 }),
    tyre: new THREE.MeshStandardMaterial({ color: "#0b0b0c", roughness: 0.9, flatShading: true }),
    rim: new THREE.MeshStandardMaterial({ color: "#c9ccd2", roughness: 0.25, metalness: 1, flatShading: true, envMap: ENV.tex, envMapIntensity: 0.8 }),
    dark: new THREE.MeshStandardMaterial({ color: "#101114", roughness: 0.6 }),
    head: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.7, 3.1), toneMapped: false }),
    tail: new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.25, 0.2), toneMapped: false }),
    trail: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.15, 0.12), toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false }),
  }), [color]);
  m.tail.color.setRGB(brake > 0.5 ? 9 : 5, 0.25, 0.2);
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      <mesh geometry={carGeo} material={m.paint} castShadow receiveShadow />
      <mesh geometry={glassGeo} material={m.glass} castShadow />
      <mesh position={[0, 0.3, -2.37]} material={m.dark}><boxGeometry args={[1.7, 0.18, 0.06]} /></mesh>
      {[[-0.9, -1.42], [0.9, -1.42], [-0.9, 1.42], [0.9, 1.42]].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0.38, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={m.tyre} castShadow><cylinderGeometry args={[0.38, 0.38, 0.3, 14]} /></mesh>
          <mesh position={[wx > 0 ? 0.16 : -0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.rim}><cylinderGeometry args={[0.24, 0.24, 0.02, 6]} /></mesh>
        </group>))}
      {[-0.62, 0.62].map((hx) => <mesh key={`h${hx}`} position={[hx, 0.7, -2.33]} rotation={[-0.25, 0, 0]} material={m.head}><boxGeometry args={[0.5, 0.09, 0.04]} /></mesh>)}
      <mesh position={[0, 0.84, 2.35]} material={m.tail}><boxGeometry args={[1.7, 0.08, 0.04]} /></mesh>
      {trail > 0 ? [-0.68, 0.68].map((tx) => <mesh key={`r${tx}`} position={[tx, 0.82, 2.35 + trail / 2]} material={m.trail}><boxGeometry args={[0.08, 0.05, trail]} /></mesh>) : null}
    </group>
  );
};

// road with shadows, emissive lane dashes (stretched by speed), glowing yellow edges
export const Road2: React.FC<{ cz: number; lanes?: number; stretch?: number }> = ({ cz, lanes = 4, stretch = 1 }) => {
  const W = lanes * LANE2, len = 900, SP = 10; const dash = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => ({ ground: new THREE.MeshStandardMaterial({ color: P2.ground, roughness: 1, flatShading: true }), road: new THREE.MeshStandardMaterial({ color: P2.road, roughness: 0.8, metalness: 0 }),
    line: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.2, 1.12), toneMapped: false }), edge: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 0.1), toneMapped: false }) }), []);
  useLayoutEffect(() => {
    const d = dash.current; if (!d) return; const o = new THREE.Object3D(); let k = 0;
    for (let l = 1; l < lanes; l++) for (let i = 0; i < 70; i++) { o.position.set(-W / 2 + l * LANE2, 0.03, Math.floor((cz - 600) / SP) * SP + i * SP); o.scale.set(1, 1, stretch); o.updateMatrix(); d.setMatrixAt(k++, o.matrix); }
    d.instanceMatrix.needsUpdate = true;
  });
  return (<group>
    <mesh position={[0, 0, cz - 300]} rotation={[-Math.PI / 2, 0, 0]} material={m.ground} receiveShadow><planeGeometry args={[1400, len]} /></mesh>
    <mesh position={[0, 0.012, cz - 300]} rotation={[-Math.PI / 2, 0, 0]} material={m.road} receiveShadow><planeGeometry args={[W + 1.4, len]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2), 0.03, cz - 300]} rotation={[-Math.PI / 2, 0, 0]} material={m.edge}><planeGeometry args={[0.2, len]} /></mesh>)}
    <instancedMesh ref={dash} args={[undefined, undefined, 70 * (lanes - 1)]} material={m.line}><boxGeometry args={[0.15, 0.02, 3.4]} /></instancedMesh>
  </group>);
};

// two-tier pines with shadows; a few crimson ones (brand accent)
export const Trees2: React.FC<{ cz: number; inner?: number }> = ({ cz, inner = 10.5 }) => {
  const N = 300; const a = useRef<THREE.InstancedMesh>(null), b = useRef<THREE.InstancedMesh>(null), t = useRef<THREE.InstancedMesh>(null);
  const base = useMemo(() => Array.from({ length: N }, (_, i) => { const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 * k + 78.233) * 43758.5453; return x - Math.floor(x); };
    return { x: (i % 2 ? 1 : -1) * (inner + Math.pow(r(1), 1.6) * 90), z: r(2) * 700, s: 0.7 + r(3) * 1.5, red: r(4) > 0.9 }; }), [inner]);
  const m = useMemo(() => ({ crown: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, flatShading: true }), trunk: new THREE.MeshStandardMaterial({ color: "#1d0d08", flatShading: true }) }), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    base.forEach((q, i) => { const z = cz - 620 + ((q.z - (cz % 700) + 1400) % 700);
      o.rotation.set(0, i, 0); o.scale.setScalar(q.s);
      o.position.set(q.x, 2.3 * q.s, z); o.updateMatrix(); a.current?.setMatrixAt(i, o.matrix);
      o.position.set(q.x, 3.7 * q.s, z); o.scale.setScalar(q.s * 0.72); o.updateMatrix(); b.current?.setMatrixAt(i, o.matrix);
      o.position.set(q.x, 0.5 * q.s, z); o.scale.setScalar(q.s); o.updateMatrix(); t.current?.setMatrixAt(i, o.matrix);
      c.set(q.red ? "#9a1c22" : i % 3 ? P2.tree : P2.tree2); a.current?.setColorAt(i, c); b.current?.setColorAt(i, c); });
    [a, b, t].forEach((r) => { if (r.current) { r.current.instanceMatrix.needsUpdate = true; if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true; } });
  });
  return (<group>
    <instancedMesh ref={a} args={[undefined, undefined, N]} material={m.crown} castShadow receiveShadow><coneGeometry args={[1.5, 3.4, 7]} /></instancedMesh>
    <instancedMesh ref={b} args={[undefined, undefined, N]} material={m.crown} castShadow><coneGeometry args={[1.4, 3.0, 7]} /></instancedMesh>
    <instancedMesh ref={t} args={[undefined, undefined, N]} material={m.trunk}><cylinderGeometry args={[0.2, 0.26, 1.0, 5]} /></instancedMesh>
  </group>);
};

export const Mountains2: React.FC<{ cz: number }> = ({ cz }) => {
  const peaks = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: -620 + i * 58 + Math.sin(i * 3.1) * 24, h: 60 + Math.abs(Math.sin(i * 1.7)) * 150, r: 60 + Math.abs(Math.cos(i * 2.3)) * 60, z: -520 - Math.abs(Math.sin(i * 5.3)) * 120 })), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: P2.mount, roughness: 1, flatShading: true }), []);
  return <group position={[0, 0, cz * 0.94]}>{peaks.map((p, i) => <mesh key={i} position={[p.x, p.h / 2 - 6, p.z]} rotation={[0, i * 0.7, 0]} material={m}><coneGeometry args={[p.r, p.h, 5]} /></mesh>)}</group>;
};

// dust kicked up behind a car: particles born along its path, drifting up and out, shrinking away
export const Dust: React.FC<{ T: number; path: (t: number) => [number, number]; rate?: number; life?: number }> = ({ T, path, rate = 60, life = 0.9 }) => {
  const N = 140; const ref = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d79b78", roughness: 1, flatShading: true, transparent: true, opacity: 0.55, depthWrite: false }), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(); const r = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 17.3) * 43758.5; return x - Math.floor(x); };
    for (let i = 0; i < N; i++) {
      const tb = Math.floor(T * rate) / rate - i / rate, age = T - tb;
      if (tb < 0 || age > life) { o.scale.setScalar(0); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix); continue; }
      const [px, pz] = path(tb); const side = r(i, 1) > 0.5 ? 1 : -1;
      o.position.set(px + side * (0.9 + age * (1.5 + r(i, 2) * 2)), 0.25 + age * (0.8 + r(i, 3) * 1.4), pz + 2.3 + age * 2);
      o.rotation.set(age * 3 + i, age * 2, 0); o.scale.setScalar((0.12 + r(i, 4) * 0.18) * (1 + age * 2.5) * (1 - age / life)); o.updateMatrix(); ref.current?.setMatrixAt(i, o.matrix);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, N]} material={m}><icosahedronGeometry args={[1, 0]} /></instancedMesh>;
};
