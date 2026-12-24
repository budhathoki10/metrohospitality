"use client";

/**
 * Metro Durbar in 3D.
 *
 * The model was built in Blender from the client's photographs and its
 * sunlight was baked with Cycles into lightmaps (see blender/build_durbar.py).
 * In the browser every baked surface is drawn as albedo × lightmap with an
 * unlit material, so the lighting matches the offline render at a fraction
 * of the cost. Only glass and steel are shaded live, so they can reflect.
 *
 * Loaded on demand (next/dynamic, client only) when the chapter approaches.
 * Scroll arrives through a ref; React does not re-render while scrolling,
 * and frames are only drawn while something is moving.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { cameraParam, viewShift } from "@/lib/discoverTimeline";
import { BlobShadow, FlowerGate, LAWN_TOP, Playground, RedCarpet } from "./Grounds";

const BASE = "/models/durbar/";
const LIGHTMAP_MAX = 6; // must match LIGHTMAP_MAX in blender/build_durbar.py

/** Blender (x, y, z) → three.js (x, z, -y). */
const b2t = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);

/** Camera path, from the Blender camera rig (same names). */
const PATH = [
  { pos: b2t(-30, -50, 16), tgt: b2t(2, -2, 4), hfov: 61.9 }, // overview
  { pos: b2t(-14, -38, 9.5), tgt: b2t(0.5, -2, 4.3), hfov: 61.9 }, // approach
  { pos: b2t(-3, -28, 5), tgt: b2t(0, -1.5, 4.5), hfov: 65 },
  { pos: b2t(0, -21.5, 3.1), tgt: b2t(0, -1, 4.6), hfov: 69.4 }, // match_carpet
];

/** Direction towards the sun (SUN_ELEV 36°, SUN_AZ −38° in Blender). */
const SUN_DIR = (() => {
  const el = THREE.MathUtils.degToRad(36);
  const az = THREE.MathUtils.degToRad(-38);
  return b2t(Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)).normalize();
})();

const HORIZON = new THREE.Color("#d6e0e6");

const ZENITH = new THREE.Color("#3a78c4");

/** Value noise and fractal sum, shared by the cloud layer and the lawn variation. */
const NOISE_GLSL = /* glsl */ `
  float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
`;

interface SpriteMeta {
  x: number;
  y: number;
  width: number;
  height: number;
  centerZ: number;
}

export interface DurbarSceneProps {
  progress: RefObject<number>;
  /** Pauses rendering entirely (chapter off screen). */
  active: boolean;
  /** Phones and tablets: smaller lightmap, lower pixel ratio, no idle drift. */
  lite: boolean;
  onReady: () => void;
}

export default function DurbarScene({ progress, active, lite, onReady }: DurbarSceneProps) {
  return (
    <Canvas
      frameloop={active ? "demand" : "never"}
      dpr={lite ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      camera={{ near: 0.5, far: 900, position: PATH[0]!.pos.toArray() }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 1.3;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        scene.fog = new THREE.Fog(HORIZON, 70, 330);
      }}
      aria-hidden="true"
      tabIndex={-1}
    >
      <Suspense fallback={null}>
        <Sky />
        <Durbar lite={lite} />
        <Trees />
        <Playground />
        <RedCarpet progress={progress} />
        <FlowerGate />
        <ambientLight intensity={0.35} />
        <hemisphereLight args={["#cfe0f2", "#8a8170", 0.9]} />
        <directionalLight position={SUN_DIR.clone().multiplyScalar(60).toArray()} intensity={3.2} color="#fff3e2" />
        <CameraRig progress={progress} still={lite} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

/** Large sky dome: zenith blue to a pale, hazy horizon that matches the fog. */
function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { zenith: { value: ZENITH }, horizon: { value: HORIZON } },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 zenith; uniform vec3 horizon; varying vec3 vDir;
          ${NOISE_GLSL}
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            // three.js mixes fog in after tone mapping, so the horizon uses the raw fog colour.
            vec3 c = mix(horizon, zenith, pow(smoothstep(0.0, 0.42, h), 0.75));
            // A soft layer of cumulus, projected onto a plane so it thins towards the horizon.
            vec2 uv = vDir.xz / (vDir.y + 0.28) * 0.85 + vec2(3.1, 7.4);
            float body = fbm(uv * 1.35);
            float cover = smoothstep(0.50, 0.78, body) * smoothstep(0.03, 0.22, vDir.y);
            float shade = smoothstep(0.45, 0.85, fbm(uv * 1.35 + vec2(0.07, 0.11)));
            vec3 cloud = mix(vec3(0.80, 0.85, 0.93), vec3(1.0), shade);
            c = mix(c, cloud, cover * 0.9);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  return (
    <mesh material={material} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[600, 32, 16]} />
    </mesh>
  );
}

