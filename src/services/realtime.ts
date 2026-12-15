/**
 * Valley presence — Supabase Realtime when a project is configured,
 * a seamless solo fallback when it is not.
 *
 * The scene calls `valleyNet.publish()` ~8x/sec with its own presence
 * state; remote players are exposed through `onRemote` and are rendered
 * with per-frame interpolation (never snapped) by the scene.
 */
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { AvatarLook, ChatMessage, PresenceState, ZoneId } from '../types/game';
import { isSupabaseConfigured, supabase } from './supabase';

type RemoteHandler = (players: PresenceState[]) => void;
type ChatHandler = (msg: ChatMessage) => void;
type StatusHandler = (status: 'offline' | 'connecting' | 'live') => void;

class ValleyNet {
  private channel: RealtimeChannel | null = null;
  private self: PresenceState | null = null;
  private remoteHandler: RemoteHandler | null = null;
  private chatHandler: ChatHandler | null = null;
  private statusHandler: StatusHandler | null = null;
  private lastPublish = 0;

  get live() {
    return Boolean(this.channel);
  }

  onRemote(h: RemoteHandler) {
    this.remoteHandler = h;
  }
  onChat(h: ChatHandler) {
    this.chatHandler = h;
  }
  onStatus(h: StatusHandler) {
    this.statusHandler = h;
  }

  async join(zone: ZoneId, self: Omit<PresenceState, 'zone' | 'joinedAt' | 'clientId' | 'seed'>) {
    this.leave();
    this.self = {
      ...self,
      zone,
      clientId: Math.random().toString(36).slice(2),
      joinedAt: Date.now(),
      seed: Math.floor(Math.random() * 9999),
    };

    if (!supabase || !isSupabaseConfigured) {
      this.statusHandler?.('offline');
      this.remoteHandler?.([]);
      return;
    }

    this.statusHandler?.('connecting');
    const channel = supabase.channel(`drift-valley:${zone}`, {
      config: { presence: { key: self.playerId }, broadcast: { self: false } },
    });
    this.channel = channel;

    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState() as Record<string, unknown[]>;
      const players: PresenceState[] = [];
      Object.values(state).forEach((entries) => {
        entries.forEach((entry) => {
          const p = entry as unknown as PresenceState;
          if (p?.playerId && p.playerId !== self.playerId) players.push(p);
        });
      });
      this.remoteHandler?.(players);
      this.statusHandler?.('live');
    });

    channel.on('broadcast', { event: 'chat' }, ({ payload }) => {
      this.chatHandler?.(payload as ChatMessage);
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        if (this.self) void channel.track(this.self);
        this.statusHandler?.('live');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        this.statusHandler?.('offline');
      }
    });
  }

  publish(patch: Partial<PresenceState>) {
    if (!this.channel || !this.self) return;
    const now = performance.now();
    if (now - this.lastPublish < 110) return;
    this.lastPublish = now;
    this.self = { ...this.self, ...patch };
    void this.channel.track(this.self);
  }

  sendChat(msg: ChatMessage) {
    void this.channel?.send({ type: 'broadcast', event: 'chat', payload: msg });
  }

  sendWave(emoji: string) {
    void this.channel?.send({ type: 'broadcast', event: 'wave', payload: { playerId: this.self?.playerId, emoji } });
  }

  leave() {
    if (this.channel && supabase) void supabase.removeChannel(this.channel);
    this.channel = null;
  }
}

export const valleyNet = new ValleyNet();

export const guestLook = (animal: AvatarLook['animal'], palette: AvatarLook['palette']): AvatarLook => ({
  animal,
  palette,
  petId: null,
});
