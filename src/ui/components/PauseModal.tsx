import React, { useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { AudioService } from '../../services/audioService';
import { gsap } from 'gsap';

export const PauseModal: React.FC = () => {
  const gameState = useGameStore((state) => state.gameState);
  const setGameState = useGameStore((state) => state.setGameState);
  const resetGame = useGameStore((state) => state.resetGame);

  const { volume, musicEnabled, soundEnabled, setVolume, setMusicEnabled, setSoundEnabled } = useSettingsStore();

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (gameState === 'PAUSED' && modalRef.current) {
      gsap.fromTo(modalRef.current,
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' }
      );
    }
  }, [gameState]);

  if (gameState !== 'PAUSED') return null;

  const handleResume = () => {
    AudioService.playClick();
    setGameState('MAP');
  };

  const handleMainMenu = () => {
    AudioService.playClick();
    setGameState('START_SCREEN');
  };

  return (
    <div className="game-overlay">
      <div 
        ref={modalRef}
        className="game-modal max-w-sm"
      >
        <h2 className="text-4xl font-black text-indigo-400 mb-6 select-none">
          Pausa
        </h2>

        {/* Control de Volumen */}
        <div className="flex flex-col items-start gap-2 mb-6">
          <label className="text-lg font-bold text-slate-300 flex justify-between w-full">
            <span>🔊 Volumen</span>
            <span>{Math.round(volume * 100)}%</span>
          </label>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.1" 
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
          />
        </div>

        {/* Switches de Audio */}
        <div className="flex flex-col gap-4 mb-8">
          <label className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl cursor-pointer hover:bg-slate-900">
            <span className="font-bold">🎵 Música</span>
            <input 
              type="checkbox" 
              checked={musicEnabled} 
              onChange={(e) => setMusicEnabled(e.target.checked)}
              className="w-6 h-6 rounded accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl cursor-pointer hover:bg-slate-900">
            <span className="font-bold">🔊 Efectos</span>
            <input 
              type="checkbox" 
              checked={soundEnabled} 
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-6 h-6 rounded accent-emerald-500 cursor-pointer"
            />
          </label>
        </div>

        {/* Botones de Control */}
        <div className="flex flex-col gap-3">
          <button 
            onClick={handleResume}
            className="btn-game btn-game-primary py-4 text-xl"
          >
            Reanudar Aventura
          </button>

          <button 
            onClick={handleMainMenu}
            className="btn-game btn-game-accent py-3 text-lg"
          >
            Menú Principal
          </button>

          <button 
            onClick={() => {
              if (confirm('¿Seguro que deseas reiniciar tu progreso? Se borrarán tus monedas.')) {
                resetGame();
                alert('Progreso reiniciado.');
                setGameState('START_SCREEN');
              }
            }}
            className="btn-game btn-game-danger py-2 text-base"
          >
            Reiniciar Todo
          </button>
        </div>
      </div>
    </div>
  );
};
