import type { ReactNode } from 'react';
import type { Clue } from '../data/types';
import { game } from '../hooks/useGame';
import { sfx } from '../lib/audio';
import Badge from './Badge';
import HudPanel from './HudPanel';
import TypeText from './TypeText';

interface Props {
  index: number;
  clue: Clue;
  solved?: boolean;
  hintOpen: boolean;
  /** Campo de resposta ou botão de avanço. */
  children?: ReactNode;
}

/** Enigma em destaque. Usado nas Pistas 1 a 6 e na Pista 7. */
export default function CluePanel({ index, clue, solved = false, hintOpen, children }: Props) {
  return (
    <HudPanel tone={solved ? 'radar' : 'hud'} className="animate-rise p-6 lg:p-9">
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <h1 className="text-[2.6rem] leading-none font-bold">Pista {index + 1}</h1>
        <Badge tone={clue.type === 'Geral' ? 'hud' : 'warn'}>CATEGORIA: {clue.type.toUpperCase()}</Badge>
        {solved && <Badge tone="radar">CONCLUÍDA // LETRA {clue.letter.toUpperCase()}</Badge>}
      </div>

      <div className={clue.image ? 'grid gap-8 lg:grid-cols-[3fr_2fr]' : ''}>
        {/* JetBrains Mono: o "I" maiúsculo não se confunde com "l" minúsculo. */}
        <p className="font-read text-[1.85rem] leading-[1.55]">
          <TypeText text={clue.text} instant={solved} />
        </p>
        {clue.image && (
          <img
            src={clue.image}
            alt={`Imagem da pista ${index + 1}`}
            className="max-h-[46vh] w-full border border-hud/30 object-contain"
          />
        )}
      </div>

      {hintOpen && clue.hint && (
        <div className="mt-6 animate-rise border border-warn/60 bg-warn/10 px-6 py-4">
          <p className="font-code text-[1.2rem] text-amber-300">Apoio do Agente M</p>
          <p className="mt-1 text-[1.8rem] leading-snug font-semibold">{clue.hint}</p>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
        {children}
        {!hintOpen && !solved && clue.hint && (
          <button
            type="button"
            className="hud-ghost"
            onClick={() => {
              sfx.support();
              game.requestHint(index);
            }}
          >
            Solicitar apoio do Agente M
          </button>
        )}
      </div>
    </HudPanel>
  );
}
