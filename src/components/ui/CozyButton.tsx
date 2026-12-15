import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { audio } from '../../services/audio';
import { spring } from './Panel';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'sage' | 'ghost' | 'wood';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
  title?: string;
  full?: boolean;
  type?: 'button' | 'submit';
}

const variants: Record<string, string> = {
  primary:
    'bg-cream text-ink border-wood/80 shadow-[0_3px_0_0_rgba(92,64,51,0.9)] hover:bg-[#FFFBF0] hover:shadow-[0_4px_0_0_rgba(92,64,51,0.9)]',
  sage: 'bg-sage/90 text-ink border-sageDeep/80 shadow-[0_3px_0_0_rgba(78,106,85,0.9)] hover:bg-sageLight',
  ghost: 'bg-cream/5 text-cream/80 border-cream/12 hover:bg-cream/10 hover:text-cream',
  wood: 'bg-wood/80 text-cream border-woodDark shadow-[0_3px_0_0_rgba(42,32,30,0.8)] hover:bg-wood',
};

const sizes: Record<string, string> = {
  sm: 'px-2.5 py-1.5 text-[11px] rounded-lg gap-1.5',
  md: 'px-3.5 py-2 text-[12.5px] rounded-xl gap-2',
  lg: 'px-5 py-3 text-[14px] rounded-xl gap-2.5',
};

export function CozyButton({
  children,
  onClick,
  variant = 'ghost',
  size = 'md',
  icon,
  className = '',
  disabled,
  title,
  full,
  type = 'button',
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      title={title}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.99 }}
      transition={spring}
      onClick={() => {
        if (disabled) return;
        audio.play('tap');
        onClick?.();
      }}
      className={`inline-flex select-none items-center justify-center border font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`}
    >
      {icon}
      {children}
    </motion.button>
  );
}
