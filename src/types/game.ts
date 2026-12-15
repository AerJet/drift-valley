/**
 * Drift Valley — shared integration contract.
 * ------------------------------------------------------------------
 * Every module (Phaser world, React HUD, Supabase services) speaks only
 * through these types. Change them here first; nothing else may invent
 * a shape.
 */

/* ── geometry ─────────────────────────────────────────────────── */

export interface Vec2 {
  x: number;
  y: number;
}

/** A rectangle in world (logical pixel) space, used for colliders. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/* ── avatar ───────────────────────────────────────────────────── */

export type AnimalKind = 'bunny' | 'cat' | 'fox';

export type PaletteId =
  | 'honey'
  | 'moss'
  | 'lavender'
  | 'peach'
  | 'cloud'
  | 'ink'
  | 'ember';

export type PetSpecies = 'shiba' | 'frog' | 'spiritCat';

/** The visual identity of a dweller: enough to draw them from scratch. */
export interface AvatarLook {
  animal: AnimalKind;
  palette: PaletteId;
  petId: PetSpecies | null;
}

export interface PaletteDef {
  id: PaletteId;
  name: string;
  /** main garment / fur accent */
  body: string;
  /** darker shade of `body` */
  shade: string;
  /** highlight */
  light: string;
  /** cloth / trim */
  cloth: string;
}

export const PALETTES: PaletteDef[] = [
  { id: 'honey', name: 'Honey', body: '#E8B44B', shade: '#C68F2E', light: '#F6D68C', cloth: '#FAF3E0' },
  { id: 'moss', name: 'Moss', body: '#8FA893', shade: '#6C8873', light: '#B6CBB6', cloth: '#F0E4C9' },
  { id: 'lavender', name: 'Lavender', body: '#C9B6E4', shade: '#A08CC4', light: '#E4D8F5', cloth: '#FAF3E0' },
  { id: 'peach', name: 'Peach', body: '#E2A0A0', shade: '#C07C7C', light: '#F5C9C9', cloth: '#F0E4C9' },
  { id: 'cloud', name: 'Cloud', body: '#DCE3EA', shade: '#AFBAC7', light: '#F4F7FA', cloth: '#8FA893' },
  { id: 'ink', name: 'Ink', body: '#4A4258', shade: '#33303F', light: '#6E6580', cloth: '#C9B6E4' },
  { id: 'ember', name: 'Ember', body: '#D97A4A', shade: '#B45C33', light: '#F0A47C', cloth: '#FAF3E0' },
];

export function paletteById(id: PaletteId): PaletteDef {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}

export const ANIMALS: { id: AnimalKind; name: string; blurb: string }[] = [
  { id: 'bunny', name: 'Bunny', blurb: 'Long ears, soft hops, always first to the picnic.' },
  { id: 'cat', name: 'Cat', blurb: 'Curled tails and quiet company on long study nights.' },
  { id: 'fox', name: 'Fox', blurb: 'A little mischief, a warm scarf, sharp at dawn.' },
];

/* ── pets ─────────────────────────────────────────────────────── */

export interface PetSpeciesDef {
  id: PetSpecies;
  name: string;
  blurb: string;
  accent: string;
}

export const PET_SPECIES: PetSpeciesDef[] = [
  { id: 'shiba', name: 'Shiba', blurb: 'Trots behind you. Sleeps through your Pomodoros.', accent: '#D9A15B' },
  { id: 'frog', name: 'River Frog', blurb: 'Blinks slowly. Brings the smell of rain.', accent: '#8FB87A' },
  { id: 'spiritCat', name: 'Spirit Cat', blurb: 'A soft ghost that glows near deep focus.', accent: '#C9B6E4' },
];

export interface Pet {
  id: string;
  species: PetSpecies;
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  /** true while it is trotting behind the player */
  following: boolean;
}

/* ── world ────────────────────────────────────────────────────── */

export type ZoneId = 'town' | 'cafe' | 'library' | 'pier' | 'cottage';

export interface SpawnPoint {
  id: string;
  zone: ZoneId;
  pos: Vec2;
  label: string;
}

export type InteractableKind =
  | 'desk'
  | 'bench'
  | 'fishing'
  | 'shrine'
  | 'door'
  | 'radio'
  | 'bed'
  | 'sign'
  | 'campfire';

export interface Interactable {
  id: string;
  kind: InteractableKind;
  pos: Vec2;
  /** where the player stands when using it */
  stand: Vec2;
  /** shown on hover / used in the prompt */
  label: string;
  /** zone this door leads to, for kind === 'door' */
  to?: ZoneId;
  /** one-line flavour text */
  note?: string;
}

export interface Zone {
  id: ZoneId;
  name: string;
  subtitle: string;
  /** interior zones share a tighter palette and no weather */
  interior: boolean;
  width: number;
  height: number;
  ground: 'grass' | 'plaza' | 'sand' | 'floor' | 'wood';
  ambient: string;
  spawn: SpawnPoint;
  doors: Interactable[];
  interactables: Interactable[];
  colliders: Rect[];
  /** lighting this zone prefers when entered (outdoor zones follow the clock) */
  defaultLighting: LightingMode;
}

