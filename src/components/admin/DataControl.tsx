import { useState } from 'react';
import type { GameConfig } from '../../data/types';
import { admin } from '../../hooks/useGame';
import ConfirmButton from '../ConfirmButton';
import { Card, Field, Notice } from './fields';

export default function DataControl({ config }: { config: GameConfig }) {
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'missao-raulino.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (data === null || typeof data !== 'object' || !('clues' in data) || !Array.isArray(data.clues)) {
        throw new Error('formato');
      }
      admin.replaceConfig(data);
      setMessage({ tone: 'ok', text: 'Configurações importadas. O progresso da festa não mudou.' });
    } catch {
      setMessage({ tone: 'error', text: 'Esse arquivo não é uma exportação válida. Nada foi alterado.' });
    }
  };

  return (
    <Card title="Dados e acesso">
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-button" onClick={exportJson}>
            Exportar JSON
          </button>
          <label className="admin-button cursor-pointer focus-within:outline-2">
            Importar JSON
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) => {
                void importJson(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </label>
          <ConfirmButton
            className="admin-button is-danger"
            label="Restaurar padrões"
            confirmLabel="Confirmar: apagar minhas edições"
            onConfirm={() => {
              admin.restoreDefaults();
              setMessage({ tone: 'ok', text: 'Padrões restaurados. O progresso da festa não mudou.' });
            }}
          />
        </div>
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
        <div className="max-w-60">
          <Field
            label="PIN do painel"
            secret
            value={config.pin}
            onChange={(pin) => admin.update((c) => ({ ...c, pin }))}
          />
        </div>
        {!config.pin.trim() && <Notice tone="error">Sem PIN, ele volta para 2027 ao recarregar a página.</Notice>}
      </div>
    </Card>
  );
}