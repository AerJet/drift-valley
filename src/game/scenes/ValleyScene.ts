import Phaser from 'phaser';
import {
  ANIMALS,
  LIGHTING,
  PALETTES,
  type AvatarLook,
  type Interactable,
  type LightingMode,
  type PresenceState,
  type Rect,
  type Vec2,
  type ZoneId,
} from '../../types/game';
import { ZONES, type Decor, type ZoneLayout } from '../world/zones';
import { buildGround } from '../art/ground';
import { addShadow, furnitureTexture, propTexture } from '../art/props';
import {
  fireflyTexture,
  fishTexture,
  keycapTexture,
  plate,
  rainTexture,
  smokeTexture,
  sparkleTexture,
  studyBadgeTexture,
  vignetteTexture,
  waterFrames,
} from '../art/fx';
import { Hero } from '../entities/Hero';
import { petTexture } from '../art/characters';
import { useGameStore } from '../../store/useGameStore';
import { bus } from '../../services/bus';
import { audio } from '../../services/audio';
import { valleyNet } from '../../services/realtime';
import { formatMMSS } from '../../lib/format';

interface SceneData {
  zone: ZoneId;
  spawnId?: string;
}

interface RemoteVisual {
  hero: Hero;
  target: Vec2;
  lastSeen: number;
  focusing: boolean;
}

interface Npc {
  hero: Hero;
  home: Vec2;
  target: Vec2;
  nextThink: number;
  nextChat: number;
}

/* The prettiest corners of the town square, drifted between slowly while
   the Welcome Screen is up so the valley reads as a living lofi loop. */
const SCENIC_VIEWS: Vec2[] = [
  { x: 233, y: 318 }, // cafe patio, morning light
  { x: 700, y: 330 }, // sunlit plaza & shrine fountain
  { x: 700, y: 812 }, // riverside bridge
];

const NPC_LINES = [
  'the river is high today',
  'did you see the shrine?',
  'I’m on my third page',
  'the cafe has cardamom buns',
  'rain later, I think',
  'my pet stole my pencil',
  'one more pomodoro…',
  'the library lamp is my favourite',
];

export class ValleyScene extends Phaser.Scene {
  private sceneData!: SceneData;
  private layout!: ZoneLayout;
  private hero!: Hero;
  private pet!: Phaser.GameObjects.Sprite;
  private petShadow?: Phaser.GameObjects.Image;
  private petFrame = 0;
  private petTimer = 0;

  private walls: Phaser.GameObjects.Rectangle[] = [];
  private npcs: Npc[] = [];
  private remotes = new Map<string, RemoteVisual>();
  private waterSprites: Phaser.GameObjects.TileSprite[] = [];
  private waterFrames: string[] = [];
  private waterFrame = 0;
  private waterTimer = 0;

  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private interactKey!: Phaser.Input.Keyboard.Key;

  private prompt!: Phaser.GameObjects.Container;
  private promptLabel!: Phaser.GameObjects.Text;
  private promptAction!: Phaser.GameObjects.Text;
  private current?: Interactable;

  private focusBadge!: Phaser.GameObjects.Container;
  private focusBadgeText!: Phaser.GameObjects.Text;

  private lightRect!: Phaser.GameObjects.Rectangle;
  private vignette!: Phaser.GameObjects.Image;
  private rain?: Phaser.GameObjects.Particles.ParticleEmitter;
  private fireflies?: Phaser.GameObjects.Particles.ParticleEmitter;
  private smoke?: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkles: Phaser.GameObjects.Particles.ParticleEmitter | null = null;

  private unsubStore: (() => void) | null = null;
  private unsubBus: Array<() => void> = [];
  private lastPublish = 0;
  private transitionLock = false;
  private cinematic = false;
  private cinematicViews: Vec2[] = [];
  private cinematicIndex = 0;

  constructor() {
    super('valley');
  }

  /* ══════════════════════════════════════════════════════════════
     create
     ══════════════════════════════════════════════════════════════ */

