import { useId, useState, type ReactNode } from 'react';
import { emptyClue } from '../../data/defaultConfig';
import type { Clue, ClueType, GameConfig } from '../../data/types';
import { admin } from '../../hooks/useGame';
import { lettersMatchPassword, markedLetters, normalize } from '../../lib/text';
import { alternativeSource, probeVideo, youtubeId } from '../../lib/video';
import ConfirmButton from '../ConfirmButton';
import { Card, Field, ImageField, Notice, Slider, Toggle } from './fields';

function VideoField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [result, setResult] = useState<{ tone: 'ok' | 'warn' | 'error'; text: string } | null>(null);

  const test = async () => {
    if (youtubeId(value)) {
      setResult({ tone: 'ok', text: 'Link do YouTube reconhecido. Ele depende da internet na hora da festa.' });
      return;
    }
    setResult({ tone: 'warn', text: 'Testando…' });
    for (const src of [value, alternativeSource(value)]) {
      if (!src) continue;
      try {
        const seconds = Math.round(await probeVideo(src));
        const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
        setResult(
          src === value
            ? { tone: 'ok', text: `Vídeo encontrado e compatível. Duração: ${time}.` }
            : { tone: 'warn', text: `${value} não existe. O jogo vai usar ${src}, com ${time} de duração.` },
        );
        return;
      } catch {
        /* tenta a outra extensão */
      }
    }
    setResult({
      tone: 'error',
      text: 'Este navegador não abriu o vídeo. Confira o nome do arquivo em public/videos/ e se ele é H.264.',
    });
  };

  return (
    <div className="grid gap-2">
      <Field
        label={label}
        value={value}
        onChange={(next) => {
          setResult(null);
          onChange(next.trim());
        }}
      />
      <button type="button" className="admin-button justify-self-start" onClick={() => void test()}>
        Testar vídeo
      </button>
      {result && <Notice tone={result.tone}>{result.text}</Notice>}
    </div>
  );
}

