import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  EMPTY_TIMER,
  FURNITURE_CATALOG,
  PALETTES,
  type AnimalKind,
  type ChatMessage,
  type Facing,
  type FocusLevel,
  type FurnitureItem,
  type FurnitureKind,
  type Habit,
  type HabitIcon,
  type HudPanel,
  type LightingMode,
  type PaletteId,
  type Pet,
  type PetSpecies,
  type ShardWallet,
  type ShrineGoal,
  type SoundscapeKey,
  type TimerMode,
  type Todo,
  type UserProfile,
  type ZoneId,
} from '../types/game';

/* ════════════════════════════════════════════════════════════════
   Drift Valley store — the single source of truth.
   React reads it with selectors. Phaser reads and writes it through
   actions. Supabase sessions are mirrored in here by services/*.
   Everything a guest needs is persisted to localStorage.
   ════════════════════════════════════════════════════════════════ */

export type ConnectionState = 'offline' | 'connecting' | 'live';

export interface GameStore {
  /* ── session ── */
  sessionKind: 'guest' | 'cloud' | null;
  userId: string | null;
  email: string | null;
  onboardingComplete: boolean;

  /* ── identity ── */
  profile: UserProfile;

  /* ── creatures ── */
  pets: Pet[];

  /* ── focus timer ── */
  timer: typeof EMPTY_TIMER;
  customMinutes: number;

  /* ── productivity ── */
  todos: Todo[];
  habits: Habit[];

  /* ── world ── */
  zone: ZoneId;
  lighting: LightingMode;
  autoLighting: boolean;
  facing: Facing;
  sitting: boolean;
  dwellers: number;
  connection: ConnectionState;
  fishingSpots: number;

  /* ── HUD ── */
  hud: HudPanel;
  zen: boolean;
  dockHover: string | null;
  toast: { id: number; text: string; tone: 'gold' | 'star' | 'sage' } | null;

  /* ── sound ── */
  radio: { playing: boolean; volume: number; track: string; videoId: string };
  mixer: Record<SoundscapeKey, number>;

  /* ── village ── */
  shrine: ShrineGoal[];
  furniture: FurnitureItem[];

  /* ── social ── */
  chat: ChatMessage[];

  /* ── actions: session & identity ── */
  beginGuest: () => void;
  setCloudSession: (userId: string, email: string | null) => void;
  signOutLocal: () => void;
  completeOnboarding: (name: string, animal: AnimalKind, palette: PaletteId, pet: PetSpecies) => void;
  setName: (name: string) => void;
  setLook: (animal: AnimalKind, palette: PaletteId) => void;
  setPetSpecies: (species: PetSpecies) => void;

  /* ── actions: timer ── */
  setTimerMode: (mode: TimerMode, minutes?: number) => void;
  setCustomMinutes: (minutes: number) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  tick: (deltaMs: number) => void;
  toggleTogether: () => void;
  setRoomCode: (code: string) => void;

  /* ── actions: todos & habits ── */
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  removeTodo: (id: string) => void;
  starTodo: (id: string) => void;
  addHabit: (text: string, icon?: HabitIcon) => void;
  toggleHabit: (id: string) => void;
  removeHabit: (id: string) => void;

  /* ── actions: world ── */
  setZone: (zone: ZoneId) => void;
  setLighting: (mode: LightingMode) => void;
  toggleAutoLighting: () => void;
  cycleLighting: () => void;
  setFacing: (facing: Facing) => void;
  setSitting: (sitting: boolean) => void;
  setDwellers: (n: number) => void;
  setConnection: (state: ConnectionState) => void;
  castLine: () => void;

  /* ── actions: HUD ── */
  openPanel: (panel: HudPanel) => void;
  closePanel: () => void;
  togglePanel: (panel: HudPanel) => void;
  toggleZen: () => void;
  setDockHover: (key: string | null) => void;
  notify: (text: string, tone?: 'gold' | 'star' | 'sage') => void;

  /* ── actions: audio ── */
  toggleRadio: () => void;
  setRadioVolume: (v: number) => void;
  setMixer: (key: SoundscapeKey, v: number) => void;
  resetMixer: () => void;

  /* ── actions: village ── */
  addShards: (gold: number, star?: number) => void;
  addFocusMinutes: (minutes: number) => void;
  placeFurniture: (kind: FurnitureKind) => boolean;
  moveFurniture: (id: string, pos: { x: number; y: number }) => void;
  removeFurniture: (id: string) => void;

  /* ── actions: social ── */
  pushChat: (msg: ChatMessage) => void;
  seedChat: () => void;
}

