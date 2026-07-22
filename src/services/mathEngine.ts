import type { MathChallenge, ChallengeType } from '../types';
import { useGameStore } from '../store/gameStore';

export const MathEngine = {
  /**
   * Genera un reto matemático basado en el nivel y la cantidad de errores consecutivos (dificultad dinámica).
   */
  generateChallenge(level: number, wrongAttempts: number): MathChallenge {
    const id = `challenge_${level}_${Date.now()}`;
    
    // Determinar si aplicamos dificultad simplificada (Dificultad Adaptativa)
    const isSimplified = wrongAttempts >= 2;
    const tier = useGameStore.getState().difficultyTier || 'intermediate';

    const stageLevelIndex = ((level - 1) % 5) + 1;
    const stageNum = Math.floor((level - 1) / 5) + 1;

    switch (stageLevelIndex) {
      case 1:
        return this.generateLevel1(id, isSimplified, tier, stageNum, level);
      case 2:
        return this.generateLevel2(id, isSimplified, tier, stageNum, level);
      case 3:
        return this.generateLevel3(id, isSimplified, tier, stageNum, level);
      case 4:
        return this.generateLevel4(id, isSimplified, tier, stageNum, level);
      case 5:
      default:
        return this.generateLevel5(id, isSimplified, tier, stageNum, level);
    }
  },

  /**
   * Nivel 1: Números. Contar y Reconocer.
   */
  generateLevel1(id: string, isSimplified: boolean, tier: 'basic' | 'intermediate' | 'expert', stageNum: number = 1, levelNumber: number = 1): MathChallenge {
    // Básico: 1-5. Intermedio: 5-12. Experto: 10-25.
    let minVal = 1;
    let maxVal = 5 * stageNum;
    
    if (tier === 'basic') {
      minVal = 1;
      maxVal = isSimplified ? 3 * stageNum : 5 * stageNum;
    } else if (tier === 'intermediate') {
      minVal = Math.max(3, 5 * stageNum);
      maxVal = isSimplified ? 8 * stageNum : 12 * stageNum;
    } else {
      minVal = Math.max(5, 10 * stageNum);
      maxVal = isSimplified ? 15 * stageNum : 25 * stageNum;
    }

    const type: ChallengeType = Math.random() > 0.5 ? 'count' : 'identify';
    const targetNumber = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;

    if (type === 'count') {
      const emojis = ['🍎', '🍌', '⭐', '🎈', '🚗'];
      const chosenEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      const visualObjects = Array.from({ length: targetNumber }, (_, i) => ({
        id: `obj_${i}`,
        assetKey: chosenEmoji,
      }));

      const options = this.generateUniqueOptions(targetNumber, minVal, maxVal + 2, 3);

      return {
        id,
        type: 'count',
        title: '¡Cuenta los objetos!',
        prompt: '¿Cuántos hay en la pantalla?',
        options,
        correctAnswer: targetNumber,
        visualObjects,
        difficultyLevel: levelNumber,
      };
    } else {
      const options = this.generateUniqueOptions(targetNumber, minVal, maxVal + 2, 3);
      return {
        id,
        type: 'identify',
        title: '¡Busca el número!',
        prompt: `¿Cuál de estos números es el ${targetNumber}?`,
        options,
        correctAnswer: targetNumber,
        difficultyLevel: levelNumber,
      };
    }
  },

  /**
   * Nivel 2: Números. Contar y Reconocer.
   */
  generateLevel2(id: string, isSimplified: boolean, tier: 'basic' | 'intermediate' | 'expert', stageNum: number = 1, levelNumber: number = 2): MathChallenge {
    // Básico: 1-5. Intermedio: 5-12. Experto: 10-25. (Nivel 2 tiene más opciones / distracción)
    let minVal = 1;
    let maxVal = 5 * stageNum;
    
    if (tier === 'basic') {
      minVal = 1;
      maxVal = isSimplified ? 3 * stageNum : 5 * stageNum;
    } else if (tier === 'intermediate') {
      minVal = Math.max(3, 5 * stageNum);
      maxVal = isSimplified ? 8 * stageNum : 12 * stageNum;
    } else {
      minVal = Math.max(5, 10 * stageNum);
      maxVal = isSimplified ? 15 * stageNum : 25 * stageNum;
    }

    const type: ChallengeType = Math.random() > 0.5 ? 'count' : 'identify';
    const targetNumber = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;

    if (type === 'count') {
      const emojis = ['🍇', '🍊', '🐱', '🍩', '🚀', '🧸'];
      const chosenEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      const visualObjects = Array.from({ length: targetNumber }, (_, i) => ({
        id: `obj_${i}`,
        assetKey: chosenEmoji,
      }));

      const options = this.generateUniqueOptions(targetNumber, minVal, maxVal + 2, 4);

      return {
        id,
        type: 'count',
        title: '¡Cuenta los objetos!',
        prompt: '¿Cuántos hay en la pantalla?',
        options,
        correctAnswer: targetNumber,
        visualObjects,
        difficultyLevel: levelNumber,
      };
    } else {
      const options = this.generateUniqueOptions(targetNumber, minVal, maxVal + 2, 4);
      return {
        id,
        type: 'identify',
        title: '¡Reconocimiento Numérico!',
        prompt: `Busca y selecciona el número ${targetNumber}`,
        options,
        correctAnswer: targetNumber,
        difficultyLevel: levelNumber,
      };
    }
  },

  /**
   * Nivel 3: Sumas.
   */
  generateLevel3(id: string, isSimplified: boolean, tier: 'basic' | 'intermediate' | 'expert', stageNum: number = 1, levelNumber: number = 3): MathChallenge {
    let minResult = 2;
    let maxResult = 5 * stageNum;
    
    if (tier === 'basic') {
      minResult = 2;
      maxResult = isSimplified ? 4 * stageNum : 5 * stageNum;
    } else if (tier === 'intermediate') {
      minResult = Math.max(4, 6 * stageNum);
      maxResult = isSimplified ? 10 * stageNum : 15 * stageNum;
    } else {
      minResult = Math.max(8, 12 * stageNum);
      maxResult = isSimplified ? 20 * stageNum : 30 * stageNum;
    }

    const answer = Math.floor(Math.random() * (maxResult - minResult + 1)) + minResult;
    
    // Dividir sumandos en números no triviales (mínimo sumando depende de la dificultad)
    const minSumand = Math.max(1, Math.floor(minResult / 3));
    const a = Math.floor(Math.random() * (answer - 2 * minSumand + 1)) + minSumand;
    const b = answer - a;

    const options = this.generateUniqueOptions(answer, minSumand, maxResult + 5, 4);

    return {
      id,
      type: 'sum',
      title: '¡Hora de sumar!',
      prompt: `¿Cuánto es ${a} + ${b}?`,
      options,
      correctAnswer: answer,
      difficultyLevel: levelNumber,
    };
  },

  /**
   * Nivel 4: Restas.
   */
  generateLevel4(id: string, isSimplified: boolean, tier: 'basic' | 'intermediate' | 'expert', stageNum: number = 1, levelNumber: number = 4): MathChallenge {
    let minMinuend = 2;
    let maxMinuend = 5 * stageNum;
    let minAnswer = 1;
    let maxAnswer = 4 * stageNum;

    if (tier === 'basic') {
      minMinuend = 2;
      maxMinuend = isSimplified ? 4 * stageNum : 5 * stageNum;
      minAnswer = 1;
      maxAnswer = isSimplified ? 3 * stageNum : 4 * stageNum;
    } else if (tier === 'intermediate') {
      minMinuend = Math.max(5, 8 * stageNum);
      maxMinuend = isSimplified ? 12 * stageNum : 15 * stageNum;
      minAnswer = Math.max(2, 4 * stageNum);
      maxAnswer = isSimplified ? 8 * stageNum : 10 * stageNum;
    } else {
      minMinuend = Math.max(10, 15 * stageNum);
      maxMinuend = isSimplified ? 22 * stageNum : 30 * stageNum;
      minAnswer = Math.max(4, 8 * stageNum);
      maxAnswer = isSimplified ? 15 * stageNum : 20 * stageNum;
    }

    // Elegir minuendo a
    const a = Math.floor(Math.random() * (maxMinuend - minMinuend + 1)) + minMinuend;
    
    // Elegir sustraendo b de tal manera que a - b = answer esté en el rango [minAnswer, maxAnswer]
    // b = a - answer => b está en [a - maxAnswer, a - minAnswer]
    const minB = Math.max(1, a - maxAnswer);
    const maxB = Math.min(a - minAnswer, a - 1);
    
    const b = Math.floor(Math.random() * (maxB - minB + 1)) + minB;
    const answer = a - b;

    const options = this.generateUniqueOptions(answer, 0, maxMinuend + 2, 4);

    return {
      id,
      type: 'subtraction',
      title: '¡Hora de restar!',
      prompt: `¿Cuánto es ${a} - ${b}?`,
      options,
      correctAnswer: answer,
      difficultyLevel: levelNumber,
    };
  },

  /**
   * Nivel 5: Operaciones combinadas.
   */
  generateLevel5(id: string, isSimplified: boolean, tier: 'basic' | 'intermediate' | 'expert', stageNum: number = 1, levelNumber: number = 5): MathChallenge {
    const isSum = Math.random() > 0.5;
    if (isSum) {
      const challenge = this.generateLevel3(id, isSimplified, tier, stageNum, levelNumber);
      return {
        ...challenge,
        title: '¡Operación Combinada!',
        prompt: challenge.prompt,
      };
    } else {
      const challenge = this.generateLevel4(id, isSimplified, tier, stageNum, levelNumber);
      return {
        ...challenge,
        title: '¡Operación Combinada!',
        prompt: challenge.prompt,
      };
    }
  },

  /**
   * Helper para generar opciones únicas con una respuesta correcta garantizada y distractores lógicos.
   */
  generateUniqueOptions(correct: number, min: number, max: number, count: number): number[] {
    const optionsSet = new Set<number>();
    optionsSet.add(correct);

    const offsets = [1, -1, 2, -2, 3, -3];
    for (const offset of offsets) {
      if (optionsSet.size >= count) break;
      const potential = correct + offset;
      if (potential >= min && potential <= max && potential !== correct) {
        optionsSet.add(potential);
      }
    }

    while (optionsSet.size < count) {
      const rand = Math.floor(Math.random() * (max - min + 1)) + min;
      optionsSet.add(rand);
    }

    return Array.from(optionsSet).sort(() => Math.random() - 0.5);
  },
};
