import { describe, expect, it } from "vitest";
import { beatAt, duskAmount, labelsVisibility, pathParam, PHASES } from "./heroTimeline";

describe("hero timeline", () => {
  it("holds the overview, the map view and the gate view", () => {
    expect(pathParam(0)).toBe(0);
    expect(pathParam((PHASES.mapReached + PHASES.mapLeave) / 2)).toBe(0.5);
    expect(pathParam(1)).toBe(1);
  });

  it("moves along the path monotonically", () => {
    let prev = -1;
    for (let p = 0; p <= 1; p += 0.01) {
      const u = pathParam(p);
      expect(u).toBeGreaterThanOrEqual(prev);
      prev = u;
    }
  });

  it("shows the labels only while the map view is on screen", () => {
    expect(labelsVisibility(0.1)).toBe(0);
    expect(labelsVisibility(0.45)).toBe(1);
    expect(labelsVisibility(0.8)).toBe(0);
  });

  it("starts at midday and ends at golden hour", () => {
    expect(duskAmount(0)).toBe(0);
    expect(duskAmount(1)).toBe(1);
  });

  it("maps progress to three copy beats", () => {
    expect([0, 0.45, 0.9].map(beatAt)).toEqual([0, 1, 2]);
  });
});
