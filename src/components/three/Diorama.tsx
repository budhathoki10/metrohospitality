"use client";

/**
 * The Metro grounds as an illustrated diorama: the two-storey Metro Durbar
 * building, the Metro Banquet hall, the paved forecourt and red carpet, the
 * lawn and mandap, the coffee kiosk and the children's park.
 *
 * Built from primitives and canvas textures (no model downloads). The layout
 * is illustrative, not a survey: the buildings follow the photographs, their
 * positions on the grounds are approximate.
 *
 * Scene units are roughly 2 m. The Durbar faces +z; the gate is at z = 11.6.
 */
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { LabelKey } from "@/lib/heroTimeline";
import { palette as c } from "./palette";
import {
  banquetFacade,
  durbarFacade,
  lawnTexture,
  pavingTexture,
  signTexture,
  stripeTexture,
  type FacadeMaps,
} from "./textures";

/** Shared, mutable scene state written by the scroll driver each frame. */
export interface SceneState {
  /** 0 = midday, 1 = golden hour with every light on. */
  dusk: number;
}

const SCRIPT_FONT = 'italic 700 128px Georgia, "Times New Roman", serif';
const SIGN_FONT = '700 96px "Geist", "Segoe UI", Arial, sans-serif';

/** Create a GPU resource once per mount and free it on unmount. */
function useDisposable<T extends { dispose: () => void }>(factory: () => T): T {
  const [value] = useState(factory);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

function useFacade(factory: () => FacadeMaps): FacadeMaps {
  const [maps] = useState(factory);
  useEffect(
    () => () => {
      maps.map.dispose();
      maps.emissiveMap.dispose();
    },
    [maps],
  );
  return maps;
}

/** Materials whose emissive glow follows the dusk factor. */
function useGlowMaterials(state: RefObject<SceneState>, mats: THREE.MeshStandardMaterial[], peak = 1.4) {
  useFrame(() => {
    const d = state.current?.dusk ?? 0;
    for (const m of mats) m.emissiveIntensity = d * peak;
  });
}

/* ------------------------------------------------------------------ */
/* Ground                                                              */
/* ------------------------------------------------------------------ */

function roundedRectShape(w: number, d: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function Ground() {
  const shape = useMemo(() => roundedRectShape(32, 25, 2.2), []);
  const slab = useDisposable(
    () => new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 3 }),
  );
  const top = useDisposable(() => new THREE.ShapeGeometry(shape, 8));
  const lawn = useDisposable(lawnTexture);
  const paving = useDisposable(() => pavingTexture(10, 10.4));

  return (
    <group>
      {/* Soil slab: the diorama's base, extruded downwards. */}
      <mesh geometry={slab} rotation-x={Math.PI / 2} position-y={0} receiveShadow>
        <meshStandardMaterial color={c.soil} roughness={1} />
      </mesh>
      <mesh geometry={top} rotation-x={-Math.PI / 2} position-y={0.26} receiveShadow>
        <meshStandardMaterial map={lawn} roughness={1} />
      </mesh>
      {/* Forecourt paving */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.27, 6.4]} receiveShadow>
        <planeGeometry args={[10, 10.4]} />
        <meshStandardMaterial map={paving} roughness={0.95} />
      </mesh>
      {/* Paths: to the banquet hall and to the park */}
      <mesh rotation-x={-Math.PI / 2} position={[7.5, 0.268, 3.2]} receiveShadow>
        <planeGeometry args={[5, 1.4]} />
        <meshStandardMaterial color={c.paver} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-7.5, 0.268, 3.2]} receiveShadow>
        <planeGeometry args={[5, 1.4]} />
        <meshStandardMaterial color={c.paver} roughness={1} />
      </mesh>
      {/* Red carpet from the gate to the Durbar door */}
      <mesh position={[0, 0.3, 5.6]} receiveShadow>
        <boxGeometry args={[1.7, 0.05, 12]} />
        <meshStandardMaterial color={c.carpet} roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Metro Durbar                                                        */
/* ------------------------------------------------------------------ */

const DURBAR = { w: 15, h: 3.6, d: 4.4, z: -2.6 } as const;

