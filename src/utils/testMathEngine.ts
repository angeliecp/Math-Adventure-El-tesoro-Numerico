// Mock de localStorage para entorno Node.js
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    length: 0,
    key: () => null,
  };
}

import { MathEngine } from '../services/mathEngine';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Test Failed: ${message}`);
  }
}

console.log('--- Iniciando pruebas de MathEngine ---');

// Test 1: Nivel 1 límites de números
console.log('Corriendo Test 1: Límites Nivel 1...');
for (let i = 0; i < 50; i++) {
  const challenge = MathEngine.generateChallenge(1, 0);
  assert(challenge.difficultyLevel === 1, 'Dificultad incorrecta');
  assert(
    challenge.type === 'count' || challenge.type === 'identify',
    'Tipo de reto no permitido en Nivel 1'
  );
  const ans = Number(challenge.correctAnswer);
  assert(ans >= 1 && ans <= 5, `Respuesta correcta ${ans} fuera de rango 1-5`);
  assert(challenge.options.includes(ans), 'Opciones no contienen la respuesta correcta');
}

// Test 2: Nivel 1 Dificultad Dinámica Simplificada (rango 1-3)
console.log('Corriendo Test 2: Nivel 1 Simplificado (Dificultad Adaptativa)...');
for (let i = 0; i < 50; i++) {
  const challenge = MathEngine.generateChallenge(1, 3); // 3 fallos
  const ans = Number(challenge.correctAnswer);
  assert(ans >= 1 && ans <= 3, `Respuesta correcta simplificada ${ans} fuera de rango 1-3`);
}

// Test 3: Nivel 2 límites de números (1-10)
console.log('Corriendo Test 3: Límites Nivel 2...');
for (let i = 0; i < 50; i++) {
  const challenge = MathEngine.generateChallenge(2, 0);
  const ans = Number(challenge.correctAnswer);
  assert(ans >= 1 && ans <= 10, `Respuesta correcta ${ans} fuera de rango 1-10`);
}

// Test 4: Nivel 3 (Sumas <= 10)
console.log('Corriendo Test 4: Límites Nivel 3 (Sumas)...');
for (let i = 0; i < 50; i++) {
  const challenge = MathEngine.generateChallenge(3, 0);
  assert(challenge.type === 'sum', 'El tipo debe ser sum');
  const ans = Number(challenge.correctAnswer);
  assert(ans >= 2 && ans <= 10, `Suma incorrecta, resultado: ${ans}`);
}

// Test 5: Nivel 4 (Restas >= 1)
console.log('Corriendo Test 5: Límites Nivel 4 (Restas)...');
for (let i = 0; i < 50; i++) {
  const challenge = MathEngine.generateChallenge(4, 0);
  assert(challenge.type === 'subtraction', 'El tipo debe ser subtraction');
  const ans = Number(challenge.correctAnswer);
  assert(ans >= 1, `La resta dio resultado menor a 1: ${ans}`);
}

console.log('¡Pruebas exitosas de MathEngine completadas con éxito!');
