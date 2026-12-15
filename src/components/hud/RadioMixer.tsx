import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { SOUNDSCAPES } from '../../types/game';
import { audio, ytCommand, ytEmbedUrl } from '../../services/audio';
import { Icon } from '../ui/Icon';
import { Slider } from '../ui/Slider';
import { spring } from '../ui/Panel';

const ICONS: Record<string, 'leaf' | 'rain' | 'sparkle' | 'chat'> = {
  windRiver: 'leaf',
  rain: 'rain',
  fireplace: 'sparkle',
  cafe: 'chat',
};

export function RadioMixer() {
  const [open, setOpen] = useState(false);
  const radio = useGameStore((s) => s.radio);
  const mixer = useGameStore((s) => s.mixer);
  const st = useGameStore.getState();
  const frameRef = useRef<HTMLIFrameElement>(null);

  /* keep the YouTube iframe in sync with the store */
  useEffect(() => {
    const iframe = frameRef.current;
    if (!iframe) return;
    const apply = () => {
      ytCommand(iframe, 'setVolume', [Math.round(radio.volume * 100)]);
      if (radio.playing) ytCommand(iframe, 'playVideo');
      else ytCommand(iframe, 'pauseVideo');
    };
    const t = window.setTimeout(apply, 900);
    return () => window.clearTimeout(t);
  }, [radio.playing, radio.volume, radio.videoId]);

  /* push mixer values into the Web Audio engine */
  useEffect(() => {
    audio.applyMixer(mixer);
  }, [mixer]);

  const activeSounds = Object.values(mixer).filter((v) => v > 0.01).length;

  return (
    <div className="pointer-events-auto w-[300px] max-w-[calc(100vw-2rem)]">
      <motion.div layout transition={spring} className="cozy-card grain overflow-hidden">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <button
            onClick={() => {
              st.toggleRadio();
              audio.play(radio.playing ? 'close' : 'chime');
            }}
            aria-label={radio.playing ? 'Pause radio' : 'Play radio'}
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-wood/70 bg-cream text-ink shadow-[0_2px_0_0_rgba(92,64,51,0.9)] transition active:translate-y-[1px]"
          >
            <Icon name={radio.playing ? 'pause' : 'play'} size={14} />
            {radio.playing && (
              <motion.span
                className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-sage"
                animate={{ opacity: [1, 0.25, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-pixel text-[8px] uppercase tracking-[0.16em] text-cream/35">On air</span>
              <div className="flex h-2 items-end gap-[1px]">
                {[0, 1, 2, 3].map((i) => (
                  <motion.span
                    key={i}
                    className="w-[2px] rounded-sm bg-sage"
                    animate={radio.playing ? { height: [3, 8, 4, 9, 5][i % 5] } : { height: 2 }}
                    transition={{ repeat: radio.playing ? Infinity : 0, duration: 1.1 + i * 0.23, repeatType: 'mirror' }}
                  />
                ))}
              </div>
            </div>
            <p className="truncate text-[11.5px] font-extrabold text-cream/85">{radio.track}</p>
          </div>

          <div className="flex w-20 items-center gap-1.5">
            <Icon name="volume" size={12} className="shrink-0 text-cream/35" />
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(radio.volume * 100)}
              aria-label="Radio volume"
              onChange={(e) => st.setRadioVolume(Number(e.target.value) / 100)}
              className="cozy-range"
              style={{ ['--range-fill' as string]: '#E8B44B', ['--range-pct' as string]: `${radio.volume * 100}%` }}
            />
          </div>

          <button
            onClick={() => {
              setOpen((v) => !v);
              audio.play(open ? 'close' : 'open');
            }}
            aria-label="Soundscape mixer"
            className="grid h-8 w-8 place-items-center rounded-lg border border-cream/10 text-cream/40 transition hover:bg-cream/10 hover:text-cream"
          >
            <Icon name="chevron" size={13} className={`transition ${open ? '' : 'rotate-180'}`} />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="overflow-hidden border-t border-cream/10"
            >
              <div className="space-y-2.5 px-3.5 pb-3 pt-2.5">
                <div className="flex items-center justify-between">
                  <span className="pixel-label">Soundscape</span>
                  <span className="font-pixel text-[8px] uppercase tracking-wider text-cream/30">{activeSounds} layers</span>
                </div>
                {SOUNDSCAPES.map((s) => (
                  <Slider
                    key={s.id}
                    label={s.name}
                    hint={s.blurb}
                    value={mixer[s.id]}
                    tint={s.tint}
                    icon={<Icon name={ICONS[s.id]} size={12} />}
                    onChange={(v) => {
                      st.setMixer(s.id, v);
                      audio.unlock();
                      audio.setMixer(s.id, v);
                    }}
                  />
                ))}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => {
                      st.resetMixer();
                      audio.play('tap');
                    }}
                    className="text-[10px] font-bold text-cream/35 transition hover:text-cream/70"
                  >
                    reset mix
                  </button>
                  <span className="keycap">R</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* the actual stream, held tiny so the panel stays clean */}
      {radio.playing && (
        <iframe
          ref={frameRef}
          title="Drift Valley Radio"
          src={ytEmbedUrl(radio.videoId)}
          allow="autoplay; encrypted-media"
          className="pointer-events-none absolute h-px w-px opacity-0"
          style={{ left: -9999, top: -9999 }}
        />
      )}
    </div>
  );
}
