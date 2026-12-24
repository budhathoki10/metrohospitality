"use client";

/**
 * Additions to the baked Metro Durbar grounds, modelled live in three.js:
 * the children's play area on the left lawn, soft contact shadows for the
 * extra trees, and the red carpet that rolls out from the porch for the last
 * beat of the opening, and the flower gateway at the porch.
 *
 * These are not in the Blender bake, so they use lit (MeshStandardMaterial)
 * surfaces under the scene's sun and sky, and a soft blob shadow on the ground
 * stands in for the baked shadow the original trees have.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { carpetAmount } from "@/lib/discoverTimeline";

/** Blender (x, y, z) → three.js (x, z, -y). Same convention as DurbarScene. */
export const b2t = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);

/** Top of the lawn slabs in the model (build_durbar.py: lawns are 0.06 m tall). */
export const LAWN_TOP = 0.06;

/**
 * Ground direction shadows fall in, three.js XZ. The sun is front-left
 * (SUN_AZ −38°, Blender), so shadows fall back and to the right.
 */
const SHADOW_DIR = (() => {
  const az = THREE.MathUtils.degToRad(-38);
  // Away from the sun, in Blender XY, then to three.js XZ.
  const bx = -Math.sin(az);
  const by = Math.cos(az);
  return new THREE.Vector2(bx, -by).normalize();
})();

// ─── Soft contact shadow ──────────────────────────────────────────────────

let blobTexture: THREE.Texture | null = null;
function getBlobTexture(): THREE.Texture {
  if (blobTexture) return blobTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.45, "rgba(0,0,0,0.75)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  blobTexture = new THREE.CanvasTexture(canvas);
  return blobTexture;
}

/** A soft elliptical shadow on the ground, pushed away from the sun. */
export function BlobShadow({
  at,
  radius,
  height = 0,
  opacity = 0.32,
  y = LAWN_TOP,
}: {
  /** Three.js XZ centre of the object casting it. */
  at: [number, number];
  radius: number;
  /** Height of the object's mass above the ground: taller things cast further. */
  height?: number;
  opacity?: number;
  y?: number;
}) {
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: getBlobTexture(),
        color: "#1b2a12",
        transparent: true,
        opacity,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        toneMapped: false,
      }),
    [opacity],
  );
  const reach = height * 0.45;
  const angle = Math.atan2(SHADOW_DIR.y, SHADOW_DIR.x);
  return (
    <mesh
      position={[at[0] + SHADOW_DIR.x * reach, y + 0.012, at[1] + SHADOW_DIR.y * reach]}
      rotation={[-Math.PI / 2, 0, -angle]}
      material={material}
      renderOrder={1}
    >
      <planeGeometry args={[radius * 2 + reach * 1.2, radius * 2]} />
    </mesh>
  );
}

// ─── Children's play area ─────────────────────────────────────────────────

const PALETTE = {
  pad: "#d9c9a3", // raked sand
  curb: "#efebe2",
  frame: "#2f6fb5", // the roof-edge blue
  red: "#c4392d",
  yellow: "#e9b631",
  green: "#3f8a4e",
  steel: "#b9bec4",
  wood: "#9a6b43",
} as const;

function useMats() {
  return useMemo(() => {
    const m = (color: string, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    return {
      pad: m(PALETTE.pad, 0.95),
      curb: m(PALETTE.curb, 0.8),
      frame: m(PALETTE.frame, 0.45, 0.2),
      red: m(PALETTE.red, 0.5),
      yellow: m(PALETTE.yellow, 0.5),
      green: m(PALETTE.green, 0.55),
      steel: m(PALETTE.steel, 0.35, 0.7),
      wood: m(PALETTE.wood, 0.8),
    };
  }, []);
}

type Mats = ReturnType<typeof useMats>;
type V3 = [number, number, number];

/** A cylinder between two points (posts, bars, chains, rails). */
function Rod({ from, to, r, mat }: { from: V3; to: V3; r: number; mat: THREE.Material }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: a.add(b).multiplyScalar(0.5), quaternion: q, length: dir.length() };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} material={mat}>
      <cylinderGeometry args={[r, r, length, 10]} />
    </mesh>
  );
}

function Box({ at, size, mat, rot }: { at: V3; size: V3; mat: THREE.Material; rot?: V3 }) {
  return (
    <mesh position={at} rotation={rot} material={mat}>
      <boxGeometry args={size} />
    </mesh>
  );
}

