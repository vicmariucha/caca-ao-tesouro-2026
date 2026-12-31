export type ClueType = 'Geral' | 'Familiar';

export interface Clue {
  type: ClueType;
  /** Letra-chave. Na última transmissão fica vazia: ela não faz parte do código. */
  letter: string;
  /** Visível somente no /admin. */
  location: string;
  /** Um trecho entre colchetes, como em "[a]cordo", aparece em vermelho. */
  text: string;
  hint: string;
  /** URL ou imagem em base64. Vazio = sem imagem. */
  image: string;
}

/** Textos fixos das telas, todos editáveis no /admin. */
export interface Labels {
  classification: string;
  lockStatus: string;
  unlocked: string;
  openButton: string;
  destroyedTitle: string;
  destroyedText: string;
  startButton: string;
  slotsTitle: string;
  letterLabel: string;
  letterButton: string;
  letterDenied: string;
  hintButton: string;
  hintTitle: string;
  granted: string;
  allSolved: string;
  anagramOpenButton: string;
  anagramTitle: string;
  passwordPrompt: string;
  passwordButton: string;
  passwordDenied: string;
  biancaTitle: string;
  biancaButton: string;
  finalTitle: string;
  doneButton: string;
  doneHeadline: string;
  revealButton: string;
}

export interface GameConfig {
  pin: string;
  /** Opcional. Vazio = a tela mostra só o subtítulo, sem dizer o que é. */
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
    /** Quantos segundos antes do fim começa a explosão no vídeo do Agente M. */
    blastLead: number;
  };
  transcript: string;
  /** Pistas com letra, na ordem do jogo. */
  clues: Clue[];
  /** Pista exibida na tela da senha. */
  passwordClue: {
    text: string;
    hint: string;
    /** Visível somente no /admin. */
    location: string;
  };
  password: string;
  /** Pista que aparece depois do vídeo da Bianca. */
  finalClue: Clue;
  closing: string;
  /** Só aparece ao clicar em "Revelar arquivo final no telão". */
  finalFile: {
    text: string;
    image: string;
  };
  labels: Labels;
  options: {
    /** Mostra em vermelho a letra marcada com colchetes. */
    highlightLetters: boolean;
    showCategory: boolean;
    typingEffect: boolean;
    /** O vídeo do Agente M explode no fim e não pode ser visto de novo. */
    selfDestruct: boolean;
    showTranscript: boolean;
    /** Mostra o texto da pista da senha na tela, em vez de esperar que o grupo a encontre. */
    showPasswordClue: boolean;
    /** Desligado: o vídeo da Bianca vai direto para a celebração. */
    finalStage: boolean;
    doubleConfirm: boolean;
    scanlines: boolean;
  };
  appearance: {
    accent: string;
    /** Porcentagem do tamanho padrão dos textos do jogo. */
    textScale: number;
  };
  sound: {
    /** 0 a 100. */
    volume: number;
    ambient: boolean;
    typing: boolean;
  };
}

export const STAGES = ['lock', 'briefing', 'clues', 'anagram', 'bianca', 'final', 'done'] as const;

export type Stage = (typeof STAGES)[number];

export interface GameProgress {
  stage: Stage;
  /**
   * Quantidade de letras registradas, sempre 1 ou mais: a primeira é dada pelo
   * vídeo do Agente M. A pista aberta é a da última letra registrada, e a letra
   * da próxima pista só é conhecida quando o grupo a encontra na casa.
   */
  solved: number;
  /** Liberado pelo /admin. Sem isso, nem o botão nem as dicas aparecem. */
  hintsEnabled: boolean;
  /** Pistas com apoio do Agente M já solicitado (índice ou uma das constantes abaixo). */
  hints: number[];
  /** O vídeo do Agente M já se autodestruiu. */
  videoDestroyed: boolean;
  finalFileRevealed: boolean;
  /** Mensagem enviada pelo /admin que está na tela agora. Vazio = nenhuma. */
  broadcast: string;
}

export const PASSWORD_HINT = 1000;
export const FINAL_HINT = 1001;
