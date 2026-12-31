import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { PASSWORD_HINT, type GameConfig, type GameProgress } from '../../data/types';
import { game } from '../../hooks/useGame';
import { sfx } from '../../lib/audio';
import { normalize, passwordDigits, shuffleAvoiding } from '../../lib/text';
import AccessOverlay from '../AccessOverlay';
import { HintBox, HintButton } from '../HintBox';
import HudPanel from '../HudPanel';
import TypeText from '../TypeText';

/** Um caractere do palpite e, quando existe, a peça que ele ocupa. */
interface Pick {
  char: string;
  tile: number | null;
}

export default function AnagramStage({ config, progress }: { config: GameConfig; progress: GameProgress }) {
  const { labels, passwordClue, password, options } = config;
  // Peças: as letras das pistas e, no fim, os números da senha (2 e 7).
  const letters = useMemo(() => config.clues.map((clue) => normalize(clue.letter)), [config.clues]);
  const tiles = useMemo(() => [...letters, ...passwordDigits(password)], [letters, password]);
  const size = normalize(password).length;

  // Começa na ordem em que as letras foram interceptadas (ACNAIB).
  const [order, setOrder] = useState(() => letters.map((_, i) => i));
  const [picks, setPicks] = useState<Pick[]>([]);
  const [denied, setDenied] = useState(0);
  const [showDenied, setShowDenied] = useState(false);
  const [granted, setGranted] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const guess = picks.map((pick) => pick.char).join('');
  const used = new Set(picks.map((pick) => pick.tile));
  // Os números só viram peças quando a pista ("NOME + 27") está na tela.
  const digitTiles = options.showPasswordClue ? tiles.map((_, i) => i).slice(letters.length) : [];

  // Se o /admin mudar as pistas com esta tela aberta, recomeça a montagem.
  useEffect(() => {
    setOrder(letters.map((_, i) => i));
    setPicks([]);
  }, [letters]);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, [progress.hints.length, progress.broadcast]);

  useEffect(() => {
    if (!granted) return;
    const timer = window.setTimeout(() => game.openBianca(guess), 2800);
    return () => window.clearTimeout(timer);
  }, [granted, guess]);

  const change = (next: Pick[]) => {
    if (next.length > picks.length) sfx.tile(next.length - 1);
    else sfx.key();
    setShowDenied(false);
    setPicks(next);
  };

  /** Digitação: mantém o começo igual e procura uma peça livre para o resto. */
  const type = (value: string) => {
    const chars = [...normalize(value)].slice(0, size);
    const next: Pick[] = [];
    chars.forEach((char, i) => {
      if (picks[i]?.char === char && next.every((pick, j) => pick === picks[j])) {
        next.push(picks[i]);
        return;
      }
      const taken = new Set(next.map((pick) => pick.tile));
      const tile = tiles.findIndex((content, t) => content === char && !taken.has(t));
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

  const hintOpen = progress.hintsEnabled && progress.hints.includes(PASSWORD_HINT);

  const renderTile = (tile: number, tone: string) => (
    <button
      key={tile}
      type="button"
      disabled={used.has(tile) || picks.length >= size}
      onClick={() => change([...picks, { char: tiles[tile], tile }])}
      className={`h-[5.6rem] w-[5.6rem] border-2 font-read text-[3.4rem] leading-none font-bold transition-colors ${
        used.has(tile) ? 'border-dim/20 text-dim/20' : tone
      }`}
    >
      {tiles[tile]}
    </button>
  );

  return (
    <div className="mx-auto grid w-full max-w-[90rem] flex-1 content-center px-6 py-5">
      <HudPanel tone={showDenied ? 'alert' : 'hud'} className="p-6 text-center lg:px-10 lg:py-7">
        <p className="font-code text-[1.5rem] text-hud">
          Pista {letters.length + 1} // {labels.anagramTitle}
        </p>
        <h1 className="mt-3 font-read text-[2.4rem] leading-snug font-bold">
          <TypeText text={options.showPasswordClue ? passwordClue.text : labels.passwordPrompt} />
        </h1>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          {order.map((tile) => renderTile(tile, 'border-radar bg-radar/15 text-emerald-300 hover:bg-radar/35'))}
          {digitTiles.length > 0 && <span className="px-1 text-[3rem] font-bold text-dim">+</span>}
          {digitTiles.map((tile) => renderTile(tile, 'border-warn bg-warn/15 text-amber-300 hover:bg-warn/35'))}
        </div>

        <form onSubmit={submit} className="mt-7">
          <div key={denied} className={`flex flex-wrap justify-center gap-3 ${showDenied ? 'animate-shake' : ''}`}>
            {Array.from({ length: size }, (_, i) => (
              <button
                key={i}
                type="button"
                disabled={!picks[i]}
                aria-label={picks[i] ? `Remover ${picks[i].char}` : `Posição ${i + 1} vazia`}
                onClick={() => change(picks.filter((_, j) => j !== i))}
                className={`h-[5.6rem] w-[5.6rem] border-b-4 bg-ink/70 font-read text-[3.4rem] leading-none font-bold ${
                  showDenied ? 'border-alert text-red-300' : 'border-hud text-hud'
                }`}
              >
                {picks[i]?.char ?? ''}
              </button>
            ))}
          </div>

          <p role="alert" className="mt-4 min-h-[2.4rem] font-code text-[1.8rem] text-red-300">
            {showDenied && labels.passwordDenied}
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-5">
            <label htmlFor="senha" className="text-[1.5rem] font-semibold">
              Ou digitem aqui
            </label>
            <input
              id="senha"
              ref={input}
              autoComplete="off"
              spellCheck={false}
              className="hud-input h-[4rem] w-[20rem] px-4 text-center text-[2rem] font-bold tracking-[0.2em] uppercase"
              value={guess}
              onChange={(event) => type(event.target.value)}
            />
            <button type="submit" className="hud-button" disabled={!guess}>
              {labels.passwordButton}
            </button>
          </div>
        </form>

        {hintOpen && passwordClue.hint && (
          <div className="mx-auto mt-5 max-w-[64rem]">
            <HintBox hint={passwordClue.hint} />
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            className="hud-ghost"
            onClick={() => {
              sfx.key();
              setOrder(shuffleAvoiding(order, letters, password.replace(/\d/g, '')));
            }}
          >
            Embaralhar letras
          </button>
          <button type="button" className="hud-ghost" onClick={() => change([])}>
            Limpar
          </button>
          {progress.hintsEnabled && !hintOpen && passwordClue.hint && <HintButton id={PASSWORD_HINT} />}
        </div>
      </HudPanel>
      {granted && <AccessOverlay message="Mensagem decifrada. Abrindo transmissão" />}
    </div>
  );
}