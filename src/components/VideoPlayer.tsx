import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/audio';
import { alternativeSource, youtubeEmbed, youtubeId } from '../lib/video';
import Explosion, { captureFrame } from './Explosion';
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
  /**
   * Sem controles, com contagem regressiva até a explosão e a tela estourando no
   * fim. `onBlast` é chamado assim que o vídeo acaba, e `onEnded`, depois da animação.
   */
  selfDestruct?: { blastLead: number; onBlast: () => void };
}

/** A contagem aparece nos últimos segundos antes da explosão. */
const COUNTDOWN = 5;

export default function VideoPlayer({ src, label, onEnded, noSkip = false, selfDestruct }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const watched = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [frame, setFrame] = useState<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  /** Mesmo vídeo com a outra extensão (.mp4/.mov), usado se o primeiro não abrir. */
  const [useAlternative, setUseAlternative] = useState(false);
  const youtube = youtubeId(src);
  const alternative = alternativeSource(src);
  const activeSrc = useAlternative && alternative ? alternative : src;

  useEffect(() => {
    setStarted(false);
    setPlaying(false);
    setCountdown(0);
    setFrame(null);
    setFailed(false);
    setUseAlternative(false);
  }, [src]);

  useEffect(() => {
    if (youtube || failed) onEnded?.();
  }, [youtube, failed]);

  useEffect(() => {
    if (countdown > 0) sfx.tick();
  }, [countdown]);

  const showCover = selfDestruct ? !playing && !frame : !started;

  return (
    <HudPanel
      tone={failed ? 'warn' : countdown > 0 || frame ? 'alert' : 'hud'}
      className="mx-auto w-full max-w-[min(100%,calc(66vh*16/9))] p-2"
    >
      <div ref={box} className="relative aspect-video overflow-hidden bg-black">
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
              controls={started && !selfDestruct}
              disablePictureInPicture={selfDestruct !== undefined}
              onContextMenu={(event) => selfDestruct && event.preventDefault()}
              onClick={(event) => selfDestruct && event.currentTarget.pause()}
              onPause={(event) => setPlaying(event.currentTarget.ended)}
              playsInline
              preload="auto"
              aria-label={label}
              onPlay={() => {
                setStarted(true);
                setPlaying(true);
              }}
              onLoadStart={() => {
                watched.current = 0;
              }}
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (!video.seeking) watched.current = Math.max(watched.current, video.currentTime);
                if (selfDestruct) {
                  const left = Math.ceil(video.duration - selfDestruct.blastLead - video.currentTime);
                  setCountdown(left > 0 && left <= COUNTDOWN ? left : 0);
                }
              }}
              onSeeking={(event) => {
                const video = event.currentTarget;
                if (noSkip && video.currentTime > watched.current + 1) video.currentTime = watched.current;
              }}
              onEnded={(event) => {
                if (selfDestruct) {
                  setFrame(captureFrame(event.currentTarget));
                  selfDestruct.onBlast();
                  return;
                }
                // Sai da tela cheia do vídeo para o próximo botão aparecer.
                if (document.fullscreenElement === ref.current) void document.exitFullscreen();
                onEnded?.();
              }}
              onError={() => {
                if (alternative && !useAlternative) setUseAlternative(true);
                else setFailed(true);
              }}
            />
            {showCover && (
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
                  <span className="font-code text-[1.8rem] text-text">
                    {started ? 'Continuar transmissão' : 'Reproduzir transmissão'}
                  </span>
                  {selfDestruct && !started && (
                    <span className="text-[1.5rem] font-semibold text-amber-300">
                      Reúnam toda a equipe antes de começar
                    </span>
                  )}
                </span>
              </button>
            )}
            {selfDestruct && playing && (
              <button
                type="button"
                className="hud-ghost absolute right-4 bottom-4 bg-ink/60 opacity-40 hover:opacity-100"
                onClick={() => {
                  if (document.fullscreenElement === box.current) void document.exitFullscreen();
                  else void box.current?.requestFullscreen?.().catch(() => {});
                }}
              >
                Ampliar vídeo
              </button>
            )}
            {countdown > 0 && !frame && (
              <div className="pointer-events-none absolute inset-0 border-[0.8rem] border-alert/80">
                <div className="absolute top-5 left-5 bg-ink/85 px-6 py-3 text-center">
                  <p className="font-code text-[1.4rem] text-red-300">AUTODESTRUIÇÃO EM</p>
                  <p key={countdown} className="animate-stamp font-code text-[6rem] leading-none text-red-400">
                    {countdown}
                  </p>
                </div>
              </div>
            )}
            {frame && (
              <Explosion
                frame={frame}
                onDone={() => {
                  if (document.fullscreenElement === box.current) void document.exitFullscreen();
                  onEnded?.();
                }}
              />
            )}
          </>
        )}
      </div>
    </HudPanel>
  );
}
