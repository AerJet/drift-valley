import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export const spring = { type: 'spring' as const, stiffness: 300, damping: 28 };

interface PanelProps {
  title?: string;
  subtitle?: string;
  onClose?: () => void;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  icon?: ReactNode;
  footer?: ReactNode;
  width?: number | string;
}

/** The one floating card in the valley: blurred violet, wood rim, spring in. */
export function Panel({ title, subtitle, onClose, children, className = '', bodyClassName = '', icon, footer, width }: PanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      transition={spring}
      style={width ? { width } : undefined}
      className={`cozy-card grain relative flex max-h-[74vh] flex-col overflow-hidden ${className}`}
    >
      {(title || onClose) && (
        <header className="flex items-start gap-3 border-b border-cream/10 px-4 pb-3 pt-3.5">
          {icon && <div className="mt-0.5 text-sage">{icon}</div>}
          <div className="min-w-0 flex-1">
            {title && <h2 className="font-pixel text-[11px] uppercase leading-none tracking-[0.16em] text-cream/90">{title}</h2>}
            {subtitle && <p className="mt-1 truncate text-[11px] font-semibold text-cream/45">{subtitle}</p>}
          </div>
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Close"
              className="-mr-1 -mt-1 grid h-7 w-7 place-items-center rounded-lg text-cream/45 transition hover:bg-cream/10 hover:text-cream"
            >
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2 2l8 8M10 2l-8 8" />
              </svg>
            </button>
          )}
        </header>
      )}
      <div className={`min-h-0 flex-1 overflow-y-auto px-4 py-3 ${bodyClassName}`}>{children}</div>
      {footer && <footer className="border-t border-cream/10 px-4 py-2.5">{footer}</footer>}
    </motion.section>
  );
}
