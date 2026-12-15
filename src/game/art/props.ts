/**
 * Drift Valley props — every building, tree, lantern and piece of
 * furniture is drawn here with layered pixel shapes, 1px ink outlines
 * (#3B2D2A), dithered highlights and its own little shadow. No prop is
 * ever a flat coloured block.
 */
import Phaser from 'phaser';
import { C } from '../palette';
import { ensureTexture, Painter, shadowTexture } from './painter';

type Draw = (p: Painter) => void;
interface PropDef {
  w: number;
  h: number;
  draw: Draw;
  seed?: number;
}

/* ── shared drawing helpers ───────────────────────────────────── */

function shingles(p: Painter, x: number, y: number, w: number, h: number, dark: string, base: string, light: string) {
  const rowH = 7;
  for (let row = 0, ry = y; ry < y + h; row += 1, ry += rowH) {
    const offset = row % 2 ? 5 : 0;
    for (let rx = x - offset; rx < x + w; rx += 10) {
      const cw = Math.min(10, x + w - rx);
      if (cw <= 0) continue;
      p.rect(rx, ry, cw - 1, rowH - 1, base);
      p.rect(rx, ry, cw - 1, 1, light);
      p.rect(rx, ry + rowH - 2, cw - 1, 1, dark);
      p.rect(rx + cw - 2, ry, 1, rowH - 1, dark);
      if (p.rnd() > 0.72) p.px(rx + 2 + Math.floor(p.rnd() * Math.max(1, cw - 4)), ry + 2, light);
    }
  }
}

function windowFrame(p: Painter, x: number, y: number, w: number, h: number, glow: boolean) {
  p.rect(x - 2, y - 2, w + 4, h + 4, C.woodDark);
  p.rect(x - 1, y - 1, w + 2, h + 2, C.wood3);
  const panes = glow
    ? ['#F3D79A', '#E8C07E', '#FFEAC2']
    : ['#9FB6B8', '#B7CBC8', '#8CA3A8'];
  p.rect(x, y, w, h, panes[1]);
  p.rect(x, y, w, Math.floor(h / 2), panes[0]);
  p.dither(x, y, w, h, panes[2], 0.18, 2);
  /* cross mullions */
  p.rect(x + Math.floor(w / 2), y, 1, h, C.woodDark);
  p.rect(x, y + Math.floor(h / 2), w, 1, C.woodDark);
  /* highlight streak */
  p.rect(x + 2, y + 2, Math.max(2, Math.floor(w / 4)), 1, C.petal);
  p.rect(x - 2, y + h + 2, w + 4, 2, C.woodDark);
  if (glow) {
    for (let i = 0; i < w + 12; i += 1) {
      for (let j = 0; j < 8; j += 1) {
        p.ctx.fillStyle = `rgba(255,214,150,${0.1 * (1 - j / 8) * (1 - Math.abs(i - (w + 12) / 2) / (w + 12))})`;
        p.ctx.fillRect(x - 6 + i, y - 6 + j, 1, 1);
      }
    }
  }
}

function door(p: Painter, x: number, y: number, w: number, h: number) {
  p.rect(x - 2, y - 2, w + 4, h + 2, C.woodDark);
  p.rect(x, y, w, h, C.wood2);
  for (let i = 0; i < w; i += 5) {
    p.rect(x + i, y, 1, h, C.wood1);
    p.rect(x + i + 1, y, 1, h, C.wood3);
  }
  p.rect(x, y, w, 2, C.wood4);
  p.rect(x, y + Math.floor(h / 3), w, 1, C.wood0);
  p.rect(x, y + Math.floor((h / 3) * 2), w, 1, C.wood0);
  p.rect(x + w - 6, y + Math.floor(h / 2), 3, 3, C.gold);
  p.px(x + w - 5, y + Math.floor(h / 2), C.goldLight);
  /* light spilling on the threshold */
  p.rect(x - 6, y + h, w + 12, 3, C.dirt3);
  p.rect(x - 3, y + h + 3, w + 6, 1, C.dirt2);
}

function planter(p: Painter, x: number, y: number, w = 18) {
  p.rect(x, y, w, 5, C.wood2);
  p.rect(x, y, w, 1, C.wood4);
  p.rect(x, y + 4, w, 1, C.woodDark);
  for (let i = 2; i < w - 2; i += 3) {
    p.px(x + i, y - 1, C.leaf3);
    p.px(x + i, y - 2, C.leaf4);
    const petal = [C.petal, C.petalP, C.petalY][Math.floor(p.rnd() * 3)];
    p.px(x + i, y - 3, petal);
    if (p.rnd() > 0.6) p.px(x + i + 1, y - 3, petal);
  }
}

function roofMass(p: Painter, x: number, y: number, w: number, h: number, light = false) {
  p.rect(x - 1, y - 1, w + 2, h + 2, C.ink);
  p.rect(x, y, w, h, light ? C.roof1 : C.roof0);
  shingles(p, x, y, w, h, C.roofDark, light ? C.roof2 : C.roof1, light ? '#D18F7C' : C.roof2);
  p.rect(x, y + h - 2, w, 2, C.roofDark);
  p.rect(x - 3, y + h - 1, w + 6, 3, C.woodDark);
  p.rect(x - 3, y + h - 1, w + 6, 1, C.wood2);
}

/* ── props ────────────────────────────────────────────────────── */

