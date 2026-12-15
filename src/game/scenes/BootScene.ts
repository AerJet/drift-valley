import Phaser from 'phaser';
import { loadExternalAssets } from '../assets';
import { audio } from '../../services/audio';
import { useGameStore } from '../../store/useGameStore';

/**
 * Boot only loads optional external art, then hands over to the valley.
 * All textures the world needs are painted procedurally inside ValleyScene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  preload() {
    loadExternalAssets(this);
  }

  create() {
    this.scene.start('valley', { zone: useGameStore.getState().zone });
    /* the first click unlocks audio; this keeps a gesture listener alive */
    const unlock = () => {
      audio.unlock();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }
}
