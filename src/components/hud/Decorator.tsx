import { motion } from 'framer-motion';
import { useGameStore, FURNITURE_COST } from '../../store/useGameStore';
import { FURNITURE_CATALOG } from '../../types/game';
import { audio } from '../../services/audio';
import { bus } from '../../services/bus';
import { Panel } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { CozyButton } from '../ui/CozyButton';

export function Decorator() {
  const gold = useGameStore((s) => s.profile.shards.gold);
  const furniture = useGameStore((s) => s.furniture);
  const st = useGameStore.getState();
  const close = () => useGameStore.getState().closePanel();

  return (
    <Panel
      title="Cottage Decorator"
      subtitle={`${furniture.length} pieces placed · ${gold} gold shards`}
      icon={<Icon name="home" size={15} />}
      onClose={close}
      width={390}
    >
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-sage/25 bg-sage/10 px-2.5 py-2">
        <Icon name="sparkle" size={13} className="shrink-0 text-sage" />
        <p className="text-[10.5px] font-semibold leading-snug text-cream/60">
          New pieces land in your cottage right away. Every focus session earns the shards.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {FURNITURE_CATALOG.map((item) => {
          const cost = FURNITURE_COST[item.kind];
          const afford = gold >= cost;
          return (
            <motion.button
              key={item.kind}
              whileHover={{ y: -1 }}
              disabled={!afford}
              onClick={() => {
                const ok = st.placeFurniture(item.kind);
                audio.play(ok ? 'chime' : 'error');
              }}
              className={`flex items-center gap-2 rounded-xl border px-2 py-2 text-left transition ${
                afford ? 'border-cream/12 bg-cream/5 hover:border-sage/50 hover:bg-sage/10' : 'border-cream/8 bg-cream/5 opacity-45'
              }`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cream/10 bg-dusk/60 text-sage">
                <Icon name={item.kind === 'radio' || item.kind === 'tv' ? 'radio' : item.kind === 'bed' ? 'moon' : item.kind === 'plant' ? 'leaf' : item.kind === 'bookshelf' ? 'book' : 'home'} size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-extrabold text-cream/85">{item.name}</span>
                <span className={`font-pixel text-[8px] uppercase tracking-wider ${afford ? 'text-gold' : 'text-cream/30'}`}>
                  {cost} gold
                </span>
              </span>
              <Icon name="plus" size={12} className="text-cream/25" />
            </motion.button>
          );
        })}
      </div>

      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="pixel-label">Placed in your cottage</span>
          <span className="font-pixel text-[8px] text-cream/25">{furniture.length}</span>
        </div>
        <div className="max-h-[128px] space-y-1 overflow-y-auto pr-0.5">
          {furniture.length === 0 && <p className="py-2 text-center text-[11px] font-semibold text-cream/30">Bare floor. Very minimalist.</p>}
          {furniture.map((f) => (
            <div key={f.id} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-cream/5">
              <span className="h-2 w-2 rounded-[2px]" style={{ background: f.palette === 'wood' ? '#8E6749' : f.palette === 'sage' ? '#8FA893' : f.palette === 'violet' ? '#C9B6E4' : '#FAF3E0' }} />
              <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-cream/70">{f.name}</span>
              <button
                onClick={() => {
                  st.removeFurniture(f.id);
                  audio.play('close');
                }}
                aria-label="Remove"
                className="rounded p-0.5 text-cream/25 transition hover:text-rose"
              >
                <Icon name="trash" size={11} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <CozyButton
          size="sm"
          variant="sage"
          icon={<Icon name="home" size={12} />}
          onClick={() => {
            bus.emit('world:goto', { zone: 'cottage' });
            close();
          }}
        >
          Visit cottage
        </CozyButton>
        <CozyButton size="sm" variant="ghost" onClick={close}>
          Close
        </CozyButton>
      </div>
    </Panel>
  );
}
