export type Action = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type CellType = 'PATH' | 'GOAL' | 'WALL';
export type SimulationMode = 'STEP' | 'EPISODE';

export interface Position {
  x: number;
  y: number;
}

export interface QValues {
  UP: number;
  DOWN: number;
  LEFT: number;
  RIGHT: number;
}

export interface UpdatedCell {
  x: number;
  y: number;
  qValues: QValues;
}

export interface SimulationEvent {
  agentPosition: Position;
  updatedCells: UpdatedCell[];
  episode: number;
  step: number;
  isDone: boolean;
}

export interface SimulationConfig {
  grid: CellType[][];
  mode: SimulationMode;
  delayMs: number;
  maxEpisodes: number;
  spawnPosition: Position;
  learningRate: number;
  discountFactor: number;
  explorationRate: number;
  currentPosition?: Position;
  qTable?: Record<string, QValues>;
  currentEpisode?: number;
  currentStep?: number;
}

export interface AlgorithmProgress {
  event: SimulationEvent | null;
  status: 'running' | 'completed' | 'stopped';
  progress: number;
}
