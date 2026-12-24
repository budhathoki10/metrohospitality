import { describe, expect, it } from "vitest";
import { beatAt, currentBeat, cameraParam, CAMERA_END, DISCOVER_BEATS, carpetAmount, CARPET_END, CARPET_START, smoothstep } from "./discoverTimeline";

describe("discover timeline", () => {
  it("moves the camera from start to end and then holds", () => {
    expect(cameraParam(0)).toBe(0);
    expect(cameraParam(CAMERA_END)).toBe(1);
    expect(cameraParam(1)).toBe(1);
    expect(cameraParam(-1)).toBe(0);
  });

  it("is monotonic along the scroll", () => {
    let last = -1;
    for (let p = 0; p <= 1; p += 0.01) {
      const v = cameraParam(p);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });

  it("rolls the carpet out only near the end, and it stays down", () => {
    expect(carpetAmount(0)).toBe(0);
    expect(carpetAmount(CARPET_START)).toBe(0);
    expect(carpetAmount(CARPET_END)).toBe(1);
    expect(carpetAmount(1)).toBe(1);
    const mid = carpetAmount((CARPET_START + CARPET_END) / 2);
    expect(mid).toBeGreaterThan(0.4);
    expect(mid).toBeLessThan(0.6);
  });

  it("reports one caption at a time and none in the gaps", () => {
    expect(beatAt(0)).toBe(0);
    expect(beatAt(0.3)).toBe(1);
    expect(beatAt(0.6)).toBe(2);
    expect(beatAt(0.95)).toBe(3);
    expect(beatAt(1)).toBe(3);
    expect(beatAt(0.255)).toBe(-1);
    for (let i = 1; i < DISCOVER_BEATS.length; i++) {
      expect(DISCOVER_BEATS[i]!.from).toBeGreaterThan(DISCOVER_BEATS[i - 1]!.to);
    }
  });

  it("smoothstep clamps", () => {
    expect(smoothstep(0, 1, -2)).toBe(0);
    expect(smoothstep(0, 1, 3)).toBe(1);
  });

  it("currentBeat holds the latest beat reached, including after jumps", () => {
    expect(currentBeat(0)).toBe(0);
    expect(currentBeat(0.255)).toBe(0);
    expect(currentBeat(0.76)).toBe(2);
    expect(currentBeat(0.81)).toBe(3);
    expect(currentBeat(2)).toBe(3);
  });
});

import { viewShift } from "./discoverTimeline";

describe("viewShift", () => {
  it("moves the building up on portrait screens, right on wide ones, nowhere in between", () => {
    expect(viewShift(390 / 844)).toEqual({ x: 0, y: -0.17 });
    expect(viewShift(1440 / 900)).toEqual({ x: 0.22, y: 0 });
    expect(viewShift(1024 / 1024)).toEqual({ x: 0, y: 0 });
  });
});
