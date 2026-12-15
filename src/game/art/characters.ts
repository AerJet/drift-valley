/**
 * Characters: chibi valley dwellers (bunny / cat / fox) with a 2-frame
 * idle bob, a 2-frame walk, a seated pose, plus companion pets.
 * Everything is drawn from pixels — no rectangles, no placeholders.
 */
import Phaser from 'phaser';
import { C } from '../palette';
import type { AnimalKind, AvatarLook, PaletteId, PetSpecies } from '../../types/game';
import { paletteById } from '../../types/game';
import { ensureTexture, Painter } from './painter';

export type HeroDir = 'down' | 'up' | 'right';
export type HeroFrame = 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'sit';

const FUR: Record<AnimalKind, { base: string; shade: string; light: string; inner: string; tip?: string }> = {
  bunny: { base: '#F3E6D2', shade: '#D8C6AC', light: '#FFF7E8', inner: '#E8AEB8' },
  cat: { base: '#CFC8BC', shade: '#AFA697', light: '#E8E2D8', inner: '#E4A8AE' },
  fox: { base: '#E9B27A', shade: '#C68F5B', light: '#F8D6AE', inner: '#E8A08C', tip: '#5C4033' },
};

const W = 32;
const H = 46;

/* ── head (shared by the hero and the portrait) ───────────────── */

