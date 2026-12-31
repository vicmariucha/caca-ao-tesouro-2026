import { useEffect, useState } from 'react';
import { STAGES, type Stage } from '../data/types';
import { isMuted, setMuted, sfx, unlockAudio } from '../lib/audio';

/** Nomes neutros: as etapas futuras não podem entregar o que vem depois. */
const PHASES = ['Liberação', 'Briefing', 'Pistas', 'Decifragem', 'Transmissão', 'Final'];

function SignalBars() {
  return (
    <span className="flex items-end gap-1" aria-hidden="true">
      {[0.5, 0.8, 1.1, 1.4].map((height, i) => (
        <span
          key={height}
          className="w-1.5 animate-blink bg-radar"
          style={{ height: `${height}rem`, animationDelay: `${i * 0.35}s`, animationDuration: '2.8s' }}
        />
      ))}
    </span>
  );
}

interface Props {
  title: string;
  subtitle: string;
  stage: Stage;
}

export default function HudHeader({ title, subtitle, stage }: Props) {
  const [mute, setMute] = useState(isMuted);
  const [fullscreen, setFullscreen] = useState(false);
  const current = Math.min(STAGES.indexOf(stage), PHASES.length);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleMute = () => {
    unlockAudio();
    setMuted(!mute);
    setMute(!mute);
    if (mute) sfx.sonar();
  };

  const toggleFullscreen = () => {
    if (fullscreen) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  };

  return (
    <header className="border-b border-hud/25 bg-ink/80 px-6 py-3 lg:px-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-4">
          <SignalBars />
          <p className="text-[1.6rem] leading-none font-bold">
            {title ? (
              <>
                {title} <span className="font-medium text-dim">{subtitle}</span>
              </>
            ) : (
              subtitle
            )}
          </p>
        </div>
        <ol className="order-last flex w-full flex-wrap gap-x-4 gap-y-1 font-code text-[1.05rem] xl:order-none xl:w-auto xl:flex-1 xl:justify-center">
          {PHASES.map((phase, i) => (
            <li
              key={phase}
              aria-current={i === current ? 'step' : undefined}
              className={
                i < current ? 'text-emerald-300' : i === current ? 'border-b-2 border-hud text-hud' : 'text-dim/60'
              }
            >
              {i < current ? '✓ ' : ''}
              {i <= current ? phase : '•••••'}
            </li>
          ))}
        </ol>
        <div className="ml-auto flex gap-3">
          <button type="button" className="hud-ghost" onClick={toggleMute} aria-pressed={mute}>
            {mute ? 'Som: desligado' : 'Som: ligado'}
          </button>
          <button type="button" className="hud-ghost" onClick={toggleFullscreen}>
            {fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
        </div>
      </div>
    </header>
  );
}