function SwingSet({ mats }: { mats: Mats }) {
  const H = 2.5;
  const span = 1.9;
  return (
    <group>
      {[-span, span].map((x) => (
        <group key={x}>
          <Rod from={[x, 0, -1]} to={[x, H, 0]} r={0.055} mat={mats.frame} />
          <Rod from={[x, 0, 1]} to={[x, H, 0]} r={0.055} mat={mats.frame} />
        </group>
      ))}
      <Rod from={[-span - 0.1, H, 0]} to={[span + 0.1, H, 0]} r={0.065} mat={mats.frame} />
      {[-0.85, 0.85].map((x, i) => (
        <group key={x}>
          <Rod from={[x - 0.22, H, 0]} to={[x - 0.22, 0.58, 0]} r={0.012} mat={mats.steel} />
          <Rod from={[x + 0.22, H, 0]} to={[x + 0.22, 0.58, 0]} r={0.012} mat={mats.steel} />
          <Box at={[x, 0.56, 0]} size={[0.56, 0.05, 0.24]} mat={i ? mats.red : mats.yellow} />
        </group>
      ))}
    </group>
  );
}

function Slide({ mats }: { mats: Mats }) {
  const deck = 1.5;
  const w = 1.3;
  const h = w / 2;
  const chuteLen = 3.1;
  const drop = deck - 0.32;
  const slope = Math.atan2(drop, Math.sqrt(chuteLen * chuteLen - drop * drop));
  const run = Math.cos(slope) * chuteLen;
  return (
    <group>
      {/* Tower: four posts, deck, rails and a pitched roof. */}
      {[-h, h].flatMap((x) =>
        [-h, h].map((z) => <Rod key={`${x}${z}`} from={[x, 0, z]} to={[x, 2.7, z]} r={0.06} mat={mats.frame} />),
      )}
      <Box at={[0, deck, 0]} size={[w + 0.08, 0.08, w + 0.08]} mat={mats.wood} />
      {[-h, h].map((x) => (
        <Rod key={x} from={[x, deck + 0.75, -h]} to={[x, deck + 0.75, h]} r={0.03} mat={mats.yellow} />
      ))}
      <mesh position={[0, 3.15, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.red}>
        <coneGeometry args={[w * 0.82, 0.9, 4]} />
      </mesh>
      {/* Ladder at the back. */}
      {[-0.3, 0.3].map((x) => (
        <Rod key={x} from={[x, 0, -h - 0.9]} to={[x, deck, -h]} r={0.035} mat={mats.frame} />
      ))}
      {[0.3, 0.6, 0.9, 1.2].map((y) => {
        const z = -h - 0.9 + (y / deck) * 0.9;
        return <Rod key={y} from={[-0.3, y, z]} to={[0.3, y, z]} r={0.025} mat={mats.steel} />;
      })}
      {/* Chute down to the front, with raised sides. */}
      <group position={[0, (deck + 0.32) / 2, h + run / 2]} rotation={[slope, 0, 0]}>
        <Box at={[0, 0, 0]} size={[0.62, 0.05, chuteLen]} mat={mats.yellow} />
        <Box at={[-0.33, 0.1, 0]} size={[0.05, 0.22, chuteLen]} mat={mats.yellow} />
        <Box at={[0.33, 0.1, 0]} size={[0.05, 0.22, chuteLen]} mat={mats.yellow} />
      </group>
      <Rod from={[0, 0, h + run]} to={[0, 0.3, h + run]} r={0.05} mat={mats.frame} />
    </group>
  );
}

function Roundabout({ mats }: { mats: Mats }) {
  return (
    <group>
      <mesh position={[0, 0.16, 0]} material={mats.steel}>
        <cylinderGeometry args={[0.18, 0.24, 0.32, 16]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} material={mats.red}>
        <cylinderGeometry args={[1.15, 1.15, 0.09, 40]} />
      </mesh>
      <Rod from={[0, 0.4, 0]} to={[0, 1.05, 0]} r={0.05} mat={mats.steel} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const x = Math.cos(a) * 0.95;
        const z = Math.sin(a) * 0.95;
        return <Rod key={i} from={[x, 0.4, z]} to={[0, 1.0, 0]} r={0.028} mat={mats.yellow} />;
      })}
    </group>
  );
}

