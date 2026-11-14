// V28 · 3D sets: Hirman's playroom and the bathroom. three.js, warm saturated light, soft shadows.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, R } from "../v27/Rooftop3D";
import { tex, speckle } from "../v27/Film3D";

export type V3 = [number, number, number];

export type KM = Record<
  | "floor"
  | "wallBlue"
  | "wallYellow"
  | "wainscot"
  | "trim"
  | "wood"
  | "door"
  | "rug"
  | "glass"
  | "red"
  | "yellow"
  | "green"
  | "blue"
  | "orange"
  | "leaf"
  | "pot"
  | "white"
  | "tile"
  | "tileFloor"
  | "potty"
  | "pottySeat"
  | "chrome"
  | "duck"
  | "towel"
  | "mirror"
  | "bubble"
  | "ball"
  | "dark",
  THREE.Material
>;

export function useKidMats(): KM {
  return useMemo(() => {
    const std = (color: string, rough = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
    const planks = tex((g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = ["#D99A5B", "#CF8F50", "#E0A465", "#D49456"][i % 4];
        g.fillRect(0, i * 32, 256, 32);
        g.fillStyle = "rgba(90,45,15,0.35)";
        g.fillRect(0, i * 32 + 30, 256, 2);
        g.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32);
      }
      speckle(g, 50, 700, 0.05);
    }, [6, 6]);
    const rugT = tex((g) => {
      const cols = ["#FF6B6B", "#FFD23F", "#4ECDC4", "#5B8DEF", "#FF9F43", "#B56BFF"];
      for (let i = 0; i < 6; i++) {
        g.fillStyle = cols[i];
        g.beginPath();
        g.arc(128, 128, 128 - i * 20, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#FFF6E0";
      g.beginPath();
      g.arc(128, 128, 8, 0, Math.PI * 2);
      g.fill();
    });
    const tileT = tex((g) => {
      g.fillStyle = "#F7FBFF";
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "#BFD6E6";
      g.lineWidth = 4;
      for (let i = 0; i <= 256; i += 64) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 256);
        g.moveTo(0, i);
        g.lineTo(256, i);
        g.stroke();
      }
    }, [8, 4]);
    const checkT = tex((g) => {
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          g.fillStyle = (x + y) % 2 ? "#5FC3E4" : "#F4FAFF";
          g.fillRect(x * 64, y * 64, 64, 64);
        }
    }, [5, 5]);
    const ballT = tex((g) => {
      const cols = ["#FF4D4D", "#FFFFFF", "#FFD23F", "#FFFFFF", "#3E8EF7", "#FFFFFF"];
      cols.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect((i * 256) / 6, 0, 256 / 6 + 1, 256);
      });
    });
    return {
      floor: new THREE.MeshStandardMaterial({ map: planks, roughness: 0.55 }),
      wallBlue: std("#6CC4EC", 0.95),
      wallYellow: std("#FFE08A", 0.95),
      wainscot: std("#FFF6E6", 0.8),
      trim: std("#FFFFFF", 0.6),
      wood: std("#B9773E", 0.7),
      door: std("#C9894A", 0.7),
      rug: new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 }),
      glass: new THREE.MeshBasicMaterial({ color: "#BFE9FF" }),
      red: std("#FF4D4D", 0.5),
      yellow: std("#FFD23F", 0.5),
      green: std("#4CD07D", 0.5),
      blue: std("#3E8EF7", 0.5),
      orange: std("#FF9A1F", 0.55),
      leaf: std("#3DB86A", 0.7),
      pot: std("#E2704A", 0.8),
      white: std("#FFFFFF", 0.5),
      tile: new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.3 }),
      tileFloor: new THREE.MeshStandardMaterial({ map: checkT, roughness: 0.35 }),
      potty: std("#3E8EF7", 0.35),
      pottySeat: std("#FFFFFF", 0.3),
      chrome: std("#DDE6EE", 0.2, { metalness: 0.8 }),
      duck: std("#FFD23F", 0.4),
      towel: std("#FF8FB1", 1),
      mirror: new THREE.MeshStandardMaterial({ color: "#CFEFFF", roughness: 0.05, metalness: 0.6 }),
      bubble: new THREE.MeshStandardMaterial({ color: "#E8FBFF", roughness: 0.05, transparent: true, opacity: 0.38, emissive: "#9BE7FF", emissiveIntensity: 0.25, depthWrite: false }),
      ball: new THREE.MeshStandardMaterial({ map: ballT, roughness: 0.35 }),
      dark: std("#2A1A10", 1),
    };
  }, []);
}

