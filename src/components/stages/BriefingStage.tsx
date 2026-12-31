import { useState } from 'react';
import type { GameConfig } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import Badge from '../Badge';
import DecryptText from '../DecryptText';
import HudPanel from '../HudPanel';
import VideoPlayer from '../VideoPlayer';

export default function BriefingStage({ config }: { config: GameConfig }) {
  const [ended, setEnded] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[86rem] flex-1 px-6 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[2.6rem] leading-none font-bold">
          <DecryptText text={config.labels.briefingTitle} />
        </h1>
        <Badge tone="alert">{config.labels.classification}</Badge>
      </div>

      <VideoPlayer src={config.videos.agentM} label={config.labels.briefingTitle} onEnded={() => setEnded(true)} />

      <div className="mt-6 text-center">
        <button
          type="button"
          className={`hud-button text-[2rem] ${ended ? 'animate-attention' : ''}`}
          onClick={() => {
            sfx.scan();
            game.startMission();
          }}
        >
          {config.labels.startButton}
        </button>
      </div>

      {config.options.showTranscript && (
        <details className="group mt-6">
          <summary className="hud-ghost mx-auto w-fit cursor-pointer list-none">
            <span className="group-open:hidden">Abrir transcrição da mensagem</span>
            <span className="hidden group-open:inline">Fechar transcrição da mensagem</span>
          </summary>
          <HudPanel className="mt-5 p-8">
            <p className="mx-auto max-w-[68ch] text-[1.8rem] leading-relaxed font-medium whitespace-pre-line">
              {config.transcript}
            </p>
          </HudPanel>
        </details>
      )}
    </div>
  );
}