function SeeSaw({ mats }: { mats: Mats }) {
  const tilt = THREE.MathUtils.degToRad(9);
  return (
    <group>
      <Box at={[0, 0.25, 0]} size={[0.3, 0.5, 0.36]} mat={mats.frame} />
      <group position={[0, 0.52, 0]} rotation={[0, 0, tilt]}>
        <Box at={[0, 0, 0]} size={[3.2, 0.07, 0.3]} mat={mats.green} />
        {[-1.35, 1.35].map((x) => (
          <group key={x}>
            <Box at={[x, 0.06, 0]} size={[0.4, 0.06, 0.32]} mat={mats.yellow} />
            <Rod from={[x + Math.sign(x) * -0.28, 0.03, -0.14]} to={[x + Math.sign(x) * -0.28, 0.38, -0.14]} r={0.022} mat={mats.steel} />
            <Rod from={[x + Math.sign(x) * -0.28, 0.03, 0.14]} to={[x + Math.sign(x) * -0.28, 0.38, 0.14]} r={0.022} mat={mats.steel} />
            <Rod from={[x + Math.sign(x) * -0.28, 0.38, -0.14]} to={[x + Math.sign(x) * -0.28, 0.38, 0.14]} r={0.022} mat={mats.steel} />
          </group>
        ))}
      </group>
    </group>
  );
}

function Bench({ mats }: { mats: Mats }) {
  return (
    <group>
      <Box at={[0, 0.44, 0]} size={[1.6, 0.06, 0.42]} mat={mats.wood} />
      <Box at={[0, 0.72, -0.2]} size={[1.6, 0.26, 0.05]} mat={mats.wood} />
      {[-0.68, 0.68].map((x) => (
        <Box key={x} at={[x, 0.22, 0]} size={[0.06, 0.44, 0.42]} mat={mats.steel} />
      ))}
    </group>
  );
}

/**
 * The play area: a raked-sand pad with a low white curb on the front of the
 * left lawn, beside the walkway, where the camera passes over it on the way
 * in. Centre and size in Blender metres.
 */
export const PLAY_AREA = { x: -13.4, y: -19.4, w: 10.6, d: 8.4 } as const;

export function Playground() {
  const mats = useMats();
  const c = b2t(PLAY_AREA.x, PLAY_AREA.y, LAWN_TOP);
  const { w, d } = PLAY_AREA;
  const curb = 0.16;
  // Local three.js coordinates: x to the right, z towards the forecourt's front (the camera).
  return (
    <group position={c}>
      <Box at={[0, 0.02, 0]} size={[w, 0.04, d]} mat={mats.pad} />
      <Box at={[0, curb / 2, -d / 2]} size={[w + 0.24, curb, 0.12]} mat={mats.curb} />
      <Box at={[-w / 2, curb / 2, 0]} size={[0.12, curb, d]} mat={mats.curb} />
      <Box at={[w / 2, curb / 2, 0]} size={[0.12, curb, d]} mat={mats.curb} />
      {/* Front curb with an opening facing the forecourt. */}
      <Box at={[-w / 4 - 0.6, curb / 2, d / 2]} size={[w / 2 - 1.2, curb, 0.12]} mat={mats.curb} />
      <Box at={[w / 4 + 0.6, curb / 2, d / 2]} size={[w / 2 - 1.2, curb, 0.12]} mat={mats.curb} />

      <group position={[-2.4, 0.04, -2.3]}>
        <SwingSet mats={mats} />
        <BlobShadow at={[0, 0]} radius={1.6} height={1.2} opacity={0.22} y={0.0} />
      </group>
      <group position={[2.9, 0.04, -2.6]}>
        <Slide mats={mats} />
        <BlobShadow at={[0, 0.8]} radius={1.3} height={1.4} opacity={0.24} y={0.0} />
      </group>
      <group position={[-2.6, 0.04, 2.1]}>
        <Roundabout mats={mats} />
        <BlobShadow at={[0, 0]} radius={1.25} height={0.4} opacity={0.24} y={0.0} />
      </group>
      <group position={[2.6, 0.04, 2.5]}>
        <SeeSaw mats={mats} />
        <BlobShadow at={[0, 0]} radius={1.1} height={0.3} opacity={0.2} y={0.0} />
      </group>
      {/* Benches for parents, just outside the front curb. */}
      {[-3.4, 3.4].map((x) => (
        <group key={x} position={[x, 0, d / 2 + 0.9]} rotation={[0, Math.PI, 0]}>
          <Bench mats={mats} />
        </group>
      ))}
    </group>
  );
}

