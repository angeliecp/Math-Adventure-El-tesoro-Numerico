import React, { useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { AudioService } from '../../services/audioService';
import { gsap } from 'gsap';

export const VictoryModal: React.FC = () => {
  const gameState = useGameStore((state) => state.gameState);
  const coins = useGameStore((state) => state.coins);
  const stars = useGameStore((state) => state.stars);
  const difficultyTier = useGameStore((state) => state.difficultyTier);
  const resetGame = useGameStore((state) => state.resetGame);

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (gameState === 'VICTORY') {
      // Tocar fanfarria de éxito arpegiada
      AudioService.playSuccess();

      // Animación de entrada GSAP
      if (modalRef.current) {
        gsap.fromTo(modalRef.current,
          { scale: 0.7, opacity: 0, rotation: -5 },
          { scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.5)' }
        );
      }
    }
  }, [gameState]);

  if (gameState !== 'VICTORY') return null;

  const handlePlayAgain = () => {
    AudioService.playClick();
    resetGame();
  };

  const getDifficultyLabel = () => {
    if (difficultyTier === 'basic') return '🧸 Básico (5-6 años)';
    if (difficultyTier === 'expert') return '🎓 Experto (9-10 años)';
    return '🚀 Intermedio (7-8 años)';
  };

  return (
    <div className="game-overlay flex items-center justify-center z-50">
      <div 
        ref={modalRef}
        className="game-modal max-w-md w-full bg-slate-900/95 border-3 border-yellow-400 p-8 rounded-3xl shadow-2xl shadow-yellow-400/10 text-center relative overflow-hidden"
      >
        {/* Rayos decorativos en el fondo */}
        <div className="absolute -top-12 -left-12 w-24 h-24 bg-yellow-400/10 rounded-full blur-xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl pointer-events-none" />

        <div className="text-6xl mb-4 select-none animate-bounce">🏆</div>
        
        <h2 className="text-3xl font-black bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 bg-clip-text text-transparent mb-2">
          ¡Felicidades, Explorador!
        </h2>
        
        <p className="text-slate-300 text-sm md:text-base mb-6 font-bold leading-relaxed">
          ¡Has resuelto todos los desafíos matemáticos y completado la aventura del Tesoro Numérico!
        </p>

        {/* Resumen de estadísticas */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 mb-8 text-left flex flex-col gap-3">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-1 mb-1">
            Resumen de tu Aventura:
          </span>
          <div className="flex justify-between items-center text-sm md:text-base">
            <span className="text-slate-400 font-medium">Nivel de explorador:</span>
            <span className="font-extrabold text-indigo-400">{getDifficultyLabel()}</span>
          </div>
          <div className="flex justify-between items-center text-sm md:text-base">
            <span className="text-slate-400 font-medium">Monedas encontradas:</span>
            <span className="font-black text-amber-400 flex items-center gap-1 font-mono">
              🪙 {coins}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm md:text-base">
            <span className="text-slate-400 font-medium">Estrellas ganadas:</span>
            <span className="font-black text-yellow-300 flex items-center gap-1 font-mono">
              ⭐ {stars}
            </span>
          </div>
        </div>

        {/* Botón de reinicio */}
        <button 
          onClick={handlePlayAgain}
          className="btn-game btn-game-primary py-4 px-8 text-xl w-full flex items-center justify-center gap-2 shadow-xl border-b-4 border-yellow-600 hover:border-yellow-500 active:border-b-0 active:mt-1"
        >
          🎉 ¡JUGAR DE NUEVO!
        </button>
      </div>
    </div>
  );
};