const Sph: React.FC<{ p: V3; r: number; m: THREE.Material; seg?: number }> = ({ p, r, m, seg = 24 }) => (
  <mesh position={p} material={m} castShadow receiveShadow>
    <sphereGeometry args={[r, seg, Math.round(seg * 0.66)]} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; r: number; h: number; m: THREE.Material; rot?: V3; r2?: number; seg?: number }> = ({ p, r, h, m, rot = [0, 0, 0], r2, seg = 24 }) => (
  <mesh position={p} rotation={rot} material={m} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
  </mesh>
);
const RBox: React.FC<{ p: V3; s: V3; m: THREE.Material; rot?: V3 }> = ({ p, s, m, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} material={m} castShadow receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);

// bunting across the back wall
const Bunting: React.FC<{ y: number; z: number; x0: number; x1: number; km: KM; f: number }> = ({ y, z, x0, x1, km, f }) => {
  const n = 12;
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0);
    s.lineTo(0.22, 0);
    s.lineTo(0, -0.42);
    s.lineTo(-0.22, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  const mats = [km.red, km.yellow, km.green, km.blue, km.orange];
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const t = i / (n - 1);
        const x = x0 + (x1 - x0) * t;
        const sag = Math.sin(t * Math.PI) * 0.45;
        return <mesh key={i} geometry={tri} material={mats[i % 5]} position={[x, y - sag, z]} rotation={[0, 0, Math.sin(f * 0.06 + i) * 0.06]} castShadow />;
      })}
    </group>
  );
};

const Plant: React.FC<{ p: V3; km: KM; s?: number }> = ({ p, km, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.3, 0]} r={0.32} r2={0.24} h={0.6} m={km.pot} />
    {Array.from({ length: 7 }).map((_, i) => {
      const a = (i / 7) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.18, 0.95 + (i % 3) * 0.12, Math.sin(a) * 0.18]} rotation={[Math.sin(a) * 0.5, a, Math.cos(a) * 0.5]} material={km.leaf} castShadow>
          <sphereGeometry args={[0.24, 12, 8]} />
        </mesh>
      );
    })}
  </group>
);

const ToyCar: React.FC<{ p: V3; rot: number; km: KM }> = ({ p, rot, km }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <RBox p={[0, 0.2, 0]} s={[0.8, 0.22, 0.42]} m={km.red} />
    <RBox p={[-0.05, 0.38, 0]} s={[0.44, 0.2, 0.38]} m={km.red} />
    <RBox p={[-0.05, 0.38, 0.0]} s={[0.36, 0.14, 0.4]} m={km.glass} />
    {[
      [-0.26, 0.21],
      [0.26, 0.21],
      [-0.26, -0.21],
      [0.26, -0.21],
    ].map(([x, z], i) => (
      <Cyl key={i} p={[x, 0.1, z]} r={0.1} h={0.08} m={km.dark} rot={[Math.PI / 2, 0, 0]} seg={16} />
    ))}
  </group>
);