/* ── helpers ─────────────────────────────────────────────────── */

const localId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const xpForLevel = (level: number) => 120 + (level - 1) * 80;

export function progressOf(focus: FocusLevel): number {
  return Math.min(1, focus.xp / Math.max(1, focus.xpToNext));
}

const todayISO = () => new Date().toISOString().slice(0, 10);

const START_FOCUS: FocusLevel = { level: 1, xp: 0, xpToNext: xpForLevel(1) };
const START_SHARDS: ShardWallet = { gold: 120, star: 3 };

const defaultProfile: UserProfile = {
  displayName: 'Wanderer',
  look: { animal: 'bunny', palette: 'honey', petId: null },
  focus: START_FOCUS,
  shards: START_SHARDS,
  focusMinutes: 0,
  streakDays: 0,
  lastFocusDate: null,
};

const starterPets = (species: PetSpecies): Pet[] => [
  {
    id: localId('pet'),
    species,
    name: species === 'shiba' ? 'Mochi' : species === 'frog' ? 'Pebble' : 'Wisp',
    level: 1,
    xp: 0,
    xpToNext: 60,
    following: true,
  },
];

const starterShrine = (): ShrineGoal[] => [
  {
    id: 'shrine-lanterns',
    title: 'Paper Lantern Grove',
    description: 'String warm lanterns along the riverside path.',
    targetMinutes: 500,
    progressMinutes: 168,
    reward: 'Lantern glow lighting',
    unlocked: false,
  },
  {
    id: 'shrine-bridge',
    title: 'Driftwood Bridge',
    description: 'Rebuild the little bridge to the library island.',
    targetMinutes: 1500,
    progressMinutes: 420,
    reward: 'Valley library path',
    unlocked: false,
  },
  {
    id: 'shrine-garden',
    title: 'Quiet Community Garden',
    description: 'Plant a garden that blooms with everyone’s focus.',
    targetMinutes: 3000,
    progressMinutes: 610,
    reward: 'Swaying flower field',
    unlocked: false,
  },
];

export const FURNITURE_COST: Record<FurnitureKind, number> = {
  desk: 60,
  chair: 30,
  rug: 45,
  plant: 35,
  bookshelf: 80,
  lamp: 40,
  radio: 90,
  tv: 120,
  bed: 70,
  window: 55,
};

const starterFurniture = (): FurnitureItem[] => [
  { id: 'fur-desk', kind: 'desk', name: 'Oak Study Desk', zone: 'cottage', pos: { x: 400, y: 220 }, rotation: 0, palette: 'wood' },
  { id: 'fur-chair', kind: 'chair', name: 'Woven Stool', zone: 'cottage', pos: { x: 400, y: 244 }, rotation: 0, palette: 'cream' },
  { id: 'fur-rug', kind: 'rug', name: 'Mossy Round Rug', zone: 'cottage', pos: { x: 360, y: 290 }, rotation: 0, palette: 'sage' },
  { id: 'fur-bed', kind: 'bed', name: 'Cloud Futon', zone: 'cottage', pos: { x: 190, y: 210 }, rotation: 0, palette: 'cream' },
  { id: 'fur-plant', kind: 'plant', name: 'Potted Fern', zone: 'cottage', pos: { x: 590, y: 210 }, rotation: 0, palette: 'sage' },
];

const defaultMixer: Record<SoundscapeKey, number> = {
  windRiver: 0.42,
  rain: 0.12,
  fireplace: 0.3,
  cafe: 0.16,
};

const roomCode = () =>
  Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

