/**
 * Procedural ground painting for each Drift Valley zone.
 * A zone's ground is baked once into a single canvas texture: grass
 * with dithering and tufts, ragged dirt paths, cobbled plaza, sandy
 * shore, plank floors. Nothing is a flat rectangle.
 */
import Phaser from 'phaser';
import { C } from '../palette';
import type { Rect } from '../../types/game';
import { Painter } from './painter';

export type GroundBase = 'grass' | 'plaza' | 'floor' | 'sand';

export interface GroundSpec {
  key: string;
  width: number;
  height: number;
  base: GroundBase;
  paths?: Rect[];
  plaza?: Rect;
  water?: Rect;
  interior?: boolean;
  wallHeight?: number;
  seed?: number;
  /** extra flowers / mushrooms */
  lush?: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* ── grass ────────────────────────────────────────────────────── */

function grassField(p: Painter, x: number, y: number, w: number, h: number) {
  p.rect(x, y, w, h, C.grass2);
  /* broad light and dark meadow patches so the field is not one tone */
  for (let i = 0; i < Math.max(10, Math.round((w * h) / 16000)); i += 1) {
    const cx = x + p.rnd() * w;
    const cy = y + p.rnd() * h;
    const rx = 14 + p.rnd() * 30;
    const ry = 10 + p.rnd() * 18;
    const light = p.rnd() > 0.45;
    p.dither(cx - rx, cy - ry, rx * 2, ry * 2, light ? C.grass3 : C.grass1, 0.55, 2);
    p.dither(cx - rx * 0.7, cy - ry * 0.7, rx * 1.4, ry * 1.4, light ? C.grass4 : C.grass0, 0.3, 2);
  }
  /* dither grain over everything */

  /* grass tufts: little clumps of 2-3 blades, clustered so the field
     reads as meadow rather than noise */
  const clumps = Math.round((w * h) / 2600);
  for (let i = 0; i < clumps; i += 1) {
    const gx = Math.floor(x + p.rnd() * w);
    const gy = Math.floor(y + p.rnd() * h);
    const blades = 2 + Math.floor(p.rnd() * 3);
    for (let b = 0; b < blades; b += 1) {
      const bx = gx + b * 3 + Math.floor(p.rnd() * 2);
      const tall = 2 + Math.floor(p.rnd() * 2);
      p.rect(bx, gy - tall + 1, 1, tall, C.grass3);
      p.px(bx, gy - tall + 1, C.grass4);
      p.px(bx, gy + 1, C.grassDark);
    }
  }

  /* tiny flowers in loose clusters */
  const clusters = Math.round((w * h) / 68000);
  for (let i = 0; i < clusters; i += 1) {
    const cx = x + p.rnd() * w;
    const cy = y + p.rnd() * h;
    const petal = [C.petal, C.petalY, C.petalP, C.blossom][Math.floor(p.rnd() * 4)];
    for (let f = 0; f < 3 + Math.floor(p.rnd() * 4); f += 1) {
      const fx = Math.round(cx + (p.rnd() - 0.5) * 22);
      const fy = Math.round(cy + (p.rnd() - 0.5) * 14);
      p.px(fx, fy + 1, C.grassDark);
      p.px(fx, fy, petal);
      if (p.rnd() > 0.5) p.px(fx + 1, fy, petal);
      if (p.rnd() > 0.65) p.px(fx, fy - 1, petal);
    }
  }

  /* pebbles */
  const pebbles = Math.round((w * h) / 90000);
  for (let i = 0; i < pebbles; i += 1) {
    const x2 = Math.floor(x + p.rnd() * w);
    const y2 = Math.floor(y + p.rnd() * h);
    p.rect(x2, y2, 2, 1, C.stone1);
    p.px(x2, y2 + 1, C.stoneDark);
  }
}

/* ── paths ────────────────────────────────────────────────────── */

function roundRectMask(W: number, H: number, rects: Rect[], radius = 14): Uint8Array {
  const mask = new Uint8Array(W * H);
  for (const r of rects) {
    const x0 = clamp(Math.round(r.x), 0, W);
    const y0 = clamp(Math.round(r.y), 0, H);
    const x1 = clamp(Math.round(r.x + r.w), 0, W);
    const y1 = clamp(Math.round(r.y + r.h), 0, H);
    const rad = Math.min(radius, Math.floor(Math.min(x1 - x0, y1 - y0) / 2));
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const dx = x < x0 + rad ? x0 + rad - x : x >= x1 - rad ? x - (x1 - rad - 1) : 0;
        const dy = y < y0 + rad ? y0 + rad - y : y >= y1 - rad ? y - (y1 - rad - 1) : 0;
        if (dx * dx + dy * dy > rad * rad + 2) continue;
        mask[y * W + x] = 1;
      }
    }
  }
  return mask;
}

