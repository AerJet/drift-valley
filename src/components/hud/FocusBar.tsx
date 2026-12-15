import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { formatMMSS } from '../../lib/format';
import { Icon } from '../ui/Icon';
import { spring } from '../ui/Panel';
import { audio } from '../../services/audio';
import type { HabitIcon } from '../../types/game';

type Tab = 'timer' | 'todos' | 'habits';

const MODE_LABEL: Record<string, string> = {
  focus: 'Focus',
  shortBreak: 'Short break',
  longBreak: 'Long break',
  custom: 'Custom session',
};

const HABIT_ICONS: { id: HabitIcon; label: string }[] = [
  { id: 'leaf', label: 'Grow' },
  { id: 'sun', label: 'Morning' },
  { id: 'moon', label: 'Evening' },
  { id: 'drop', label: 'Water' },
  { id: 'book', label: 'Read' },
  { id: 'star', label: 'Care' },
];

function TimerRing({ progress }: { progress: number }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-[52px] w-[52px] shrink-0 place-items-center">
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="24" cy="24" r={r} fill="rgba(25,21,36,0.55)" stroke="rgba(250,243,224,0.12)" strokeWidth="3.5" />
        <motion.circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          animate={{ strokeDashoffset: c * (1 - progress) }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8FA893" />
            <stop offset="100%" stopColor="#F6D68C" />
          </linearGradient>
        </defs>
      </svg>
      <span className="relative font-pixel text-[9px] tabular-nums text-cream/70">
        {Math.round(progress * 100)}%
      </span>
    </div>
  );
}

