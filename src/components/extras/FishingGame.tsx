import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { audio } from '../../services/audio';
import { spring } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { CozyButton } from '../ui/CozyButton';

const CASTS = 3;

export function FishingGame() {
  const gold = useGameStore((s) => s.profile.shards.gold);
  const [target, setTarget] = useState(() => 34 + Math.random() * 32);
  const [marker, setMarker] = useState(50);
  const [active, setActive] = useState(true);
  const [casts, setCasts] = useState(CASTS);
  const [caught, setCaught] = useState(0);
  const [feedback, setFeedback] = useState<'hit' | 'miss' | null>(null);
  const posRef = useRef(50);
  const dirRef = useRef(1);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const targetRef = useRef(target);
  targetRef.current = target;

  const stop = () => {
    setActive(false);
    cancelAnimationFrame(rafRef.current);
  };

  const close = () => {
    stop();
    useGameStore.getState().closePanel();
  };

  const reset = useCallback(() => {
    setTarget(28 + Math.random() * 44);
    posRef.current = 50;
    dirRef.current = 1;
    setMarker(50);
    setActive(true);
  }, []);

  useEffect(() => {
    if (!active) return;
    lastRef.current = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - lastRef.current) / 1000);
      lastRef.current = t;
      posRef.current += dirRef.current * dt * 72;
      if (posRef.current >= 100) {
        posRef.current = 100;
        dirRef.current = -1;
      } else if (posRef.current <= 0) {
        posRef.current = 0;
        dirRef.current = 1;
      }
      setMarker(posRef.current);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, reset]);

  const strike = useCallback(() => {
    if (!active) return;
    stop();
    const hit = Math.abs(posRef.current - targetRef.current) < 9;
    setFeedback(hit ? 'hit' : 'miss');
    if (hit) {
      useGameStore.getState().castLine();
      audio.play('chime');
      setCaught((c) => c + 1);
    } else {
      audio.play('error');
    }
    setCasts((c) => c - 1);
  }, [active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (casts > 0) strike();
      }
      if (e.code === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const next = () => {
    if (casts <= 0) {
      close();
      return;
    }
    setFeedback(null);
    reset();
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 grid place-items-center bg-duskDeep/55 px-4 backdrop-blur-[2px]">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={spring}
        className="cozy-card grain w-[420px] max-w-full overflow-hidden"
      >
        <div className="relative h-[104px] overflow-hidden border-b border-cream/10 bg-gradient-to-b from-[#3C7280] to-[#2F5A6B]">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <motion.span
              key={i}
              className="absolute h-[2px] rounded-full bg-[#8FCBC0]/40"
              style={{ left: `${8 + i * 15}%`, top: `${26 + (i % 3) * 18}%`, width: 12 + (i % 3) * 10 }}
              animate={{ x: [0, 8, 0], opacity: [0.35, 0.7, 0.35] }}
              transition={{ repeat: Infinity, duration: 3 + i * 0.4, ease: 'easeInOut' }}
            />
          ))}
          <div className="absolute left-3 top-2.5 flex items-center gap-1.5 rounded-md bg-dusk/60 px-2 py-1">
            <Icon name="fish" size={11} className="text-[#8FCBC0]" />
            <span className="font-pixel text-[8px] uppercase tracking-[0.14em] text-cream/70">Riverside pier</span>
          </div>
          <div className="absolute bottom-2 right-3 flex items-center gap-1.5">
            <span className="font-pixel text-[8px] uppercase tracking-wider text-cream/50">{casts} casts left</span>
          </div>
          <h2 className="absolute bottom-2 left-3 font-pixel text-[13px] uppercase tracking-[0.12em] text-cream">
            Cast a line
          </h2>
        </div>

        <div className="px-4 pb-4 pt-3">
          <p className="mb-2 text-[11px] font-semibold text-cream/45">
            Stop the float inside the shimmer. Three casts — it is a break, not a catch.
          </p>

          <div className="relative mb-3 h-[168px] overflow-hidden rounded-xl border border-cream/10 bg-gradient-to-b from-[#2F5A6B] to-[#3C7280]">
            {/* depth marks */}
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="absolute left-0 right-0 h-px bg-cream/5" style={{ top: `${i * 20 + 10}%` }} />
            ))}
            {/* shimmer band */}
            <motion.div
              className="absolute left-0 right-0 border-y border-sage/40 bg-gradient-to-r from-sage/10 via-sage/35 to-sage/10"
              style={{ top: `${target - 9}%`, height: '18%' }}
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
            />
            <span
              className="absolute right-2 translate-y-1/2 font-pixel text-[7.5px] uppercase tracking-wider text-sage/70"
              style={{ top: `${target}%` }}
            >
              shimmer
            </span>

            {/* the float */}
            <div className="absolute left-6 right-6" style={{ top: `${marker}%` }}>
              <div className="relative -translate-y-1/2">
                <div className="absolute left-0 right-0 h-[2px] rounded-full bg-cream/25" />
                <div className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-[4px] border border-wood/70 bg-gradient-to-b from-rose to-[#C07C7C] shadow-[0_2px_0_rgba(25,21,36,0.5)]" style={{ left: '50%' }} />
                <div className="absolute -top-[3px] left-1/2 h-[7px] w-[2px] -translate-x-1/2 bg-cream/70" />
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {feedback && (
              <motion.div
                key={feedback}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`mb-2 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                  feedback === 'hit' ? 'bg-sage/20 text-sageLight' : 'bg-rose/15 text-rose'
                }`}
              >
                {feedback === 'hit' ? 'A river glimmer — shards for your cottage.' : 'It slipped away. Breathe, then cast again.'}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2">
            {active ? (
              <CozyButton variant="primary" size="md" full onClick={strike}>
                Strike
                <span className="keycap ml-1">space</span>
              </CozyButton>
            ) : casts > 0 ? (
              <CozyButton variant="primary" size="md" full onClick={next}>
                Cast again
              </CozyButton>
            ) : (
              <CozyButton variant="primary" size="md" full onClick={close}>
                Back to the pier — {caught}/{CASTS} caught
              </CozyButton>
            )}
            <div className="flex shrink-0 flex-col items-end leading-tight">
              <span className="font-pixel text-[8px] uppercase tracking-wider text-cream/30">gold</span>
              <span className="font-pixel text-[11px] tabular-nums text-gold">{gold}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