// ─── Red carpet ───────────────────────────────────────────────────────────

/**
 * The carpet's run from the glass doors to the forecourt, in order from the
 * door outward (Blender metres). Porch floor at 0.45 m, two granite steps
 * (build_durbar.py: PD 4.4, steps 0.42 deep, 0.15 high), then the paving.
 */
const CARPET_RUN: { y0: number; y1: number; z: number }[] = [
  { y0: -0.6, y1: -4.4, z: 0.45 },
  { y0: -4.4, y1: -4.82, z: 0.3 },
  { y0: -4.82, y1: -5.24, z: 0.15 },
  { y0: -5.24, y1: -21.5, z: 0.0 },
];
const CARPET_W = 1.9;
const CARPET_T = 0.018;

/**
 * Rolls out from the door towards the visitor as the last beat arrives, then
 * stays down. Driven by the same scroll progress as the camera and captions.
 */
export function RedCarpet({ progress }: { progress: RefObject<number> }) {
  const invalidate = useThree((s) => s.invalidate);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7e131c", roughness: 0.95 }), []);
  const edge = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9a24a", roughness: 0.5, metalness: 0.4 }), []);
  const pieces = useRef<(THREE.Group | null)[]>([]);
  const roll = useRef<THREE.Mesh>(null);
  const shown = useRef(-1);

  const { segments, total } = useMemo(() => {
    let start = 0;
    const segs = CARPET_RUN.map((s) => {
      const len = Math.abs(s.y1 - s.y0);
      const seg = { ...s, len, start };
      start += len;
      return seg;
    });
    return { segments: segs, total: start };
  }, []);

  useFrame((_, delta) => {
    const target = carpetAmount(progress.current ?? 0);
    // Ease towards the scroll position so the roll glides even on a notched wheel.
    const prev = shown.current < 0 ? target : shown.current;
    const next = THREE.MathUtils.damp(prev, target, 6, Math.min(delta, 0.1));
    shown.current = Math.abs(next - target) < 1e-4 ? target : next;
    if (shown.current !== target) invalidate();

    const reach = shown.current * total;
    let lead: { y: number; z: number } | null = null;
    segments.forEach((s, i) => {
      const g = pieces.current[i];
      if (!g) return;
      const f = THREE.MathUtils.clamp((reach - s.start) / s.len, 0, 1);
      g.visible = f > 0.001;
      g.scale.z = Math.max(f, 0.001);
      if (f > 0 && f < 1) lead = { y: s.y0 + (s.y1 - s.y0) * f, z: s.z };
    });
    const r = roll.current;
    if (r) {
      const l = lead as { y: number; z: number } | null;
      r.visible = Boolean(l) && shown.current > 0.002 && shown.current < 0.999;
      if (l) {
        // The roll shrinks as the carpet pays out.
        const radius = 0.05 + 0.13 * (1 - shown.current);
        r.position.copy(b2t(0, l.y - radius * 0.6, l.z + radius));
        r.scale.setScalar(radius / 0.18);
      }
    }
  });

  return (
    <group>
      {segments.map((s, i) => {
        // Each piece is pinned at its door-side end and grows towards the visitor (−Y Blender, +Z three.js).
        const anchor = b2t(0, s.y0, s.z + CARPET_T / 2 + 0.004);
        return (
          <group
            key={i}
            ref={(el) => {
              pieces.current[i] = el;
            }}
            position={anchor}
            visible={false}
          >
            <mesh position={[0, 0, s.len / 2]} material={material}>
              <boxGeometry args={[CARPET_W, CARPET_T, s.len]} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * (CARPET_W / 2 - 0.05), CARPET_T / 2 + 0.001, s.len / 2]} material={edge}>
                <boxGeometry args={[0.04, 0.003, s.len]} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* Risers: the carpet folds down each step. */}
      {[
        { y: -4.4, z0: 0.3, z1: 0.45, at: segments[1]!.start },
        { y: -4.82, z0: 0.15, z1: 0.3, at: segments[2]!.start },
        { y: -5.24, z0: 0, z1: 0.15, at: segments[3]!.start },
      ].map((r) => (
        <Riser key={r.y} {...r} total={total} material={material} shownRef={shown} />
      ))}
      <mesh ref={roll} rotation={[0, 0, Math.PI / 2]} material={material} visible={false}>
        <cylinderGeometry args={[0.18, 0.18, CARPET_W, 20]} />
      </mesh>
    </group>
  );
}

function Riser({
  y,
  z0,
  z1,
  at,
  total,
  material,
  shownRef,
}: {
  y: number;
  z0: number;
  z1: number;
  at: number;
  total: number;
  material: THREE.Material;
  shownRef: RefObject<number>;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = (shownRef.current ?? 0) * total >= at;
  });
  const h = z1 - z0;
  return (
    <mesh ref={ref} position={b2t(0, y - 0.012, z0 + h / 2)} material={material} visible={false}>
      <boxGeometry args={[CARPET_W, h, CARPET_T]} />
    </mesh>
  );
}

