import { create } from 'zustand';
import type { GameState, MathChallenge } from '../types';
import { StorageService } from '../services/storageService';

interface GameActions {
  setCurrentLevel: (level: number) => void;
  setCurrentStage: (stage: number) => void;
  setGameState: (state: GameState['gameState']) => void;
  addCoins: (amount: number) => void;
  addStars: (amount: number) => void;
  setActiveChallenge: (challenge: MathChallenge | null) => void;
  incrementWrongAttempts: () => void;
  resetWrongAttempts: () => void;
  solveActiveChallenge: () => void;
  failActiveChallenge: () => void;
  resetGame: () => void;
  setDeferredPrompt: (prompt: any) => void;
  setDifficultyTier: (tier: GameState['difficultyTier']) => void;
}

const initialState = StorageService.loadGameState();

export const useGameStore = create<GameState & GameActions>((set) => ({
  ...initialState,
  deferredPrompt: null,

  setDeferredPrompt: (deferredPrompt) => set({ deferredPrompt }),

  setDifficultyTier: (difficultyTier) =>
    set((state) => {
      const newState = { ...state, difficultyTier };
      StorageService.saveGameState(newState);
      return newState;
    }),

  setCurrentLevel: (level) =>
    set((state) => {
      const newState = { ...state, currentLevel: level };
      StorageService.saveGameState(newState);
      return newState;
    }),

  setCurrentStage: (stage) =>
    set((state) => {
      const newState = { ...state, currentStage: stage };
      StorageService.saveGameState(newState);
      return newState;
    }),

  setGameState: (gameState) =>
    set((state) => ({ ...state, gameState })),

  addCoins: (amount) =>
    set((state) => {
      const newState = { ...state, coins: state.coins + amount };
      StorageService.saveGameState(newState);
      return newState;
    }),

  addStars: (amount) =>
    set((state) => {
      const newState = { ...state, stars: state.stars + amount };
      StorageService.saveGameState(newState);
      return newState;
    }),

  setActiveChallenge: (challenge) =>
    set((state) => ({ ...state, activeChallenge: challenge })),

  incrementWrongAttempts: () =>
    set((state) => ({ ...state, wrongAttempts: state.wrongAttempts + 1 })),

  resetWrongAttempts: () =>
    set((state) => ({ ...state, wrongAttempts: 0 })),

  solveActiveChallenge: () =>
    set((state) => {
      if (!state.activeChallenge) return state;

      const currentLvlNum = state.activeChallenge.difficultyLevel;
      const currentChestId = `chest_${currentLvlNum}`;
      
      // Verificar si el nivel ya estaba resuelto antes de completarlo de nuevo
      const wasSolved = state.chestStates[currentChestId] === 'solved';

      // Marcar cofre como resuelto
      const updatedChestStates = {
        ...state.chestStates,
        [currentChestId]: 'solved' as const,
      };

      // Desbloquear el siguiente nivel/cofre si existe
      const nextLvlNum = currentLvlNum + 1;
      const nextChestId = `chest_${nextLvlNum}`;
      
      if (nextLvlNum <= 20 && (!updatedChestStates[nextChestId] || updatedChestStates[nextChestId] === 'locked')) {
        updatedChestStates[nextChestId] = 'unlocked' as const;
      }

      const newMaxLevel = Math.max(state.maxUnlockedLevel, nextLvlNum <= 20 ? nextLvlNum : 20);

      // Si el cofre final (nivel 20) está resuelto, pasamos a VICTORY
      const TOTAL_LEVELS = 20;
      const isGameFinished = updatedChestStates[`chest_${TOTAL_LEVELS}`] === 'solved';
      const nextGameState = isGameFinished ? ('VICTORY' as const) : ('MAP' as const);

      // Determinar si debemos avanzar el nivel actual
      // Solo avanzamos si el nivel completado coincide con el máximo nivel desbloqueado
      // y NO es un final de Stage (múltiplo de 5), ya que en ese caso se viaja usando el portal
      const isProgressing = currentLvlNum === state.maxUnlockedLevel;
      const shouldAdvanceLevel = isProgressing && (currentLvlNum % 5 !== 0);
      const newCurrentLevel = shouldAdvanceLevel && nextLvlNum <= 20 ? nextLvlNum : state.currentLevel;

      const newState = {
        ...state,
        currentLevel: newCurrentLevel,
        coins: wasSolved ? state.coins : state.coins + 10, // Sin recompensa si ya estaba resuelto
        stars: wasSolved ? state.stars : state.stars + 1,
        chestStates: updatedChestStates,
        maxUnlockedLevel: newMaxLevel,
        wrongAttempts: 0, // Resetear intentos al resolver
        activeChallenge: null,
        gameState: nextGameState,
      };

      StorageService.saveGameState(newState);
      return newState;
    }),

  failActiveChallenge: () =>
    set((state) => ({
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
    })),

  resetGame: () =>
    set(() => {
      const freshState = StorageService.resetGame();
      return {
        ...freshState,
        setCurrentLevel: (_level) => {}, // Se re-enlazan al instanciar
        setCurrentStage: (_stage) => {},
      };
    }),
}));
