import { useEffect, useMemo, useState } from 'react';
import { useGame } from '../hooks/useGame';
import { sfx } from '../lib/audio';
import { parseMarks } from '../lib/text';

/**
 * Texto longo digitado na tela, com as letras marcadas ("[a]cordo") em vermelho.
 * O trecho ainda não digitado já ocupa espaço (invisível), então nada muda de
 * lugar. Um clique mostra tudo de uma vez.
 */
export default function TypeText({ text, instant = false }: { text: string; instant?: boolean }) {
  const { options, sound } = useGame().config;
  const parts = useMemo(() => {
    let start = 0;
    return parseMarks(text).map((part) => {
      const item = { ...part, start };
      start += part.text.length;
      return item;
    });
  }, [text]);
  const total = parts.reduce((sum, part) => sum + part.text.length, 0);

  const skip = instant || !options.typingEffect;
  const [count, setCount] = useState(skip ? total : 0);
  const typing = count < total;

  useEffect(() => {
    if (skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(total);
      return;
    }
    setCount(0);
    const start = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.floor((performance.now() - start) / 16);
      setCount((current) => Math.max(current, next));
      if (next >= total) window.clearInterval(timer);
    }, 32);
    return () => window.clearInterval(timer);
  }, [text, total, skip]);

  useEffect(() => {
    if (!typing || skip || !sound.typing) return;
    const timer = window.setInterval(sfx.type, 70);
    return () => window.clearInterval(timer);
  }, [typing, skip, sound.typing]);

  return (
    <span className="whitespace-pre-line" onClick={() => setCount(total)}>
      {parts.map((part) => {
        const shown = Math.max(0, count - part.start);
        return (
          <span
            key={part.start}
            className={part.marked && options.highlightLetters ? 'font-bold text-[#ff5555]' : undefined}
          >
            {part.text.slice(0, shown)}
            {shown < part.text.length && <span className="opacity-0">{part.text.slice(shown)}</span>}
          </span>
        );
      })}
    </span>
  );
}