import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { formatMinutes } from '../../lib/format';
import { Panel } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { spring } from '../ui/Panel';

export function ShrinePanel() {
  const shrine = useGameStore((s) => s.shrine);
  const total = shrine.reduce((acc, g) => acc + g.progressMinutes, 0);

  return (
    <Panel
      title="Valley Shrine"
      subtitle={`${formatMinutes(total)} of focus gathered by the whole valley`}
      icon={<Icon name="shrine" size={15} />}
      onClose={() => useGameStore.getState().closePanel()}
      width={390}
    >
      <div className="mb-4 relative overflow-hidden rounded-xl border border-star/25 bg-gradient-to-b from-star/15 to-dusk/40 px-3 py-3">
        <div className="absolute -right-3 -top-3 h-16 w-16 rounded-full bg-star/20 blur-xl" />
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-star/30 bg-dusk/50 text-star">
            <Icon name="sparkle" size={16} />
          </span>
          <div>
            <p className="font-pixel text-[9px] uppercase tracking-[0.18em] text-star/70">Community goal</p>
            <p className="text-[12px] font-extrabold text-cream/90">Every session lifts the shrine a little</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {shrine.map((g) => {
          const pct = Math.min(1, g.progressMinutes / g.targetMinutes);
          const done = g.progressMinutes >= g.targetMinutes;
          return (
            <div key={g.id} className="rounded-xl border border-cream/10 bg-dusk/40 p-2.5">
              <div className="mb-1 flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate text-[12px] font-extrabold text-cream/90">{g.title}</span>
                {done ? (
                  <span className="pixel-badge border-sage/40 text-[8px] text-sage">unlocked</span>
                ) : (
                  <span className="font-pixel text-[8.5px] tabular-nums text-cream/40">
                    {Math.round(pct * 100)}%
                  </span>
                )}
              </div>
              <p className="mb-2 text-[10.5px] font-semibold leading-snug text-cream/45">{g.description}</p>
              <div className="relative h-2 overflow-hidden rounded-full bg-cream/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(2, pct * 100)}%` }}
                  transition={spring}
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sageDeep via-sage to-star"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[9.5px] font-bold text-cream/35">
                <span>
                  {formatMinutes(g.progressMinutes)} / {formatMinutes(g.targetMinutes)}
                </span>
                <span className="text-star/60">reward · {g.reward}</span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-cream/30">
        Everyone’s focus minutes — solo or together — count toward the same shrine. With Supabase connected the total is
        shared live across the valley.
      </p>
    </Panel>
  );
}