function dirtPaths(p: Painter, W: number, H: number, rects: Rect[]) {
  if (!rects.length) return;
  const mask = roundRectMask(W, H, rects, 16);
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : mask[y * W + x]);

  for (const r of rects) {
    const x0 = clamp(Math.round(r.x) - 6, 0, W);
    const y0 = clamp(Math.round(r.y) - 6, 0, H);
    const x1 = clamp(Math.round(r.x + r.w) + 6, 0, W);
    const y1 = clamp(Math.round(r.y + r.h) + 6, 0, H);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const inside = at(x, y) === 1;
        if (inside) {
          p.px(x, y, C.dirt1);
        } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) {
          /* ragged edge: launder this single pixel into the grass */
          if (p.rnd() > 0.45) p.px(x, y, p.rnd() > 0.5 ? C.dirt2 : C.dirt0);
        }
      }
    }
  }

  /* tone, speckle and stones inside the path */
  for (const r of rects) {
    const x0 = clamp(Math.round(r.x), 0, W);
    const y0 = clamp(Math.round(r.y), 0, H);
    const x1 = clamp(Math.round(r.x + r.w), 0, W);
    const y1 = clamp(Math.round(r.y + r.h), 0, H);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        if (!at(x, y)) continue;
        if (p.rnd() > 0.9) p.px(x, y, C.dirt2);
        else if (p.rnd() > 0.94) p.px(x, y, C.dirt0);
      }
    }
    const stones = Math.round((r.w * r.h) / 520);
    for (let i = 0; i < stones; i += 1) {
      const sx = Math.floor(x0 + p.rnd() * (x1 - x0));
      const sy = Math.floor(y0 + p.rnd() * (y1 - y0));
      if (!at(sx, sy)) continue;
      p.rect(sx, sy, 2, 1, C.stone2);
      p.px(sx, sy + 1, C.stoneDark);
      if (p.rnd() > 0.6) p.px(sx + 1, sy, C.stone3);
    }
    /* the odd grass tuft pushing up through the dirt */
    for (let i = 0; i < Math.round((r.w * r.h) / 3000); i += 1) {
      const gx = Math.floor(x0 + p.rnd() * (x1 - x0));
      const gy = Math.floor(y0 + p.rnd() * (y1 - y0));
      if (!at(gx, gy)) continue;
      p.rect(gx, gy, 1, 2, C.grass3);
    }
  }
}

/* ── plaza ────────────────────────────────────────────────────── */

