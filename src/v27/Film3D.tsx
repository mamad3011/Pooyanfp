// V27 · «بادگیر» نسخه‌ی سه‌بعدی: همه‌ی پس‌زمینه‌ها three.js (نور، سایه، مه، آب، پرتو نور) + «اوستا»ی دوبعدی، زیرنویس و گرید رنگ.
// ۱۰۸۰×۱۹۲۰، ۳۰fps، ۶۳۰ فریم. رندر روی CPU (swangle) با concurrency=2.
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { BASE, Caption, Defs, Man, Thermo, blink, manS1, manS4, manS6 } from "./Video";
import { Box, City, Dome, GOLD, Look, M, NOON, R, Tower, mudTex, skyTex } from "./Rooftop3D";

export const V27F_FRAMES = 630;
export const V27F_LOOK = [4, 40, 88, 100, 112, 150, 176, 200, 240, 270, 300, 326, 345, 385, 430, 470, 500, 540, 600];

type V3 = [number, number, number];
const EIO = Easing.bezier(0.45, 0, 0.25, 1);
const EOUT = Easing.bezier(0.16, 0.8, 0.3, 1);
const EBACK = Easing.bezier(0.3, 1.6, 0.5, 1);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (f: number, a: number, b: number) => cl((f - a) / (b - a));
function kf(f: number, keys: [number, number][], e: (t: number) => number = EIO): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return v0 + (v1 - v0) * e(f1 === f0 ? 1 : (f - f0) / (f1 - f0));
  }
  return keys[keys.length - 1][1];
}
function kv(f: number, keys: [number, V3][], e: (t: number) => number = EIO): V3 {
  return [0, 1, 2].map((i) => kf(f, keys.map(([k, v]) => [k, v[i]] as [number, number]), e)) as V3;
}
const hexMix = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), cl(t)).getHexString();

// ---------- environment ----------
const COOLHALL: Look = { skyT: "#0E5FC8", skyM: "#5AB2F2", skyB: "#FFE2A6", sun: "#FFF0CF", sunI: 1.3, hemiS: "#A6D8FF", hemiG: "#C98F58", hemiI: 1.05, sunPos: [-6, 18, 10], fog: "#9CCBE6", exp: 1.0 };
const SECTION: Look = { skyT: "#1166CC", skyM: "#62B6F0", skyB: "#FFE4AE", sun: "#FFF2D6", sunI: 3.0, hemiS: "#8EC6FF", hemiG: "#C9874A", hemiI: 1.2, sunPos: [-9, 16, 14], fog: "#FFE0AE", exp: 1.1 };

export const Env: React.FC<{ look: Look; near: number; far: number }> = ({ look, near, far }) => {
  const { scene, gl } = useThree();
  useLayoutEffect(() => {
    const bg = skyTex(look.skyT, look.skyM, look.skyB);
    scene.background = bg;
    scene.fog = new THREE.Fog(look.fog, near, far);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = look.exp;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    return () => bg.dispose();
  }, [scene, gl, look, near, far]);
  return null;
};

export const CamRig: React.FC<{ pos: V3; look: V3; fov: number; roll?: number }> = ({ pos, look, fov, roll = 0 }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(...look);
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov;
  pc.near = 0.1;
  pc.far = 600;
  pc.updateProjectionMatrix();
  return null;
};

export const Lights: React.FC<{ look: Look; target?: V3; span?: number }> = ({ look, target = [0, 0, -6], span = 30 }) => {
  const light = useMemo(() => new THREE.DirectionalLight(), []);
  useLayoutEffect(() => {
    light.target.position.set(...target);
    light.target.updateMatrixWorld();
  }, [light, target]);
  return (
    <>
      <hemisphereLight args={[look.hemiS, look.hemiG, look.hemiI]} />
      <primitive
        object={light}
        position={[target[0] + look.sunPos[0], target[1] + look.sunPos[1], target[2] + look.sunPos[2]]}
        intensity={look.sunI}
        color={look.sun}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <primitive object={light.target} />
    </>
  );
};

function glowTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.18, "rgba(255,255,255,0.55)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.12)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const Sun: React.FC<{ p: V3; r: number; core: string; glow: string; gs?: number }> = ({ p, r, core, glow, gs = 14 }) => {
  const tex = useMemo(glowTex, []);
  return (
    <group position={p}>
      <sprite scale={[r * gs, r * gs, 1]}>
        <spriteMaterial map={tex} color={glow} transparent opacity={0.85} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <mesh>
        <sphereGeometry args={[r, 32, 16]} />
        <meshBasicMaterial color={core} fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ---------- shared materials ----------
type MM = M & {
  plaster: THREE.Material;
  plaster2: THREE.Material;
  cut: THREE.Material;
  earth: THREE.Material;
  water: THREE.MeshStandardMaterial;
  tile: THREE.Material;
  tile2: THREE.Material;
  rug: THREE.Material;
  clay: THREE.Material;
  cloth: THREE.Material;
  flag: THREE.Material;
  niche: THREE.Material;
  ink: THREE.Material;
  floor: THREE.Material;
};
export function tex(draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1], size = 256): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function speckle(g: CanvasRenderingContext2D, seed: number, n = 900, a = 0.08) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = R(seed + i) > 0.5 ? `rgba(255,245,225,${a})` : `rgba(80,40,15,${a})`;
    const s = 1 + R(seed + 7000 + i) * 4;
    g.fillRect(R(seed + 14000 + i) * 256, R(seed + 21000 + i) * 256, s, s);
  }
}
function useMats(): MM {
  return useMemo(() => {
    const st = (base: string, seed: number, bricks: boolean, rep: number) => {
      const t = mudTex(base, seed, bricks);
      t.repeat.set(rep, rep);
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.93 });
    };
    const plain = (color: string, rough = 0.9) => new THREE.MeshStandardMaterial({ color, roughness: rough });
    const plasterT = tex((g) => {
      g.fillStyle = "#F1DDB8";
      g.fillRect(0, 0, 256, 256);
      speckle(g, 100, 1400, 0.06);
    }, [2, 2]);
    const cutT = tex((g) => {
      g.fillStyle = "#8F4E2A";
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "#6B3519";
      g.lineWidth = 10;
      for (let i = -256; i < 512; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 256, 256);
        g.stroke();
      }
    }, [3, 3]);
    const earthT = tex((g) => {
      g.fillStyle = "#9A6434";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        g.fillStyle = R(300 + i) > 0.5 ? "#7A4A22" : "#B47A44";
        g.beginPath();
        g.ellipse(R(400 + i) * 256, R(500 + i) * 256, 4 + R(600 + i) * 10, 3 + R(700 + i) * 6, 0, 0, Math.PI * 2);
        g.fill();
      }
    }, [4, 1]);
    const tileT = tex((g) => {
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          g.fillStyle = (x + y) % 2 ? "#1C83B8" : "#3EC3D9";
          g.fillRect(x * 32, y * 32, 32, 32);
          g.fillStyle = "#F4E9D0";
          g.beginPath();
          g.arc(x * 32 + 16, y * 32 + 16, 5, 0, Math.PI * 2);
          g.fill();
        }
      g.strokeStyle = "#0E4D6E";
      g.lineWidth = 2;
      for (let i = 0; i <= 256; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 256);
        g.moveTo(0, i);
        g.lineTo(256, i);
        g.stroke();
      }
    }, [2, 2]);
    const rugT = tex((g) => {
      g.fillStyle = "#9E1F24";
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "#E8B04A";
      g.lineWidth = 8;
      g.strokeRect(14, 14, 228, 228);
      g.strokeStyle = "#1E2F5E";
      g.lineWidth = 12;
      g.strokeRect(30, 30, 196, 196);
      g.fillStyle = "#E8B04A";
      g.beginPath();
      g.moveTo(128, 60);
      g.lineTo(196, 128);
      g.lineTo(128, 196);
      g.lineTo(60, 128);
      g.closePath();
      g.fill();
      g.fillStyle = "#1E2F5E";
      g.beginPath();
      g.moveTo(128, 92);
      g.lineTo(164, 128);
      g.lineTo(128, 164);
      g.lineTo(92, 128);
      g.closePath();
      g.fill();
      speckle(g, 900, 600, 0.07);
    });
    const water = new THREE.MeshStandardMaterial({ color: "#2CC1DA", roughness: 0.08, metalness: 0.15, emissive: "#0B5E78", emissiveIntensity: 0.35, transparent: true, opacity: 0.92 });
    return {
      wall: st("#EDB377", 1, true, 1),
      wall2: st("#E2A266", 2, true, 1),
      roof: st("#E9AE6C", 3, false, 30),
      dark: plain("#2A140A", 1),
      wood: plain("#6B3E1E"),
      dome: st("#EDB678", 4, false, 2),
      cap: st("#F2C38A", 5, false, 1),
      plaster: new THREE.MeshStandardMaterial({ map: plasterT, roughness: 0.95 }),
      plaster2: new THREE.MeshStandardMaterial({ map: plasterT, color: "#E2C79C", roughness: 0.95 }),
      cut: new THREE.MeshStandardMaterial({ map: cutT, roughness: 1 }),
      earth: new THREE.MeshStandardMaterial({ map: earthT, roughness: 1 }),
      water,
      tile: new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.35 }),
      tile2: plain("#1F7FA8", 0.4),
      rug: new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 }),
      clay: plain("#B8653A", 0.85),
      cloth: plain("#E9E1CF", 1),
      flag: new THREE.MeshStandardMaterial({ color: "#E8463A", roughness: 0.9, side: THREE.DoubleSide }),
      niche: plain("#CDA674", 0.95),
      ink: new THREE.MeshBasicMaterial({ color: "#2A1A10", side: THREE.BackSide }),
      floor: st("#D99A5E", 6, true, 3),
    };
  }, []);
}

// ---------- props ----------
export const Jar: React.FC<{ p: V3; s: number; m: THREE.Material }> = ({ p, s, m }) => {
  const geo = useMemo(() => {
    const pts = [
      [0, 0],
      [0.32, 0.02],
      [0.5, 0.35],
      [0.52, 0.6],
      [0.38, 0.92],
      [0.2, 1.02],
      [0.24, 1.12],
      [0.18, 1.14],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 28);
  }, []);
  return <mesh geometry={geo} material={m} position={p} scale={s} castShadow receiveShadow />;
};

const Ladder: React.FC<{ p: V3; rot: number; m: THREE.Material }> = ({ p, rot, m }) => (
  <group position={p} rotation={[rot, 0, 0]}>
    <Box p={[-0.32, 1.5, 0]} s={[0.09, 3, 0.09]} m={m} />
    <Box p={[0.32, 1.5, 0]} s={[0.09, 3, 0.09]} m={m} />
    {Array.from({ length: 7 }).map((_, i) => (
      <Box key={i} p={[0, 0.3 + i * 0.42, 0]} s={[0.64, 0.06, 0.07]} m={m} />
    ))}
  </group>
);

