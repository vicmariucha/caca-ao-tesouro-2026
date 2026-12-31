import type { Clue } from '../data/types';
import { useGame } from '../hooks/useGame';

/** HUD fixo com um espaço para cada letra do código. */
export default function CodeSlots({ clues, solved }: { clues: Clue[]; solved: number }) {
  const { labels } = useGame().config;
  return (
    <div className="sticky top-0 z-30 border-b border-hud/25 bg-ink/90 px-6 py-3 backdrop-blur lg:px-10">
      <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-center gap-x-10 gap-y-2">
        <p className="font-code text-[1.35rem] text-dim">{labels.slotsTitle}</p>
        <ol className="flex flex-wrap justify-center gap-3">
          {clues.map((clue, i) => {
            const found = i < solved;
            const active = i === solved;
            return (
              <li
                key={i}
                aria-label={found ? `Letra ${i + 1}: ${clue.letter}` : `Letra ${i + 1}: não encontrada`}
                className={`grid h-[4.4rem] w-[4.4rem] place-items-center border-2 font-read text-[2.8rem] leading-none font-bold ${
                  found
                    ? 'border-radar bg-radar/15 text-emerald-300 shadow-[0_0_1.2rem_rgb(16_185_129/0.35)]'
                    : active
                      ? 'border-hud text-hud'
                      : 'border-dim/30 text-dim/50'
                }`}
              >
                {found ? (
                  <span className="animate-stamp">{clue.letter.toUpperCase()}</span>
                ) : (
                  <span className={active ? 'animate-blink' : ''}>_</span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="font-code text-[1.35rem] text-dim">
          <span className="text-text">{solved}</span> de {clues.length} letras
        </p>
      </div>
    </div>
  );
}