import { useEffect } from 'react';
import HudHeader from '../components/HudHeader';
import AnagramStage from '../components/stages/AnagramStage';
import BiancaStage from '../components/stages/BiancaStage';
import BriefingStage from '../components/stages/BriefingStage';
import CluesStage from '../components/stages/CluesStage';
import DoneStage from '../components/stages/DoneStage';
import FinalStage from '../components/stages/FinalStage';
import LockStage from '../components/stages/LockStage';
import { useGame } from '../hooks/useGame';

export default function GamePage() {
  const { config, progress } = useGame();

  useEffect(() => {
    document.title = `${config.title} — ${config.subtitle}`;
  }, [config.title, config.subtitle]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [progress.stage]);

  const screens = {
    lock: <LockStage config={config} />,
    briefing: <BriefingStage config={config} />,
    clues: <CluesStage config={config} progress={progress} />,
    anagram: <AnagramStage config={config} />,
    bianca: <BiancaStage config={config} />,
    final: <FinalStage config={config} progress={progress} />,
    done: <DoneStage config={config} progress={progress} />,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <HudHeader title={config.title} subtitle={config.subtitle} stage={progress.stage} />
      <main className="flex flex-1 flex-col">{screens[progress.stage]}</main>
      <div className="scanlines" aria-hidden="true" />
    </div>
  );
}