  create(data: SceneData) {
    const state = useGameStore.getState();
    this.sceneData = { zone: data?.zone ?? state.zone, spawnId: data?.spawnId };
    const zoneId = this.sceneData.zone;
    this.layout = ZONES[zoneId];
    const def = this.layout.def;

    this.cameras.main.fadeIn(360, 25, 21, 36);
    this.physics.world.setBounds(this.layout.bounds.x, this.layout.bounds.y, this.layout.bounds.w, this.layout.bounds.h);

    /* ── ground ── */
    const groundKey = buildGround(this, {
      key: `ground_${zoneId}`,
      width: def.width,
      height: def.height,
      base: this.layout.ground.mode === 'floor' ? 'floor' : this.layout.ground.mode,
      paths: this.layout.paths,
      plaza: this.layout.plaza,
      water: this.layout.water,
      interior: def.interior,
      wallHeight: this.layout.ground.mode === 'floor' ? this.layout.ground.wallHeight : 96,
      seed: 23 + zoneId.length * 7,
    });
    this.add.image(0, 0, groundKey).setOrigin(0, 0).setDepth(-1000);

    /* ── animated water ── */
    if (this.layout.water) {
      this.waterFrames = waterFrames(this);
      const w = this.layout.water;
      const water = this.add
        .tileSprite(w.x, w.y, w.w, w.h, this.waterFrames[0])
        .setOrigin(0, 0)
        .setDepth(-900);
      /* shore foam sits above the water */
      const foam = this.add
        .tileSprite(w.x, w.y - 4, w.w, 6, 'water_0')
        .setOrigin(0, 0)
        .setDepth(-880)
        .setAlpha(0.28);
      this.waterSprites.push(water, foam);
    }

    /* ── colliders ── */
    def.colliders.forEach((r: Rect) => {
      const rect = this.add.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, 0xff3366, 0);
      this.physics.add.existing(rect, true);
      this.walls.push(rect);
    });

    /* ── decor ── */
    this.layout.decor.forEach((d: Decor) => this.placeDecor(d.key, d.x, d.y, d));
    this.layout.overlay?.forEach((d: Decor) => {
      const key = propTexture(this, d.key);
      const img = this.add.image(d.x, d.y, key).setOrigin(0.5, 0.5).setDepth(9500).setAlpha(d.alpha ?? 1);
      if (d.scale) img.setScale(d.scale);
    });

    /* ── cottage furniture from the store ── */
    if (zoneId === 'cottage') {
      useGameStore
        .getState()
        .furniture.filter((f) => f.zone === 'cottage')
        .forEach((f) => {
          const key = furnitureTexture(this, `fur_${f.kind}`);
          const img = this.add.image(f.pos.x, f.pos.y, key).setOrigin(0.5, 1).setDepth(f.pos.y);
          if (f.kind === 'rug') img.setDepth(f.pos.y - 40);
          if (f.kind === 'window') img.setDepth(-950);
        });
    }

    /* ── player ── */
    const spawn = this.sceneData.spawnId
      ? def.doors.find((d) => d.id === this.sceneData.spawnId)?.stand ?? def.spawn.pos
      : def.spawn.pos;
    this.hero = new Hero(this, spawn.x, spawn.y, state.profile.look);
    this.hero.setDepth(spawn.y);
    this.walls.forEach((wall) => this.physics.add.collider(this.hero, wall));

    /* ── pet ── */
    const pet = state.pets[0];
    if (pet) {
      petTexture(this, pet.species, 0);
      petTexture(this, pet.species, 1);
      this.petShadow = this.add
        .image(spawn.x - 18, spawn.y + 2, this.hero.shadow.texture.key)
        .setDisplaySize(18, 7)
        .setAlpha(0.5)
        .setDepth(spawn.y - 2);
      this.pet = this.add
        .sprite(spawn.x - 18, spawn.y + 2, `pet_${pet.species}_0`)
        .setOrigin(0.5, 1)
        .setDepth(spawn.y);
    }

