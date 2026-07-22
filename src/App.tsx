import { useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import { StartScreen } from './ui/components/StartScreen';
import { GameContainer } from './ui/components/GameContainer';
import { HUD } from './ui/components/HUD';
import { LevelPreviewModal } from './ui/components/LevelPreviewModal';
import { ChallengeModal } from './ui/components/ChallengeModal';
import { PauseModal } from './ui/components/PauseModal';
import { VictoryModal } from './ui/components/VictoryModal';

function App() {
  const gameState = useGameStore((state) => state.gameState);
  const setDeferredPrompt = useGameStore((state) => state.setDeferredPrompt);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [setDeferredPrompt]);

  if (gameState === 'START_SCREEN') {
    return <StartScreen />;
  }

  return (
    <div className="relative w-full h-full min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* Phaser Canvas Contenedor */}
      <GameContainer />

      {/* React Overlays */}
      <HUD />
      <LevelPreviewModal />
      <ChallengeModal />
      <PauseModal />
      <VictoryModal />
    </div>
  );
}

export default App;
