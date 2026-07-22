export type ChallengeType = 'count' | 'identify' | 'sum' | 'subtraction' | 'combined';

export interface VisualObject {
  id: string;
  assetKey: string;
}

export interface MathChallenge {
  id: string;
  type: ChallengeType;
  title?: string;
  prompt: string;
  options: (number | string)[];
  correctAnswer: number | string;
  visualObjects?: VisualObject[]; // Para contar objetos
  difficultyLevel: number; // 1 a 5
}

export interface GameState {
  currentLevel: number; // Nivel actual
  currentStage: number; // Stage actual (1 a 4)
  maxUnlockedLevel: number; // Nivel máximo desbloqueado (1 a 20)
  coins: number;
  stars: number;
  wrongAttempts: number; // Para dificultad adaptativa
  activeChallenge: MathChallenge | null;
  gameState: 'START_SCREEN' | 'MAP' | 'LEVEL_PREVIEW' | 'CHALLENGE' | 'PAUSED' | 'GAME_OVER' | 'VICTORY'; // Estados del flujo de la partida
  chestStates: Record<string, 'locked' | 'unlocked' | 'solved'>; // Estado de cada cofre/nivel (e.g., {"chest_1": "unlocked"})
  deferredPrompt: any | null;
  difficultyTier: 'basic' | 'intermediate' | 'expert';
}

export interface SettingsState {
  volume: number; // 0.0 a 1.0
  musicEnabled: boolean;
  soundEnabled: boolean;
}
