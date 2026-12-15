/**
 * Asset manifest. Drift Valley ships with fully procedural pixel art, so
 * it looks finished with an empty `public/assets/` folder. Drop real PNG
 * sheets in and Phaser picks them up; if a sheet is missing the scene
 * silently keeps the generated art.
 */
import Phaser from 'phaser';
import type { AssetManifest } from '../types/game';

export const ASSETS: AssetManifest = {
  valley_tiles: {
    key: 'valley_tiles',
    path: 'assets/valley_tiles.png',
    kind: 'spritesheet',
    frameWidth: 32,
    frameHeight: 32,
    note: 'Outdoor tileset: grass, dirt path, water, cobble. 32x32 grid.',
  },
  interior_tiles: {
    key: 'interior_tiles',
    path: 'assets/interior_tiles.png',
    kind: 'spritesheet',
    frameWidth: 32,
    frameHeight: 32,
    note: 'Interior floors, wallpaper, rugs. 32x32 grid.',
  },
  avatar_sheet: {
    key: 'avatar_sheet',
    path: 'assets/avatar_sheet.png',
    kind: 'spritesheet',
    frameWidth: 32,
    frameHeight: 46,
    note: 'Optional avatar override: 4 columns (down, up, left, right) x 5 rows (idle0, idle1, walk0, walk1, sit).',
  },
  pets_sheet: {
    key: 'pets_sheet',
    path: 'assets/pets_sheet.png',
    kind: 'spritesheet',
    frameWidth: 32,
    frameHeight: 24,
    note: 'Optional pet override: 3 rows (shiba, frog, spirit cat) x 2 frames.',
  },
};

export const EXTERNAL_SHEETS = Object.values(ASSETS);

/** Load any sheet that exists in public/assets; missing files are fine. */
export function loadExternalAssets(scene: Phaser.Scene) {
  EXTERNAL_SHEETS.forEach((entry) => {
    scene.load.spritesheet(entry.key, entry.path, {
      frameWidth: entry.frameWidth ?? 32,
      frameHeight: entry.frameHeight ?? 32,
      margin: entry.margin,
      spacing: entry.spacing,
    });
  });
  scene.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: { key?: string }) => {
    if (file?.key) console.info(`[drift-valley] no external sheet for "${file.key}" — using generated pixel art.`);
  });
}

/** True when the artist dropped a replacement avatar sheet in. */
export function hasAvatarSheet(scene: Phaser.Scene) {
  return scene.textures.exists(ASSETS.avatar_sheet.key);
}