function drawHead(
  p: Painter,
  cx: number,
  top: number,
  animal: AnimalKind,
  paletteId: PaletteId,
  dir: HeroDir,
  s = 1,
) {
  const fur = FUR[animal];
  const pal = paletteById(paletteId);
  const u = (n: number) => Math.round(n * s);
  const px = (x: number, y: number, c: string) => p.rect(cx + u(x), top + u(y), Math.max(1, u(1)), Math.max(1, u(1)), c);
  const box = (x: number, y: number, w: number, h: number, c: string) =>
    p.rect(cx + u(x), top + u(y), Math.max(1, u(w)), Math.max(1, u(h)), c);

  /* ── ears, drawn behind the head so the skull hides their base ── */
  if (animal === 'bunny') {
    const bunnyEar = (bx: number, lean: number) => {
      for (let y = -11; y <= 4; y += 1) {
        const shift = Math.round(lean * Math.max(0, -y) * 0.3);
        const taper = y < -9 ? 1 : 0;
        box(bx + shift - 3 + taper, y, 6 - taper * 2, 1, C.ink);
        box(bx + shift - 2 + taper, y, 4 - taper * 2, 1, y < -8 ? fur.light : fur.base);
        if (y > -10 && y < -1) {
          box(bx + shift - 1 + taper, y, 2 - taper, 1, fur.inner);
        }
      }
    };
    bunnyEar(-4, 1);
    bunnyEar(4, -1);
  } else if (animal === 'cat') {
    const catEar = (dirSign: number) => {
      for (let y = -6; y <= 3; y += 1) {
        const w = 5 - Math.max(0, y + 6) * 0.55;
        const base = dirSign * -(Math.floor(w / 2));
        box(base + (dirSign < 0 ? 0 : -Math.ceil(w) + 1), y, Math.ceil(w), 1, C.ink);
        if (y > -5) {
          box(base + (dirSign < 0 ? 1 : -Math.ceil(w) + 2), y, Math.max(1, Math.ceil(w) - 2), 1, fur.base);
          if (y > -3 && y < 1) px(base + (dirSign < 0 ? 2 : -Math.ceil(w) + 3), y, fur.inner);
        }
      }
    };
    catEar(-1);
    catEar(1);
  } else {
    const foxEar = (dirSign: number) => {
      for (let y = -8; y <= 3; y += 1) {
        const w = 6 - Math.max(0, y + 8) * 0.5;
        const base = dirSign * -(Math.floor(w / 2));
        box(base + (dirSign < 0 ? 0 : -Math.ceil(w) + 1), y, Math.ceil(w), 1, C.ink);
        if (y > -7) {
          const inner = Math.max(1, Math.ceil(w) - 2);
          box(base + (dirSign < 0 ? 1 : -Math.ceil(w) + 2), y, inner, 1, y < -4 ? (fur.tip ?? C.ink) : fur.base);
          if (y > -2) px(base + (dirSign < 0 ? 2 : -Math.ceil(w) + 3), y, fur.inner);
        }
      }
    };
    foxEar(-1);
    foxEar(1);
  }

  /* ── head: a soft egg ── */
  p.ellipse(cx, top + u(9), u(8.6), u(9.2), C.ink);
  p.ellipse(cx, top + u(9), u(7.7), u(8.2), fur.base);
  p.ellipse(cx - u(2), top + u(7), u(5), u(5.4), fur.light);
  p.ellipse(cx + u(3.6), top + u(12), u(3.4), u(3.8), fur.shade);
  /* cheek fluff */
  if (animal !== 'cat') {
    box(-9, 8, 2, 3, C.ink);
    box(-9, 8, 1, 2, fur.base);
    box(8, 8, 2, 3, C.ink);
    box(9, 8, 1, 2, fur.base);
  }

  if (dir === 'up') {
    /* back of the head: a fur swirl, no face */
    box(-5, 4, 10, 3, fur.shade);
    box(-4, 5, 7, 1, fur.light);
    box(-2, 8, 5, 2, fur.base);
    if (animal === 'fox') {
      box(-7, 13, 14, 2, pal.cloth);
      box(-7, 13, 1, 4, pal.cloth);
      box(6, 13, 1, 4, pal.cloth);
    }
    return;
  }

  /* ── face ── */
  const eyeY = 7;
  if (dir === 'right') {
    /* one eye, seen from the side */
    box(2, eyeY, 3, 3, C.ink);
    px(2, eyeY, '#FFFDF6');
    box(1, eyeY + 4, 2, 1, '#EFA9A9');
    px(5, eyeY + 4, C.inkSoft);
    px(6, eyeY + 5, C.inkSoft);
  } else {
    /* eyes: 3x3 with a glint */
    box(-6, eyeY, 3, 3, C.ink);
    box(3, eyeY, 3, 3, C.ink);
    px(-6, eyeY, '#FFFDF6');
    px(3, eyeY, '#FFFDF6');
    /* brows */
    box(-6, eyeY - 2, 2, 1, fur.shade);
    box(4, eyeY - 2, 2, 1, fur.shade);
    /* blush */
    box(-8, eyeY + 4, 2, 1, '#EFA9A9');
    box(6, eyeY + 4, 2, 1, '#EFA9A9');
    /* nose */
    px(-1, eyeY + 2, fur.shade);
    px(0, eyeY + 2, fur.shade);
    /* a small smile */
    px(-2, eyeY + 4, C.inkSoft);
    px(-1, eyeY + 5, C.inkSoft);
    px(0, eyeY + 5, C.inkSoft);
    px(1, eyeY + 4, C.inkSoft);
    if (animal === 'cat') {
      px(-9, eyeY + 4, C.inkSoft);
      px(-8, eyeY + 5, C.inkSoft);
      px(8, eyeY + 4, C.inkSoft);
      px(7, eyeY + 5, C.inkSoft);
    }
  }

  /* ── accessories, one per animal ── */
  if (animal === 'bunny') {
    box(-8, -9, 5, 3, C.ink);
    box(-7, -9, 3, 2, pal.cloth);
    px(-6, -10, pal.body);
    px(-5, -10, pal.cloth);
  } else if (animal === 'cat') {
    box(-7, 16, 14, 2, pal.cloth);
    box(-7, 16, 14, 1, pal.light);
    px(-1, 16, C.gold);
  } else {
    box(-7, 16, 14, 3, pal.cloth);
    box(-8, 17, 2, 5, pal.cloth);
    box(-7, 19, 2, 2, pal.shade);
  }
}

/* ── full body ────────────────────────────────────────────────── */

