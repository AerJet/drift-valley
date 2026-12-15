/**
 * World-space UI plates and small effects: study badges, the interact
 * prompt, water frames, rain, fireflies, smoke and the vignette.
 */
import Phaser from 'phaser';
import { C } from '../palette';
import { ensureTexture, Painter } from './painter';

export function roundRect(p: Painter, x: number, y: number, w: number, h: number, r: number, fill: string) {
  p.ctx.fillStyle = fill;
  p.ctx.beginPath();
  p.ctx.moveTo(x + r, y);
  p.ctx.lineTo(x + w - r, y);
  p.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  p.ctx.lineTo(x + w, y + h - r);
  p.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.ctx.lineTo(x + r, y + h);
  p.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  p.ctx.lineTo(x, y + r);
  p.ctx.quadraticCurveTo(x, y, x + r, y);
  p.ctx.closePath();
  p.ctx.fill();
}

export function strokeRoundRect(p: Painter, x: number, y: number, w: number, h: number, r: number, color: string, width = 1) {
  p.ctx.strokeStyle = color;
  p.ctx.lineWidth = width;
  p.ctx.beginPath();
  p.ctx.moveTo(x + r, y);
  p.ctx.lineTo(x + w - r, y);
  p.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  p.ctx.lineTo(x + w, y + h - r);
  p.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.ctx.lineTo(x + r, y + h);
  p.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  p.ctx.lineTo(x, y + r);
  p.ctx.quadraticCurveTo(x, y, x + r, y);
  p.ctx.closePath();
  p.ctx.stroke();
}

/** A dusk-violet plate with a cream rim — the world's little UI language. */
export function plate(scene: Phaser.Scene, key: string, w: number, h: number, fill = 'rgba(35,30,48,0.86)', rim = 'rgba(250,243,224,0.28)') {
  return ensureTexture(scene, key, w, h, (p) => {
    roundRect(p, 0.5, 0.5, w - 1, h - 1, 6, fill);
    strokeRoundRect(p, 0.5, 0.5, w - 1, h - 1, 6, rim);
    p.rect(4, 1, w - 8, 1, 'rgba(250,243,224,0.12)');
  });
}

export function studyBadgeTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'badge_study', 76, 24, (p) => {
    roundRect(p, 0.5, 0.5, 75, 23, 7, 'rgba(35,30,48,0.82)');
    strokeRoundRect(p, 0.5, 0.5, 75, 23, 7, 'rgba(250,243,224,0.32)');
    /* open book glyph */
    p.rect(8, 9, 8, 7, C.cream);
    p.rect(9, 10, 6, 5, '#FFFBF0');
    p.rect(12, 9, 1, 7, C.creamDeep);
    p.rect(7, 8, 10, 1, C.cream);
    /* tiny steam over it */
    p.px(16, 6, 'rgba(250,243,224,0.5)');
    p.px(17, 4, 'rgba(250,243,224,0.3)');
    /* gold star */
    p.rect(66, 8, 2, 8, C.gold);
    p.rect(63, 11, 8, 2, C.gold);
    p.px(65, 10, C.goldLight);
  });
}

export function keycapTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'keycap', 20, 20, (p) => {
    roundRect(p, 0.5, 0.5, 19, 19, 5, C.cream);
    strokeRoundRect(p, 0.5, 0.5, 19, 19, 5, C.wood);
    p.rect(4, 3, 12, 1, '#FFFFFF');
    p.rect(3, 17, 14, 1, C.creamDeep);
  });
}

/* ── water ────────────────────────────────────────────────────── */

