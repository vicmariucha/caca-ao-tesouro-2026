/** Sons sintetizados com Web Audio API: nenhum arquivo de áudio é necessário. */
const MUTE_KEY = 'raulinos26.mudo';

export type AmbientMode = 'lock' | 'mission' | null;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = false;
let volume = 0.8;
let ambientWanted: AmbientMode = null;
let ambientPlaying: AmbientMode = null;
let stopAmbient = () => {};

try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  /* sem localStorage: segue com som */
}

export const isMuted = () => muted;

function applyVolume() {
  if (master && context) master.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.03);
}

export function setMuted(value: boolean) {
  muted = value;
  applyVolume();
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    /* ignora */
  }
}

/** Volume geral, de 0 a 100. */
export function setVolume(percent: number) {
  volume = percent / 100;
  applyVolume();
}

/** O navegador só permite som depois de um clique ou tecla. */
export function unlockAudio() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : volume;
    // O compressor segura os picos quando vários sons tocam juntos.
    master.connect(context.createDynamicsCompressor()).connect(context.destination);

    noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    context.onstatechange = syncAmbient;
  }
  if (context.state === 'suspended') void context.resume();
  syncAmbient();
}

const ready = () => context !== null && context.state === 'running';

/** Volume que sobe rápido e desce até sumir. */
function envelope(start: number, duration: number, peak: number, attack: number): GainNode {
  const gain = context!.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(duration, attack + 0.01));
  gain.connect(master!);
  return gain;
}

interface ToneOptions {
  type?: OscillatorType;
  gain?: number;
  slideTo?: number;
  attack?: number;
}

