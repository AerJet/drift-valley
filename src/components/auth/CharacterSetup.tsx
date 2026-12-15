import { motion } from 'framer-motion';
import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { ANIMALS, PALETTES, PET_SPECIES, type AnimalKind, type PaletteId, type PetSpecies } from '../../types/game';
import { audio } from '../../services/audio';
import { spring } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { Portrait } from '../ui/Portrait';
import { CozyButton } from '../ui/CozyButton';

export function CharacterSetup() {
  const profile = useGameStore((s) => s.profile);
  const complete = useGameStore((s) => s.completeOnboarding);
  const [name, setName] = useState(profile.displayName === 'Wanderer' ? '' : profile.displayName);
  const [animal, setAnimal] = useState<AnimalKind>(profile.look.animal);
  const [palette, setPalette] = useState<PaletteId>(profile.look.palette);
  const [pet, setPet] = useState<PetSpecies>(profile.look.petId ?? 'shiba');

  const look = { animal, palette, petId: pet };

  const start = () => {
    audio.play('chime');
    complete(name || 'Wanderer', animal, palette, pet);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center overflow-y-auto px-4 py-6"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-dusk/70 via-dusk/45 to-dusk/90" />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        className="cozy-card grain relative w-[520px] max-w-full overflow-hidden"
      >
        <div className="flex items-center gap-2 border-b border-cream/10 px-4 py-3">
          <Icon name="sparkle" size={15} className="text-gold" />
          <div>
            <h2 className="font-pixel text-[11px] uppercase tracking-[0.16em] text-cream/90">A traveler arrives</h2>
            <p className="text-[10.5px] font-semibold text-cream/40">One minute of setup, then the valley is yours.</p>
          </div>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-[128px_1fr]">
          <div className="flex flex-col items-center gap-2 rounded-xl border border-cream/10 bg-dusk/40 p-2.5">
            <Portrait look={look} size={96} />
            <div className="text-center">
              <p className="text-[12.5px] font-extrabold text-cream/90">{name || 'Wanderer'}</p>
              <p className="font-pixel text-[8px] uppercase tracking-wider text-cream/35">
                {ANIMALS.find((a) => a.id === animal)?.name} · {PET_SPECIES.find((p) => p.id === pet)?.name}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="pixel-label" htmlFor="traveler-name">
                Display name
              </label>
              <input
                id="traveler-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="Wanderer"
                maxLength={18}
                autoFocus
                className="cozy-input mt-1"
              />
            </div>

            <div>
              <span className="pixel-label">Chibi animal</span>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {ANIMALS.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => {
                      setAnimal(a.id);
                      audio.play('tap');
                    }}
                    className={`rounded-xl border px-1.5 py-1.5 transition ${
                      animal === a.id ? 'border-sage/60 bg-sage/20' : 'border-cream/10 bg-cream/5 hover:border-sage/40'
                    }`}
                  >
                    <Portrait look={{ animal: a.id, palette, petId: null }} size={38} className="mx-auto" />
                    <span className="mt-0.5 block text-center text-[10.5px] font-extrabold text-cream/85">{a.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="pixel-label">Outfit palette</span>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPalette(p.id);
                      audio.play('tap');
                    }}
                    aria-label={p.name}
                    className={`relative aspect-square rounded-md border transition ${
                      palette === p.id ? 'border-cream/80 ring-2 ring-sage/40' : 'border-wood/50 hover:scale-105'
                    }`}
                    style={{ background: `linear-gradient(145deg, ${p.light}, ${p.body} 55%, ${p.shade})` }}
                  >
                    {palette === p.id && (
                      <span className="absolute inset-0 grid place-items-center text-ink">
                        <Icon name="check" size={10} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="pixel-label">Starter companion</span>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {PET_SPECIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPet(p.id);
                      audio.play('tap');
                    }}
                    title={p.blurb}
                    className={`rounded-xl border px-1.5 py-1.5 transition ${
                      pet === p.id ? 'border-sage/60 bg-sage/20' : 'border-cream/10 bg-cream/5 hover:border-sage/40'
                    }`}
                  >
                    <span className="mx-auto block h-5 w-5 rounded-full border border-cream/20" style={{ background: p.accent }} />
                    <span className="mt-1 block text-center text-[10px] font-extrabold text-cream/85">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-cream/10 px-4 py-3">
          <p className="max-w-[240px] text-[10px] font-semibold leading-snug text-cream/30">
            Everything can change later in the wardrobe (V).
          </p>
          <CozyButton variant="primary" size="md" onClick={start} icon={<Icon name="arrow" size={13} />}>
            Walk into Drift Valley
          </CozyButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
