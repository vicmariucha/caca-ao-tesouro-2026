import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&/<>';
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/** Texto curto que aparece "decifrando" da esquerda para a direita. */
export default function DecryptText({ text, duration = 900 }: { text: string; duration?: number }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(text);
      return;
    }
    const start = performance.now();
    const timer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - start) / duration);
      const fixed = Math.floor(progress * text.length);
      setShown([...text].map((char, i) => (i < fixed || char === ' ' ? char : randomGlyph())).join(''));
      if (progress === 1) window.clearInterval(timer);
    }, 45);
    return () => window.clearInterval(timer);
  }, [text, duration]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}