/* ════════════════════════════════════════════════════════════════
   Store
   ════════════════════════════════════════════════════════════════ */

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      sessionKind: null,
      userId: null,
      email: null,
      onboardingComplete: false,

      profile: defaultProfile,
      pets: [],

      timer: { ...EMPTY_TIMER },
      customMinutes: 40,

      todos: [],
      habits: [],

      zone: 'town',
      lighting: 'day',
      autoLighting: false,
      facing: 'down',
      sitting: false,
      dwellers: 1,
      connection: 'offline',
      fishingSpots: 3,

      hud: 'none',
      zen: false,
      dockHover: null,
      toast: null,

      radio: { playing: false, volume: 0.5, track: 'Drift Valley Radio · Lofi', videoId: 'jfKfPfyJRdk' },
      mixer: { ...defaultMixer },

      shrine: starterShrine(),
      furniture: starterFurniture(),
      chat: [],

      /* ── session ── */
      beginGuest: () =>
        set({
          sessionKind: 'guest',
          userId: localId('guest'),
          email: null,
        }),

      setCloudSession: (userId, email) => set({ sessionKind: 'cloud', userId, email }),

      signOutLocal: () =>
        set({
          sessionKind: null,
          userId: null,
          email: null,
          onboardingComplete: false,
          hud: 'none',
          timer: { ...EMPTY_TIMER, together: false },
        }),

      completeOnboarding: (name, animal, palette, pet) =>
        set((s) => ({
          onboardingComplete: true,
          profile: {
            ...s.profile,
            displayName: name.trim() || 'Wanderer',
            look: { animal, palette, petId: pet },
          },
          pets: s.pets.length ? s.pets : starterPets(pet),
        })),

      setName: (name) =>
        set((s) => ({ profile: { ...s.profile, displayName: name.trim() || s.profile.displayName } })),

      setLook: (animal, palette) =>
        set((s) => ({ profile: { ...s.profile, look: { ...s.profile.look, animal, palette } } })),

      setPetSpecies: (species) =>
        set((s) => ({
          pets: s.pets.map((p) => (p.id === s.pets[0]?.id ? { ...p, species } : p)),
          profile: { ...s.profile, look: { ...s.profile.look, petId: species } },
        })),

      /* ── timer ── */
      setTimerMode: (mode, minutes) =>
        set((s) => {
          const dur =
            mode === 'custom'
              ? Math.max(1, minutes ?? s.customMinutes) * 60 * 1000
              : mode === 'focus'
                ? 25 * 60 * 1000
                : mode === 'shortBreak'
                  ? 5 * 60 * 1000
                  : 15 * 60 * 1000;
          return {
            timer: {
              ...s.timer,
              mode,
              phase: 'idle',
              durationMs: dur,
              remainingMs: dur,
              creditedMinutes: Math.round(dur / 60000),
            },
          };
        }),

      setCustomMinutes: (minutes) =>
        set((s) => {
          const clamped = Math.min(180, Math.max(1, Math.round(minutes)));
          return {
            customMinutes: clamped,
            timer:
              s.timer.mode === 'custom'
                ? {
                    ...s.timer,
                    phase: 'idle',
                    durationMs: clamped * 60000,
                    remainingMs: clamped * 60000,
                    creditedMinutes: clamped,
                  }
                : s.timer,
          };
        }),

      startTimer: () =>
        set((s) => ({
          timer: { ...s.timer, phase: 'running' },
          hud: 'focus',
        })),

      pauseTimer: () => set((s) => ({ timer: { ...s.timer, phase: 'paused' }, sitting: false })),

      resetTimer: () =>
        set((s) => ({
          timer: { ...s.timer, phase: 'idle', remainingMs: s.timer.durationMs },
          sitting: false,
        })),

      tick: (deltaMs) => {
        const { timer } = get();
        if (timer.phase !== 'running') return;
        const remaining = timer.remainingMs - deltaMs;
        if (remaining > 0) {
          set({ timer: { ...timer, remainingMs: remaining } });
          return;
        }
        /* completed */
        const credited = timer.creditedMinutes;
        set((s) => {
          const nextMode: TimerMode =
            timer.mode === 'focus'
              ? timer.roundsCompleted % 4 === 3
                ? 'longBreak'
                : 'shortBreak'
              : 'focus';
          const nextDur =
            nextMode === 'focus' ? 25 * 60 * 1000 : nextMode === 'longBreak' ? 15 * 60 * 1000 : 5 * 60 * 1000;
          const focusAward = timer.mode === 'focus' || timer.mode === 'custom' ? credited : 0;
          const profile = { ...s.profile };
          if (focusAward > 0) {
            const gained = focusAward * 4;
            profile.focusMinutes += focusAward;
            let { level, xp, xpToNext } = profile.focus;
            xp += gained;
            while (xp >= xpToNext) {
              xp -= xpToNext;
              level += 1;
              xpToNext = xpForLevel(level);
            }
            profile.focus = { level, xp, xpToNext };
            profile.shards = {
              gold: profile.shards.gold + focusAward,
              star: profile.shards.star + (focusAward >= 25 ? 1 : 0),
            };
            if (profile.lastFocusDate !== todayISO()) {
              const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
              profile.streakDays = profile.lastFocusDate === yesterday ? profile.streakDays + 1 : 1;
              profile.lastFocusDate = todayISO();
            }
            /* pets level with the streak */
            const pets = s.pets.map((p) => {
              const xp2 = p.xp + credited;
              if (xp2 >= p.xpToNext) {
                return { ...p, level: p.level + 1, xp: xp2 - p.xpToNext, xpToNext: Math.round(p.xpToNext * 1.35) };
              }
              return { ...p, xp: xp2 };
            });
            return {
              timer: {
                ...timer,
                mode: nextMode === 'shortBreak' || nextMode === 'longBreak' ? nextMode : 'focus',
                phase: 'idle',
                durationMs: nextDur,
                remainingMs: nextDur,
                creditedMinutes: Math.round(nextDur / 60000),
                roundsCompleted: timer.mode === 'focus' ? timer.roundsCompleted + 1 : timer.roundsCompleted,
              },
              profile,
              pets,
              sitting: false,
              shrine: s.shrine.map((g) => {
                const progressMinutes = g.progressMinutes + focusAward;
                return { ...g, progressMinutes, unlocked: progressMinutes >= g.targetMinutes };
              }),
              toast: { id: Date.now(), text: `+${focusAward} gold shards · ${credited} min banked`, tone: 'gold' as const },
            };
          }
          return {
            timer: {
              ...timer,
              mode: 'focus',
              phase: 'idle',
              durationMs: 25 * 60 * 1000,
              remainingMs: 25 * 60 * 1000,
              creditedMinutes: 25,
            },
            sitting: false,
            toast: { id: Date.now(), text: 'Break over — the valley is ready again', tone: 'sage' as const },
          };
        });
      },

      toggleTogether: () =>
        set((s) => ({
          timer: {
            ...s.timer,
            together: !s.timer.together,
            togetherRoomCode: !s.timer.together ? s.timer.togetherRoomCode || roomCode() : s.timer.togetherRoomCode,
          },
        })),

      setRoomCode: (code) =>
        set((s) => ({ timer: { ...s.timer, togetherRoomCode: code.toUpperCase().slice(0, 4) } })),

      /* ── todos & habits ── */
      addTodo: (text) =>
        set((s) => ({
          todos: [{ id: localId('todo'), text: text.trim(), done: false, createdAt: Date.now(), minutes: 0 }, ...s.todos].slice(0, 60),
        })),

      toggleTodo: (id) =>
        set((s) => ({ todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),

      removeTodo: (id) => set((s) => ({ todos: s.todos.filter((t) => t.id !== id) })),

      starTodo: (id) =>
        set((s) => ({ todos: s.todos.map((t) => ({ ...t, starred: t.id === id ? !t.starred : false })) })),

      addHabit: (text, icon = 'leaf') =>
        set((s) => ({
          habits: [
            ...s.habits,
            { id: localId('habit'), text: text.trim(), streak: 0, lastDone: null, week: [false, false, false, false, false, false, false], icon },
          ].slice(0, 12),
        })),

      toggleHabit: (id) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const doneToday = h.lastDone === todayISO();
            const week = [...h.week.slice(-6), !doneToday];
            return {
              ...h,
              lastDone: doneToday ? null : todayISO(),
              streak: doneToday ? Math.max(0, h.streak - 1) : h.streak + 1,
              week,
            };
          }),
        })),

      removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      /* ── world ── */
      setZone: (zone) => set({ zone, hud: 'none' }),
      setLighting: (mode) => set({ lighting: mode, autoLighting: false }),
      toggleAutoLighting: () => set((s) => ({ autoLighting: !s.autoLighting })),
      cycleLighting: () => {
        const order: LightingMode[] = ['day', 'sunset', 'rainyNight'];
        const i = order.indexOf(get().lighting);
        set({ lighting: order[(i + 1) % order.length], autoLighting: false });
      },
      setFacing: (facing) => set({ facing }),
      setSitting: (sitting) => set({ sitting }),
      setDwellers: (n) => set({ dwellers: Math.max(1, n) }),
      setConnection: (connection) => set({ connection }),
      castLine: () =>
        set((s) => {
          const roll = Math.random();
          const gained = roll > 0.82 ? 12 : roll > 0.45 ? 6 : 3;
          const rare = roll > 0.94;
          return {
            profile: {
              ...s.profile,
              shards: {
                gold: s.profile.shards.gold + gained,
                star: s.profile.shards.star + (rare ? 1 : 0),
              },
            },
            toast: {
              id: Date.now(),
              text: rare ? `A star shard in the reeds! +${gained} gold` : `Caught a river glimmer · +${gained} gold`,
              tone: rare ? ('star' as const) : ('gold' as const),
            },
          };
        }),

      /* ── HUD ── */
      openPanel: (panel) => set({ hud: panel, zen: false }),
      closePanel: () => set({ hud: 'none' }),
      togglePanel: (panel) => set((s) => ({ hud: s.hud === panel ? 'none' : panel })),
      toggleZen: () => set((s) => ({ zen: !s.zen, hud: 'none' })),
      setDockHover: (key) => set({ dockHover: key }),
      notify: (text, tone = 'sage') => set({ toast: { id: Date.now(), text, tone } }),

      /* ── audio ── */
      toggleRadio: () => set((s) => ({ radio: { ...s.radio, playing: !s.radio.playing } })),
      setRadioVolume: (v) => set((s) => ({ radio: { ...s.radio, volume: Math.min(1, Math.max(0, v)) } })),
      setMixer: (key, v) => set((s) => ({ mixer: { ...s.mixer, [key]: Math.min(1, Math.max(0, v)) } })),
      resetMixer: () => set({ mixer: { ...defaultMixer } }),

      /* ── village ── */
      addShards: (gold, star = 0) =>
        set((s) => ({
          profile: {
            ...s.profile,
            shards: { gold: s.profile.shards.gold + gold, star: s.profile.shards.star + star },
          },
        })),

      addFocusMinutes: (minutes) =>
        set((s) => ({
          shrine: s.shrine.map((g) => {
            const progressMinutes = g.progressMinutes + minutes;
            return { ...g, progressMinutes, unlocked: progressMinutes >= g.targetMinutes };
          }),
        })),

      placeFurniture: (kind) => {
        const s = get();
        const cost = FURNITURE_COST[kind];
        if (s.profile.shards.gold < cost) {
          set({ toast: { id: Date.now(), text: `Needs ${cost} gold shards — focus a little longer`, tone: 'gold' } });
          return false;
        }
        const def = FURNITURE_CATALOG.find((f) => f.kind === kind);
        if (!def) return false;
        set({
          profile: { ...s.profile, shards: { ...s.profile.shards, gold: s.profile.shards.gold - cost } },
          furniture: [
            ...s.furniture,
            {
              ...def,
              id: localId('fur'),
              pos: { x: 300 + Math.round(Math.random() * 150), y: 210 + Math.round(Math.random() * 90) },
              rotation: 0,
            },
          ],
          toast: { id: Date.now(), text: `${def.name} placed in your cottage`, tone: 'sage' },
        });
        return true;
      },

      moveFurniture: (id, pos) =>
        set((s) => ({ furniture: s.furniture.map((f) => (f.id === id ? { ...f, pos } : f)) })),

      removeFurniture: (id) =>
        set((s) => ({ furniture: s.furniture.filter((f) => f.id !== id) })),

      /* ── social ── */
      pushChat: (msg) => set((s) => ({ chat: [...s.chat, msg].slice(-120) })),

      seedChat: () =>
        set((s) =>
          s.chat.length
            ? s
            : {
                chat: [
                  {
                    id: localId('chat'),
                    authorId: 'valley',
                    authorName: 'Valley Keeper',
                    text: 'Welcome to Drift Valley. Press F to start a focus session — the river keeps time with you.',
                    ts: Date.now(),
                    kind: 'system',
                  },
                  {
                    id: localId('chat'),
                    authorId: 'valley',
                    authorName: 'Valley Keeper',
                    text: 'Tip: sit at any desk or bench and your pet curls up beside you.',
                    ts: Date.now() + 1,
                    kind: 'system',
                  },
                ],
              },
        ),
    }),
    {
      name: 'drift-valley-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        sessionKind: s.sessionKind,
        userId: s.userId,
        email: s.email,
        onboardingComplete: s.onboardingComplete,
        profile: s.profile,
        pets: s.pets,
        todos: s.todos,
        habits: s.habits,
        customMinutes: s.customMinutes,
        lighting: s.lighting,
        autoLighting: s.autoLighting,
        zone: s.zone,
        radio: { ...s.radio, playing: false },
        mixer: s.mixer,
        shrine: s.shrine,
        furniture: s.furniture,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameStore>;
        return {
          ...current,
          ...p,
          // running timers never resume from a cold load
          timer: { ...current.timer },
          profile: { ...current.profile, ...(p.profile ?? {}) },
          radio: { ...current.radio, ...(p.radio ?? {}), playing: false },
          mixer: { ...current.mixer, ...(p.mixer ?? {}) },
          chat: current.chat,
          hud: 'none' as HudPanel,
          zen: false,
        };
      },
    },
  ),
);

/* Handy non-React accessors for the Phaser scene. */
export const storeApi = {
  get: () => useGameStore.getState(),
  subscribe: useGameStore.subscribe,
};

export const palettePreview = (id: PaletteId) => PALETTES.find((p) => p.id === id) ?? PALETTES[0];
