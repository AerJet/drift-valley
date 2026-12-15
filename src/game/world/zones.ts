/**
 * Zone layouts — the declarative map of Drift Valley.
 * A zone is a ground texture, a list of decorated props (with y depth),
 * collider rects, interactables and spawn points. Adding a zone is data,
 * not engine work.
 */
import type { Interactable, Rect, SpawnPoint, Zone, ZoneId } from '../../types/game';

export interface Decor {
  key: string;
  x: number;
  y: number;
  /** width of the ground shadow in px, 0 = none */
  shadow?: number;
  flip?: boolean;
  scale?: number;
  alpha?: number;
  /** extra depth offset for props that should sit above the player */
  depthBias?: number;
  /** gentle idle sway (trees, flowers) */
  sway?: number;
}

export interface ZoneLayout {
  def: Zone;
  ground:
    | { mode: 'grass' | 'sand' | 'plaza' }
    | { mode: 'floor'; wallHeight: number };
  paths?: Rect[];
  plaza?: Rect;
  water?: Rect;
  decor: Decor[];
  /** drawn above every player (string lights, canopy edges) */
  overlay?: Decor[];
  /** walkable bounds */
  bounds: Rect;
}

const collider = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

/* ── Town Square ──────────────────────────────────────────────── */

const TOWN_W = 1400;
const TOWN_H = 940;

const townDoors: Interactable[] = [
  {
    id: 'door-cafe',
    kind: 'door',
    pos: { x: 233, y: 224 },
    stand: { x: 233, y: 268 },
    label: 'Valley Cafe',
    to: 'cafe',
    note: 'Warm bread, warmer lamps.',
  },
  {
    id: 'door-library',
    kind: 'door',
    pos: { x: 1303, y: 224 },
    stand: { x: 1303, y: 268 },
    label: 'Old Library',
    to: 'library',
    note: 'The shelves go higher than the roof looks.',
  },
  {
    id: 'door-cottage',
    kind: 'door',
    pos: { x: 208, y: 662 },
    stand: { x: 208, y: 720 },
    label: 'Your Cottage',
    to: 'cottage',
    note: 'Yours, exactly as you left it.',
  },
  {
    id: 'door-pier',
    kind: 'door',
    pos: { x: 700, y: 892 },
    stand: { x: 700, y: 856 },
    label: 'Riverside Pier',
    to: 'pier',
    note: 'Follow the water down.',
  },
];

const townInteractables: Interactable[] = [
  {
    id: 'desk-town-1',
    kind: 'desk',
    pos: { x: 620, y: 400 },
    stand: { x: 620, y: 424 },
    label: 'Plaza Study Desk',
    note: 'A quiet desk under the lanterns.',
  },
  {
    id: 'desk-town-2',
    kind: 'desk',
    pos: { x: 820, y: 400 },
    stand: { x: 820, y: 424 },
    label: 'Plaza Study Desk',
    note: 'Someone left a pencil.',
  },
  {
    id: 'bench-town-1',
    kind: 'bench',
    pos: { x: 545, y: 468 },
    stand: { x: 545, y: 492 },
    label: 'Plaza Benches',
    note: 'Sit a while. The timer keeps going.',
  },
  {
    id: 'shrine-town',
    kind: 'shrine',
    pos: { x: 700, y: 258 },
    stand: { x: 700, y: 300 },
    label: 'Valley Shrine',
    note: 'Everyone’s focus gathers here.',
  },
  {
    id: 'campfire-town',
    kind: 'campfire',
    pos: { x: 1000, y: 560 },
    stand: { x: 1000, y: 588 },
    label: 'Town Campfire',
    note: 'Crackle. Someone is playing a soft guitar.',
  },
];

