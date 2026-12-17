/**
 * Procedural canvas textures for the diorama: facades, paving, signs.
 * Drawn once on the client; no image downloads. Each facade comes as a
 * colour map plus an emissive map holding only the windows, so windows can
 * light up as evening falls.
 */
import * as THREE from "three";
import { palette as c } from "./palette";

/** Pixels per scene unit for facade textures. */
const PX = 96;

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error(`textures: 2D canvas unavailable (${w}x${h})`);
  return { el, ctx };
}

function toTexture(el: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(el);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Window with a round arch head, drawn at (x, y) top-left. */
function archWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, frame: string | null) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  if (frame) {
    ctx.fillStyle = frame;
    ctx.fill();
    archWindow(ctx, x + w * 0.1, y + w * 0.1, w * 0.8, h - w * 0.14, fill, null);
    // Mullions
    ctx.strokeStyle = frame;
    ctx.lineWidth = Math.max(2, w * 0.06);
    ctx.beginPath();
    ctx.moveTo(x + r, y + w * 0.2);
    ctx.lineTo(x + r, y + h);
    ctx.moveTo(x + w * 0.1, y + h * 0.55);
    ctx.lineTo(x + w * 0.9, y + h * 0.55);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = fill;
  ctx.fill();
}

export interface FacadeMaps {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

/**
 * Two-storey "Metro Durbar" style facade: cream walls, pilasters, arched
 * windows with white frames and gold lozenges. `doorBay` leaves one bay for
 * the entrance (glass double doors).
 */
export function durbarFacade(widthUnits: number, heightUnits: number, bays: number, doorBay: number | null): FacadeMaps {
  const W = Math.round(widthUnits * PX);
  const H = Math.round(heightUnits * PX);
  const { el, ctx } = canvas(W, H);
  const glow = canvas(W, H);
  glow.ctx.fillStyle = "#000";
  glow.ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = c.cream;
  ctx.fillRect(0, 0, W, H);
  // Soft shade under the roof band and the floor slab.
  const shade = ctx.createLinearGradient(0, 0, 0, H * 0.12);
  shade.addColorStop(0, "rgba(120,90,40,0.25)");
  shade.addColorStop(1, "rgba(120,90,40,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H * 0.12);
  ctx.fillStyle = "rgba(120,90,40,0.18)";
  ctx.fillRect(0, H / 2, W, H * 0.05);
  // Plinth
  ctx.fillStyle = "#e3cf98";
  ctx.fillRect(0, H * 0.95, W, H * 0.05);

  const bayW = W / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bayW;
    // Pilaster between bays
    ctx.fillStyle = c.creamLight;
    ctx.fillRect(x0 - bayW * 0.04, 0, bayW * 0.08, H);

    const isDoor = doorBay === i;
    for (const floor of [0, 1]) {
      const top = floor === 0 ? H * 0.1 : H * 0.58;
      const winW = bayW * (floor === 0 ? 0.46 : 0.5);
      const winH = H * (floor === 0 ? 0.3 : 0.32);
      const x = x0 + (bayW - winW) / 2;
      if (isDoor && floor === 1) {
        // Entrance: glass double doors with a gold frame.
        const dw = bayW * 0.7;
        const dx = x0 + (bayW - dw) / 2;
        const dh = H * 0.4;
        ctx.fillStyle = c.gold;
        ctx.fillRect(dx - 6, H - dh - 6 - H * 0.05, dw + 12, dh + 6);
        ctx.fillStyle = c.glass;
        ctx.fillRect(dx, H - dh - H * 0.05, dw, dh);
        ctx.strokeStyle = "#c8d3e6";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(dx + dw / 2, H - dh - H * 0.05);
        ctx.lineTo(dx + dw / 2, H - H * 0.05);
        ctx.stroke();
        glow.ctx.fillStyle = "#ffcf8a";
        glow.ctx.fillRect(dx, H - dh - H * 0.05, dw, dh);
        continue;
      }
      archWindow(ctx, x, top, winW, winH, c.glass, c.trim);
      // Reflections
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(x + winW * 0.18, top + winH * 0.45, winW * 0.12, winH * 0.4);
      // Gold lozenge above each window
      ctx.fillStyle = c.gold;
      ctx.beginPath();
      const lx = x0 + bayW / 2;
      const ly = top - H * 0.045;
      ctx.moveTo(lx, ly - 7);
      ctx.lineTo(lx + 11, ly);
      ctx.lineTo(lx, ly + 7);
      ctx.lineTo(lx - 11, ly);
      ctx.closePath();
      ctx.fill();
      // Most windows light up at dusk; a few stay dark so it reads as lived-in.
      const lit = (i * 7 + floor * 3) % 5 !== 0;
      if (lit) {
        const warmth = 0.75 + (((i * 13 + floor * 5) % 7) / 7) * 0.25;
        glow.ctx.fillStyle = `rgba(255,${Math.round(200 * warmth)},${Math.round(120 * warmth)},1)`;
        archWindow(glow.ctx, x + winW * 0.1, top + winW * 0.1, winW * 0.8, winH - winW * 0.14, glow.ctx.fillStyle, null);
      }
    }
  }
  return { map: toTexture(el), emissiveMap: toTexture(glow.el) };
}

/** Single-storey banquet hall facade: white wall, tall dark glazing. */
export function banquetFacade(widthUnits: number, heightUnits: number): FacadeMaps {
  const W = Math.round(widthUnits * PX);
  const H = Math.round(heightUnits * PX);
  const { el, ctx } = canvas(W, H);
  const glow = canvas(W, H);
  glow.ctx.fillStyle = "#000";
  glow.ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = c.banquetWall;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(0,0,0,0.06)";
  ctx.fillRect(0, 0, W, H * 0.1);

  const panels = [0.16, 0.46, 0.76];
  panels.forEach((p, i) => {
    const pw = W * (i === 1 ? 0.2 : 0.14);
    const ph = H * (i === 1 ? 0.62 : 0.5);
    const x = W * p;
    const y = H - ph - H * 0.06;
    ctx.fillStyle = "#4a3426";
    ctx.fillRect(x - 6, y - 6, pw + 12, ph + 6);
    ctx.fillStyle = i === 1 ? "#2b3550" : c.glass;
    ctx.fillRect(x, y, pw, ph);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(x + pw * 0.1, y + ph * 0.1, pw * 0.1, ph * 0.7);
    glow.ctx.fillStyle = i === 1 ? "#ffd59a" : "#ffc77a";
    glow.ctx.fillRect(x, y, pw, ph);
  });
  ctx.fillStyle = "#d9d5cb";
  ctx.fillRect(0, H * 0.94, W, H * 0.06);
  return { map: toTexture(el), emissiveMap: toTexture(glow.el) };
}

/** A sign board: text centred on a coloured plate (or transparent). */
export function signTexture(
  text: string,
  opts: { w: number; h: number; bg: string | null; fg: string; font: string; stroke?: string },
) {
  const { el, ctx } = canvas(opts.w, opts.h);
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, opts.w, opts.h);
  }
  ctx.font = opts.font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (opts.stroke) {
    ctx.lineWidth = opts.h * 0.06;
    ctx.strokeStyle = opts.stroke;
    ctx.lineJoin = "round";
    ctx.strokeText(text, opts.w / 2, opts.h / 2 + 2);
  }
  ctx.fillStyle = opts.fg;
  ctx.fillText(text, opts.w / 2, opts.h / 2 + 2);
  return toTexture(el);
}

