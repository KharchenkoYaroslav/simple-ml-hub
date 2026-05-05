import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { QLearning } from '@simple-ml-hub/shared-types';
import { QLearningAlgorithm } from './q-learning.algorithm';

@Injectable()
export class QLearningService {
  private stopSignals: Map<string, Subject<void>> = new Map();
  private pendingConfigs: Map<string, QLearning.SimulationConfig> = new Map();

  initSimulation(sessionId: string, config: QLearning.SimulationConfig) {
    this.pendingConfigs.set(sessionId, config);
  }

  runSimulation(
    sessionId: string
  ): Observable<{ data: QLearning.AlgorithmProgress }> {
    const config = this.pendingConfigs.get(sessionId);

    if (!config) {
      throw new Error(`Configuration not found for session ${sessionId}`);
    }

    const stopSignal = new Subject<void>();
    this.stopSignals.set(sessionId, stopSignal);
    let isStopped = false;

    const stopSub = stopSignal.subscribe(() => {
      isStopped = true;
    });

    return new Observable<{ data: QLearning.AlgorithmProgress }>((subscriber) => {
      const runAlgorithm = async () => {
        const solver = new QLearningAlgorithm();

        try {
          for (const event of solver.runSimulation(config)) {
            if (isStopped) {
              subscriber.next({
                data: {
                  event: null,
                  status: 'stopped',
                  progress: this.calculateProgress(event.episode, config.maxEpisodes),
                },
              });
              break;
            }

            subscriber.next({
              data: {
                event: event,
                status: 'running',
                progress: this.calculateProgress(event.episode, config.maxEpisodes),
              },
            });

            if (config.delayMs > 0) {
              await this.delay(config.delayMs);
            }
          }

          if (!isStopped) {
            subscriber.next({
              data: {
                event: null,
                status: 'completed',
                progress: 100,
              },
            });
          }
        } catch (error) {
          subscriber.error(error);
        } finally {
          this.stopSignals.delete(sessionId);
          this.pendingConfigs.delete(sessionId);
          stopSub.unsubscribe();
          subscriber.complete();
        }
      };

      runAlgorithm();

      return () => {
        isStopped = true;
        this.stopSignals.delete(sessionId);
        this.pendingConfigs.delete(sessionId);
        stopSub.unsubscribe();
      };
    });
  }

  stopCalculation(sessionId: string): void {
    const stopSignal = this.stopSignals.get(sessionId);
    if (stopSignal) {
      stopSignal.next();
      stopSignal.complete();
      this.stopSignals.delete(sessionId);
      this.pendingConfigs.delete(sessionId);
    }
  }

  private calculateProgress(currentEpisode: number, maxEpisodes: number): number {
    return Math.min((currentEpisode / maxEpisodes) * 100, 100);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
