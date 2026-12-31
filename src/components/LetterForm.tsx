import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useGame } from '../hooks/useGame';
import { sfx } from '../lib/audio';

/** Campo da letra da próxima pista. `onSubmit` devolve true quando a letra está certa. */
interface Props {
  clueNumber: number;
  onSubmit: (letter: string) => boolean;
}

export default function LetterForm({ clueNumber, onSubmit }: Props) {
  const { config, progress } = useGame();
  const { labels } = config;
  const { hints, broadcast } = progress;
  const [letter, setLetter] = useState('');
  const [errors, setErrors] = useState(0);
  const [showError, setShowError] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // A cada erro o campo é recriado (para repetir a animação) e recebe o foco de novo.
  // O mesmo vale depois de pedir uma dica ou fechar uma mensagem ao vivo.
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, [errors, hints.length, broadcast]);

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
        {labels.letterLabel} na pista {clueNumber}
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
          {labels.letterButton}
        </button>
        <p role="alert" className="font-code text-[1.5rem] text-red-300">
          {showError && labels.letterDenied}
        </p>
      </div>
    </form>
  );
}