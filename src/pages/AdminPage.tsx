import { useEffect, useState, type FormEvent } from 'react';
import ContentEditor from '../components/admin/ContentEditor';
import DataControl from '../components/admin/DataControl';
import { Notice, ShowSecrets } from '../components/admin/fields';
import ProgressControl from '../components/admin/ProgressControl';
import TimerControl from '../components/admin/TimerControl';
import HudPanel from '../components/HudPanel';
import { useGame } from '../hooks/useGame';

const SESSION_KEY = 'raulinos26.admin';

function PinGate({ pin, onEnter }: { pin: string; onEnter: () => void }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (value === pin) {
      onEnter();
    } else {
      setWrong(true);
      setValue('');
    }
  };

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <HudPanel tone={wrong ? 'alert' : 'hud'} className="w-full max-w-[28rem] p-8">
        <form onSubmit={submit} className="grid gap-4">
          <h1 className="text-[2rem] leading-none font-bold">Acesso restrito</h1>
          <label htmlFor="pin" className="text-[1.2rem] font-semibold">
            PIN
          </label>
          <input
            id="pin"
            type="password"
            autoFocus
            autoComplete="off"
            className="hud-input px-4 py-2 text-[1.8rem] tracking-[0.3em]"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setWrong(false);
            }}
          />
          <p role="alert" className="min-h-6 font-code text-red-300">
            {wrong && 'ACESSO NEGADO // PIN INCORRETO'}
          </p>
          <button type="submit" className="hud-button">
            Entrar
          </button>
        </form>
      </HudPanel>
    </main>
  );
}

export default function AdminPage() {
  const { config, progress, saveError } = useGame();
  const [allowed, setAllowed] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const [showSecrets, setShowSecrets] = useState(false);

  useEffect(() => {
    document.title = 'Painel de administração';
  }, []);

  if (!allowed) {
    return (
      <PinGate
        pin={config.pin}
        onEnter={() => {
          sessionStorage.setItem(SESSION_KEY, '1');
          setAllowed(true);
        }}
      />
    );
  }

  return (
    <ShowSecrets.Provider value={showSecrets}>
      <header className="sticky top-0 z-20 border-b border-hud/25 bg-ink/95 px-5 py-3">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center gap-3">
          <h1 className="mr-auto text-[1.8rem] leading-none font-bold">Painel de administração</h1>
          <button
            type="button"
            className="admin-button"
            aria-pressed={showSecrets}
            onClick={() => setShowSecrets(!showSecrets)}
          >
            {showSecrets ? 'Esconder respostas' : 'Mostrar respostas'}
          </button>
          <a className="admin-button" href="/" target="_blank" rel="noreferrer">
            Abrir o jogo em outra aba
          </a>
          <button
            type="button"
            className="admin-button"
            onClick={() => {
              sessionStorage.removeItem(SESSION_KEY);
              setAllowed(false);
            }}
          >
            Sair
          </button>
        </div>
      </header>
      <main className="mx-auto grid max-w-[96rem] gap-5 px-5 py-6 lg:grid-cols-2">
        <div className="grid gap-3 lg:col-span-2">
          <Notice tone="warn">
            Esta página tem spoilers. Não abra na TV espelhada. Tudo é salvo sozinho neste navegador.
          </Notice>
          {saveError && <Notice tone="error">{saveError}</Notice>}
        </div>
        <div className="grid content-start gap-5">
          <TimerControl config={config} />
          <ProgressControl progress={progress} />
          <DataControl config={config} />
        </div>
        <div className="grid content-start gap-5">
          <ContentEditor config={config} />
        </div>
      </main>
    </ShowSecrets.Provider>
  );
}