const townDecor: Decor[] = [
  /* buildings */
  { key: 'cafe', x: 176, y: 250, shadow: 120 },
  { key: 'library', x: 1240, y: 250, shadow: 110 },
  { key: 'cottage', x: 200, y: 700, shadow: 96 },
  { key: 'shrine', x: 700, y: 258, shadow: 70 },

  /* the square */
  { key: 'stall', x: 566, y: 330, shadow: 34 },
  { key: 'stall', x: 838, y: 332, shadow: 34, flip: true },
  { key: 'bench', x: 545, y: 492, shadow: 22 },
  { key: 'bench', x: 862, y: 492, shadow: 22, flip: true },
  { key: 'study_desk', x: 620, y: 424, shadow: 26 },
  { key: 'study_desk', x: 820, y: 424, shadow: 26 },
  { key: 'signpost', x: 762, y: 560, shadow: 14 },
  { key: 'lamp_post', x: 512, y: 292, shadow: 10 },
  { key: 'lamp_post', x: 892, y: 292, shadow: 10 },
  { key: 'lamp_post', x: 512, y: 528, shadow: 10 },
  { key: 'lamp_post', x: 892, y: 528, shadow: 10 },
  { key: 'campfire', x: 1000, y: 588, shadow: 0 },
  { key: 'flower_patch', x: 1050, y: 610 },
  { key: 'flower_patch', x: 950, y: 622 },
  { key: 'bush', x: 470, y: 292, shadow: 20 },
  { key: 'bush', x: 930, y: 380, shadow: 20 },
  { key: 'rock', x: 1090, y: 700, shadow: 20 },
  { key: 'mushroom', x: 380, y: 470 },
  { key: 'mushroom', x: 1010, y: 470 },
  { key: 'flower_patch', x: 400, y: 520 },
  { key: 'flower_patch', x: 470, y: 560 },
  { key: 'flower_patch', x: 640, y: 470 },
  { key: 'flower_patch', x: 980, y: 690 },
  { key: 'flower_patch', x: 330, y: 660 },
  { key: 'flower_patch', x: 1120, y: 470 },
  { key: 'rock', x: 470, y: 470, shadow: 14 },
  { key: 'rock', x: 1080, y: 620, shadow: 12 },
  { key: 'bush', x: 620, y: 690, shadow: 18 },
  { key: 'bush', x: 760, y: 760, shadow: 18 },
  { key: 'tree_blossom', x: 960, y: 560, shadow: 40, sway: 1 },
  { key: 'fence', x: 380, y: 250, flip: true },
  { key: 'fence', x: 430, y: 250, flip: true },
  { key: 'cattails', x: 300, y: 690 },
  { key: 'cattails', x: 330, y: 712 },

  /* trees frame the square */
  { key: 'tree_round', x: 366, y: 306, shadow: 44, sway: 1 },
  { key: 'tree_blossom', x: 300, y: 800, shadow: 46, sway: 1 },
  { key: 'tree_pine', x: 1020, y: 360, shadow: 34, sway: 0.6 },
  { key: 'tree_round', x: 1150, y: 760, shadow: 44, sway: 1 },
  { key: 'tree_blossom', x: 60, y: 470, shadow: 46, sway: 1 },
  { key: 'tree_pine', x: 1350, y: 520, shadow: 34, sway: 0.6 },
  { key: 'tree_round', x: 1340, y: 880, shadow: 44, sway: 1 },
  { key: 'tree_pine', x: 640, y: 120, shadow: 34, sway: 0.6 },
  { key: 'tree_pine', x: 800, y: 110, shadow: 34, sway: 0.6 },
  { key: 'bush', x: 430, y: 250, shadow: 20 },
  { key: 'bush', x: 980, y: 250, shadow: 20 },
  { key: 'bush', x: 560, y: 720, shadow: 20 },
  { key: 'bush', x: 880, y: 740, shadow: 20 },
  { key: 'fence', x: 480, y: 700 },
  { key: 'fence', x: 530, y: 700 },
  { key: 'fence', x: 900, y: 700, flip: true },
  { key: 'fence', x: 950, y: 700, flip: true },

  /* cafe terrace */
  { key: 'bench', x: 96, y: 300, shadow: 22 },
  { key: 'flower_patch', x: 62, y: 276 },
  { key: 'flower_patch', x: 300, y: 300 },
];

const townOverlay: Decor[] = [
  { key: 'string_lights', x: 700, y: 268 },
];

export const TOWN: ZoneLayout = {
  def: {
    id: 'town',
    name: 'Town Square',
    subtitle: 'Lanterns, stalls and the shrine at the top of the hill',
    interior: false,
    width: TOWN_W,
    height: TOWN_H,
    ground: 'grass',
    ambient: 'wind',
    spawn: { id: 'town-spawn', zone: 'town', pos: { x: 430, y: 344 }, label: 'Town Square' },
    doors: townDoors,
    interactables: townInteractables,
    colliders: [
      collider(60, 72, 232, 178),
      collider(1136, 72, 208, 178),
      collider(126, 564, 148, 136),
      collider(634, 114, 132, 146),
    ],
    defaultLighting: 'day',
  },
  ground: { mode: 'grass' },
  plaza: { x: 520, y: 300, w: 360, h: 220 },
  paths: [
    { x: 196, y: 274, w: 330, h: 62 },
    { x: 668, y: 500, w: 68, h: 356 },
    { x: 940, y: 274, w: 370, h: 62 },
    { x: 672, y: 246, w: 56, h: 62 },
    { x: 168, y: 700, w: 62, h: 150 },
    { x: 226, y: 786, w: 280, h: 54 },
  ],
  decor: townDecor,
  overlay: townOverlay,
  bounds: { x: 40, y: 60, w: TOWN_W - 80, h: TOWN_H - 100 },
};

