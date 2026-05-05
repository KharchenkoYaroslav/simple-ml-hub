import axios from 'axios';
import { Hopfield } from '@simple-ml-hub/shared-types';

export const ContinuousHopfieldService = {
  initRecall: async (payload: Hopfield.RecallPayload) => {
    const { data } = await axios.post<{ status: string; sessionId: string }>(
      '/api/continuous-hopfield/init-recall',
      payload
    );
    return data;
  },

  stopAlgorithm: async (sessionId: string) => {
    const { data } = await axios.post<{ status: string }>(`/api/continuous-hopfield/stop/${sessionId}`);
    return data;
  }
};