function ClueEditor({
  name,
  clue,
  hasLetter,
  onChange,
  children,
}: {
  name: string;
  clue: Clue;
  hasLetter: boolean;
  onChange: (clue: Clue) => void;
  children?: ReactNode;
}) {
  const typeId = useId();
  const set = (patch: Partial<Clue>) => onChange({ ...clue, ...patch });
  const marked = markedLetters(clue.text);

  return (
    <details className="border border-dim/25 bg-ink/50">
      <summary className="cursor-pointer px-4 py-3 text-[1.25rem] font-semibold">{name}</summary>
      <div className="grid gap-4 px-4 pb-5">
        <Field
          label="Texto do enigma"
          rows={5}
          secret
          value={clue.text}
          onChange={(text) => set({ text })}
          help="Coloque entre colchetes a letra que deve aparecer em vermelho: [a]cordo."
        />
        {hasLetter && marked !== normalize(clue.letter) && (
          <Notice tone="warn">
            {marked
              ? `A letra em vermelho no texto (${marked}) é diferente da letra-chave.`
              : 'Nenhuma letra está marcada em vermelho no texto.'}
          </Notice>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={typeId} className="mb-1 block text-[1.05rem] font-semibold">
              Tipo
            </label>
            <select
              id={typeId}
              className="field"
              value={clue.type}
              onChange={(event) => set({ type: event.target.value as ClueType })}
            >
              <option>Geral</option>
              <option>Familiar</option>
            </select>
          </div>
          {hasLetter ? (
            <Field
              label="Letra-chave"
              secret
              value={clue.letter}
              onChange={(value) => set({ letter: normalize(value).slice(-1) })}
            />
          ) : (
            <p className="self-end text-[1rem] text-dim">
              Esta pista não tem letra-chave: ela termina no botão de missão cumprida.
            </p>
          )}
        </div>
        <Field
          label="Dica extra"
          rows={2}
          secret
          value={clue.hint}
          onChange={(hint) => set({ hint })}
          help="Sem dica, o botão de apoio do Agente M não aparece."
        />
        <Field
          label="Local (só aparece aqui)"
          secret
          value={clue.location}
          onChange={(location) => set({ location })}
        />
        <ImageField label="Imagem" secret value={clue.image} onChange={(image) => set({ image })} />
        {children}
      </div>
    </details>
  );
}

interface Props {
  config: GameConfig;
}

const set = (patch: Partial<GameConfig>) => admin.update((current) => ({ ...current, ...patch }));

export function VideosCard({ config }: Props) {
  return (
    <Card title="Vídeos">
      <div className="grid gap-6">
        <VideoField
          label="Vídeo inicial (Agente M)"
          value={config.videos.agentM}
          onChange={(agentM) => set({ videos: { ...config.videos, agentM } })}
        />
        {config.options.selfDestruct && (
          <Slider
            label="A explosão começa, antes do fim do vídeo do Agente M, em"
            unit=" s"
            min={0}
            max={15}
            step={0.05}
            value={config.videos.blastLead}
            onChange={(blastLead) => set({ videos: { ...config.videos, blastLead } })}
          />
        )}
        <VideoField
          label="Vídeo da Agente B"
          value={config.videos.bianca}
          onChange={(bianca) => set({ videos: { ...config.videos, bianca } })}
        />
        <p className="text-[1rem] text-dim">
          Aceita caminho local (/videos/arquivo.mp4), link direto para MP4 ou link do YouTube.
        </p>
      </div>
    </Card>
  );
}

export function CluesCard({ config }: Props) {
  const { clues } = config;
  const setClues = (next: Clue[]) => set({ clues: next });
  const move = (from: number, to: number) => {
    const next = [...clues];
    next.splice(to, 0, ...next.splice(from, 1));
    setClues(next);
  };

  return (
    <Card title="Pistas com letra">
      <div className="grid gap-3">
        {clues.map((clue, i) => (
          <ClueEditor
            key={i}
            name={`Pista ${i + 1}`}
            clue={clue}
            hasLetter
            onChange={(next) => setClues(clues.map((old, j) => (j === i ? next : old)))}
          >
            <div className="flex flex-wrap gap-2 border-t border-dim/20 pt-4">
              <button
                type="button"
                className="admin-button disabled:opacity-40"
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
              >
                Mover para cima
              </button>
              <button
                type="button"
                className="admin-button disabled:opacity-40"
                disabled={i === clues.length - 1}
                onClick={() => move(i, i + 1)}
              >
                Mover para baixo
              </button>
              <button
                type="button"
                className="admin-button"
                onClick={() => setClues([...clues.slice(0, i + 1), { ...clue }, ...clues.slice(i + 1)])}
              >
                Duplicar
              </button>
              {clues.length > 1 && (
                <ConfirmButton
                  className="admin-button is-danger"
                  label="Excluir pista"
                  confirmLabel="Confirmar exclusão"
                  onConfirm={() => setClues(clues.filter((_, j) => j !== i))}
                />
              )}
            </div>
          </ClueEditor>
        ))}
        <button
          type="button"
          className="admin-button justify-self-start"
          onClick={() => setClues([...clues, { ...emptyClue }])}
        >
          Adicionar pista
        </button>
      </div>
    </Card>
  );
}

export function PasswordCard({ config }: Props) {
  const { clues, password, passwordClue, options } = config;
  const letters = clues.map((clue) => clue.letter);
  const missing = letters.flatMap((letter, i) => (letter ? [] : [i + 1]));
  const setClue = (patch: Partial<GameConfig['passwordClue']>) => set({ passwordClue: { ...passwordClue, ...patch } });

  return (
    <Card title={`Pista ${clues.length + 1}: senha`}>
      <div className="grid gap-4">
        <Toggle
          label="Mostrar o texto desta pista na tela"
          help="Desligado, o grupo precisa achar a pista na casa para saber como completar a senha."
          checked={options.showPasswordClue}
          onChange={(showPasswordClue) => set({ options: { ...options, showPasswordClue } })}
        />
        <Field label="Texto na tela" rows={3} secret value={passwordClue.text} onChange={(text) => setClue({ text })} />
        <Field
          label="Senha final"
          secret
          value={password}
          onChange={(value) => set({ password: normalize(value) })}
          help="Letras e números. O grupo pode digitar com ou sem espaço, + ou acento."
        />
        {missing.length > 0 ? (
          <Notice tone="error">Falta a letra-chave na pista {missing.join(', ')}. Sem ela o grupo não avança.</Notice>
        ) : lettersMatchPassword(letters, password) ? (
          <Notice tone="ok">As letras das pistas formam o nome da senha.</Notice>
        ) : (
          <Notice tone="error">As letras das pistas não formam o nome da senha. Ajuste um dos dois.</Notice>
        )}
        <Field label="Dica extra" rows={2} secret value={passwordClue.hint} onChange={(hint) => setClue({ hint })} />
        <Field
          label="Local (só aparece aqui)"
          secret
          value={passwordClue.location}
          onChange={(location) => setClue({ location })}
        />
      </div>
    </Card>
  );
}

export function EndingCard({ config }: Props) {
  const { options, finalFile } = config;
  return (
    <Card title="Depois do vídeo da Agente B">
      <div className="grid gap-4">
        <Toggle
          label="Mostrar a última transmissão (piscina e baú da moto)"
          help="Desligado, o vídeo da Agente B vai direto para a celebração de 2027."
          checked={options.finalStage}
          onChange={(finalStage) => set({ options: { ...options, finalStage } })}
        />
        {options.finalStage && (
          <ClueEditor
            name="Última transmissão"
            clue={config.finalClue}
            hasLetter={false}
            onChange={(finalClue) => set({ finalClue })}
          />
        )}
        <Field label="Texto de encerramento" rows={4} value={config.closing} onChange={(closing) => set({ closing })} />
        <h3 className="mt-2 text-[1.3rem] font-bold">Arquivo final (gêmeos)</h3>
        <p className="text-[1.05rem] text-dim">
          Só aparece na celebração, ao clicar no botão de revelar. Sem texto e sem imagem, o botão some.
        </p>
        <Field
          label="Texto"
          rows={3}
          secret
          value={finalFile.text}
          onChange={(text) => set({ finalFile: { ...finalFile, text } })}
        />
        <ImageField
          label="Imagem"
          secret
          value={finalFile.image}
          onChange={(image) => set({ finalFile: { ...finalFile, image } })}
        />
      </div>
    </Card>
  );
}

export function TextsCard({ config }: Props) {
  return (
    <Card title="Textos gerais">
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Título"
            value={config.title}
            onChange={(title) => set({ title })}
            help="Vazio, só o subtítulo aparece."
          />
          <Field label="Subtítulo" value={config.subtitle} onChange={(subtitle) => set({ subtitle })} />
          <Field label="Local" value={config.location} onChange={(location) => set({ location })} />
          <Field
            label="Código de localização (selo ORIGEM)"
            value={config.originCode}
            onChange={(originCode) => set({ originCode })}
          />
        </div>
        <Field
          label="Transcrição do Agente M"
          rows={12}
          value={config.transcript}
          onChange={(transcript) => set({ transcript })}
        />
      </div>
    </Card>
  );
}