const PROPS: Record<string, PropDef> = {
  tree_round: {
    w: 76,
    h: 100,
    draw: (p) => {
      /* trunk */
      p.rect(33, 62, 11, 34, C.ink);
      p.rect(34, 62, 9, 34, C.wood2);
      p.rect(35, 63, 3, 32, C.wood4);
      p.rect(41, 63, 2, 32, C.wood0);
      p.rect(31, 92, 15, 3, C.ink);
      p.rect(31, 92, 15, 1, C.wood1);
      /* branches */
      p.line(33, 70, 26, 62, C.wood1, 2);
      p.line(44, 67, 51, 60, C.wood1, 2);
      /* canopy: three overlapping masses, lit from the top left */
      const ball = (cx: number, cy: number, rx: number, ry: number) => {
        p.ellipse(cx, cy, rx + 1, ry + 1, C.ink);
        p.ellipse(cx, cy, rx, ry, C.leaf1);
        p.ellipse(cx - 1, cy - 1, rx - 2, ry - 2, C.leaf2);
        p.ellipse(cx - Math.round(rx * 0.35), cy - Math.round(ry * 0.4), Math.round(rx * 0.55), Math.round(ry * 0.5), C.leaf3);
        p.ellipse(cx - Math.round(rx * 0.45), cy - Math.round(ry * 0.5), Math.round(rx * 0.28), Math.round(ry * 0.26), C.leaf4);
        p.dither(cx - rx, cy - ry, rx * 2, ry * 2, C.leaf5, 0.12, 3);
        p.dither(cx - rx, cy, rx * 2, ry, C.leaf0, 0.12, 3);
      };
      ball(30, 40, 21, 18);
      ball(48, 38, 20, 17);
      ball(39, 25, 23, 18);
      /* leaf clumps: dark pockets and light tufts so the canopy is not a blob */
      for (let i = 0; i < 14; i += 1) {
        p.ellipse(20 + p.rnd() * 40, 26 + p.rnd() * 26, 2 + p.rnd() * 2, 1 + p.rnd() * 2, C.leaf0);
      }
      for (let i = 0; i < 16; i += 1) {
        const cx2 = 20 + p.rnd() * 40;
        const cy2 = 18 + p.rnd() * 26;
        p.ellipse(cx2, cy2, 2, 1.5, C.leaf4);
        if (p.rnd() > 0.5) p.px(cx2, cy2 - 1, C.leaf5);
      }
      for (let i = 0; i < 10; i += 1) {
        p.px(16 + p.rnd() * 44, 16 + p.rnd() * 32, C.grassTip);
      }
      /* a few blossoms peeking through */
      for (let i = 0; i < 5; i += 1) {
        const bx = Math.round(24 + p.rnd() * 34);
        const by = Math.round(22 + p.rnd() * 26);
        p.px(bx, by, C.petal);
        p.px(bx + 1, by, C.blossom);
      }
    },
  },

  tree_pine: {
    w: 60,
    h: 112,
    draw: (p) => {
      p.rect(26, 80, 9, 30, C.ink);
      p.rect(27, 80, 7, 30, C.wood1);
      p.rect(28, 81, 2, 28, C.wood3);
      p.rect(24, 108, 13, 3, C.ink);
      const tier = (y: number, w: number, h: number) => {
        for (let i = 0; i < h; i += 1) {
          const half = Math.round((w / 2) * (i / h));
          p.rect(30 - half - 1, y + i, half * 2 + 3, 1, C.ink);
          p.rect(30 - half, y + i, half * 2 + 1, 1, i < 3 ? C.leaf3 : C.leaf1);
          p.rect(30 - half, y + i, Math.max(1, half - 2), 1, i < h / 2 ? C.leaf2 : C.leaf1);
          if (i % 4 === 0 && half > 3) p.rect(30 - half + 2, y + i, 2, 1, C.leaf4);
        }
        p.rect(30 - w / 2, y + h - 1, w, 1, C.leaf0);
      };
      tier(8, 30, 30);
      tier(30, 42, 30);
      tier(54, 52, 30);
      p.dither(4, 10, 52, 76, C.leaf0, 0.08, 4);
    },
  },

  tree_blossom: {
    w: 80,
    h: 98,
    draw: (p) => {
      p.rect(35, 62, 10, 34, C.ink);
      p.rect(36, 62, 8, 34, C.wood2);
      p.rect(37, 63, 2, 32, C.wood4);
      p.rect(33, 92, 14, 3, C.ink);
      p.line(36, 72, 27, 64, C.wood1, 2);
      p.line(43, 68, 53, 60, C.wood1, 2);
      const ball = (cx: number, cy: number, rx: number, ry: number) => {
        p.ellipse(cx, cy, rx + 1, ry + 1, C.ink);
        p.ellipse(cx, cy, rx, ry, C.blossom2);
        p.ellipse(cx - 1, cy - 1, rx - 2, ry - 2, C.blossom);
        p.ellipse(cx - 3, cy - 4, Math.round(rx * 0.5), Math.round(ry * 0.45), '#F7DCE6');
        p.dither(cx - rx, cy - ry, rx * 2, ry * 2, C.petal, 0.16, 3);
        p.dither(cx - rx, cy, rx * 2, ry, C.blossom2, 0.1, 3);
      };
      ball(31, 40, 22, 18);
      ball(51, 38, 21, 17);
      ball(41, 24, 24, 18);
      for (let i = 0; i < 8; i += 1) p.ellipse(22 + p.rnd() * 38, 30 + p.rnd() * 22, 3, 2, C.blossom2);
      for (let i = 0; i < 10; i += 1) p.px(20 + p.rnd() * 42, 18 + p.rnd() * 34, C.petal);
    },
  },

  bush: {
    w: 44,
    h: 30,
    draw: (p) => {
      p.ellipse(22, 18, 18, 10, C.ink);
      p.ellipse(22, 18, 17, 9, C.leaf1);
      p.ellipse(15, 15, 10, 8, C.leaf2);
      p.ellipse(30, 16, 9, 7, C.leaf2);
      p.ellipse(14, 12, 6, 5, C.leaf3);
      p.ellipse(27, 13, 5, 4, C.leaf3);
      p.dither(6, 8, 32, 18, C.leaf4, 0.14, 2);
      p.dither(6, 18, 32, 10, C.leaf0, 0.14, 2);
      for (let i = 0; i < 4; i += 1) {
        const bx = Math.round(10 + p.rnd() * 24);
        const by = Math.round(12 + p.rnd() * 12);
        p.px(bx, by, C.rose);
        p.px(bx, by + 1, C.blossom2);
      }
    },
  },

  rock: {
    w: 36,
    h: 26,
    draw: (p) => {
      p.ellipse(18, 16, 15, 8, C.ink);
      p.ellipse(18, 15, 14, 7, C.stone1);
      p.ellipse(13, 12, 9, 5, C.stone2);
      p.ellipse(11, 10, 5, 3, C.stone3);
      p.rect(24, 15, 6, 6, C.stone0);
      p.dither(2, 8, 32, 14, C.stoneDark, 0.16, 3);
      p.rect(4, 20, 6, 2, C.leaf3);
      p.rect(5, 19, 3, 1, C.leaf4);
    },
  },

  fence: {
    w: 50,
    h: 30,
    draw: (p) => {
      const post = (x: number) => {
        p.rect(x - 1, 6, 7, 23, C.ink);
        p.rect(x, 7, 5, 21, C.wood3);
        p.rect(x, 7, 2, 21, C.wood4);
        p.rect(x + 4, 7, 1, 21, C.wood1);
        p.rect(x - 1, 5, 7, 3, C.ink);
        p.rect(x, 5, 5, 2, C.wood4);
      };
      p.rect(0, 13, 50, 3, C.ink);
      p.rect(0, 13, 50, 2, C.wood3);
      p.rect(0, 22, 50, 3, C.ink);
      p.rect(0, 22, 50, 2, C.wood3);
      p.rect(0, 13, 50, 1, C.wood4);
      post(3);
      post(23);
      post(42);
      p.ellipse(25, 29, 22, 2, C.shadowSoft);
    },
  },

  lamp_post: {
    w: 28,
    h: 78,
    draw: (p) => {
      /* warm halo */
      for (let r = 22; r > 0; r -= 2) {
        p.ctx.fillStyle = `rgba(255,214,150,${0.05 * (1 - r / 22)})`;
        p.ctx.beginPath();
        p.ctx.arc(14, 20, r, 0, Math.PI * 2);
        p.ctx.fill();
      }
      p.rect(12, 30, 5, 46, C.ink);
      p.rect(13, 30, 3, 46, C.wood1);
      p.rect(13, 31, 1, 44, C.wood3);
      p.rect(9, 73, 11, 4, C.ink);
      p.rect(10, 73, 9, 3, C.wood2);
      p.rect(6, 24, 17, 3, C.ink);
      p.rect(7, 24, 15, 2, C.wood2);
      p.rect(9, 15, 11, 11, C.ink);
      p.rect(10, 16, 9, 9, C.lamp);
      p.rect(11, 17, 7, 3, '#FFF0C0');
      p.rect(12, 24, 5, 1, C.gold);
      p.px(14, 20, '#FFFFFF');
      p.rect(9, 14, 11, 2, C.woodDark);
    },
  },

  bench: {
    w: 56,
    h: 36,
    draw: (p) => {
      p.ellipse(28, 33, 24, 3, C.shadowSoft);
      /* legs */
      p.rect(8, 22, 3, 10, C.ink);
      p.rect(9, 22, 1, 10, C.wood1);
      p.rect(45, 22, 3, 10, C.ink);
      p.rect(46, 22, 1, 10, C.wood1);
      /* back */
      p.rect(6, 4, 44, 3, C.ink);
      p.rect(6, 4, 44, 2, C.wood3);
      p.rect(6, 11, 44, 3, C.ink);
      p.rect(6, 11, 44, 2, C.wood3);
      p.rect(6, 18, 44, 3, C.ink);
      p.rect(6, 18, 44, 2, C.wood2);
      /* seat */
      p.rect(4, 23, 48, 4, C.ink);
      p.rect(4, 23, 48, 3, C.wood4);
      p.rect(4, 23, 48, 1, '#D3AE7F');
      p.rect(4, 26, 48, 1, C.wood1);
      p.rect(6, 6, 2, 14, C.woodDark);
      p.rect(48, 6, 2, 14, C.woodDark);
    },
  },

  study_desk: {
    w: 60,
    h: 46,
    draw: (p) => {
      p.ellipse(30, 43, 26, 3, C.shadowSoft);
      p.rect(8, 6, 44, 22, C.ink);
      p.rect(9, 7, 42, 20, C.wood3);
      p.rect(9, 7, 42, 6, C.wood4);
      p.rect(9, 25, 42, 2, C.wood1);
      p.rect(12, 28, 3, 14, C.woodDark);
      p.rect(45, 28, 3, 14, C.woodDark);
      p.rect(12, 28, 1, 14, C.wood1);
      p.rect(45, 28, 1, 14, C.wood1);
      /* open book */
      p.rect(14, 12, 18, 10, C.ink);
      p.rect(15, 13, 16, 8, C.cream);
      p.rect(22, 13, 1, 8, C.creamDeep);
      for (let i = 0; i < 3; i += 1) {
        p.rect(16, 15 + i * 2, 5, 1, C.stoneDark);
        p.rect(24, 15 + i * 2, 5, 1, C.stoneDark);
      }
      /* mug */
      p.rect(38, 10, 7, 8, C.ink);
      p.rect(39, 11, 5, 6, C.cream);
      p.rect(39, 11, 5, 1, C.creamDeep);
      p.rect(44, 12, 3, 3, C.cream);
      p.rect(44, 13, 2, 1, C.ink);
      /* pencil */
      p.rect(35, 19, 9, 2, C.ink);
      p.rect(35, 19, 8, 1, C.gold);
      p.px(35, 19, C.rose);
      /* little plant */
      p.rect(50, 12, 4, 5, C.ink);
      p.rect(50, 12, 3, 4, C.dirt1);
      p.px(50, 10, C.leaf3);
      p.px(52, 9, C.leaf4);
      p.px(51, 8, C.leaf3);
    },
  },

  cafe: {
    w: 232,
    h: 178,
    draw: (p) => {
      /* wall body */
      p.rect(6, 62, 220, 96, C.ink);
      p.rect(8, 63, 216, 93, C.wall1);
      for (let x = 12; x < 224; x += 16) p.rect(x, 63, 6, 90, C.wall2);
      p.dither(8, 63, 216, 93, C.wall0, 0.1, 3);
      p.rect(8, 148, 216, 8, C.wood2);
      p.rect(8, 148, 216, 1, C.wood4);
      p.rect(8, 63, 216, 3, C.wood2);
      /* corner posts */
      [8, 218].forEach((x) => {
        p.rect(x, 63, 6, 90, C.wood1);
        p.rect(x, 63, 2, 90, C.wood3);
      });
      /* roof: wide warm-red shingles with a fascia */
      roofMass(p, 2, 24, 228, 42, true);
      p.rect(2, 20, 228, 6, C.ink);
      p.rect(4, 21, 224, 4, C.roof1);
      p.rect(4, 21, 224, 1, '#C98A76');
      /* chimney */
      p.rect(186, 8, 16, 22, C.ink);
      p.rect(188, 10, 12, 18, C.brick1);
      for (let y = 10; y < 28; y += 4) p.rect(188, y, 12, 1, C.brick0);
      p.rect(185, 6, 18, 4, C.ink);
      p.rect(186, 6, 16, 2, C.brick2);
      /* window with a warm inside */
      windowFrame(p, 30, 86, 52, 34, true);
      p.rect(32, 88, 20, 30, 'rgba(120,80,50,0.35)');
      /* cafe door */
      door(p, 152, 98, 42, 52);
      windowFrame(p, 160, 104, 26, 18, true);
      p.rect(158, 100, 30, 2, C.woodDark);
      /* awning */
      for (let i = 0; i < 11; i += 1) {
        const x = 22 + i * 18;
        const col = i % 2 === 0 ? C.sage : C.cream;
        p.rect(x, 68, 18, 12, col);
        p.rect(x, 68, 18, 1, i % 2 === 0 ? C.sageDeep : C.creamDeep);
        p.rect(x + 1, 79, 16, 3, i % 2 === 0 ? C.sageDeep : C.creamDeep);
      }
      p.rect(20, 66, 200, 3, C.woodDark);
      for (let i = 0; i < 11; i += 1) {
        const x = 22 + i * 18 + 8;
        p.rect(x, 82, 1, 4, C.creamDeep);
      }
      /* sign board with a painted cup */
      p.rect(84, 84, 42, 26, C.ink);
      p.rect(86, 86, 38, 22, C.wood2);
      p.rect(86, 86, 38, 2, C.wood4);
      p.rect(96, 94, 12, 8, C.cream);
      p.rect(96, 94, 12, 2, '#FFFBF0');
      p.rect(108, 96, 3, 4, C.cream);
      p.rect(109, 97, 1, 2, C.wood2);
      p.rect(93, 104, 18, 2, C.wood4);
      p.px(99, 91, C.cream);
      p.px(102, 90, C.cream);
      p.px(105, 91, C.cream);
      /* planters + a bench by the door */
      planter(p, 14, 152, 30);
      planter(p, 196, 152, 24);
      /* hanging lanterns */
      [24, 206].forEach((x) => {
        p.rect(x, 66, 1, 8, C.woodDark);
        p.rect(x - 3, 74, 7, 8, C.lantern);
        p.rect(x - 2, 75, 5, 4, '#FFE6C0');
        p.rect(x - 3, 73, 7, 1, C.woodDark);
      });
      p.rect(8, 156, 216, 3, C.dirt2);
    },
  },

  library: {
    w: 208,
    h: 186,
    draw: (p) => {
      /* stone base */
      p.rect(10, 132, 188, 42, C.ink);
      p.rect(12, 133, 184, 41, C.stone1);
      for (let y = 135; y < 172; y += 9) {
        for (let x = 12; x < 196; x += 18) {
          p.rect(x, y, 17, 8, (x + y) % 36 === 0 ? C.stone2 : C.stone1);
          p.rect(x, y, 17, 1, C.stone3);
          p.rect(x + 16, y, 1, 8, C.stoneDark);
          p.rect(x, y + 7, 17, 1, C.stone0);
        }
      }
      p.rect(12, 133, 184, 2, C.stone3);
      /* main wall */
      p.rect(14, 74, 180, 62, C.ink);
      p.rect(16, 75, 176, 60, C.wall0);
      p.dither(16, 75, 176, 60, C.wall2, 0.12, 3);
      p.rect(16, 75, 176, 3, C.wood2);
      /* roof with a little tower */
      roofMass(p, 6, 40, 196, 36);
      p.rect(78, 10, 52, 34, C.ink);
      p.rect(80, 12, 48, 30, C.wall0);
      p.rect(80, 12, 48, 2, C.wall2);
      windowFrame(p, 92, 18, 24, 18, false);
      roofMass(p, 74, 2, 60, 14);
      p.rect(100, -2, 2, 6, C.ink);
      p.rect(97, -4, 8, 2, C.gold);
      p.px(100, -5, C.goldLight);
      /* arched window */
      p.rect(52, 86, 52, 44, C.ink);
      p.ellipse(78, 86, 26, 12, C.ink);
      p.rect(54, 87, 48, 42, '#7C8B7E');
      p.ellipse(78, 87, 24, 11, '#7C8B7E');
      /* books visible inside */
      const bookCols = [C.rose, C.sage, C.gold, C.star, C.sageDeep, C.rose];
      for (let i = 0; i < 12; i += 1) {
        const bx = 58 + (i % 6) * 7;
        const bh = 10 + ((i * 5) % 9);
        p.rect(bx, 126 - bh, 5, bh, bookCols[i % bookCols.length]);
        p.rect(bx, 126 - bh, 5, 1, C.cream);
      }
      p.rect(54, 127, 48, 3, C.wood2);
      p.rect(77, 88, 1, 42, C.woodDark);
      p.rect(54, 108, 48, 1, C.woodDark);
      p.rect(56, 90, 6, 1, C.petal);
      /* door */
      door(p, 150, 104, 34, 70);
      windowFrame(p, 156, 110, 22, 14, false);
      /* ivy */
      for (let i = 0; i < 26; i += 1) {
        const x = 20 + p.rnd() * 12;
        const y = 78 + p.rnd() * 52;
        p.px(x, y, p.rnd() > 0.5 ? C.leaf2 : C.leaf3);
      }
      planter(p, 118, 172, 26);
      p.rect(12, 174, 184, 3, C.dirt2);
    },
  },

  cottage: {
    w: 148,
    h: 136,
    draw: (p) => {
      p.rect(10, 62, 128, 62, C.ink);
      p.rect(12, 63, 124, 60, C.wall1);
      p.dither(12, 63, 124, 60, C.wall0, 0.12, 3);
      for (let x = 16; x < 132; x += 14) p.rect(x, 63, 4, 58, C.wall2);
      p.rect(12, 63, 124, 3, C.wood2);
      p.rect(12, 118, 124, 6, C.wood2);
      p.rect(12, 118, 124, 1, C.wood4);
      /* thatched roof */
      p.rect(4, 34, 140, 32, C.ink);
      p.rect(6, 36, 136, 28, '#C9A65F');
      for (let y = 36; y < 64; y += 4) {
        for (let x = 6 + ((y / 4) % 2) * 3; x < 142; x += 7) {
          p.rect(x, y, 5, 3, p.rnd() > 0.5 ? '#D8B873' : '#BE9852');
          p.rect(x, y + 2, 5, 1, '#A9853F');
        }
      }
      p.rect(6, 34, 136, 3, C.ink);
      p.rect(8, 33, 132, 3, '#D8B873');
      p.rect(4, 62, 140, 3, '#8E6E33');
      /* chimney */
      p.rect(110, 16, 14, 22, C.ink);
      p.rect(112, 18, 10, 20, C.brick1);
      for (let y = 18; y < 38; y += 4) p.rect(112, y, 10, 1, C.brick0);
      /* round door */
      p.rect(58, 78, 34, 44, C.ink);
      p.ellipse(75, 80, 17, 12, C.ink);
      p.rect(60, 79, 30, 43, C.wood2);
      p.ellipse(75, 80, 15, 10, C.wood2);
      p.rect(62, 80, 26, 3, C.wood3);
      p.ellipse(75, 79, 12, 8, C.wood3);
      p.rect(74, 84, 2, 38, C.wood1);
      p.rect(60, 88, 30, 1, C.wood0);
      p.rect(60, 104, 30, 1, C.wood0);
      p.px(83, 100, C.gold);
      p.rect(86, 100, 2, 2, C.gold);
      /* windows */
      windowFrame(p, 24, 86, 22, 18, true);
      windowFrame(p, 104, 86, 22, 18, true);
      /* window boxes */
      planter(p, 22, 106, 26);
      planter(p, 102, 106, 26);
      /* lantern by the door */
      p.rect(52, 74, 1, 8, C.woodDark);
      p.rect(49, 82, 7, 7, C.lantern);
      p.rect(50, 83, 5, 3, '#FFEBC6');
      p.rect(94, 74, 1, 6, C.woodDark);
      p.rect(92, 80, 5, 5, C.sage);
      p.rect(92, 80, 5, 1, C.sageLight);
      p.rect(12, 124, 124, 3, C.dirt2);
    },
  },

  shrine: {
    w: 132,
    h: 146,
    draw: (p) => {
      /* stone steps */
      for (let i = 0; i < 3; i += 1) {
        p.rect(28 - i * 4, 122 + i * 6, 76 + i * 8, 6, C.ink);
        p.rect(29 - i * 4, 122 + i * 6, 74 + i * 8, 5, i === 0 ? C.stone2 : C.stone1);
        p.rect(29 - i * 4, 122 + i * 6, 74 + i * 8, 1, C.stone3);
      }
      /* posts */
      [24, 96].forEach((x) => {
        p.rect(x - 2, 42, 14, 84, C.ink);
        p.rect(x - 1, 43, 12, 82, C.wood1);
        p.rect(x, 44, 3, 80, C.wood3);
        p.rect(x + 9, 44, 2, 80, C.wood0);
      });
      /* lintels */
      p.rect(6, 30, 120, 10, C.ink);
      p.rect(8, 31, 116, 8, C.wood2);
      p.rect(8, 31, 116, 2, C.wood4);
      p.rect(14, 18, 104, 9, C.ink);
      p.rect(16, 19, 100, 7, C.wood1);
      p.rect(16, 19, 100, 2, C.wood3);
      p.px(66, 14, C.gold);
      /* hanging paper streamers */
      for (let i = 0; i < 5; i += 1) {
        const x = 30 + i * 18;
        p.rect(x, 40, 1, 10, C.creamDeep);
        p.rect(x - 3, 50, 7, 10, C.cream);
        p.rect(x - 3, 50, 7, 1, C.creamDeep);
        p.rect(x - 2, 53, 5, 1, C.sage);
      }
      /* glowing orb */
      for (let r = 26; r > 0; r -= 2) {
        p.ctx.fillStyle = `rgba(201,182,228,${0.06 * (1 - r / 26)})`;
        p.ctx.beginPath();
        p.ctx.arc(66, 90, r, 0, Math.PI * 2);
        p.ctx.fill();
      }
      p.circle(66, 90, 12, C.ink);
      p.circle(66, 90, 10, C.star);
      p.circle(64, 87, 6, C.starLight);
      p.circle(63, 85, 3, '#FFFFFF');
      p.rect(60, 108, 13, 4, C.ink);
      p.rect(60, 108, 13, 1, C.wood2);
      /* moss on the base */
      for (let i = 0; i < 18; i += 1) {
        p.px(24 + p.rnd() * 84, 128 + p.rnd() * 14, p.rnd() > 0.5 ? C.leaf3 : C.leaf2);
      }
    },
  },

  pier: {
    w: 168,
    h: 78,
    draw: (p) => {
      /* deck planks running toward the water */
      for (let y = 0; y < 56; y += 8) {
        p.rect(0, y, 168, 7, y % 16 === 0 ? C.wood3 : C.wood2);
        p.rect(0, y, 168, 1, C.wood4);
        p.rect(0, y + 6, 168, 1, C.woodDark);
        for (let x = 0; x < 168; x += 24) {
          p.rect(x, y, 1, 7, C.woodDark);
        }
      }
      /* gaps show water */
      p.rect(0, 56, 168, 3, C.water1);
      p.rect(0, 56, 168, 1, C.water2);
      /* posts */
      [4, 54, 108, 160].forEach((x) => {
        p.rect(x, 50, 8, 26, C.ink);
        p.rect(x + 1, 50, 6, 26, C.wood1);
        p.rect(x + 2, 52, 2, 22, C.wood3);
        p.rect(x - 1, 48, 10, 4, C.ink);
        p.rect(x, 48, 8, 3, C.wood3);
      });
      /* rope swag */
      for (let x = 0; x < 168; x += 1) {
        const t = (x % 54) / 54;
        const y = 60 + Math.sin(t * Math.PI) * 5;
        p.px(x, y, '#C6B48C');
      }
    },
  },

  boat: {
    w: 68,
    h: 34,
    draw: (p) => {
      p.ellipse(34, 24, 28, 6, 'rgba(30,50,60,0.35)');
      p.ellipse(34, 20, 26, 7, C.ink);
      p.ellipse(34, 19, 25, 6, C.wood2);
      p.ellipse(34, 18, 20, 4, C.wood4);
      p.rect(12, 15, 44, 3, C.wood1);
      p.rect(16, 12, 4, 4, C.ink);
      p.rect(16, 12, 3, 3, C.wood0);
      p.rect(46, 12, 4, 4, C.ink);
      p.rect(46, 12, 3, 3, C.wood0);
      /* oars */
      p.line(30, 12, 10, 4, C.wood3, 2);
      p.line(38, 12, 58, 5, C.wood3, 2);
      p.rect(6, 2, 6, 3, C.ink);
      p.rect(54, 3, 6, 3, C.ink);
    },
  },

  cattails: {
    w: 30,
    h: 40,
    draw: (p) => {
      for (let i = 0; i < 4; i += 1) {
        const x = 5 + i * 6;
        const h = 18 + (i % 3) * 6;
        p.rect(x, 40 - h, 1, h, C.leaf1);
        p.px(x - 1, 40 - h + 6, C.leaf2);
        p.rect(x - 1, 40 - h, 3, 6, C.ink);
        p.rect(x - 1, 40 - h + 1, 3, 4, C.wood0);
      }
    },
  },

  lilypad: {
    w: 26,
    h: 14,
    draw: (p) => {
      p.ellipse(13, 7, 12, 5, C.ink);
      p.ellipse(13, 7, 11, 4, C.leaf2);
      p.ellipse(12, 6, 7, 2, C.leaf3);
      p.rect(13, 4, 5, 2, C.water1);
      if (p.rnd() > 0.4) {
        p.px(18, 4, C.blossom);
        p.px(19, 3, C.petal);
      }
    },
  },

  flower_patch: {
    w: 36,
    h: 24,
    draw: (p) => {
      const cols = [C.petal, C.petalP, C.petalY, C.blossom];
      for (let i = 0; i < 14; i += 1) {
        const x = 3 + Math.floor(p.rnd() * 30);
        const y = 6 + Math.floor(p.rnd() * 16);
        p.rect(x, y, 1, 3, C.grassDark);
        const c = cols[Math.floor(p.rnd() * cols.length)];
        p.px(x, y - 1, c);
        p.px(x + 1, y - 1, c);
        p.px(x - 1, y - 1, c);
        p.px(x, y - 2, c);
        p.px(x, y - 1, C.goldLight);
      }
    },
  },

  mushroom: {
    w: 16,
    h: 16,
    draw: (p) => {
      p.ellipse(8, 12, 5, 2, C.shadowSoft);
      p.rect(7, 7, 3, 7, C.ink);
      p.rect(8, 8, 1, 5, C.cream);
      p.ellipse(8, 6, 7, 4, C.ink);
      p.ellipse(8, 6, 6, 3, C.rose);
      p.ellipse(7, 5, 4, 1, '#F0BCBC');
      p.px(5, 6, C.cream);
      p.px(10, 7, C.cream);
    },
  },

  stall: {
    w: 72,
    h: 68,
    draw: (p) => {
      p.ellipse(36, 64, 30, 4, C.shadowSoft);
      /* counter */
      p.rect(6, 36, 60, 24, C.ink);
      p.rect(8, 37, 56, 22, C.wood2);
      p.rect(8, 37, 56, 5, C.wood4);
      for (let x = 10; x < 64; x += 6) p.rect(x, 43, 1, 15, C.wood1);
      /* goods: bread, jars, apples */
      p.ellipse(20, 34, 7, 4, C.ink);
      p.ellipse(20, 33, 6, 3, '#D9A45B');
      p.ellipse(19, 32, 3, 1, '#F0C48A');
      [34, 42, 50].forEach((x, i) => {
        p.rect(x, 28, 6, 8, C.ink);
        p.rect(x + 1, 29, 4, 6, [C.rose, C.sage, C.gold][i]);
        p.rect(x + 1, 30, 4, 1, C.cream);
      });
      /* posts + striped awning */
      [6, 60].forEach((x) => p.rect(x, 12, 4, 24, C.wood1));
      for (let i = 0; i < 7; i += 1) {
        p.rect(4 + i * 9, 8, 9, 10, i % 2 === 0 ? C.rose : C.cream);
        p.rect(4 + i * 9, 8, 9, 2, i % 2 === 0 ? '#C07C7C' : C.creamDeep);
      }
      p.rect(4, 6, 63, 3, C.woodDark);
    },
  },

  signpost: {
    w: 40,
    h: 52,
    draw: (p) => {
      p.rect(18, 18, 5, 32, C.ink);
      p.rect(19, 18, 3, 32, C.wood1);
      p.rect(19, 18, 1, 30, C.wood3);
      p.ellipse(20, 50, 9, 2, C.shadowSoft);
      p.rect(4, 6, 32, 15, C.ink);
      p.rect(6, 7, 28, 13, C.wood3);
      p.rect(6, 7, 28, 2, C.wood4);
      for (let i = 0; i < 3; i += 1) p.rect(10, 11 + i * 3, 14 + i * 3, 1, C.wood1);
      p.rect(30, 12, 3, 3, C.cream);
      p.rect(32, 13, 1, 1, C.woodDark);
    },
  },

  campfire: {
    w: 52,
    h: 44,
    draw: (p) => {
      for (let r = 30; r > 0; r -= 3) {
        p.ctx.fillStyle = `rgba(255,150,80,${0.035 * (1 - r / 30)})`;
        p.ctx.beginPath();
        p.ctx.arc(26, 30, r, 0, Math.PI * 2);
        p.ctx.fill();
      }
      /* stone ring */
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2;
        p.ellipse(26 + Math.cos(a) * 16, 34 + Math.sin(a) * 6, 4, 3, C.ink);
        p.ellipse(26 + Math.cos(a) * 16, 33 + Math.sin(a) * 6, 3, 2, C.stone2);
      }
      /* logs */
      p.line(14, 34, 38, 28, C.ink, 4);
      p.line(14, 34, 38, 28, C.wood1, 2);
      p.line(16, 28, 40, 35, C.ink, 4);
      p.line(16, 28, 40, 35, C.wood2, 2);
      /* flames */
      p.ellipse(26, 24, 7, 9, '#E0662E');
      p.ellipse(26, 22, 5, 7, C.fire);
      p.ellipse(25, 20, 3, 5, C.fireCore);
      p.rect(24, 24, 2, 4, '#FFF4D2');
      p.px(22, 16, '#FFE0A8');
      p.px(30, 18, '#FFD08A');
    },
  },

  hearth: {
    w: 78,
    h: 62,
    draw: (p) => {
      /* stone surround */
      p.rect(2, 6, 74, 56, C.ink);
      p.rect(4, 8, 70, 52, C.stone1);
      for (let y = 10; y < 58; y += 8) {
        for (let x = 6 + ((y / 8) % 2) * 7; x < 72; x += 14) {
          p.rect(x, y, 13, 7, p.rnd() > 0.5 ? C.stone2 : C.stone1);
          p.rect(x, y, 13, 1, C.stone3);
          p.rect(x + 12, y, 1, 7, C.stoneDark);
        }
      }
      /* firebox */
      p.rect(18, 26, 42, 30, C.ink);
      p.rect(20, 28, 38, 28, '#2A201E');
      p.ellipse(39, 50, 16, 5, C.fire);
      p.ellipse(39, 46, 11, 8, '#E0662E');
      p.ellipse(39, 43, 7, 6, C.fireCore);
      for (let i = 0; i < 5; i += 1) p.px(34 + i * 3, 30 + (i % 3) * 3, '#FFD08A');
      /* mantel */
      p.rect(0, 0, 78, 8, C.ink);
      p.rect(2, 1, 74, 6, C.wood2);
      p.rect(2, 1, 74, 1, C.wood4);
      /* a candle and a little clock */
      p.rect(12, -6, 4, 8, C.cream);
      p.px(13, -8, C.goldLight);
      p.circle(62, -2, 6, C.ink);
      p.circle(62, -2, 5, C.cream);
      p.rect(62, -4, 1, 3, C.ink);
      p.rect(62, -2, 2, 1, C.ink);
    },
  },
  string_lights: {
    w: 120,
    h: 26,
    draw: (p) => {
      for (let x = 0; x < 120; x += 1) {
        const t = x / 120;
        const y = 4 + Math.sin(t * Math.PI * 2) * 3 + 3;
        p.px(x, y, '#6B5A44');
      }
      for (let i = 0; i < 8; i += 1) {
        const x = 8 + i * 15;
        const t = x / 120;
        const y = 8 + Math.sin(t * Math.PI * 2) * 3;
        p.rect(x, y, 1, 2, '#5A4A38');
        p.circle(x + 1, y + 4, 2, '#FFD98E');
        p.px(x + 1, y + 3, '#FFF4D2');
        for (let r = 7; r > 0; r -= 2) {
          p.ctx.fillStyle = `rgba(255,214,150,${0.04 * (1 - r / 7)})`;
          p.ctx.beginPath();
          p.ctx.arc(x + 1, y + 4, r, 0, Math.PI * 2);
          p.ctx.fill();
        }
      }
    },
  },
};

