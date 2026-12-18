/**
 * The hero's scroll timeline, shared by the DOM stage (copy beats, sky,
 * labels) and the 3D scene (camera path, light). Kept free of three.js so the
 * page can use it without downloading the 3D bundle.
 */

/** Scroll progress (0..1 through the hero) where each phase starts and ends. */
export const PHASES = {
  overviewHold: 0.08,
  mapReached: 0.38,
  mapLeave: 0.58,
  doorReached: 0.95,
  labelsIn: [0.26, 0.34],
  labelsOut: [0.56, 0.62],
  dusk: [0.5, 0.95],
  /** Copy beat boundaries: overview | the grounds | at the gate. */
  beats: [0.3, 0.64],
} as const;

export const LABEL_KEYS = ["durbar", "banquet", "lawn", "coffee", "park"] as const;
export type LabelKey = (typeof LABEL_KEYS)[number];

export function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Scroll progress -> position along the camera path (0..1, the map view at 0.5). */
export function pathParam(p: number): number {
  if (p < PHASES.overviewHold) return 0;
  if (p < PHASES.mapReached) return 0.5 * smoothstep(PHASES.overviewHold, PHASES.mapReached, p);
  if (p < PHASES.mapLeave) return 0.5;
  return 0.5 + 0.5 * smoothstep(PHASES.mapLeave, PHASES.doorReached, p);
}

export function labelsVisibility(p: number): number {
  return smoothstep(PHASES.labelsIn[0], PHASES.labelsIn[1], p) * (1 - smoothstep(PHASES.labelsOut[0], PHASES.labelsOut[1], p));
}

/** 0 at midday, 1 at golden hour. */
export function duskAmount(p: number): number {
  return smoothstep(PHASES.dusk[0], PHASES.dusk[1], p);
}

/** Which copy beat is showing (0, 1 or 2). */
export function beatAt(p: number): 0 | 1 | 2 {
  if (p < PHASES.beats[0]) return 0;
  if (p < PHASES.beats[1]) return 1;
  return 2;
}