function Balustrade({ width, x = 0, z, y }: { width: number; x?: number; z: number; y: number }) {
  const count = Math.floor(width / 0.32);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.makeTranslation(x - width / 2 + (i + 0.5) * (width / count), y + 0.28, z);
      ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [count, width, x, y, z]);
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow>
        <boxGeometry args={[0.05, 0.56, 0.05]} />
        <meshStandardMaterial color={c.trim} />
      </instancedMesh>
      <mesh position={[x, y + 0.58, z]} castShadow>
        <boxGeometry args={[width, 0.07, 0.1]} />
        <meshStandardMaterial color={c.trim} />
      </mesh>
    </group>
  );
}

function Durbar({ state }: { state: RefObject<SceneState> }) {
  const facade = useFacade(() => durbarFacade(DURBAR.w, DURBAR.h, 9, 4));
  const wingFacade = useFacade(() => durbarFacade(2.6, DURBAR.h, 1, null));
  const durbarSign = useDisposable(() =>
    signTexture("Metro Durbar", { w: 1024, h: 200, bg: null, fg: c.maroon, font: SCRIPT_FONT, stroke: "#fff6e6" }),
  );
  const hallSign = useDisposable(() =>
    signTexture("Metro Hall", { w: 512, h: 128, bg: c.trim, fg: c.maroon, font: 'italic 700 84px Georgia, serif' }),
  );

  const front = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: facade.map,
        emissiveMap: facade.emissiveMap,
        emissive: new THREE.Color("#ffb860"),
        emissiveIntensity: 0,
        roughness: 0.9,
      }),
    [facade],
  );
  const wingFront = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: wingFacade.map,
        emissiveMap: wingFacade.emissiveMap,
        emissive: new THREE.Color("#ffb860"),
        emissiveIntensity: 0,
        roughness: 0.9,
      }),
    [wingFacade],
  );
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: c.cream, roughness: 0.95 }), []);
  useEffect(() => () => [front, wingFront, wall].forEach((m) => m.dispose()), [front, wingFront, wall]);
  useGlowMaterials(state, [front, wingFront]);

  // Box material order: +x, -x, +y, -y, +z (front), -z
  const mainMats = useMemo(() => [wall, wall, wall, wall, front, wall], [wall, front]);
  const wingMats = useMemo(() => [wall, wall, wall, wall, wingFront, wall], [wall, wingFront]);

  const y0 = 0.28;
  const zFront = DURBAR.z + DURBAR.d / 2;

  return (
    <group>
      {/* Main block */}
      <mesh position={[0, y0 + DURBAR.h / 2, DURBAR.z]} material={mainMats} castShadow receiveShadow>
        <boxGeometry args={[DURBAR.w, DURBAR.h, DURBAR.d]} />
      </mesh>
      {/* Floor slab / first-floor balcony */}
      <mesh position={[0, y0 + DURBAR.h / 2, DURBAR.z + 0.35]} castShadow receiveShadow>
        <boxGeometry args={[DURBAR.w + 0.3, 0.16, DURBAR.d + 0.7]} />
        <meshStandardMaterial color={c.trim} />
      </mesh>
      <Balustrade width={DURBAR.w - 0.2} z={zFront + 0.62} y={y0 + DURBAR.h / 2 + 0.08} />
      {/* Blue roof band and flat roof */}
      <mesh position={[0, y0 + DURBAR.h + 0.16, DURBAR.z]} castShadow>
        <boxGeometry args={[DURBAR.w + 0.5, 0.32, DURBAR.d + 0.5]} />
        <meshStandardMaterial color={c.roofBlue} roughness={0.6} />
      </mesh>
      <mesh position={[0, y0 + DURBAR.h + 0.34, DURBAR.z]}>
        <boxGeometry args={[DURBAR.w + 0.2, 0.06, DURBAR.d + 0.2]} />
        <meshStandardMaterial color={c.roofBlueDark} />
      </mesh>

      {/* Wings with hipped blue roofs */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (DURBAR.w / 2 - 0.4), 0, DURBAR.z + 0.6]}>
          <mesh position={[0, y0 + DURBAR.h / 2, 0]} material={wingMats} castShadow receiveShadow>
            <boxGeometry args={[2.6, DURBAR.h, DURBAR.d + 1.2]} />
          </mesh>
          <mesh position={[0, y0 + DURBAR.h + 0.75, 0]} rotation-y={Math.PI / 4} scale={[1, 1, 1.3]} castShadow>
            <coneGeometry args={[2.35, 1.3, 4]} />
            <meshStandardMaterial color={c.roofBlue} roughness={0.55} flatShading />
          </mesh>
        </group>
      ))}

      {/* Portico: ornate dark columns with gold bands */}
      {[-1.5, 1.5].map((x) => (
        <group key={x} position={[x, y0, zFront + 0.6]}>
          <mesh position-y={DURBAR.h / 4} castShadow>
            <boxGeometry args={[0.32, DURBAR.h / 2, 0.32]} />
            <meshStandardMaterial color="#2e3560" roughness={0.5} />
          </mesh>
          {[0.25, 0.9, 1.55].map((y) => (
            <mesh key={y} position-y={y}>
              <boxGeometry args={[0.36, 0.06, 0.36]} />
              <meshStandardMaterial color={c.gold} metalness={0.4} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
      {/* "Metro Hall" board on the balcony front */}
      <mesh position={[0, y0 + DURBAR.h / 2 + 0.52, zFront + 0.72]}>
        <planeGeometry args={[2.4, 0.6]} />
        <meshStandardMaterial map={hallSign} roughness={0.7} />
      </mesh>
      {/* "Metro Durbar" lettering on the roof */}
      <mesh position={[0, y0 + DURBAR.h + 0.95, DURBAR.z + DURBAR.d / 2 - 0.2]}>
        <planeGeometry args={[4.6, 0.9]} />
        <meshStandardMaterial map={durbarSign} transparent alphaTest={0.05} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* Sign frame posts */}
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, y0 + DURBAR.h + 0.6, DURBAR.z + DURBAR.d / 2 - 0.25]}>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#555" />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Metro Banquet                                                       */
/* ------------------------------------------------------------------ */

function Banquet({ state }: { state: RefObject<SceneState> }) {
  const L = 11;
  const H = 2.6;
  const D = 4.2;
  const facade = useFacade(() => banquetFacade(L, H));
  const sign = useDisposable(() =>
    signTexture("METRO BANQUET", { w: 1024, h: 128, bg: c.banquetFascia, fg: "#fff3d6", font: SIGN_FONT }),
  );
  const front = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: facade.map,
        emissiveMap: facade.emissiveMap,
        emissive: new THREE.Color("#ffb860"),
        emissiveIntensity: 0,
        roughness: 0.9,
      }),
    [facade],
  );
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: c.banquetWall, roughness: 0.95 }), []);
  useEffect(() => () => [front, wall].forEach((m) => m.dispose()), [front, wall]);
  useGlowMaterials(state, [front]);
  // Facade faces -x (toward the lawn): with rotation-y = -90deg the box's +z face points to -x.
  const mats = useMemo(() => [wall, wall, wall, wall, front, wall], [wall, front]);

  return (
    <group position={[12.8, 0.28, -1.2]} rotation-y={-Math.PI / 2}>
      <mesh position-y={H / 2} material={mats} castShadow receiveShadow>
        <boxGeometry args={[L, H, D]} />
      </mesh>
      {/* Red fascia with dark brackets, as on the building */}
      <mesh position={[0, H + 0.2, 0.15]} castShadow>
        <boxGeometry args={[L + 0.6, 0.4, D + 0.6]} />
        <meshStandardMaterial color={c.banquetFascia} roughness={0.6} />
      </mesh>
      <mesh position={[0, H + 0.42, 0.15]}>
        <boxGeometry args={[L + 0.4, 0.05, D + 0.4]} />
        <meshStandardMaterial color="#e9e4d8" />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-L / 2 + 0.6 + i * ((L - 1.2) / 5), H - 0.12, D / 2 + 0.22]} castShadow>
          <boxGeometry args={[0.14, 0.34, 0.5]} />
          <meshStandardMaterial color={c.bracket} />
        </mesh>
      ))}
      <mesh position={[0, H + 0.2, D / 2 + 0.46]}>
        <planeGeometry args={[3.4, 0.36]} />
        <meshStandardMaterial map={sign} roughness={0.6} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Celebration pieces: floral arch, mandap, gate                       */
