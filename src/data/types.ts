export type ClueType = 'Geral' | 'Familiar';

export interface Clue {
  type: ClueType;
  /** Letra-chave. Na Pista 7 fica vazia: ela não faz parte do código. */
  letter: string;
  /** Visível somente no /admin. */
  location: string;
  text: string;
  hint: string;
  /** URL ou imagem em base64. Vazio = sem imagem. */
  image: string;
}

export interface GameConfig {
  pin: string;
  title: string;
  subtitle: string;
  /** Local completo da missão. */
  location: string;
  /** Código curto exibido no selo "ORIGEM". */
  originCode: string;
  lock: {
    enabled: boolean;
    /** Data ISO com fuso, ex.: 2027-01-01T00:00:00-03:00 */
    target: string;
  };
  videos: {
    agentM: string;
    bianca: string;
  };
  transcript: string;
  /** Pistas 1 a 6, na ordem do jogo. */
  clues: Clue[];
  /** Senha do anagrama. */
  password: string;
  finalClue: Clue;
  closing: string;
  /** Só aparece ao clicar em "Revelar arquivo final no telão". */
  finalFile: {
    text: string;
    image: string;
  };
}

export const STAGES = [
  'lock',
  'briefing',
  'clues',
  'anagram',
  'bianca',
  'final',
  'done',
] as const;

export type Stage = (typeof STAGES)[number];

export interface GameProgress {
  stage: Stage;
  /** Quantidade de pistas resolvidas (0 a 6). A pista ativa é sempre a seguinte. */
  solved: number;
  /** Índices das pistas com apoio do Agente M já solicitado (6 = Pista 7). */
  hints: number[];
  finalFileRevealed: boolean;
}
