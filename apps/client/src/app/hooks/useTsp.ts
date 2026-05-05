import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { TspService } from '../api/tsp.service';
import type { Tsp } from '@simple-ml-hub/shared-types';

export const useTspAlgorithm = () => {
  const [generations, setGenerations] = useState<Tsp.AlgorithmProgress[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  const stopMutation = useMutation({
    mutationFn: (id: string) => TspService.stopAlgorithm(id),
  });

  const clear = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setGenerations([]);
    setIsRunning(false);
    setSessionId(null);
  }, []);

  const run = useCallback((points: Tsp.Point[], params: Tsp.GeneticAlgorithmParams) => {
    if (points.length < 3) {
      alert('Please add at least 3 points');
      return;
    }

    clear();
    setIsRunning(true);

    const newSessionId = crypto.randomUUID();
    setSessionId(newSessionId);

    const query = new URLSearchParams({
      points: JSON.stringify(points),
      params: JSON.stringify(params),
      sessionId: newSessionId,
    }).toString();

    const newEventSource = new EventSource(`/api/tsp/solve?${query}`);
    eventSourceRef.current = newEventSource;

    newEventSource.onmessage = (event) => {
      const data: Tsp.AlgorithmProgress = JSON.parse(event.data);

      setGenerations((prev) => {
        if (!data.generation && prev.length > 0) {
          const last = prev[prev.length - 1];
          return [...prev, { ...last, status: data.status, progress: data.progress }];
        }
        return [...prev, data];
      });

      if (data.status === 'completed' || data.status === 'stopped') {
        setIsRunning(false);
        newEventSource.close();
        eventSourceRef.current = null;
      }
    };

    newEventSource.onerror = (err) => {
      console.error('Помилка SSE з\'єднання:', err);
      setIsRunning(false);
      newEventSource.close();
      eventSourceRef.current = null;
    };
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
    generations,
    isRunning,
    run,
    stop,
    clear,
    isStopping: stopMutation.isPending
  };
};
