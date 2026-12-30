import { useEffect, useState } from 'react';
import { defaultConfig } from '../../data/defaultConfig';
import type { GameConfig } from '../../data/types';
import { admin, isUnlocked } from '../../hooks/useGame';
import { useNow } from '../../hooks/useNow';
import { formatBrasilia, formatCountdown, fromBrasiliaInput, toBrasiliaInput } from '../../lib/time';
import { Card, Notice } from './fields';

export default function TimerControl({ config }: { config: GameConfig }) {
  const now = useNow();
  const target = Date.parse(config.lock.target);
  const unlocked = isUnlocked(config, now);

  // Rascunho: digitar um ano pela metade não pode liberar o jogo sem querer.
  const [draft, setDraft] = useState(toBrasiliaInput(target));
  useEffect(() => {
    setDraft(toBrasiliaInput(target));
  }, [target]);
  const draftMs = fromBrasiliaInput(draft);
  const changed = !Number.isNaN(draftMs) && draftMs !== target;

  return (
    <Card title="Cronômetro">
      <div className="grid gap-4">
        <div>
          <p className={`font-code text-[3rem] leading-none ${unlocked ? 'text-emerald-300' : 'text-hud'}`}>
            {unlocked ? 'LIBERADO' : formatCountdown(target - now)}
          </p>
          <p className="mt-2 text-[1.05rem] text-dim">
            Alvo: {formatBrasilia(target)} (Brasília)
            {!config.lock.enabled && ' · bloqueio desativado, o horário está sendo ignorado'}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="alvo" className="mb-1 block text-[1.05rem] font-semibold">
              Data e hora da liberação (Brasília)
            </label>
            <input
              id="alvo"
              type="datetime-local"
              step={1}
              className="field"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </div>
          <button
            type="button"
            className="admin-button disabled:opacity-40"
            disabled={!changed}
            onClick={() => admin.setTarget(draftMs)}
          >
            Aplicar horário
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {[-5, -1, 1, 5].map((minutes) => (
            <button
              key={minutes}
              type="button"
              className="admin-button"
              onClick={() => admin.shiftMinutes(minutes)}
            >
              {minutes > 0 ? '+' : ''}
              {minutes} min
            </button>
          ))}
          <button
            type="button"
            className="admin-button"
            onClick={() => admin.setTarget(Date.parse(defaultConfig.lock.target))}
          >
            Voltar para a meia-noite de 01/01/2027
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-button" onClick={() => admin.setTarget(Date.now())}>
            Adiantar para agora (liberar imediatamente)
          </button>
          <button
            type="button"
            className={`admin-button ${config.lock.enabled ? 'is-danger' : ''}`}
            onClick={() => admin.setLockEnabled(!config.lock.enabled)}
          >
            {config.lock.enabled ? 'Desativar bloqueio' : 'Ativar bloqueio'}
          </button>
        </div>

        {unlocked && now < Date.parse(defaultConfig.lock.target) && (
          <Notice tone="warn">
            O jogo está aberto antes da meia-noite. Se foi só um ensaio, volte o horário e deixe o bloqueio ativo.
          </Notice>
        )}
      </div>
    </Card>
  );
}