/* ------------------------------------------------------------------ */

const FLOWER_COLORS = [c.pink, c.white, c.marigold, c.pink, c.marigoldDeep];

function FlowerString({ points, size = 0.13 }: { points: THREE.Vector3[]; size?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    points.forEach((p, i) => {
      const s = size * (0.8 + ((i * 37) % 10) / 25);
      m.makeScale(s, s, s).setPosition(p);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(FLOWER_COLORS[i % FLOWER_COLORS.length]!));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [points, size]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, points.length]} castShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial roughness={0.8} flatShading />
    </instancedMesh>
  );
}

function FloralArch({ z }: { z: number }) {
  const R = 1.55;
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 80;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      for (const [dr, dz] of [
        [-0.07, -0.06],
        [0.07, 0.06],
        [0, 0],
      ] as const) {
        pts.push(new THREE.Vector3(Math.cos(a) * (R + dr), 0.3 + Math.sin(a) * (R + dr) * 1.35, z + dz));
      }
    }
    // Columns of flowers down each side
    for (const x of [-R, R]) for (let y = 0.3; y < 0.9; y += 0.08) pts.push(new THREE.Vector3(x, y, z));
    return pts;
  }, [z]);
  return (
    <group>
      <mesh position={[0, 0.3, z]} scale={[1, 1.35, 1]}>
        <torusGeometry args={[R, 0.05, 6, 32, Math.PI]} />
        <meshStandardMaterial color={c.trim} />
      </mesh>
      <FlowerString points={points} size={0.085} />
    </group>
  );
}