export function waterFrames(scene: Phaser.Scene): string[] {
  return [0, 1, 2].map((f) =>
    ensureTexture(
      scene,
      `water_${f}`,
      96,
      96,
      (p) => {
        p.rect(0, 0, 96, 96, C.water1);
        p.dither(0, 0, 96, 96, C.water0, 0.16, 3);
        p.dither(0, 0, 96, 96, C.water2, 0.12, 3);
        /* ripples: short horizontal dashes drifting between frames */
        for (let i = 0; i < 26; i += 1) {
          const x = (i * 37 + f * 9) % 96;
          const y = (i * 23 + f * 5) % 96;
          const w = 2 + ((i + f) % 4);
          p.rect(x, y, w, 1, i % 3 === 0 ? C.water3 : C.water2);
        }
        /* a couple of glints */
        for (let i = 0; i < 3; i += 1) {
          const x = (i * 41 + f * 13) % 90;
          const y = (i * 31 + f * 17) % 90;
          p.rect(x, y, 3, 1, C.water4);
          p.px(x + 1, y - 1, C.foam);
        }
        /* darker troughs so the surface has depth */
        for (let i = 0; i < 8; i += 1) {
          const x = (i * 53 + f * 7) % 88;
          const y = (i * 19 + f * 11) % 92;
          p.rect(x, y, 6, 1, C.water0);
        }
      },
      53 + f,
    ),
  );
}

/* ── particles ────────────────────────────────────────────────── */

export function rainTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_rain', 5, 16, (p) => {
    p.rect(2, 0, 1, 16, 'rgba(190,220,235,0.55)');
    p.rect(1, 4, 1, 10, 'rgba(190,220,235,0.28)');
    p.rect(3, 6, 1, 8, 'rgba(190,220,235,0.22)');
  });
}

export function fireflyTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_firefly', 10, 10, (p) => {
    for (let r = 5; r > 0; r -= 1) {
      p.ctx.fillStyle = `rgba(255,232,160,${0.1 * (1 - r / 5)})`;
      p.circle(5, 5, r, `rgba(255,232,160,${0.12 * (1 - r / 5)})`);
    }
    p.circle(5, 5, 2, '#FFE9B8');
    p.px(5, 5, '#FFF8E0');
  });
}

export function smokeTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_smoke', 24, 24, (p) => {
    p.ellipse(12, 12, 11, 9, 'rgba(220,214,200,0.22)');
    p.ellipse(10, 10, 7, 6, 'rgba(235,230,218,0.26)');
  });
}

export function sparkleTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_sparkle', 12, 12, (p) => {
    p.rect(5, 0, 2, 12, 'rgba(255,240,200,0.9)');
    p.rect(0, 5, 12, 2, 'rgba(255,240,200,0.9)');
    p.rect(3, 3, 6, 6, 'rgba(255,248,224,0.85)');
    p.circle(6, 6, 3, '#FFFDF4');
  });
}

export function fishTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_fish', 18, 10, (p) => {
    p.ellipse(9, 5, 7, 4, C.ink);
    p.ellipse(9, 5, 6, 3, '#D9A15B');
    p.rect(14, 2, 4, 6, C.ink);
    p.rect(14, 3, 3, 4, '#C68F4B');
    p.px(5, 4, C.ink);
    p.px(5, 4, '#FFFFFF');
    p.rect(7, 4, 2, 1, '#EFC083');
  });
}

export function vignetteTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_vignette', 640, 360, (p) => {
    const grad = p.ctx.createRadialGradient(320, 180, 90, 320, 180, 380);
    grad.addColorStop(0, 'rgba(20,16,26,0)');
    grad.addColorStop(0.6, 'rgba(20,16,26,0.03)');
    grad.addColorStop(1, 'rgba(20,16,26,0.3)');
    p.ctx.fillStyle = grad;
    p.ctx.fillRect(0, 0, 640, 360);
  });
}

export function grassTuftTexture(scene: Phaser.Scene) {
  return ensureTexture(scene, 'fx_tuft', 12, 10, (p) => {
    p.rect(2, 4, 1, 6, C.grass3);
    p.rect(4, 2, 1, 8, C.grass4);
    p.rect(6, 5, 1, 5, C.grass3);
    p.rect(9, 3, 1, 7, C.grass4);
    p.px(4, 2, C.grassTip);
    p.px(9, 3, C.grassTip);
  });
}
