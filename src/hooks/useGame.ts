import { useSyncExternalStore } from 'react';
import { defaultConfig, defaultProgress, emptyClue } from '../data/defaultConfig';
import { STAGES, type GameConfig, type GameProgress, type Stage } from '../data/types';
import { normalize } from '../lib/text';
import { toBrasiliaIso } from '../lib/time';

/**
 * Estado único do jogo, salvo no localStorage.
 * Abas do mesmo navegador ficam sincronizadas pelo evento "storage": dá para
 * deixar o jogo na TV e controlar pelo /admin em outra janela.
 */
/** Marca de uma imagem enviada que ficou só no computador da festa. */
export const LOCAL_IMAGE = 'imagem-guardada-no-computador';

const CONFIG_KEY = 'raulino27.config';
const PROGRESS_KEY = 'raulino27.progresso';
/** Chave da primeira versão, com as pistas antigas. */
const OLD_CONFIG_KEY = 'raulinos26.config';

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
    return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, mergeWith(value, source[key])])) as T;
  }
  return typeof raw === typeof base ? (raw as T) : base;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value || 0));

function cleanConfig(raw: unknown): GameConfig {
  const config = mergeWith(defaultConfig, raw);
  // As pistas podem ser adicionadas e removidas, então a quantidade vem dos dados salvos.
  const savedClues = (raw as Partial<GameConfig> | null)?.clues;
  if (Array.isArray(savedClues) && savedClues.length > 0) {
    config.clues = savedClues.map((clue) => mergeWith(emptyClue, clue));
  }
  if (!/^#[0-9a-f]{6}$/i.test(config.appearance.accent)) {
    config.appearance.accent = defaultConfig.appearance.accent;
  }
  // Troca o título antigo em configurações já salvas ou importadas.
  if (config.labels.biancaTitle === 'Transmissão da Bianca') {
    config.labels.biancaTitle = defaultConfig.labels.biancaTitle;
  }
  config.appearance.textScale = clamp(config.appearance.textScale, 70, 140);
  config.sound.volume = clamp(config.sound.volume, 0, 100);
  if (!config.pin.trim()) config.pin = defaultConfig.pin;
  if (Number.isNaN(Date.parse(config.lock.target))) config.lock.target = defaultConfig.lock.target;
  for (const clue of [...config.clues, config.finalClue]) {
    if (clue.type !== 'Geral' && clue.type !== 'Familiar') clue.type = 'Geral';
  }
  return config;
}

function cleanProgress(raw: unknown, clueCount: number): GameProgress {
  const source = (raw ?? {}) as Partial<GameProgress>;
  const progress = mergeWith(defaultProgress, raw);
  const stage = STAGES.includes(progress.stage) ? progress.stage : 'lock';
  const solved = clamp(Math.floor(progress.solved), 1, clueCount);
  return {
    stage,
    solved: STAGES.indexOf(stage) > STAGES.indexOf('clues') ? clueCount : solved,
    hints: Array.isArray(source.hints) ? source.hints.filter((n) => Number.isInteger(n)) : [],
    videoDestroyed: progress.videoDestroyed,
    finalFileRevealed: progress.finalFileRevealed,
    broadcast: progress.broadcast,
    hintsEnabled: progress.hintsEnabled,
  };
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

/**
 * Quem já usava a versão anterior mantém PIN, transcrição, encerramento e
 * arquivo final. Pistas, senha, título, horário e vídeos seguem os novos padrões.
 */
function migrateOldConfig(): unknown {
  const old = read(OLD_CONFIG_KEY) as Partial<GameConfig> | null;
  if (!old) return null;
  const { pin, transcript, finalClue, closing, finalFile } = old;
  const text = JSON.stringify({ pin, transcript, finalClue, closing, finalFile });
  return JSON.parse(text.replaceAll('amília Raulinos', 'amília Raulino'));
}

const initialConfig = cleanConfig(read(CONFIG_KEY) ?? migrateOldConfig());

let state: GameState = {
  config: initialConfig,
  progress: cleanProgress(read(PROGRESS_KEY), initialConfig.clues.length),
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
    const config = cleanConfig(read(CONFIG_KEY));
    state = { ...state, config, progress: cleanProgress(state.progress, config.clues.length) };
  }
  if (event.key === PROGRESS_KEY || event.key === null) {
    state = { ...state, progress: cleanProgress(read(PROGRESS_KEY), state.config.clues.length) };
  }
  emit();
});

