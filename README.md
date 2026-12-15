# Drift Valley

A cozy, 2D pixel-art browser productivity game — a small valley where your focus
minutes grow the town. Built with **Vite + React + TypeScript + Phaser 3 + Tailwind +
Framer Motion + Zustand + Supabase**, and designed to deploy as a plain static site on
GitHub Pages.

> Sit at a desk, keep a Pomodoro, collect gold and star shards, raise a companion pet,
> and watch the whole valley fill the Community Shrine together.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

No environment variables are required. With an empty `.env` the game runs entirely
offline: guest save in `localStorage`, procedural art, solo mode.

```bash
npm run build      # tsc -b && vite build  → dist/
npm run preview    # serve the production build on :4173
```

---

## What is in the valley

| System | Details |
| --- | --- |
| **Welcome & onboarding** | Live-canvas welcome overlay, magic-link / Google / GitHub auth (Supabase), and **Enter as Guest** with a local save. Chibi animal (bunny / cat / fox), palette, starter pet. |
| **Zones** | Town Square (shrine, stalls, study desks), Valley Cafe (counter, hearth, radio), Old Library (shelves, reading tables), Riverside Pier (river, dock, fishing), Your Cottage (furniture you place). |
| **Focus timer** | Pomodoro 25 / 5 / 15, custom length, Solo vs Together room code, auto-cycle to breaks, gold + star shards, XP and focus level, day streak. |
| **Productivity HUD** | Bottom-left focus bar with To-Dos and daily Habits, top-left shard/level pill and lobby switcher, right-edge icon dock, bottom-right lofi radio + soundscape mixer. |
| **World detail** | Day / golden sunset / rainy-night lighting, 8-way movement, foot hitboxes, y-depth sorting, swaying trees, water ripples, fireflies, rain, chimney smoke, pet that trots behind you. |
| **Extras beyond lofi.town** | Fishing mini-game, companion pets that level with streaks, co-op Valley Shrine town goal, cottage radio/TV playing a synced YouTube stream, cottage decorator. |
| **Multiplayer** | Supabase Realtime presence + broadcast (movement, sitting, focus badges, chat bubbles) with a seamless solo fallback. Remote players are interpolated every frame — never snapped. |

### Keyboard

| Key | Action |
| --- | --- |
| `WASD` / arrows | Walk |
| `E` | Use / sit at the nearest desk, bench, door, shrine, fishing spot |
| `F` | Focus bar (timer) |
| `T` / `G` | To-Dos / Habits |
| `L` or `K` | Lobby switcher / valley map + lighting |
| `V` | Wardrobe |
| `B` | Cottage decorator |
| `C` | Valley chat |
| `S` | Valley shrine |
| `U` | Zen mode (hide all UI) |
| `Esc` | Close the open panel |
| `Space` | Strike while fishing |

---

## Architecture

```
src/
├─ types/game.ts          # the integration contract: every shared type, palette, preset
├─ store/useGameStore.ts  # ONE Zustand store: session, profile, timer, todos, habits,
│                         # shards/XP, zone + lighting, HUD flags, radio/mixer, pets,
│                         # shrine, furniture, chat. Persisted to localStorage.
├─ services/
│  ├─ supabase.ts         # optional client; every call degrades to the local fallback
│  ├─ realtime.ts         # presence + broadcast, solo fallback
│  ├─ audio.ts            # Web Audio UI clicks + procedural soundscapes, YouTube control
│  └─ bus.ts              # typed React ⇄ Phaser event bus
├─ game/
│  ├─ PhaserGame.tsx      # React wrapper that owns the Phaser.Game
│  ├─ assets.ts           # asset manifest for public/assets (optional drop-in sheets)
│  ├─ palette.ts          # the whole colour vocabulary
│  ├─ art/                # painter, ground painter, props, characters, fx — all procedural
│  ├─ entities/Hero.ts    # 8-way sprite state, foot hitbox, shadow, name plate, bubbles
│  ├─ world/zones.ts      # declarative zone layouts: decor, colliders, interactables
│  └─ scenes/             # BootScene (optional sheets) + ValleyScene (the world)
└─ components/
   ├─ auth/               # WelcomeOverlay, CharacterSetup
   ├─ hud/               # TopPill, FocusBar, RadioMixer, IconDock, MapPanel, ChatPanel,
   │                      # Wardrobe, Decorator, ShrinePanel, HudRoot
   ├─ extras/FishingGame.tsx
   └─ ui/                 # Panel, CozyButton, Slider, Portrait, Icon
```

**Contract first.** Components never touch Phaser objects, and the scene never touches
React: both speak through `types/game.ts` and `useGameStore`.

---

## Pixel art

Drift Valley ships with **no image files**: the whole world is painted at runtime into
NEAREST-filtered canvas textures — dithered grass and meadow patches, ragged dirt paths,
cobbled plaza, plank floors with grain and knots, layered tree canopies, shingled roofs,
lanterns, and a 5-frame chibi avatar per direction. Nothing is a flat rectangle.