/* ── Riverside Pier ───────────────────────────────────────────── */

const PIER_W = 1400;
const PIER_H = 900;

export const PIER: ZoneLayout = {
  def: {
    id: 'pier',
    name: 'Riverside Pier',
    subtitle: 'Where the valley drifts and the line goes quiet',
    interior: false,
    width: PIER_W,
    height: PIER_H,
    ground: 'sand',
    ambient: 'river',
    spawn: { id: 'pier-spawn', zone: 'pier', pos: { x: 700, y: 486 }, label: 'Riverside Pier' },
    doors: [
      {
        id: 'door-town-from-pier',
        kind: 'door',
        pos: { x: 700, y: 150 },
        stand: { x: 700, y: 196 },
        label: 'Back to Town Square',
        to: 'town',
      },
    ],
    interactables: [
      {
        id: 'fish-1',
        kind: 'fishing',
        pos: { x: 648, y: 512 },
        stand: { x: 648, y: 500 },
        label: 'Fishing Spot',
        note: 'Cast a line. Break-time only.',
      },
      {
        id: 'fish-2',
        kind: 'fishing',
        pos: { x: 752, y: 512 },
        stand: { x: 752, y: 500 },
        label: 'Fishing Spot',
        note: 'Something bright under the reeds.',
      },
      {
        id: 'bench-pier',
        kind: 'bench',
        pos: { x: 470, y: 420 },
        stand: { x: 470, y: 444 },
        label: 'Driftwood Bench',
        note: 'Sit with the water.',
      },
      {
        id: 'campfire-pier',
        kind: 'campfire',
        pos: { x: 1010, y: 400 },
        stand: { x: 1010, y: 428 },
        label: 'Shore Campfire',
        note: 'Someone left marshmallows.',
      },
    ],
    colliders: [
      /* the river is solid except for the deck corridor */
      collider(0, 470, 610, 430),
      collider(790, 470, PIER_W - 790, 430),
      collider(610, 528, 180, 372),
      collider(0, 0, PIER_W, 96),
    ],
    defaultLighting: 'sunset',
  },
  ground: { mode: 'grass' },
  water: { x: 0, y: 470, w: PIER_W, h: 430 },
  paths: [
    { x: 668, y: 170, w: 64, h: 240 },
    { x: 600, y: 404, w: 200, h: 70 },
  ],
  decor: [
    { key: 'pier', x: 700, y: 528, shadow: 0 },
    { key: 'boat', x: 1080, y: 660, shadow: 26 },
    { key: 'boat', x: 240, y: 640, shadow: 26, flip: true },
    { key: 'bench', x: 470, y: 444, shadow: 22 },
    { key: 'campfire', x: 1010, y: 428, shadow: 0 },
    { key: 'cattails', x: 520, y: 468 },
    { key: 'cattails', x: 560, y: 476 },
    { key: 'cattails', x: 864, y: 470 },
    { key: 'cattails', x: 900, y: 480 },
    { key: 'cattails', x: 120, y: 466 },
    { key: 'cattails', x: 1290, y: 468 },
    { key: 'lilypad', x: 780, y: 640 },
    { key: 'lilypad', x: 860, y: 700 },
    { key: 'lilypad', x: 320, y: 620 },
    { key: 'lilypad', x: 1150, y: 560 },
    { key: 'rock', x: 560, y: 380, shadow: 18 },
    { key: 'rock', x: 880, y: 360, shadow: 16 },
    { key: 'flower_patch', x: 380, y: 320 },
    { key: 'flower_patch', x: 980, y: 300 },
    { key: 'bush', x: 300, y: 260, shadow: 20 },
    { key: 'bush', x: 1120, y: 250, shadow: 20 },
    { key: 'tree_pine', x: 120, y: 300, shadow: 34, sway: 0.6 },
    { key: 'tree_pine', x: 1300, y: 300, shadow: 34, sway: 0.6 },
    { key: 'tree_round', x: 60, y: 190, shadow: 44, sway: 1 },
    { key: 'tree_blossom', x: 1350, y: 180, shadow: 46, sway: 1 },
    { key: 'signpost', x: 700, y: 176, shadow: 14 },
    { key: 'lamp_post', x: 600, y: 470, shadow: 10 },
    { key: 'lamp_post', x: 800, y: 470, shadow: 10 },
    { key: 'mushroom', x: 400, y: 400 },
    { key: 'mushroom', x: 1000, y: 340 },
    { key: 'fence', x: 200, y: 400 },
    { key: 'fence', x: 250, y: 400 },
    { key: 'fence', x: 1180, y: 400, flip: true },
    { key: 'fence', x: 1230, y: 400, flip: true },
  ],
  bounds: { x: 50, y: 110, w: PIER_W - 100, h: 330 },
};

