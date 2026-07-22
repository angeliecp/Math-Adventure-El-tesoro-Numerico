import type { GameState, SettingsState } from '../types';

const GAME_STATE_KEY = 'math_adventure_game_state';
const SETTINGS_KEY = 'math_adventure_settings_state';

const initialChestStates: Record<string, 'locked' | 'unlocked' | 'solved'> = {
  chest_1: 'unlocked',
};
for (let i = 2; i <= 20; i++) {
  initialChestStates[`chest_${i}`] = 'locked';
}

const DEFAULT_GAME_STATE: GameState = {
  currentLevel: 1,
  currentStage: 1,
  maxUnlockedLevel: 1,
  coins: 0,
  stars: 0,
  wrongAttempts: 0,
  activeChallenge: null,
  gameState: 'START_SCREEN',
  chestStates: initialChestStates,
  deferredPrompt: null,
  difficultyTier: 'intermediate',
};

const DEFAULT_SETTINGS: SettingsState = {
  volume: 0.5,
  musicEnabled: true,
  soundEnabled: true,
};

export const StorageService = {
  loadGameState(): GameState {
    try {
      const data = localStorage.getItem(GAME_STATE_KEY);
      if (!data) return DEFAULT_GAME_STATE;
      const parsed = JSON.parse(data);
      // Validar estructura básica
      return {
        ...DEFAULT_GAME_STATE,
        ...parsed,
        activeChallenge: null, // Resetear cualquier reto activo al recargar el juego
        gameState: 'START_SCREEN', // Volver al inicio al recargar
      };
    } catch (e) {
      console.error('Error al cargar el estado de juego, usando valores por defecto', e);
      return DEFAULT_GAME_STATE;
    }
  },

  saveGameState(state: Partial<GameState>): void {
    try {
      const currentState = this.loadGameState();
      // Solo guardar datos persistentes
      const toSave = {
        currentLevel: state.currentLevel ?? currentState.currentLevel,
        currentStage: state.currentStage ?? currentState.currentStage,
        maxUnlockedLevel: state.maxUnlockedLevel ?? currentState.maxUnlockedLevel,
        coins: state.coins ?? currentState.coins,
        stars: state.stars ?? currentState.stars,
        chestStates: state.chestStates ?? currentState.chestStates,
        difficultyTier: state.difficultyTier ?? currentState.difficultyTier,
      };
      localStorage.setItem(GAME_STATE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.error('Error al guardar el estado de juego', e);
    }
  },

  loadSettings(): SettingsState {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) return DEFAULT_SETTINGS;
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(data),
      };
    } catch (e) {
      console.error('Error al cargar la configuración, usando valores por defecto', e);
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: Partial<SettingsState>): void {
    try {
      const currentSettings = this.loadSettings();
      const toSave = {
        ...currentSettings,
        ...settings,
      };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.error('Error al guardar la configuración', e);
    }
  },

  resetGame(): GameState {
    try {
      localStorage.removeItem(GAME_STATE_KEY);
      return DEFAULT_GAME_STATE;
    } catch (e) {
      console.error('Error al resetear el estado', e);
      return DEFAULT_GAME_STATE;
    }
  },
};
