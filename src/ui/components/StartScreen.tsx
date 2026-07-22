import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';
import { AudioService } from '../../services/audioService';

export const StartScreen: React.FC = () => {
  const setGameState = useGameStore((state) => state.setGameState);
  const resetGame = useGameStore((state) => state.resetGame);
  const deferredPrompt = useGameStore((state) => state.deferredPrompt);
  const setDeferredPrompt = useGameStore((state) => state.setDeferredPrompt);
  const difficultyTier = useGameStore((state) => state.difficultyTier);
  const setDifficultyTier = useGameStore((state) => state.setDifficultyTier);
  const currentLevel = useGameStore((state) => state.currentLevel);
  const currentStage = useGameStore((state) => state.currentStage);
  
  const { volume, musicEnabled, soundEnabled, setVolume, setMusicEnabled, setSoundEnabled } = useSettingsStore();
  const [showSettings, setShowSettings] = useState(false);

  // Inicializar audio al primer click de jugar
  const handlePlay = () => {
    AudioService.init();
    AudioService.playClick();
    AudioService.playMusic();
    setGameState('MAP');
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    AudioService.playClick();
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA install outcome: ${outcome}`);
    setDeferredPrompt(null);
  };

  return (
    <div className="relative w-full h-full min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-50 p-6 overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-10 left-10 text-6xl opacity-20 select-none animate-pulse">➕</div>
      <div className="absolute bottom-10 right-10 text-6xl opacity-20 select-none animate-pulse">➖</div>
      <div className="absolute top-20 right-20 text-6xl opacity-20 select-none animate-bounce">🍎</div>
      <div className="absolute bottom-20 left-20 text-6xl opacity-20 select-none animate-bounce">⭐</div>

      {/* Tarjeta de título y logotipo */}
      <div className="text-center max-w-xl z-10">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-md select-none">
          Math Adventure
        </h1>
        <p className="text-xl md:text-2xl mt-4 font-bold text-amber-400 select-none tracking-wide">
          El Tesoro Numérico
        </p>
        <p className="text-slate-400 mt-2 text-sm md:text-base max-w-md mx-auto">
          ¡Acompaña al explorador, encuentra los cofres del tesoro y resuelve divertidos desafíos matemáticos!
        </p>
        <div className="mt-4 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl px-4 py-2 text-xs md:text-sm text-indigo-300 font-extrabold flex items-center justify-center gap-2 select-none mx-auto w-fit">
          <span>🌟</span> Progreso guardado: Stage {currentStage} • Nivel {currentLevel}
        </div>
      </div>

      {/* Selector de dificultad */}
      <div className="z-10 mt-8 w-full max-w-sm bg-slate-900/50 border border-slate-800/80 rounded-3xl p-4 text-center">
        <span className="text-sm font-extrabold text-slate-400 block uppercase tracking-wider mb-3">
          Elige tu nivel de explorador:
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => { AudioService.playClick(); setDifficultyTier('basic'); }}
            className={`py-3 px-1 rounded-2xl flex flex-col items-center gap-1 border-3 transition-all duration-150 focus:outline-none ${
              difficultyTier === 'basic'
                ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 font-extrabold shadow-lg shadow-indigo-500/10'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="text-3xl">🧸</span>
            <span className="text-sm font-bold">Básico</span>
            <span className="text-xs opacity-75">5-6 años</span>
          </button>

          <button
            onClick={() => { AudioService.playClick(); setDifficultyTier('intermediate'); }}
            className={`py-3 px-1 rounded-2xl flex flex-col items-center gap-1 border-3 transition-all duration-150 focus:outline-none ${
              difficultyTier === 'intermediate'
                ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 font-extrabold shadow-lg shadow-indigo-500/10'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="text-3xl">🚀</span>
            <span className="text-sm font-bold">Intermedio</span>
            <span className="text-xs opacity-75">7-8 años</span>
          </button>

          <button
            onClick={() => { AudioService.playClick(); setDifficultyTier('expert'); }}
            className={`py-3 px-1 rounded-2xl flex flex-col items-center gap-1 border-3 transition-all duration-150 focus:outline-none ${
              difficultyTier === 'expert'
                ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 font-extrabold shadow-lg shadow-indigo-500/10'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="text-3xl">🎓</span>
            <span className="text-sm font-bold">Experto</span>
            <span className="text-xs opacity-75">9-10 años</span>
          </button>
        </div>
      </div>

      {/* Botones principales */}
      <div className="flex flex-col gap-4 mt-6 w-full max-w-xs z-10">
        <button 
          onClick={handlePlay}
          className="btn-game btn-game-primary py-5 text-3xl shadow-xl flex items-center justify-center gap-3"
        >
          <span>🎮</span> ¡JUGAR!
        </button>

        {deferredPrompt && (
          <button 
            onClick={handleInstallClick}
            className="btn-game btn-game-secondary py-4 text-xl flex items-center justify-center gap-2 border-2 border-emerald-400 animate-pulse"
          >
            <span>📥</span> Instalar Juego
          </button>
        )}
        
        <button 
          onClick={() => { AudioService.playClick(); setShowSettings(true); }}
          className="btn-game btn-game-accent py-4 text-xl flex items-center justify-center gap-2"
        >
          <span>⚙️</span> Configuración
        </button>
      </div>

      {/* Créditos / Pie de página */}
      <div className="absolute bottom-4 text-slate-500 text-xs select-none">
        Math Adventure MVP &copy; 2026 - Con fines educativos
      </div>

      {/* Modal de Configuración */}
      {showSettings && (
        <div className="game-overlay">
          <div className="game-modal max-w-sm">
            <h2 className="text-3xl font-extrabold text-amber-400 mb-6 flex items-center justify-center gap-2">
              <span>⚙️</span> Ajustes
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
                <span className="font-bold">🔊 Efectos de Sonido</span>
                <input 
                  type="checkbox" 
                  checked={soundEnabled} 
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="w-6 h-6 rounded accent-emerald-500 cursor-pointer"
                />
              </label>
            </div>

            {/* Acciones del Modal */}
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                  if(confirm('¿Seguro que deseas reiniciar tu partida? Se perderán todas tus monedas.')) {
                    resetGame();
                    alert('Partida reiniciada.');
                  }
                }}
                className="btn-game btn-game-danger py-2 text-base"
              >
                Resetear Progreso
              </button>
              
              <button 
                onClick={() => setShowSettings(false)}
                className="btn-game btn-game-secondary py-3 text-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
