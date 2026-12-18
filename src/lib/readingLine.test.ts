import { describe, expect, it } from "vitest";
import { itemAtReadingLine } from "./readingLine";

// Four steps, each 400px tall, laid end to end. The viewport is 800px, so the reading line is at 400.
const at = (scrollY: number) => {
  const tops = [0, 400, 800, 1200].map((t) => t - scrollY);
  return itemAtReadingLine(
    tops,
    tops.map((t) => t + 400),
    400,
  );
};

describe("itemAtReadingLine", () => {
  it("picks the step whose centre is nearest the line", () => {
    expect(at(200)).toBe(1); // step 1 is centred exactly on the line
    expect(at(600)).toBe(2);
    expect(at(1000)).toBe(3);
  });

  it("gives the same answer scrolling back as scrolling forwards", () => {
    const positions = [0, 150, 300, 450, 600, 750, 900, 1050];
    const forward = positions.map(at);
    const back = [...positions].reverse().map(at).reverse();
    expect(back).toEqual(forward);
  });

  it("is exact after a jump that skips steps, in either direction", () => {
    expect(at(0)).toBe(0);
    expect(at(1000)).toBe(3);
    expect(at(0)).toBe(0);
    expect(at(600)).toBe(2);
  });

  it("breaks ties towards the earlier step", () => {
    expect(at(0)).toBe(0); // steps 0 and 1 are equally far from the line
  });

  it("handles one step and no steps", () => {
    expect(itemAtReadingLine([0], [100], 50)).toBe(0);
    expect(itemAtReadingLine([], [], 50)).toBe(0);
  });
});
