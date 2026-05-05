import { SupervisedLearning } from '@simple-ml-hub/shared-types';

export class PerceptronNetwork {
  private hiddenLayerSizes: number[];
  private learningRate: number;
  private momentum: number;
  private activationType: 'sigmoid' | 'tanh';
  private lossFunction: 'mse' | 'cross-entropy';
  private epochLimit: number;
  private minError: number;

  private weights: number[][][] = [];
  private biases: number[][] = [];
  private wVelocities: number[][][] = [];
  private bVelocities: number[][] = [];

  constructor(options: SupervisedLearning.NetworkOptions) {
    this.hiddenLayerSizes = options.layerSizes;
    this.learningRate = options.lr;
    this.momentum = options.momentum;
    this.activationType = options.activation;
    this.lossFunction = options.loss;
    this.epochLimit = options.epochLimit;
    this.minError = options.minError;
  }

  private initNetwork(inputSize: number, outputSize: number): void {
    const fullLayerSizes = [inputSize, ...this.hiddenLayerSizes, outputSize];

    this.weights = [];
    this.biases = [];
    this.wVelocities = [];
    this.bVelocities = [];

    for (let l = 1; l < fullLayerSizes.length; l++) {
      const currentSize = fullLayerSizes[l];
      const prevSize = fullLayerSizes[l - 1];
      if (currentSize === undefined || prevSize === undefined) continue;

      this.weights.push(
        Array.from({ length: currentSize }, () =>
          Array.from({ length: prevSize }, () => Math.random() - 0.5),
        ),
      );
      this.biases.push(
        Array.from({ length: currentSize }, () => Math.random() - 0.5),
      );
      this.wVelocities.push(
        Array.from({ length: currentSize }, () =>
          Array.from({ length: prevSize }, () => 0),
        ),
      );
      this.bVelocities.push(Array.from({ length: currentSize }, () => 0));
    }
  }

  fit(
    features: number[][],
    targets: number[][],
  ): { epochsCount: number; finalError: number } {
    if (!features.length || !targets.length) {
      return { epochsCount: 0, finalError: 0 };
    }

    const inputSize = features[0]?.length || 0;
    const outputSize = targets[0]?.length || 0;

    this.initNetwork(inputSize, outputSize);

    let totalError = 0;

    for (let epoch = 0; epoch < this.epochLimit; epoch++) { // Проходимо по кожній епосі
      totalError = 0;

      for (let s = 0; s < features.length; s++) { // Проходимо по кожному зразку в навчальній вибірці
        const x = features[s];
        const y = targets[s];
        if (!x || !y) continue;

        const activations = this.forward(x);
        const output = activations[activations.length - 1];

        const deltas: number[][] = Array.from(
          { length: this.weights.length },
          () => [],
        );
        const outLayerIdx = this.weights.length - 1;

        for (let j = 0; j < output.length; j++) { // Обчислюємо помилку вихідного шару та градієнти для наступного шару
          const yVal = y[j];
          const outVal = output[j];
          if (yVal === undefined || outVal === undefined) continue;

          const loss = yVal - outVal;

          if (this.lossFunction === 'mse') {
            totalError += Math.pow(loss, 2);
            const sigmoidDerivative = outVal * (1 - outVal);
            deltas[outLayerIdx]?.push(loss * sigmoidDerivative);
          } else if (this.lossFunction === 'cross-entropy') {
            const epsilon = 1e-15;
            const safeOut = Math.max(epsilon, Math.min(1 - epsilon, outVal));
            totalError += -(
              yVal * Math.log(safeOut) +
              (1 - yVal) * Math.log(1 - safeOut)
            );
            deltas[outLayerIdx]?.push(loss);
          }
        }

        for (let l = outLayerIdx - 1; l >= 0; l--) { // Проходимо по шарам  зворотнім поширенням
          const currentDeltas = deltas[l];
          const nextDeltas = deltas[l + 1];
          const nextWeights = this.weights[l + 1];
          const currentLayerActivations = activations[l + 1];
          const currentWeights = this.weights[l];

          for (let j = 0; j < currentWeights.length; j++) {
            let sum = 0;
            for (let k = 0; k < nextDeltas.length; k++) {
              const nWeightRow = nextWeights[k];
              const nDelta = nextDeltas[k];
              if (nWeightRow !== undefined && nDelta !== undefined) {
                sum += nDelta * (nWeightRow[j] ?? 0);
              }
            }
            currentDeltas.push(
              sum * this.derivative(currentLayerActivations[j] ?? 0),
            );
          }
        }

        for (let l = 0; l < this.weights.length; l++) { // Оновлення ваг та зсувів для кожного шару
          const prevAct = activations[l];
          const wLayer = this.weights[l];
          const wVelLayer = this.wVelocities[l];
          const bLayer = this.biases[l];
          const bVelLayer = this.bVelocities[l];
          const deltaLayer = deltas[l];

          for (let j = 0; j < wLayer.length; j++) { // Проходимо по кожному нейрону
            const wRow = wLayer[j];
            const wVelRow = wVelLayer[j];
            const bVal = bLayer[j];
            const bVelVal = bVelLayer[j];
            const deltaVal = deltaLayer[j];

            for (let i = 0; i < prevAct.length; i++) { // Проходимо по кожному входу
              const actVal = prevAct[i];
              const wVal = wRow[i];
              const wVelVal = wVelRow[i];
                const gradient = deltaVal * actVal;
                const velocity =
                  this.learningRate * gradient + this.momentum * wVelVal;
                wRow[i] = wVal + velocity;
                wVelRow[i] = velocity;
            }

            const bVelocity =
              this.learningRate * deltaVal + this.momentum * bVelVal;
            bLayer[j] = bVal + bVelocity;
            bVelLayer[j] = bVelocity;
          }
        }
      }

      if (totalError < this.minError) {
        return { epochsCount: epoch + 1, finalError: totalError };
      }
    }

    return { epochsCount: this.epochLimit, finalError: totalError };
  }

  predict(input: number[]): number[] {
    const activations = this.forward(input);
    return activations[activations.length - 1] ?? [];
  }

  getInputSize(): number {
    return this.weights[0]?.[0]?.length ?? 0;
  }

  private forward(input: number[]): number[][] {
    const activations: number[][] = [input];
    let currentActivation = input;

    for (let l = 0; l < this.weights.length; l++) { // Проходимо по кожному шару
      const wLayer = this.weights[l];
      const bLayer = this.biases[l];

      const nextActivation: number[] = [];
      const isOutputLayer = l === this.weights.length - 1;

      for (let j = 0; j < wLayer.length; j++) { // Проходимо по кожному нейрону в поточному шарі
        const biasVal = bLayer[j];
        let sum = biasVal;
        const wRow = wLayer[j];

        for (let i = 0; i < currentActivation.length; i++) { // Проходимо по кожному входу нейрона
          const actVal = currentActivation[i];
          const weightVal = wRow[i];
          if (actVal !== undefined && weightVal !== undefined) {
            sum += actVal * weightVal;
          }
        }

        if (isOutputLayer) {
          nextActivation.push(1 / (1 + Math.exp(-sum))); // Для вихідного шару завжди використовуємо сигмоїду
        } else {
          nextActivation.push(this.activate(sum));
        }
      }

      activations.push(nextActivation);
      currentActivation = nextActivation;
    }

    return activations;
  }

  private activate(val: number): number {
    if (this.activationType === 'tanh') return Math.tanh(val);
    return 1 / (1 + Math.exp(-val));
  }

  private derivative(val: number): number {
    if (this.activationType === 'tanh') return 1 - val * val;
    return val * (1 - val);
  }
}
