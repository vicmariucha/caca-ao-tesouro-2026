import type { ReactNode } from 'react';

const TONES = {
  hud: 'border-hud/60 text-hud',
  radar: 'border-radar/70 text-emerald-300',
  alert: 'border-alert/70 text-red-300',
  warn: 'border-warn/70 text-amber-300',
};

export default function Badge({ tone = 'hud', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={`inline-block border bg-ink/60 px-3 py-1 font-code text-[1.05rem] ${TONES[tone]}`}>
      {children}
    </span>
  );
}
