import type { GameConfig, Labels } from '../../data/types';
import { admin } from '../../hooks/useGame';
import { Card, Field } from './fields';

const GROUPS: [string, [keyof Labels, string][]][] = [
  [
    'Bloqueio e abertura',
    [
      ['classification', 'Selo de classificação'],
      ['lockStatus', 'Aviso acima do cronômetro'],
      ['unlocked', 'Aviso ao zerar'],
      ['openButton', 'Botão de abrir a transmissão'],
      ['destroyedTitle', 'Vídeo destruído: título'],
      ['destroyedText', 'Vídeo destruído: texto'],
      ['startButton', 'Botão de iniciar'],
    ],
  ],
  [
    'Pistas',
    [
      ['slotsTitle', 'Título dos espaços do código'],
      ['letterLabel', 'Rótulo do campo (seguido de “na pista N”)'],
      ['letterButton', 'Botão de registrar letra'],
      ['letterDenied', 'Letra errada'],
      ['hintButton', 'Botão de pedir dica'],
      ['hintTitle', 'Título da caixa de dica'],
      ['granted', 'Resposta certa'],
      ['allSolved', 'Aviso de código completo'],
    ],
  ],
  [
    'Senha e final',
    [
      ['anagramOpenButton', 'Botão de ir para a senha'],
      ['anagramTitle', 'Título da tela da senha'],
      ['passwordPrompt', 'Instrução na tela da senha'],
      ['passwordButton', 'Botão de validar a senha'],
      ['passwordDenied', 'Senha errada'],
      ['biancaTitle', 'Título do vídeo da Agente B'],
      ['biancaButton', 'Botão depois do vídeo da Agente B'],
      ['finalTitle', 'Título da última transmissão'],
      ['doneButton', 'Botão de missão cumprida'],
      ['doneHeadline', 'Destaque da celebração'],
      ['revealButton', 'Botão de revelar o arquivo final'],
    ],
  ],
];

export default function LabelsEditor({ config }: { config: GameConfig }) {
  return (
    <Card title="Botões e avisos das telas">
      <div className="grid gap-6">
        {GROUPS.map(([group, fields]) => (
          <div key={group}>
            <h3 className="mb-3 text-[1.25rem] font-bold text-dim">{group}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(([key, label]) => (
                <Field
                  key={key}
                  label={label}
                  value={config.labels[key]}
                  onChange={(value) => admin.update((c) => ({ ...c, labels: { ...c.labels, [key]: value } }))}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