function Durbar({ lite }: { lite: boolean }) {
  const { scene } = useGLTF(`${BASE}metro-durbar.glb`, "/draco/");
  const [lmBuilding, lmGround] = useTexture([`${BASE}lm-building-${lite ? "2k" : "4k"}.webp`, `${BASE}lm-ground-4k.webp`]);
  const gl = useThree((s) => s.gl);

  const { model, grass } = useMemo(() => {
    let grassMap: THREE.Texture | null = null;
    for (const lm of [lmBuilding, lmGround] as THREE.Texture[]) {
      lm.flipY = false; // glTF UV convention, same as the model's own textures
      lm.colorSpace = THREE.SRGBColorSpace; // stored as sRGB(L / LIGHTMAP_MAX)
      lm.channel = 1; // second UV set ("Lightmap" in Blender)
      lm.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      lm.needsUpdate = true;
    }
    const root = scene.clone(true);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as THREE.MeshStandardMaterial;
      const baked = mesh.geometry.getAttribute("uv1") !== undefined;
      if (src.map) src.map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      if (!baked) {
        // Live glass and steel: keep PBR so they pick up sun and sky.
        src.envMapIntensity = 1;
        return;
      }
      const isGround = /ground/i.test(mesh.name) || /ground/i.test(mesh.parent?.name ?? "");
      const lightMap = isGround ? lmGround : lmBuilding;
      if (src.metalness > 0.5) {
        // Gold trim: metallic, so it needs a live highlight on top of its baked shading.
        mesh.material = new THREE.MeshStandardMaterial({
          color: src.color,
          metalness: 0.75,
          roughness: 0.38,
          lightMap,
          lightMapIntensity: LIGHTMAP_MAX * 0.6,
        });
        return;
      }
      // The procedural lawn texture reads a little loud on screens: calm it slightly.
      const isGrass = /grass/i.test(src.name);
      if (isGrass && src.map) grassMap = src.map;
      const tint = isGrass ? GRASS_TINT : new THREE.Color(1, 1, 1);
      mesh.material = new THREE.MeshBasicMaterial({
        map: src.map,
        color: src.map ? tint : src.color,
        lightMap,
        // MeshBasicMaterial divides the lightmap by π.
        lightMapIntensity: LIGHTMAP_MAX * Math.PI,
      });
    });
    return { model: root, grass: grassMap };
  }, [scene, lmBuilding, lmGround, gl]);

  return (
    <>
      <primitive object={model} />
      <FarGround grass={grass} />
    </>
  );
}

/**
 * More trees around the grounds, reusing the Blender-rendered billboards: a line along each
 * lawn's outer edge, shade beside the children's play area, and a few beyond the courtyard so the venue
 * sits in greenery. Blender metres; `scale` and `flip` keep the repeats from reading as copies.
 * Kept clear of the camera path, which comes in from the front left.
 */