const archShape = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h * 0.62);
  s.quadraticCurveTo(-w / 2, h * 0.93, 0, h);
  s.quadraticCurveTo(w / 2, h * 0.93, w / 2, h * 0.62);
  s.lineTo(w / 2, 0);
  s.lineTo(-w / 2, 0);
  return s;
};
// pointed-arch niche on a wall facing +z: recess + raised frame + muqarnas rows
const Niche: React.FC<{ p: V3; w: number; h: number; mm: MM; rows?: number }> = ({ p, w, h, mm, rows = 3 }) => {
  const g = useMemo(() => {
    const inner = new THREE.ShapeGeometry(archShape(w, h), 24);
    const outer = archShape(w + 0.36, h + 0.26);
    outer.holes.push(archShape(w, h) as unknown as THREE.Path);
    const frame = new THREE.ExtrudeGeometry(outer, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 });
    const small = new THREE.ExtrudeGeometry(archShape(0.5, 0.5), { depth: 0.08, bevelEnabled: false, curveSegments: 12 });
    return { inner, frame, small };
  }, [w, h]);
  return (
    <group position={p}>
      <mesh geometry={g.inner} material={mm.niche} position={[0, 0, 0.005]} receiveShadow />
      <mesh geometry={g.frame} material={mm.plaster} receiveShadow castShadow />
      {Array.from({ length: rows }).map((_, r) => {
        const n = rows - r + 2;
        const y = h * 0.62 + r * 0.32;
        const span = w * (1 - r * 0.22) * 0.9;
        return Array.from({ length: n }).map((_, i) => (
          <mesh key={`${r}-${i}`} geometry={g.small} material={mm.plaster2} position={[-span / 2 + (i + 0.5) * (span / n), y - 0.25, 0.01]} scale={[span / n / 0.5, 0.6, 1]} castShadow />
        ));
      })}
    </group>
  );
};

