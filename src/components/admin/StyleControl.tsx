import { useEffect } from 'react';
import type { GameConfig } from '../../data/types';
import { admin } from '../../hooks/useGame';
import { setVolume, sfx, SOUND_NAMES } from '../../lib/audio';
import { Card, Slider, Toggle } from './fields';

const ACCENTS: [string, string][] = [
  ['#00e5ff', 'Ciano tático'],
  ['#34d399', 'Verde radar'],
  ['#fbbf24', 'Âmbar'],
  ['#f87171', 'Vermelho alerta'],
  ['#a5b4fc', 'Azul gelo'],
];

const OPTIONS: [keyof GameConfig['options'], string, string][] = [
  ['highlightLetters', 'Letra-chave em vermelho', 'Destaca no enigma a letra entre colchetes, como no PDF.'],
  ['typingEffect', 'Efeito de digitação', 'Desligado, os enigmas aparecem inteiros de uma vez.'],
  ['showCategory', 'Mostrar a categoria da pista', 'Selo GERAL ou FAMILIAR ao lado do título.'],
  [
    'selfDestruct',
    'Autodestruir o vídeo do Agente M',
    'Explode no final e não pode ser visto de novo. Para ensaiar outra vez, clique em “Vídeo do Agente M” em Ao vivo.',
  ],
  ['showTranscript', 'Oferecer a transcrição do Agente M', 'Botão abaixo do vídeo inicial.'],
  ['doubleConfirm', 'Pedir dois cliques no final', 'Evita revelar algo sem querer.'],
  ['scanlines', 'Linhas de varredura', 'Efeito de monitor antigo sobre a tela.'],
];

export function AppearanceCard({ config }: { config: GameConfig }) {
  const { appearance, options } = config;
  const set = (patch: Partial<GameConfig['appearance']>) =>
    admin.update((c) => ({ ...c, appearance: { ...c.appearance, ...patch } }));

  return (
    <Card title="Aparência e comportamento">
      <div className="grid gap-6">
        <div>
          <p className="mb-2 text-[1.05rem] font-semibold">Cor de destaque</p>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map(([color, name]) => (
              <button
                key={color}
                type="button"
                className={`admin-button flex items-center gap-2 ${appearance.accent === color ? 'is-active' : ''}`}
                onClick={() => set({ accent: color })}
              >
                <span className="h-4 w-4 border border-ink" style={{ background: color }} />
                {name}
              </button>
            ))}
            <label className="admin-button flex cursor-pointer items-center gap-2">
              <input
                type="color"
                className="h-5 w-7 cursor-pointer bg-transparent"
                value={appearance.accent}
                onChange={(event) => set({ accent: event.target.value })}
              />
              Outra cor
            </label>
          </div>
        </div>
        <Slider
          label="Tamanho dos textos do jogo"
          min={70}
          max={140}
          value={appearance.textScale}
          onChange={(textScale) => set({ textScale })}
        />
        <div className="grid gap-4">
          {OPTIONS.map(([key, label, help]) => (
            <Toggle
              key={key}
              label={label}
              help={help}
              checked={options[key]}
              onChange={(checked) => admin.update((c) => ({ ...c, options: { ...c.options, [key]: checked } }))}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

export function SoundCard({ config }: { config: GameConfig }) {
  const { sound } = config;
  const set = (patch: Partial<GameConfig['sound']>) => admin.update((c) => ({ ...c, sound: { ...c.sound, ...patch } }));

  useEffect(() => setVolume(sound.volume), [sound.volume]);

  return (
    <Card title="Som">
      <div className="grid gap-5">
        <Slider label="Volume" min={0} max={100} value={sound.volume} onChange={(volume) => set({ volume })} />
        <Toggle
          label="Fundo sonoro de sala de comando"
          help="Zumbido grave com sonar no bloqueio e ruído de dados nas pistas. Para sozinho nos vídeos."
          checked={sound.ambient}
          onChange={(ambient) => set({ ambient })}
        />
        <Toggle label="Som de digitação nos enigmas" checked={sound.typing} onChange={(typing) => set({ typing })} />
        <div>
          <p className="mb-2 text-[1.05rem] font-semibold">Ouvir cada efeito</p>
          <div className="flex flex-wrap gap-2">
            {SOUND_NAMES.map(([key, name]) => (
              <button key={key} type="button" className="admin-button" onClick={() => sfx[key]()}>
                {name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[1rem] text-dim">Se não sair som, ligue o botão “Som” no topo da tela do jogo.</p>
        </div>
      </div>
    </Card>
  );
}
