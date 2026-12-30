import { useEffect, useState } from 'react';

/**
 * Texto longo digitado na tela. O trecho ainda não digitado já ocupa espaço
 * (invisível), então nada muda de lugar. Um clique mostra tudo de uma vez.
 */
export default function TypeText({ text, instant = false }: { text: string; instant?: boolean }) {
  const [count, setCount] = useState(instant ? text.length : 0);
  const done = count >= text.length;

  useEffect(() => {
    if (instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const start = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.floor((performance.now() - start) / 16);
      setCount((current) => Math.max(current, next));
      if (next >= text.length) window.clearInterval(timer);
    }, 32);
    return () => window.clearInterval(timer);
  }, [text, instant]);

  return (
    <span className="whitespace-pre-line" onClick={() => setCount(text.length)}>
      {text.slice(0, count)}
      {!done && <span className="opacity-0">{text.slice(count)}</span>}
    </span>
  );
}
