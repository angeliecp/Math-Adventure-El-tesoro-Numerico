import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { AudioService } from '../../services/audioService';
import { MathEngine } from '../../services/mathEngine';
import { gsap } from 'gsap';

const getLevelInfo = (levelNum: number) => {
  const stageLevelIndex = ((levelNum - 1) % 5) + 1;
  const stageNum = Math.floor((levelNum - 1) / 5) + 1;
  let title = '';
  let description = '';
  let operations = '';
  
  switch (stageLevelIndex) {
    case 1:
      title = `Nivel ${levelNum}: Contar y Identificar`;
      description = 'Aprende a contar hermosos objetos y a identificar los números correspondientes en pantalla.';
      operations = 'Contar elementos y emparejar números';
      break;
    case 2:
      title = `Nivel ${levelNum}: Reconocimiento Avanzado`;
      description = 'Pon a prueba tu agilidad visual identificando números más grandes.';
      operations = 'Reconocimiento numérico avanzado';
      break;
    case 3:
      title = `Nivel ${levelNum}: Sumas Divertidas`;
      description = '¡Suma los números del mapa del tesoro para abrir la cerradura del cofre!';
      operations = 'Sumas básicas e intermedias';
      break;
    case 4:
      title = `Nivel ${levelNum}: Restas Rápidas`;
      description = '¡Resuelve las restas divertidas para avanzar por el sendero!';
      operations = 'Restas básicas e intermedias';
      break;
    case 5:
    default:
      title = `Nivel ${levelNum}: Súper Desafío`;
      description = 'El gran reto del Stage. Operaciones combinadas para auténticos matemáticos.';
      operations = 'Sumas y restas combinadas';
      break;
  }
  
  return { title, description, operations, stageNum, maxRange: 10 * stageNum };
};

