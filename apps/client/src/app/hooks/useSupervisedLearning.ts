import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { SupervisedLearningService } from '../api/supervised-learning.service';
import type { SupervisedLearning } from '@simple-ml-hub/shared-types';

export const useSupervisedLearning = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [trainingResult, setTrainingResult] = useState<SupervisedLearning.FitInfo | null>(null);
  const [predictionResult, setPredictionResult] = useState<number[] | null>(null);

  const trainMutation = useMutation({
    mutationFn: (payload: SupervisedLearning.TrainPayload) => SupervisedLearningService.train(payload),
  });

  const predictMutation = useMutation({
    mutationFn: (payload: SupervisedLearning.PredictPayload) => SupervisedLearningService.predict(payload),
  });

  const train = useCallback(
    async (features: number[][], targets: number[][], options: SupervisedLearning.NetworkOptions) => {
      const newSessionId = crypto.randomUUID();
      setSessionId(newSessionId);
      setPredictionResult(null);

      try {
        const data = await trainMutation.mutateAsync({
          features,
          targets,
          options,
          sessionId: newSessionId,
        });

        setTrainingResult(data);
        return data;
      } catch (error) {
        setSessionId(null);
        throw error;
      }
    },
    [trainMutation]
  );

  const predict = useCallback(
    async (inputPattern: number[]) => {
      if (!sessionId) {
        throw new Error('Модель ще не навчена.');
      }

      const data = await predictMutation.mutateAsync({
        inputPattern,
        sessionId,
      });

      setPredictionResult(data);
      return data;
    },
    [predictMutation, sessionId]
  );

  const clear = useCallback(() => {
    setSessionId(null);
    setTrainingResult(null);
    setPredictionResult(null);
    trainMutation.reset();
    predictMutation.reset();
  }, [trainMutation, predictMutation]);

  return {
    train,
    predict,
    clear,
    trainingResult,
    predictionResult,
    isTraining: trainMutation.isPending,
    isPredicting: predictMutation.isPending,
    error: (trainMutation.error as Error) || (predictMutation.error as Error) || null,
    sessionId,
  };
};
