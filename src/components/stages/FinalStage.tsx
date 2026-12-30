import type { GameConfig, GameProgress } from '../../data/types';
import { CLUE_COUNT, game } from '../../hooks/useGame';
import Badge from '../Badge';
import CluePanel from '../CluePanel';
import ConfirmButton from '../ConfirmButton';

export default function FinalStage({ config, progress }: { config: GameConfig; progress: GameProgress }) {
  return (
    <div className="mx-auto grid w-full max-w-[92rem] flex-1 content-center px-6 py-8">
      <div className="mb-6 flex flex-wrap justify-center gap-3">
        <Badge tone="alert">ÚLTIMA TRANSMISSÃO</Badge>
        <Badge tone="warn">STATUS: MISSÃO EM ANDAMENTO</Badge>
      </div>
      <CluePanel index={CLUE_COUNT} clue={config.finalClue} hintOpen={progress.hints.includes(CLUE_COUNT)}>
        <ConfirmButton
          className="hud-button"
          label="Confirmar missão cumprida"
          confirmLabel="Encontraram? Cliquem de novo"
          onConfirm={game.completeMission}
        />
      </CluePanel>
    </div>
  );
}