function drawBody(p: Painter, paletteId: PaletteId, animal: AnimalKind, dir: HeroDir, frame: HeroFrame) {
  const pal = paletteById(paletteId);
  const fur = FUR[animal];
  const walking = frame === 'walk0' || frame === 'walk1';
  const bob = frame === 'idle1' ? -1 : 0;
  const legLift = frame === 'walk1' ? 1 : 0;

  const box = (x: number, y: number, w: number, h: number, c: string) => p.rect(x, y, w, h, c);

  if (frame === 'sit') {
    box(7, 40, 18, 3, C.ink);
    box(8, 40, 16, 2, pal.shade);
    box(9, 37, 5, 5, C.ink);
    box(10, 37, 3, 4, pal.body);
    box(18, 37, 5, 5, C.ink);
    box(19, 37, 3, 4, pal.body);
    for (let y = 27; y <= 40; y += 1) {
      const w = y < 30 ? 12 : y < 37 ? 15 : 18;
      const x = 16 - Math.floor(w / 2);
      p.rect(x - 1, y, w + 2, 1, C.ink);
      p.rect(x, y, w, 1, y > 37 ? pal.shade : pal.body);
      if (y > 29 && y < 37) p.rect(x + w - 3, y, 2, 1, pal.shade);
    }
    box(10, 27, 12, 2, pal.cloth);
    box(15, 29, 2, 8, pal.cloth);
    box(13, 33, 2, 2, C.gold);
    box(9, 36, 3, 2, fur.base);
    box(20, 36, 3, 2, fur.base);
    drawHead(p, 16, 9, animal, paletteId, 'down');
    return;
  }

  /* ── boots ── */
  box(9, 37 - legLift, 5, 7, C.ink);
  box(10, 38 - legLift, 3, 5, pal.shade);
  box(10, 42 - legLift, 4, 2, C.woodDark);
  box(10, 42 - legLift, 2, 1, C.wood1);
  box(18, 37 + legLift, 5, 7, C.ink);
  box(19, 38 + legLift, 3, 5, pal.shade);
  box(19, 42 + legLift, 4, 2, C.woodDark);
  box(19, 42 + legLift, 2, 1, C.wood1);

  /* ── dress ── */
  const tTop = 23 + bob;
  for (let y = 0; y < 15; y += 1) {
    const rowY = tTop + y;
    const w = y < 2 ? 11 : y < 4 ? 13 : y < 10 ? 15 : y < 13 ? 17 : 15;
    const x = 16 - Math.floor(w / 2);
    p.rect(x - 1, rowY, w + 2, 1, C.ink);
    p.rect(x, rowY, w, 1, y > 11 ? pal.shade : pal.body);
    if (y < 2) p.rect(x + 1, rowY, w - 2, 1, pal.light);
    else if (y < 12) {
      p.rect(x + w - 2, rowY, 1, 1, pal.shade);
      p.rect(x + 1, rowY, 1, 1, pal.light);
    }
  }
  /* collar: a small cream V */
  box(13, tTop, 2, 2, pal.cloth);
  box(17, tTop, 2, 2, pal.cloth);
  box(15, tTop + 1, 2, 1, pal.cloth);
  box(14, tTop + 2, 4, 1, pal.light);
  /* buttons */
  box(15, tTop + 4, 2, 1, C.gold);
  box(15, tTop + 7, 2, 1, C.goldLight);
  /* sleeve cuffs */
  box(8, tTop + 8, 3, 2, pal.cloth);
  box(21, tTop + 8, 3, 2, pal.cloth);

  /* ── arms ── */
  const armY = tTop + 3 + (walking ? legLift : 0);
  box(7, armY, 4, 8, C.ink);
  box(8, armY + 1, 2, 6, pal.body);
  box(8, armY + 6, 2, 1, pal.shade);
  box(8, armY + 6, 2, 1, fur.base);
  box(21, armY, 4, 8, C.ink);
  box(22, armY + 1, 2, 6, pal.shade);
  box(22, armY + 6, 2, 1, fur.base);

  drawHead(p, 16, 7 + bob, animal, paletteId, dir);
}

