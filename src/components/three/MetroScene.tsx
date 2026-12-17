"use client";

/**
 * The hero's 3D scene: the Metro diorama, lit from midday to golden hour,
 * with a camera that flies over the grounds and down the red carpet as the
 * visitor scrolls through the hero.
 *
 * Loaded on demand (next/dynamic, client only) after the page is idle, so
 * three.js never delays the first paint. All scroll state arrives through
 * refs: React does not re-render while scrolling.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { duskAmount, LABEL_KEYS, labelsVisibility, pathParam, type LabelKey } from "@/lib/heroTimeline";
import { Diorama, LABEL_ANCHORS, type SceneState } from "./Diorama";

/**
 * Camera path: overview, up to a map view of the whole grounds (u = 0.5),
 * over the gate, then down between the floral arches to face the door.
 */
const CAMERA_POINTS: THREE.Vector3Tuple[] = [
  [24, 19, 31],
  [6, 28, 40],
  [-11, 38, 41],
  [-5, 8, 23],
  [0, 1.7, 13.8],
];
const TARGET_POINTS: THREE.Vector3Tuple[] = [
  [0.5, 0, 0.5],
  [-0.5, 0, 0],
  [0.5, 0, -0.5],
  [0, 1.4, 5],
  [0, 2, 0],
];

interface RigProps {
  progress: RefObject<number>;
  state: RefObject<SceneState>;
  labels: RefObject<Partial<Record<LabelKey, HTMLElement | null>>>;
  onReady: () => void;
  /** Phones: no idle drift, so frames are drawn only while scrolling. */
  still: boolean;
}

