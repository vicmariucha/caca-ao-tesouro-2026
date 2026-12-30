/** Sons sintetizados com Web Audio API: nenhum arquivo de áudio é necessário. */
const MUTE_KEY = 'raulinos26.mudo';

let context: AudioContext | null = null;
let muted = false;
try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  /* sem localStorage: segue com som */
}

export const isMuted = () => muted;

export function setMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    /* ignora */
  }
}

/** O navegador só permite som depois de um clique ou tecla. */
export function unlockAudio() {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
}

function tone(
  frequency: number,
  start: number,
  duration: number,
  { type = 'sine', gain = 0.12, slideTo }: { type?: OscillatorType; gain?: number; slideTo?: number } = {},
) {
  if (muted || !context || context.state !== 'running') return;
  const t = context.currentTime + start;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, t);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  volume.gain.setValueAtTime(0.0001, t);
  volume.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(t);
  oscillator.stop(t + duration + 0.05);
}

export const sfx = {
  key: () => tone(1500, 0, 0.04, { type: 'square', gain: 0.03 }),
  tick: () => tone(880, 0, 0.09, { type: 'square', gain: 0.06 }),
  support: () => {
    tone(620, 0, 0.1);
    tone(780, 0.12, 0.14);
  },
  denied: () => {
    tone(190, 0, 0.22, { type: 'sawtooth', gain: 0.14 });
    tone(140, 0.26, 0.4, { type: 'sawtooth', gain: 0.14 });
  },
  granted: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.22, { type: 'triangle', gain: 0.16 }));
  },
  unlock: () => {
    tone(110, 0, 1.1, { type: 'sawtooth', gain: 0.08, slideTo: 880 });
    [659, 880, 1319].forEach((f, i) => tone(f, 1.1 + i * 0.13, 0.4, { type: 'triangle', gain: 0.16 }));
  },
};
