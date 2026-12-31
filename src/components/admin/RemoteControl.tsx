import { useState, type FormEvent } from 'react';
import { cleanCode, formatCode, isCodeComplete, sync, useSyncStatus } from '../../lib/sync';
import ConfirmButton from '../ConfirmButton';
import { Card, Notice } from './fields';

/** Liga o celular ao computador da festa por um código. */
export default function RemoteControl() {
  const { room, servers, peer, ready } = useSyncStatus();
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  const join = (event: FormEvent) => {
    event.preventDefault();
    if (isCodeComplete(code)) sync.joinRoom(code);
  };

  if (!room) {
    return (
      <Card title="Controle pelo celular">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-[1.15rem] font-bold">Este é o computador da festa</p>
            <p className="mb-3 text-[1rem] text-dim">Gera o código. Faça isto no navegador que vai para a TV.</p>
            <button type="button" className="admin-button" onClick={sync.createRoom}>
              Gerar código
            </button>
          </div>
          <form onSubmit={join}>
            <label htmlFor="sala" className="mb-1 block text-[1.15rem] font-bold">
              Este é o celular
            </label>
            <p className="mb-3 text-[1rem] text-dim">Digite o código que aparece no computador.</p>
            <div className="flex flex-wrap gap-2">
              <input
                id="sala"
                className="field max-w-52 uppercase"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="XXXXX-XXXXX"
                value={formatCode(cleanCode(code))}
                onChange={(event) => setCode(event.target.value)}
              />
              <button type="submit" className="admin-button disabled:opacity-40" disabled={!isCodeComplete(code)}>
                Conectar
              </button>
            </div>
          </form>
        </div>
      </Card>
    );
  }

  const isHost = room.role === 'host';
  const online = servers > 0;
  const canCopy = location.protocol === 'https:';

  return (
    <Card title={isHost ? 'Controle pelo celular' : 'Controlando o computador da festa'}>
      <div className="grid gap-4">
        {isHost && (
          <div>
            <p className="font-code text-[2.8rem] leading-none text-hud">{formatCode(room.code)}</p>
            <p className="mt-2 text-[1.05rem] text-dim">
              No celular, abra o /admin do site publicado e digite este código em “Este é o celular”.
            </p>
          </div>
        )}
        {!online ? (
          <Notice tone="warn">Conectando… Se continuar assim, confira a internet deste aparelho.</Notice>
        ) : isHost ? (
          <Notice tone={peer ? 'ok' : 'warn'}>
            {peer ? 'Celular conectado.' : 'Pronto. Aguardando o celular entrar com o código.'}
          </Notice>
        ) : peer && ready ? (
          <Notice tone="ok">Conectado. O que você mudar aqui muda no computador na hora.</Notice>
        ) : (
          <Notice tone="error">
            O computador não está respondendo, então nada do que você mudar chega lá. Confira o código e se o jogo está
            aberto nele.
          </Notice>
        )}
        <div className="flex flex-wrap gap-2">
          {isHost && canCopy && (
            <button
              type="button"
              className="admin-button"
              onClick={() => {
                void navigator.clipboard
                  .writeText(`${location.origin}/admin#sala=${room.code}`)
                  .then(() => setCopied(true))
                  .catch(() => setCopied(false));
              }}
            >
              {copied ? 'Link copiado' : 'Copiar link para o celular'}
            </button>
          )}
          <ConfirmButton
            className="admin-button is-danger"
            label={isHost ? 'Desligar controle' : 'Desconectar'}
            confirmLabel={isHost ? 'Confirmar: o código deixa de valer' : 'Confirmar'}
            onConfirm={sync.leaveRoom}
          />
        </div>
      </div>
    </Card>
  );
}
