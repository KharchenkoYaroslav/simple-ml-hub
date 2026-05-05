export interface Progress {
  state: number[] | null;
  status: 'running' | 'completed' | 'stopped';
}

export interface RecallPayload {
  dimension: number;
  memories: number[][];
  inputPattern: number[];
  beta: number;
  alpha: number;
  sessionId: string;
  delay: number;
}
