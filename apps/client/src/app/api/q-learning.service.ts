import axios from 'axios';
import type { QLearning } from '@simple-ml-hub/shared-types';

export const QLearningService = {
  initAlgorithm: async (sessionId: string, config: QLearning.SimulationConfig) => {
    const { data } = await axios.post<{ status: string }>('/api/q-learning/init', {
      sessionId,
      config
    });
    return data;
  },
  stopAlgorithm: async (sessionId: string) => {
    const { data } = await axios.post<{ status: string }>(`/api/q-learning/stop/${sessionId}`);
    return data;
  },
};
