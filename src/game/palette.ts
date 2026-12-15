/**
 * Drift Valley palette — every colour used by the procedural pixel art.
 * Warm, low-contrast and slightly dusty, the way a lofi town looks at 4pm.
 */

export const C = {
  /* outlines & ink */
  ink: '#3B2D2A',
  inkSoft: '#4A3A34',
  inkDeep: '#2A201E',

  /* grass */
  grass0: '#6B8A5E',
  grass1: '#7A9A6A',
  grass2: '#88A876',
  grass3: '#97B683',
  grass4: '#A9C590',
  grassTip: '#C0D6A4',
  grassDark: '#5A7750',

  /* path / dirt */
  dirt0: '#A98A63',
  dirt1: '#B99A72',
  dirt2: '#C9AA81',
  dirt3: '#D7BA92',
  dirtDark: '#8E7150',

  /* stone / plaza */
  stone0: '#A79E93',
  stone1: '#B9B0A4',
  stone2: '#C8C0B4',
  stone3: '#D8D1C5',
  stoneDark: '#8B8379',

  /* sand */
  sand0: '#D0BE93',
  sand1: '#DDCDA6',
  sand2: '#E9DCBA',
  sandDark: '#B7A47B',

  /* water */
  water0: '#2F5A6B',
  water1: '#3C7280',
  water2: '#4C8B93',
  water3: '#66A8A6',
  water4: '#8FCBC0',
  foam: '#C6E7DA',

  /* wood */
  wood0: '#6B4A36',
  wood1: '#7C5842',
  wood2: '#8E6749',
  wood3: '#A67C57',
  wood4: '#BE9469',
  woodDark: '#523729',

  /* foliage */
  leaf0: '#3F6444',
  leaf1: '#4C7550',
  leaf2: '#5C8859',
  leaf3: '#6F9C66',
  leaf4: '#86B378',
  leaf5: '#A4C98E',

  /* blossom / flowers */
  blossom: '#EFC8D6',
  blossom2: '#E3A9BF',
  petal: '#FFF6F0',
  petalY: '#F4DC9C',
  petalP: '#D9A7C7',

  /* buildings */
  brick0: '#8E5A4A',
  brick1: '#A56C58',
  brick2: '#B87F66',
  roof0: '#8A4B45',
  roof1: '#A45F55',
  roof2: '#BC7664',
  roofDark: '#6E3A36',
  wall0: '#EADFC6',
  wall1: '#F3EAD6',
  wall2: '#DDD0B4',
  wallShadow: '#C8B996',

  /* ui pantone (matches tailwind) */
  cream: '#FAF3E0',
  creamDeep: '#F0E4C9',
  sage: '#8FA893',
  sageLight: '#A8C0A9',
  sageDeep: '#6C8873',
  sageDark: '#4E6A55',
  dusk: '#231E30',
  duskSoft: '#2F2A3F',
  duskMist: '#3A3350',
  duskDeep: '#191524',
  wood: '#5C4033',
  gold: '#E8B44B',
  goldLight: '#F6D68C',
  star: '#C9B6E4',
  starLight: '#E4D8F5',
  rose: '#E2A0A0',

  /* light */
  sun: '#FFE9B8',
  sunWarm: '#FFC98F',
  duskSky: '#3A3350',
  lamp: '#FFD98E',
  lantern: '#FFC9A0',
  fire: '#F08A4B',
  fireCore: '#FFD98E',

  shadow: 'rgba(40,32,30,0.28)',
  shadowSoft: 'rgba(40,32,30,0.16)',
} as const;

export const px = (n: number) => `${n}px`;

/** Tiny deterministic RNG so the valley looks the same every load. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
