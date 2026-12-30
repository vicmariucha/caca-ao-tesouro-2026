import { useEffect, useRef, useState } from 'react';
import type { GameConfig } from '../../data/types';
import { game, isUnlocked } from '../../hooks/useGame';
import { useNow } from '../../hooks/useNow';
import { sfx } from '../../lib/audio';
import { formatBrasilia, formatCountdown } from '../../lib/time';
import Badge from '../Badge';
import DecryptText from '../DecryptText';
import HudPanel from '../HudPanel';

export default function LockStage({ config }: { config: GameConfig }) {
  const now = useNow();
  const target = Date.parse(config.lock.target);
  const unlocked = isUnlocked(config, now);
  const seconds = Math.ceil((target - now) / 1000);
  const lastTen = !unlocked && seconds <= 10;

  const [buttonReady, setButtonReady] = useState(false);
  const wasUnlocked = useRef(false);

  useEffect(() => {
    if (!unlocked) {
      wasUnlocked.current = false;
      setButtonReady(false);
      return;
    }
    if (!wasUnlocked.current) sfx.unlock();
    wasUnlocked.current = true;
    const timer = window.setTimeout(() => setButtonReady(true), 2200);
    return () => window.clearTimeout(timer);
  }, [unlocked]);

  useEffect(() => {
    if (lastTen) sfx.tick();
  }, [lastTen, seconds]);

  return (
    <div className="mx-auto grid w-full max-w-[86rem] flex-1 content-center px-6 py-8">
      <div className="mb-6 flex flex-wrap justify-center gap-3">
        <Badge tone="alert">CLASSIFICAÇÃO: ULTRASSECRETO</Badge>
        <Badge tone={unlocked ? 'radar' : 'warn'}>STATUS: {unlocked ? 'SINAL LIBERADO' : 'CRIPTOGRAFADO'}</Badge>
        <Badge>ORIGEM: {config.originCode}</Badge>
      </div>

      <HudPanel tone={unlocked ? 'radar' : lastTen ? 'alert' : 'hud'} className="px-6 py-10 text-center lg:px-14 lg:py-12">
        <h1 className="text-[clamp(2.6rem,5vw,5.2rem)] leading-none font-bold">{config.title}</h1>
        <p className="mt-2 text-[2rem] font-medium text-dim">{config.subtitle}</p>

        {unlocked ? (
          <div key="aberto" className="mt-10">
            <p className="font-code text-[clamp(2.4rem,6.4vw,7rem)] leading-none text-emerald-300">
              <DecryptText text="TRANSMISSÃO LIBERADA" duration={1700} />
            </p>
            <div className="mx-auto mt-8 h-1.5 max-w-[50rem] overflow-hidden bg-radar/20">
              <div className="h-full w-full bg-radar transition-[width] duration-2000 ease-out starting:w-0" />
            </div>
            <div className="mt-10 grid min-h-[5rem] place-items-center">
              {buttonReady && (
                <button
                  type="button"
                  autoFocus
                  className="hud-button animate-rise text-[2rem]"
                  onClick={() => {
                    sfx.granted();
                    game.openTransmission();
                  }}
                >
                  Acessar transmissão do Agente M
                </button>
              )}
            </div>
          </div>
        ) : (
          <div key="bloqueado" className="mt-8">
            <p className="font-code text-[1.6rem] text-amber-300">
              PROTOCOLO DE BLOQUEIO ATIVO // LIBERAÇÃO AGENDADA
            </p>
            <p
              role="timer"
              className={`my-6 font-code text-[clamp(5rem,16vw,17rem)] leading-none tabular-nums ${
                lastTen
                  ? 'text-red-400 [text-shadow:0_0_3rem_rgb(239_68_68/0.6)]'
                  : 'text-hud [text-shadow:0_0_3rem_rgb(0_229_255/0.45)]'
              }`}
            >
              {formatCountdown(target - now)}
            </p>
            <p className="font-code text-[1.7rem] text-text">
              {formatBrasilia(target)} <span className="text-dim">horário de Brasília</span>
            </p>
          </div>
        )}
      </HudPanel>

      <p className="mt-6 text-center text-[1.4rem] text-dim">{config.location}</p>
    </div>
  );
}
