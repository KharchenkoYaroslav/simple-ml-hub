import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ContinuousHopfieldService } from '../api/continuous-hopfield.service';
import type { Hopfield } from '@simple-ml-hub/shared-types';

export const useContinuousHopfield = () => {
  const [states, setStates] = useState<Hopfield.Progress[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  const initMutation = useMutation({
    mutationFn: (payload: Hopfield.RecallPayload) => ContinuousHopfieldService.initRecall(payload),
  });


  const stopMutation = useMutation({
    mutationFn: (id: string) => ContinuousHopfieldService.stopAlgorithm(id),
  });

  const clear = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setStates([]);
    setIsRunning(false);
    setSessionId(null);
  }, []);

  const stop = useCallback(() => {
    if (sessionId) {
      stopMutation.mutate(sessionId);
    }
    clear();
  }, [sessionId, stopMutation, clear]);

  const run = useCallback(
    async (dimension: number, memories: number[][], inputPattern: number[], beta: number, alpha: number, delay: number) => {
      clear();
      setIsRunning(true);

      const newSessionId = crypto.randomUUID();
      setSessionId(newSessionId);

      try {
        await initMutation.mutateAsync({
          dimension,
          memories,
          inputPattern,
          beta,
          alpha,
          sessionId: newSessionId,
          delay
        });

        const query = new URLSearchParams({ sessionId: newSessionId }).toString();
        const newEventSource = new EventSource(`/api/continuous-hopfield/recall?${query}`);
        eventSourceRef.current = newEventSource;

        newEventSource.onmessage = (event) => {
          const data: Hopfield.Progress = JSON.parse(event.data);
          setStates((prev) => [...prev, data]);

          if (data.status === 'completed' || data.status === 'stopped') {
            newEventSource.close();
            setIsRunning(false);
          }
        };

        newEventSource.onerror = () => {
          console.error("SSE connection error");
          newEventSource.close();
          setIsRunning(false);
        };

      } catch (error) {
        console.error("Failed to initialize Hopfield recall:", error);
        setIsRunning(false);
      }
    },
    [clear, initMutation]
  );

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return {
    states,
    isRunning,
    run,
    stop,
    clear,
    lastState: states[states.length - 1]?.state || null,
  };
};
