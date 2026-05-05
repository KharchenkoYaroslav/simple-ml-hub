import axios from 'axios';
import { SupervisedLearning } from '@simple-ml-hub/shared-types';

export const SupervisedLearningService = {
  train: async (payload: SupervisedLearning.TrainPayload) => {
    const { data } = await axios.post<SupervisedLearning.FitInfo>(
      '/api/supervised-learning/train',
      payload,
    );
    return data;
  },
  predict: async (payload: SupervisedLearning.PredictPayload) => {
    const { data } = await axios.post<{ prediction: number[] }>(
      '/api/supervised-learning/predict',
      payload,
    );
    return Array.isArray(data) ? data : data.prediction;
  },
};
