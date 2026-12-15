import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ValleyScene } from './scenes/ValleyScene';

export function PhaserGame() {
  const host = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!host.current || gameRef.current) return;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: host.current,
      backgroundColor: '#231E30',
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      transparent: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: '100%',
        height: '100%',
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
          fps: 60,
        },
      },
      render: {
        powerPreference: 'high-performance',
        roundPixels: true,
        pixelArt: true,
        antialias: false,
      },
      scene: [BootScene, ValleyScene],
    });
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={host} className="absolute inset-0 h-full w-full" aria-label="Drift Valley world" />;
}