// ─── Flower gateway ───────────────────────────────────────────────────────

/**
 * The flower gateway at the porch, as in the client's red-carpet photograph:
 * red posts, a deep band of red, magenta, pink and white flowers across the top
 * and down the sides, white drapes swept back over red sashes, and small mirror
 * balls in the opening. Part of the building: always there and static, like the
 * rest of the model. Only the carpet moves with the scroll.
 */
const GATE_Y = -3.85; // Blender Y: just inside the porch columns, under the "Metro Hall" fascia
const GATE_FLOOR = 0.45; // porch floor
const GATE_POST_X = 2.75;
const GATE_TOP = 2.95;
const FLOWER_COLOURS = ["#d8232a", "#c81d4f", "#d63fa0", "#ef6fae", "#f6f2ea", "#f6f2ea", "#e9e2f0"].map((c) => new THREE.Color(c));
const LEAF_COLOURS = ["#2f5a2a", "#3d6e33"].map((c) => new THREE.Color(c));

/** Deterministic pseudo-random numbers, so the garland is the same on every visit. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface Bloom {
  pos: THREE.Vector3;
  scale: number;
  color: THREE.Color;
}

function garland(): Bloom[] {
  const rnd = seeded(7);
  const out: Bloom[] = [];
  /** One bunch: a few dozen small blooms of one colour, with leaves tucked behind. */
  const bunch = (cx: number, cz: number, size: number) => {
    const color = FLOWER_COLOURS[Math.floor(rnd() * FLOWER_COLOURS.length)]!;
    const n = Math.round(16 + size * 40);
    for (let i = 0; i < n; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * size;
      const x = cx + Math.cos(ang) * rad;
      const z = cz + Math.sin(ang) * rad * 0.85;
      const depth = (1 - rad / size) * 0.16 + (rnd() - 0.5) * 0.08;
      out.push({ pos: b2t(x, GATE_Y - depth, z), scale: 0.045 + rnd() * 0.03, color });
    }
    for (let i = 0; i < 5; i++) {
      const ang = rnd() * Math.PI * 2;
      const x = cx + Math.cos(ang) * size * 1.05;
      const z = cz + Math.sin(ang) * size * 0.9;
      const leaf = LEAF_COLOURS[Math.floor(rnd() * LEAF_COLOURS.length)]!;
      out.push({ pos: b2t(x, GATE_Y + 0.05, z), scale: 0.07 + rnd() * 0.03, color: leaf });
    }
  };
  // Across the top: two staggered rows of bunches, about 0.8 m deep.
  const span = GATE_POST_X + 0.45;
  for (let row = 0; row < 2; row++) {
    for (let x = -span + (row ? 0.17 : 0); x <= span; x += 0.34) bunch(x, GATE_TOP + 0.18 + row * 0.38 + (rnd() - 0.5) * 0.08, 0.2 + rnd() * 0.05);
  }
  // Down both sides on the outer edge, thinning towards the floor.
  for (const side of [-1, 1]) {
    for (let z = GATE_TOP - 0.1; z > 1.2; z -= 0.22) {
      const fade = (z - 1.3) / (GATE_TOP - 1.3);
      bunch(side * (GATE_POST_X + 0.1 + (rnd() - 0.5) * 0.2), z, 0.15 + 0.09 * fade);
      if (fade > 0.45) bunch(side * (GATE_POST_X - 0.25), z - 0.12, 0.14);
    }
  }
  return out;
}

