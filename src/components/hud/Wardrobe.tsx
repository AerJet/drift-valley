import { useGameStore } from '../../store/useGameStore';
import { ANIMALS, PALETTES, PET_SPECIES, paletteById } from '../../types/game';
import { audio } from '../../services/audio';
import { Panel } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { Portrait } from '../ui/Portrait';
import { CozyButton } from '../ui/CozyButton';
import { bus } from '../../services/bus';

export function Wardrobe() {
  const profile = useGameStore((s) => s.profile);
  const st = useGameStore.getState();
  const close = () => useGameStore.getState().closePanel();

  const choose = (fn: () => void) => {
    fn();
    audio.play('tap');
    bus.emit('world:look', undefined);
  };

  return (
    <Panel
      title="Wardrobe"
      subtitle="Dress for the weather you wish you had"
      icon={<Icon name="shirt" size={15} />}
      onClose={close}
      width={370}
    >
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-cream/10 bg-dusk/50 p-2.5">
        <Portrait look={profile.look} size={68} className="border border-wood/60" />
        <div className="min-w-0 flex-1">
          <label className="pixel-label" htmlFor="dweller-name">
            Dweller name
          </label>
          <input
            id="dweller-name"
            value={profile.displayName}
            onChange={(e) => st.setName(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            maxLength={18}
            className="cozy-input mt-1 !py-1.5 !text-[13px]"
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            <span className="pixel-badge border-gold/30 text-gold">Lv {profile.focus.level}</span>
            <span className="pixel-badge">{profile.focusMinutes} focus min</span>
            <span className="pixel-badge">{profile.streakDays}d streak</span>
          </div>
        </div>
      </div>

      <div className="mb-1.5 flex items-center justify-between">
        <span className="pixel-label">Chibi animal</span>
        <span className="font-pixel text-[8px] uppercase tracking-wider text-cream/25">3 kinds</span>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-1.5">
        {ANIMALS.map((a) => (
          <button
            key={a.id}
            onClick={() => choose(() => st.setLook(a.id, profile.look.palette))}
            title={a.blurb}
            className={`rounded-xl border px-2 py-2 text-center transition ${
              profile.look.animal === a.id
                ? 'border-sage/60 bg-sage/20 ring-1 ring-sage/30'
                : 'border-cream/10 bg-cream/5 hover:border-sage/40'
            }`}
          >
            <Portrait look={{ ...profile.look, animal: a.id, petId: null }} size={44} className="mx-auto" />
            <span className="mt-1 block text-[11px] font-extrabold text-cream/85">{a.name}</span>
          </button>
        ))}
      </div>

      <div className="mb-1.5 flex items-center justify-between">
        <span className="pixel-label">Outfit palette</span>
        <span className="text-[10px] font-semibold text-cream/35">{paletteById(profile.look.palette).name}</span>
      </div>
      <div className="mb-4 grid grid-cols-7 gap-1.5">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            onClick={() => choose(() => st.setLook(profile.look.animal, p.id))}
            title={p.name}
            aria-label={p.name}
            className={`relative aspect-square rounded-lg border transition ${
              profile.look.palette === p.id ? 'border-cream/80 ring-2 ring-sage/40' : 'border-wood/50 hover:scale-105'
            }`}
            style={{ background: `linear-gradient(145deg, ${p.light}, ${p.body} 55%, ${p.shade})` }}
          >
            {profile.look.palette === p.id && (
              <span className="absolute inset-0 grid place-items-center text-ink">
                <Icon name="check" size={12} />
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mb-1.5 flex items-center justify-between">
        <span className="pixel-label">Companion</span>
        <span className="font-pixel text-[8px] uppercase tracking-wider text-cream/25">follows you</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {PET_SPECIES.map((p) => (
          <button
            key={p.id}
            onClick={() => choose(() => st.setPetSpecies(p.id))}
            title={p.blurb}
            className={`rounded-xl border px-2 py-2 text-center transition ${
              profile.look.petId === p.id
                ? 'border-sage/60 bg-sage/20 ring-1 ring-sage/30'
                : 'border-cream/10 bg-cream/5 hover:border-sage/40'
            }`}
          >
            <span className="mx-auto mb-1 block h-7 w-7 rounded-full" style={{ background: p.accent }} />
            <span className="text-[10.5px] font-extrabold text-cream/85">{p.name}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex justify-end">
        <CozyButton variant="primary" size="sm" onClick={close}>
          Done
        </CozyButton>
      </div>
    </Panel>
  );
}