// ---------- air streaks (3D tubes with an outline and an arrow head) ----------
type Path3 = { curve: THREE.CatmullRomCurve3; L: number };
const mkPath = (pts: V3[]): Path3 => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  return { curve, L: curve.getLength() };
};
const Streak: React.FC<{ path: Path3; s0: number; s1: number; r: number; color: string; head: boolean; ink: THREE.Material }> = ({ path, s0, s1, r, color, head, ink }) => {
  const built = useMemo(() => {
    const a = cl(s0 / path.L);
    const b = cl(s1 / path.L);
    if (b - a < 0.004) return null;
    const n = 14;
    const pts = Array.from({ length: n + 1 }).map((_, i) => path.curve.getPointAt(lerp(a, b, i / n)));
    const sub = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(sub, 28, r, 10, false);
    const out = new THREE.TubeGeometry(sub, 28, r * 1.45, 10, false);
    const tip = pts[n];
    const dir = path.curve.getTangentAt(b).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return { tube, out, tip, q };
  }, [path, s0, s1, r]);
  useEffect(
    () => () => {
      built?.tube.dispose();
      built?.out.dispose();
    },
    [built],
  );
  if (!built) return null;
  return (
    <group>
      <mesh geometry={built.out} material={ink} />
      <mesh geometry={built.tube}>
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {head && (
        <group position={built.tip} quaternion={built.q}>
          <mesh position={[0, r * 1.3, 0]}>
            <coneGeometry args={[r * 2.6, r * 4.2, 16]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
          <mesh position={[0, r * 1.3, 0]} scale={1.18}>
            <coneGeometry args={[r * 2.6, r * 4.2, 16]} />
            <primitive object={ink} attach="material" />
          </mesh>
        </group>
      )}
    </group>
  );
};
const Flow: React.FC<{ path: Path3; f: number; f0: number; speed: number; n: number; len: number; r: number; reveal: number; color: (u: number) => string; ink: THREE.Material; fade?: number }> = ({ path, f, f0, speed, n, len, r, reveal, color, ink, fade = 1 }) => {
  if (fade <= 0.01) return null;
  const front = path.L * reveal + len;
  return (
    <group scale={1}>
      {Array.from({ length: n }).map((_, k) => {
        const head = (Math.max(0, f - f0) * speed + (k * (path.L + len)) / n) % (path.L + len);
        if (head - len > front) return null;
        const h = Math.min(head, front, path.L);
        return <Streak key={k} path={path} s0={head - len} s1={h} r={r * fade} color={color(h / path.L)} head={head <= front && head <= path.L} ink={ink} />;
      })}
    </group>
  );
};

// ---------- world A: rooftops (S1, S2, S6) ----------
const HERO: V3 = [-3.7, 0, -9.5];
const HERO_W = 1.9;
const HERO_H = 9.5;
const HERO_ROT = 0.25;
function slitWorld(i: number): V3 {
  const yaw = HERO_ROT;
  const lx = (i - 1) * 0.44;
  const lz = HERO_W / 2 + 0.05;
  return [HERO[0] + Math.cos(yaw) * lx + Math.sin(yaw) * lz, HERO_H - HERO_H * 0.13, HERO[2] - Math.sin(yaw) * lx + Math.cos(yaw) * lz];
}
const ROOF_WIND = [0, 1, 2].map((i) => {
  const e = slitWorld(i);
  return mkPath([
    [-20, 8.0 + i * 0.6, -1.5 - i],
    [-13, 9.6 - i * 0.2, -4 - i * 0.5],
    [-7.5, 8.9 + i * 0.25, -6.2],
    [e[0] - 0.6, e[1] + 0.05, e[2] + 1.1],
    [e[0], e[1], e[2] - 0.4],
  ]);
});

const Rooftops: React.FC<{ f: number; mm: MM; gold: boolean; wind: number }> = ({ f, mm, gold, wind }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={mm.roof} receiveShadow>
      <planeGeometry args={[40, 40]} />
    </mesh>
    {/* parapet with drain spouts */}
    <Box p={[0, 0.45, -3.2]} s={[24, 0.9, 0.45]} m={mm.wall} />
    <Box p={[0, 0.93, -3.2]} s={[24.2, 0.08, 0.6]} m={mm.cap} />
    {[-6, -1.5, 3.5].map((x) => (
      <Box key={x} p={[x, 0.7, -2.85]} s={[0.16, 0.14, 0.5]} m={mm.wood} />
    ))}
    {/* rooftop props */}
    <Jar p={[3.3, 0, -1.6]} s={0.9} m={mm.clay} />
    <Jar p={[4.1, 0, -2.1]} s={0.65} m={mm.clay} />
    <Jar p={[-3.4, 0, -1.9]} s={0.7} m={mm.clay} />
    <Ladder p={[-5.4, 0, -2.6]} rot={-0.32} m={mm.wood} />
    <mesh position={[2.2, 0.09, 0.6]} rotation={[0, 0.3, Math.PI / 2]} material={mm.rug} castShadow receiveShadow>
      <cylinderGeometry args={[0.18, 0.18, 2.4, 20]} />
    </mesh>
    <mesh position={[-1.8, 0.012, 0.4]} rotation={[-Math.PI / 2, 0, 0.12]} material={mm.rug} receiveShadow>
      <planeGeometry args={[2.6, 1.6]} />
    </mesh>
    {/* clothes line */}
    <Box p={[6.5, 1.2, -1.2]} s={[0.08, 2.4, 0.08]} m={mm.wood} />
    <Box p={[9.5, 1.2, -1.6]} s={[0.08, 2.4, 0.08]} m={mm.wood} />
    <mesh position={[8, 2.2, -1.4]} rotation={[0, 0.13, 0]} material={mm.cloth} castShadow>
      <boxGeometry args={[1.0, 0.9, 0.02]} />
    </mesh>
    {/* hero tower + neighbours */}
    <Tower x={HERO[0]} y={0} z={HERO[2]} w={HERO_W} h={HERO_H} m={mm} rot={HERO_ROT} />
    <Box p={[HERO[0], 0.6, HERO[2]]} s={[3.2, 1.2, 3.2]} m={mm.wall2} />
    <Box p={[5.6, -0.4, -8.5]} s={[6, 3.6, 5]} m={mm.wall2} />
    <Dome x={5.6} y={1.4} z={-8.5} r={2.4} m={mm} />
    <Box p={[-1.2, -1.2, -11]} s={[5, 3.6, 4]} m={mm.wall} />
    <Tower x={2.2} y={0.6} z={-15} w={1.3} h={7} m={mm} rot={-0.2} />
    <City m={mm} />
    {/* distant mountains */}
    {[-120, -60, 0, 70, 130].map((x, i) => (
      <mesh key={x} position={[x, -3, -230]} material={mm.wall2}>
        <coneGeometry args={[55 + R(i + 77) * 30, 30 + R(i + 88) * 26, 5]} />
      </mesh>
    ))}
    <Sun p={gold ? [26, 20, -193] : [27, 63, -143]} r={gold ? 7 : 4.6} core={gold ? "#FFC27A" : "#FFFBEA"} glow={gold ? "#FF8A50" : "#FFE6A8"} gs={gold ? 18 : 14} />
    {wind > 0 &&
      ROOF_WIND.map((p, i) => (
        <Flow key={i} path={p} f={f} f0={126 + i * 4} speed={0.42} n={2} len={6.5} r={0.11} reveal={wind} color={() => "#FFFFFF"} ink={mm.ink} />
      ))}
  </group>
);

// ---------- world B: the cut-away house (S3, S4, S5) ----------
// x: -6..6, z: -8..0 (front cut at z=0), floor y=0, roof slab y=6.2..6.6, tower shaft x 1.5..3.5 z -5..-3 up to y=12.
const SH = { x0: 1.5, x1: 3.5, z0: -5, z1: -3 };
const COOL_PATH = mkPath([
  [-16, 10.9, -3.6],
  [-8, 11.2, -3.8],
  [-1, 10.9, -4],
  [1.2, 10.85, -4],
  [2.0, 10.3, -4],
  [2.0, 8.0, -4],
  [2.0, 6.0, -4],
  [2.05, 4.0, -4],
  [2.6, 1.6, -3.6],
  [2.6, 0.55, -3.0],
  [1.0, 0.45, -2.6],
  [-0.6, 0.9, -2.3],
  [-1.6, 1.1, -2.3],
  [-3.2, 1.4, -2.2],
  [-4.8, 2.0, -2.0],
]);
const HOT_PATH = mkPath([
  [-4.6, 1.6, -2.4],
  [-2.6, 2.2, -2.4],
  [-1.6, 1.8, -2.4],
  [0.4, 3.0, -3.4],
  [2.6, 5.0, -4],
  [3.0, 6.6, -4],
  [3.0, 9.0, -4],
  [3.05, 10.6, -4],
  [4.2, 11.0, -4],
  [6.5, 12.2, -4],
  [9, 14.5, -4],
]);
const INTAKE_PATH = mkPath([
  [-13, 1.0, -1.2],
  [-8, 1.0, -2.0],
  [-6.2, 1.0, -2.3],
  [-3.5, 0.9, -2.3],
  [-1.6, 0.8, -2.3],
  [0.6, 0.5, -2.8],
  [2.5, 0.4, -3.3],
]);

const FlagCloth: React.FC<{ f: number; windy: number; m: THREE.Material }> = ({ f, windy, m }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.4, 0.8, 14, 6);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x0 = pos.getX(i) + 0.7; // 0..1.4 from the pole
      const y0 = pos.getY(i);
      const t = x0 / 1.4;
      const wave = Math.sin(t * 6 - f * 0.45) * 0.12 * t * windy;
      // limp: hangs down along the pole
      const lx = lerp(x0 * 0.12, x0, windy);
      const ly = lerp(y0 - x0 * 0.85, y0, windy);
      pos.setXYZ(i, lx, ly, wave + (1 - windy) * Math.sin(t * 3) * 0.05);
    }
    g.computeVertexNormals();
    return g;
  }, [f, windy]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={m} position={[0, -0.4, 0]} castShadow />;
};

