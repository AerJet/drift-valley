import type { ChangeEvent } from 'react';

interface SliderProps {
  label: string;
  hint?: string;
  value: number;
  onChange: (v: number) => void;
  tint?: string;
  icon?: React.ReactNode;
}

export function Slider({ label, hint, value, onChange, tint = '#8FA893', icon }: SliderProps) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const handle = (e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value) / 100);
  return (
    <div className="group/slider">
      <div className="mb-1 flex items-baseline gap-2">
        {icon && <span className="text-cream/45 transition group-hover/slider:text-sage">{icon}</span>}
        <span className="text-[11.5px] font-bold text-cream/80">{label}</span>
        {hint && <span className="truncate text-[10px] font-semibold text-cream/30">{hint}</span>}
        <span className="ml-auto font-pixel text-[9px] tabular-nums text-cream/45">{pct}</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        onChange={handle}
        aria-label={label}
        className="cozy-range"
        style={{ ['--range-fill' as string]: tint, ['--range-pct' as string]: `${pct}%` }}
      />
    </div>
  );
}
