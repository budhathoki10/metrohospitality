/**
 * Which item of a vertical sequence sits closest to a reading line (usually
 * the middle of the screen). Pure geometry, so the answer is exact however
 * the visitor got there: a fast fling, scrolling back up, an anchor jump, or
 * a resize. Ties go to the earlier item.
 */
export function itemAtReadingLine(tops: number[], bottoms: number[], line: number): number {
  let best = 0;
  let bestDistance = Infinity;
  for (let i = 0; i < tops.length; i++) {
    const distance = Math.abs((tops[i]! + bottoms[i]!) / 2 - line);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  }
  return best;
}
