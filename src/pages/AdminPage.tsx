import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import BroadcastControl from '../components/admin/BroadcastControl';
import { CluesCard, EndingCard, PasswordCard, TextsCard, VideosCard } from '../components/admin/ContentEditor';
import DataControl from '../components/admin/DataControl';
import { Notice, ShowSecrets } from '../components/admin/fields';
import LabelsEditor from '../components/admin/LabelsEditor';
import ProgressControl, { HintsControl } from '../components/admin/ProgressControl';
import { AppearanceCard, SoundCard } from '../components/admin/StyleControl';
import RemoteControl from '../components/admin/RemoteControl';
import TimerControl from '../components/admin/TimerControl';
import HudPanel from '../components/HudPanel';
import { useGame } from '../hooks/useGame';

const SESSION_KEY = 'raulinos26.admin';
const TABS = ['Ao vivo', 'Pistas', 'Vídeos e final', 'Textos', 'Aparência e som', 'Dados'] as const;
type Tab = (typeof TABS)[number];

const Column = ({ children }: { children: ReactNode }) => <div className="grid content-start gap-5">{children}</div>;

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
        <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <h1 className="text-[2rem] leading-none font-bold">Acesso restrito</h1>
          <label htmlFor="pin" className="text-[1.2rem] font-semibold">
            PIN
          </label>
          <input
            id="pin"
            type="password"
            autoFocus
            autoComplete="off"
            className="hud-input w-full min-w-0 px-4 py-2 text-[1.8rem] tracking-[0.3em]"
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
  const [tab, setTab] = useState<Tab>('Ao vivo');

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
      <header className="top-0 z-20 lg:sticky border-b border-hud/25 bg-ink/95 px-5 py-3">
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
        <nav aria-label="Seções" className="mx-auto mt-3 flex max-w-[96rem] flex-wrap gap-2">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={name === tab ? 'page' : undefined}
              className={`admin-button ${name === tab ? 'is-active' : ''}`}
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto grid max-w-[96rem] gap-5 px-5 py-6 lg:grid-cols-2">
        <div className="grid gap-3 lg:col-span-2">
          <Notice tone="warn">
            Esta página tem spoilers. Não abra na TV espelhada. Tudo é salvo sozinho neste navegador. Para mudar o jogo
            a partir do celular, use o Controle pelo celular em Ao vivo.
          </Notice>
          {saveError && <Notice tone="error">{saveError}</Notice>}
        </div>
        {tab === 'Ao vivo' && (
          <>
            <div className="lg:col-span-2">
              <RemoteControl />
            </div>
            <Column>
              <HintsControl progress={progress} />
              <TimerControl config={config} />
            </Column>
            <Column>
              <ProgressControl progress={progress} clueCount={config.clues.length} />
              <BroadcastControl broadcast={progress.broadcast} />
            </Column>
          </>
        )}
        {tab === 'Pistas' && (
          <>
            <CluesCard config={config} />
            <Column>
              <PasswordCard config={config} />
            </Column>
          </>
        )}
        {tab === 'Vídeos e final' && (
          <>
            <Column>
              <VideosCard config={config} />
            </Column>
            <EndingCard config={config} />
          </>
        )}
        {tab === 'Textos' && (
          <>
            <Column>
              <TextsCard config={config} />
            </Column>
            <LabelsEditor config={config} />
          </>
        )}
        {tab === 'Aparência e som' && (
          <>
            <AppearanceCard config={config} />
            <Column>
              <SoundCard config={config} />
            </Column>
          </>
        )}
        {tab === 'Dados' && <DataControl config={config} />}
      </main>
    </ShowSecrets.Provider>
  );
}