function setConfig(config: GameConfig) {
  const progress = cleanProgress(state.progress, config.clues.length);
  state = { ...state, config, progress, saveError: save(CONFIG_KEY, config) };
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

/** Acesso ao estado fora do React (sincronização com o celular). */
export const getState = () => state;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Troca o aviso de "imagem no computador" pela imagem que já estava aqui, na mesma posição. */
function keepImages(incoming: unknown, current: unknown, missing: string): unknown {
  if (incoming === LOCAL_IMAGE) return typeof current === 'string' && current.startsWith('data:') ? current : missing;
  if (Array.isArray(incoming)) return incoming.map((item, i) => keepImages(item, (current as unknown[])?.[i], missing));
  if (incoming !== null && typeof incoming === 'object') {
    return Object.fromEntries(
      Object.entries(incoming).map(([key, item]) => [
        key,
        keepImages(item, (current as Record<string, unknown> | undefined)?.[key], missing),
      ]),
    );
  }
  return incoming;
}

/**
 * Aplica dados que chegaram do outro aparelho. `missingImage` é o que fica no
 * lugar de uma imagem que não está aqui.
 */
export function applyRemote(
  config: Partial<GameConfig> | undefined,
  progress: Partial<GameProgress> | undefined,
  missingImage: string,
) {
  if (config) {
    const merged = keepImages({ ...state.config, ...config }, state.config, missingImage);
    if (JSON.stringify(merged) !== JSON.stringify(state.config)) setConfig(cleanConfig(merged));
  }
  if (progress) {
    const merged = cleanProgress({ ...state.progress, ...progress }, state.config.clues.length);
    if (JSON.stringify(merged) !== JSON.stringify(state.progress)) setProgress(merged);
  }
}

/** Ações dos jogadores. Cada uma confere a etapa atual: ninguém pula a fila. */
export const game = {
  openTransmission() {
    if (state.progress.stage === 'lock' && isUnlocked(state.config, Date.now())) {
      setProgress({ stage: 'briefing' });
    }
  },
  destroyVideo() {
    if (state.progress.stage === 'briefing') setProgress({ videoDestroyed: true });
  },
  startMission() {
    if (state.progress.stage === 'briefing') setProgress({ stage: 'clues' });
  },
  /** Confere a letra da próxima pista. Certa, ela abre essa pista na tela. */
  submitLetter(letter: string): boolean {
    const { stage, solved } = state.progress;
    const next = state.config.clues[solved];
    if (stage !== 'clues' || !next) return false;
    const expected = normalize(next.letter);
    if (!expected || normalize(letter) !== expected) return false;
    setProgress({ solved: solved + 1 });
    return true;
  },
  requestHint(index: number) {
    const { hints, hintsEnabled } = state.progress;
    if (hintsEnabled && !hints.includes(index)) setProgress({ hints: [...hints, index] });
  },
  openAnagram() {
    const { stage, solved } = state.progress;
    if (stage === 'clues' && solved === state.config.clues.length) setProgress({ stage: 'anagram' });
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
    if (state.progress.stage !== 'bianca') return;
    setProgress({ stage: state.config.options.finalStage ? 'final' : 'done' });
  },
  completeMission() {
    if (state.progress.stage === 'final') setProgress({ stage: 'done' });
  },
  revealFinalFile() {
    if (state.progress.stage === 'done') setProgress({ finalFileRevealed: true });
  },
  dismissBroadcast() {
    setProgress({ broadcast: '' });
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
      solved: afterClues ? state.config.clues.length : state.progress.solved,
      finalFileRevealed: false,
      // Voltar para o vídeo pelo /admin restaura o arquivo, para poder ensaiar.
      ...(stage === 'briefing' && { videoDestroyed: false }),
    });
  },
  /** Abre a pista `index`, com a letra dela e as anteriores já registradas. */
  openClue(index: number) {
    setProgress({ stage: 'clues', solved: index + 1, finalFileRevealed: false });
  },
  setHintsEnabled(enabled: boolean) {
    setProgress({ hintsEnabled: enabled });
  },
  sendBroadcast(text: string) {
    setProgress({ broadcast: text.trim() });
  },
  resetProgress() {
    setProgress({ ...defaultProgress });
  },
};

export function useGame(): GameState {
  return useSyncExternalStore(subscribe, getState);
}