/** A drape swept from the top of the opening back to the post, with soft folds. */
function drapeGeometry(side: 1 | -1, topIn: number, bottomIn: number, foldDepth: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, 18, 20);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const height = GATE_TOP - (GATE_FLOOR + 0.05);
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5; // 0 at the post → 1 at the inner edge
    const v = 0.5 - pos.getY(i); // 0 at the top → 1 at the floor
    const inner = THREE.MathUtils.lerp(topIn, bottomIn, Math.pow(v, 0.55));
    const x = side * THREE.MathUtils.lerp(GATE_POST_X - 0.1, inner, u);
    const fold = Math.sin(u * Math.PI * 5) * foldDepth * (1 - 0.6 * v);
    // Local to a group pinned at the top of the opening: y down from 0, z towards the visitor.
    pos.setXYZ(i, x, -v * height, fold);
  }
  geo.computeVertexNormals();
  return geo;
}

export function FlowerGate() {
  const blooms = useMemo(() => garland(), []);
  const mats = useMemo(
    () => ({
      post: new THREE.MeshStandardMaterial({ color: "#c0262c", roughness: 0.55 }),
      white: new THREE.MeshStandardMaterial({ color: "#f3efe8", roughness: 0.85, side: THREE.DoubleSide }),
      sash: new THREE.MeshStandardMaterial({ color: "#a3161f", roughness: 0.8, side: THREE.DoubleSide }),
      flower: new THREE.MeshStandardMaterial({ roughness: 0.7 }),
      // Not fully metallic: the scene has no environment map, and a pure mirror would render black.
      mirror: new THREE.MeshStandardMaterial({ color: "#dfe4ea", metalness: 0.35, roughness: 0.22, emissive: "#3a4250", flatShading: true }),
      string: new THREE.MeshBasicMaterial({ color: "#d8d8d8" }),
    }),
    [],
  );
  const geos = useMemo(
    () => ({
      flower: new THREE.IcosahedronGeometry(1, 1),
      whiteL: drapeGeometry(-1, 1.05, 2.3, 0.07),
      whiteR: drapeGeometry(1, 1.05, 2.3, 0.07),
      sashL: drapeGeometry(-1, 0.55, 1.75, 0.05),
      sashR: drapeGeometry(1, 0.55, 1.75, 0.05),
    }),
    [],
  );

  // Place every bloom once; nothing here moves afterwards.
  const placeFlowers = (mesh: THREE.InstancedMesh) => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    blooms.forEach((b, i) => {
      m.compose(b.pos, q, s.setScalar(b.scale));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, b.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  const top = b2t(0, GATE_Y, GATE_TOP);
  const floor = b2t(0, GATE_Y, GATE_FLOOR);
  const postH = GATE_TOP - GATE_FLOOR;
  return (
    <group>
      <group position={floor}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * GATE_POST_X, postH / 2, 0]} material={mats.post}>
            <boxGeometry args={[0.32, postH, 0.32]} />
          </mesh>
        ))}
        <mesh position={[0, postH - 0.1, 0]} material={mats.post}>
          <boxGeometry args={[GATE_POST_X * 2 + 0.3, 0.2, 0.26]} />
        </mesh>
      </group>
      {/* Red sashes behind, white drapes in front. */}
      <group position={top}>
        <mesh geometry={geos.sashL} material={mats.sash} position={[0, 0, -0.12]} />
        <mesh geometry={geos.sashR} material={mats.sash} position={[0, 0, -0.12]} />
        <mesh geometry={geos.whiteL} material={mats.white} position={[0, 0, 0.02]} />
        <mesh geometry={geos.whiteR} material={mats.white} position={[0, 0, 0.02]} />
      </group>
      <instancedMesh args={[geos.flower, mats.flower, blooms.length]} onUpdate={placeFlowers} />
      {/* Mirror balls on fine strings across the opening. */}
      <group position={top}>
        {[
          [-2.15, -0.7],
          [-1.05, -0.5],
          [0, -0.62],
          [1.05, -0.5],
          [2.15, -0.7],
        ].map(([x, drop]) => (
          <group key={x} position={[x!, 0, 0.05]}>
            <mesh position={[0, drop! / 2, 0]} material={mats.string}>
              <cylinderGeometry args={[0.006, 0.006, -drop!, 4]} />
            </mesh>
            <mesh position={[0, drop! - 0.13, 0]} material={mats.mirror}>
              <icosahedronGeometry args={[0.15, 1]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
