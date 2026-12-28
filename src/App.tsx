import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhaserGame } from './game/PhaserGame';
import { HudRoot } from './components/hud/HudRoot';
import { WelcomeOverlay } from './components/auth/WelcomeOverlay';
import { CharacterSetup } from './components/auth/CharacterSetup';
import { useGameStore } from './store/useGameStore';
import { bus } from './services/bus';
import { audio } from './services/audio';
import { currentSession, clearAuthUrlParams, isSupabaseConfigured, loadProfile, saveProfile, supabase } from './services/supabase';
import type { SupabaseProfileRow } from './types/game';

function Splash({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute inset-0 z-50 grid place-items-center bg-dusk"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-end gap-1">
              {[9, 14, 7, 12, 10].map((h, i) => (
                <motion.span
                  key={i}
                  className="w-[5px] rounded-t-sm bg-sage"
                  animate={{ height: [h, h * 1.6, h] }}
                  transition={{ repeat: Infinity, duration: 1.6, delay: i * 0.12 }}
                  style={{ height: h * 2 }}
                />
              ))}
            </div>
            <span className="font-pixel text-[13px] uppercase tracking-[0.2em] text-cream/70">Drift Valley</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-cream/30">painting the valley…</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const sessionKind = useGameStore((s) => s.sessionKind);
  const onboarding = useGameStore((s) => s.onboardingComplete);
  const [worldReady, setWorldReady] = useState(false);

  /* ── world boot signal ── */
  useEffect(() => {
    const off = bus.on('world:ready', () => setWorldReady(true));
    const fallback = window.setTimeout(() => setWorldReady(true), 2200);
    return () => {
      off();
      window.clearTimeout(fallback);
    };
  }, []);

  /* ── the focus clock ── */
  useEffect(() => {
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      useGameStore.getState().tick(dt);
    }, 200);
    return () => window.clearInterval(id);
  }, []);

  /* ── audio needs one gesture ── */
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  /* ── restore a cloud session ── */
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;

    const hydrate = async (userId: string, email: string | null) => {
      clearAuthUrlParams();
      useGameStore.getState().setCloudSession(userId, email);
      const row = await loadProfile(userId);
      if (!row || cancelled) return;
      const s = useGameStore.getState();
      useGameStore.setState({
        onboardingComplete: true,
        profile: {
          ...s.profile,
          displayName: row.display_name || s.profile.displayName,
          look: { animal: row.animal, palette: row.palette, petId: row.pet },
          shards: { gold: row.gold_shards, star: row.star_shards },
          focus: { level: row.focus_level, xp: row.xp, xpToNext: 120 + (row.focus_level - 1) * 80 },
          focusMinutes: row.focus_minutes,
          streakDays: row.streak_days,
        },
        lighting: row.lighting ?? s.lighting,
        furniture: row.cottage?.length ? row.cottage : s.furniture,
      });
    };

    void currentSession().then((session) => {
      if (session?.user) void hydrate(session.user.id, session.user.email ?? null);
    });

    const { data } = supabase?.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        clearAuthUrlParams();
        void hydrate(session.user.id, session.user.email ?? null);
      }
    }) ?? { data: null };

    return () => {
      cancelled = true;
      data?.subscription.unsubscribe();
    };
  }, []);

  /* ── cloud autosave (debounced) ── */
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let timer = 0;
    let last = 0;
    const off = useGameStore.subscribe((s) => {
      if (s.sessionKind !== 'cloud' || !s.userId) return;
      if (Date.now() - last < 4000) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        last = Date.now();
        const row: SupabaseProfileRow = {
          id: s.userId as string,
          display_name: s.profile.displayName,
          animal: s.profile.look.animal,
          palette: s.profile.look.palette,
          pet: s.profile.look.petId,
          gold_shards: s.profile.shards.gold,
          star_shards: s.profile.shards.star,
          xp: s.profile.focus.xp,
          focus_level: s.profile.focus.level,
          focus_minutes: s.profile.focusMinutes,
          streak_days: s.profile.streakDays,
          lighting: s.lighting,
          cottage: s.furniture,
          updated_at: new Date().toISOString(),
        };
        void saveProfile(row);
      }, 1500);
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-dusk">
      <PhaserGame />

      {onboarding && <HudRoot />}

      <AnimatePresence>
        {!sessionKind && <WelcomeOverlay key="welcome" />}
        {sessionKind && !onboarding && <CharacterSetup key="setup" />}
      </AnimatePresence>

      <Splash show={!worldReady} />
    </div>
  );
}