function CameraRig({ progress, state, labels, onReady, still }: RigProps) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pathCurve = useMemo(() => new THREE.CatmullRomCurve3(CAMERA_POINTS.map((p) => new THREE.Vector3(...p)), false, "centripetal"), []);
  const targetCurve = useMemo(() => new THREE.CatmullRomCurve3(TARGET_POINTS.map((p) => new THREE.Vector3(...p))), []);
  const pos = useRef(new THREE.Vector3(...CAMERA_POINTS[0]!));
  const target = useRef(new THREE.Vector3(...TARGET_POINTS[0]!));
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), a: new THREE.Vector3() }), []);
  const ready = useRef(false);
  const distanceScale = useRef(1);

  // Frame the diorama beside the copy: right of the text on desktop, above it on phones.
  useLayoutEffect(() => {
    const { width: w, height: h } = size;
    const wide = w >= 1024;
    const portrait = h > w;
    camera.fov = portrait ? 46 : wide ? 34 : 40;
    distanceScale.current = portrait ? 1.35 : wide ? 1 : 1.1;
    camera.setViewOffset(w, h, wide ? -w * 0.24 : 0, portrait ? h * 0.17 : 0, w, h);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(({ clock }, delta) => {
    const p = progress.current ?? 0;
    const u = pathParam(p);
    const dt = Math.min(delta, 0.1);

    pathCurve.getPoint(u, tmp.p);
    targetCurve.getPoint(u, tmp.t);
    // Narrow screens see less: pull back from the model, except for the final close-up at the door.
    const pullBack = 1 + (distanceScale.current - 1) * (1 - THREE.MathUtils.smoothstep(u, 0.6, 1));
    tmp.p.sub(tmp.t).multiplyScalar(pullBack).add(tmp.t);

    // A slow idle drift and a little mouse parallax keep the model alive at rest.
    const ptr = pointer.current;
    ptr.sx = THREE.MathUtils.damp(ptr.sx, ptr.x, 3, dt);
    ptr.sy = THREE.MathUtils.damp(ptr.sy, ptr.y, 3, dt);
    const idle = still ? 0 : Math.sin(clock.elapsedTime * 0.25) * 0.8 * (1 - u);
    tmp.p.x += idle + ptr.sx * 1.4 * (1 - 0.6 * u);
    tmp.p.y += -ptr.sy * 0.7;

    pos.current.x = THREE.MathUtils.damp(pos.current.x, tmp.p.x, 4, dt);
    pos.current.y = THREE.MathUtils.damp(pos.current.y, tmp.p.y, 4, dt);
    pos.current.z = THREE.MathUtils.damp(pos.current.z, tmp.p.z, 4, dt);
    target.current.x = THREE.MathUtils.damp(target.current.x, tmp.t.x, 4, dt);
    target.current.y = THREE.MathUtils.damp(target.current.y, tmp.t.y, 4, dt);
    target.current.z = THREE.MathUtils.damp(target.current.z, tmp.t.z, 4, dt);
    camera.position.copy(pos.current);
    camera.lookAt(target.current);
    camera.updateMatrixWorld();

    if (state.current) state.current.dusk = duskAmount(p);

    // Pin the HTML labels to their buildings.
    const vis = labelsVisibility(p);
    const els = labels.current;
    if (els) {
      for (const key of LABEL_KEYS) {
        const el = els[key];
        if (!el) continue;
        tmp.a.fromArray(LABEL_ANCHORS[key]).project(camera);
        const x = (tmp.a.x * 0.5 + 0.5) * size.width;
        const y = (-tmp.a.y * 0.5 + 0.5) * size.height;
        // Hide a label that would sit under the copy (left column on desktop, bottom panel on phones).
        const wide = size.width >= 1024;
        const clearOfCopy = wide ? x > size.width * 0.5 : y < size.height * 0.42;
        const onScreen = tmp.a.z < 1 && x > 60 && x < size.width - 70 && y > 80 && clearOfCopy;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.opacity = onScreen ? vis.toFixed(3) : "0";
      }
    }

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return null;
}

/** Midday to golden hour: sun drops and warms, sky light dims. */
function Lights({ state, shadowSize }: { state: RefObject<SceneState>; shadowSize: number }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const c = useMemo(
    () => ({
      sunDay: new THREE.Color("#fff4e0"),
      sunGold: new THREE.Color("#ffc08a"),
      skyDay: new THREE.Color("#dbe9ff"),
      skyGold: new THREE.Color("#ffe0c4"),
      groundDay: new THREE.Color("#8d7a55"),
      groundGold: new THREE.Color("#7a6070"),
      posDay: new THREE.Vector3(14, 22, 12),
      posGold: new THREE.Vector3(-18, 10, 16),
    }),
    [],
  );
  useFrame(() => {
    const d = state.current?.dusk ?? 0;
    if (sun.current) {
      sun.current.color.copy(c.sunDay).lerp(c.sunGold, d);
      sun.current.intensity = 2.6 - 0.8 * d;
      sun.current.position.copy(c.posDay).lerp(c.posGold, d);
    }
    if (hemi.current) {
      hemi.current.color.copy(c.skyDay).lerp(c.skyGold, d);
      hemi.current.groundColor.copy(c.groundDay).lerp(c.groundGold, d);
      hemi.current.intensity = 1.25 - 0.3 * d;
    }
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#dbe9ff", "#8d7a55", 1.25]} />
      <directionalLight
        ref={sun}
        position={[14, 22, 12]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-21}
        shadow-camera-right={21}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
    </>
  );
}

/** Battery saver: draw frames only while scrolling and while the camera eases to rest. */
function RenderWhileScrolling() {
  const invalidate = useThree((s) => s.invalidate);
  const until = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      until.current = performance.now() + 1200;
      invalidate();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [invalidate]);
  useFrame(() => {
    if (performance.now() < until.current) invalidate();
  });
  return null;
}

export interface MetroSceneProps {
  /** Hero scroll progress, 0..1, written by the stage. */
  progress: RefObject<number>;
  /** Label elements to pin to the buildings. */
  labels: RefObject<Partial<Record<LabelKey, HTMLElement | null>>>;
  /** False while the hero is off screen: rendering pauses. */
  active: boolean;
  /** Phones and low-power devices: fewer petals, smaller shadow map, lower DPR. */
  lite: boolean;
  onReady: () => void;
}

export default function MetroScene({ progress, labels, active, lite, onReady }: MetroSceneProps) {
  const state = useRef<SceneState>({ dusk: 0 });
  return (
    <Canvas
      shadows
      dpr={[1, lite ? 1.5 : 1.75]}
      frameloop={!active ? "never" : lite ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 34, near: 0.5, far: 220, position: CAMERA_POINTS[0] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden="true"
    >
      <Lights state={state} shadowSize={lite ? 1024 : 2048} />
      <Diorama state={state} lite={lite} />
      <CameraRig progress={progress} state={state} labels={labels} onReady={onReady} still={lite} />
      {lite ? <RenderWhileScrolling /> : null}
    </Canvas>
  );
}
