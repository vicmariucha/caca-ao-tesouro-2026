import type { GameProgress, Stage } from '../../data/types';
import { admin } from '../../hooks/useGame';
import ConfirmButton from '../ConfirmButton';
import { Card, Notice, Toggle } from './fields';

const NAMES: [Stage, string][] = [
  ['lock', 'Cronômetro'],
  ['briefing', 'Vídeo do Agente M'],
  ['clues', 'Pistas'],
  ['anagram', 'Senha'],
  ['bianca', 'Vídeo da Agente B'],
  ['final', 'Última transmissão'],
  ['done', 'Celebração'],
];

export default function ProgressControl({ progress, clueCount }: { progress: GameProgress; clueCount: number }) {
  const { stage, solved } = progress;
  const inClues = stage === 'clues';
  const stageName = NAMES.find(([key]) => key === stage)![1];

  return (
    <Card title="Progresso ao vivo">
      <div className="grid gap-5">
        <p className="text-[1.3rem] font-medium">
          Agora: <strong className="text-hud">{stageName}</strong>
          {inClues && `, na pista ${solved}`}
          {' · '}
          {solved} de {clueCount} letras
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
          <p className="mb-2 text-[1.05rem] font-semibold">Abrir pista (a letra dela e as anteriores já contam)</p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: clueCount }, (_, i) => (
              <button
                key={i}
                type="button"
                className={`admin-button ${inClues && i === solved - 1 ? 'is-active' : ''}`}
                onClick={() => admin.openClue(i)}
              >
                Pista {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ConfirmButton
            className="admin-button is-danger"
            label="Resetar progresso da festa"
            confirmLabel="Confirmar: voltar ao início"
            onConfirm={admin.resetProgress}
          />
          <p className="text-[1rem] text-dim">
            Esconde o apoio de novo. Textos, vídeos e horário do cronômetro são mantidos.
          </p>
        </div>
      </div>
    </Card>
  );
}

/** Libera ou esconde, na hora, o apoio do Agente M em todas as pistas. */
export function HintsControl({ progress }: { progress: GameProgress }) {
  return (
    <Card title="Apoio do Agente M">
      <div className="grid gap-4">
        <Toggle
          label="Liberar o apoio para o grupo"
          help="Desligado, o botão e todas as dicas ficam ocultos no jogo. Ligue só se precisarem de ajuda."
          checked={progress.hintsEnabled}
          onChange={admin.setHintsEnabled}
        />
        <Notice tone={progress.hintsEnabled ? 'ok' : 'warn'}>
          {progress.hintsEnabled
            ? 'Liberado: o botão de apoio está visível na pista atual.'
            : 'Oculto: o grupo não vê que existe apoio.'}
        </Notice>
      </div>
    </Card>
  );
}