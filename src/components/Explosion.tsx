import { useEffect, useRef } from 'react';
import { sfx } from '../lib/audio';

const WIDTH = 1280;
const HEIGHT = 720;
const COLUMNS = 16;
const ROWS = 9;
/** Interferência antes do estouro, em segundos. */
const GLITCH = 0.9;
const TOTAL = 4.6;

interface Shard {
  column: number;
  row: number;
  vx: number;
  vy: number;
  spin: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

const makeShards = (): Shard[] =>
  Array.from({ length: COLUMNS * ROWS }, (_, i) => {
    const column = i % COLUMNS;
    const row = Math.floor(i / COLUMNS);
    const dx = column - (COLUMNS - 1) / 2;
    const dy = row - (ROWS - 1) / 2;
    return {
      column,
      row,
      vx: dx * between(60, 170) + between(-90, 90),
      vy: dy * between(70, 170) - between(60, 300),
      spin: between(-7, 7),
    };
  });

const makeSparks = (): Spark[] =>
  Array.from({ length: 260 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = between(80, 900);
    return {
      x: WIDTH / 2 + between(-120, 120),
      y: HEIGHT / 2 + between(-80, 80),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 160,
      size: between(1.5, 5),
      life: between(1.2, 3.6),
    };
  });

/** Quebra o último quadro do vídeo em pedaços em chamas. Cobre o elemento pai. */
export default function Explosion({ frame, onDone }: { frame: HTMLCanvasElement; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const finish = useRef(onDone);
  finish.current = onDone;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish.current();
      return;
    }
    const ctx = ref.current!.getContext('2d')!;
    const shards = makeShards();
    const sparks = makeSparks();
    const w = WIDTH / COLUMNS;
    const h = HEIGHT / ROWS;
    const start = performance.now();
    let raf = 0;
    sfx.selfDestruct(GLITCH);

    /** Faixas da imagem deslocadas e chiado, cada vez piores. */
    const drawGlitch = (t: number) => {
      const force = t / GLITCH;
      ctx.drawImage(frame, 0, 0, WIDTH, HEIGHT);
      for (let i = 0; i < 6 + force * 16; i++) {
        const y = Math.random() * HEIGHT;
        const size = between(6, 70);
        ctx.drawImage(frame, 0, y, WIDTH, size, between(-1, 1) * 160 * force, y, WIDTH, size);
      }
      ctx.fillStyle = `rgb(239 68 68 / ${0.35 * force})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = 'rgb(255 255 255 / 0.5)';
      for (let i = 0; i < 500 * force; i++) {
        ctx.fillRect(Math.random() * WIDTH, Math.random() * HEIGHT, between(2, 14), 2);
      }
    };

    const drawBlast = (t: number) => {
      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Bola de fogo que cresce e se apaga.
      const heat = Math.max(0, 1 - t / 1.5);
      if (heat > 0) {
        const radius = 120 + t * 900;
        const glow = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 0, WIDTH / 2, HEIGHT / 2, radius);
        glow.addColorStop(0, `rgb(255 240 200 / ${heat})`);
        glow.addColorStop(0.35, `rgb(245 158 11 / ${heat * 0.85})`);
        glow.addColorStop(1, 'rgb(239 68 68 / 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }

      const shardAlpha = Math.max(0, 1 - t / 2.4);
      for (const { column, row, vx, vy, spin } of shards) {
        if (shardAlpha <= 0) break;
        const scale = Math.max(0.15, 1 - t * 0.3);
        ctx.save();
        ctx.globalAlpha = shardAlpha;
        ctx.translate((column + 0.5) * w + vx * t, (row + 0.5) * h + vy * t + 420 * t * t);
        ctx.rotate(spin * t);
        ctx.scale(scale, scale);
        ctx.drawImage(frame, column * w, row * h, w, h, -w / 2, -h / 2, w, h);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'lighter';
      for (const spark of sparks) {
        const left = 1 - t / spark.life;
        if (left <= 0) continue;
        const drag = (1 - Math.exp(-1.6 * t)) / 1.6;
        ctx.fillStyle = `rgb(255 ${Math.round(80 + 140 * left)} 30 / ${left})`;
        ctx.beginPath();
        ctx.arc(spark.x + spark.vx * drag, spark.y + spark.vy * drag + 90 * t * t, spark.size * left + 0.5, 0, 7);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      // Um único clarão, para não incomodar quem é sensível a luz piscando.
      if (t < 0.45) {
        ctx.fillStyle = `rgb(255 255 255 / ${1 - t / 0.45})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }
    };

    const draw = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      if (t >= TOTAL) {
        finish.current();
        return;
      }
      if (t < GLITCH) drawGlitch(t);
      else drawBlast(t - GLITCH);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [frame]);

  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      className="absolute inset-0 h-full w-full bg-ink"
      aria-hidden="true"
    />
  );
}

/** Copia o quadro atual do vídeo para poder quebrá-lo. */
export function captureFrame(video: HTMLVideoElement): HTMLCanvasElement {
  const frame = document.createElement('canvas');
  frame.width = WIDTH;
  frame.height = HEIGHT;
  const ctx = frame.getContext('2d')!;
  ctx.fillStyle = '#05080f';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const scale = Math.min(WIDTH / video.videoWidth, HEIGHT / video.videoHeight);
  const width = video.videoWidth * scale;
  const height = video.videoHeight * scale;
  ctx.drawImage(video, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
  return frame;
}