/* ── textures ─────────────────────────────────────────────────── */

export function heroTexture(scene: Phaser.Scene, look: AvatarLook, dir: HeroDir, frame: HeroFrame): string {
  const key = `hero_${look.animal}_${look.palette}_${dir}_${frame}`;
  return ensureTexture(
    scene,
    key,
    W,
    H,
    (p) => {
      if (dir === 'right') {
        /* right-facing is drawn as down then mirrored at draw time; here we
           make a true side view by drawing the head turned */
        drawBody(p, look.palette, look.animal, 'right', frame);
      } else {
        drawBody(p, look.palette, look.animal, dir, frame);
      }
    },
    41,
  );
}

export const HERO_W = W;
export const HERO_H = H;

/** Big friendly portrait for wardrobe, chat and the welcome card. */
export function paintPortrait(p: Painter, look: AvatarLook) {
  const pal = paletteById(look.palette);
  /* soft rounded backdrop */
  p.circle(36, 36, 34, 'rgba(35,30,48,0.35)');
  p.circle(36, 36, 32, pal.light);
  p.circle(36, 36, 30, pal.body);
  p.ellipse(36, 56, 26, 12, pal.shade);
  /* shoulders */
  p.rect(14, 52, 44, 20, C.ink);
  p.rect(16, 53, 40, 18, pal.body);
  p.rect(16, 53, 40, 3, pal.light);
  p.rect(32, 53, 8, 18, pal.cloth);
  drawHead(p, 36, 15, look.animal, look.palette, 'down', 2.2);
  /* gentle vignette */
  for (let i = 0; i < 6; i += 1) {
    p.ctx.strokeStyle = `rgba(35,30,48,${0.05 + i * 0.01})`;
    p.ctx.lineWidth = 1;
    p.ctx.beginPath();
    p.ctx.arc(36, 36, 33 - i, 0, Math.PI * 2);
    p.ctx.stroke();
  }
}

export function portraitTexture(scene: Phaser.Scene, look: AvatarLook): string {
  const key = `portrait_${look.animal}_${look.palette}`;
  return ensureTexture(scene, key, 72, 72, (p) => paintPortrait(p, look), 43);
}

/* ── pets ─────────────────────────────────────────────────────── */