// ---------- playroom ----------
// floor y=0, back wall z=-4.5, left wall x=-7, door in right wall x=7 (z -2.5..-0.7)
export const Playroom: React.FC<{ f: number; km: KM; ball: V3; ballSpin: number; confetti: number }> = ({ f, km, ball, ballSpin, confetti }) => {
  const blocks: { p: V3; m: THREE.Material; r: number }[] = [
    { p: [-2.6, 0.22, -0.6], m: km.red, r: 0.2 },
    { p: [-2.15, 0.22, -0.75], m: km.blue, r: -0.1 },
    { p: [-2.4, 0.66, -0.68], m: km.yellow, r: 0.4 },
    { p: [-1.7, 0.22, -0.2], m: km.green, r: 0.7 },
  ];
  const conf = useMemo(
    () =>
      Array.from({ length: 110 }).map((_, i) => ({
        x: -6 + R(i + 9000) * 12,
        z: -3.5 + R(i + 9100) * 6,
        y0: 4.5 + R(i + 9200) * 4,
        v: 0.025 + R(i + 9300) * 0.03,
        r: R(i + 9400) * 6,
        c: i % 5,
      })),
    [],
  );
  const cm = [km.red, km.yellow, km.green, km.blue, km.orange];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={km.floor} receiveShadow>
        <planeGeometry args={[14, 12]} />
      </mesh>
      {/* walls */}
      <RBox p={[0, 2.5, -4.6]} s={[14, 5, 0.2]} m={km.wallBlue} />
      <RBox p={[0, 0.55, -4.45]} s={[14, 1.1, 0.1]} m={km.wainscot} />
      <RBox p={[0, 1.12, -4.38]} s={[14, 0.08, 0.14]} m={km.trim} />
      <RBox p={[-7.1, 2.5, 0]} s={[0.2, 5, 12]} m={km.wallYellow} />
      <RBox p={[7.1, 2.5, -3.0]} s={[0.2, 5, 3.0]} m={km.wallYellow} />
      <RBox p={[7.1, 2.5, 2.4]} s={[0.2, 5, 4.6]} m={km.wallYellow} />
      <RBox p={[7.1, 3.9, -0.6]} s={[0.2, 2.2, 1.8]} m={km.wallYellow} />
      {/* door (open a bit) */}
      <RBox p={[7.0, 1.4, -1.55]} s={[0.12, 2.8, 0.12]} m={km.trim} />
      <RBox p={[7.0, 1.4, 0.35]} s={[0.12, 2.8, 0.12]} m={km.trim} />
      <RBox p={[7.0, 2.85, -0.6]} s={[0.12, 0.12, 2.0]} m={km.trim} />
      <group position={[7.0, 0, -1.5]} rotation={[0, -0.55, 0]}>
        <RBox p={[0, 1.38, 0.88]} s={[0.08, 2.76, 1.76]} m={km.door} />
        <Sph p={[-0.08, 1.3, 1.55]} r={0.07} m={km.chrome} />
      </group>
      {/* window with sky */}
      <group position={[-3.2, 2.7, -4.48]}>
        <RBox p={[0, 0, 0]} s={[2.6, 2.0, 0.06]} m={km.glass} />
        <RBox p={[0, 0, 0.05]} s={[2.8, 0.14, 0.14]} m={km.trim} />
        <RBox p={[0, 1.0, 0.05]} s={[2.8, 0.14, 0.14]} m={km.trim} />
        <RBox p={[0, -1.0, 0.05]} s={[2.9, 0.18, 0.22]} m={km.trim} />
        <RBox p={[0, 0, 0.05]} s={[0.12, 2.0, 0.14]} m={km.trim} />
        <RBox p={[-1.35, 0, 0.05]} s={[0.12, 2.0, 0.14]} m={km.trim} />
        <RBox p={[1.35, 0, 0.05]} s={[0.12, 2.0, 0.14]} m={km.trim} />
        <Sph p={[0.7, 0.45, 0.04]} r={0.3} m={new THREE.MeshBasicMaterial({ color: "#FFF4B0" })} />
        {/* curtains */}
        <RBox p={[-1.75, -0.1, 0.18]} s={[0.5, 2.6, 0.08]} m={km.towel} />
        <RBox p={[1.75, -0.1, 0.18]} s={[0.5, 2.6, 0.08]} m={km.towel} />
      </group>
      <Bunting y={4.3} z={-4.42} x0={-6.6} x1={6.6} km={km} f={f} />
      {/* shelf with toys */}
      <group position={[3.2, 0, -4.1]}>
        <RBox p={[0, 1.0, 0]} s={[2.6, 0.1, 0.6]} m={km.wood} />
        <RBox p={[0, 0.05, 0]} s={[2.6, 0.1, 0.6]} m={km.wood} />
        <RBox p={[-1.25, 0.55, 0]} s={[0.1, 1.1, 0.6]} m={km.wood} />
        <RBox p={[1.25, 0.55, 0]} s={[0.1, 1.1, 0.6]} m={km.wood} />
        <RBox p={[0, 1.95, 0]} s={[2.6, 0.1, 0.6]} m={km.wood} />
        <RBox p={[-1.25, 1.5, 0]} s={[0.1, 1.0, 0.6]} m={km.wood} />
        <RBox p={[1.25, 1.5, 0]} s={[0.1, 1.0, 0.6]} m={km.wood} />
        {["red", "blue", "yellow", "green", "orange"].map((c, i) => (
          <RBox key={c} p={[-0.9 + i * 0.36, 1.36, 0]} s={[0.24, 0.62 + (i % 2) * 0.12, 0.4]} m={km[c as keyof KM]} />
        ))}
        <Sph p={[-0.6, 0.38, 0]} r={0.28} m={km.green} />
        <Sph p={[0.5, 0.32, 0]} r={0.22} m={km.red} />
        <Sph p={[0.5, 2.2, 0]} r={0.18} m={km.yellow} />
        <ToyCar p={[-0.5, 2.0, 0]} rot={0} km={km} />
      </group>
      {/* rug + toys */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.6]} material={km.rug} receiveShadow>
        <circleGeometry args={[2.6, 64]} />
      </mesh>
      {blocks.map((b, i) => (
        <RBox key={i} p={b.p} s={[0.42, 0.42, 0.42]} m={b.m} rot={[0, b.r, 0]} />
      ))}
      <ToyCar p={[1.9, 0, 0.6]} rot={-0.6} km={km} />
      <mesh position={ball} rotation={[0, 0, -ballSpin]} material={km.ball} castShadow receiveShadow>
        <sphereGeometry args={[0.36, 32, 20]} />
      </mesh>
      {/* little table with an orange */}
      <group position={[-5.0, 0, -2.4]}>
        <Cyl p={[0, 0.62, 0]} r={0.7} h={0.08} m={km.white} seg={32} />
        <Cyl p={[0, 0.3, 0]} r={0.08} h={0.6} m={km.wood} />
        <Cyl p={[0, 0.03, 0]} r={0.4} h={0.06} m={km.wood} />
        <Sph p={[0.1, 0.86, 0.05]} r={0.2} m={km.orange} seg={28} />
        <RBox p={[0.12, 1.07, 0.05]} s={[0.04, 0.08, 0.04]} m={km.wood} />
        <mesh position={[0.2, 1.08, 0.05]} rotation={[0, 0, -0.6]} material={km.leaf}>
          <sphereGeometry args={[0.07, 10, 6]} />
        </mesh>
        <Sph p={[-0.25, 0.8, -0.15]} r={0.14} m={km.orange} seg={20} />
      </group>
      <Plant p={[-6.2, 0, -3.8]} km={km} s={1.3} />
      <Plant p={[6.2, 0, -3.8]} km={km} s={1.0} />
      {/* wall pictures */}
      <RBox p={[0.6, 2.9, -4.47]} s={[1.3, 1.0, 0.06]} m={km.trim} />
      <RBox p={[0.6, 2.9, -4.43]} s={[1.1, 0.8, 0.04]} m={km.wallYellow} />
      <Sph p={[0.6, 2.95, -4.4]} r={0.22} m={km.orange} />
      {/* confetti */}
      {confetti > 0 &&
        conf.map((c, i) => {
          const y = c.y0 - (f * c.v * 1.2) % 9;
          return (
            <mesh key={i} position={[c.x + Math.sin(f * 0.05 + i) * 0.2, y, c.z]} rotation={[f * 0.1 + c.r, f * 0.07 + c.r, 0]} material={cm[c.c]}>
              <planeGeometry args={[0.12, 0.2]} />
            </mesh>
          );
        })}
    </group>
  );
};

