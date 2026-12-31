import { useEffect, useState } from 'react';
import type { GameConfig, GameProgress } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import AccessOverlay from '../AccessOverlay';
import CluePanel from '../CluePanel';
import CodeSlots from '../CodeSlots';
import LetterForm from '../LetterForm';

export default function CluesStage({ config, progress }: { config: GameConfig; progress: GameProgress }) {
  const { solved } = progress;
  const clueCount = config.clues.length;
  const allSolved = solved === clueCount;
  const active = solved - 1;

  const [viewing, setViewing] = useState(active);
  const [justSolved, setJustSolved] = useState<number | null>(null);

  // Sempre que o progresso muda (aqui ou pelo /admin), volta para a pista ativa.
  useEffect(() => {
    setViewing(active);
  }, [active]);

  useEffect(() => {
    if (justSolved === null) return;
    const timer = window.setTimeout(() => setJustSolved(null), 2400);
    return () => window.clearTimeout(timer);
  }, [justSolved]);

  // Evita mostrar uma pista bloqueada no instante em que o progresso volta atrás.
  const index = viewing <= active ? viewing : active;
  const clue = config.clues[index];

  const submit = (letter: string) => {
    const correct = game.submitLetter(letter);
    if (correct) {
      sfx.granted();
      setJustSolved(solved);
    }
    return correct;
  };

  return (
    <>
      <CodeSlots clues={config.clues} solved={solved} />
      <div className="mx-auto grid w-full max-w-[100rem] flex-1 content-start gap-6 px-6 py-6 lg:grid-cols-[17rem_1fr] lg:px-10">
        <nav aria-label="Pistas">
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {config.clues.map((_, i) => {
              if (i > active) {
                return (
                  <li key={i} className="border border-dim/20 px-4 py-2.5 text-dim/80">
                    <p className="text-[1.35rem] leading-tight font-semibold">Pista {i + 1}</p>
                    <p className="font-code text-[0.95rem] leading-snug">BLOQUEADA // AGUARDANDO ETAPA ANTERIOR</p>
                  </li>
                );
              }
              const done = i < active;
              return (
                <li key={i}>
                  <button
                    type="button"
                    aria-current={i === index}
                    onClick={() => setViewing(i)}
                    className={`w-full border-2 px-4 py-2.5 text-left ${
                      done ? 'border-radar/60 text-emerald-300' : 'border-hud text-hud'
                    } ${i === index ? (done ? 'bg-radar/20' : 'bg-hud/15') : 'hover:bg-white/5'}`}
                  >
                    <span className="block text-[1.35rem] leading-tight font-semibold">Pista {i + 1}</span>
                    <span className="block font-code text-[0.95rem]">
                      {done ? 'CONCLUÍDA // RELER' : 'ATIVA // SIGAM A PISTA'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="grid content-start gap-6">
          {allSolved && justSolved === null && (
            <div className="flex animate-rise flex-wrap items-center justify-between gap-5 border-2 border-radar bg-radar/10 px-7 py-5">
              <p className="text-[1.9rem] font-semibold">{config.labels.allSolved}</p>
              <button
                type="button"
                className="hud-button animate-attention"
                onClick={() => {
                  sfx.scan();
                  game.openAnagram();
                }}
              >
                {config.labels.anagramOpenButton}
              </button>
            </div>
          )}
          {/* Enquanto o aviso está na tela, a próxima pista ainda não começa a ser digitada. */}
          {justSolved === null && (
            <CluePanel key={index} title={`Pista ${index + 1}`} hintId={index} clue={clue} solved={index < active}>
              {index === active ? (
                !allSolved && <LetterForm clueNumber={solved + 1} onSubmit={submit} />
              ) : (
                <button type="button" className="hud-button" onClick={() => setViewing(active)}>
                  Voltar à pista {active + 1}
                </button>
              )}
            </CluePanel>
          )}
        </div>
      </div>
      {justSolved !== null && (
        <AccessOverlay
          letter={config.clues[justSolved].letter.toUpperCase()}
          message={`Pista ${justSolved + 1} desbloqueada`}
        />
      )}
    </>
  );
}