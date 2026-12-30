import { useSyncExternalStore } from 'react';
import { defaultConfig, defaultProgress } from '../data/defaultConfig';
import { STAGES, type GameConfig, type GameProgress, type Stage } from '../data/types';
import { normalize } from '../lib/text';
import { toBrasiliaIso } from '../lib/time';

/**
 * Estado único do jogo, salvo no localStorage.
 * Abas do mesmo navegador ficam sincronizadas pelo evento "storage": dá para
 * deixar o jogo na TV e controlar pelo /admin em outra janela.
 */
const CONFIG_KEY = 'raulinos26.config';
const PROGRESS_KEY = 'raulinos26.progresso';
export const CLUE_COUNT = 6;

interface GameState {
  config: GameConfig;
  progress: GameProgress;
  /** Preenchido quando o navegador recusa salvar (memória cheia, por exemplo). */
  saveError: string;
}

/** Completa dados salvos/importados com os padrões, descartando tipos errados. */
function mergeWith<T>(base: T, raw: unknown): T {
  if (Array.isArray(base)) {
    const list = Array.isArray(raw) ? raw : [];
    return base.map((item, i) => mergeWith(item, list[i])) as T;
  }
  if (base !== null && typeof base === 'object') {
    const source = (raw !== null && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(base).map(([key, value]) => [key, mergeWith(value, source[key])]),
    ) as T;
  }
  return typeof raw === typeof base ? (raw as T) : base;
}

function cleanConfig(raw: unknown): GameConfig {
  const config = mergeWith(defaultConfig, raw);
  if (!config.pin.trim()) config.pin = defaultConfig.pin;
  if (Number.isNaN(Date.parse(config.lock.target))) config.lock.target = defaultConfig.lock.target;
  for (const clue of [...config.clues, config.finalClue]) {
    if (clue.type !== 'Geral' && clue.type !== 'Familiar') clue.type = 'Geral';
  }
  return config;
}

function cleanProgress(raw: unknown): GameProgress {
  const source = (raw ?? {}) as Partial<GameProgress>;
  const progress = mergeWith(defaultProgress, raw);
  const stage = STAGES.includes(progress.stage) ? progress.stage : 'lock';
  const solved = Math.min(CLUE_COUNT, Math.max(0, Math.floor(progress.solved) || 0));
  return {
    stage,
    solved: STAGES.indexOf(stage) > STAGES.indexOf('clues') ? CLUE_COUNT : solved,
    hints: Array.isArray(source.hints) ? source.hints.filter((n) => Number.isInteger(n)) : [],
    finalFileRevealed: progress.finalFileRevealed,
  };
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

let state: GameState = {
  config: cleanConfig(read(CONFIG_KEY)),
  progress: cleanProgress(read(PROGRESS_KEY)),
  saveError: '',
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function save(key: string, value: unknown): string {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return '';
  } catch {
    return 'Não foi possível salvar: a memória do navegador está cheia. Remova ou reduza alguma imagem.';
  }
}

window.addEventListener('storage', (event) => {
  if (event.key === CONFIG_KEY || event.key === null) {
    state = { ...state, config: cleanConfig(read(CONFIG_KEY)) };
  }
  if (event.key === PROGRESS_KEY || event.key === null) {
    state = { ...state, progress: cleanProgress(read(PROGRESS_KEY)) };
  }
  emit();
});

function setConfig(config: GameConfig) {
  state = { ...state, config, saveError: save(CONFIG_KEY, config) };
  emit();
}

function setProgress(patch: Partial<GameProgress>) {
  const progress = { ...state.progress, ...patch };
  state = { ...state, progress, saveError: save(PROGRESS_KEY, progress) || state.saveError };
  emit();
}

const isPast = (config: GameConfig) => Date.now() >= Date.parse(config.lock.target);

export const isUnlocked = (config: GameConfig, now: number) =>
  !config.lock.enabled || now >= Date.parse(config.lock.target);

/** Ações dos jogadores. Cada uma confere a etapa atual: ninguém pula a fila. */
export const game = {
  openTransmission() {
    if (state.progress.stage === 'lock' && isUnlocked(state.config, Date.now())) {
      setProgress({ stage: 'briefing' });
    }
  },
  startMission() {
    if (state.progress.stage === 'briefing') setProgress({ stage: 'clues' });
  },
  submitLetter(index: number, letter: string): boolean {
    const { stage, solved } = state.progress;
    if (stage !== 'clues' || index !== solved) return false;
    const expected = normalize(state.config.clues[index].letter);
    if (!expected || normalize(letter) !== expected) return false;
    setProgress({ solved: solved + 1 });
    return true;
  },
  requestHint(index: number) {
    const { hints } = state.progress;
    if (!hints.includes(index)) setProgress({ hints: [...hints, index] });
  },
  openAnagram() {
    const { stage, solved } = state.progress;
    if (stage === 'clues' && solved === CLUE_COUNT) setProgress({ stage: 'anagram' });
  },
  checkPassword(guess: string): boolean {
    const expected = normalize(state.config.password);
    return expected !== '' && normalize(guess) === expected;
  },
  openBianca(guess: string) {
    if (state.progress.stage === 'anagram' && game.checkPassword(guess)) {
      setProgress({ stage: 'bianca' });
    }
  },
  openFinalClue() {
    if (state.progress.stage === 'bianca') setProgress({ stage: 'final' });
  },
  completeMission() {
    if (state.progress.stage === 'final') setProgress({ stage: 'done' });
  },
  revealFinalFile() {
    if (state.progress.stage === 'done') setProgress({ finalFileRevealed: true });
  },
};

/** Ações do /admin: podem mudar qualquer coisa. */
export const admin = {
  update(recipe: (config: GameConfig) => GameConfig) {
    setConfig(recipe(state.config));
  },
  replaceConfig(raw: unknown) {
    setConfig(cleanConfig(raw));
  },
  restoreDefaults() {
    setConfig(structuredClone(defaultConfig));
  },
  setTarget(ms: number) {
    const { config } = state;
    setConfig({ ...config, lock: { ...config.lock, target: toBrasiliaIso(ms) } });
  },
  shiftMinutes(minutes: number) {
    // Se o horário já passou, soma a partir de agora: "+5 min" sempre dá 5 minutos.
    const base = isPast(state.config) ? Date.now() : Date.parse(state.config.lock.target);
    admin.setTarget(base + minutes * 60_000);
  },
  setLockEnabled(enabled: boolean) {
    const { config } = state;
    setConfig({ ...config, lock: { ...config.lock, enabled } });
  },
  jumpTo(stage: Stage) {
    const afterClues = STAGES.indexOf(stage) > STAGES.indexOf('clues');
    setProgress({
      stage,
      solved: afterClues ? CLUE_COUNT : state.progress.solved,
      finalFileRevealed: false,
    });
  },
  /** Deixa a pista `index` ativa: anteriores resolvidas, seguintes bloqueadas. */
  openClue(index: number) {
    setProgress({ stage: 'clues', solved: index, finalFileRevealed: false });
  },
  resetProgress() {
    setProgress({ ...defaultProgress });
  },
};

export function useGame(): GameState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
}