const House: React.FC<{ f: number; mm: MM; mode: "cool" | "hot" | "hall" }> = ({ f, mm, mode }) => {
  const W = 0.4;
  const cutCap = (p: V3, s: [number, number]) => (
    <mesh position={[p[0], p[1], 0.012]} material={mm.cut}>
      <planeGeometry args={s} />
    </mesh>
  );
  const ripple = [0, 1, 2].map((i) => (f * 0.018 + i / 3) % 1);
  const windy = mode === "hot" ? 1 - win(f, 424, 448) : 1;
  return (
    <group>
      {/* ground: deep block + top layer with the house footprint and the pool pit left open */}
      <mesh position={[0, -2.0, -20]} material={mm.earth} receiveShadow>
        <boxGeometry args={[80, 2.4, 40]} />
      </mesh>
      <Box p={[-23, -0.4, -4]} s={[34, 0.8, 8]} m={mm.earth} />
      <Box p={[23, -0.4, -4]} s={[34, 0.8, 8]} m={mm.earth} />
      <Box p={[0, -0.4, -24]} s={[80, 0.8, 32]} m={mm.earth} />
      <Box p={[-3.5, -0.5, -4]} s={[9, 0.6, 8]} m={mm.earth} />
      <Box p={[5.5, -0.5, -4]} s={[1, 0.6, 8]} m={mm.earth} />
      <Box p={[3, -0.5, -0.75]} s={[4, 0.6, 1.5]} m={mm.earth} />
      <Box p={[3, -0.5, -6.75]} s={[4, 0.6, 2.5]} m={mm.earth} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -24]} material={mm.roof} receiveShadow>
        <planeGeometry args={[80, 32]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-23, 0.001, -4]} material={mm.roof} receiveShadow>
        <planeGeometry args={[34, 8]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[23, 0.001, -4]} material={mm.roof} receiveShadow>
        <planeGeometry args={[34, 8]} />
      </mesh>
      {/* floor slab of the house (with the pool hole) */}
      <Box p={[-3.75, -0.1, -4]} s={[4.5, 0.2, 8]} m={mm.floor} />
      <Box p={[-0.25, -0.1, -4]} s={[2.5, 0.2, 8]} m={mm.floor} />
      <Box p={[5.5, -0.1, -4]} s={[1, 0.2, 8]} m={mm.floor} />
      <Box p={[3, -0.1, -0.75]} s={[4, 0.2, 1.5]} m={mm.floor} />
      <Box p={[3, -0.1, -6.75]} s={[4, 0.2, 2.5]} m={mm.floor} />
      {/* pool: x 1..5, z -5.5..-1.5, sunk 0.6 */}
      <Box p={[3, -0.7, -3.5]} s={[4, 0.1, 4]} m={mm.tile} />
      <Box p={[1.0, -0.4, -3.5]} s={[0.05, 0.6, 4]} m={mm.tile} />
      <Box p={[5.0, -0.4, -3.5]} s={[0.05, 0.6, 4]} m={mm.tile} />
      <Box p={[3, -0.4, -5.5]} s={[4, 0.6, 0.05]} m={mm.tile} />
      <Box p={[3, -0.4, -1.5]} s={[4, 0.6, 0.05]} m={mm.tile} />
      {[
        [3, 0.03, -1.42, 4.3, 0.14],
        [3, 0.03, -5.58, 4.3, 0.14],
      ].map(([x, y, z, w, d], i) => (
        <Box key={i} p={[x, y, z]} s={[w, 0.08, d]} m={mm.tile2} />
      ))}
      <Box p={[0.92, 0.03, -3.5]} s={[0.14, 0.08, 4.3]} m={mm.tile2} />
      <Box p={[5.08, 0.03, -3.5]} s={[0.14, 0.08, 4.3]} m={mm.tile2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, -0.14, -3.5]} material={mm.water}>
        <planeGeometry args={[3.95, 3.95]} />
      </mesh>
      {ripple.map((ph, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[3, -0.12, -3.6]} scale={0.2 + ph * 1.7}>
          <ringGeometry args={[0.95, 1, 48]} />
          <meshBasicMaterial color="#E8FFFF" transparent opacity={0.6 * (1 - ph)} depthWrite={false} />
        </mesh>
      ))}
      {/* walls */}
      <Box p={[-6 + W / 2, 3.1, -4]} s={[W, 6.2, 8]} m={mm.plaster} />
      <Box p={[6 - W / 2, 3.1, -4]} s={[W, 6.2, 8]} m={mm.plaster} />
      <Box p={[0, 3.1, -8 + W / 2]} s={[12, 6.2, W]} m={mm.plaster} />
      {/* outside skin of side walls */}
      <Box p={[-6.02, 3.1, -4]} s={[0.04, 6.2, 8]} m={mm.wall} />
      <Box p={[6.02, 3.1, -4]} s={[0.04, 6.2, 8]} m={mm.wall} />
      {/* left exterior door gap: z -3..-1.6, y 0..2.2 (cut from the wall by an overlay) */}
      <Box p={[-6 + W / 2, 1.1, -2.3]} s={[W + 0.1, 2.2, 1.4]} m={mm.dark} />
      {/* partition x=-1.5 with door z -3..-1.6 */}
      <Box p={[-1.5, 3.1, -5.5]} s={[W, 6.2, 5]} m={mm.plaster} />
      <Box p={[-1.5, 4.2, -2.3]} s={[W, 4.0, 1.4]} m={mm.plaster} />
      <Box p={[-1.5, 3.1, -0.8]} s={[W, 6.2, 1.6]} m={mm.plaster} />
      {/* upper floor of the left rooms */}
      <Box p={[-3.75, 3.2, -4]} s={[4.5, 0.3, 8]} m={mm.plaster2} />
      <mesh position={[-3.75, 3.36, -4.6]} rotation={[-Math.PI / 2, 0, 0]} material={mm.rug} receiveShadow>
        <planeGeometry args={[3.2, 2.2]} />
      </mesh>
      <mesh position={[-3.6, 0.012, -4.2]} rotation={[-Math.PI / 2, 0, 0]} material={mm.rug} receiveShadow>
        <planeGeometry args={[3.0, 2.4]} />
      </mesh>
      {[-4.6, -3.6, -2.6].map((x) => (
        <mesh key={x} position={[x, 0.22, -7.5]} material={mm.flag} castShadow>
          <boxGeometry args={[0.8, 0.44, 0.4]} />
        </mesh>
      ))}
      <Jar p={[-5.3, 3.35, -7.2]} s={0.6} m={mm.clay} />
      {/* back-wall niches */}
      <Niche p={[3, 0, -8 + W + 0.001]} w={2.6} h={4.6} mm={mm} rows={0} />
      <Niche p={[3, 1.4, -8 + W + 0.03]} w={1.3} h={2.6} mm={mm} rows={0} />
      <Niche p={[0.2, 0.6, -8 + W + 0.001]} w={1.0} h={2.2} mm={mm} rows={0} />
      <Niche p={[5.2, 0.6, -8 + W + 0.001]} w={0.9} h={2.0} mm={mm} rows={0} />
      <Niche p={[-3.75, 3.6, -8 + W + 0.001]} w={1.4} h={2.0} mm={mm} rows={0} />
      <Niche p={[-3.75, 0.2, -8 + W + 0.001]} w={1.6} h={2.4} mm={mm} rows={0} />
      {/* roof slab with shaft hole */}
      <Box p={[-2.25, 6.4, -4]} s={[7.5, 0.4, 8]} m={mm.plaster2} />
      <Box p={[4.75, 6.4, -4]} s={[2.5, 0.4, 8]} m={mm.plaster2} />
      <Box p={[2.5, 6.4, -1.5]} s={[2, 0.4, 3]} m={mm.plaster2} />
      <Box p={[2.5, 6.4, -6.5]} s={[2, 0.4, 3]} m={mm.plaster2} />
      <Box p={[0, 6.62, -4]} s={[12.2, 0.06, 8.2]} m={mm.cap} />
      {/* tower: walls x0-0.2 and x1+0.2 with openings at y 10..11.6, back wall, partition; front left open */}
      {[SH.x0 - 0.1, SH.x1 + 0.1].map((x) => (
        <group key={x}>
          <Box p={[x, 8.3, -4]} s={[0.2, 3.4, 2.4]} m={mm.wall} />
          <Box p={[x, 11.8, -4]} s={[0.2, 0.4, 2.4]} m={mm.wall} />
          <mesh position={[x, 8.3, SH.z1 + 0.21]} material={mm.cut}>
            <planeGeometry args={[0.2, 3.4]} />
          </mesh>
          <mesh position={[x, 11.8, SH.z1 + 0.21]} material={mm.cut}>
            <planeGeometry args={[0.2, 0.4]} />
          </mesh>
        </group>
      ))}
      <Box p={[2.5, 9.3, SH.z0 - 0.1]} s={[2.4, 5.4, 0.2]} m={mm.wall} />
      <Box p={[2.5, 9.0, -4]} s={[0.08, 4.6, 2.0]} m={mm.wood} />
      <Box p={[2.5, 12.1, -4]} s={[2.9, 0.25, 2.9]} m={mm.cap} />
      <Box p={[2.5, 12.3, -4]} s={[2.6, 0.15, 2.6]} m={mm.wall2} />
      {[7.6, 8.8].map((y) => (
        <group key={y}>
          <mesh position={[2.5, y, -4.5]} rotation={[0, 0, Math.PI / 2]} material={mm.wood} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 3.4, 6]} />
          </mesh>
        </group>
      ))}
      {/* section caps (hatched) on every cut edge at z=0 */}
      {cutCap([-6 + W / 2, 3.1, 0], [W, 6.2])}
      {cutCap([6 - W / 2, 3.1, 0], [W, 6.2])}
      {cutCap([-1.5, 3.1, 0], [W, 6.2])}
      {cutCap([0, 6.4, 0], [12, 0.4])}
      {cutCap([-3.75, 3.2, 0], [4.5, 0.3])}
      {cutCap([0, -0.1, 0], [12, 0.2])}
      {/* the front cut through the ground */}
      <mesh position={[0, -1.6, 0.0]} material={mm.earth}>
        <planeGeometry args={[80, 3.2]} />
      </mesh>
      <mesh position={[3, -0.4, 0.01]} material={mm.water}>
        <planeGeometry args={[0.01, 0.01]} />
      </mesh>
      {/* roof flag */}
      <group position={[-4.2, 6.65, -5]}>
        <Box p={[0, 1.2, 0]} s={[0.09, 2.4, 0.09]} m={mm.wood} />
        <group position={[0.05, 2.2, 0]}>
          <FlagCloth f={f} windy={windy} m={mm.flag} />
        </group>
      </group>
      {/* neighbours behind */}
      <Box p={[-12, 2.5, -14]} s={[8, 5, 6]} m={mm.wall} />
      <Tower x={-10} y={5} z={-13} w={1.2} h={6} m={mm} rot={0.3} />
      <Box p={[12, 2, -15]} s={[9, 4, 6]} m={mm.wall2} />
      <Dome x={12} y={4} z={-15} r={2.2} m={mm} />
      <Box p={[0, 1.8, -20]} s={[10, 3.6, 6]} m={mm.wall2} />
      <Tower x={-2} y={3.6} z={-22} w={1.4} h={7} m={mm} rot={-0.3} />
      {mode !== "hall" && <Sun p={[-70, 95, -160]} r={5} core="#FFFBEA" glow="#FFE6A8" />}
    </group>
  );
};

