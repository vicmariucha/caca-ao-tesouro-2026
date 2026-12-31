import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { LOCAL_IMAGE } from '../../hooks/useGame';
import { fileToDataUrl, sizeInKb } from '../../lib/image';
import { useSyncStatus } from '../../lib/sync';

/** false = campos com respostas e locais aparecem borrados. */
export const ShowSecrets = createContext(false);

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border border-hud/25 bg-panel/85 p-5">
      <h2 className="mb-4 text-[1.6rem] leading-none font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function Notice({ tone, children }: { tone: 'ok' | 'warn' | 'error'; children: ReactNode }) {
  const tones = {
    ok: 'border-radar/60 bg-radar/10 text-emerald-200',
    warn: 'border-warn/60 bg-warn/10 text-amber-200',
    error: 'border-alert/60 bg-alert/10 text-red-200',
  };
  return (
    <p role="status" className={`border px-3 py-2 text-[1.05rem] leading-snug font-medium ${tones[tone]}`}>
      {children}
    </p>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Mais de 1 vira caixa de texto. */
  rows?: number;
  secret?: boolean;
  help?: string;
  maxLength?: number;
}

export function Field({ label, value, onChange, rows = 1, secret = false, help, maxLength }: FieldProps) {
  const id = useId();
  const show = useContext(ShowSecrets);
  const shared = {
    id,
    value,
    maxLength,
    spellCheck: rows > 1,
    autoComplete: 'off',
    className: `field ${secret && !show ? 'is-secret' : ''}`,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[1.05rem] font-semibold">
        {label}
      </label>
      {rows > 1 ? <textarea rows={rows} {...shared} /> : <input {...shared} />}
      {help && <p className="mt-1 text-[0.95rem] text-dim">{help}</p>}
    </div>
  );
}

export function Toggle({
  label,
  help,
  checked,
  onChange,
}: {
  label: string;
  help?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        className="mt-1 h-5 w-5 shrink-0 accent-hud"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className="block text-[1.1rem] leading-snug font-semibold">{label}</span>
        {help && <span className="block text-[0.95rem] text-dim">{help}</span>}
      </span>
    </label>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 5,
  unit = '%',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[1.05rem] font-semibold">
        {label}: {value.toLocaleString('pt-BR')}
        {unit}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        className="w-full accent-hud"
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

const BIG_IMAGE_KB = 700;

export function ImageField({
  label,
  value,
  onChange,
  secret = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  secret?: boolean;
}) {
  const id = useId();
  const show = useContext(ShowSecrets);
  const [error, setError] = useState('');
  const uploaded = value.startsWith('data:');
  const isRemote = useSyncStatus().room?.role === 'remote';
  const kb = sizeInKb(value);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    try {
      onChange(await fileToDataUrl(file));
    } catch {
      setError('Não consegui ler essa imagem. Use JPG, PNG ou WebP.');
    }
  };

  return (
    <div className="grid gap-2">
      {value === LOCAL_IMAGE ? (
        <p className="text-[1.05rem] font-semibold">
          {label}: <span className="font-normal text-dim">imagem guardada no computador</span>
        </p>
      ) : uploaded ? (
        <p className="text-[1.05rem] font-semibold">
          {label}: <span className="font-normal text-dim">imagem enviada ({kb} KB)</span>
        </p>
      ) : (
        <Field label={`${label} (URL, opcional)`} value={value} onChange={onChange} />
      )}
      <div className="flex flex-wrap items-center gap-3">
        {isRemote ? (
          <p className="text-[0.95rem] text-dim">Para enviar um arquivo, use o computador. Aqui, só por URL.</p>
        ) : (
          <label htmlFor={id} className="admin-button cursor-pointer focus-within:outline-2">
            Enviar imagem
            <input
              id={id}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                void upload(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </label>
        )}
        {value && (
          <button type="button" className="admin-button is-danger" onClick={() => onChange('')}>
            Remover imagem
          </button>
        )}
        {value && value !== LOCAL_IMAGE && (
          <img
            src={value}
            alt="Prévia"
            className={`h-20 max-w-40 border border-dim/30 object-contain ${secret && !show ? 'blur-md' : ''}`}
          />
        )}
      </div>
      {uploaded && kb > BIG_IMAGE_KB && (
        <Notice tone="warn">
          Imagem pesada. O navegador guarda cerca de 5 MB somando tudo; se der erro ao salvar, use uma menor.
        </Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
