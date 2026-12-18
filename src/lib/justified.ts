/**
 * Justified rows: lay photographs out in rows that fill the container width,
 * where every photograph in a row has the same height and keeps its own
 * aspect ratio (so nothing is cropped). Each row is sized from a target
 * height chosen by the first photograph in it, which lets "signature"
 * photographs run taller than documentary ones.
 */
export interface JustifiedItem {
  aspect: number;
  /** Preferred row height, in px, when this photograph starts a row. */
  target: number;
}

export interface JustifiedBox {
  width: number;
  height: number;
}

export function justifiedLayout(items: JustifiedItem[], containerWidth: number, gap: number): JustifiedBox[] {
  const boxes: JustifiedBox[] = new Array(items.length);
  let start = 0;
  while (start < items.length) {
    const target = items[start]!.target;
    let sum = 0;
    let end = start;
    // Add photographs until the row at its target height would fill the width.
    while (end < items.length) {
      sum += items[end]!.aspect;
      end++;
      if (sum * target + gap * (end - start - 1) >= containerWidth) break;
    }
    const count = end - start;
    const available = containerWidth - gap * (count - 1);
    const natural = available / sum;
    // The last, partly filled row keeps its target height instead of stretching to fill the width.
    const isLast = end >= items.length;
    const height = isLast && natural > target * 1.15 ? target : natural;
    for (let i = start; i < end; i++) {
      boxes[i] = { width: Math.floor(items[i]!.aspect * height), height: Math.round(height) };
    }
    start = end;
  }
  return boxes;
}
