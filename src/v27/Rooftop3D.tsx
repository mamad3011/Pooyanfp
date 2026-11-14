// V27 · 3D background test: real three.js rooftops of Yazd (sun, shadows, fog, saturated grade) + the 2D «اوستا» on top.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Caption, Defs, Man, Thermo, manS1, manS6 } from "./Video";

export const R = (s: number) => random(`v27-3d-${s}`);

export function mudTex(base: string, seed: number, bricks: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = R(seed * 10000 + i);
    g.fillStyle = v > 0.5 ? "rgba(255,240,210,0.10)" : "rgba(90,45,15,0.10)";
    const s = 1 + R(seed * 20000 + i) * 5;
    g.fillRect(R(seed * 30000 + i) * 256, R(seed * 40000 + i) * 256, s, s);
  }
  if (bricks) {
    g.strokeStyle = "rgba(120,70,30,0.13)";
    g.lineWidth = 2;
    for (let y = 0; y < 256; y += 16) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      g.stroke();
      for (let x = (y / 16) % 2 ? 0 : 16; x < 256; x += 32) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + 16);
        g.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function skyTex(top: string, mid: string, bot: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 512;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top);
  gr.addColorStop(0.42, mid);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export type Look = { skyT: string; skyM: string; skyB: string; sun: string; sunI: number; hemiS: string; hemiG: string; hemiI: number; sunPos: [number, number, number]; fog: string; exp: number };
export const NOON: Look = { skyT: "#0E5FC8", skyM: "#4FA8F0", skyB: "#FFE2A6", sun: "#FFF0CF", sunI: 3.4, hemiS: "#7DB8FF", hemiG: "#D07A3A", hemiI: 1.1, sunPos: [9, 15, 11], fog: "#FFD9A0", exp: 1.12 };
export const GOLD: Look = { skyT: "#2A2C7A", skyM: "#E2557A", skyB: "#FFB15C", sun: "#FF9A4A", sunI: 3.6, hemiS: "#8E7AE0", hemiG: "#E07A4A", hemiI: 1.7, sunPos: [10, 5, -30], fog: "#FF9E62", exp: 1.0 };

const Env: React.FC<{ look: Look }> = ({ look }) => {
  const { scene, gl } = useThree();
  useLayoutEffect(() => {
    scene.background = skyTex(look.skyT, look.skyM, look.skyB);
    scene.fog = new THREE.Fog(look.fog, 18, 95);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = look.exp;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [scene, gl, look]);
  return null;
};

const Cam: React.FC<{ f: number; gold: boolean }> = ({ f, gold }) => {
  const { camera } = useThree();
  const t = f / 105;
  const z = gold ? 7.6 - t * 0.6 : 7.2 - t * 0.9;
  const x = gold ? 0.6 - t * 0.5 : -0.5 + t * 0.7;
  camera.position.set(x, 2.0, z);
  camera.lookAt(x * 0.4, 3.3, -12);
  (camera as THREE.PerspectiveCamera).fov = 52;
  camera.updateProjectionMatrix();
  return null;
};

export type M = { wall: THREE.Material; wall2: THREE.Material; roof: THREE.Material; dark: THREE.Material; wood: THREE.Material; dome: THREE.Material; cap: THREE.Material };

export const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; m: THREE.Material }> = ({ p, s, m }) => (
  <mesh position={p} material={m} castShadow receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);