export const LevelPreviewModal: React.FC = () => {
  const gameState = useGameStore((state) => state.gameState);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const currentStage = useGameStore((state) => state.currentStage);
  const chestStates = useGameStore((state) => state.chestStates);
  const wrongAttempts = useGameStore((state) => state.wrongAttempts);
  const difficultyTier = useGameStore((state) => state.difficultyTier);
  const setGameState = useGameStore((state) => state.setGameState);
  const setCurrentLevel = useGameStore((state) => state.setCurrentLevel);
  const setCurrentStage = useGameStore((state) => state.setCurrentStage);
  const setActiveChallenge = useGameStore((state) => state.setActiveChallenge);

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (gameState === 'LEVEL_PREVIEW' && modalRef.current) {
      gsap.fromTo(modalRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.5)' }
      );
    }
  }, [gameState]);

  if (gameState !== 'LEVEL_PREVIEW') return null;

  // Un nivel es un portal de entrada al siguiente stage si equivale a currentStage * 5 + 1
  const isPortal = currentLevel === currentStage * 5 + 1;
  const info = getLevelInfo(currentLevel);
  const chestId = `chest_${currentLevel}`;
  const chestState = chestStates[chestId] || 'locked';
  const isSolved = chestState === 'solved';

  const handleStart = () => {
    AudioService.playClick();
    if (isPortal) {
      // Activa la transición de Stage actualizando el Stage del store
      setCurrentStage(info.stageNum);
      setGameState('MAP');
    } else {
      // Generar reto matemático normal
      const challenge = MathEngine.generateChallenge(currentLevel, wrongAttempts);
      setActiveChallenge(challenge);
      setGameState('CHALLENGE');
    }
  };

  const handleClose = () => {
    AudioService.playClick();
    if (isPortal) {
      // Si cancela, devolvemos temporalmente el nivel del store al final del stage anterior (5, 10, 15)
      // para evitar gatillar la transición de mapa
      setCurrentLevel(currentLevel - 1);
    }
    setGameState('MAP');
  };

  return (
    <div className="game-overlay">
      <div 
        ref={modalRef}
        className={`game-modal max-w-md ${isPortal ? 'border-violet-500 bg-slate-950/95 shadow-violet-500/20' : 'border-indigo-500 bg-slate-900/95 shadow-indigo-500/20'} border-4 rounded-3xl p-6 text-center shadow-2xl relative`}
      >
        {/* Badge superior del Stage */}
        <div className="mb-2">
          {isPortal ? (
            <span className="bg-violet-600/30 text-violet-300 border border-violet-500/30 rounded-full px-4 py-1 text-xs font-black uppercase tracking-wider animate-pulse">
              🌀 Transición de Stage
            </span>
          ) : (
            <span className="bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 rounded-full px-4 py-1 text-xs font-black uppercase tracking-wider">
              Stage {info.stageNum} • Nivel {currentLevel}
            </span>
          )}
        </div>

        {/* Título de nivel / portal */}
        <h2 className="text-2xl md:text-3xl font-black mt-2 text-indigo-100 select-none">
          {isPortal ? `Portal al Stage ${info.stageNum}` : info.title}
        </h2>

        {/* Ilustración o icono central */}
        <div className="my-5 flex items-center justify-center">
          <div className={`w-24 h-24 rounded-full bg-slate-800 border-2 ${isPortal ? 'border-violet-500/80 animate-spin' : 'border-slate-700/80 animate-pulse'} flex items-center justify-center text-5xl shadow-inner`}>
            {isPortal ? '🌌' : isSolved ? '✅' : '📦'}
          </div>
        </div>

        {/* Descripción */}
        <p className="text-slate-300 text-sm md:text-base leading-relaxed px-2 font-medium">
          {isPortal 
            ? `¡Grandioso! Has completado todos los desafíos del Stage ${info.stageNum - 1}. El portal al Stage ${info.stageNum} está activado. ¿Estás listo para viajar a la nueva región?`
            : info.description
          }
        </p>

        {/* Detalles técnicos */}
        {isPortal ? (
          <div className="my-4 text-left bg-slate-950/60 p-4 border border-slate-800 rounded-2xl space-y-2 text-xs md:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold">Región Destino:</span>
              <span className="text-violet-400 font-extrabold">Stage {info.stageNum}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold">Niveles de Destino:</span>
              <span className="text-violet-400 font-extrabold">{currentLevel} al {currentLevel + 4}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold">Dificultad Escalada:</span>
              <span className="text-violet-400 font-extrabold">Números hasta {info.maxRange}</span>
            </div>
          </div>
        ) : (
          <div className="my-4 text-left bg-slate-950/60 p-4 border border-slate-800 rounded-2xl space-y-2 text-xs md:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold">Operación:</span>
              <span className="text-indigo-300 font-extrabold">{info.operations}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold">Rango de números:</span>
              <span className="text-indigo-300 font-extrabold">1 al {info.maxRange}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-bold">Modo de Dificultad:</span>
              <span className="text-indigo-300 font-extrabold capitalize">{difficultyTier}</span>
            </div>
          </div>
        )}

        {/* Recompensas o aviso de repetición */}
        {!isPortal && (
          isSolved ? (
            <div className="bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-2xl p-3 text-xs leading-normal my-4 font-bold">
              💡 Nivel completado anteriormente. Puedes jugarlo de nuevo para practicar sin recibir monedas ni estrellas adicionales.
            </div>
          ) : (
            <div className="flex gap-4 items-center justify-center my-4 bg-slate-950/40 py-2.5 px-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-1">
                <span className="text-lg">🪙</span>
                <span className="font-black text-sm text-slate-200">+10 Monedas</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-lg">⭐</span>
                <span className="font-black text-sm text-slate-200">+1 Estrella</span>
              </div>
            </div>
          )
        )}

        {/* Botones de acción llamativos */}
        <div className="flex flex-col gap-3 mt-6">
          <button
            onClick={handleStart}
            className={`w-full py-4 text-lg font-black rounded-2xl active:scale-95 transition-all duration-150 cursor-pointer ${
              isPortal 
                ? 'bg-violet-500 hover:bg-violet-400 text-slate-950 shadow-lg shadow-violet-500/10 hover:shadow-violet-500/25' 
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/25'
            }`}
          >
            {isPortal ? `🚀 ¡Viajar al Stage ${info.stageNum}! ` : '🚀 ¡Iniciar Aventura!'}
          </button>
          
          <button
            onClick={handleClose}
            className="w-full py-3.5 text-base font-extrabold rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 active:scale-95 transition-all duration-150 cursor-pointer"
          >
            {isPortal ? '🗺️ Volver al Mapa' : '🗺️ Volver al Mapa'}
          </button>
        </div>
      </div>
    </div>
  );
};
