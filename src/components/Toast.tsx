import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { spring } from './ui/Panel';

const TONES = {
  gold: { dot: 'bg-gold', text: 'text-goldLight', border: 'border-gold/30' },
  star: { dot: 'bg-star', text: 'text-starLight', border: 'border-star/40' },
  sage: { dot: 'bg-sage', text: 'text-sageLight', border: 'border-sage/40' },
} as const;

export function Toast() {
  const toast = useGameStore((s) => s.toast);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => {
      if (useGameStore.getState().toast?.id === toast.id) useGameStore.setState({ toast: null });
    }, 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div className="pointer-events-none absolute bottom-[188px] left-1/2 z-30 -translate-x-1/2 sm:bottom-[92px]">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={spring}
            className={`cozy-card flex items-center gap-2 border px-3.5 py-2 ${TONES[toast.tone].border}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${TONES[toast.tone].dot}`} />
            <span className={`text-[11.5px] font-bold ${TONES[toast.tone].text}`}>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