function plaza(p: Painter, r: Rect) {
  /* warm packed earth under the stones, so gaps read as mortar not shadow */
  p.rect(r.x, r.y, r.w, r.h, C.dirt0);
  p.dither(r.x, r.y, r.w, r.h, C.dirtDark, 0.3, 2);

  const stones = [C.stone1, '#B5A997', '#BFB4A2', C.stone2, '#AA9E8C'];
  let y = r.y;
  let row = 0;
  while (y < r.y + r.h) {
    const h = 5 + Math.floor(p.rnd() * 3);
    let x = r.x - (row % 2 === 0 ? 0 : 5);
    while (x < r.x + r.w) {
      const w = 7 + Math.floor(p.rnd() * 6);
      const x0 = Math.max(x, r.x);
      const x1 = Math.min(x + w, r.x + r.w);
      if (x1 - x0 > 1) {
        const tone = stones[Math.floor(p.rnd() * stones.length)];
        p.rect(x0, y, x1 - x0 - 1, h - 1, tone);
        /* single-pixel top light, one-pixel side shade: subtle, not brickwork */
        if (p.rnd() > 0.5) p.rect(x0, y, x1 - x0 - 1, 1, C.stone3);
        p.rect(x1 - 2, y, 1, h - 1, C.stone0);
        if (p.rnd() > 0.72) p.rect(x0 + 1, y + h - 2, 2, 1, C.stoneDark);
        if (p.rnd() > 0.85) p.px(x0 + 1 + Math.floor(p.rnd() * Math.max(1, x1 - x0 - 3)), y + 1, '#D6CCBC');
      }
      x += w;
    }
    y += h;
    row += 1;
  }

  /* moss and mossy cracks */
  for (let i = 0; i < Math.round((r.w * r.h) / 700); i += 1) {
    const x = Math.floor(r.x + p.rnd() * r.w);
    const yy = Math.floor(r.y + p.rnd() * r.h);
    p.px(x, yy, p.rnd() > 0.5 ? C.grass3 : C.leaf3);
    if (p.rnd() > 0.6) p.px(x + 1, yy, C.grass2);
  }
  for (let i = 0; i < Math.round(r.w / 26); i += 1) {
    const x = Math.floor(r.x + p.rnd() * r.w);
    const yy = Math.floor(r.y + p.rnd() * r.h);
    for (let k = 0; k < 4; k += 1) p.px(x + k, yy + (k % 2), C.leaf2);
  }

  /* the round medallion: a soft inlaid ring, not a dinner plate */
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const rad = Math.min(r.w, r.h) * 0.13;
  /* two inlaid stone rings, no fill: the plaza stays one material */
  for (let a = 0; a < Math.PI * 2; a += 0.06) {
    p.px(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, C.stoneDark);
    p.px(cx + Math.cos(a) * (rad - 2), cy + Math.sin(a) * (rad - 2), C.stone0);
  }
  for (let a = 0; a < Math.PI * 2; a += 0.08) {
    p.px(cx + Math.cos(a) * (rad * 0.55), cy + Math.sin(a) * (rad * 0.55), C.stoneDark);
  }
  /* eight mossy inlay stones around the ring */
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const ix = cx + Math.cos(a) * (rad - 4);
    const iy = cy + Math.sin(a) * (rad - 4);
    p.rect(ix - 1, iy - 1, 3, 2, C.stone0);
    p.px(ix - 1, iy - 1, C.stone3);
    if (i % 2 === 0) p.px(ix, iy, C.sageDeep);
  }
  p.rect(cx - 1, cy - 1, 3, 3, C.stone0);
  p.px(cx, cy, C.sage);

  /* ragged rim: stones dissolve into dirt, dirt into the meadow */
  for (let d = 0; d < 4; d += 1) {
    const density = 0.8 - d * 0.18;
    for (let x = Math.round(r.x) - d; x < r.x + r.w + d; x += 2) {
      const yTop = Math.round(r.y) - d;
      const yBot = Math.round(r.y + r.h - 1) + d;
      if (p.rnd() < density) p.px(x, yTop, d < 2 ? C.dirt2 : C.dirt1);
      if (p.rnd() < density) p.px(x, yBot, d < 2 ? C.dirt2 : C.dirt1);
    }
    for (let yy = Math.round(r.y) - d; yy < r.y + r.h + d; yy += 2) {
      const xL = Math.round(r.x) - d;
      const xR = Math.round(r.x + r.w - 1) + d;
      if (p.rnd() < density) p.px(xL, yy, d < 2 ? C.dirt2 : C.dirt1);
      if (p.rnd() < density) p.px(xR, yy, d < 2 ? C.dirt2 : C.dirt1);
    }
  }
}

/* ── sand ─────────────────────────────────────────────────────── */

