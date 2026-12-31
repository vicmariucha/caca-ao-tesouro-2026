import { useState } from 'react';
import type { Labels } from '../data/types';
import { sfx } from '../lib/audio';
import DecryptText from './DecryptText';
import HudPanel from './HudPanel';

/** Uma resposta por tentativa. A última se repete. */
const REPLIES = [
  'FALHA NA RECUPERAÇÃO // SÓ SOBRARAM CINZAS',
  'FALHA NA RECUPERAÇÃO // O AGENTE M AVISOU QUE IA EXPLODIR',
  'TENTATIVA SUSPEITA REGISTRADA // ISSO VAI PARA O RELATÓRIO',
  'ÚLTIMO AVISO // MAIS UM CLIQUE E O SOFÁ TAMBÉM SE AUTODESTRÓI',
  'O SOFÁ FOI POUPADO. O VÍDEO, NÃO. VÃO PARA A MISSÃO!',
];

/** Fica no lugar do vídeo depois que ele se autodestrói. */
export default function DestroyedVideo({ labels }: { labels: Labels }) {
  const [attempts, setAttempts] = useState(0);

  return (
    <HudPanel tone="alert" className="mx-auto w-full max-w-[min(100%,calc(66vh*16/9))] p-2">
      <div className="burnt relative grid aspect-video place-items-center overflow-hidden px-6 text-center">
        <div className="relative">
          <p className="animate-stamp font-code text-[clamp(2.4rem,5.4vw,5.6rem)] leading-none text-red-400 [text-shadow:0_0_2.5rem_rgb(239_68_68/0.6)]">
            <DecryptText text={labels.destroyedTitle} duration={1100} />
          </p>
          <p className="mx-auto mt-5 max-w-[34ch] text-[2rem] leading-snug font-semibold whitespace-pre-line">
            {labels.destroyedText}
          </p>
          <p className="mt-5 font-code text-[1.3rem] text-amber-300">
            FRAGMENTOS RECUPERADOS: 0 DE 144 // TEMPERATURA: 1.200 °C
          </p>
          <button
            type="button"
            className="hud-ghost mt-6"
            onClick={() => {
              sfx.denied();
              setAttempts(attempts + 1);
            }}
          >
            Tentar recuperar o vídeo
          </button>
          <p role="alert" className="mt-4 min-h-[3.6rem] font-code text-[1.4rem] text-red-300">
            {attempts > 0 && (
              <span key={attempts} className="inline-block animate-shake">
                {REPLIES[Math.min(attempts, REPLIES.length) - 1]}
              </span>
            )}
          </p>
        </div>
      </div>
    </HudPanel>
  );
}
