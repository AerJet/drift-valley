import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { valleyNet } from '../../services/realtime';
import { bus } from '../../services/bus';
import { audio } from '../../services/audio';
import { Panel } from '../ui/Panel';
import { Icon } from '../ui/Icon';
import { paletteById, type ChatMessage } from '../../types/game';

export function ChatPanel() {
  const chat = useGameStore((s) => s.chat);
  const me = useGameStore((s) => s.userId);
  const name = useGameStore((s) => s.profile.displayName);
  const look = useGameStore((s) => s.profile.look);
  const connection = useGameStore((s) => s.connection);
  const dwellers = useGameStore((s) => s.dwellers);
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [chat.length]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const msg: ChatMessage = {
      id: `chat_${Date.now().toString(36)}`,
      authorId: me ?? 'local-dweller',
      authorName: name,
      text,
      ts: Date.now(),
      kind: 'chat',
      look,
    };
    useGameStore.getState().pushChat(msg);
    if (connection === 'live') valleyNet.sendChat(msg);
    bus.emit('world:bubble', { text });
    setDraft('');
    audio.play('pop');
  };

  return (
    <Panel
      title="Valley Chat"
      subtitle={connection === 'live' ? `${dwellers} dwellers nearby` : 'Solo save · messages stay on this device'}
      icon={<Icon name="chat" size={15} />}
      onClose={() => useGameStore.getState().closePanel()}
      width={370}
      bodyClassName="flex flex-col gap-2 !py-2"
    >
      <div ref={listRef} className="min-h-[180px] flex-1 space-y-2 overflow-y-auto pr-1" style={{ maxHeight: 300 }}>
        {chat.map((m) => {
          const own = m.authorId === me;
          if (m.kind === 'system') {
            return (
              <div key={m.id} className="mx-auto max-w-[92%] rounded-lg bg-sage/10 px-2.5 py-1.5 text-center">
                <p className="text-[10.5px] font-semibold leading-snug text-cream/45">{m.text}</p>
              </div>
            );
          }
          const tint = m.look ? paletteById(m.look.palette).body : '#8FA893';
          return (
            <div key={m.id} className={`flex items-end gap-2 ${own ? 'flex-row-reverse' : ''}`}>
              <span
                className="mb-1 h-5 w-5 shrink-0 rounded-md border border-cream/15"
                style={{ background: tint }}
                aria-hidden
              />
              <div className={`max-w-[78%] ${own ? 'items-end text-right' : ''}`}>
                <div className={`mb-0.5 text-[9.5px] font-bold ${own ? 'text-sage/70' : 'text-cream/35'}`}>{m.authorName}</div>
                <div
                  className={`rounded-2xl px-2.5 py-1.5 text-[11.5px] font-semibold leading-snug ${
                    own ? 'rounded-br-md bg-cream text-ink' : 'rounded-bl-md bg-dusk/80 text-cream/85 ring-1 ring-cream/10'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 border-t border-cream/10 pt-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
            e.stopPropagation();
          }}
          placeholder="Say something to the valley…"
          className="cozy-input flex-1"
          maxLength={180}
        />
        <button
          onClick={send}
          aria-label="Send"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-wood/70 bg-cream text-ink shadow-[0_2px_0_0_rgba(92,64,51,0.9)]"
        >
          <Icon name="arrow" size={14} />
        </button>
      </div>
      {connection !== 'live' && (
        <p className="text-[9.5px] font-semibold text-cream/25">
          Add Supabase keys to see other dwellers here — your messages still appear above your head.
        </p>
      )}
    </Panel>
  );
}
