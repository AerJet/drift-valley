/**
 * A tiny pixel painter. Everything Drift Valley draws is built from
 * these primitives onto an offscreen canvas, then handed to Phaser as a
 * NEAREST-filtered texture — so the art is real pixel art, hand-placed,
 * never a stretched rectangle.
 */
import Phaser from 'phaser';
import { mulberry32 } from '../palette';

export class Painter {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly rnd: () => number;

  constructor(
    public readonly w: number,
    public readonly h: number,
    seed = 7,
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2d canvas unavailable');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
    this.rnd = mulberry32(seed);
  }

  /* ── primitives ── */
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return this;
  }

  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    return this;
  }

  /** a 2px "pixel" for chunkier detail */
  dot(x: number, y: number, color: string, size = 1) {
    return this.rect(x, y, size, size, color);
  }

  circle(cx: number, cy: number, r: number, color: string) {
    this.ctx.fillStyle = color;
    for (let y = -r; y <= r; y += 1) {
      const span = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
      this.ctx.fillRect(Math.round(cx - span), Math.round(cy + y), span * 2 + 1, 1);
    }
    return this;
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    this.ctx.fillStyle = color;
    for (let y = -ry; y <= ry; y += 1) {
      const span = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      this.ctx.fillRect(Math.round(cx - span), Math.round(cy + y), span * 2 + 1, 1);
    }
    return this;
  }

  line(x1: number, y1: number, x2: number, y2: number, color: string, thickness = 1) {
    this.ctx.fillStyle = color;
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const steps = Math.max(dx, dy);
    for (let i = 0; i <= steps; i += 1) {
      const x = Math.round(x1 + ((x2 - x1) * i) / Math.max(1, steps));
      const y = Math.round(y1 + ((y2 - y1) * i) / Math.max(1, steps));
      this.ctx.fillRect(x, y, thickness, thickness);
    }
    return this;
  }

  /** 1px outline around whatever has already been drawn on a shape mask */
  outlineMask(mask: boolean[][], color: string) {
    this.ctx.fillStyle = color;
    const h = mask.length;
    for (let y = 0; y < h; y += 1) {
      const row = mask[y];
      for (let x = 0; x < row.length; x += 1) {
        if (!row[x]) continue;
        const up = y > 0 ? mask[y - 1][x] : false;
        const down = y < h - 1 ? mask[y + 1][x] : false;
        const left = x > 0 ? row[x - 1] : false;
        const right = x < row.length - 1 ? row[x + 1] : false;
        if (!up || !down || !left || !right) this.ctx.fillRect(x, y, 1, 1);
      }
    }
    return this;
  }

  /* ── texture helpers ── */

  /** scatter single pixels inside a rect */
  scatter(x: number, y: number, w: number, h: number, colors: string[], count: number) {
    for (let i = 0; i < count; i += 1) {
      this.px(x + Math.floor(this.rnd() * w), y + Math.floor(this.rnd() * h), colors[Math.floor(this.rnd() * colors.length)]);
    }
    return this;
  }

  /** ordered-ish checker dithering, the lofi.town grass trick */
  dither(x: number, y: number, w: number, h: number, color: string, density = 0.5, step = 2) {
    for (let iy = 0; iy < h; iy += step) {
      for (let ix = 0; ix < w; ix += step) {
        if (this.rnd() < density) this.px(x + ix + (iy % (step * 2) === 0 ? 0 : 1), y + iy, color);
      }
    }
    return this;
  }

  /** soft per-pixel luminance noise across the whole canvas */
  grain(amount = 8) {
    const { width, height } = this.canvas;
    const img = this.ctx.getImageData(0, 0, width, height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (this.rnd() - 0.5) * amount;
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    this.ctx.putImageData(img, 0, 0);
    return this;
  }

  toTexture(scene: Phaser.Scene, key: string): string {
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.addCanvas(key, this.canvas);
      tex?.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    return key;
  }
}

/** Build a texture once, then reuse it forever. */
export function ensureTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (p: Painter) => void, seed = 11): string {
  if (scene.textures.exists(key)) return key;
  const p = new Painter(w, h, seed);
  draw(p);
  return p.toTexture(scene, key);
}

/** A soft oval ground shadow, used under every character, tree and prop. */
export function shadowTexture(scene: Phaser.Scene, key = 'fx_shadow'): string {
  return ensureTexture(scene, key, 28, 12, (p) => {
    p.ellipse(14, 6, 13, 4.2, 'rgba(40,32,30,0.2)');
    p.ellipse(14, 6, 8, 2.6, 'rgba(40,32,30,0.22)');
  });
}
