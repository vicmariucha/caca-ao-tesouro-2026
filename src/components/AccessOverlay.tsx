import { useGame } from '../hooks/useGame';
import DecryptText from './DecryptText';

/** Aviso em tela cheia de "Acesso concedido", com a letra registrada em destaque. */
export default function AccessOverlay({ letter, message }: { letter?: string; message: string }) {
  const { labels } = useGame().config;
  return (
    <div role="status" className="fixed inset-0 z-50 grid place-items-center bg-ink/92 backdrop-blur-sm">
      <div className="text-center">
        {letter && (
          <p className="mx-auto mb-8 grid h-[15rem] w-[15rem] animate-stamp place-items-center border-4 border-radar bg-radar/15 font-read text-[10rem] leading-none font-bold text-emerald-300 shadow-[0_0_4rem_rgb(16_185_129/0.45)]">
            {letter}
          </p>
        )}
        <p className="font-code text-[4.2rem] leading-tight text-emerald-300">
          <DecryptText text={labels.granted} duration={600} />
        </p>
        <p className="mt-3 text-[2rem] text-text">{message}</p>
      </div>
    </div>
  );
}