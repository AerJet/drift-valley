/**
 * Tiny typed event bus between React (HUD) and the Phaser scene.
 * Nothing in the game reaches into React, and no React component
 * touches a Phaser object directly — they talk through this.
 */
import type { LightingMode, ZoneId } from '../types/game';

export type WorldEventMap = {
  'world:goto': { zone: ZoneId; spawnId?: string };
  'world:lighting': LightingMode;
  'world:look': void;
  'world:focus-start': void;
  'world:focus-stop': void;
  'world:wave': string;
  'world:bubble': { text: string };
  'world:fishing-start': void;
  'world:radio': { playing: boolean };
  'world:ready': void;
  'world:zone-changed': ZoneId;
};

type Handler<K extends keyof WorldEventMap> = (payload: WorldEventMap[K]) => void;

const listeners = new Map<string, Set<Handler<never>>>();

export const bus = {
  on<K extends keyof WorldEventMap>(event: K, handler: Handler<K>): () => void {
    const set = listeners.get(event) ?? new Set();
    set.add(handler as unknown as Handler<never>);
    listeners.set(event, set);
    return () => {
      set.delete(handler as unknown as Handler<never>);
    };
  },
  emit<K extends keyof WorldEventMap>(event: K, payload: WorldEventMap[K]): void {
    listeners.get(event)?.forEach((h) => (h as unknown as Handler<K>)(payload));
  },
};