    /* ── villagers ── */
    this.spawnNpcs(zoneId);

    /* ── focus badge ── */
    const badgeKey = studyBadgeTexture(this);
    this.focusBadgeText = this.add
      .text(30, 12, '25:00', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '9px',
        color: '#FAF3E0',
      })
      .setOrigin(0.5, 0.5);
    this.focusBadge = this.add
      .container(spawn.x, spawn.y - 78, [this.add.image(0, 0, badgeKey).setOrigin(0.5), this.focusBadgeText])
      .setDepth(9200)
      .setAlpha(0);

    /* ── interactive prompt ── */
    const capKey = keycapTexture(this);
    const promptPlate = plate(this, 'plate_prompt', 132, 26);
    this.promptLabel = this.add
      .text(34, 0, '', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: '700',
        color: '#FAF3E0',
      })
      .setOrigin(0, 0.5);
    this.promptAction = this.add
      .text(20, 0, 'E', { fontFamily: 'Silkscreen, monospace', fontSize: '9px', color: '#3B2D2A' })
      .setOrigin(0.5, 0.5);
    this.prompt = this.add
      .container(0, 0, [
        this.add.image(0, 0, capKey).setOrigin(0, 0.5),
        this.promptAction,
        this.add.image(24, 0, promptPlate).setOrigin(0, 0.5),
        this.promptLabel,
      ])
      .setDepth(9300)
      .setAlpha(0);

    /* ── lighting & atmosphere ── */
    const cam = this.cameras.main;
    /* screen-space overlays: origin at the camera centre and sized in
       world units, so camera zoom scales them to exactly cover the view */
    const zoom = this.preferredZoom();
    this.lightRect = this.add
      .rectangle(cam.width / 2, cam.height / 2, cam.width / zoom, cam.height / zoom, 0x1b2136, 0)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(8000);
    this.vignette = this.add
      .image(cam.width / 2, cam.height / 2, vignetteTexture(this))
      .setOrigin(0.5, 0.5)
      .setDisplaySize(cam.width / zoom, cam.height / zoom)
      .setScrollFactor(0)
      .setDepth(8500)
      .setAlpha(0.85);
    this.applyLighting(state.lighting);
    this.createWeather();
    this.scale.on('resize', this.onResize, this);

    /* ── camera ── */
    cam.setBounds(0, 0, def.width, def.height);
    cam.setRoundPixels(true);
    cam.setZoom(this.preferredZoom());
    if (useGameStore.getState().sessionKind === null) this.startCinematic();
    else this.resumeFollow();

    this.onResize();

    /* ── input ── */
    const kb = this.input.keyboard;
    if (kb) {
      this.keys = kb.addKeys({
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        upArrow: Phaser.Input.Keyboard.KeyCodes.UP,
        downArrow: Phaser.Input.Keyboard.KeyCodes.DOWN,
        leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
        rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      }) as Record<string, Phaser.Input.Keyboard.Key>;
      this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }

    /* ── multiplayer wiring ── */
    this.wireNetworking();

    /* ── store & bus subscriptions ── */
    this.wireStore();

    /* ── introspection for the HUD ── */
    useGameStore.getState().setZone(zoneId);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    /* tell the app the world is up (splash can fade) */
    this.time.delayedCall(60, () => bus.emit('world:ready', undefined));
  }

  /* ══════════════════════════════════════════════════════════════
     setup helpers
     ══════════════════════════════════════════════════════════════ */

  private preferredZoom() {
    const w = this.scale.width;
    if (w >= 2400) return 3;
    return 2;
  }

  /* ── welcome cinematic: the camera breathes over the scenic views ── */

  private startCinematic() {
    const cam = this.cameras.main;
    const b = this.layout.bounds;
    const views = SCENIC_VIEWS.filter(
      (v) => v.x > b.x && v.x < b.x + b.w && v.y > b.y && v.y < b.y + b.h,
    );
    this.cinematicViews = views.length
      ? views
      : [{ x: this.layout.def.spawn.pos.x, y: this.layout.def.spawn.pos.y }];
    this.cinematic = true;
    this.cinematicIndex = 0;
    const zoom = this.preferredZoom();
    cam.setZoom(zoom);
    this.tweens.add({
      targets: cam,
      zoom: zoom * 1.045,
      duration: 6800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.driftToNextView();
  }

  private driftToNextView() {
    if (!this.cinematic) return;
    const cam = this.cameras.main;
    const view = this.cinematicViews[this.cinematicIndex % this.cinematicViews.length];
    this.cinematicIndex += 1;
    cam.pan(view.x, view.y, 11000, 'Sine.easeInOut', true, () => {
      if (!this.cinematic) return;
      this.time.delayedCall(1100, () => this.driftToNextView());
    });
  }

  private endCinematic() {
    if (!this.cinematic) return;
    this.cinematic = false;
    const cam = this.cameras.main;
    cam.panEffect.reset();
    this.tweens.killTweensOf(cam);
    cam.setZoom(this.preferredZoom());
    cam.centerOn(this.hero.x, this.hero.y);
    this.resumeFollow();
  }

  private resumeFollow() {
    const cam = this.cameras.main;
    cam.startFollow(this.hero, true, 0.08, 0.08, 0, 54);
    cam.setDeadzone(30, 20);
  }

  private onResize = () => {
    const cam = this.cameras.main;
    const zoom = this.preferredZoom();
    if (!this.cinematic) cam.setZoom(zoom);
    if (this.lightRect) {
      this.lightRect.setPosition(cam.width / 2, cam.height / 2);
      this.lightRect.setSize(cam.width / zoom, cam.height / zoom);
    }
    if (this.vignette) {
      this.vignette.setPosition(cam.width / 2, cam.height / 2);
      this.vignette.setDisplaySize(cam.width / zoom, cam.height / zoom);
    }
  };

  private placeDecor(key: string, x: number, y: number, d: { shadow?: number; flip?: boolean; sway?: number; alpha?: number; scale?: number; depthBias?: number }) {
    const tex = propTexture(this, key);
    const img = this.add.image(x, y, tex).setOrigin(0.5, 1).setDepth(y + (d.depthBias ?? 0));
    if (d.flip) img.setFlipX(true);
    if (d.scale) img.setScale(d.scale);
    if (d.alpha !== undefined) img.setAlpha(d.alpha);
    if (d.shadow) addShadow(this, x, y - 2, d.shadow * 0.72, y - 2);
    if (d.sway) {
      this.tweens.add({
        targets: img,
        angle: { from: -d.sway * 0.9, to: d.sway * 0.9 },
        duration: 2600 + Math.random() * 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: Math.random() * 900,
      });
    }
    return img;
  }

  private spawnNpcs(zoneId: ZoneId) {
    const count = zoneId === 'town' ? 7 : zoneId === 'pier' ? 4 : zoneId === 'cafe' ? 3 : zoneId === 'library' ? 2 : 0;
    const b = this.layout.bounds;
    for (let i = 0; i < count; i += 1) {
      const look: AvatarLook = {
        animal: ANIMALS[i % ANIMALS.length].id,
        palette: PALETTES[(i * 3 + 1) % PALETTES.length].id,
        petId: null,
      };
      const x = b.x + 80 + Math.random() * (b.w - 160);
      const y = b.y + 120 + Math.random() * (b.h - 160);
      const hero = new Hero(this, x, y, look);
      hero.body && ((hero.body as Phaser.Physics.Arcade.Body).enable = true);
      this.walls.forEach((wall) => this.physics.add.collider(hero, wall));
      this.npcs.push({
        hero,
        home: { x, y },
        target: { x, y },
        nextThink: this.time.now + 800 + Math.random() * 3000,
        nextChat: this.time.now + 6000 + Math.random() * 12000,
      });
    }
  }

  private createWeather() {
    rainTexture(this);
    fireflyTexture(this);
    smokeTexture(this);
    fishTexture(this);
    sparkleTexture(this);

    const def = this.layout.def;
    this.rain = this.add
      .particles(0, 0, 'fx_rain', {
        x: { min: 0, max: def.width },
        y: { min: 0, max: 60 },
        lifespan: 2400,
        speedY: { min: 380, max: 520 },
        speedX: { min: -60, max: -20 },
        quantity: 3,
        frequency: 40,
        alpha: { start: 0.55, end: 0.15 },
        scale: { min: 0.6, max: 1.2 },
        emitting: false,
      })
      .setDepth(8200);

    this.fireflies = this.add
      .particles(0, 0, 'fx_firefly', {
        x: { min: 0, max: def.width },
        y: { min: 120, max: def.height - 60 },
        lifespan: 5200,
        speedX: { min: -12, max: 12 },
        speedY: { min: -16, max: 8 },
        quantity: 1,
        frequency: 520,
        alpha: { start: 0.9, end: 0 },
        scale: { min: 0.5, max: 1.1 },
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(8150);

    /* chimney / campfire smoke in every zone that has one */
    this.smoke = this.add
      .particles(0, 0, 'fx_smoke', {
        lifespan: 4200,
        speedY: { min: -22, max: -12 },
        speedX: { min: -8, max: 8 },
        scale: { start: 0.4, end: 1.3 },
        alpha: { start: 0.35, end: 0 },
        frequency: 480,
        quantity: 1,
        emitting: false,
      })
      .setDepth(7000);

    const firePos = this.layout.def.interactables.find((i) => i.kind === 'campfire');
    if (firePos) {
      this.smoke.setPosition(firePos.pos.x, firePos.pos.y - 26);
      this.smoke.start();
    }
  }

  applyLighting(mode: LightingMode) {
    const l = LIGHTING[mode];
    const alpha = mode === 'day' ? 0.06 : mode === 'sunset' ? 0.2 : 0.42;
    this.lightRect.setVisible(mode !== 'day');
    this.lightRect.setFillStyle(l.overlay, alpha);
    this.rain?.stop();
    this.fireflies?.stop();
    if (mode === 'rainyNight') {
      this.rain?.start();
      this.fireflies?.start();
      if (this.smoke) this.smoke.setAlpha(1);
    } else if (mode === 'sunset') {
      this.fireflies?.start();
    }
    this.vignette.setAlpha(mode === 'rainyNight' ? 0.9 : 0.55);
  }

  /* ══════════════════════════════════════════════════════════════
     networking
     ══════════════════════════════════════════════════════════════ */

  private wireNetworking() {
    const s = useGameStore.getState();
    valleyNet.onRemote((players) => this.syncRemotes(players));
    valleyNet.onChat((msg) => {
      useGameStore.getState().pushChat(msg);
      const remote = this.remotes.get(msg.authorId);
      remote?.hero.say(msg.text, 4200);
    });
    valleyNet.onStatus((status) => useGameStore.getState().setConnection(status));

    void valleyNet.join(this.sceneData.zone, {
      playerId: s.userId ?? 'local-dweller',
      name: s.profile.displayName,
      look: s.profile.look,
      pos: { x: this.hero.x, y: this.hero.y },
      facing: 'down',
      sitting: false,
      focusing: false,
      level: s.profile.focus.level,
    });
  }

  private syncRemotes(players: PresenceState[]) {
    const seen = new Set<string>();
    players.forEach((p) => {
      if (p.zone !== this.sceneData.zone) return;
      seen.add(p.playerId);
      const existing = this.remotes.get(p.playerId);
      if (existing) {
        existing.target = { ...p.pos };
        existing.lastSeen = this.time.now;
        existing.focusing = p.focusing;
        existing.hero.setSitting(p.sitting);
        return;
      }
      const hero = new Hero(this, p.pos.x, p.pos.y, p.look, p.name);
      const body = hero.body as Phaser.Physics.Arcade.Body | null;
      if (body) body.enable = false;
      this.remotes.set(p.playerId, { hero, target: { ...p.pos }, lastSeen: this.time.now, focusing: p.focusing });
    });
    /* drop anyone who left or went quiet for 20s */
    this.remotes.forEach((r, id) => {
      if (!seen.has(id) || this.time.now - r.lastSeen > 20000) {
        r.hero.destroy();
        this.remotes.delete(id);
      }
    });
    const total = players.filter((p) => p.zone === this.sceneData.zone).length + 1;
    useGameStore.getState().setDwellers(total);
  }

  private wireStore() {
    this.unsubStore = useGameStore.subscribe((s, prev) => {
      if (s.lighting !== prev.lighting) this.applyLighting(s.lighting);
      if (s.profile.look !== prev.profile.look) this.hero.setLook(s.profile.look);
      if (s.radio.playing !== prev.radio.playing) audio.play(s.radio.playing ? 'chime' : 'close');
      if (!prev.sessionKind && s.sessionKind) this.endCinematic();
      if (prev.sessionKind && !s.sessionKind) this.startCinematic();
    });

    this.unsubBus.push(
      bus.on('world:goto', ({ zone, spawnId }) => this.transition(zone, spawnId)),
      bus.on('world:lighting', (mode) => this.applyLighting(mode)),
      bus.on('world:look', () => this.hero.setLook(useGameStore.getState().profile.look)),
      bus.on('world:bubble', ({ text }) => this.hero.say(text)),
      bus.on('world:focus-start', () => {
        this.sparkles = this.add
          .particles(this.hero.x, this.hero.y - 20, 'fx_sparkle', {
            lifespan: 900,
            speed: { min: 10, max: 30 },
            quantity: 1,
            frequency: 180,
            alpha: { start: 0.9, end: 0 },
            scale: { start: 0.6, end: 0 },
            blendMode: 'ADD',
          })
          .setDepth(9100);
        this.time.delayedCall(2600, () => {
          this.sparkles?.destroy();
          this.sparkles = null;
        });
      }),
    );
  }

  private transition(zone: ZoneId, spawnId?: string) {
    if (this.transitionLock) return;
    this.transitionLock = true;
    audio.play('open');
    this.cameras.main.fadeOut(280, 25, 21, 36);
    this.time.delayedCall(300, () => {
      useGameStore.getState().setZone(zone);
      this.scene.restart({ zone, spawnId } satisfies SceneData);
    });
  }

  /* ══════════════════════════════════════════════════════════════
     interaction
     ══════════════════════════════════════════════════════════════ */

  private nearestInteractable(): Interactable | undefined {
    const all = [...this.layout.def.doors, ...this.layout.def.interactables];
    let best: Interactable | undefined;
    let bestDist = 62;
    for (const item of all) {
      const d = Phaser.Math.Distance.Between(this.hero.x, this.hero.y, item.stand.x, item.stand.y);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  private onInteract() {
    const item = this.current;
    if (!item) return;
    const store = useGameStore.getState();
    switch (item.kind) {
      case 'door':
        if (item.to) this.transition(item.to);
        break;
      case 'desk':
      case 'bench':
        if (store.timer.phase === 'running') {
          store.pauseTimer();
          store.notify('Focus paused — stretch your legs');
          audio.play('close');
        } else if (store.timer.phase === 'paused') {
          store.startTimer();
          audio.play('pop');
        } else {
          store.startTimer();
          useGameStore.getState().setSitting(true);
          store.notify(`${item.label} · focus session started`, 'gold');
          audio.play('chime');
          bus.emit('world:focus-start', undefined);
          this.hero.say('focusing…', 2200);
        }
        break;
      case 'fishing':
        store.openPanel('fishing');
        audio.play('open');
        break;
      case 'shrine':
        store.openPanel('shrine');
        audio.play('open');
        break;
      case 'radio':
        store.toggleRadio();
        store.openPanel('radio');
        audio.play('tap');
        break;
      case 'campfire':
        this.hero.say(item.note ?? 'warm…', 3000);
        audio.play('chime');
        break;
      default:
        break;
    }
  }

  /* ══════════════════════════════════════════════════════════════
     update
     ══════════════════════════════════════════════════════════════ */

  update(time: number, delta: number) {
    if (!this.hero) return;
    const store = useGameStore.getState();
    const body = this.hero.body as Phaser.Physics.Arcade.Body;

    /* ── movement ── */
    const sitting = store.sitting;
    if (sitting && !this.hero.sitting) this.hero.setSitting(true);
    if (!sitting && this.hero.sitting) this.hero.setSitting(false);

    let vx = 0;
    let vy = 0;
    if (!sitting && !this.cinematic && this.keys) {
      if (this.keys.left.isDown || this.keys.leftArrow.isDown) vx -= 1;
      if (this.keys.right.isDown || this.keys.rightArrow.isDown) vx += 1;
      if (this.keys.up.isDown || this.keys.upArrow.isDown) vy -= 1;
      if (this.keys.down.isDown || this.keys.downArrow.isDown) vy += 1;
    }
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = 152;
      body.setVelocity((vx / len) * speed, (vy / len) * speed);
      if (store.sitting) useGameStore.getState().setSitting(false);
    } else {
      body.setVelocity(0, 0);
    }
    this.hero.tickFrames(delta);

    /* ── water shimmer ── */
    this.waterTimer += delta;
    if (this.waterTimer > 320) {
      this.waterTimer = 0;
      this.waterFrame = (this.waterFrame + 1) % Math.max(1, this.waterFrames.length);
      const frame = this.waterFrames[this.waterFrame];
      this.waterSprites.forEach((ws) => ws.setTexture(frame));
    }

    /* ── villagers ── */
    this.updateNpcs(time);

    /* ── remote interpolation (never snap) ── */
    const lerp = 1 - Math.pow(0.0015, delta / 1000);
    this.remotes.forEach((r) => {
      r.hero.x = Phaser.Math.Linear(r.hero.x, r.target.x, lerp);
      r.hero.y = Phaser.Math.Linear(r.hero.y, r.target.y, lerp);
      const moving = Phaser.Math.Distance.Between(r.hero.x, r.hero.y, r.target.x, r.target.y) > 2;
      const fakeBody = r.hero.body as Phaser.Physics.Arcade.Body | null;
      if (fakeBody) fakeBody.setVelocity(moving ? 30 : 0, 0);
      r.hero.tickFrames(delta);
    });

    /* ── pet follows like a small friend ── */
    if (this.pet) {
      const targetX = this.hero.x - 20;
      const targetY = this.hero.y + 2;
      this.pet.x = Phaser.Math.Linear(this.pet.x, targetX, 0.06);
      this.pet.y = Phaser.Math.Linear(this.pet.y, targetY, 0.06);
      this.pet.setDepth(this.pet.y + 1);
      this.petShadow?.setPosition(this.pet.x, this.pet.y - 1);
      this.petShadow?.setDepth(this.pet.y - 1);
      this.petTimer += delta;
      if (this.petTimer > 280) {
        this.petTimer = 0;
        this.petFrame = this.petFrame === 0 ? 1 : 0;
        const species = store.pets[0]?.species ?? 'shiba';
        this.pet.setTexture(`pet_${species}_${this.petFrame}`);
      }
      this.pet.setFlipX(this.hero.x < this.pet.x);
    }

    /* ── prompt ── */
    const near = this.nearestInteractable();
    this.current = near;
    if (near) {
      if (this.current && this.prompt.alpha < 1) {
        this.tweens.add({ targets: this.prompt, alpha: 1, duration: 160 });
      }
      this.promptLabel.setText(near.label);
      const width = Math.max(96, this.promptLabel.width + 24);
      const bg = this.prompt.list[2] as Phaser.GameObjects.Image;
      bg.setDisplaySize(width + 28, 26);
      const px = near.pos.x;
      const py = near.pos.y - 34;
      this.prompt.setPosition(px - (width + 48) / 2, py);
      this.prompt.setDepth(9300);
    } else if (this.prompt.alpha > 0) {
      this.tweens.add({ targets: this.prompt, alpha: 0, duration: 140 });
    }

    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.onInteract();
    }

    /* ── focus badge ── */
    const focusing = store.timer.phase === 'running';
    const badgeAlpha = focusing ? 1 : 0;
    this.focusBadge.setPosition(this.hero.x, this.hero.y - 74);
    this.focusBadge.setDepth(9200);
    if (Math.abs(this.focusBadge.alpha - badgeAlpha) > 0.02) {
      this.focusBadge.setAlpha(Phaser.Math.Linear(this.focusBadge.alpha, badgeAlpha, 0.12));
    }
    this.focusBadgeText.setText(formatMMSS(store.timer.remainingMs));

    /* ── publishing presence (throttled inside valleyNet) ── */
    if (time - this.lastPublish > 100) {
      this.lastPublish = time;
      valleyNet.publish({
        pos: { x: Math.round(this.hero.x), y: Math.round(this.hero.y) },
        facing: this.hero.dir === 'right' ? 'right' : this.hero.dir,
        sitting: this.hero.sitting,
        focusing,
        level: store.profile.focus.level,
        name: store.profile.displayName,
      });
    }
  }

  private updateNpcs(time: number) {
    this.npcs.forEach((npc) => {
      const body = npc.hero.body as Phaser.Physics.Arcade.Body | null;
      if (!body) return;
      if (time > npc.nextThink) {
        const wander = 150;
        npc.target = {
          x: Phaser.Math.Clamp(npc.home.x + (Math.random() - 0.5) * wander * 2, this.layout.bounds.x, this.layout.bounds.x + this.layout.bounds.w),
          y: Phaser.Math.Clamp(npc.home.y + (Math.random() - 0.5) * wander, this.layout.bounds.y, this.layout.bounds.y + this.layout.bounds.h),
        };
        npc.nextThink = time + 2400 + Math.random() * 5200;
        if (Math.random() > 0.65) npc.hero.setSitting(true);
        else npc.hero.setSitting(false);
      }
      const d = Phaser.Math.Distance.Between(npc.hero.x, npc.hero.y, npc.target.x, npc.target.y);
      if (d > 10 && !npc.hero.sitting) {
        const angle = Phaser.Math.Angle.Between(npc.hero.x, npc.hero.y, npc.target.x, npc.target.y);
        body.setVelocity(Math.cos(angle) * 42, Math.sin(angle) * 42);
      } else {
        body.setVelocity(0, 0);
      }
      npc.hero.tickFrames(this.game.loop.delta);
      if (time > npc.nextChat) {
        npc.nextChat = time + 9000 + Math.random() * 16000;
        if (Math.random() > 0.4) npc.hero.say(NPC_LINES[Math.floor(Math.random() * NPC_LINES.length)], 3400);
      }
    });
  }

  private cleanup() {
    this.unsubStore?.();
    this.unsubStore = null;
    this.unsubBus.forEach((off) => off());
    this.unsubBus = [];
    this.scale.off('resize', this.onResize, this);
    this.npcs.forEach((n) => n.hero.destroy());
    this.npcs = [];
    this.remotes.forEach((r) => r.hero.destroy());
    this.remotes.clear();
    this.hero?.destroy();
    this.pet?.destroy();
    this.petShadow?.destroy();
    this.rain?.destroy();
    this.fireflies?.destroy();
    this.smoke?.destroy();
    this.sparkles?.destroy();
    valleyNet.leave();
    this.transitionLock = false;
  }
}