function tone(frequency: number, delay: number, duration: number, options: ToneOptions = {}) {
  if (!ready()) return;
  const { type = 'sine', gain = 0.12, slideTo, attack = 0.01 } = options;
  const start = context!.currentTime + delay;
  const oscillator = context!.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  oscillator.connect(envelope(start, duration, gain, attack));
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

interface NoiseOptions {
  filter?: BiquadFilterType;
  gain?: number;
  slideTo?: number;
  q?: number;
  attack?: number;
}

/** Ruído filtrado: chiado de rádio, travas, passos de porta, explosões. */
function noise(frequency: number, delay: number, duration: number, options: NoiseOptions = {}) {
  if (!ready()) return;
  const { filter = 'bandpass', gain = 0.15, slideTo, q = 1, attack = 0.01 } = options;
  const start = context!.currentTime + delay;
  const source = context!.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const shape = context!.createBiquadFilter();
  shape.type = filter;
  shape.Q.value = q;
  shape.frequency.setValueAtTime(frequency, start);
  if (slideTo) shape.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  source.connect(shape).connect(envelope(start, duration, gain, attack));
  source.start(start, Math.random());
  source.stop(start + duration + 0.05);
}

/** Trava metálica pesada. */
function clunk(delay: number, gain = 0.4) {
  tone(95, delay, 0.22, { type: 'triangle', gain, slideTo: 45 });
  noise(1800, delay, 0.07, { gain: gain * 0.6 });
}

const sonar = (delay = 0, gain = 0.09) => {
  tone(1150, delay, 1.5, { gain, slideTo: 1080 });
  tone(1150, delay + 0.38, 1.1, { gain: gain * 0.3, slideTo: 1080 });
};

export const sfx = {
  /** Tecla de terminal. */
  key: () => {
    noise(3200, 0, 0.03, { gain: 0.09 });
    tone(1500, 0, 0.03, { type: 'square', gain: 0.02 });
  },
  /** Letra aparecendo na digitação do enigma. */
  type: () => noise(2600 + Math.random() * 1400, 0, 0.018, { gain: 0.045, q: 3 }),
  /** Letra encaixada no anagrama: cada posição sobe um tom. */
  tile: (position = 0) => {
    tone(330 * 2 ** ((position * 2) / 12), 0, 0.18, { type: 'triangle', gain: 0.13 });
    clunk(0, 0.1);
  },
  /** Contagem dos últimos dez segundos: bipe e batimento cardíaco. */
  tick: () => {
    tone(880, 0, 0.09, { type: 'square', gain: 0.06 });
    tone(62, 0, 0.2, { gain: 0.45, slideTo: 40 });
    tone(55, 0.24, 0.22, { gain: 0.3, slideTo: 36 });
  },
  sonar: () => sonar(),
  /** Apoio do Agente M: rádio abre, letra M em código Morse (— —), rádio fecha. */
  support: () => {
    noise(1900, 0, 0.14, { gain: 0.12 });
    tone(720, 0.2, 0.26, { gain: 0.14 });
    tone(720, 0.54, 0.26, { gain: 0.14 });
    noise(1500, 0.88, 0.1, { gain: 0.09 });
  },
  /** Acesso negado: sirene curta. */
  denied: () => {
    for (const delay of [0, 0.28]) {
      tone(330, delay, 0.24, { type: 'sawtooth', gain: 0.12, slideTo: 165 });
      tone(247, delay, 0.24, { type: 'square', gain: 0.06, slideTo: 123 });
    }
    clunk(0.58, 0.35);
  },
  /** Letra correta: trava abre e o código sobe. */
  granted: () => {
    clunk(0, 0.35);
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12 + i * 0.09, 0.28, { type: 'triangle', gain: 0.15 }));
  },
  /** Varredura de início de missão. */
  scan: () => {
    noise(300, 0, 0.9, { gain: 0.14, slideTo: 5200, q: 2, attack: 0.3 });
    tone(180, 0, 0.9, { type: 'sawtooth', gain: 0.05, slideTo: 1400, attack: 0.3 });
    [988, 1319].forEach((f, i) => tone(f, 0.95 + i * 0.1, 0.2, { gain: 0.12 }));
  },
  /** Rádio sintonizando uma transmissão. */
  transmission: () => {
    noise(900, 0, 0.35, { gain: 0.16, slideTo: 3800, q: 4 });
    noise(3000, 0.4, 0.3, { gain: 0.13, slideTo: 700, q: 5 });
    [1400, 1100, 1650, 1250].forEach((f, i) => tone(f, 0.72 + i * 0.07, 0.06, { type: 'square', gain: 0.05 }));
    tone(1000, 1.05, 0.35, { gain: 0.1 });
  },
  /** Cofre se abrindo: motor, três travas e acorde. */
  unlock: () => {
    tone(60, 0, 1.4, { type: 'sawtooth', gain: 0.12, slideTo: 240, attack: 0.4 });
    noise(200, 0, 1.4, { gain: 0.12, slideTo: 1600, attack: 0.5 });
    [0.35, 0.75, 1.15].forEach((delay) => clunk(delay, 0.4));
    [330, 494, 659, 988].forEach((f, i) => tone(f, 1.45 + i * 0.05, 1.5, { type: 'triangle', gain: 0.12 }));
  },
  /** Mensagem ao vivo da central. */
  alert: () => {
    [0, 0.42].forEach((delay) => {
      tone(988, delay, 0.18, { type: 'square', gain: 0.14 });
      tone(740, delay + 0.19, 0.18, { type: 'square', gain: 0.14 });
    });
    noise(1800, 0.85, 0.15, { gain: 0.1 });
  },
  /** Fanfarra da missão cumprida. */
  fanfare: () => {
    const notes: [number, number, number][] = [
      [392, 0, 0.18],
      [523, 0.2, 0.18],
      [659, 0.4, 0.18],
      [784, 0.6, 0.45],
      [659, 1.08, 0.16],
      [784, 1.26, 1.3],
    ];
    for (const [frequency, delay, duration] of notes) {
      tone(frequency, delay, duration, { type: 'sawtooth', gain: 0.07 });
      tone(frequency / 2, delay, duration, { type: 'triangle', gain: 0.14 });
    }
    [523, 659, 1047].forEach((f) => tone(f, 1.26, 1.6, { type: 'triangle', gain: 0.09 }));
  },
  /** Autodestruição: interferência crescente e, depois de `delay` segundos, o estouro. */
  selfDestruct: (delay = 0.9) => {
    noise(700, 0, delay, { gain: 0.3, slideTo: 5000, q: 2, attack: delay * 0.8 });
    tone(140, 0, delay, { type: 'sawtooth', gain: 0.14, slideTo: 1500, attack: delay * 0.7 });
    noise(1600, delay, 1.6, { filter: 'lowpass', gain: 0.9, slideTo: 60 });
    tone(110, delay, 1.5, { gain: 0.8, slideTo: 24 });
    noise(500, delay + 0.25, 2.4, { filter: 'lowpass', gain: 0.35, slideTo: 50 });
    // Estilhaços caindo e brasas estalando.
    for (let i = 0; i < 26; i++) {
      noise(2200 + Math.random() * 4500, delay + 0.4 + Math.random() * 2.8, 0.05, { gain: 0.12, q: 5 });
    }
  },
  /** Fogo de artifício: subida, estouro e faíscas. */
  firework: () => {
    tone(500, 0, 0.5, { gain: 0.05, slideTo: 1900 });
    noise(900, 0.52, 0.9, { filter: 'lowpass', gain: 0.5, slideTo: 90 });
    for (let i = 0; i < 9; i++) {
      noise(4200 + Math.random() * 2500, 0.7 + Math.random() * 0.8, 0.04, { gain: 0.1, q: 4 });
    }
  },
};

