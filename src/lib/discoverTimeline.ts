/**
 * Scroll timeline for the "Discover Metro" chapter.
 *
 * `p` is the visitor's progress through the pinned chapter, 0 → 1.
 * Everything here is a pure function of `p`, so the 3D camera, the caption
 * beats and the photo reveal always agree, and it is easy to unit-test.
 *
 *   0.00 – 0.78  camera flies from an aerial view, round to the front,
 *                and down to eye level on the forecourt
 *   0.62 – 0.95  the red carpet rolls out from the porch towards the
 *                visitor, in the same 3D scene (no cut to another image)
 */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Hermite smoothstep between edges a and b. */
export function smoothstep(a: number, b: number, v: number): number {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/**
 * Easing used for the camera: soft start and settle. Sine rather than cubic,
 * so the first scroll already moves the camera visibly (≈15% of the path by
 * p = 0.2, where cubic managed ≈7% and the opening felt unresponsive).
 */
export function easeInOutSine(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));
}

export const CAMERA_END = 0.78;
export const CARPET_START = 0.62;
export const CARPET_END = 0.95;


/** Position along the camera path, 0 → 1. Holds at 1 once the camera has landed. */
export function cameraParam(p: number): number {
  return easeInOutSine(clamp01(p) / CAMERA_END);
}

/** How far the red carpet has rolled out from the door, 0 (rolled up) → 1 (down to the forecourt). */
export function carpetAmount(p: number): number {
  return smoothstep(CARPET_START, CARPET_END, p);
}

/**
 * Caption beats. Each caption is shown while `p` is inside its range.
 * Ranges leave small gaps so one caption fades out before the next arrives.
 */
export const DISCOVER_BEATS = [
  { from: 0, to: 0.24 },
  { from: 0.27, to: 0.5 },
  { from: 0.53, to: 0.74 },
  { from: 0.8, to: 1.01 },
] as const;

export function beatAt(p: number): number {
  const v = clamp01(p);
  return DISCOVER_BEATS.findIndex((b) => v >= b.from && v < b.to);
}

/**
 * The caption to show: the latest beat already reached. Unlike `beatAt`, this
 * never returns "none", so a fast scroll or a jump (a link, the keyboard)
 * that skips over a beat's range still lands on the right caption.
 */
export function currentBeat(p: number): number {
  const v = clamp01(p);
  let idx = 0;
  DISCOVER_BEATS.forEach((b, i) => {
    if (v >= b.from) idx = i;
  });
  return idx;
}

/** Below this aspect ratio the frame is treated as portrait (phones held upright). */
export const PORTRAIT_ASPECT = 0.8;
/** At or above this aspect ratio the copy sits in a left column (desktop and laptop). */
export const WIDE_ASPECT = 1.2;

/**
 * How far the 3D view is shifted on screen, as fractions of the screen size, so the building
 * clears the copy: right of centre on wide screens, into the upper half on portrait ones.
 * The camera applies it as a view offset.
 */
export function viewShift(aspect: number): { x: number; y: number } {
  if (aspect < PORTRAIT_ASPECT) return { x: 0, y: -0.17 };
  if (aspect >= WIDE_ASPECT) return { x: 0.22, y: 0 };
  return { x: 0, y: 0 };
}