export type LightingMode = 'day' | 'sunset' | 'rainyNight';

export const LIGHTING: Record<
  LightingMode,
  { label: string; tint: number; overlay: number; alpha: number; caption: string }
> = {
  day: { label: 'Day', tint: 0xffffff, overlay: 0xfff3d6, alpha: 0.12, caption: 'Morning light on the river' },
  sunset: { label: 'Sunset', tint: 0xffd9b0, overlay: 0xff9a5c, alpha: 0.26, caption: 'Golden hour, the valley slows down' },
  rainyNight: { label: 'Rainy Night', tint: 0x8fa0c8, overlay: 0x1b2136, alpha: 0.44, caption: 'Rain on the cafe roof' },
};

/* ── player ───────────────────────────────────────────────────── */

export type Facing = 'up' | 'down' | 'left' | 'right';

export interface Player {
  id: string;
  name: string;
  look: AvatarLook;
  zone: ZoneId;
  pos: Vec2;
  facing: Facing;
  moving: boolean;
  /** sitting at a desk / bench with a study badge overhead */
  sitting: boolean;
  focusing: boolean;
  level: number;
}

/**
 * A player that does not live in this browser tab. `pos` is the smoothed
 * render position; `target` is where the network says they are. The
 * renderer lerps pos -> target every frame and never snaps.
 */
export interface RemotePlayer extends Player {
  target: Vec2;
  lastSeen: number;
  /** client-generated tint seed, so two visitors look distinct */
  seed: number;
}

/* ── timer ────────────────────────────────────────────────────── */

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak' | 'custom';
export type TimerPhase = 'idle' | 'running' | 'paused' | 'complete';

export const TIMER_PRESETS: Record<Exclude<TimerMode, 'custom'>, number> = {
  focus: 25 * 60 * 1000,
  shortBreak: 5 * 60 * 1000,
  longBreak: 15 * 60 * 1000,
};

export interface TimerView {
  mode: TimerMode;
  phase: TimerPhase;
  remainingMs: number;
  durationMs: number;
  roundsCompleted: number;
  /** 'Solo' or 'Together' */
  together: boolean;
  /** 4-letter room code while `together` is on */
  togetherRoomCode: string;
  /** minutes that will be credited when this run completes */
  creditedMinutes: number;
}

/* ── productivity ─────────────────────────────────────────────── */

export interface Todo {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
  /** drawn as the "today" star item */
  starred?: boolean;
  /** focus minutes banked against this task */
  minutes?: number;
}

export interface Habit {
  id: string;
  text: string;
  /** consecutive days completed */
  streak: number;
  /** ISO date (yyyy-mm-dd) of the last completion */
  lastDone: string | null;
  /** last 7 days, oldest first */
  week: boolean[];
  icon: HabitIcon;
}

export type HabitIcon = 'leaf' | 'sun' | 'moon' | 'drop' | 'star' | 'book';

/* ── progression ──────────────────────────────────────────────── */

export interface ShardWallet {
  gold: number;
  star: number;
}

export interface FocusLevel {
  level: number;
  /** xp inside the current level */
  xp: number;
  /** xp needed for the next level */
  xpToNext: number;
}

export interface ShrineGoal {
  id: string;
  title: string;
  description: string;
  targetMinutes: number;
  progressMinutes: number;
  reward: string;
  /** set when the village finished it */
  unlocked: boolean;
}

/* ── cottage ──────────────────────────────────────────────────── */

export type FurnitureKind =
  | 'desk'
  | 'chair'
  | 'rug'
  | 'plant'
  | 'bookshelf'
  | 'lamp'
  | 'radio'
  | 'tv'
  | 'bed'
  | 'window';

export interface FurnitureItem {
  id: string;
  kind: FurnitureKind;
  name: string;
  zone: ZoneId;
  pos: Vec2;
  /** 0-3 quarter turns */
  rotation: number;
  palette: 'wood' | 'sage' | 'cream' | 'violet';
  /** only for radio / tv */
  stream?: string;
}

export const FURNITURE_CATALOG: Omit<FurnitureItem, 'id' | 'pos' | 'rotation'>[] = [
  { kind: 'desk', name: 'Oak Study Desk', zone: 'cottage', palette: 'wood' },
  { kind: 'chair', name: 'Woven Stool', zone: 'cottage', palette: 'cream' },
  { kind: 'rug', name: 'Mossy Round Rug', zone: 'cottage', palette: 'sage' },
  { kind: 'plant', name: 'Potted Fern', zone: 'cottage', palette: 'sage' },
  { kind: 'bookshelf', name: 'Driftwood Shelf', zone: 'cottage', palette: 'wood' },
  { kind: 'lamp', name: 'Paper Lantern', zone: 'cottage', palette: 'cream' },
  { kind: 'radio', name: 'Cottage Radio', zone: 'cottage', palette: 'violet' },
  { kind: 'tv', name: 'Tiny CRT TV', zone: 'cottage', palette: 'violet' },
  { kind: 'bed', name: 'Cloud Futon', zone: 'cottage', palette: 'cream' },
  { kind: 'window', name: 'Round Window', zone: 'cottage', palette: 'wood' },
];

