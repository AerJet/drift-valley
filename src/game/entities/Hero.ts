import Phaser from 'phaser';
import type { AvatarLook, Facing } from '../../types/game';
import { heroTexture, HERO_H, type HeroDir, type HeroFrame } from '../art/characters';
import { shadowTexture } from '../art/painter';

/**
 * A valley dweller. Handles its own 8-direction sprite state, the little
 * idle bob, foot shadow and (for remote players) a name plate.
 */
export class Hero extends Phaser.Physics.Arcade.Sprite {
  look: AvatarLook;
  dir: HeroDir = 'down';
  frameName: HeroFrame = 'idle0';
  readonly shadow: Phaser.GameObjects.Image;
  private label?: Phaser.GameObjects.Text;
  private bobTimer = 0;
  private walkTimer = 0;
  private walking = false;
  private sittingNow = false;
  private bubble?: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, x: number, y: number, look: AvatarLook, name?: string) {
    super(scene, x, y, heroTexture(scene, look, 'down', 'idle0'));
    this.look = look;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.setDepth(y);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(12, 7);
    body.setOffset(10, HERO_H - 9);
    body.setCollideWorldBounds(true);
    /* foot-only circular hitbox so you can tuck behind trees and benches */
    body.isCircle = true;
    body.setCircle(5, 11, HERO_H - 11);

    this.shadow = scene.add
      .image(x, y - 1, shadowTexture(scene))
      .setOrigin(0.5, 0.5)
      .setAlpha(0.9);
    this.shadow.setDisplaySize(24, 10);
    this.shadow.setDepth(y - 1);

    if (name) {
      this.label = scene.add
        .text(x, y - HERO_H - 8, name, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '9px',
          color: '#FAF3E0',
          backgroundColor: 'rgba(35,30,48,0.78)',
          padding: { left: 5, right: 5, top: 3, bottom: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(9000)
        .setAlpha(0.95);
    }
  }

  setLook(look: AvatarLook) {
    this.look = look;
    this.refreshTexture();
  }

  setSitting(sitting: boolean) {
    if (this.sittingNow === sitting) return;
    this.sittingNow = sitting;
    if (sitting) {
      this.frameName = 'sit';
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    } else {
      this.frameName = 'idle0';
    }
    this.refreshTexture();
  }

  get sitting() {
    return this.sittingNow;
  }

  faceTowards(dir: HeroDir) {
    if (this.dir === dir) return;
    this.dir = dir;
    this.refreshTexture();
  }

  private refreshTexture() {
    const frame: HeroFrame = this.sittingNow ? 'sit' : this.frameName;
    const tex = heroTexture(this.scene, this.look, this.dir, frame);
    this.setTexture(tex);
    this.setFlipX(this.dir === 'right' && this.flipForRight());
  }

  private flipForRight() {
    /* the right sheet is drawn facing right, so no mirror is needed */
    return false;
  }

  /* ── per-frame ── */

  tickFrames(delta: number) {
    if (this.sittingNow) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    const speed = body.velocity.length();
    this.walking = speed > 6;

    if (this.walking) {
      this.walkTimer += delta;
      const step = 140;
      if (this.walkTimer > step) {
        this.walkTimer -= step;
        this.frameName = this.frameName === 'walk0' ? 'walk1' : 'walk0';
        this.refreshTexture();
      }
      this.bobTimer = 0;
    } else {
      this.bobTimer += delta;
      if (this.bobTimer > 460) {
        this.bobTimer = 0;
        this.frameName = this.frameName === 'idle1' ? 'idle0' : 'idle1';
        this.refreshTexture();
      }
      this.walkTimer = 0;
    }

    /* facing follows the dominant velocity axis, with a dead zone */
    if (speed > 6) {
      const vx = body.velocity.x;
      const vy = body.velocity.y;
      if (Math.abs(vx) > Math.abs(vy) * 1.15) {
        this.faceTowards('right');
        this.setFlipX(vx < 0);
      } else {
        this.faceTowards(vy < 0 ? 'up' : 'down');
        this.setFlipX(false);
      }
    }

    this.setDepth(this.y);
    this.shadow.setPosition(this.x, this.y - 1);
    this.shadow.setDepth(this.y - 1);
    this.shadow.setAlpha(this.sittingNow ? 0.55 : 0.9);
    if (this.label) {
      this.label.setPosition(this.x, this.y - HERO_H - 6);
      this.label.setDepth(9000);
    }
    if (this.bubble) {
      this.bubble.setPosition(this.x, this.y - HERO_H - (this.label ? 26 : 6));
      this.bubble.setDepth(9001);
    }
  }

  say(text: string, hold = 3200) {
    if (this.bubble) this.bubble.destroy();
    const bubble = this.scene.add
      .text(this.x, this.y - HERO_H - 26, text, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: '600',
        color: '#3B2D2A',
        backgroundColor: '#FAF3E0',
        padding: { left: 8, right: 8, top: 5, bottom: 5 },
        wordWrap: { width: 170 },
      })
      .setOrigin(0.5, 1)
      .setDepth(9001);
    this.bubble = bubble;
    this.scene.tweens.add({
      targets: bubble,
      y: bubble.y - 6,
      duration: 240,
      ease: 'Back.easeOut',
    });
    this.scene.time.delayedCall(hold, () => {
      this.scene.tweens.add({
        targets: bubble,
        alpha: 0,
        y: bubble.y - 6,
        duration: 280,
        onComplete: () => bubble.destroy(),
      });
    });
  }

  destroy() {
    this.shadow.destroy();
    this.label?.destroy();
    this.bubble?.destroy();
    super.destroy();
  }
}

export const facingToDir = (f: Facing): HeroDir => (f === 'left' || f === 'right' ? 'right' : f);