/* ── cottage furniture (interior pieces) ──────────────────────── */

const FURNITURE: Record<string, PropDef> = {
  fur_desk: {
    w: 64,
    h: 44,
    draw: (p) => {
      p.ellipse(32, 41, 28, 3, C.shadowSoft);
      p.rect(4, 8, 56, 18, C.ink);
      p.rect(5, 9, 54, 16, C.wood3);
      p.rect(5, 9, 54, 5, C.wood4);
      p.rect(5, 24, 54, 1, C.wood1);
      p.rect(7, 26, 4, 14, C.woodDark);
      p.rect(53, 26, 4, 14, C.woodDark);
      /* drawer */
      p.rect(22, 15, 20, 8, C.wood2);
      p.rect(22, 15, 20, 1, C.wood4);
      p.rect(30, 18, 4, 2, C.gold);
      /* lamp */
      p.rect(44, 2, 1, 7, C.woodDark);
      p.rect(41, 0, 7, 3, C.cream);
      p.px(44, 2, C.goldLight);
      /* paper + pencil */
      p.rect(10, 12, 12, 9, C.cream);
      p.rect(11, 14, 9, 1, C.creamDeep);
      p.rect(11, 16, 7, 1, C.creamDeep);
      p.rect(11, 18, 8, 1, C.creamDeep);
    },
  },
  fur_chair: {
    w: 32,
    h: 30,
    draw: (p) => {
      p.ellipse(16, 27, 13, 2, C.shadowSoft);
      p.rect(4, 10, 24, 12, C.ink);
      p.rect(5, 11, 22, 10, C.creamDeep);
      p.rect(5, 11, 22, 3, C.cream);
      p.rect(4, 2, 24, 10, C.ink);
      p.rect(5, 3, 22, 8, C.cream);
      p.dither(5, 3, 22, 8, C.creamDeep, 0.2, 2);
      p.rect(6, 23, 3, 6, C.wood2);
      p.rect(23, 23, 3, 6, C.wood2);
      p.rect(6, 23, 3, 1, C.wood4);
    },
  },
  fur_rug: {
    w: 96,
    h: 56,
    draw: (p) => {
      p.ellipse(48, 28, 46, 26, C.ink);
      p.ellipse(48, 28, 45, 25, C.sageDeep);
      p.ellipse(48, 28, 40, 21, C.sage);
      p.ellipse(48, 28, 34, 17, C.sageLight);
      p.ellipse(48, 28, 24, 11, C.sage);
      p.ellipse(48, 28, 12, 5, C.creamDeep);
      /* woven radial stitches */
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        for (let r = 14; r < 42; r += 3) {
          p.px(48 + Math.cos(a) * r, 28 + Math.sin(a) * r * 0.52, r > 32 ? C.sageDeep : C.sageLight);
        }
      }
      p.dither(6, 8, 84, 40, C.sageDeep, 0.16, 2);
      for (let x = 0; x < 96; x += 3) p.px(x, 54 + Math.sin(x / 5) * 0.5, C.sageDeep);
    },
  },
  fur_plant: {
    w: 34,
    h: 40,
    draw: (p) => {
      p.ellipse(17, 37, 11, 2, C.shadowSoft);
      p.rect(10, 26, 14, 11, C.ink);
      p.rect(11, 27, 12, 9, C.dirt1);
      p.rect(11, 27, 12, 2, C.rose);
      const leaf = (x: number, y: number, dx: number, dy: number, c: string) => {
        for (let i = 0; i < 8; i += 1) p.ellipse(x + dx * i * 0.7, y + dy * i * 0.6, 4 - i * 0.3, 2, c);
      };
      leaf(16, 24, -1, -1, C.leaf1);
      leaf(18, 24, 1, -1, C.leaf2);
      leaf(17, 22, -0.4, -1, C.leaf3);
      leaf(15, 24, -1.2, -0.4, C.leaf2);
      leaf(20, 24, 1.2, -0.5, C.leaf4);
      p.dither(6, 6, 22, 18, C.leaf4, 0.16, 2);
    },
  },
  fur_counter: {
    w: 112,
    h: 52,
    draw: (p) => {
      p.ellipse(56, 49, 46, 3, C.shadowSoft);
      p.rect(2, 14, 108, 34, C.ink);
      p.rect(4, 16, 104, 30, C.wood2);
      for (let x = 6; x < 106; x += 12) {
        p.rect(x, 16, 6, 28, C.wood3);
        p.rect(x + 5, 16, 1, 28, C.wood1);
      }
      p.rect(2, 12, 108, 6, C.ink);
      p.rect(4, 13, 104, 4, C.wood4);
      p.rect(4, 13, 104, 1, '#D8B48C');
      /* cups + a little cake stand */
      [20, 40, 78, 96].forEach((x, i) => {
        p.rect(x, 7, 7, 6, C.ink);
        p.rect(x + 1, 8, 5, 4, i % 2 === 0 ? C.cream : C.sageLight);
        p.rect(x + 1, 8, 5, 1, '#FFFBF0');
      });
      p.ellipse(60, 8, 9, 3, C.cream);
      p.ellipse(60, 10, 11, 3, C.creamDeep);
      p.ellipse(60, 11, 11, 2, C.wood3);
      p.ellipse(60, 6, 6, 2, C.rose);
      p.px(60, 4, C.blossom2);
      /* register */
      p.rect(88, 0, 14, 10, C.ink);
      p.rect(89, 1, 12, 8, C.dusk);
      p.rect(90, 2, 10, 4, C.sageLight);
      p.rect(90, 7, 10, 1, C.gold);
    },
  },
  fur_bookshelf: {
    w: 52,
    h: 62,
    draw: (p) => {
      p.rect(2, 2, 48, 58, C.ink);
      p.rect(4, 4, 44, 54, C.wood2);
      p.rect(4, 4, 44, 2, C.wood4);
      const cols = [C.rose, C.sage, C.gold, C.star, C.sageDeep, C.creamDeep, C.blossom2];
      [8, 26, 44].forEach((shelf, si) => {
        p.rect(4, shelf + 14, 44, 2, C.wood1);
        for (let i = 0, x = 6; x < 46; i += 1) {
          const w = 3 + Math.floor(p.rnd() * 3);
          const h = 9 + Math.floor(p.rnd() * 5);
          p.rect(x, shelf + 14 - h, w, h, cols[(i + si) % cols.length]);
          p.rect(x, shelf + 14 - h, w, 1, C.cream);
          x += w + 1;
        }
      });
    },
  },
  fur_lamp: {
    w: 26,
    h: 48,
    draw: (p) => {
      for (let r = 24; r > 0; r -= 3) {
        p.ctx.fillStyle = `rgba(255,224,170,${0.04 * (1 - r / 24)})`;
        p.ctx.beginPath();
        p.ctx.arc(13, 12, r, 0, Math.PI * 2);
        p.ctx.fill();
      }
      p.rect(12, 20, 2, 22, C.woodDark);
      p.rect(8, 42, 10, 3, C.ink);
      p.rect(9, 42, 8, 2, C.wood2);
      p.rect(5, 6, 16, 14, C.ink);
      p.rect(6, 7, 14, 12, C.cream);
      p.rect(7, 8, 12, 4, '#FFF4D8');
      p.rect(5, 4, 16, 2, C.woodDark);
      p.rect(8, 19, 10, 1, C.gold);
    },
  },
  fur_radio: {
    w: 42,
    h: 38,
    draw: (p) => {
      p.ellipse(21, 35, 17, 2, C.shadowSoft);
      p.rect(4, 8, 34, 26, C.ink);
      p.rect(5, 9, 32, 24, C.wood2);
      p.rect(5, 9, 32, 3, C.wood4);
      /* grille */
      p.rect(8, 15, 16, 15, C.ink);
      for (let y = 16; y < 29; y += 2) p.rect(9, y, 14, 1, '#8A6A4C');
      /* dial + knobs */
      p.rect(27, 15, 8, 6, C.cream);
      p.rect(27, 15, 8, 6, C.creamDeep);
      p.rect(28, 17, 6, 1, C.ink);
      p.rect(28, 21, 3, 3, C.gold);
      p.rect(33, 21, 3, 3, C.sage);
      /* antenna */
      p.line(34, 8, 20, 0, C.stoneDark, 1);
    },
  },
  fur_tv: {
    w: 44,
    h: 40,
    draw: (p) => {
      p.ellipse(22, 37, 18, 2, C.shadowSoft);
      p.rect(3, 6, 38, 30, C.ink);
      p.rect(4, 7, 36, 28, C.dusk);
      p.rect(4, 7, 36, 3, C.duskMist);
      p.rect(8, 11, 22, 18, C.ink);
      p.rect(9, 12, 20, 16, '#7FA3A8');
      p.rect(9, 12, 20, 6, '#9FC4C6');
      p.rect(9, 22, 20, 6, '#5E8A90');
      p.dither(9, 12, 20, 16, '#C6E7DA', 0.12, 2);
      p.rect(33, 12, 4, 4, C.gold);
      p.rect(33, 18, 4, 4, C.rose);
      p.rect(33, 24, 4, 6, '#8A7A66');
      p.line(36, 6, 42, 0, C.stoneDark, 1);
      p.line(8, 36, 6, 39, C.woodDark, 2);
      p.line(36, 36, 38, 39, C.woodDark, 2);
    },
  },
  fur_bed: {
    w: 84,
    h: 50,
    draw: (p) => {
      p.ellipse(42, 46, 36, 3, C.shadowSoft);
      p.rect(4, 14, 76, 26, C.ink);
      p.rect(6, 16, 72, 22, C.cream);
      p.rect(6, 16, 72, 4, '#FFFBF0');
      /* quilt folds */
      for (let x = 10; x < 76; x += 10) p.rect(x, 22, 1, 16, C.creamDeep);
      p.rect(6, 28, 72, 1, C.creamDeep);
      /* pillow */
      p.ellipse(18, 20, 9, 5, C.creamDeep);
      p.ellipse(18, 19, 8, 4, '#FFFBF0');
      /* headboard */
      p.rect(4, 4, 8, 34, C.ink);
      p.rect(5, 5, 6, 32, C.wood2);
      p.rect(5, 5, 6, 2, C.wood4);
      p.rect(4, 38, 76, 4, C.wood1);
    },
  },
  fur_window: {
    w: 56,
    h: 62,
    draw: (p) => {
      p.rect(2, 2, 52, 58, C.woodDark);
      p.rect(4, 4, 48, 54, C.wood2);
      p.rect(7, 7, 42, 48, '#8FA893');
      p.rect(7, 7, 42, 20, '#A8C0A9');
      p.rect(7, 30, 42, 25, '#7E9B6E');
      /* hills + river outside */
      p.ellipse(20, 24, 12, 6, C.leaf2);
      p.ellipse(40, 26, 10, 5, C.leaf3);
      p.rect(7, 36, 42, 6, '#6FA8A6');
      p.dither(7, 30, 42, 25, C.leaf4, 0.14, 3);
      p.rect(27, 7, 2, 48, C.woodDark);
      p.rect(7, 30, 42, 2, C.woodDark);
      p.rect(4, 58, 48, 4, C.wood3);
      p.rect(4, 58, 48, 1, C.wood4);
    },
  },
};

