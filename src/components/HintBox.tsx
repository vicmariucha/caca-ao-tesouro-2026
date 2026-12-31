import { game, useGame } from '../hooks/useGame';
import { sfx } from '../lib/audio';

/** Dica extra já solicitada. */
export function HintBox({ hint }: { hint: string }) {
  const { labels } = useGame().config;
  return (
    <div className="animate-rise border border-warn/60 bg-warn/10 px-6 py-4 text-left">
      <p className="font-code text-[1.2rem] text-amber-300">{labels.hintTitle}</p>
      <p className="mt-1 text-[1.8rem] leading-snug font-semibold">{hint}</p>
    </div>
  );
}

export function HintButton({ id }: { id: number }) {
  const { labels } = useGame().config;
  return (
    <button
      type="button"
      className="hud-ghost"
      onClick={() => {
        sfx.support();
        game.requestHint(id);
      }}
    >
      {labels.hintButton}
    </button>
  );
}