const EXTRA_TREES: { sprite: string; x: number; y: number; scale: number; flip?: boolean }[] = [
  // Left lawn, outer edge and front.
  { sprite: "Tree1", x: -29.6, y: -10.2, scale: 0.95 },
  { sprite: "Tree0", x: -30.2, y: -17.6, scale: 1.05, flip: true },
  { sprite: "Tree1", x: -28.8, y: -24.6, scale: 0.9, flip: true },
  { sprite: "Shrub1", x: -21.6, y: -24.9, scale: 1 },
  { sprite: "Shrub0", x: -21.2, y: -13.4, scale: 1.1 },
  { sprite: "Tree0", x: -23.5, y: -19.8, scale: 0.85, flip: true },
  // Right lawn.
  { sprite: "Tree0", x: 30.1, y: -12.6, scale: 1, flip: true },
  { sprite: "Tree1", x: 30.4, y: -19.6, scale: 1.05 },
  { sprite: "Tree0", x: 29.6, y: -25.3, scale: 0.9 },
  { sprite: "Shrub2", x: 13.2, y: -24.9, scale: 1 },
  { sprite: "Shrub3", x: 9.4, y: -20.4, scale: 0.85, flip: true },
  // Beyond the courtyard.
  { sprite: "Tree0", x: -36.5, y: -4.5, scale: 1.1 },
  { sprite: "Tree1", x: -38, y: 7, scale: 1.2, flip: true },
  { sprite: "Tree1", x: 36, y: -6.5, scale: 1.1, flip: true },
  { sprite: "Tree0", x: 36.5, y: 6, scale: 1.2 },
  { sprite: "Tree0", x: 14.5, y: -30.5, scale: 1 },
  { sprite: "Tree1", x: 24.5, y: -31.5, scale: 1.1, flip: true },
  { sprite: "Tree0", x: 34.5, y: -29.5, scale: 0.95 },
  { sprite: "Tree1", x: -41, y: -30, scale: 1 },
  { sprite: "Tree0", x: -45, y: -19, scale: 1.1, flip: true },
];

