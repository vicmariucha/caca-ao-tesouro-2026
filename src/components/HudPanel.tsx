import type { CSSProperties, ReactNode } from 'react';

const LINES = {
  hud: 'var(--color-hud)',
  radar: 'var(--color-radar)',
  alert: 'var(--color-alert)',
  warn: 'var(--color-warn)',
};

interface Props {
  tone?: keyof typeof LINES;
  className?: string;
  children: ReactNode;
}

export default function HudPanel({ tone = 'hud', className = '', children }: Props) {
  return (
    <section className={`hud-panel ${className}`} style={{ '--line': LINES[tone] } as CSSProperties}>
      {children}
    </section>
  );
}
