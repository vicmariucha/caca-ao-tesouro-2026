import { useEffect, useRef, useState, type FormEvent } from 'react';
import { sfx } from '../lib/audio';

/** Campo de uma letra. `onSubmit` devolve true quando a letra está certa. */
export default function LetterForm({ onSubmit }: { onSubmit: (letter: string) => boolean }) {
  const [letter, setLetter] = useState('');
  const [errors, setErrors] = useState(0);
  const [showError, setShowError] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // A cada erro o campo é recriado (para repetir a animação) e recebe o foco de novo.
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, [errors]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!letter) return;
    if (onSubmit(letter)) return;
    sfx.denied();
    setErrors(errors + 1);
    setShowError(true);
    setLetter('');
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor="letra" className="mb-2 block text-[1.5rem] font-semibold">
        Letra encontrada
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <input
          id="letra"
          key={errors}
          ref={input}
          autoComplete="off"
          spellCheck={false}
          className={`hud-input h-[5rem] w-[5rem] text-center text-[3rem] font-bold uppercase ${
            showError ? 'animate-shake border-alert' : ''
          }`}
          value={letter}
          onChange={(event) => {
            sfx.key();
            setShowError(false);
            // Fica sempre com o último caractere: digitar de novo substitui.
            setLetter(event.target.value.trim().slice(-1));
          }}
        />
        <button type="submit" className="hud-button" disabled={!letter}>
          Registrar letra
        </button>
        <p role="alert" className="font-code text-[1.5rem] text-red-300">
          {showError && 'ACESSO NEGADO // LETRA NÃO CONFERE'}
        </p>
      </div>
    </form>
  );
}
