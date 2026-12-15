import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { audio } from '../../services/audio';
import { spring } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { TopPill } from './TopPill';
import { FocusBar } from './FocusBar';
import { RadioMixer } from './RadioMixer';
import { IconDock } from './IconDock';
import { MapPanel } from './MapPanel';
import { ChatPanel } from './ChatPanel';
import { Wardrobe } from './Wardrobe';
import { Decorator } from './Decorator';
import { ShrinePanel } from './ShrinePanel';
import { FishingGame } from '../extras/FishingGame';
import { Toast } from '../Toast';
import { ZONE_LIST } from '../../game/world/zones';

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable;
}

function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const st = useGameStore.getState();
      const toggle = (panel: Parameters<typeof st.togglePanel>[0]) => {
        e.preventDefault();
        audio.play(st.hud === panel ? 'close' : 'open');
        st.togglePanel(panel);
      };
      switch (key) {
        case 'f':
          toggle('focus');
          break;
        case 't':
          toggle('todos');
          break;
        case 'g':
          toggle('habits');
          break;
        case 'l':
        case 'k':
          toggle('map');
          break;
        case 'v':
          toggle('wardrobe');
          break;
        case 'b':
          toggle('decorator');
          break;
        case 'c':
          toggle('chat');
          break;
        case 's':
          toggle('shrine');
          break;
        case 'u':
          e.preventDefault();
          audio.play('tap');
          st.toggleZen();
          break;
        case 'escape':
          if (st.hud !== 'none') {
            e.preventDefault();
            audio.play('close');
            st.closePanel();
          }
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

function ZoneTitle() {
  const zone = useGameStore((s) => s.zone);
  const zen = useGameStore((s) => s.zen);
  const def = ZONE_LIST.find((z) => z.id === zone) ?? ZONE_LIST[0];

  return (
    <AnimatePresence mode="wait">
      {!zen && (
        <motion.div
          key={zone}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ ...spring, delay: 0.15 }}
          className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2"
        >
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            className="cozy-card-soft flex flex-col items-center gap-0.5 px-4 py-2"
          >
            <span className="font-pixel text-[11px] uppercase tracking-[0.2em] text-cream/90">{def.name}</span>
            <span className="text-[10px] font-semibold text-cream/35">{def.subtitle}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function HudRoot() {
  const hud = useGameStore((s) => s.hud);
  const zen = useGameStore((s) => s.zen);
  useShortcuts();

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      <div className="absolute left-4 top-4">
        <TopPill />
      </div>

      {!zen && (
        <>
          <ZoneTitle />
          <div className="absolute bottom-4 left-4">
            <FocusBar />
          </div>
          <div className="absolute bottom-4 right-4">
            <RadioMixer />
          </div>
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <IconDock />
          </div>
        </>
      )}

      {zen && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => {
            audio.play('tap');
            useGameStore.getState().toggleZen();
          }}
          className="pointer-events-auto absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-cream/10 bg-dusk/60 px-3 py-2 text-cream/50 backdrop-blur-md transition hover:text-cream"
        >
          <Icon name="eye" size={14} />
          <span className="text-[10.5px] font-bold">Show the HUD</span>
          <span className="keycap">U</span>
        </motion.button>
      )}

      <AnimatePresence>
        {hud !== 'none' && hud !== 'focus' && hud !== 'todos' && hud !== 'habits' && hud !== 'radio' && hud !== 'profile' && hud !== 'fishing' && (
          <motion.div
            key={hud}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto absolute right-[84px] top-1/2 max-h-[80vh] -translate-y-1/2"
          >
            {hud === 'map' && <MapPanel />}
            {hud === 'chat' && <ChatPanel />}
            {hud === 'wardrobe' && <Wardrobe />}
            {hud === 'decorator' && <Decorator />}
            {hud === 'shrine' && <ShrinePanel />}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{hud === 'fishing' && <FishingGame />}</AnimatePresence>

      <Toast />
    </div>
  );
}
