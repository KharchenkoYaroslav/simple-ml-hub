export interface NetworkOptions {
  layerSizes: number[];
  lr: number;
  momentum: number;
  activation: 'sigmoid' | 'tanh';
  loss: 'mse' | 'cross-entropy';
  epochLimit: number;
  minError: number;
}

export interface TrainPayload {
  features: number[][];
  targets: number[][];
  options: NetworkOptions;
  sessionId: string;
}

export interface PredictPayload {
  inputPattern: number[];
  sessionId: string;
}

export interface FitInfo {
  epochsCount: number;
  finalError: number;
}
