import { Injectable } from '@nestjs/common';
import { Observable, Subject } from 'rxjs';
import { Tsp } from '@simple-ml-hub/shared-types';
import { TSPSolver } from './tsp.algorithm';

// TSP - Travelling salesman problem

@Injectable()
export class TspService {
  private stopSignals: Map<string, Subject<void>> = new Map();

  solveTSP(
    points: Tsp.Point[],
    params: Tsp.GeneticAlgorithmParams,
    sessionId: string
  ): Observable<{ data: Tsp.AlgorithmProgress }> {
    const stopSignal = new Subject<void>();
    this.stopSignals.set(sessionId, stopSignal);

    let isStopped = false;
    const stopSub = stopSignal.subscribe(() => {
      isStopped = true;
    });

    return new Observable<{ data: Tsp.AlgorithmProgress }>((subscriber) => {

      const runAlgorithm = async () => {
        const solver = new TSPSolver(points, params);
        let generationCount = 0;

        try {
          for (const generation of solver.solve()) {
            if (isStopped) {
              subscriber.next({
                data: {
                  generation: null,
                  status: 'stopped',
                  progress: this.calculateProgress(generationCount, params),
                },
              });
              break;
            }

            const filteredGeneration = this.filterGeneration(generation, params);

            subscriber.next({
              data: {
                generation: filteredGeneration,
                status: 'running',
                progress: this.calculateProgress(generationCount, params),
              },
            });

            generationCount++;
            await this.delay(50);
          }

          if (!isStopped) {
            subscriber.next({
              data: {
                generation: null,
                status: 'completed',
                progress: 100,
              },
            });
          }

        } catch (error) {
          subscriber.error(error);
        } finally {
          this.stopSignals.delete(sessionId);
          stopSub.unsubscribe();
          subscriber.complete();
        }
      };

      runAlgorithm();

      return () => {
        isStopped = true;
        this.stopSignals.delete(sessionId);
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
    }
  }

  private filterGeneration(generation: Tsp.Generation, params: Tsp.GeneticAlgorithmParams): Tsp.Generation {
    return {
      ...generation,
      populations: generation.populations.map(pop => ({
        ...pop,
        routes: params.dataMode === 'best' ? [pop.bestRoute] : pop.routes
      }))
    };
  }

  private calculateProgress(generationCount: number, params: Tsp.GeneticAlgorithmParams): number {
    const maxGenerations = params.generations === 'untilLastAlive' ? 1000 : params.generations;
    return (generationCount + 1) / maxGenerations * 100;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