/* ── public API ───────────────────────────────────────────────── */

export type PropKey = keyof typeof PROPS | keyof typeof FURNITURE;

export function propTexture(scene: Phaser.Scene, key: string): string {
  const def = PROPS[key] ?? FURNITURE[key];
  if (!def) return ensureTexture(scene, 'prop_missing', 16, 16, (p) => p.rect(0, 0, 16, 16, '#FF00FF'));
  return ensureTexture(scene, `prop_${key}`, def.w, def.h, def.draw, def.seed ?? 31);
}

export function furnitureTexture(scene: Phaser.Scene, key: string): string {
  const def = FURNITURE[key];
  if (!def) return propTexture(scene, 'fur_chair');
  return ensureTexture(scene, `prop_${key}`, def.w, def.h, def.draw, 37);
}

export function addShadow(scene: Phaser.Scene, x: number, y: number, w = 26, depth?: number) {
  const key = shadowTexture(scene);
  const s = scene.add.image(x, y, key).setOrigin(0.5, 0.5).setAlpha(0.85);
  s.setDisplaySize(w, w * 0.42);
  s.setDepth(depth ?? y - 1);
  return s;
}

export const PROP_CATALOG = Object.keys(PROPS);
export const FURNITURE_PROP_KEYS = Object.keys(FURNITURE);