/** Lista usada nos botões de teste do /admin. */
export const SOUND_NAMES: [keyof typeof sfx, string][] = [
  ['selfDestruct', 'Autodestruição'],
  ['key', 'Tecla'],
  ['tick', 'Contagem final'],
  ['sonar', 'Sonar'],
  ['unlock', 'Cofre abrindo'],
  ['transmission', 'Transmissão'],
  ['scan', 'Varredura'],
  ['support', 'Apoio (Morse)'],
  ['tile', 'Letra encaixada'],
  ['granted', 'Acesso concedido'],
  ['denied', 'Acesso negado'],
  ['alert', 'Mensagem ao vivo'],
  ['fanfare', 'Fanfarra'],
  ['firework', 'Fogos'],
];

/** Fundo sonoro contínuo. `null` silencia (nos vídeos, por exemplo). */
export function setAmbient(mode: AmbientMode) {
  ambientWanted = mode;
  syncAmbient();
}

function syncAmbient() {
  if (!ready() || ambientWanted === ambientPlaying) return;
  stopAmbient();
  stopAmbient = () => {};
  ambientPlaying = ambientWanted;
  if (ambientPlaying) stopAmbient = startAmbient(ambientPlaying);
}

function startAmbient(mode: 'lock' | 'mission') {
  const ctx = context!;
  const output = ctx.createGain();
  output.gain.setValueAtTime(0, ctx.currentTime);
  output.gain.linearRampToValueAtTime(mode === 'lock' ? 0.045 : 0.03, ctx.currentTime + 2);
  output.connect(master!);

  // Zumbido grave de sala de comando, com o brilho oscilando devagar.
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 260;
  filter.connect(output);
  const wobble = ctx.createOscillator();
  const depth = ctx.createGain();
  wobble.frequency.value = 0.09;
  depth.gain.value = 120;
  wobble.connect(depth).connect(filter.frequency);
  const voices = [55, 55.4, 82.5, 110.3].map((frequency) => {
    const voice = ctx.createOscillator();
    voice.type = 'sawtooth';
    voice.frequency.value = frequency;
    voice.connect(filter);
    return voice;
  });
  [...voices, wobble].forEach((node) => node.start());

  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(
      () => {
        if (mode === 'lock') {
          sonar(0, 0.045);
        } else {
          // Computador processando dados ao fundo.
          for (let i = 0; i < 3 + Math.random() * 4; i++) {
            tone(1200 + Math.random() * 1600, i * 0.07, 0.04, { type: 'square', gain: 0.008 });
          }
        }
        schedule();
      },
      mode === 'lock' ? 5000 : 4000 + Math.random() * 5000,
    );
  };
  schedule();

  return () => {
    window.clearTimeout(timer);
    output.gain.cancelScheduledValues(ctx.currentTime);
    output.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    [...voices, wobble].forEach((node) => node.stop(ctx.currentTime + 1.5));
  };
}
