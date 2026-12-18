import sharp from "sharp";
export async function detectContent(file, thr = 9) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const lum = (x, y) => { const i = (y * w + x) * c; return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; };
  const rowStd = [];
  for (let y = 0; y < h; y++) { let s = 0, s2 = 0; for (let x = 0; x < w; x += 2) { const v = lum(x, y); s += v; s2 += v * v; } const n = Math.ceil(w / 2); rowStd.push(Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2))); }
  // longest run of "busy" rows (allow tiny gaps)
  let best = [0, 0], start = -1, gap = 0;
  for (let y = 0; y <= h; y++) {
    const busy = y < h && rowStd[y] > thr;
    if (busy) { if (start < 0) start = y; gap = 0; }
    else if (start >= 0) { gap++; if (gap > 6 || y === h) { const end = y - gap; if (end - start > best[1] - best[0]) best = [start, end]; start = -1; gap = 0; } }
  }
  const [top, bottom] = best;
  const colStd = [];
  for (let x = 0; x < w; x++) { let s = 0, s2 = 0, n = 0; for (let y = top; y < bottom; y += 2) { const v = lum(x, y); s += v; s2 += v * v; n++; } colStd.push(Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2))); }
  let left = 0, right = w - 1;
  while (left < w && colStd[left] < thr) left++;
  while (right > 0 && colStd[right] < thr) right--;
  return { left, top, width: right - left + 1, height: bottom - top, srcW: w, srcH: h };
}
if (process.argv[1].endsWith("detect-bounds.mjs")) {
  for (const f of process.argv.slice(2)) console.log(f, JSON.stringify(await detectContent(f)));
}
