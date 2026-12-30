import type { GameProgress, Stage } from '../../data/types';
import { admin, CLUE_COUNT } from '../../hooks/useGame';
import ConfirmButton from '../ConfirmButton';
import { Card } from './fields';

const NAMES: [Stage, string][] = [
  ['lock', 'Cronômetro'],
  ['briefing', 'Vídeo do Agente M'],
  ['clues', 'Pistas'],
  ['anagram', 'Anagrama'],
  ['bianca', 'Vídeo da Bianca'],
  ['final', 'Pista 7'],
  ['done', 'Celebração'],
];

export default function ProgressControl({ progress }: { progress: GameProgress }) {
  const { stage, solved } = progress;
  const inClues = stage === 'clues';
  const stageName = NAMES.find(([key]) => key === stage)![1];

  return (
    <Card title="Progresso ao vivo">
      <div className="grid gap-5">
        <p className="text-[1.3rem] font-medium">
          Agora: <strong className="text-hud">{stageName}</strong>
          {inClues && (solved < CLUE_COUNT ? `, na pista ${solved + 1}` : ', todas resolvidas')}
          {' · '}
          {solved} de {CLUE_COUNT} letras
          {progress.finalFileRevealed && ' · arquivo final revelado'}
        </p>

        <div>
          <p className="mb-2 text-[1.05rem] font-semibold">Pular para a etapa</p>
          <div className="flex flex-wrap gap-2">
            {NAMES.map(([key, name]) => (
              <button
                key={key}
                type="button"
                className={`admin-button ${key === stage ? 'is-active' : ''}`}
                onClick={() => admin.jumpTo(key)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[1.05rem] font-semibold">Liberar pista (as anteriores contam como resolvidas)</p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: CLUE_COUNT }, (_, i) => (
              <button
                key={i}
                type="button"
                className={`admin-button ${inClues && i === solved ? 'is-active' : ''}`}
                onClick={() => admin.openClue(i)}
              >
                Pista {i + 1}
              </button>
            ))}
            <button
              type="button"
              className={`admin-button ${inClues && solved === CLUE_COUNT ? 'is-active' : ''}`}
              onClick={() => admin.openClue(CLUE_COUNT)}
            >
              Todas resolvidas
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ConfirmButton
            className="admin-button is-danger"
            label="Resetar progresso da festa"
            confirmLabel="Confirmar: voltar ao início"
            onConfirm={admin.resetProgress}
          />
          <p className="text-[1rem] text-dim">Textos, vídeos e horário do cronômetro são mantidos.</p>
        </div>
      </div>
    </Card>
  );
}