If you are an artist, drop replacement sheets into `public/assets/` — see
[`public/assets/README.md`](public/assets/README.md) for the exact grids. Missing files
are expected and the generated art stays.

---

## Supabase (optional — cloud saves, auth, multiplayer)

The app runs with **zero** env vars. Add these to enable the cloud features.

1. Create a project at [supabase.com](https://supabase.com) → **Project Settings → API**.
2. Copy the **Project URL** and **anon public key** into `.env`:

   ```bash
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

   (Both are safe in a static build. Never ship the `service_role` key.)

3. In the **SQL editor**, run:

   ```sql
   -- profiles: one row per dweller
   create table public.profiles (
     id uuid primary key references auth.users on delete cascade,
     display_name text not null default 'Wanderer',
     animal text not null default 'bunny',
     palette text not null default 'honey',
     pet text default 'shiba',
     gold_shards int not null default 120,
     star_shards int not null default 3,
     xp int not null default 0,
     focus_level int not null default 1,
     focus_minutes int not null default 0,
     streak_days int not null default 0,
     lighting text not null default 'day',
     cottage jsonb default '[]'::jsonb,
     created_at timestamptz not null default now(),
     updated_at timestamptz not null default now()
   );

   alter table public.profiles enable row level security;

   create policy "profiles are readable by everyone"
     on public.profiles for select using (true);
   create policy "own profile insert"
     on public.profiles for insert with check (auth.uid() = id);
   create policy "own profile update"
     on public.profiles for update using (auth.uid() = id);

   -- todos (optional cloud sync)
   create table public.todos (
     id text primary key,
     user_id uuid not null references auth.users on delete cascade,
     text text not null,
     done boolean not null default false,
     starred boolean not null default false,
     minutes int not null default 0,
     created_at timestamptz not null default now()
   );
   alter table public.todos enable row level security;
   create policy "own todos" on public.todos for all
     using (auth.uid() = user_id) with check (auth.uid() = user_id);

   -- the shared village shrine
   create table public.shrine (
     id text primary key,
     title text not null,
     description text not null,
     target_minutes int not null,
     progress_minutes int not null default 0,
     reward text not null,
     unlocked boolean not null default false
   );
   alter table public.shrine enable row level security;
   create policy "shrine readable" on public.shrine for select using (true);

   insert into public.shrine (id, title, description, target_minutes, progress_minutes, reward)
   values
     ('shrine-lanterns', 'Paper Lantern Grove', 'String warm lanterns along the riverside path.', 500, 168, 'Lantern glow lighting'),
     ('shrine-bridge', 'Driftwood Bridge', 'Rebuild the little bridge to the library island.', 1500, 420, 'Valley library path'),
     ('shrine-garden', 'Quiet Community Garden', 'Plant a garden that blooms with everyone''s focus.', 3000, 610, 'Swaying flower field');
   ```

4. **Auth providers** → enable *Email* (magic link). For Google / GitHub, add the
   provider credentials and set the redirect URL to your deployed site
   (`https://<user>.github.io/<repo>/`), plus `http://localhost:5173/` for development.
   The buttons in the welcome card are already wired through
   `src/services/supabase.ts`.
5. **Realtime** is enabled by default. The app opens one channel per zone
   (`drift-valley:<zone>`) with presence and broadcast — no extra configuration.

Without these keys the welcome card says so and **Enter as Guest** is the intended path.

---

## Deploy to GitHub Pages

A ready workflow lives at `.github/workflows/deploy.yml`.

1. Create a repository and push this project:

   ```bash
   git init
   git add .
   git commit -m "Drift Valley: cozy pixel-art focus valley"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```

2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   The workflow builds, type-checks, and publishes `dist/` on every push to `main`.
3. Optional: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under
   **Settings → Secrets and variables → Actions** so the deployed build gets cloud saves.
4. Your valley is live at `https://<you>.github.io/<repo>/`.

`vite.config.ts` already sets `base: './'`, so the same build works from a project page,
a custom domain, or any subfolder — no path rewriting needed. The workflow copies
`index.html` to `404.html` so deep links fall back to the app.

> Local preview of the production build: `npm run build && npm run preview`.

---

## Notes & limits

- **Guest saves** live in `localStorage` under `drift-valley-v1`. Clearing site data
  resets the valley. Cloud saves need Supabase.
- **Multiplayer is presence-based**, best-effort: a visitor leaving simply disappears
  after 20s of silence. Movement is throttled to ~9 broadcasts/sec and interpolated on
  the receiving end.
- **The radio** embeds a YouTube stream (default `jfKfPfyJRdk`) behind the mixer; the
  video is held off-screen and controlled through the iframe API. Change the id in the
  Radio panel state or `VITE_DEFAULT_RADIO_VIDEO_ID`.
- **Audio** starts after the first click/keypress (browser autoplay rules) and is fully
  synthesised — no audio assets.
- Reduced-motion users: framer-motion springs are short and low-amplitude; Phaser
  animations are frame-swapped sprites, not tween chases.

## License

MIT — do what you like with the valley.
