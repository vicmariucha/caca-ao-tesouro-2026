import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import type { GameConfig, GameProgress } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import Badge from '../Badge';
import ConfirmButton from '../ConfirmButton';
import DecryptText from '../DecryptText';
import HudPanel from '../HudPanel';

const COLORS = ['#00e5ff', '#10b981', '#f59e0b', '#ffffff'];

/** Confetes dos dois lados da tela e fogos de artifício por alguns segundos. */
function celebrate(seconds: number) {
  const end = Date.now() + seconds * 1000;
  const burst = () => {
    for (const side of [0, 1]) {
      void confetti({
        particleCount: 45,
        angle: side === 0 ? 60 : 120,
        spread: 70,
        startVelocity: 65,
        scalar: 1.4,
        origin: { x: side, y: 0.75 },
        colors: COLORS,
        disableForReducedMotion: true,
      });
    }
  };
  burst();
  const timer = window.setInterval(() => (Date.now() < end ? burst() : window.clearInterval(timer)), 450);
  const fireworks = window.setInterval(() => {
    if (Date.now() < end) sfx.firework();
    else window.clearInterval(fireworks);
  }, 1300);
  return () => {
    window.clearInterval(timer);
    window.clearInterval(fireworks);
    confetti.reset();
  };
}

export default function DoneStage({ config, progress }: { config: GameConfig; progress: GameProgress }) {
  const revealed = progress.finalFileRevealed;
  const { text, image } = config.finalFile;

  useEffect(() => {
    sfx.fanfare();
    return celebrate(6);
  }, [revealed]);

  return (
    <div className="mx-auto grid w-full max-w-[86rem] flex-1 content-center px-6 py-8">
      {revealed ? (
        <HudPanel key="arquivo" tone="radar" className="animate-rise p-8 text-center lg:p-12">
          <Badge tone="radar">ARQUIVO FINAL // DESCLASSIFICADO</Badge>
          {image && (
            <img src={image} alt="Arquivo final" className="mx-auto mt-7 max-h-[55vh] max-w-full object-contain" />
          )}
          <p className="mx-auto mt-7 max-w-[30ch] text-[clamp(2.4rem,4vw,4.6rem)] leading-tight font-bold whitespace-pre-line">
            {text}
          </p>
        </HudPanel>
      ) : (
        <>
          <HudPanel key="fim" tone="radar" className="p-8 text-center lg:p-12">
            <Badge tone="radar">STATUS: MISSÃO CUMPRIDA</Badge>
            <p className="mt-6 font-code text-[clamp(7rem,19vw,20rem)] leading-[0.95] text-hud [text-shadow:0_0_4rem_color-mix(in_srgb,var(--color-hud)_50%,transparent)]">
              <DecryptText text={config.labels.doneHeadline} duration={1500} />
            </p>
            <p className="mx-auto mt-6 max-w-[46ch] text-[2.1rem] leading-snug font-semibold whitespace-pre-line">
              {config.closing}
            </p>
          </HudPanel>
          {(text || image) && (
            <div className="mt-8 text-center">
              <ConfirmButton
                className="hud-ghost"
                label={config.labels.revealButton}
                skipConfirm={!config.options.doubleConfirm}
                confirmLabel="Tem certeza? Cliquem de novo"
                onConfirm={game.revealFinalFile}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}