import { useEffect, useRef } from 'react';
import { Painter } from '../../game/art/painter';
import { paintPortrait } from '../../game/art/characters';
import type { AvatarLook } from '../../types/game';

/** Renders the same procedural portrait the game uses, straight into a canvas. */
export function Portrait({ look, size = 72, className = '' }: { look: AvatarLook; size?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const p = new Painter(72, 72, 43);
    paintPortrait(p, look);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(p.canvas, 0, 0, canvas.width, canvas.height);
  }, [look.animal, look.palette, look.petId]);

  return (
    <canvas
      ref={ref}
      width={72}
      height={72}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
      className={`rounded-xl ${className}`}
    />
  );
}
