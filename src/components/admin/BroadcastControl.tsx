import { useState } from 'react';
import { admin } from '../../hooks/useGame';
import { Card, Field, Notice } from './fields';

const READY_MADE = [
  'Agentes, vocês estão no caminho certo. Continuem.',
  'Atenção: vocês estão se afastando do objetivo. Releiam a pista.',
  'Reúnam toda a equipe diante da tela.',
];

/** Envia um recado do Agente M para a tela do jogo, sem mexer no progresso. */
export default function BroadcastControl({ broadcast }: { broadcast: string }) {
  const [text, setText] = useState('');

  return (
    <Card title="Mensagem ao vivo do Agente M">
      <div className="grid gap-4">
        <Field
          label="Recado que cobre a tela do jogo"
          rows={3}
          value={text}
          onChange={setText}
          help="Aparece no jogo aberto neste navegador ou no computador conectado."
        />
        <div className="flex flex-wrap gap-2">
          {READY_MADE.map((message) => (
            <button key={message} type="button" className="admin-button text-left" onClick={() => setText(message)}>
              {message}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="admin-button is-active disabled:opacity-40"
            disabled={!text.trim()}
            onClick={() => admin.sendBroadcast(text)}
          >
            Enviar para a tela
          </button>
          {broadcast && (
            <button type="button" className="admin-button is-danger" onClick={() => admin.sendBroadcast('')}>
              Tirar da tela
            </button>
          )}
        </div>
        {broadcast && <Notice tone="ok">Na tela agora: {broadcast}</Notice>}
      </div>
    </Card>
  );
}