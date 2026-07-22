export interface LevelConfig {
  levelNumber: number;
  title: string;
  chestId: string;
  maxNumberRange: number; // Ej: 5 para Nivel 1, 10 para Nivel 2
  allowedTypes: ('count' | 'identify' | 'sum' | 'subtraction' | 'combined')[];
  chestPosition: { x: number; y: number };
}

export const GAME_CONFIG = {
  width: 1024,
  height: 576, // Relación de aspecto 16:9 estable
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 }, // Movimiento top-down sin gravedad por defecto
      debug: false,
    },
  },
  playerSpeed: 200,
  maxFailuresForDifficultyDecrease: 3, // Dificultad dinámica: 3 fallos
};