// ---------- bathroom ----------
// floor y=0, back wall z=-3, left wall x=-5. Potty at (0.6,0,-0.6); sink + stool at (-2.6,0,-2.6).
export const Bathroom: React.FC<{ f: number; km: KM; bubbles: number }> = ({ f, km, bubbles }) => {
  const potty = useMemo(() => {
    const pts = [
      [0, 0],
      [0.5, 0.02],
      [0.56, 0.12],
      [0.5, 0.42],
      [0.52, 0.5],
      [0.44, 0.52],
      [0.4, 0.2],
      [0, 0.2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const bub = useMemo(
    () =>
      Array.from({ length: 26 }).map((_, i) => ({
        x: -2.6 + (R(i + 700) - 0.5) * 1.6,
        z: -2.2 + (R(i + 710) - 0.5) * 1.2,
        r: 0.06 + R(i + 720) * 0.14,
        v: 0.012 + R(i + 730) * 0.02,
        o: R(i + 740) * 3,
      })),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={km.tileFloor} receiveShadow>
        <planeGeometry args={[12, 10]} />
      </mesh>
      <RBox p={[0, 2.5, -3.1]} s={[12, 5, 0.2]} m={km.tile} />
      <RBox p={[0, 1.6, -2.98]} s={[12, 0.18, 0.06]} m={km.blue} />
      <RBox p={[-5.1, 2.5, 0]} s={[0.2, 5, 10]} m={km.tile} />
      <RBox p={[5.1, 2.5, 0]} s={[0.2, 5, 10]} m={km.wallYellow} />
      {/* bathtub with duck */}
      <group position={[3.2, 0, -2.2]}>
        <RBox p={[0, 0.5, 0]} s={[3.0, 1.0, 1.4]} m={km.white} />
        <RBox p={[0, 0.95, 0]} s={[2.6, 0.12, 1.0]} m={new THREE.MeshStandardMaterial({ color: "#8FDCF5", roughness: 0.1 })} />
        <group position={[-0.4, 1.12, 0.1]} rotation={[0, 0.5 + Math.sin(f * 0.05) * 0.1, 0]}>
          <Sph p={[0, 0, 0]} r={0.2} m={km.duck} />
          <Sph p={[0.12, 0.2, 0]} r={0.13} m={km.duck} />
          <RBox p={[0.25, 0.18, 0]} s={[0.1, 0.05, 0.08]} m={km.orange} />
        </group>
        <Cyl p={[1.2, 1.4, -0.6]} r={0.05} h={0.6} m={km.chrome} />
      </group>
      {/* sink + mirror + stool */}
      <group position={[-2.6, 0, -2.6]}>
        <RBox p={[0, 0.9, 0]} s={[1.4, 0.18, 0.8]} m={km.white} />
        <Cyl p={[0, 0.45, 0]} r={0.16} h={0.9} m={km.white} />
        <Cyl p={[0, 1.15, -0.28]} r={0.05} h={0.35} m={km.chrome} />
        <RBox p={[0, 1.3, -0.14]} s={[0.06, 0.06, 0.3]} m={km.chrome} />
        <RBox p={[0, 2.1, -0.36]} s={[1.2, 1.0, 0.05]} m={km.mirror} />
        <RBox p={[0, 2.1, -0.38]} s={[1.36, 1.16, 0.04]} m={km.trim} />
        <Cyl p={[0.5, 1.12, 0.1]} r={0.08} h={0.26} m={km.towel} />
        <group position={[0, 0, 0.9]}>
          <RBox p={[0, 0.36, 0]} s={[0.9, 0.08, 0.5]} m={km.green} />
          <RBox p={[-0.35, 0.16, 0]} s={[0.08, 0.32, 0.46]} m={km.green} />
          <RBox p={[0.35, 0.16, 0]} s={[0.08, 0.32, 0.46]} m={km.green} />
        </group>
      </group>
      {/* towel on hook */}
      <RBox p={[-4.95, 1.6, -1.0]} s={[0.06, 1.2, 0.8]} m={km.towel} />
      <Cyl p={[-4.95, 2.25, -1.0]} r={0.05} h={0.9} m={km.chrome} rot={[Math.PI / 2, 0, 0]} />
      {/* the potty */}
      <group position={[0.6, 0, -0.6]}>
        <mesh geometry={potty} material={km.potty} castShadow receiveShadow />
        <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} material={km.pottySeat} castShadow>
          <torusGeometry args={[0.43, 0.07, 14, 40]} />
        </mesh>
        <RBox p={[0, 0.6, -0.48]} s={[0.7, 0.4, 0.1]} m={km.potty} />
      </group>
      <Plant p={[4.3, 0, 1.2]} km={km} s={0.9} />
      {/* soap bubbles */}
      {bubbles > 0 &&
        bub.map((b, i) => {
          const t = (f * b.v + b.o) % 3;
          return (
            <group key={i} position={[b.x + Math.sin(f * 0.04 + i) * 0.25, 1.1 + t, b.z]} scale={bubbles}>
              <mesh material={km.bubble}>
                <sphereGeometry args={[b.r, 16, 12]} />
              </mesh>
              <mesh position={[-b.r * 0.35, b.r * 0.35, b.r * 0.6]}>
                <sphereGeometry args={[b.r * 0.18, 8, 6]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};

export { Box };
