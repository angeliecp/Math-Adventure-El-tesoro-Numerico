import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { AudioService } from '../../services/audioService';
import { gsap } from 'gsap';

export const ChallengeModal: React.FC = () => {
  const activeChallenge = useGameStore((state) => state.activeChallenge);
  const solveActiveChallenge = useGameStore((state) => state.solveActiveChallenge);
  const failActiveChallenge = useGameStore((state) => state.failActiveChallenge);
  const setGameState = useGameStore((state) => state.setGameState);
  const setActiveChallenge = useGameStore((state) => state.setActiveChallenge);

  const [disabledOptions, setDisabledOptions] = useState<Record<string | number, boolean>>({});
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);

  // Reiniciar estado interno al cambiar el reto
  useEffect(() => {
    setDisabledOptions({});
    setFeedback(null);

    // Animación de entrada GSAP
    if (activeChallenge && modalRef.current) {
      gsap.fromTo(modalRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.5)' }
      );
    }
  }, [activeChallenge]);

  if (!activeChallenge) return null;

  const handleOptionClick = (option: string | number) => {
    if (option === activeChallenge.correctAnswer) {
      setFeedback('correct');
      AudioService.playSuccess();
      // Esperar 1.2 segundos para reproducir la animación de éxito y luego resolver
      setTimeout(() => {
        solveActiveChallenge();
      }, 1200);
    } else {
      setFeedback('incorrect');
      AudioService.playError();
      setDisabledOptions((prev) => ({ ...prev, [option]: true }));
      failActiveChallenge();
      
      // Limpiar feedback de error después de 800ms para permitir reintentos
      setTimeout(() => {
        setFeedback(null);
      }, 800);
    }
  };

  const handleClose = () => {
    // Permite salir del reto y volver al mapa sin resolverlo
    AudioService.playClick();
    setActiveChallenge(null);
    setGameState('MAP');
  };

  return (
    <div className="game-overlay">
      <div 
        ref={modalRef}
        className={`game-modal max-w-lg ${
        feedback === 'correct' ? 'border-emerald-500 bg-slate-900/90 shadow-emerald-500/20' : 
        feedback === 'incorrect' ? 'border-red-500 bg-slate-900/90 shadow-red-500/20 animate-bounce' : ''
      } transition-colors duration-300`}>
        
        {/* Botón Cerrar Reto (Salir) */}
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 text-2xl font-bold p-2 focus:outline-none"
          title="Cerrar reto y volver al mapa"
        >
          ✖
        </button>

        {/* Encabezado del Reto */}
        <div className="mb-4 text-center">
          <span className="bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 rounded-full px-4 py-1 text-xs font-black uppercase tracking-wider block w-fit mx-auto mb-2">
            Nivel {activeChallenge.difficultyLevel}
          </span>
          {activeChallenge.title && (
            <h3 className="text-lg md:text-xl font-extrabold text-indigo-400 select-none mb-1">
              {activeChallenge.title}
            </h3>
          )}
          <h2 className="text-2xl md:text-4xl font-black mt-2 text-slate-100 select-none">
            {activeChallenge.prompt}
          </h2>
        </div>

        {/* Grid de objetos visuales si es tipo conteo con redimensionamiento dinámico */}
        {activeChallenge.type === 'count' && activeChallenge.visualObjects && (() => {
          const count = activeChallenge.visualObjects.length;
          let containerClass = "my-4 bg-slate-950/60 border-2 border-slate-700 rounded-2xl flex flex-wrap items-center justify-center min-h-20 ";
          let itemClass = "animate-pulse select-none ";
          
          if (count <= 6) {
            containerClass += "gap-4 p-5";
            itemClass += "text-5xl md:text-6xl";
          } else if (count <= 12) {
            containerClass += "gap-3 p-4";
            itemClass += "text-3xl md:text-4xl";
          } else {
            containerClass += "gap-2 p-3 max-h-48 overflow-y-auto";
            itemClass += "text-2xl md:text-3xl";
          }

          return (
            <div className={containerClass}>
              {activeChallenge.visualObjects.map((obj) => (
                <span 
                  key={obj.id} 
                  className={itemClass}
                  style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }}
                >
                  {obj.assetKey}
                </span>
              ))}
            </div>
          );
        })()}

        {/* Feedback visual interactivo */}
        {feedback === 'correct' && (
          <div className="my-4 text-emerald-400 font-extrabold text-2xl animate-bounce">
            🎉 ¡Excelente! ¡Respuesta Correcta! ⭐
          </div>
        )}
        {feedback === 'incorrect' && (
          <div className="my-4 text-red-400 font-extrabold text-2xl animate-pulse">
            ❌ ¡Inténtalo de nuevo! Tú puedes.
          </div>
        )}

        {/* Opciones de respuesta (Botones grandes y accesibles) */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          {activeChallenge.options.map((option, idx) => {
            const isDisabled = disabledOptions[option];
            return (
              <button
                key={idx}
                disabled={isDisabled || feedback === 'correct'}
                onClick={() => handleOptionClick(option)}
                className={`py-5 text-3xl font-black rounded-2xl border-4 select-none focus:outline-none transition-all duration-150 ${
                  isDisabled
                    ? 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed opacity-50'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-50 border-slate-600 shadow-md active:scale-95'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
