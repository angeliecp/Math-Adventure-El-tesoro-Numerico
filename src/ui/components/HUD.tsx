import React, { useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { gsap } from 'gsap';
import { AudioService } from '../../services/audioService';

export const HUD: React.FC = () => {
  const coins = useGameStore((state) => state.coins);
  const stars = useGameStore((state) => state.stars);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const currentStage = useGameStore((state) => state.currentStage);
  const setGameState = useGameStore((state) => state.setGameState);

  const { musicEnabled, soundEnabled, setMusicEnabled, setSoundEnabled } = useSettingsStore();

  const coinRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);

  // Animación al ganar monedas
  useEffect(() => {
    if (coins > 0 && coinRef.current) {
      gsap.fromTo(coinRef.current,
        { scale: 1 },
        { scale: 1.3, duration: 0.15, yoyo: true, repeat: 1, ease: 'power1.out' }
      );
    }
  }, [coins]);

  // Animación al ganar estrellas
  useEffect(() => {
    if (stars > 0 && starRef.current) {
      gsap.fromTo(starRef.current,
        { scale: 1 },
        { scale: 1.3, duration: 0.15, yoyo: true, repeat: 1, ease: 'power1.out' }
      );
    }
  }, [stars]);

  const handlePause = () => {
    setGameState('PAUSED');
  };

  const handleMainMenu = () => {
    AudioService.playClick();
    setGameState('START_SCREEN');
  };

  const toggleSound = () => {
    const isEnabled = musicEnabled || soundEnabled;
    setMusicEnabled(!isEnabled);
    setSoundEnabled(!isEnabled);
  };

  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center pointer-events-none select-none z-30">
      {/* Contenedores de stats (Monedas y Estrellas) a la izquierda */}
      <div className="flex gap-3 pointer-events-auto">
        {/* Monedas */}
        <div 
          ref={coinRef}
          className="bg-slate-900/80 border-2 border-slate-700 rounded-2xl px-4 py-2 flex items-center gap-2 shadow-lg"
        >
          <span className="text-2xl">🪙</span>
          <span className="text-xl font-black text-amber-400 font-mono">{coins}</span>
        </div>
        
        {/* Estrellas */}
        <div 
          ref={starRef}
          className="bg-slate-900/80 border-2 border-slate-700 rounded-2xl px-4 py-2 flex items-center gap-2 shadow-lg"
        >
          <span className="text-2xl">⭐</span>
          <span className="text-xl font-black text-yellow-300 font-mono">{stars}</span>
        </div>
      </div>

      {/* Título de Nivel al Centro */}
      <div className="hidden sm:block bg-slate-900/80 border-2 border-indigo-500/40 rounded-2xl px-6 py-2 shadow-lg shadow-indigo-500/5">
        <div className="flex flex-col items-center">
          <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">STAGE {currentStage}</span>
          <span className="text-base font-extrabold text-slate-100 mt-0.5">Desafío del Nivel {currentLevel}</span>
        </div>
      </div>

      {/* Botones de Control a la derecha */}
      <div className="flex gap-2 pointer-events-auto">
        {/* Botón de Regresar al Menú */}
        <button 
          onClick={handleMainMenu}
          className="px-4 h-12 bg-slate-900/80 border-2 border-slate-700 hover:bg-slate-800 rounded-2xl flex items-center justify-center gap-1 text-sm font-extrabold shadow-lg transition-transform active:scale-95 focus:outline-none text-slate-200"
          title="Regresar al Menú Principal"
        >
          <span>🚪</span> Menú
        </button>

        {/* Botón de Sonido */}
        <button 
          onClick={toggleSound}
          className="w-12 h-12 bg-slate-900/80 border-2 border-slate-700 hover:bg-slate-800 rounded-2xl flex items-center justify-center text-xl shadow-lg transition-transform active:scale-95 focus:outline-none"
          title="Alternar Sonido"
        >
          {musicEnabled || soundEnabled ? '🔊' : '🔇'}
        </button>

        {/* Botón de Pausa */}
        <button 
          onClick={handlePause}
          className="w-12 h-12 bg-slate-900/80 border-2 border-slate-700 hover:bg-slate-800 rounded-2xl flex items-center justify-center text-xl shadow-lg transition-transform active:scale-95 focus:outline-none"
          title="Pausar Juego"
        >
          ⏸️
        </button>
      </div>
    </div>
  );
};
