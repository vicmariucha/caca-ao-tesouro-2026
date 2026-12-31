import { useEffect } from 'react';
import BroadcastOverlay from '../components/BroadcastOverlay';
import HudHeader from '../components/HudHeader';
import AnagramStage from '../components/stages/AnagramStage';
import BiancaStage from '../components/stages/BiancaStage';
import BriefingStage from '../components/stages/BriefingStage';
import CluesStage from '../components/stages/CluesStage';
import DoneStage from '../components/stages/DoneStage';
import FinalStage from '../components/stages/FinalStage';
import LockStage from '../components/stages/LockStage';
import { useGame } from '../hooks/useGame';
import { setAmbient, setVolume } from '../lib/audio';

export default function GamePage() {
  const { config, progress } = useGame();

  useEffect(() => {
    document.title = [config.title, config.subtitle].filter(Boolean).join(' — ');
  }, [config.title, config.subtitle]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [progress.stage]);

  // Fundo sonoro só nas telas sem vídeo.
  const { stage } = progress;
  const ambient = !config.sound.ambient
    ? null
    : stage === 'lock'
      ? 'lock'
      : stage === 'clues' || stage === 'anagram' || stage === 'final'
        ? 'mission'
        : null;
  useEffect(() => {
    setAmbient(ambient);
    return () => setAmbient(null);
  }, [ambient]);

  useEffect(() => setVolume(config.sound.volume), [config.sound.volume]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-hud', config.appearance.accent);
    root.style.setProperty('--text-scale', String(config.appearance.textScale / 100));
    return () => {
      root.style.removeProperty('--color-hud');
      root.style.removeProperty('--text-scale');
    };
  }, [config.appearance]);

  const screens = {
    lock: <LockStage config={config} />,
    briefing: <BriefingStage config={config} progress={progress} />,
    clues: <CluesStage config={config} progress={progress} />,
    anagram: <AnagramStage config={config} progress={progress} />,
    bianca: <BiancaStage config={config} />,
    final: <FinalStage config={config} />,
    done: <DoneStage config={config} progress={progress} />,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <HudHeader title={config.title} subtitle={config.subtitle} stage={progress.stage} />
      <main className="flex flex-1 flex-col">{screens[progress.stage]}</main>
      {progress.broadcast && <BroadcastOverlay text={progress.broadcast} />}
      {config.options.scanlines && <div className="scanlines" aria-hidden="true" />}
    </div>
  );
}