// light shaft + dust in the hall
const LightShaft: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const dust = useMemo(
    () =>
      Array.from({ length: 70 }).map((_, i) => ({
        x: 1.7 + R(i + 1000) * 1.6,
        y: R(i + 1100) * 6,
        z: -4.8 + R(i + 1200) * 1.6,
        s: 0.006 + R(i + 1300) * 0.01,
        v: 0.004 + R(i + 1400) * 0.008,
      })),
    [],
  );
  return (
    <group>
      <mesh position={[2.5, 3.1, -4]}>
        <cylinderGeometry args={[1.25, 1.9, 6.2, 4, 1, true]} />
        <meshBasicMaterial color="#FFF3D6" transparent opacity={0.07 * o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
      </mesh>
      {dust.map((d, i) => (
        <mesh key={i} position={[d.x + Math.sin(f * 0.03 + i) * 0.1, (d.y + f * d.v * 6) % 6, d.z]}>
          <sphereGeometry args={[d.s, 6, 4]} />
          <meshBasicMaterial color="#FFF6DC" transparent opacity={0.45 * o} fog={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- the 3D film ----------
const coolCol = (u: number) => hexMix("#FFA94D", "#6FDCFF", cl((u - 0.38) / 0.25));

const World: React.FC<{ f: number }> = ({ f }) => {
  const mm = useMats();
  if (f < 190 || f >= 520) {
    const gold = f >= 520;
    const look = gold ? GOLD : NOON;
    let pos: V3;
    let at: V3;
    let fov = 52;
    if (f < 105) {
      const t = f / 105;
      pos = [-0.5 + t * 0.7, 2.0, 7.2 - t * 0.9];
      const up = kf(f, [[92, 0], [105, 9]], Easing.in(Easing.cubic));
      at = [pos[0] * 0.4, 3.3 + up, -12];
    } else if (f < 190) {
      // S2: low angle up the hero tower, continuing the tilt
      pos = kv(f, [[105, [-0.6, 1.2, -2.6]], [190, [-1.1, 1.0, -4.2]]], (t) => t);
      at = kv(f, [[105, [-2.6, 12.5, -7.8]], [124, [-3.2, 7.8, -8.6]], [182, [-3.4, 8.0, -9.0]], [190, [-3.45, 8.3, -9.1]]], EOUT);
      fov = kf(f, [[105, 64], [182, 58], [190, 30]], EIO);
    } else {
      const t = (f - 520) / 110;
      pos = [kf(f, [[520, 3.2], [630, 0.9]]), kf(f, [[520, 1.6], [630, 2.1]]), kf(f, [[520, 5.2], [630, 7.9]])];
      at = [0.3, 3.5 + t * 0.2, -12];
    }
    const wind = f >= 105 && f < 190 ? win(f, 124, 170) : 0;
    return (
      <>
        <Env look={look} near={18} far={110} />
        <CamRig pos={pos} look={at} fov={fov} />
        <Lights look={look} target={[0, 0, -8]} span={30} />
        <Rooftops f={f} mm={mm} gold={gold} wind={wind} />
      </>
    );
  }
  if (f < 330 || (f >= 420 && f < 520)) {
    // S3 / S5: section
    const cool = f < 330;
    let pos: V3;
    let at: V3;
    if (cool) {
      pos = kv(f, [
        [190, [-6.5, 12.8, 6.5]],
        [210, [-4.2, 11.6, 7.4]],
        [240, [-2.6, 10.4, 8.6]],
        [266, [-0.8, 7.0, 9.6]],
        [296, [0.4, 3.2, 7.6]],
        [330, [0.6, 2.4, 5.8]],
      ]);
      at = kv(f, [
        [190, [1.0, 10.8, -4]],
        [240, [2.0, 9.4, -4]],
        [266, [2.2, 5.6, -4]],
        [296, [2.0, 1.0, -3.4]],
        [330, [1.6, 0.6, -3.2]],
      ]);
    } else {
      pos = kv(f, [[420, [3.8, 3.0, 4.5]], [442, [-4.5, 7.4, 21]], [496, [-3.8, 7.2, 20.0]], [506, [-3.2, 7.0, 18.2]], [520, [-2.6, 7.0, 17.0]]], EOUT);
      at = kv(f, [[420, [2.5, 1.2, -4]], [442, [0.6, 5.8, -4]], [520, [0.8, 6.0, -4]]], EOUT);
    }
    const shake = !cool && f > 496 && f < 508 ? Math.sin(f * 2.7) * 0.08 * (1 - win(f, 496, 508)) : 0;
    const heat = cool ? 0 : win(f, 428, 448) * (1 - win(f, 500, 560));
    const coolGlow = cool ? win(f, 296, 330) : 0.3;
    const windOff = cool ? 1 : 1 - win(f, 424, 440);
    return (
      <>
        <Env look={SECTION} near={28} far={130} />
        <CamRig pos={[pos[0] + shake, pos[1] + shake * 0.6, pos[2]]} look={at} fov={50} />
        <Lights look={SECTION} target={[0, 3, -4]} span={22} />
        <pointLight position={[1.5, 4.6, -1.0]} color="#FFD49A" intensity={26} distance={16} decay={2} />
        <pointLight position={[-3.7, 2.4, -1.0]} color="#FFD49A" intensity={14} distance={10} decay={2} />
        <pointLight position={[2.5, 3.0, -2.5]} color="#FF4A2A" intensity={60 * heat} distance={14} decay={2} />
        <pointLight position={[3, 0.8, -2.0]} color="#6FD8FF" intensity={22 * coolGlow} distance={9} decay={2} />
        <House f={f} mm={mm} mode={cool ? "cool" : "hot"} />
        <Flow path={COOL_PATH} f={f} f0={186} speed={0.36} n={6} len={4.2} r={0.15} reveal={cool ? win(f, 192, 316) : 1} color={coolCol} ink={mm.ink} fade={windOff} />
        {!cool && (
          <>
            <Flow path={HOT_PATH} f={f} f0={446} speed={0.3} n={5} len={3.6} r={0.16} reveal={win(f, 452, 500)} color={() => "#FF5A3C"} ink={mm.ink} />
            <Flow path={INTAKE_PATH} f={f} f0={462} speed={0.24} n={4} len={2.6} r={0.12} reveal={win(f, 466, 512)} color={() => "#7FE0FF"} ink={mm.ink} />
          </>
        )}
      </>
    );
  }
  // S4: inside the cool hall
  const pos = kv(f, [[330, [6.4, 1.9, 1.6]], [345, [5.0, 1.75, 0.6]], [420, [4.5, 1.7, -0.2]]], EOUT);
  const at = kv(f, [[330, [2.4, 2.4, -8]], [420, [2.7, 2.2, -8]]], (t) => t);
  return (
    <>
      <Env look={COOLHALL} near={30} far={120} />
      <CamRig pos={pos} look={at} fov={58} roll={kf(f, [[330, 0.05], [345, 0]], EOUT)} />
      <Lights look={COOLHALL} target={[1, 0, -4]} span={14} />
      <pointLight position={[2.5, 5.6, -4]} color="#FFF1D2" intensity={16} distance={9} decay={2} castShadow={false} />
      <pointLight position={[3, 0.6, -3.5]} color="#5FD3FF" intensity={18} distance={8} decay={2} />
      <House f={f} mm={mm} mode="hall" />
      <LightShaft f={f} o={1} />
    </>
  );
};

// ---------- 2D overlays (character, props, captions, grade) ----------
const Overlay: React.FC<{ f: number }> = ({ f }) => {
  if (f < 105) {
    return (
      <>
        <Man x={560} y={2010} s={1.62} p={manS1(f)} f={f} />
        {f >= 26 && (
          <Thermo x={905} y={1010} h={kf(f, [[26, 40], [34, 420]], EOUT)} level={win(f, 28, 44)} hot={1} shake={f > 40 && f < 64 ? 1 : 0.2} f={f} s={kf(f, [[26, 0.3], [34, 1]], EBACK)} />
        )}
        <g opacity={0.18}>
          {[90, 300, 760, 990].map((x, i) => {
            const pts: string[] = [];
            for (let y = 1150; y >= 700; y -= 14) pts.push(`${x + Math.sin(y * 0.03 + f * 0.25 + i) * 10},${y - ((f * 3 + i * 40) % 60)}`);
            return <polyline key={i} points={pts.join(" ")} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />;
          })}
        </g>
      </>
    );
  }
  if (f < 190) {
    const pop = kf(f, [[140, 0], [150, 1]], EBACK);
    return pop > 0 ? (
      <g transform={`translate(0 ${(1 - pop) * 500})`}>
        <Man x={880} y={2420} s={1.25} f={f} flip p={{ ...BASE, ra1: 150, ra2: 10, point: "r", la1: 14, la2: 10, eyes: blink(f, "o"), brow: 0.7, mouth: "g", lx: -8, ly: -8, tilt: 8 }} />
      </g>
    ) : null;
  }
  if (f < 330) return null;
  if (f < 420) {
    const therm = 1 - win(f, 336, 370) * 0.6;
    return (
      <>
        <Thermo x={110} y={1020} h={360} level={therm} hot={therm > 0.7 ? 1 : (therm - 0.4) / 0.3} shake={0} f={f} s={0.9} />
        <Man x={800} y={2110} s={1.3} p={manS4(f)} f={f} />
        {Array.from({ length: 5 }).map((_, i) => {
          const t = (f * 0.022 + i * 0.21) % 1;
          return <path key={i} d={`M${1200 - t * 1500} ${900 + i * 110} q60 -26 120 0 t120 0`} stroke="#CFF4FF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.65 * Math.sin(t * Math.PI)} />;
        })}
      </>
    );
  }
  if (f < 520) {
    const wow = kf(f, [[492, 0], [500, 1]], EBACK);
    return wow > 0 ? (
      <g transform={`translate(${(1 - wow) * -400} 0)`}>
        <Man x={170} y={2190} s={1.0} f={f} p={{ ...BASE, la1: 160, la2: 10, ra1: 40, ra2: 30, eyes: "w", brow: 1, mouth: "o", lx: 8, ly: -10, tilt: -8 }} />
      </g>
    ) : null;
  }
  return <Man x={700} y={2010} s={1.62} p={manS6(f)} f={f} />;
};

function blurAt(f: number): number {
  const spans: [number, number, number][] = [
    [96, 105, 1],
    [105, 113, -1],
    [183, 190, 1],
    [190, 197, -1],
    [324, 330, 1],
    [330, 337, -1],
    [413, 420, 1],
    [420, 427, -1],
    [514, 520, 1],
    [520, 527, -1],
  ];
  for (const [a, b, d] of spans) if (f >= a && f < b) return d > 0 ? win(f, a, b) * 10 : (1 - win(f, a, b)) * 10;
  return 0;
}
function gradeAt(f: number): string {
  if (f >= 330 && f < 420) return "saturate(1.2) contrast(1.06) hue-rotate(-4deg)";
  if (f >= 520) return "saturate(1.3) contrast(1.1)";
  return "saturate(1.25) contrast(1.08)";
}

export const FilmFrame: React.FC<{ f: number }> = ({ f }) => {
  const b = blurAt(f);
  const dof = f < 105 || f >= 520 ? 1.6 : f >= 330 && f < 420 ? 1.0 : 0.6;
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFD9A0" }}>
      <div style={{ position: "absolute", inset: 0, filter: `blur(${(dof + b).toFixed(2)}px) ${gradeAt(f)}` }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, stencil: false, preserveDrawingBuffer: true }}>
          <World f={f} />
        </ThreeCanvas>
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: b > 0 ? `blur(${(b * 0.6).toFixed(2)}px)` : undefined }}>
        <Defs />
        <defs>
          <radialGradient id="vig3" cx="50%" cy="45%" r="78%">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#140818" stopOpacity="0.5" />
          </radialGradient>
        </defs>
        <Overlay f={f} />
        <rect width={1080} height={1920} fill="url(#vig3)" />
      </svg>
      <Caption f={f} />
    </AbsoluteFill>
  );
};

export const V27Film: React.FC = () => <FilmFrame f={useCurrentFrame()} />;
export const V27FilmLook: React.FC = () => {
  const i = useCurrentFrame();
  return <FilmFrame f={V27F_LOOK[Math.min(i, V27F_LOOK.length - 1)]} />;
};
