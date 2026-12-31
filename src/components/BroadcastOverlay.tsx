import { useEffect } from 'react';
import { game } from '../hooks/useGame';
import { sfx } from '../lib/audio';
import Badge from './Badge';
import HudPanel from './HudPanel';
import TypeText from './TypeText';

/** Mensagem que o /admin envia ao vivo para a tela do jogo. */
export default function BroadcastOverlay({ text }: { text: string }) {
  useEffect(() => sfx.alert(), [text]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-ink/90 p-6 backdrop-blur-sm">
      <HudPanel tone="warn" className="w-full max-w-[72rem] animate-rise p-10 text-center">
        <Badge tone="warn">MENSAGEM PRIORITÁRIA // AGENTE M</Badge>
        <p role="alert" className="my-9 text-[2.8rem] leading-snug font-semibold">
          <TypeText text={text} />
        </p>
        <button type="button" autoFocus className="hud-button" onClick={game.dismissBroadcast}>
          Mensagem recebida
        </button>
      </HudPanel>
    </div>
  );
}