function sand(p: Painter, r: Rect) {
  p.rect(r.x, r.y, r.w, r.h, C.sand1);
  for (let i = 0; i < Math.round((r.w * r.h) / 900); i += 1) {
    p.px(Math.floor(r.x + p.rnd() * r.w), Math.floor(r.y + p.rnd() * r.h), p.rnd() > 0.5 ? C.sand2 : C.sand0);
  }
  for (let i = 0; i < Math.round((r.w * r.h) / 5000); i += 1) {
    const x = Math.floor(r.x + p.rnd() * r.w);
    const y = Math.floor(r.y + p.rnd() * r.h);
    p.rect(x, y, 2, 1, C.stone2);
    p.px(x, y + 1, C.stoneDark);
  }
  /* drifts: long horizontal arcs */
  for (let i = 0; i < Math.round(r.h / 18); i += 1) {
    const y = Math.round(r.y + p.rnd() * r.h);
    const w = 20 + Math.floor(p.rnd() * 60);
    const x = Math.round(r.x + p.rnd() * Math.max(1, r.w - w));
    p.line(x, y, x + w, y, C.sandDark);
    p.line(x + 2, y + 1, x + w - 4, y + 1, C.sand2);
  }
}

/* ── interior floor + wall band ───────────────────────────────── */

function plankFloor(p: Painter, w: number, h: number) {
  const plankH = 15;
  for (let row = 0, y = 0; y < h; row += 1, y += plankH) {
    const base = row % 3 === 0 ? C.wood3 : row % 3 === 1 ? C.wood4 : C.wood2;
    p.rect(0, y, w, plankH - 1, base);
    p.rect(0, y + plankH - 1, w, 1, C.woodDark);
    p.rect(0, y, w, 1, C.wood4);
    /* staggered plank ends */
    const seg = 90;
    for (let x = row % 2 === 0 ? 0 : -45; x < w; x += seg) {
      p.rect(x, y, 1, plankH - 1, C.woodDark);
      p.rect(x + 1, y, 1, plankH - 1, C.wood4);
    }
    /* grain */
    for (let i = 0; i < Math.round(w / 5); i += 1) {
      const gx = Math.floor(p.rnd() * w);
      const gy = y + 2 + Math.floor(p.rnd() * (plankH - 5));
      p.rect(gx, gy, 2 + Math.floor(p.rnd() * 6), 1, p.rnd() > 0.5 ? C.wood2 : C.wood4);
    }
    /* knot */
    if (p.rnd() > 0.55) {
      const kx = Math.floor(p.rnd() * w);
      const ky = y + 4 + Math.floor(p.rnd() * 6);
      p.rect(kx, ky, 3, 2, C.woodDark);
      p.px(kx + 1, ky, C.wood2);
    }
  }
}

function wallBand(p: Painter, w: number, h: number) {
  p.rect(0, 0, w, h, C.wall1);
  /* subtle wallpaper stripes */
  for (let x = 0; x < w; x += 9) p.rect(x, 0, 3, h - 10, C.wall2);
  p.dither(0, 0, w, h - 10, C.wall0, 0.12, 4);
  /* wainscot */
  p.rect(0, h - 34, w, 24, C.wood3);
  for (let x = 0; x < w; x += 26) {
    p.rect(x, h - 34, 1, 24, C.woodDark);
    p.rect(x + 1, h - 34, 1, 24, C.wood4);
  }
  p.rect(0, h - 36, w, 2, C.wood4);
  p.rect(0, h - 36, w, 1, C.woodDark);
  /* baseboard and floor shadow */
  p.rect(0, h - 10, w, 10, C.wood2);
  p.rect(0, h - 10, w, 1, C.wood4);
  p.rect(0, h, w, 1, C.woodDark);
  for (let x = 0; x < w; x += 1) {
    const a = 0.16 + p.rnd() * 0.1;
    for (let s = 0; s < 6; s += 1) {
      p.ctx.fillStyle = `rgba(40,32,30,${a * (1 - s / 6)})`;
      p.ctx.fillRect(x, h + s, 1, 1);
    }
  }
  /* crown moulding */
  p.rect(0, 0, w, 3, C.wood2);
  p.rect(0, 3, w, 1, C.wood4);
}