export const Tower: React.FC<{ x: number; y: number; z: number; w: number; h: number; m: M; rot?: number }> = ({ x, y, z, w, h, m, rot = 0 }) => {
  const slitsN = 3;
  const sw = (w * 0.7) / slitsN;
  return (
    <group position={[x, y, z]} rotation={[0, rot, 0]}>
      <Box p={[0, h / 2, 0]} s={[w, h, w]} m={m.wall} />
      <Box p={[0, h + 0.08, 0]} s={[w * 1.18, 0.16, w * 1.18]} m={m.cap} />
      {[0, 1, 2, 3].map((face) => (
        <group key={face} rotation={[0, (face * Math.PI) / 2, 0]}>
          {Array.from({ length: slitsN }).map((_, i) => (
            <Box key={i} p={[-w * 0.35 + sw * (i + 0.5), h - h * 0.13, w / 2 + 0.005]} s={[sw * 0.55, h * 0.17, 0.04]} m={m.dark} />
          ))}
        </group>
      ))}
      {[0.45, 0.62, 0.78].map((k, i) => (
        <group key={i}>
          <mesh position={[0, h * k, 0]} rotation={[0, 0, Math.PI / 2]} material={m.wood} castShadow>
            <cylinderGeometry args={[w * 0.045, w * 0.045, w * 1.45, 6]} />
          </mesh>
          <mesh position={[0, h * k + 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.wood} castShadow>
            <cylinderGeometry args={[w * 0.045, w * 0.045, w * 1.45, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const Dome: React.FC<{ x: number; y: number; z: number; r: number; m: M }> = ({ x, y, z, r, m }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, r * 0.18, 0]} material={m.wall2} castShadow receiveShadow>
      <cylinderGeometry args={[r * 1.02, r * 1.05, r * 0.36, 32]} />
    </mesh>
    <mesh position={[0, r * 0.36, 0]} material={m.dome} castShadow receiveShadow>
      <sphereGeometry args={[r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
  </group>
);

export const City: React.FC<{ m: M }> = ({ m }) => {
  const items = useMemo(() => {
    const blocks: { p: [number, number, number]; s: [number, number, number]; a: boolean }[] = [];
    const towers: { x: number; z: number; w: number; h: number; base: number; rot: number }[] = [];
    const domes: { x: number; z: number; r: number; base: number }[] = [];
    let k = 0;
    for (let z = -9; z > -85; z -= 4.2) {
      for (let x = -34; x < 34; x += 3.6) {
        k++;
        if (R(k) < 0.18) continue;
        const h = 1.2 + R(k + 500) * 3.2;
        const w = 2.6 + R(k + 900) * 2.2;
        const d = 2.6 + R(k + 1300) * 2.2;
        const xx = x + (R(k + 1700) - 0.5) * 1.6;
        const zz = z + (R(k + 2100) - 0.5) * 1.6;
        blocks.push({ p: [xx, -3 + h / 2, zz], s: [w, h, d], a: R(k + 2500) > 0.5 });
        const r = R(k + 2900);
        if (r < 0.1 && Math.abs(xx) > 3) towers.push({ x: xx, z: zz, w: 0.9 + R(k + 3300) * 0.6, h: 4.5 + R(k + 3700) * 4.5, base: -3 + h, rot: R(k + 4100) * 0.5 });
        else if (r < 0.17) domes.push({ x: xx, z: zz, r: 1.1 + R(k + 4500) * 1.1, base: -3 + h });
      }
    }
    return { blocks, towers, domes };
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, -50]} material={m.roof} receiveShadow>
        <planeGeometry args={[200, 120]} />
      </mesh>
      {items.blocks.map((b, i) => (
        <Box key={i} p={b.p} s={b.s} m={b.a ? m.wall : m.wall2} />
      ))}
      {items.towers.map((t, i) => (
        <Tower key={i} x={t.x} y={t.base} z={t.z} w={t.w} h={t.h} m={m} rot={t.rot} />
      ))}
      {items.domes.map((d, i) => (
        <Dome key={i} x={d.x} y={d.base} z={d.z} r={d.r} m={m} />
      ))}
    </group>
  );
};

const World: React.FC<{ f: number; gold: boolean }> = ({ f, gold }) => {
  const look = gold ? GOLD : NOON;
  const m: M = useMemo(() => {
    const st = (base: string, seed: number, bricks: boolean, rep: number) => {
      const t = mudTex(base, seed, bricks);
      t.repeat.set(rep, rep);
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.93, metalness: 0 });
    };
    return {
      wall: st("#EDB377", 1, true, 1),
      wall2: st("#E2A266", 2, true, 1),
      roof: st("#E9AE6C", 3, false, 30),
      dark: new THREE.MeshStandardMaterial({ color: "#2A140A", roughness: 1 }),
      wood: new THREE.MeshStandardMaterial({ color: "#6B3E1E", roughness: 0.9 }),
      dome: st("#EDB678", 4, false, 2),
      cap: st("#F2C38A", 5, false, 1),
    };
  }, []);
  return (
    <>
      <Env look={look} />
      <Cam f={f} gold={gold} />
      <hemisphereLight args={[look.hemiS, look.hemiG, look.hemiI]} />
      <directionalLight
        position={look.sunPos}
        intensity={look.sunI}
        color={look.sun}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
      />
      {/* our roof */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.roof} receiveShadow>
        <planeGeometry args={[40, 40]} />
      </mesh>
      <Box p={[0, 0.45, -3.2]} s={[24, 0.9, 0.45]} m={m.wall} />
      <Box p={[0, 0.93, -3.2]} s={[24.2, 0.08, 0.6]} m={m.cap} />
      {/* hero tower + neighbours */}
      <Tower x={-3.7} y={0} z={-9.5} w={1.9} h={9.5} m={m} rot={0.25} />
      <Box p={[5.6, -0.4, -8.5]} s={[6, 3.6, 5]} m={m.wall2} />
      <Dome x={5.6} y={1.4} z={-8.5} r={2.4} m={m} />
      <Box p={[-1.2, -1.2, -11]} s={[5, 3.6, 4]} m={m.wall} />
      <Tower x={2.2} y={0.6} z={-15} w={1.3} h={7} m={m} rot={-0.2} />
      <City m={m} />
    </>
  );
};

export const V27_3D_FRAMES = 105;
export const V27Rooftop3D: React.FC<{ gold?: boolean }> = ({ gold = false }) => {
  const f = useCurrentFrame();
  const sunXY = gold ? [800, 900] : [820, 290];
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFD9A0" }}>
      <div style={{ position: "absolute", inset: 0, filter: "blur(1.6px) saturate(1.25) contrast(1.08)" }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, stencil: false }}>
          <World f={f} gold={gold} />
        </ThreeCanvas>
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <defs>
          <radialGradient id="bloom">
            <stop offset="0" stopColor={gold ? "#FFB36A" : "#FFF6D6"} stopOpacity="0.9" />
            <stop offset="0.25" stopColor={gold ? "#FF8A50" : "#FFE9A8"} stopOpacity="0.35" />
            <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vig3" cx="50%" cy="45%" r="78%">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#140818" stopOpacity="0.55" />
          </radialGradient>
        </defs>
        <circle cx={sunXY[0]} cy={sunXY[1]} r={520} fill="url(#bloom)" style={{ mixBlendMode: "screen" }} />
        <circle cx={sunXY[0]} cy={sunXY[1]} r={gold ? 110 : 78} fill={gold ? "#FFB070" : "#FFFBEA"} />
        {gold ? (
          <Man x={700} y={2010} s={1.62} p={manS6(520 + f)} f={f} />
        ) : (
          <>
            <Man x={560} y={2010} s={1.62} p={manS1(f)} f={f} />
            {f >= 26 && <Thermo x={905} y={1010} h={420} level={Math.min(1, (f - 26) / 16)} hot={1} shake={f > 40 && f < 64 ? 1 : 0.2} f={f} />}
          </>
        )}
        <rect width={1080} height={1920} fill="url(#vig3)" />
      </svg>
      {!gold && <Caption f={f} />}
    </AbsoluteFill>
  );
};
export const V27Rooftop3DGold: React.FC = () => <V27Rooftop3D gold />;