export function petTexture(scene: Phaser.Scene, species: PetSpecies, frame: 0 | 1): string {
  const key = `pet_${species}_${frame}`;
  return ensureTexture(
    scene,
    key,
    30,
    24,
    (p) => {
      const up = frame === 0 ? 0 : 1;
      if (species === 'shiba') {
        p.ellipse(15, 21, 11, 2, 'rgba(40,32,30,0.2)');
        /* tail */
        p.ellipse(24, 12 - up, 4, 4, C.ink);
        p.ellipse(24, 12 - up, 3, 3, '#D9A15B');
        /* body */
        p.ellipse(13, 15 - up, 9, 6, C.ink);
        p.ellipse(13, 15 - up, 8, 5, '#D9A15B');
        p.ellipse(12, 13 - up, 5, 3, '#EFC083');
        /* legs */
        p.rect(7, 18 - up, 3, 4, C.ink);
        p.rect(8, 18 - up, 2, 3, '#C68F4B');
        p.rect(16, 18 - up, 3, 4, C.ink);
        p.rect(17, 18 - up, 2, 3, '#C68F4B');
        /* head */
        p.ellipse(8, 9 - up, 7, 6, C.ink);
        p.ellipse(8, 9 - up, 6, 5, '#EFC083');
        p.rect(2, 4 - up, 4, 4, C.ink);
        p.rect(3, 4 - up, 3, 3, '#D9A15B');
        p.rect(10, 3 - up, 4, 5, C.ink);
        p.rect(11, 4 - up, 2, 3, '#D9A15B');
        p.rect(1, 10 - up, 3, 3, '#FFF3E0');
        p.px(5, 9 - up, C.ink);
        p.px(6, 9 - up, '#FFFFFF');
        p.px(2, 11 - up, C.ink);
        p.rect(9, 12 - up, 2, 1, '#C68F4B');
      } else if (species === 'frog') {
        p.ellipse(15, 22, 10, 2, 'rgba(40,32,30,0.2)');
        /* body */
        p.ellipse(15, 16 - up, 10, 6, C.ink);
        p.ellipse(15, 16 - up, 9, 5, '#8FB87A');
        p.ellipse(13, 14 - up, 5, 3, '#A9CC93');
        p.ellipse(19, 18 - up, 4, 3, '#6E9960');
        /* legs */
        p.ellipse(7, 19 - up, 4, 2, C.ink);
        p.ellipse(7, 18 - up, 3, 2, '#8FB87A');
        p.ellipse(23, 19 - up, 4, 2, C.ink);
        p.ellipse(23, 18 - up, 3, 2, '#8FB87A');
        /* eye bumps */
        p.ellipse(11, 9 - up, 4, 4, C.ink);
        p.ellipse(19, 9 - up, 4, 4, C.ink);
        p.circle(11, 9 - up, 3, '#8FB87A');
        p.circle(19, 9 - up, 3, '#8FB87A');
        p.circle(11, 9 - up, 2, '#FFF6E8');
        p.circle(19, 9 - up, 2, '#FFF6E8');
        p.px(11, 9 - up, C.ink);
        p.px(19, 9 - up, C.ink);
        /* smile */
        p.rect(13, 14 - up, 4, 1, '#5E8A50');
        p.px(12, 13 - up, '#5E8A50');
        p.px(17, 13 - up, '#5E8A50');
        /* spots */
        p.px(10, 17 - up, '#6E9960');
        p.px(21, 15 - up, '#6E9960');
      } else {
        /* spirit cat: pale, floating, glowing */
        for (let r = 16; r > 0; r -= 2) {
          p.ctx.fillStyle = `rgba(201,182,228,${0.05 * (1 - r / 16)})`;
          p.ctx.beginPath();
          p.ctx.arc(15, 13 - up, r, 0, Math.PI * 2);
          p.ctx.fill();
        }
        p.ellipse(15, 22, 8, 2, 'rgba(201,182,228,0.25)');
        p.ellipse(15, 15 - up, 9, 6, C.ink);
        p.ellipse(15, 15 - up, 8, 5, '#D9CBEE');
        p.ellipse(13, 13 - up, 5, 3, '#EFE6FA');
        p.rect(8, 3 - up, 4, 6, C.ink);
        p.rect(9, 4 - up, 2, 4, '#D9CBEE');
        p.rect(17, 3 - up, 4, 6, C.ink);
        p.rect(18, 4 - up, 2, 4, '#D9CBEE');
        p.ellipse(10, 11 - up, 6, 5, C.ink);
        p.ellipse(10, 11 - up, 5, 4, '#E4D8F5');
        p.px(8, 10 - up, C.ink);
        p.px(11, 10 - up, C.ink);
        p.px(8, 10 - up, '#FFFFFF');
        p.px(11, 10 - up, '#FFFFFF');
        p.rect(9, 13 - up, 2, 1, C.inkSoft);
        /* wispy tail */
        p.ellipse(24, 14 - up, 5, 3, '#E4D8F5');
        p.ellipse(26, 10 - up, 3, 3, '#EFE6FA');
        p.px(28, 8 - up, '#FFFFFF');
      }
    },
    47,
  );
}

/** A flat in-world name tag plate (used under remote players). */
export function nameTagTexture(scene: Phaser.Scene, key: string, w: number, h: number, bg = 'rgba(35,30,48,0.82)') {
  return ensureTexture(scene, key, w, h, (p) => {
    p.rect(0, 0, w, h, bg);
    p.rect(0, 0, w, 1, 'rgba(250,243,224,0.25)');
    p.rect(0, h - 1, w, 1, 'rgba(35,30,48,0.6)');
  });
}