export function FocusBar() {
  const hud = useGameStore((s) => s.hud);
  const expanded = hud === 'focus' || hud === 'todos' || hud === 'habits';
  const tab: Tab = hud === 'todos' ? 'todos' : hud === 'habits' ? 'habits' : 'timer';
  const [todoDraft, setTodoDraft] = useState('');
  const [habitDraft, setHabitDraft] = useState('');
  const [habitIcon, setHabitIcon] = useState<HabitIcon>('leaf');

  const timer = useGameStore((s) => s.timer);
  const customMinutes = useGameStore((s) => s.customMinutes);
  const todos = useGameStore((s) => s.todos);
  const habits = useGameStore((s) => s.habits);
  const streak = useGameStore((s) => s.profile.streakDays);
  const focusMinutes = useGameStore((s) => s.profile.focusMinutes);

  const progress = useMemo(() => {
    if (timer.durationMs <= 0) return 0;
    return 1 - timer.remainingMs / timer.durationMs;
  }, [timer.remainingMs, timer.durationMs]);

  const openTodos = todos.filter((t) => !t.done).length;
  const starred = todos.find((t) => t.starred && !t.done) ?? todos.find((t) => !t.done);
  const running = timer.phase === 'running';
  const st = useGameStore.getState();

  const addTodo = () => {
    if (!todoDraft.trim()) return;
    st.addTodo(todoDraft);
    setTodoDraft('');
    audio.play('pop');
  };

  const addHabit = () => {
    if (!habitDraft.trim()) return;
    st.addHabit(habitDraft, habitIcon);
    setHabitDraft('');
    audio.play('pop');
  };

  return (
    <motion.div layout transition={spring} className="pointer-events-auto w-[340px] max-w-[calc(100vw-2rem)]">
      <motion.div layout className="cozy-card grain relative overflow-hidden">
        {/* ── collapsed header ── */}
        <div className="flex items-center gap-3 px-3 py-2.5">
          <TimerRing progress={progress} />

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <motion.span
                key={formatMMSS(timer.remainingMs)}
                initial={{ opacity: 0.6, y: -1 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-pixel text-[22px] leading-none tabular-nums text-cream text-shadow-cozy"
              >
                {formatMMSS(timer.remainingMs)}
              </motion.span>
              {timer.together && (
                <span className="pixel-badge border-sage/40 text-[8px] text-sage">{timer.togetherRoomCode || 'ROOM'}</span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-cream/40">
              <span>{MODE_LABEL[timer.mode]}</span>
              <span className="h-1 w-1 rounded-full bg-cream/25" />
              <span className={running ? 'text-sage' : ''}>{running ? 'running' : timer.phase === 'paused' ? 'paused' : 'ready'}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                if (running) {
                  st.pauseTimer();
                  audio.play('close');
                } else {
                  st.startTimer();
                  audio.play('pop');
                }
              }}
              aria-label={running ? 'Pause focus' : 'Start focus'}
              className="grid h-9 w-9 place-items-center rounded-xl border border-wood/70 bg-cream text-ink shadow-[0_2px_0_0_rgba(92,64,51,0.9)] transition hover:bg-[#FFFBF0] active:translate-y-[1px]"
            >
              <Icon name={running ? 'pause' : 'play'} size={14} />
            </button>
            <button
              onClick={() => {
                st.resetTimer();
                audio.play('tap');
              }}
              aria-label="Reset timer"
              className="grid h-9 w-9 place-items-center rounded-xl border border-cream/10 bg-cream/5 text-cream/55 transition hover:bg-cream/10 hover:text-cream"
            >
              <Icon name="reset" size={14} />
            </button>
            <button
              onClick={() => {
                audio.play(expanded ? 'close' : 'open');
                if (expanded) useGameStore.getState().closePanel();
                else useGameStore.getState().openPanel('focus');
              }}
              aria-label={expanded ? 'Collapse focus bar' : 'Expand focus bar'}
              className="grid h-9 w-9 place-items-center rounded-xl border border-cream/8 text-cream/40 transition hover:bg-cream/10 hover:text-cream"
            >
              <Icon name="chevron" size={14} className={`transition ${expanded ? '' : 'rotate-180'}`} />
            </button>
          </div>
        </div>

        {/* ticker line: today's star task + streak */}
        <div className="flex items-center gap-2 border-t border-cream/8 px-3 py-1.5">
          <span className="grid h-4 w-4 place-items-center rounded text-gold">
            <Icon name="star" size={10} />
          </span>
          <p className="min-w-0 flex-1 truncate text-[10.5px] font-semibold text-cream/45">
            {starred ? starred.text : 'Add a task and the valley will keep score'}
          </p>
          <span className="flex items-center gap-1 font-pixel text-[8px] uppercase tracking-wider text-cream/35">
            <Icon name="leaf" size={9} className="text-sage" />
            {streak}d · {focusMinutes}m
          </span>
          <span className="keycap hidden sm:inline-flex">F</span>
        </div>

        {/* ── expanded body ── */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="overflow-hidden border-t border-cream/10"
            >
              <div className="flex items-center gap-1 px-2 pt-2">
                {(
                  [
                    { id: 'timer', label: 'Timer', icon: 'timer', key: 'F' },
                    { id: 'todos', label: `To-Dos${openTodos ? ` ${openTodos}` : ''}`, icon: 'list', key: 'T' },
                    { id: 'habits', label: 'Habits', icon: 'leaf', key: 'G' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      audio.play('tap');
                      useGameStore.getState().openPanel(t.id === 'timer' ? 'focus' : t.id);
                    }}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-extrabold transition ${
                      tab === t.id ? 'bg-sage/20 text-cream ring-1 ring-sage/35' : 'text-cream/45 hover:bg-cream/5'
                    }`}
                  >
                    <Icon name={t.icon} size={12} />
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-3">
                {tab === 'timer' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: 'focus', label: 'Focus', mins: 25 },
                        { id: 'shortBreak', label: 'Short', mins: 5 },
                        { id: 'longBreak', label: 'Long', mins: 15 },
                      ].map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            st.setTimerMode(p.id as 'focus' | 'shortBreak' | 'longBreak');
                            audio.play('tap');
                          }}
                          className={`whitespace-nowrap rounded-lg border px-1 py-1.5 text-[10px] font-extrabold transition ${
                            timer.mode === p.id
                              ? 'border-sage/50 bg-sage/20 text-cream'
                              : 'border-cream/10 bg-cream/5 text-cream/55 hover:text-cream'
                          }`}
                        >
                          {p.label}
                          <span className="ml-1 font-pixel text-[8px] text-cream/35">{p.mins}</span>
                        </button>
                      ))}
                      <button
                        onClick={() => {
                          st.setTimerMode('custom', customMinutes);
                          audio.play('tap');
                        }}
                        className={`rounded-lg border px-1 py-1.5 text-[10.5px] font-extrabold transition ${
                          timer.mode === 'custom'
                            ? 'border-sage/50 bg-sage/20 text-cream'
                            : 'border-cream/10 bg-cream/5 text-cream/55 hover:text-cream'
                        }`}
                      >
                        Custom
                      </button>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-cream/10 bg-dusk/40 px-2.5 py-2">
                      <span className="text-[10.5px] font-bold text-cream/55">Length</span>
                      <div className="ml-auto flex items-center gap-1.5">
                        <button
                          onClick={() => st.setCustomMinutes(customMinutes - 5)}
                          className="grid h-6 w-6 place-items-center rounded-md border border-cream/12 text-cream/60 transition hover:bg-cream/10"
                        >
                          −
                        </button>
                        <span className="w-14 text-center font-pixel text-[12px] tabular-nums text-cream">
                          {customMinutes}m
                        </span>
                        <button
                          onClick={() => st.setCustomMinutes(customMinutes + 5)}
                          className="grid h-6 w-6 place-items-center rounded-md border border-cream/12 text-cream/60 transition hover:bg-cream/10"
                        >
                          +
                        </button>
                        <button
                          onClick={() => {
                            st.setTimerMode('custom', customMinutes);
                            audio.play('pop');
                          }}
                          className="ml-1 rounded-md bg-cream px-2 py-1 font-pixel text-[8px] uppercase tracking-wider text-ink"
                        >
                          set
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-cream/10 bg-dusk/40 px-2.5 py-2">
                      <button
                        onClick={() => {
                          st.toggleTogether();
                          audio.play('tap');
                        }}
                        className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                          timer.together ? 'bg-sage/25 text-cream' : 'text-cream/50 hover:bg-cream/5'
                        }`}
                      >
                        <Icon name="users" size={12} />
                        {timer.together ? 'Together' : 'Solo'}
                      </button>
                      <div className="h-5 w-px bg-cream/10" />
                      <button
                        onClick={() => {
                          st.toggleTogether();
                          audio.play('tap');
                        }}
                        className={`rounded-md px-2 py-0.5 font-pixel text-[9px] uppercase tracking-wider transition ${
                          timer.together ? 'text-cream/30' : 'text-sage'
                        }`}
                      >
                        {timer.together ? 'go solo' : 'go together'}
                      </button>
                      {timer.together && (
                        <div className="ml-auto flex items-center gap-1.5">
                          <span className="font-pixel text-[11px] tracking-[0.3em] text-sageLight">{timer.togetherRoomCode}</span>
                          <button
                            onClick={() => {
                              void navigator.clipboard?.writeText(timer.togetherRoomCode);
                              st.notify('Room code copied — share it with a friend', 'sage');
                              audio.play('pop');
                            }}
                            className="rounded border border-cream/12 px-1.5 py-0.5 text-[9px] font-bold text-cream/50 hover:bg-cream/10"
                          >
                            copy
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="px-1 text-[10px] leading-relaxed text-cream/30">
                      Sit at any desk or bench in the valley to study with a badge over your head. Together rooms pair your
                      timer with a friend’s.
                    </p>
                  </div>
                )}

                {tab === 'todos' && (
                  <div className="space-y-2">
                    <div className="flex gap-1.5">
                      <input
                        value={todoDraft}
                        onChange={(e) => setTodoDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') addTodo();
                          e.stopPropagation();
                        }}
                        placeholder="What are you tending today?"
                        className="cozy-input flex-1"
                        maxLength={90}
                      />
                      <button
                        onClick={addTodo}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-wood/70 bg-cream text-ink shadow-[0_2px_0_0_rgba(92,64,51,0.9)]"
                        aria-label="Add task"
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                    <div className="max-h-[168px] space-y-1 overflow-y-auto pr-0.5">
                      {todos.length === 0 && (
                        <p className="px-1 py-4 text-center text-[11px] font-semibold text-cream/30">
                          A short list is a kind list.
                        </p>
                      )}
                      {todos.map((t) => (
                        <motion.div
                          layout
                          key={t.id}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 transition hover:bg-cream/5"
                        >
                          <button
                            onClick={() => {
                              st.toggleTodo(t.id);
                              audio.play(t.done ? 'tap' : 'pop');
                            }}
                            aria-label={t.done ? 'Mark not done' : 'Mark done'}
                            className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition ${
                              t.done ? 'border-sage/60 bg-sage/70 text-ink' : 'border-cream/20 bg-dusk/50 text-transparent hover:border-sage/50'
                            }`}
                          >
                            <Icon name="check" size={11} />
                          </button>
                          <span
                            className={`min-w-0 flex-1 truncate text-[12px] font-semibold ${
                              t.done ? 'text-cream/25 line-through' : 'text-cream/85'
                            }`}
                          >
                            {t.text}
                          </span>
                          <button
                            onClick={() => st.starTodo(t.id)}
                            aria-label="Star for today"
                            className={`shrink-0 rounded p-0.5 transition ${t.starred ? 'text-gold' : 'text-cream/15 hover:text-gold/60'}`}
                          >
                            <Icon name="star" size={11} />
                          </button>
                          <button
                            onClick={() => st.removeTodo(t.id)}
                            aria-label="Remove task"
                            className="shrink-0 rounded p-0.5 text-cream/0 transition group-hover:text-cream/30 hover:!text-rose"
                          >
                            <Icon name="trash" size={11} />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'habits' && (
                  <div className="space-y-2">
                    <div className="flex gap-1.5">
                      <input
                        value={habitDraft}
                        onChange={(e) => setHabitDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') addHabit();
                          e.stopPropagation();
                        }}
                        placeholder="A small daily habit…"
                        className="cozy-input flex-1"
                        maxLength={70}
                      />
                      <button
                        onClick={addHabit}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-wood/70 bg-cream text-ink shadow-[0_2px_0_0_rgba(92,64,51,0.9)]"
                        aria-label="Add habit"
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                    <div className="flex gap-1">
                      {HABIT_ICONS.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => setHabitIcon(h.id)}
                          title={h.label}
                          className={`flex-1 rounded-md border py-1 text-[9px] font-bold transition ${
                            habitIcon === h.id ? 'border-sage/50 bg-sage/20 text-cream' : 'border-cream/8 text-cream/35 hover:text-cream/70'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                    <div className="max-h-[150px] space-y-1 overflow-y-auto pr-0.5">
                      {habits.length === 0 && (
                        <p className="px-1 py-3 text-center text-[11px] font-semibold text-cream/30">
                          Habits grow the shrine a little every day.
                        </p>
                      )}
                      {habits.map((h) => {
                        const today = new Date().toISOString().slice(0, 10);
                        const doneToday = h.lastDone === today;
                        return (
                          <div key={h.id} className="flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-cream/5">
                            <button
                              onClick={() => {
                                st.toggleHabit(h.id);
                                audio.play(doneToday ? 'tap' : 'chime');
                              }}
                              aria-label="Toggle today"
                              className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition ${
                                doneToday ? 'border-sage/60 bg-sage/80 text-ink' : 'border-cream/20 text-transparent hover:border-sage/50'
                              }`}
                            >
                              <Icon name="leaf" size={10} />
                            </button>
                            <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-cream/85">{h.text}</span>
                            <div className="flex items-center gap-[3px]">
                              {h.week.map((d, i) => (
                                <span
                                  key={i}
                                  className={`h-1.5 w-1.5 rounded-[2px] ${d ? 'bg-sage' : 'bg-cream/12'}`}
                                />
                              ))}
                            </div>
                            <span className="w-6 text-right font-pixel text-[9px] text-cream/40">{h.streak}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
