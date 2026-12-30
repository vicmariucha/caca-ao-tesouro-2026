import { useEffect, useState } from 'react';

/** Relógio atual, atualizado várias vezes por segundo para o cronômetro não "pular". */
export function useNow(interval = 200): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), interval);
    return () => window.clearInterval(timer);
  }, [interval]);
  return now;
}
