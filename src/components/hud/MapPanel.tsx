import { motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { ZONE_LIST } from '../../game/world/zones';
import { LIGHTING, type LightingMode } from '../../types/game';
import { bus } from '../../services/bus';
import { audio } from '../../services/audio';
import { Panel } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { CozyButton } from '../ui/CozyButton';

const ZONE_ICONS: Record<string, 'fish' | 'book' | 'radio' | 'home' | 'shrine'> = {
  pier: 'fish',
  library: 'book',
  cafe: 'radio',
  cottage: 'home',
  town: 'shrine',
};

const LIGHT_MODES: { id: LightingMode; label: string; icon: 'sun' | 'sparkle' | 'rain' }[] = [
  { id: 'day', label: 'Day', icon: 'sun' },
  { id: 'sunset', label: 'Sunset', icon: 'sparkle' },
  { id: 'rainyNight', label: 'Rainy night', icon: 'rain' },
];

export function MapPanel() {
  const zone = useGameStore((s) => s.zone);
  const lighting = useGameStore((s) => s.lighting);
  const auto = useGameStore((s) => s.autoLighting);
  const dwellers = useGameStore((s) => s.dwellers);
  const close = () => useGameStore.getState().closePanel();

  return (
    <Panel
      title="Valley Map"
      subtitle="Five quiet places, one long river"
      icon={<Icon name="map" size={15} />}
      onClose={close}
      width={370}
    >
      {/* a little hand-drawn map */}
      <div className="relative mb-3 h-[132px] overflow-hidden rounded-xl border border-cream/10 bg-dusk/60">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(143,168,147,0.22),transparent_60%)]" />
        <svg viewBox="0 0 340 132" className="absolute inset-0 h-full w-full">
          <path d="M-10 96 C 60 78, 90 108, 150 96 S 250 62, 350 84" fill="none" stroke="#4C8B93" strokeWidth="9" strokeLinecap="round" opacity="0.55" />
          <path d="M-10 96 C 60 78, 90 108, 150 96 S 250 62, 350 84" fill="none" stroke="#8FCBC0" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" strokeDasharray="5 7" />
          <path d="M40 80 L92 56 L150 62 L214 48 L286 70" fill="none" stroke="#5C4033" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <circle cx="96" cy="54" r="13" fill="rgba(250,243,224,0.12)" stroke="rgba(250,243,224,0.25)" />
          <circle cx="216" cy="46" r="13" fill="rgba(250,243,224,0.12)" stroke="rgba(250,243,224,0.25)" />
          <circle cx="150" cy="62" r="10" fill="rgba(143,168,147,0.3)" stroke="rgba(143,168,147,0.6)" />
          <circle cx="52" cy="92" r="9" fill="rgba(201,182,228,0.2)" stroke="rgba(201,182,228,0.5)" />
        </svg>
        {ZONE_LIST.map((z) => {
          const pos: Record<string, [number, number]> = {
            town: [150, 62],
            cafe: [96, 54],
            library: [216, 46],
            cottage: [52, 92],
            pier: [258, 92],
          };
          const [x, y] = pos[z.id] ?? [150, 62];
          const here = z.id === zone;
          return (
            <span
              key={z.id}
              className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 font-pixel text-[7.5px] uppercase tracking-wider ${
                here ? 'bg-cream text-ink shadow' : 'text-cream/55'
              }`}
              style={{ left: `${(x / 340) * 100}%`, top: `${(y / 132) * 100 + 8}%` }}
            >
              {z.name.replace('Your ', '')}
            </span>
          );
        })}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-dusk/70 px-1.5 py-0.5">
          <Icon name="users" size={9} className="text-sage" />
          <span className="font-pixel text-[7.5px] uppercase tracking-wider text-cream/60">{dwellers} dwellers</span>
        </div>
      </div>

      <div className="space-y-1">
        {ZONE_LIST.map((z) => (
          <motion.button
            key={z.id}
            whileHover={{ x: 2 }}
            onClick={() => {
              audio.play('pop');
              bus.emit('world:goto', { zone: z.id });
              close();
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition ${
              z.id === zone ? 'bg-sage/20 ring-1 ring-sage/40' : 'hover:bg-cream/5'
            }`}
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cream/10 bg-dusk/60 text-sage">
              <Icon name={ZONE_ICONS[z.id] ?? 'shrine'} size={14} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-extrabold text-cream/90">{z.name}</span>
              <span className="block truncate text-[10px] font-semibold text-cream/40">{z.subtitle}</span>
            </span>
            {z.id === zone ? (
              <span className="pixel-badge border-sage/40 text-[8px] text-sage">you are here</span>
            ) : (
              <Icon name="arrow" size={13} className="text-cream/25" />
            )}
          </motion.button>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-cream/10 bg-dusk/40 p-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="pixel-label">Light</span>
          <button
            onClick={() => {
              useGameStore.getState().toggleAutoLighting();
              audio.play('tap');
            }}
            className={`rounded-md px-2 py-0.5 font-pixel text-[8px] uppercase tracking-wider transition ${
              auto ? 'bg-sage/25 text-cream' : 'text-cream/30 hover:text-cream/60'
            }`}
          >
            {auto ? 'auto' : 'manual'}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {LIGHT_MODES.map((m) => (
            <CozyButton
              key={m.id}
              size="sm"
              variant={lighting === m.id ? 'sage' : 'ghost'}
              icon={<Icon name={m.icon} size={12} />}
              onClick={() => useGameStore.getState().setLighting(m.id)}
              className="justify-center"
            >
              {m.label}
            </CozyButton>
          ))}
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-cream/30">{LIGHTING[lighting].caption}</p>
      </div>
    </Panel>
  );
}
