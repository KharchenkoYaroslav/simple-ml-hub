export function* continuousHopfieldRecall(
  dimension: number,
  memories: number[][],
  inputPattern: number[],
  beta: number,
  alpha: number
): Generator<number[]> {

  if (!Number.isInteger(dimension) || dimension <= 0) {
    throw new Error(`Помилка: Розмірність (dimension) має бути додатнім цілим числом. Отримано: ${dimension}`);
  }

  const N = dimension * dimension;

  if (inputPattern.length !== N) {
    throw new Error(`Помилка: Вхідний образ має довжину ${inputPattern.length}, але для сітки ${dimension}x${dimension} очікується ${N}.`);
  }

  if (!memories || memories.length === 0) {
    throw new Error("Помилка: База пам'яті порожня. Мережі немає з чим порівнювати вхідний образ.");
  }

  for (let i = 0; i < memories.length; i++) {
    if (memories[i].length !== N) {
      throw new Error(`Помилка: Збережений образ під індексом [${i}] має довжину ${memories[i].length}, очікується ${N}.`);
    }
  }

  let currentState = [...inputPattern];

  const maxIterations = 150; // Збільшіть кількість ітерацій, оскільки кроки тепер менші
  const epsilon = 0.01;

  for (let iter = 0; iter < maxIterations; iter++) {
    // 1. Нормалізація значень, щоб Softmax працював м'якше
    const similarities = memories.map(memory => dotProduct(currentState, memory));
    const scaledSimilarities = similarities.map(s => (s / N) * beta);
    const weights = softmax(scaledSimilarities);

    // 2. Обчислення "цільового" стану (атрактора)
    const targetState = new Array(N).fill(0);
    for (let i = 0; i < memories.length; i++) {
      for (let j = 0; j < N; j++) {
        targetState[j] += weights[i] * memories[i][j];
      }
    }

    // 3. Плавне оновлення стану за рівнянням Ейлера
    const newState = new Array(N).fill(0);
    let maxDiff = 0;
    for (let j = 0; j < N; j++) {
      newState[j] = currentState[j] + alpha * (targetState[j] - currentState[j]);
      maxDiff = Math.max(maxDiff, Math.abs(newState[j] - currentState[j]));
    }

    currentState = [...newState];

    yield currentState;

    if (maxDiff < epsilon) {
      break;
    }
  }
}

function dotProduct(v1: number[], v2: number[]): number {
  return v1.reduce((sum, val, i) => sum + val * v2[i], 0);
}

function softmax(arr: number[]): number[] {
  const maxVal = Math.max(...arr);
  const exps = arr.map(x => Math.exp(x - maxVal));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  return exps.map(x => x / sumExps);
}