/* ── chat & presence ──────────────────────────────────────────── */

export type ChatKind = 'chat' | 'system' | 'emote';

export interface ChatMessage {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  ts: number;
  kind: ChatKind;
  /** animal+palette of the speaker, for the little avatar dot */
  look?: AvatarLook;
}

export interface PresenceState {
  playerId: string;
  clientId: string;
  name: string;
  look: AvatarLook;
  zone: ZoneId;
  pos: Vec2;
  facing: Facing;
  sitting: boolean;
  focusing: boolean;
  level: number;
  joinedAt: number;
  seed: number;
}

/** broadcast payloads over the Realtime channel */
export type BroadcastPayload =
  | { type: 'move'; payload: PresenceState }
  | { type: 'chat'; payload: ChatMessage }
  | { type: 'focus'; payload: { playerId: string; focusing: boolean; zone: ZoneId } }
  | { type: 'shrine'; payload: { progressMinutes: number; by: string } }
  | { type: 'wave'; payload: { playerId: string; emoji: string } };

/* ── audio ────────────────────────────────────────────────────── */

export type SoundscapeKey = 'windRiver' | 'rain' | 'fireplace' | 'cafe';

export interface SoundscapeDef {
  id: SoundscapeKey;
  name: string;
  blurb: string;
  /** base colour of the slider fill */
  tint: string;
}

export const SOUNDSCAPES: SoundscapeDef[] = [
  { id: 'windRiver', name: 'Valley Wind', blurb: 'River through the reeds', tint: '#8FA893' },
  { id: 'rain', name: 'Rain', blurb: 'Soft rain on the roof', tint: '#9FB6C9' },
  { id: 'fireplace', name: 'Fireplace', blurb: 'Crackle and warm bricks', tint: '#E2A0A0' },
  { id: 'cafe', name: 'Cafe Chatter', blurb: 'Cups, murmurs, a far laugh', tint: '#E8B44B' },
];

export interface RadioState {
  playing: boolean;
  volume: number;
  /** display title of the stream */
  track: string;
  streamUrl: string;
  /** YouTube video id used by the cottage TV and the radio panel */
  videoId: string;
}

/* ── HUD ──────────────────────────────────────────────────────── */

export type HudPanel =
  | 'none'
  | 'focus'
  | 'todos'
  | 'habits'
  | 'radio'
  | 'wardrobe'
  | 'decorator'
  | 'map'
  | 'chat'
  | 'shrine'
  | 'profile'
  | 'fishing';

/** which click-sound to play; mapped to a Web Audio envelope */
export type UiSound = 'tap' | 'pop' | 'open' | 'close' | 'chime' | 'error';

/* ── assets ───────────────────────────────────────────────────── */

export interface AssetManifestEntry {
  key: string;
  /** relative to the app base — './assets/valley_tiles.png' */
  path: string;
  kind: 'spritesheet' | 'image';
  frameWidth?: number;
  frameHeight?: number;
  margin?: number;
  spacing?: number;
  /** human note describing what should be in the sheet */
  note: string;
}

export type AssetManifest = Record<string, AssetManifestEntry>;

/* ── supabase rows ────────────────────────────────────────────── */

export interface SupabaseProfileRow {
  id: string;
  display_name: string;
  animal: AnimalKind;
  palette: PaletteId;
  pet: PetSpecies | null;
  gold_shards: number;
  star_shards: number;
  xp: number;
  focus_level: number;
  focus_minutes: number;
  streak_days: number;
  lighting: LightingMode;
  cottage: FurnitureItem[] | null;
  updated_at: string;
  created_at?: string;
}

export interface SupabaseTodoRow {
  id: string;
  user_id: string;
  text: string;
  done: boolean;
  starred: boolean;
  minutes: number;
  created_at: string;
}

export interface SupabaseShrineRow {
  id: string;
  title: string;
  description: string;
  target_minutes: number;
  progress_minutes: number;
  reward: string;
  unlocked: boolean;
}

/* ── session ──────────────────────────────────────────────────── */

export type AuthProvider = 'google' | 'github' | 'magiclink';

export type SessionKind = 'guest' | 'cloud';

export interface Session {
  kind: SessionKind;
  /** supabase user id when cloud, local uuid when guest */
  userId: string;
  email: string | null;
  displayName: string;
}

export interface UserProfile {
  displayName: string;
  look: AvatarLook;
  focus: FocusLevel;
  shards: ShardWallet;
  focusMinutes: number;
  streakDays: number;
  lastFocusDate: string | null;
}

export const EMPTY_TIMER: TimerView = {
  mode: 'focus',
  phase: 'idle',
  remainingMs: TIMER_PRESETS.focus,
  durationMs: TIMER_PRESETS.focus,
  roundsCompleted: 0,
  together: false,
  togetherRoomCode: '',
  creditedMinutes: 25,
};
