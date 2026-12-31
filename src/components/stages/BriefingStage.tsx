import { useEffect, useRef, useState } from 'react';
import type { GameConfig, GameProgress } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import Badge from '../Badge';
import DestroyedVideo from '../DestroyedVideo';
import HudPanel from '../HudPanel';
import VideoPlayer from '../VideoPlayer';

export default function BriefingStage({ config, progress }: { config: GameConfig; progress: GameProgress }) {
  const { selfDestruct } = config.options;
  const destroyed = selfDestruct && progress.videoDestroyed;
  // O botão de iniciar e a transcrição só existem depois do vídeo inteiro.
  const [ended, setEnded] = useState(destroyed);

  // O /admin pode restaurar o vídeo com esta tela aberta.
  const wasDestroyed = useRef(progress.videoDestroyed);
  useEffect(() => {
    if (wasDestroyed.current && !progress.videoDestroyed) setEnded(false);
    wasDestroyed.current = progress.videoDestroyed;
  }, [progress.videoDestroyed]);

  return (
    <div className="mx-auto w-full max-w-[86rem] flex-1 px-6 py-6">
      <div className="mb-5 flex justify-center">
        <Badge tone="alert">{config.labels.classification}</Badge>
      </div>

      {/* O arquivo é marcado como destruído já no estouro (recarregar não traz de volta),
          mas o player só sai da tela quando a animação termina. */}
      {destroyed && ended ? (
        <DestroyedVideo labels={config.labels} />
      ) : (
        <VideoPlayer
          src={config.videos.agentM}
          label="Vídeo da transmissão"
          noSkip
          selfDestruct={selfDestruct ? { blastLead: config.videos.blastLead, onBlast: game.destroyVideo } : undefined}
          onEnded={() => setEnded(true)}
        />
      )}

      {ended && (
        <div className="animate-rise">
          <div className="mt-6 text-center">
            <button
              type="button"
              className="hud-button animate-attention text-[2rem]"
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
      )}
    </div>
  );
}
