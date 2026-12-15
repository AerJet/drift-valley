/**
 * Drift Valley audio.
 *  - Web Audio UI sounds (soft clicks / pops / chimes), synthesised, no files
 *  - Procedural soundscape mixer (wind+river, rain, fireplace, cafe murmur)
 *  - A YouTube iframe remote-control helper for the cottage radio/TV
 *
 * Everything is created lazily on the first user gesture so browsers
 * never block the AudioContext.
 */
import type { SoundscapeKey, UiSound } from '../types/game';

const noiseBuffer = (ctx: AudioContext, seconds = 3, brown = false) => {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    } else {
      data[i] = white;
    }
  }
  return buffer;
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private uiGain: GainNode | null = null;
  private channels = new Map<SoundscapeKey, { gain: GainNode; sources: AudioScheduledSourceNode[] }>();
  private timers: number[] = [];
  private started = false;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.uiGain = this.ctx.createGain();
      this.uiGain.gain.value = 0.5;
      this.uiGain.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensure();
    if (!ctx || this.started) return;
    this.started = true;
    this.buildChannels();
  }

  /* ── UI sounds ── */
  play(kind: UiSound) {
    const ctx = this.ensure();
    if (!ctx || !this.uiGain) return;
    const t = ctx.currentTime;
    const out = this.uiGain;

    const blip = (freq: number, dur: number, gain: number, type: OscillatorType, slideTo?: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    switch (kind) {
      case 'tap':
        blip(660, 0.055, 0.12, 'triangle', 520);
        break;
      case 'pop':
        blip(420, 0.09, 0.16, 'sine', 900);
        break;
      case 'open':
        blip(340, 0.16, 0.11, 'sine', 620);
        blip(680, 0.2, 0.05, 'triangle', 880);
        break;
      case 'close':
        blip(520, 0.14, 0.1, 'sine', 300);
        break;
      case 'chime':
        [880, 1174, 1568].forEach((f, i) => {
          window.setTimeout(() => blip(f, 0.5, 0.09, 'sine'), i * 70);
        });
        break;
      case 'error':
        blip(220, 0.18, 0.12, 'square', 160);
        break;
    }
  }

  /* ── soundscapes ── */
  private buildChannels() {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const white = noiseBuffer(ctx, 3);
    const brown = noiseBuffer(ctx, 4, true);

    const make = (key: SoundscapeKey, build: (gain: GainNode) => AudioScheduledSourceNode[]) => {
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      gain.connect(this.master as GainNode);
      const sources = build(gain);
      this.channels.set(key, { gain, sources });
    };

    /* wind + river: low filtered noise with a slow swell, plus a brighter river band */
    make('windRiver', (gain) => {
      const wind = ctx.createBufferSource();
      wind.buffer = white;
      wind.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain).connect(lp.frequency);
      wind.connect(lp).connect(windGain).connect(gain);

      const river = ctx.createBufferSource();
      river.buffer = white;
      river.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400;
      bp.Q.value = 0.6;
      const riverGain = ctx.createGain();
      riverGain.gain.value = 0.18;
      river.connect(bp).connect(riverGain).connect(gain);

      wind.start();
      river.start();
      lfo.start();
      return [wind, river, lfo];
    });

    /* rain: hiss + occasional droplets */
    make('rain', (gain) => {
      const rain = ctx.createBufferSource();
      rain.buffer = white;
      rain.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 900;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 7200;
      const g = ctx.createGain();
      g.gain.value = 0.34;
      rain.connect(hp).connect(lp).connect(g).connect(gain);
      rain.start();

      const drip = () => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const dg = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400 + Math.random() * 900, now);
        osc.frequency.exponentialRampToValueAtTime(500, now + 0.09);
        dg.gain.setValueAtTime(0.0001, now);
        dg.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
        dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.connect(dg).connect(gain);
        osc.start(now);
        osc.stop(now + 0.16);
      };
      this.timers.push(window.setInterval(() => Math.random() > 0.4 && drip(), 900));
      return [rain];
    });

    /* fireplace: brown rumble + crackles */
    make('fireplace', (gain) => {
      const fire = ctx.createBufferSource();
      fire.buffer = brown;
      fire.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      const g = ctx.createGain();
      g.gain.value = 0.6;
      fire.connect(lp).connect(g).connect(gain);
      fire.start();

      const crackle = () => {
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = white;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2600;
        bp.Q.value = 1.2;
        const cg = ctx.createGain();
        const dur = 0.03 + Math.random() * 0.05;
        cg.gain.setValueAtTime(0.0001, now);
        cg.gain.exponentialRampToValueAtTime(0.09 + Math.random() * 0.12, now + 0.004);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp).connect(cg).connect(gain);
        src.start(now);
        src.stop(now + dur + 0.02);
      };
      this.timers.push(window.setInterval(() => Math.random() > 0.55 && crackle(), 420));
      return [fire];
    });

    /* cafe: murmur band with slow swell + soft cup clinks */
    make('cafe', (gain) => {
      const murmur = ctx.createBufferSource();
      murmur.buffer = white;
      murmur.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 520;
      bp.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.17;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.22;
      lfo.connect(lfoGain).connect(g.gain);
      murmur.connect(bp).connect(g).connect(gain);
      murmur.start();
      lfo.start();

      const clink = () => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const cg = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 2200 + Math.random() * 1200;
        cg.gain.setValueAtTime(0.0001, now);
        cg.gain.exponentialRampToValueAtTime(0.028, now + 0.006);
        cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        osc.connect(cg).connect(gain);
        osc.start(now);
        osc.stop(now + 0.4);
      };
      this.timers.push(window.setInterval(() => Math.random() > 0.7 && clink(), 2600));
      return [murmur, lfo];
    });
  }

  setMixer(key: SoundscapeKey, volume: number) {
    const ctx = this.ensure();
    const ch = this.channels.get(key);
    if (!ctx || !ch) return;
    const target = Math.max(0.0001, Math.min(1, volume)) * 0.5;
    ch.gain.gain.cancelScheduledValues(ctx.currentTime);
    ch.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.35);
  }

  applyMixer(map: Record<SoundscapeKey, number>) {
    (Object.keys(map) as SoundscapeKey[]).forEach((k) => this.setMixer(k, map[k]));
  }

  dispose() {
    this.timers.forEach((t) => window.clearInterval(t));
    this.timers = [];
    this.channels.forEach((c) => c.sources.forEach((s) => s.stop()));
    this.channels.clear();
    this.started = false;
  }
}

export const audio = new AudioEngine();

/* ── YouTube iframe control (radio / cottage TV) ─────────────── */

const YT_ORIGIN = 'https://www.youtube.com';

export function ytCommand(iframe: HTMLIFrameElement | null, func: string, args: unknown[] = []) {
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), YT_ORIGIN);
}

export function ytEmbedUrl(videoId: string) {
  const params = new URLSearchParams({
    autoplay: '1',
    controls: '0',
    disablekb: '1',
    modestbranding: '1',
    loop: '1',
    playlist: videoId,
    playsinline: '1',
    rel: '0',
    enablejsapi: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}
