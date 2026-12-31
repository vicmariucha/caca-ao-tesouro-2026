import { FINAL_HINT, type GameConfig } from '../../data/types';
import { game } from '../../hooks/useGame';
import Badge from '../Badge';
import CluePanel from '../CluePanel';
import ConfirmButton from '../ConfirmButton';

export default function FinalStage({ config }: { config: GameConfig }) {
  return (
    <div className="mx-auto grid w-full max-w-[92rem] flex-1 content-center px-6 py-8">
      <div className="mb-6 flex flex-wrap justify-center gap-3">
        <Badge tone="alert">{config.labels.classification}</Badge>
        <Badge tone="warn">STATUS: MISSÃO EM ANDAMENTO</Badge>
      </div>
      <CluePanel title={config.labels.finalTitle} clue={config.finalClue} hintId={FINAL_HINT}>
        <ConfirmButton
          className="hud-button"
          label={config.labels.doneButton}
          confirmLabel="Encontraram? Cliquem de novo"
          skipConfirm={!config.options.doubleConfirm}
          onConfirm={game.completeMission}
        />
      </CluePanel>
    </div>
  );
}