function Mandap() {
  const s = 1.3;
  const h = 2.3;
  const swags = useMemo(() => {
    const curves: THREE.Vector3[] = [];
    for (const [ax, az, bx, bz] of [
      [-s, s, s, s],
      [-s, -s, s, -s],
      [-s, -s, -s, s],
      [s, -s, s, s],
    ] as const) {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const sag = Math.sin(t * Math.PI) * 0.45;
        curves.push(new THREE.Vector3(ax + (bx - ax) * t, h - sag, az + (bz - az) * t));
      }
    }
    return curves;
  }, []);
  return (
    <group position={[7.4, 0.28, 6.6]}>
      {[
        [-s, -s],
        [s, -s],
        [-s, s],
        [s, s],
      ].map(([x, z]) => (
        <group key={`${x}${z}`}>
          <mesh position={[x!, h / 2, z!]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, h, 8]} />
            <meshStandardMaterial color={c.trim} />
          </mesh>
          {/* Red drape falling down each post */}
          <mesh position={[x! * 1.04, h / 2 + 0.1, z! * 1.04]} castShadow>
            <cylinderGeometry args={[0.16, 0.3, h - 0.2, 8, 1, true]} />
            <meshStandardMaterial color={c.carpet} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position-y={h + 0.06}>
        <boxGeometry args={[s * 2 + 0.3, 0.1, s * 2 + 0.3]} />
        <meshStandardMaterial color={c.trim} />
      </mesh>
      <FlowerString points={swags} size={0.11} />
      {/* Carpet square under the mandap */}
      <mesh position-y={0.03} receiveShadow>
        <boxGeometry args={[s * 2 + 0.6, 0.04, s * 2 + 0.6]} />
        <meshStandardMaterial color={c.carpet} roughness={0.9} />
      </mesh>
      {/* Carpet runner from the mandap to the banquet door */}
      <mesh position={[2.3, 0.03, -2.6]} rotation-y={-0.55} receiveShadow>
        <boxGeometry args={[0.9, 0.04, 3.2]} />
        <meshStandardMaterial color={c.carpet} roughness={0.9} />
      </mesh>
    </group>
  );
}

function Gate() {
  const sign = useDisposable(() =>
    signTexture("METRO HOSPITALITY", { w: 1024, h: 128, bg: c.navy, fg: "#ffffff", font: SIGN_FONT }),
  );
  return (
    <group position={[0, 0.28, 11.4]}>
      {[-2.6, 2.6].map((x) => (
        <group key={x} position-x={x}>
          <mesh position-y={1.9} castShadow>
            <boxGeometry args={[0.6, 3.8, 0.6]} />
            <meshStandardMaterial color={c.cream} />
          </mesh>
          <mesh position-y={3.86} castShadow>
            <boxGeometry args={[0.78, 0.14, 0.78]} />
            <meshStandardMaterial color={c.roofBlue} />
          </mesh>
          <mesh position-y={4.05}>
            <sphereGeometry args={[0.16, 12, 8]} />
            <meshStandardMaterial color={c.gold} metalness={0.3} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position-y={3.5} castShadow>
        <boxGeometry args={[4.6, 0.5, 0.2]} />
        <meshStandardMaterial color={c.navy} />
      </mesh>
      <mesh position={[0, 3.5, 0.11]}>
        <planeGeometry args={[4.4, 0.42]} />
        <meshStandardMaterial map={sign} />
      </mesh>
      {/* Low boundary wall either side of the gate */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 9, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 0.7, 0.3]} />
          <meshStandardMaterial color={c.creamLight} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Coffee kiosk and children's park                                    */
/* ------------------------------------------------------------------ */

function CoffeeKiosk({ state }: { state: RefObject<SceneState> }) {
  const awning = useDisposable(() => stripeTexture(c.carpet, "#fff8ee", 10));
  const sign = useDisposable(() =>
    signTexture("Coffee", { w: 512, h: 160, bg: c.green900, fg: "#ffffff", font: 'italic 700 110px Georgia, serif' }),
  );
  const glass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: c.glass, emissive: new THREE.Color("#ffbf70"), emissiveIntensity: 0 }),
    [],
  );
  useEffect(() => () => glass.dispose(), [glass]);
  useGlowMaterials(state, [glass], 1.1);
  return (
    <group position={[-11.2, 0.28, -4.6]} rotation-y={0.35}>
      <mesh position-y={1.1} castShadow receiveShadow>
        <boxGeometry args={[3.6, 2.2, 2.6]} />
        <meshStandardMaterial color="#efe4cc" />
      </mesh>
      <mesh position={[0, 0.95, 1.31]} material={glass}>
        <planeGeometry args={[2.6, 1.3]} />
      </mesh>
      <mesh position={[0, 2.35, 0]} castShadow>
        <boxGeometry args={[3.9, 0.12, 2.9]} />
        <meshStandardMaterial color="#5b3b2a" />
      </mesh>
      <mesh position={[0, 1.95, 1.75]} rotation-x={0.55} castShadow>
        <planeGeometry args={[3.7, 1]} />
        <meshStandardMaterial map={awning} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 2.6, 1.0]}>
        <planeGeometry args={[1.5, 0.46]} />
        <meshStandardMaterial map={sign} />
      </mesh>
      {/* Tables with parasols */}
      {[
        [-1.4, 3.4],
        [1.4, 3.6],
        [0, 5],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x!, 0, z!]}>
          <mesh position-y={0.4} castShadow>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 16]} />
            <meshStandardMaterial color="#f5f0e6" />
          </mesh>
          <mesh position-y={0.8}>
            <cylinderGeometry args={[0.03, 0.03, 1.6, 6]} />
            <meshStandardMaterial color="#555" />
          </mesh>
          <mesh position-y={1.62} castShadow>
            <coneGeometry args={[0.95, 0.4, 8]} />
            <meshStandardMaterial color={x === 0 ? c.marigold : c.carpet} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Playground() {
  return (
    <group position={[-10.6, 0.28, 6.4]} rotation-y={0.25}>
      {/* Soft play surface */}
      <mesh position-y={0.02} receiveShadow>
        <cylinderGeometry args={[3.4, 3.4, 0.04, 32]} />
        <meshStandardMaterial color="#e8c98a" roughness={1} />
      </mesh>
      {/* Slide */}
      <group position={[-1.4, 0, -0.6]}>
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.9, 1.6, 0.9]} />
          <meshStandardMaterial color="#2f74c8" />
        </mesh>
        <mesh position={[0, 1.75, 0]} castShadow>
          <coneGeometry args={[0.75, 0.6, 4]} />
          <meshStandardMaterial color={c.carpet} flatShading />
        </mesh>
        <mesh position={[1.2, 0.85, 0]} rotation-z={-0.72} castShadow>
          <boxGeometry args={[2.2, 0.08, 0.7]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>
      </group>
      {/* Swing */}
      <group position={[1.2, 0, 0.9]}>
        {[-1, 1].map((s) => (
          <group key={s} position-x={s * 1.1}>
            <mesh position={[0, 1.05, 0.35]} rotation-x={0.3} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} />
              <meshStandardMaterial color="#c8282f" />
            </mesh>
            <mesh position={[0, 1.05, -0.35]} rotation-x={-0.3} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} />
              <meshStandardMaterial color="#c8282f" />
            </mesh>
          </group>
        ))}
        <mesh position-y={2.1} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.05, 0.05, 2.3, 6]} />
          <meshStandardMaterial color="#c8282f" />
        </mesh>
        {[-0.45, 0.45].map((x) => (
          <group key={x} position-x={x}>
            <mesh position-y={1.35}>
              <boxGeometry args={[0.02, 1.5, 0.02]} />
              <meshStandardMaterial color="#444" />
            </mesh>
            <mesh position-y={0.6} castShadow>
              <boxGeometry args={[0.45, 0.06, 0.28]} />
              <meshStandardMaterial color="#2f74c8" />
            </mesh>
          </group>
        ))}
      </group>
      {/* Merry-go-round */}
      <mesh position={[0.6, 0.22, -1.6]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.14, 12]} />
        <meshStandardMaterial color="#f4c430" flatShading />
      </mesh>
      <mesh position={[0.6, 0.55, -1.6]}>
        <cylinderGeometry args={[0.05, 0.05, 0.6, 6]} />
        <meshStandardMaterial color="#c8282f" />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Trees and shrubs (instanced)                                        */