/**
 * The forecourt paving, as photographed: grey pavers, red border bands and
 * dark square inlays framed in red either side of the walkway.
 */
export function pavingTexture(widthUnits: number, depthUnits: number) {
  const scale = 64;
  const W = Math.round(widthUnits * scale);
  const H = Math.round(depthUnits * scale);
  const { el, ctx } = canvas(W, H);
  ctx.fillStyle = c.paver;
  ctx.fillRect(0, 0, W, H);
  // Brick-bond paver lines
  ctx.strokeStyle = c.paverLine;
  ctx.lineWidth = 1;
  const bh = 10;
  for (let y = 0, row = 0; y < H; y += bh, row++) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let x = (row % 2) * 10; x < W; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + bh);
      ctx.stroke();
    }
  }
  // Red border band
  const b = scale * 0.28;
  ctx.strokeStyle = c.paverRed;
  ctx.lineWidth = b;
  ctx.strokeRect(b / 2, b / 2, W - b, H - b);
  // Diagonal red bands leading to the centre, like the photo
  ctx.lineWidth = b * 0.7;
  ctx.beginPath();
  ctx.moveTo(b, H - b);
  ctx.lineTo(W * 0.36, H * 0.35);
  ctx.moveTo(W - b, H - b);
  ctx.lineTo(W * 0.64, H * 0.35);
  ctx.stroke();
  // Inlays
  const s = scale * 0.9;
  for (const fx of [0.2, 0.8]) {
    for (const fy of [0.3, 0.6, 0.85]) {
      const x = W * fx - s / 2;
      const y = H * fy - s / 2;
      ctx.fillStyle = c.paverRed;
      ctx.fillRect(x - 6, y - 6, s + 12, s + 12);
      ctx.fillStyle = c.paverDark;
      ctx.fillRect(x, y, s, s);
    }
  }
  return toTexture(el);
}

/** Speckled grass, tiled. */
export function lawnTexture() {
  const { el, ctx } = canvas(256, 256);
  ctx.fillStyle = c.lawn;
  ctx.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = rand() > 0.5 ? c.lawnDark : "#8fbd6c";
    ctx.globalAlpha = 0.35;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 3);
  }
  ctx.globalAlpha = 1;
  const t = toTexture(el);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 5);
  return t;
}

/** Red-and-white awning stripes for the coffee kiosk. */
export function stripeTexture(a: string, b: string, stripes = 8) {
  const { el, ctx } = canvas(256, 64);
  const w = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? a : b;
    ctx.fillRect(i * w, 0, w, 64);
  }
  return toTexture(el);
}
