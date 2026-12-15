import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { audio } from '../../services/audio';
import { Icon, type IconName } from '../ui/Icon';
import { spring } from '../ui/Panel';
import type { HudPanel } from '../../types/game';

interface DockItem {
  id: Exclude<HudPanel, 'none' | 'focus' | 'todos' | 'habits' | 'radio' | 'profile' | 'fishing'>;
  label: string;
  key: string;
  icon: IconName;
}

const ITEMS: DockItem[] = [
  { id: 'wardrobe', label: 'Wardrobe', key: 'V', icon: 'shirt' },
  { id: 'decorator', label: 'Cottage Decor', key: 'B', icon: 'home' },
  { id: 'map', label: 'Valley Map', key: 'K', icon: 'map' },
  { id: 'chat', label: 'Valley Chat', key: 'C', icon: 'chat' },
  { id: 'shrine', label: 'Valley Shrine', key: 'S', icon: 'shrine' },
];

export function IconDock() {
  const hud = useGameStore((s) => s.hud);
  const zen = useGameStore((s) => s.zen);
  const unread = useGameStore((s) => Math.max(0, s.chat.length - 2));

  return (
    <div className="pointer-events-auto flex flex-col items-end gap-1.5">
      {ITEMS.map((item) => {
        const active = hud === item.id;
        return (
          <div key={item.id} className="group relative flex items-center">
            <div className="pointer-events-none absolute right-[52px] flex translate-x-1 items-center gap-2 whitespace-nowrap rounded-lg border border-cream/10 bg-dusk/90 px-2 py-1 opacity-0 shadow-cozy backdrop-blur-md transition duration-150 group-hover:translate-x-0 group-hover:opacity-100">
              <span className="text-[10.5px] font-extrabold text-cream/85">{item.label}</span>
              <span className="keycap">{item.key}</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              transition={spring}
              onClick={() => {
                audio.play(active ? 'close' : 'open');
                useGameStore.getState().togglePanel(item.id);
              }}
              aria-label={item.label}
              className={`dock-btn ${active ? 'dock-btn-active' : ''}`}
            >
              <Icon name={item.icon} size={17} />
              {item.id === 'chat' && unread > 0 && !active && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full border border-dusk bg-rose px-1 font-pixel text-[8px] text-ink">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
              {active && <span className="absolute -left-2 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-sage" />}
            </motion.button>
          </div>
        );
      })}

      <div className="my-1 h-px w-6 bg-cream/12" />

      <div className="group relative flex items-center">
        <div className="pointer-events-none absolute right-[52px] whitespace-nowrap rounded-lg border border-cream/10 bg-dusk/90 px-2 py-1 opacity-0 shadow-cozy backdrop-blur-md transition group-hover:opacity-100">
          <span className="text-[10.5px] font-extrabold text-cream/85">{zen ? 'Show the HUD' : 'Zen mode'}</span>
          <span className="keycap ml-2">U</span>
        </div>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          transition={spring}
          onClick={() => {
            audio.play('tap');
            useGameStore.getState().toggleZen();
          }}
          aria-label="Zen mode"
          className={`dock-btn ${zen ? 'dock-btn-active' : ''}`}
        >
          <Icon name="eye" size={17} />
        </motion.button>
      </div>
    </div>
  );
}