/* ── assembly ─────────────────────────────────────────────────── */

export function buildGround(scene: Phaser.Scene, spec: GroundSpec): string {
  if (scene.textures.exists(spec.key)) return spec.key;
  const p = new Painter(spec.width, spec.height, spec.seed ?? 23);
  const W = spec.width;
  const H = spec.height;

  if (spec.base === 'floor') {
    plankFloor(p, W, H);
    wallBand(p, W, spec.wallHeight ?? 96);
    /* floor vignette so far walls feel further away */
    for (let y = spec.wallHeight ?? 96; y < (spec.wallHeight ?? 96) + 40; y += 1) {
      p.ctx.fillStyle = `rgba(40,32,30,${0.14 * (1 - (y - (spec.wallHeight ?? 96)) / 40)})`;
      p.ctx.fillRect(0, y, W, 1);
    }
  } else if (spec.base === 'plaza') {
    plaza(p, { x: 0, y: 0, w: W, h: H });
    if (spec.paths?.length) dirtPaths(p, W, H, spec.paths);
  } else if (spec.base === 'sand') {
    sand(p, { x: 0, y: 0, w: W, h: H });
  } else {
    grassField(p, 0, 0, W, H);
  }

  if (spec.base !== 'plaza' && spec.paths?.length) dirtPaths(p, W, H, spec.paths);
  if (spec.plaza && spec.base !== 'plaza') plaza(p, spec.plaza);

  if (spec.water) {
    const w = spec.water;
    /* generous sandy shore, then a wet rim, then deep water */
    sand(p, { x: w.x - 34, y: w.y - 26, w: w.w + 68, h: w.h + 52 });
    /* the shore breathes into the grass instead of cutting it */
    for (let x = w.x - 40; x < w.x + w.w + 40; x += 1) {
      for (let d = 0; d < 10; d += 1) {
        if (p.rnd() > 0.72 - d * 0.07) p.px(x, w.y - 30 - d, d < 5 ? C.sand1 : C.grass3);
      }
    }
    p.rect(w.x, w.y, w.w, w.h, C.water0);
    p.dither(w.x, w.y, w.w, w.h, C.water1, 0.2, 3);
    for (let i = 0; i < 160; i += 1) {
      const x = w.x + Math.floor(p.rnd() * w.w);
      const y = w.y + Math.floor(p.rnd() * w.h);
      p.rect(x, y, 2 + Math.floor(p.rnd() * 4), 1, p.rnd() > 0.6 ? C.water2 : C.water1);
    }
    /* wet sand line + foam dashes along the shore */
    p.line(w.x - 2, w.y - 1, w.x + w.w + 2, w.y - 1, C.sandDark);
    for (let x = w.x - 6; x < w.x + w.w; x += 3 + Math.floor(p.rnd() * 5)) {
      if (p.rnd() > 0.45) p.rect(x, w.y - 3 - Math.floor(p.rnd() * 3), 2 + Math.floor(p.rnd() * 4), 1, C.foam);
    }
  }

  /* soft dither border so the world edge melts away */
  if (spec.base === 'grass') {
  for (let x = 0; x < W; x += 1) {
    for (let y = 0; y < 26; y += 1) {
      if (p.rnd() > 0.55 + y / 60) p.px(x, y, C.grassDark);
      if (p.rnd() > 0.55 + y / 60) p.px(x, H - 1 - y, C.grassDark);
    }
  }
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < 26; x += 1) {
      if (p.rnd() > 0.55 + x / 60) p.px(x, y, C.grassDark);
      if (p.rnd() > 0.55 + x / 60) p.px(W - 1 - x, y, C.grassDark);
    }
  }
  }

  if (spec.base !== 'floor') p.grain(3);
  return p.toTexture(scene, spec.key);
}
