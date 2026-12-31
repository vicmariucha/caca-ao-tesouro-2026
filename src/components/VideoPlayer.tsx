import { useEffect, useRef, useState } from 'react';
import { alternativeSource, youtubeEmbed, youtubeId } from '../lib/video';
import HudPanel from './HudPanel';

interface Props {
  src: string;
  label: string;
  /**
   * Chamado quando o vídeo termina. Também é chamado se ele não abrir ou for do
   * YouTube (que não avisa quando acaba), para a missão nunca ficar presa.
   */
  onEnded?: () => void;
  /** Impede adiantar: só dá para voltar a trechos já assistidos. */
  noSkip?: boolean;
}

export default function VideoPlayer({ src, label, onEnded, noSkip = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const watched = useRef(0);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  /** Mesmo vídeo com a outra extensão (.mp4/.mov), usado se o primeiro não abrir. */
  const [useAlternative, setUseAlternative] = useState(false);
  const youtube = youtubeId(src);
  const alternative = alternativeSource(src);
  const activeSrc = useAlternative && alternative ? alternative : src;

  useEffect(() => {
    setStarted(false);
    setFailed(false);
    setUseAlternative(false);
  }, [src]);

  useEffect(() => {
    if (youtube || failed) onEnded?.();
  }, [youtube, failed]);

  return (
    <HudPanel tone={failed ? 'warn' : 'hud'} className="mx-auto w-full max-w-[min(100%,calc(66vh*16/9))] p-2">
      <div className="relative aspect-video bg-black">
        {youtube ? (
          <iframe
            className="h-full w-full"
            src={youtubeEmbed(youtube)}
            title={label}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : failed ? (
          <div className="grid h-full place-items-center p-8 text-center">
            <div>
              <p className="font-code text-[2.4rem] text-amber-300">SINAL NÃO ENCONTRADO</p>
              <p className="mx-auto mt-3 max-w-[40rem] text-[1.5rem] text-dim">
                O vídeo não abriu. Confira o arquivo ou o endereço no painel de administração.
              </p>
              <button
                type="button"
                className="hud-ghost mt-6"
                onClick={() => {
                  setFailed(false);
                  setUseAlternative(false);
                  setAttempt(attempt + 1);
                }}
              >
                Tentar de novo
              </button>
            </div>
          </div>
        ) : (
          <>
            <video
              key={`${activeSrc}-${attempt}`}
              ref={ref}
              className="h-full w-full"
              src={activeSrc}
              controls={started}
              playsInline
              preload="auto"
              aria-label={label}
              onPlay={() => setStarted(true)}
              onLoadStart={() => {
                watched.current = 0;
              }}
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (!video.seeking) watched.current = Math.max(watched.current, video.currentTime);
              }}
              onSeeking={(event) => {
                const video = event.currentTarget;
                if (noSkip && video.currentTime > watched.current + 1) video.currentTime = watched.current;
              }}
              onEnded={() => {
                // Sai da tela cheia do vídeo para o próximo botão aparecer.
                if (document.fullscreenElement === ref.current) void document.exitFullscreen();
                onEnded?.();
              }}
              onError={() => {
                if (alternative && !useAlternative) setUseAlternative(true);
                else setFailed(true);
              }}
            />
            {!started && (
              <button
                type="button"
                className="absolute inset-0 grid place-items-center bg-ink/55 transition-colors hover:bg-ink/35"
                onClick={() => void ref.current?.play().catch(() => {})}
              >
                <span className="flex flex-col items-center gap-5">
                  <span className="grid h-[8rem] w-[8rem] animate-attention place-items-center rounded-full border-4 border-hud bg-ink/70">
                    <svg viewBox="0 0 24 24" className="ml-2 h-[3.6rem] w-[3.6rem] fill-hud" aria-hidden="true">
                      <path d="M5 3l16 9-16 9z" />
                    </svg>
                  </span>
                  <span className="font-code text-[1.8rem] text-text">Reproduzir transmissão</span>
                </span>
              </button>
            )}
          </>
        )}
      </div>
    </HudPanel>
  );
}