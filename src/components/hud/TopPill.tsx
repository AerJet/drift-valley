import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { ZONE_LIST } from '../../game/world/zones';
import { Icon } from '../ui/Icon';
import { spring } from '../ui/Panel';
import { progressOf } from '../../store/useGameStore';
import { audio } from '../../services/audio';
import { signOutCloud } from '../../services/supabase';

function GoldShard() {
  return (
    <span className="relative inline-grid h-3.5 w-3.5 place-items-center">
      <span className="absolute inset-0 rotate-45 rounded-[3px] border border-[#9A6B1E] bg-gradient-to-br from-goldLight to-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]" />
      <span className="relative h-[3px] w-[3px] rotate-45 bg-[#FFF6DB]/80" />
    </span>
  );
}

function StarShard() {
  return (
    <span className="relative inline-grid h-3.5 w-3.5 place-items-center">
      <svg viewBox="0 0 12 12" className="h-3.5 w-3.5 drop-shadow-[0_1px_0_rgba(35,30,48,0.5)]">
        <path
          d="M6 0.7 7.5 4.1 11.2 4.5 8.5 7 9.2 10.7 6 8.9 2.8 10.7 3.5 7 0.8 4.5 4.5 4.1Z"
          fill="#C9B6E4"
          stroke="#6D5A8C"
          strokeWidth="0.7"
        />
      </svg>
    </span>
  );
}

export function TopPill() {
  const shards = useGameStore((s) => s.profile.shards);
  const focus = useGameStore((s) => s.profile.focus);
  const name = useGameStore((s) => s.profile.displayName);
  const zone = useGameStore((s) => s.zone);
  const dwellers = useGameStore((s) => s.dwellers);
  const connection = useGameStore((s) => s.connection);
  const sessionKind = useGameStore((s) => s.sessionKind);
  const email = useGameStore((s) => s.email);
  const [menuOpen, setMenuOpen] = useState(false);

  const current = ZONE_LIST.find((z) => z.id === zone) ?? ZONE_LIST[0];
  const pct = progressOf(focus);

  return (
    <div className="pointer-events-auto relative">
      <div className="cozy-card grain flex items-center gap-3 px-3 py-2 pr-2.5">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-wood/70 bg-gradient-to-b from-sage to-sageDeep shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
            <span className="font-pixel text-[9px] leading-none text-ink">DV</span>
          </div>
          <div className="leading-tight">
            <div className="font-pixel text-[9px] uppercase tracking-[0.18em] text-cream/45">Drift Valley</div>
            <div className="max-w-[118px] truncate text-[12px] font-extrabold text-cream/90">{name}</div>
          </div>
        </div>

        <div className="h-7 w-px bg-cream/10" />

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" title="Gold shards earned by focusing">
            <GoldShard />
            <span className="font-pixel text-[10px] tabular-nums text-cream/85">{shards.gold.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5" title="Star shards from long sessions">
            <StarShard />
            <span className="font-pixel text-[10px] tabular-nums text-cream/85">{shards.star}</span>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex items-baseline gap-1">
            <span className="font-pixel text-[9px] uppercase tracking-wider text-cream/40">Lv</span>
            <span className="font-pixel text-[12px] text-goldLight">{focus.level}</span>
          </div>
          <div className="relative h-2 w-24 overflow-hidden rounded-full border border-cream/10 bg-dusk/70">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sageDeep via-sage to-sageLight"
              initial={false}
              animate={{ width: `${Math.max(4, pct * 100)}%` }}
              transition={spring}
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0,rgba(250,243,224,0.15)_50%,transparent_100%)]" />
          </div>
          <span className="font-pixel text-[8px] tabular-nums text-cream/35">
            {Math.round(focus.xp)}/{focus.xpToNext}
          </span>
        </div>

        <div className="h-7 w-px bg-cream/10" />

        <button
          onClick={() => {
            audio.play('open');
            useGameStore.getState().openPanel('map');
          }}
          className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-left transition hover:bg-cream/5"
          title="Lobby switcher (L)"
        >
          <span className="hidden text-[11.5px] font-bold text-cream/85 md:inline">{current.name}</span>
          <span className="text-[9px] font-semibold text-cream/40">{dwellers} here</span>
          <Icon name="chevron" size={13} className="text-cream/40" />
        </button>

        <div
          className={`flex items-center gap-1 rounded-md px-1.5 py-1 ${
            connection === 'live' ? 'text-sage' : 'text-cream/35'
          }`}
          title={connection === 'live' ? 'Live with other dwellers' : 'Playing solo — your save is local'}
        >
          <Icon name={connection === 'live' ? 'wifi' : 'wifiOff'} size={12} />
          <span className="hidden font-pixel text-[8px] uppercase tracking-wider lg:inline">
            {connection === 'live' ? 'live' : 'solo'}
          </span>
        </div>

        <button
          onClick={() => {
            audio.play(menuOpen ? 'close' : 'open');
            setMenuOpen((v) => !v);
          }}
          aria-label="Settings"
          aria-expanded={menuOpen}
          className={`grid h-7 w-7 place-items-center rounded-lg transition ${
            menuOpen ? 'bg-cream/10 text-cream' : 'text-cream/35 hover:bg-cream/5 hover:text-cream'
          }`}
        >
          <Icon name="chevron" size={13} className={`transition ${menuOpen ? '' : 'rotate-180'}`} />
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={spring}
            className="cozy-card grain absolute left-0 top-[calc(100%+8px)] w-[212px] overflow-hidden p-1.5"
          >
            <div className="rounded-lg px-2.5 py-2">
              <p className="font-pixel text-[8px] uppercase tracking-[0.16em] text-cream/35">Signed in as</p>
              <p className="mt-0.5 truncate text-[11.5px] font-extrabold text-cream/85">
                {sessionKind === 'cloud' ? (email ?? 'cloud dweller') : `${name} · guest`}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-cream/35">
                {sessionKind === 'cloud' ? 'Save syncing to the cloud' : 'Save kept in this browser'}
              </p>
            </div>
            <div className="my-1 hairline" />
            <button
              onClick={() => {
                audio.play('close');
                setMenuOpen(false);
                void signOutCloud();
                useGameStore.getState().signOutLocal();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11.5px] font-extrabold text-cream/60 transition hover:bg-rose/15 hover:text-rose"
            >
              <Icon name="logout" size={13} />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
