import { useId, useState } from 'react';
import type { Clue, ClueType, GameConfig } from '../../data/types';
import { admin } from '../../hooks/useGame';
import { lettersMatchPassword, normalize } from '../../lib/text';
import { probeVideo, youtubeId } from '../../lib/video';
import { Card, Field, ImageField, Notice } from './fields';

function VideoField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [result, setResult] = useState<{ tone: 'ok' | 'warn' | 'error'; text: string } | null>(null);

  const test = async () => {
    if (youtubeId(value)) {
      setResult({ tone: 'ok', text: 'Link do YouTube reconhecido. Ele depende da internet na hora da festa.' });
      return;
    }
    setResult({ tone: 'warn', text: 'Testando…' });
    try {
      const seconds = Math.round(await probeVideo(value));
      const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      setResult({ tone: 'ok', text: `Vídeo encontrado e compatível. Duração: ${time}.` });
    } catch {
      setResult({
        tone: 'error',
        text: 'Este navegador não abriu o vídeo. Confira o nome do arquivo em public/videos/ e se ele é MP4 (H.264).',
      });
    }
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
}: {
  name: string;
  clue: Clue;
  hasLetter: boolean;
  onChange: (clue: Clue) => void;
}) {
  const typeId = useId();
  const set = (patch: Partial<Clue>) => onChange({ ...clue, ...patch });

  return (
    <details className="border border-dim/25 bg-ink/50">
      <summary className="cursor-pointer px-4 py-3 text-[1.25rem] font-semibold">
        {name} <span className="font-medium text-dim">{clue.type}</span>
      </summary>
      <div className="grid gap-4 px-4 pb-5">
        <Field label="Texto do enigma" rows={5} secret value={clue.text} onChange={(text) => set({ text })} />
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
              A Pista 7 não tem letra-chave: ela vem depois do código e termina no botão de missão cumprida.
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
      </div>
    </details>
  );
}

export default function ContentEditor({ config }: { config: GameConfig }) {
  const set = (patch: Partial<GameConfig>) => admin.update((current) => ({ ...current, ...patch }));
  const letters = config.clues.map((clue) => clue.letter);
  const missing = letters.flatMap((letter, i) => (letter ? [] : [i + 1]));

  return (
    <>
      <Card title="Vídeos">
        <div className="grid gap-6">
          <VideoField
            label="Vídeo inicial (Agente M)"
            value={config.videos.agentM}
            onChange={(agentM) => set({ videos: { ...config.videos, agentM } })}
          />
          <VideoField
            label="Vídeo da Bianca"
            value={config.videos.bianca}
            onChange={(bianca) => set({ videos: { ...config.videos, bianca } })}
          />
          <p className="text-[1rem] text-dim">
            Aceita caminho local (/videos/arquivo.mp4), link direto para MP4 ou link do YouTube.
          </p>
        </div>
      </Card>

      <Card title="Pistas">
        <div className="grid gap-3">
          {config.clues.map((clue, i) => (
            <ClueEditor
              key={i}
              name={`Pista ${i + 1}`}
              clue={clue}
              hasLetter
              onChange={(next) => set({ clues: config.clues.map((old, j) => (j === i ? next : old)) })}
            />
          ))}
          <ClueEditor
            name="Pista 7"
            clue={config.finalClue}
            hasLetter={false}
            onChange={(finalClue) => set({ finalClue })}
          />
          <Field
            label="Senha final"
            secret
            value={config.password}
            onChange={(value) => set({ password: normalize(value) })}
          />
          {missing.length > 0 ? (
            <Notice tone="error">Falta a letra-chave na pista {missing.join(', ')}. Sem ela o grupo não avança.</Notice>
          ) : lettersMatchPassword(letters, config.password) ? (
            <Notice tone="ok">As seis letras formam a senha final.</Notice>
          ) : (
            <Notice tone="error">As letras das pistas não formam a senha final. Ajuste um dos dois.</Notice>
          )}
        </div>
      </Card>

      <Card title="Textos gerais">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título" value={config.title} onChange={(title) => set({ title })} />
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
            rows={9}
            value={config.transcript}
            onChange={(transcript) => set({ transcript })}
          />
          <Field
            label="Texto de encerramento"
            rows={4}
            value={config.closing}
            onChange={(closing) => set({ closing })}
          />
        </div>
      </Card>

      <Card title="Arquivo final (gêmeos)">
        <div className="grid gap-4">
          <p className="text-[1.05rem] text-dim">
            Só aparece na tela de celebração, depois de dois cliques em “Revelar arquivo final no telão”.
          </p>
          <Field
            label="Texto"
            rows={3}
            secret
            value={config.finalFile.text}
            onChange={(text) => set({ finalFile: { ...config.finalFile, text } })}
          />
          <ImageField
            label="Imagem"
            secret
            value={config.finalFile.image}
            onChange={(image) => set({ finalFile: { ...config.finalFile, image } })}
          />
        </div>
      </Card>
    </>
  );
}