/** Trees and shrubs: pre-rendered in Blender with the same sun, drawn as upright billboards. */
function Trees() {
  const [meta, setMeta] = useState<Record<string, SpriteMeta> | null>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let alive = true;
    fetch(`${BASE}sprites.json`)
      .then((r) => r.json() as Promise<Record<string, SpriteMeta>>)
      .then((m) => {
        if (!alive) return;
        setMeta(m);
        invalidate();
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [invalidate]);
  if (!meta) return null;
  return (
    <>
      {Object.entries(meta).map(([name, m]) => (
        <TreeSprite key={name} name={name.toLowerCase()} meta={m} />
      ))}
      {EXTRA_TREES.map((t) => {
        const m = meta[t.sprite];
        if (!m) return null;
        // On the open ground the baked lightmap has no shadow for these: add a soft one.
        const onLawn = Math.abs(t.x) > 5.7 && t.y < -7.1 && t.y > -26 && Math.abs(t.x) < 32;
        return (
          <group key={`${t.sprite}${t.x},${t.y}`}>
            <TreeSprite name={t.sprite.toLowerCase()} meta={{ ...m, x: t.x, y: t.y }} scale={t.scale} flip={t.flip} />
            <BlobShadow
              at={[t.x, -t.y]}
              radius={m.width * t.scale * 0.3}
              height={m.height * t.scale * 0.55}
              opacity={/tree/i.test(t.sprite) ? 0.34 : 0.28}
              y={onLawn ? LAWN_TOP : 0}
            />
          </group>
        );
      })}
    </>
  );
}

function TreeSprite({ name, meta, scale = 1, flip = false }: { name: string; meta: SpriteMeta; scale?: number; flip?: boolean }) {
  const tex = useTexture(`${BASE}${name}.webp`);
  const ref = useRef<THREE.Mesh>(null);
  const pos = useMemo(() => b2t(meta.x, meta.y, meta.centerZ * scale), [meta, scale]);
  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  }, [tex]);
  useFrame(({ camera }) => {
    if (ref.current) ref.current.rotation.y = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z);
  });
  return (
    <mesh ref={ref} position={pos} scale={[flip ? -scale : scale, scale, scale]}>
      <planeGeometry args={[meta.width, meta.height]} />
      {/* Already tone-mapped by Blender's AgX view transform: draw as is. */}
      <meshBasicMaterial map={tex} alphaTest={0.45} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Irradiance of the open, sunlit lawn in the ground lightmap (sampled from LM_ground). */
const OPEN_LAWN_LIGHT = new THREE.Color(1.51, 1.71, 2.1);
const GRASS_TINT = new THREE.Color(0.76, 0.81, 0.72);
const GRASS_TILE_M = 4; // world_box_uv(tile=4.0) in build_durbar.py
const FAR_RADIUS = 700;

/** Open land around the courtyard: the same lawn texture and light, fading into the haze. */
function FarGround({ grass }: { grass: THREE.Texture | null }) {
  const material = useMemo(() => {
    const color = OPEN_LAWN_LIGHT.clone().multiply(GRASS_TINT);
    if (!grass) return new THREE.MeshBasicMaterial({ color: color.multiply(new THREE.Color(0.3, 0.45, 0.18)) });
    const map = grass.clone();
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set((FAR_RADIUS * 2) / GRASS_TILE_M, (FAR_RADIUS * 2) / GRASS_TILE_M);
    map.anisotropy = 8;
    map.needsUpdate = true;
    const mat = new THREE.MeshBasicMaterial({ map, color });
    // Break up the repeat: broad patches of lighter and darker lawn, as in the photographs.
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWPos;\n${NOISE_GLSL}`)
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\ndiffuseColor.rgb *= mix(0.78, 1.14, fbm(vWPos.xz * 0.022)) * mix(0.94, 1.06, vnoise(vWPos.xz * 0.35));",
        );
    };
    return mat;
  }, [grass]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.04, 0]} material={material}>
      <circleGeometry args={[FAR_RADIUS, 64]} />
    </mesh>
  );
}

function CameraRig({ progress, still, onReady }: { progress: RefObject<number>; still: boolean; onReady: () => void }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const posCurve = useMemo(() => new THREE.CatmullRomCurve3(PATH.map((k) => k.pos), false, "centripetal"), []);
  const tgtCurve = useMemo(() => new THREE.CatmullRomCurve3(PATH.map((k) => k.tgt), false, "centripetal"), []);
  const cur = useRef<{ u: number; px: number; py: number } | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), []);
  const ready = useRef(false);

  // Redraw while the visitor scrolls or moves the mouse.
  useEffect(() => {
    const onScroll = () => invalidate();
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!still) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, [invalidate, still]);

  useEffect(() => invalidate(), [size, invalidate]);

  useFrame((_, delta) => {
    const target = cameraParam(progress.current ?? 0);
    const dt = Math.min(delta, 0.1);
    if (!cur.current) cur.current = { u: target, px: 0, py: 0 };
    const c = cur.current;
    c.u = THREE.MathUtils.damp(c.u, target, 5, dt);
    c.px = THREE.MathUtils.damp(c.px, pointer.current.x, 3, dt);
    c.py = THREE.MathUtils.damp(c.py, pointer.current.y, 3, dt);

    const u = c.u;
    posCurve.getPoint(u, tmp.p);
    tgtCurve.getPoint(u, tmp.t);
    // A little mouse parallax, fading out as the camera lands on the carpet.
    const sway = 1 - u * 0.85;
    tmp.p.x += c.px * 1.6 * sway;
    tmp.p.y += -c.py * 0.6 * sway;

    // Keep the horizontal field of view from Blender; cap the vertical one on tall screens.
    const seg = u * (PATH.length - 1);
    const i = Math.min(PATH.length - 2, Math.floor(seg));
    const hfov = THREE.MathUtils.lerp(PATH[i]!.hfov, PATH[i + 1]!.hfov, seg - i);
    const aspect = size.width / size.height;
    const vfov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(hfov / 2)) / aspect));
    const fov = Math.min(vfov, 64);
    if (Math.abs(camera.fov - fov) > 0.01 || camera.aspect !== aspect) {
      camera.fov = fov;
      camera.aspect = aspect;
      // Move the building clear of the copy (see viewShift): a view offset moves the image the other way.
      const shift = viewShift(aspect);
      if (shift.x || shift.y) camera.setViewOffset(size.width, size.height, -shift.x * size.width, -shift.y * size.height, size.width, size.height);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }
    camera.position.copy(tmp.p);
    camera.lookAt(tmp.t);

    const moving = Math.abs(c.u - target) > 1e-4 || Math.abs(c.px - pointer.current.x) > 1e-3 || Math.abs(c.py - pointer.current.y) > 1e-3;
    if (moving) invalidate();

    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(onReady);
    }
  });

  return null;
}

useGLTF.preload(`${BASE}metro-durbar.glb`, "/draco/");
