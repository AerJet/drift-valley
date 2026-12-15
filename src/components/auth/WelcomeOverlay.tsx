import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { isSupabaseConfigured, sendMagicLink } from '../../services/supabase';
import { audio } from '../../services/audio';
import { spring } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { CozyButton } from '../ui/CozyButton';

const RESEND_SECONDS = 60;

function PixelCrest() {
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
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setInterval(() => setResendIn((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [resendIn > 0]);

  const guest = () => {
    audio.play('chime');
    beginGuest();
  };

  const magic = async () => {
    if (busy || resendIn > 0) return;
    setError(null);
    if (!email.includes('@') || email.trim().length < 5) {
      setError('That does not look like an email yet.');
      audio.play('error');
      return;
    }
    setBusy(true);
    const res = await sendMagicLink(email.trim());
    setBusy(false);
    audio.play(res.ok ? 'pop' : 'error');
    if (res.ok) {
      setSentTo(email.trim());
      setResendIn(RESEND_SECONDS);
    } else {
      setError(res.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center px-4"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-dusk/25 via-dusk/10 to-dusk/70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_32%,rgba(25,21,36,0.35)_0%,rgba(25,21,36,0)_55%,rgba(25,21,36,0.55)_100%)]" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring, delay: 0.1 }}
        className="relative w-[440px] max-w-full"
      >
        <div className="mb-5 text-center">
          <PixelCrest />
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
            <AnimatePresence mode="wait" initial={false}>
              {sentTo ? (
                <motion.div
                  key="postbox"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={spring}
                  className="text-center"
                >
                  <div className="mx-auto mb-2.5 grid h-11 w-11 place-items-center rounded-full border border-sage/40 bg-sage/15">
                    <Icon name="check" size={18} className="text-sageLight" />
                  </div>
                  <p className="text-[12.5px] font-bold leading-relaxed text-cream/85">
                    Check your valley postbox! Click the magic link in your email to enter Drift Valley.
                  </p>
                  <p className="mt-1 text-[10.5px] font-semibold text-cream/40">Sent to {sentTo}</p>

                  <div className="mt-3 flex items-center justify-center gap-2">
                    <CozyButton
                      variant="sage"
                      size="sm"
                      onClick={() => void magic()}
                      disabled={busy || resendIn > 0}
                    >
                      {resendIn > 0 ? `Resend in ${resendIn}s` : busy ? 'Sending…' : 'Resend magic link'}
                    </CozyButton>
                    <button
                      onClick={() => {
                        audio.play('tap');
                        setSentTo(null);
                        setResendIn(0);
                      }}
                      className="text-[10px] font-bold text-cream/35 transition hover:text-cream/70"
                    >
                      use a different email
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={spring}
                >
                  <p className="mb-3 text-center text-[12px] font-semibold leading-relaxed text-cream/55">
                    A small pixel valley where your focus minutes grow the town. Sit at a desk, keep a timer, raise a
                    companion.
                  </p>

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
                      aria-label="Email address"
                    />
                    <CozyButton variant="sage" size="md" onClick={() => void magic()} disabled={busy}>
                      {busy ? 'Sending…' : 'Send Magic Link'}
                    </CozyButton>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 overflow-hidden rounded-lg bg-rose/15 px-2.5 py-2 text-[10.5px] font-bold text-rose"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!isSupabaseConfigured && (
                    <p className="mt-2.5 text-center text-[9.5px] font-semibold leading-relaxed text-cream/25">
                      Cloud sign-in needs Supabase keys — guest mode is the intended way to play on GitHub Pages.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-3.5 flex items-center justify-center gap-3 text-[9.5px] font-bold text-cream/25">
              <span className="flex items-center gap-1">
                <Icon name="lock" size={9} /> no password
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

            <div className="my-3 hairline" />

            <button
              onClick={guest}
              className="group flex w-full items-center justify-center gap-1.5 text-[10.5px] font-bold text-cream/35 underline-offset-4 transition hover:text-cream/75 hover:underline"
            >
              <Icon name="leaf" size={11} className="text-sage/60 transition group-hover:text-sage" />
              Continue as Guest (Local Save)
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