/* ── Valley Cafe (interior) ───────────────────────────────────── */

export const CAFE: ZoneLayout = {
  def: {
    id: 'cafe',
    name: 'Valley Cafe',
    subtitle: 'Steam on the windows, a radio behind the counter',
    interior: true,
    width: 820,
    height: 400,
    ground: 'floor',
    ambient: 'cafe',
    spawn: { id: 'cafe-spawn', zone: 'cafe', pos: { x: 410, y: 340 }, label: 'Valley Cafe' },
    doors: [
      {
        id: 'door-town-from-cafe',
        kind: 'door',
        pos: { x: 410, y: 382 },
        stand: { x: 410, y: 356 },
        label: 'Out to Town Square',
        to: 'town',
      },
    ],
    interactables: [
      {
        id: 'cafe-desk-1',
        kind: 'desk',
        pos: { x: 210, y: 252 },
        stand: { x: 210, y: 274 },
        label: 'Cafe Corner Table',
        note: 'Best seat in the valley.',
      },
      {
        id: 'cafe-desk-2',
        kind: 'desk',
        pos: { x: 610, y: 252 },
        stand: { x: 610, y: 274 },
        label: 'Window Table',
        note: 'Rain runs down the glass here.',
      },
      {
        id: 'cafe-radio',
        kind: 'radio',
        pos: { x: 620, y: 154 },
        stand: { x: 620, y: 178 },
        label: 'Cafe Radio',
        note: 'The same lofi channel, all day.',
      },
      {
        id: 'cafe-fire',
        kind: 'campfire',
        pos: { x: 120, y: 158 },
        stand: { x: 120, y: 182 },
        label: 'Fireplace',
        note: 'Warm bricks and a slow crackle.',
      },
    ],
    colliders: [
      collider(0, 0, 820, 140),
      collider(0, 0, 40, 400),
      collider(780, 0, 40, 400),
    ],
    defaultLighting: 'sunset',
  },
  ground: { mode: 'floor', wallHeight: 130 },
  decor: [
    { key: 'fur_bookshelf', x: 70, y: 152, shadow: 20 },
    { key: 'fur_counter', x: 210, y: 150, shadow: 26 },
    { key: 'fur_counter', x: 332, y: 150, shadow: 26 },
    { key: 'fur_radio', x: 620, y: 156, shadow: 12 },
    { key: 'fur_lamp', x: 460, y: 150, shadow: 10 },
    { key: 'fur_plant', x: 760, y: 170, shadow: 10 },
    { key: 'fur_window', x: 170, y: 92 },
    { key: 'fur_window', x: 410, y: 86 },
    { key: 'fur_window', x: 650, y: 92 },
    { key: 'hearth', x: 120, y: 168, shadow: 0 },
    { key: 'fur_rug', x: 410, y: 300 },
    { key: 'fur_desk', x: 210, y: 274, shadow: 18 },
    { key: 'fur_chair', x: 210, y: 292, shadow: 8 },
    { key: 'fur_desk', x: 610, y: 274, shadow: 18 },
    { key: 'fur_chair', x: 610, y: 292, shadow: 8 },
    { key: 'fur_plant', x: 70, y: 250, shadow: 10 },
    { key: 'bench', x: 410, y: 340, shadow: 14 },
  ],
  bounds: { x: 50, y: 150, w: 720, h: 212 },
};

/* ── Old Library (interior) ───────────────────────────────────── */