/* ------------------------------------------------------------------ */

const ROUND_TREES: [number, number, number][] = [
  [-4.2, -6.5, 1.25],
  [4.4, -6.8, 1.15],
  [-9.4, 0.8, 1.2],
  [9.4, -7.8, 1.05],
  [-14, -9.5, 1.1],
  [-13.6, 1.6, 0.95],
  [14.2, 8.8, 1.1],
  [-6.4, 10, 0.9],
  [6.8, 10.2, 0.95],
  [-2.6, -9.6, 1],
  [-14.2, 10, 1],
  [3.2, 9.6, 0.7],
];

const CYPRESS: [number, number, number][] = [
  ...[1.9, 4.9, 8.4].flatMap((z) => [
    [-1.7, z, 0.65] as [number, number, number],
    [1.7, z, 0.65] as [number, number, number],
  ]),
  [-5.6, 1.6, 0.8],
  [5.6, 1.6, 0.8],
  [10.2, 10.4, 0.8],
  [-10.6, -9.8, 0.85],
  [14.4, -10.2, 0.8],
];

function Trees() {
  const crowns = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  const cones = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    // Each round tree: a trunk and three overlapping low-poly crowns.
    ROUND_TREES.forEach(([x, z, s], i) => {
      m.compose(new THREE.Vector3(x, 0.28 + 0.9 * s, z), q, new THREE.Vector3(s, s, s));
      trunks.current?.setMatrixAt(i, m);
      const blobs: [number, number, number, number][] = [
        [0, 2.1, 0, 1.15],
        [0.55, 1.75, 0.3, 0.8],
        [-0.5, 1.8, -0.25, 0.85],
      ];
      blobs.forEach(([bx, by, bz, bs], j) => {
        const k = i * 3 + j;
        m.compose(
          new THREE.Vector3(x + bx * s, 0.28 + by * s, z + bz * s),
          q.setFromEuler(new THREE.Euler(k, k * 0.7, 0)),
          new THREE.Vector3(bs * s, bs * s * 0.9, bs * s),
        );
        crowns.current?.setMatrixAt(k, m);
        crowns.current?.setColorAt(k, col.set(j === 0 ? c.leaf : c.leafLight));
      });
      q.identity();
    });
    CYPRESS.forEach(([x, z, s], i) => {
      m.compose(new THREE.Vector3(x, 0.28 + 0.75 * s, z), q, new THREE.Vector3(s, s, s));
      cones.current?.setMatrixAt(i, m);
    });
    for (const r of [crowns, trunks, cones]) {
      if (!r.current) continue;
      r.current.instanceMatrix.needsUpdate = true;
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, ROUND_TREES.length]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.8, 6]} />
        <meshStandardMaterial color={c.trunk} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, ROUND_TREES.length * 3]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={cones} args={[undefined, undefined, CYPRESS.length]} castShadow>
        <coneGeometry args={[0.55, 1.5, 7]} />
        <meshStandardMaterial color={c.cypress} roughness={0.9} flatShading />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* String lights                                                       */
