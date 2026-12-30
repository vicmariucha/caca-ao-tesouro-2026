import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { GameConfig } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import { normalize, shuffleAvoiding } from '../../lib/text';
import AccessOverlay from '../AccessOverlay';
import DecryptText from '../DecryptText';
import HudPanel from '../HudPanel';

/** Um caractere do palpite e, quando existe, a letra coletada que ele ocupa. */
interface Pick {
  char: string;
  tile: number | null;
}

export default function AnagramStage({ config }: { config: GameConfig }) {
  const letters = useMemo(() => config.clues.map((clue) => normalize(clue.letter)), [config.clues]);
  const size = normalize(config.password).length;

  // Começa na ordem em que as letras foram interceptadas (ACNAIB).
  const [order, setOrder] = useState(() => letters.map((_, i) => i));
  const [picks, setPicks] = useState<Pick[]>([]);
  const [denied, setDenied] = useState(0);
  const [showDenied, setShowDenied] = useState(false);
  const [granted, setGranted] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const guess = picks.map((pick) => pick.char).join('');
  const used = new Set(picks.map((pick) => pick.tile));

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!granted) return;
    const timer = window.setTimeout(() => game.openBianca(guess), 2800);
    return () => window.clearTimeout(timer);
  }, [granted, guess]);

  const change = (next: Pick[]) => {
    sfx.key();
    setShowDenied(false);
    setPicks(next);
  };

  /** Digitação: mantém o começo igual e procura uma letra livre para o resto. */
  const type = (value: string) => {
    const chars = [...normalize(value)].slice(0, size);
    const next: Pick[] = [];
    chars.forEach((char, i) => {
      if (next.length === i && picks[i]?.char === char && next.every((pick, j) => pick === picks[j])) {
        next.push(picks[i]);
        return;
      }
      const taken = new Set(next.map((pick) => pick.tile));
      const tile = letters.findIndex((letter, t) => letter === char && !taken.has(t));
      next.push({ char, tile: tile === -1 ? null : tile });
    });
    change(next);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!guess || granted) return;
    if (game.checkPassword(guess)) {
      sfx.unlock();
      setGranted(true);
      return;
    }
    sfx.denied();
    setDenied(denied + 1);
    setShowDenied(true);
  };

  return (
    <div className="mx-auto grid w-full max-w-[86rem] flex-1 content-center px-6 py-8">
      <HudPanel tone={showDenied ? 'alert' : 'hud'} className="p-6 text-center lg:p-10">
        <h1 className="text-[3rem] leading-none font-bold">
          <DecryptText text="Decifragem final" />
        </h1>
        <p className="mt-3 text-[1.7rem] text-dim">Coloquem as letras interceptadas na ordem certa.</p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {order.map((tile) => (
            <button
              key={tile}
              type="button"
              disabled={used.has(tile) || picks.length >= size}
              onClick={() => change([...picks, { char: letters[tile], tile }])}
              className={`h-[6.5rem] w-[6.5rem] border-2 font-read text-[4rem] leading-none font-bold transition-colors ${
                used.has(tile)
                  ? 'border-dim/20 text-dim/20'
                  : 'border-radar bg-radar/15 text-emerald-300 hover:bg-radar/35'
              }`}
            >
              {letters[tile]}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-9">
          <div key={denied} className={`flex flex-wrap justify-center gap-4 ${showDenied ? 'animate-shake' : ''}`}>
            {Array.from({ length: size }, (_, i) => (
              <button
                key={i}
                type="button"
                disabled={!picks[i]}
                aria-label={picks[i] ? `Remover a letra ${picks[i].char}` : `Posição ${i + 1} vazia`}
                onClick={() => change(picks.filter((_, j) => j !== i))}
                className={`h-[6.5rem] w-[6.5rem] border-b-4 bg-ink/70 font-read text-[4rem] leading-none font-bold ${
                  showDenied ? 'border-alert text-red-300' : 'border-hud text-hud'
                }`}
              >
                {picks[i]?.char ?? ''}
              </button>
            ))}
          </div>

          <p role="alert" className="mt-5 min-h-[2.4rem] font-code text-[1.8rem] text-red-300">
            {showDenied && 'ACESSO NEGADO // COMBINAÇÃO INVÁLIDA'}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-5">
            <label htmlFor="senha" className="text-[1.5rem] font-semibold">
              Ou digitem aqui
            </label>
            <input
              id="senha"
              ref={input}
              autoComplete="off"
              spellCheck={false}
              className="hud-input h-[4rem] w-[17rem] px-4 text-center text-[2rem] font-bold tracking-[0.2em] uppercase"
              value={guess}
              onChange={(event) => type(event.target.value)}
            />
            <button type="submit" className="hud-button" disabled={!guess}>
              Validar código
            </button>
          </div>
        </form>

        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            className="hud-ghost"
            onClick={() => {
              sfx.key();
              setOrder(shuffleAvoiding(order, letters, config.password));
            }}
          >
            Embaralhar letras
          </button>
          <button type="button" className="hud-ghost" onClick={() => change([])}>
            Limpar
          </button>
        </div>
      </HudPanel>
      {granted && <AccessOverlay message="Mensagem decifrada. Abrindo transmissão" />}
    </div>
  );
}