export const LIBRARY: ZoneLayout = {
  def: {
    id: 'library',
    name: 'Old Library',
    subtitle: 'Dust, brass lamps and eleven thousand quiet pages',
    interior: true,
    width: 860,
    height: 420,
    ground: 'floor',
    ambient: 'library',
    spawn: { id: 'library-spawn', zone: 'library', pos: { x: 430, y: 356 }, label: 'Old Library' },
    doors: [
      {
        id: 'door-town-from-library',
        kind: 'door',
        pos: { x: 430, y: 400 },
        stand: { x: 430, y: 374 },
        label: 'Out to Town Square',
        to: 'town',
      },
    ],
    interactables: [
      {
        id: 'library-desk-1',
        kind: 'desk',
        pos: { x: 280, y: 274 },
        stand: { x: 280, y: 296 },
        label: 'Long Reading Table',
        note: 'Green glass lamps, no chatter.',
      },
      {
        id: 'library-desk-2',
        kind: 'desk',
        pos: { x: 580, y: 274 },
        stand: { x: 580, y: 296 },
        label: 'Long Reading Table',
        note: 'Someone underlined a whole page.',
      },
      {
        id: 'library-bench',
        kind: 'bench',
        pos: { x: 740, y: 330 },
        stand: { x: 740, y: 352 },
        label: 'Window Nook',
        note: 'Watch the valley while you think.',
      },
    ],
    colliders: [
      collider(0, 0, 860, 150),
      collider(0, 0, 40, 420),
      collider(820, 0, 40, 420),
    ],
    defaultLighting: 'day',
  },
  ground: { mode: 'floor', wallHeight: 140 },
  decor: [
    { key: 'fur_bookshelf', x: 110, y: 162, shadow: 20 },
    { key: 'fur_bookshelf', x: 186, y: 162, shadow: 20 },
    { key: 'fur_bookshelf', x: 262, y: 162, shadow: 20 },
    { key: 'fur_bookshelf', x: 640, y: 162, shadow: 20 },
    { key: 'fur_bookshelf', x: 716, y: 162, shadow: 20 },
    { key: 'fur_bookshelf', x: 792, y: 162, shadow: 20 },
    { key: 'fur_window', x: 430, y: 96 },
    { key: 'fur_rug', x: 430, y: 320 },
    { key: 'fur_desk', x: 280, y: 296, shadow: 18 },
    { key: 'fur_chair', x: 280, y: 314, shadow: 8 },
    { key: 'fur_desk', x: 580, y: 296, shadow: 18 },
    { key: 'fur_chair', x: 580, y: 314, shadow: 8 },
    { key: 'fur_lamp', x: 90, y: 250, shadow: 10 },
    { key: 'fur_lamp', x: 790, y: 250, shadow: 10 },
    { key: 'bench', x: 740, y: 352, shadow: 14 },
    { key: 'fur_plant', x: 70, y: 372, shadow: 10 },
    { key: 'fur_plant', x: 790, y: 390, shadow: 10 },
  ],
  bounds: { x: 50, y: 160, w: 760, h: 235 },
};

/* ── Your Cottage (interior, furniture driven by the store) ───── */

export const COTTAGE: ZoneLayout = {
  def: {
    id: 'cottage',
    name: 'Your Cottage',
    subtitle: 'One window, one desk, one very good chair',
    interior: true,
    width: 720,
    height: 400,
    ground: 'floor',
    ambient: 'cottage',
    spawn: { id: 'cottage-spawn', zone: 'cottage', pos: { x: 360, y: 340 }, label: 'Your Cottage' },
    doors: [
      {
        id: 'door-town-from-cottage',
        kind: 'door',
        pos: { x: 360, y: 384 },
        stand: { x: 360, y: 358 },
        label: 'Out to Town Square',
        to: 'town',
      },
    ],
    interactables: [],
    colliders: [
      collider(0, 0, 720, 138),
      collider(0, 0, 40, 400),
      collider(680, 0, 40, 400),
    ],
    defaultLighting: 'day',
  },
  ground: { mode: 'floor', wallHeight: 128 },
  decor: [
    { key: 'fur_window', x: 360, y: 88 },
    { key: 'fur_window', x: 540, y: 88 },
    { key: 'fur_rug', x: 360, y: 290 },
  ],
  bounds: { x: 50, y: 148, w: 620, h: 215 },
};

export const ZONES: Record<ZoneId, ZoneLayout> = {
  town: TOWN,
  pier: PIER,
  cafe: CAFE,
  library: LIBRARY,
  cottage: COTTAGE,
};

export const ZONE_LIST = Object.values(ZONES).map((z) => z.def);

export const zoneSpawn = (zone: ZoneId, spawnId?: string): SpawnPoint => {
  const layout = ZONES[zone];
  if (!spawnId) return layout.def.spawn;
  const door = layout.def.doors.find((d: Interactable) => d.id === spawnId);
  return door
    ? { id: door.id, zone, pos: door.stand, label: door.label }
    : layout.def.spawn;
};
