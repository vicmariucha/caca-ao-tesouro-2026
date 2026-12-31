import { useState } from 'react';
import type { GameConfig } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import Badge from '../Badge';
import DecryptText from '../DecryptText';
import VideoPlayer from '../VideoPlayer';

export default function BiancaStage({ config }: { config: GameConfig }) {
  const [ended, setEnded] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[86rem] flex-1 px-6 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[2.6rem] leading-none font-bold">
          <DecryptText text={config.labels.biancaTitle} />
        </h1>
        <Badge tone="radar">STATUS: DECIFRADO</Badge>
      </div>

      <VideoPlayer src={config.videos.bianca} label={config.labels.biancaTitle} onEnded={() => setEnded(true)} />

      <div className="mt-6 text-center">
        <button
          type="button"
          className={`hud-button ${ended ? 'animate-attention' : ''}`}
          onClick={() => {
            if (config.options.finalStage) sfx.transmission();
            game.openFinalClue();
          }}
        >
          {config.options.finalStage ? config.labels.biancaButton : config.labels.doneButton}
        </button>
      </div>
    </div>
  );
}