/* ------------------------------------------------------------------ */

/** Catenary-ish strands between pairs of anchor points. */
const STRANDS: [THREE.Vector3Tuple, THREE.Vector3Tuple][] = [
  // Along the Durbar balcony, framing the door in the final shot.
  [[-7, 3.05, 0.35], [-1.6, 3.05, 0.35]],
  [[1.6, 3.05, 0.35], [7, 3.05, 0.35]],
  [[6.1, 2.6, 5.3], [10.6, 2.9, 1.8]],
  [[-6.9, 3.6, -2.6], [-12, 2.6, -2.8]],
  [[-7.6, 3.9, 0.2], [-7.6, 3.9, -4.8]],
];

function StringLights({ state }: { state: RefObject<SceneState> }) {
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const { points, wire } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const wirePts: number[] = [];
    for (const [a, b] of STRANDS) {
      const va = new THREE.Vector3(...a);
      const vb = new THREE.Vector3(...b);
      const n = Math.max(8, Math.round(va.distanceTo(vb) * 2.2));
      let prev: THREE.Vector3 | null = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const p = va.clone().lerp(vb, t);
        p.y -= Math.sin(t * Math.PI) * 0.55;
        pts.push(p);
        if (prev) wirePts.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
        prev = p;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(wirePts, 3));
    return { points: pts, wire: g };
  }, []);
  useEffect(() => () => wire.dispose(), [wire]);

  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: c.bulbOff, toneMapped: false }), []);
  useEffect(() => () => material.dispose(), [material]);
  const off = useMemo(() => new THREE.Color(c.bulbOff), []);
  const on = useMemo(() => new THREE.Color(c.bulbOn).multiplyScalar(1.6), []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    points.forEach((p, i) => bulbs.current?.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
    if (bulbs.current) bulbs.current.instanceMatrix.needsUpdate = true;
  }, [points]);

  useFrame(() => {
    const d = state.current?.dusk ?? 0;
    material.color.copy(off).lerp(on, Math.min(1, d * 1.15));
  });

  return (
    <group>
      <lineSegments geometry={wire}>
        <lineBasicMaterial color="#3a3a3a" />
      </lineSegments>
      <instancedMesh ref={bulbs} args={[undefined, undefined, points.length]} material={material}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Drifting petals                                                     */
/* ------------------------------------------------------------------ */

const PETALS = 90;

/** Deterministic Park-Miller generator, so the petals fall the same way on every visit. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function Petals({ count = PETALS }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => {
    const r = seededRandom(11);
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * 30,
      z: (r() - 0.5) * 24,
      y: r() * 12,
      speed: 0.25 + r() * 0.35,
      sway: r() * Math.PI * 2,
      spin: 0.5 + r() * 1.5,
    }));
  }, [count]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const col = new THREE.Color();
    const colors = [c.marigold, c.pink, c.marigoldDeep, "#fff4f7"];
    seeds.forEach((_, i) => mesh.setColorAt(i, col.set(colors[i % colors.length]!)));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [seeds]);

  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  // Squashed discs read as petals; square planes read as confetti.
  const sc = useMemo(() => new THREE.Vector3(1, 0.55, 1), []);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    seeds.forEach((p, i) => {
      const y = 12 - ((p.y + t * p.speed) % 12);
      v.set(p.x + Math.sin(t * 0.6 + p.sway) * 0.6, y + 0.4, p.z + Math.cos(t * 0.5 + p.sway) * 0.4);
      e.set(t * p.spin + p.sway, t * p.spin * 0.7, p.sway);
      m.compose(v, q.setFromEuler(e), sc);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <circleGeometry args={[0.1, 7]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */

export function Diorama({ state, lite }: { state: RefObject<SceneState>; lite: boolean }) {
  return (
    <group>
      <Ground />
      <Durbar state={state} />
      <Banquet state={state} />
      <FloralArch z={6.4} />
      <FloralArch z={3.4} />
      <Mandap />
      <Gate />
      <CoffeeKiosk state={state} />
      <Playground />
      <Trees />
      <StringLights state={state} />
      {/* Petals need every frame; phones render on demand, so they go without. */}
      {lite ? null : <Petals count={PETALS} />}
    </group>
  );
}

/** World positions the hero's floating labels are pinned to. */
export const LABEL_ANCHORS = {
  durbar: [0, 5.6, -1.6],
  banquet: [12.6, 4.1, -1.2],
  lawn: [7.4, 3.4, 6.6],
  coffee: [-11.2, 3.5, -4.6],
  park: [-10.6, 2.8, 6.4],
} as const satisfies Record<LabelKey, THREE.Vector3Tuple>;
