import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { isSupabaseConfigured, sendMagicLink, signInWithOAuth } from '../../services/supabase';
import { audio } from '../../services/audio';
import { spring } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { CozyButton } from '../ui/CozyButton';

function PixelLogo() {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-2 flex items-end gap-1.5">
        {[
          { h: 8, c: '#6F9C66' },
          { h: 13, c: '#8FA893' },
          { h: 6, c: '#5C8859' },
          { h: 11, c: '#A4C98E' },
          { h: 9, c: '#6F9C66' },
        ].map((b, i) => (
          <motion.span
            key={i}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: b.h * 2, opacity: 1 }}
            transition={{ ...spring, delay: 0.1 + i * 0.05 }}
            className="w-[6px] rounded-t-[2px]"
            style={{ background: b.c }}
          />
        ))}
        <span className="ml-1 h-[6px] w-[6px] rotate-45 bg-gold" />
      </div>
      <h1 className="font-pixel text-[26px] leading-none tracking-[0.06em] text-cream drop-shadow-[0_2px_0_rgba(25,21,36,0.6)] sm:text-[32px]">
        Drift&nbsp;Valley
      </h1>
      <p className="mt-2 text-[11.5px] font-bold uppercase tracking-[0.28em] text-cream/40">a cozy focus valley</p>
    </div>
  );
}

export function WelcomeOverlay() {
  const dwellers = useGameStore((s) => s.dwellers);
  const beginGuest = useGameStore((s) => s.beginGuest);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const guest = () => {
    audio.play('chime');
    beginGuest();
  };

  const magic = async () => {
    if (!email.includes('@')) {
      setStatus({ ok: false, message: 'That does not look like an email yet.' });
      return;
    }
    setBusy(true);
    const res = await sendMagicLink(email.trim());
    setBusy(false);
    setStatus(res);
    audio.play(res.ok ? 'pop' : 'error');
  };

  const oauth = async (provider: 'google' | 'github') => {
    audio.play('tap');
    const res = await signInWithOAuth(provider);
    setStatus(res);
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-dusk/25 via-dusk/10 to-dusk/70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_32%,rgba(25,21,36,0.35)_0%,rgba(25,21,36,0)_55%,rgba(25,21,36,0.55)_100%)]" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring, delay: 0.1 }}
        className="relative w-[440px] max-w-full"
      >
        <div className="mb-5 text-center">
          <PixelLogo />
        </div>

        <div className="cozy-card grain overflow-hidden">
          <div className="flex items-center justify-between border-b border-cream/10 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sage" />
              </span>
              <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-cream/55">
                {dwellers} dweller{dwellers === 1 ? '' : 's'} in the valley
              </span>
            </div>
            <span className="font-pixel text-[8px] uppercase tracking-[0.14em] text-cream/25">est. now</span>
          </div>

          <div className="px-4 pb-4 pt-3.5">
            <p className="mb-3 text-center text-[12px] font-semibold leading-relaxed text-cream/55">
              A small pixel valley where your focus minutes grow the town. Sit at a desk, keep a timer, raise a companion.
            </p>

            <CozyButton variant="primary" size="lg" full onClick={guest} icon={<Icon name="leaf" size={15} />}>
              Enter as Guest
              <span className="ml-1 font-pixel text-[8px] uppercase tracking-wider text-ink/50">local save</span>
            </CozyButton>

            <div className="my-3 flex items-center gap-2">
              <div className="hairline" />
              <span className="shrink-0 font-pixel text-[8px] uppercase tracking-[0.18em] text-cream/25">or keep it in the cloud</span>
              <div className="hairline" />
            </div>

            <div className="flex gap-1.5">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void magic();
                  e.stopPropagation();
                }}
                type="email"
                placeholder="you@valley.com"
                className="cozy-input flex-1"
              />
              <CozyButton variant="sage" size="md" onClick={magic} disabled={busy}>
                {busy ? 'Sending…' : 'Magic link'}
              </CozyButton>
            </div>

            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <CozyButton size="sm" variant="ghost" onClick={() => void oauth('google')} icon={<Icon name="lock" size={11} />}>
                Continue with Google
              </CozyButton>
              <CozyButton size="sm" variant="ghost" onClick={() => void oauth('github')} icon={<Icon name="lock" size={11} />}>
                Continue with GitHub
              </CozyButton>
            </div>

            <AnimatePresence>
              {status && (
                <motion.div
                  initial={{ opacity: 0, y: -4, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`mt-2 overflow-hidden rounded-lg px-2.5 py-2 text-[10.5px] font-bold ${
                    status.ok ? 'bg-sage/15 text-sageLight' : 'bg-rose/15 text-rose'
                  }`}
                >
                  {status.message}
                </motion.div>
              )}
            </AnimatePresence>

            {!isSupabaseConfigured && (
              <p className="mt-2.5 text-center text-[9.5px] font-semibold leading-relaxed text-cream/25">
                Cloud sign-in needs Supabase keys — guest mode is the intended way to play on GitHub Pages.
              </p>
            )}

            <div className="mt-3 flex items-center justify-center gap-3 text-[9.5px] font-bold text-cream/25">
              <span className="flex items-center gap-1">
                <Icon name="lock" size={9} /> no account
              </span>
              <span className="h-1 w-1 rounded-full bg-cream/20" />
              <span className="flex items-center gap-1">
                <Icon name="check" size={9} /> saves in this browser
              </span>
              <span className="h-1 w-1 rounded-full bg-cream/20" />
              <span className="flex items-center gap-1">
                <Icon name="users" size={9} /> drift with friends
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
