import type { ReactNode } from 'react';
import type { Clue } from '../data/types';
import { useGame } from '../hooks/useGame';
import Badge from './Badge';
import { HintBox, HintButton } from './HintBox';
import HudPanel from './HudPanel';
import TypeText from './TypeText';

interface Props {
  title: string;
  clue: Clue;
  /** Identifica a dica desta pista no progresso salvo. */
  hintId: number;
  solved?: boolean;
  /** Campo de resposta ou botão de avanço. */
  children?: ReactNode;
}

/** Enigma em destaque. Usado nas pistas com letra e na última transmissão. */
export default function CluePanel({ title, clue, hintId, solved = false, children }: Props) {
  const { config, progress } = useGame();
  const hintOpen = progress.hintsEnabled && progress.hints.includes(hintId);

  return (
    <HudPanel tone={solved ? 'radar' : 'hud'} className="animate-rise p-6 lg:p-9">
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <h1 className="text-[2.6rem] leading-none font-bold">{title}</h1>
        {config.options.showCategory && (
          <Badge tone={clue.type === 'Geral' ? 'hud' : 'warn'}>CATEGORIA: {clue.type.toUpperCase()}</Badge>
        )}
        {solved && <Badge tone="radar">CONCLUÍDA // LETRA {clue.letter.toUpperCase()}</Badge>}
      </div>

      <div className={clue.image ? 'grid gap-8 lg:grid-cols-[3fr_2fr]' : ''}>
        <p className="font-read text-[1.85rem] leading-[1.55]">
          <TypeText text={clue.text} instant={solved} />
        </p>
        {clue.image && (
          <img
            src={clue.image}
            alt={`Imagem: ${title}`}
            className="max-h-[46vh] w-full border border-hud/30 object-contain"
          />
        )}
      </div>

      {hintOpen && clue.hint && (
        <div className="mt-6">
          <HintBox hint={clue.hint} />
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
        {children}
        {progress.hintsEnabled && !hintOpen && !solved && clue.hint && <HintButton id={hintId} />}
      </div>
    </HudPanel>
  );
}