import { describe, expect, it } from "vitest";
import { justifiedLayout } from "./justified";

const items = (aspects: number[], target = 200) => aspects.map((aspect) => ({ aspect, target }));

describe("justifiedLayout", () => {
  it("fills each full row to the container width and keeps every photograph's aspect ratio", () => {
    const aspects = [1.5, 1.5, 0.75, 1.33, 1.0, 1.5, 0.8, 1.2];
    const width = 1000;
    const gap = 10;
    const boxes = justifiedLayout(items(aspects), width, gap);
    // Group boxes into rows by height.
    const rows: number[][] = [];
    boxes.forEach((b, i) => {
      const last = rows[rows.length - 1];
      if (last && boxes[last[0]!]!.height === b.height) last.push(i);
      else rows.push([i]);
    });
    rows.slice(0, -1).forEach((row) => {
      const used = row.reduce((s, i) => s + boxes[i]!.width, 0) + gap * (row.length - 1);
      expect(used).toBeLessThanOrEqual(width);
      expect(used).toBeGreaterThan(width - row.length - 2); // flooring loses under a pixel per photograph
    });
    boxes.forEach((b, i) => expect(Math.abs(b.width / b.height - aspects[i]!)).toBeLessThan(0.03));
  });

  it("does not stretch a short last row to the full width", () => {
    const boxes = justifiedLayout(items([1.5, 1.5, 1.5, 0.6], 200), 1000, 10);
    expect(boxes.at(-1)!.height).toBeLessThanOrEqual(230); // 200 target, not the ~1000/0.6 it would need to fill
  });

  it("lets a row that starts with a larger target run taller", () => {
    const tall = justifiedLayout([{ aspect: 1.5, target: 400 }, { aspect: 1, target: 200 }], 1000, 10);
    const short = justifiedLayout([{ aspect: 1.5, target: 200 }, { aspect: 1, target: 200 }], 1000, 10);
    expect(tall[0]!.height).toBeGreaterThanOrEqual(short[0]!.height);
  });

  it("returns nothing for no photographs", () => {
    expect(justifiedLayout([], 800, 8)).toEqual([]);
  });
});
