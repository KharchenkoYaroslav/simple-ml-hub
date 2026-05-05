import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { QLearningService } from '../api/q-learning.service';
import type { QLearning } from '@simple-ml-hub/shared-types';

export const useQLearningAlgorithm = () => {
  const [latestData, setLatestData] = useState<QLearning.AlgorithmProgress | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const stopMutation = useMutation({
    mutationFn: (id: string) => QLearningService.stopAlgorithm(id),
  });

  const clear = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setLatestData(null);
    setIsRunning(false);
    setSessionId(null);
  }, []);

  const run = useCallback(async (
    config: QLearning.SimulationConfig,
    onEventCallback?: (event: QLearning.SimulationEvent) => void
  ) => {
    clear();
    setIsRunning(true);

    const newSessionId = crypto.randomUUID();
    setSessionId(newSessionId);

    try {
      await QLearningService.initAlgorithm(newSessionId, config);

      const newEventSource = new EventSource(`/api/q-learning/run?sessionId=${newSessionId}`);
      eventSourceRef.current = newEventSource;

      newEventSource.onmessage = (event) => {
        const data: QLearning.AlgorithmProgress = JSON.parse(event.data);

        setLatestData((prev) => {
          if (!data.event && prev) {
            return { ...prev, status: data.status, progress: data.progress };
          }
          return data;
        });

        if (data.event && onEventCallback) {
          onEventCallback(data.event);
        }

        if (data.status === 'completed' || data.status === 'stopped') {
          setIsRunning(false);
          newEventSource.close();
          eventSourceRef.current = null;
        }
      };

      newEventSource.onerror = (err) => {
        console.error('SSE Error:', err);
        setIsRunning(false);
        newEventSource.close();
        eventSourceRef.current = null;
      };

    } catch (error) {
      console.error('Помилка ініціалізації Q-Learning:', error);
      setIsRunning(false);
    }
  }, [clear]);

  const stop = useCallback(() => {
    if (sessionId) {
      stopMutation.mutate(sessionId);
    }
  }, [sessionId, stopMutation]);

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return {
    latestData,
    isRunning,
    run,
    stop,
    clear,
    isStopping: stopMutation.isPending,
  };
};
