import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { continuousHopfieldRecall } from './continuous-hopfield.algorithm';
import { Observable, Subject } from 'rxjs';
import { Hopfield } from '@simple-ml-hub/shared-types';

@Injectable()
export class ContinuousHopfieldService implements OnModuleDestroy {
  private stopSignals: Map<string, Subject<void>> = new Map();

  recallPattern(
    dimension: number,
    memories: number[][],
    inputPattern: number[],
    beta: number,
    alpha: number,
    sessionId: string,
    delayMs: number,
  ): Observable<{ data: Hopfield.Progress }> {
    const stopSignal = new Subject<void>();
    this.stopSignals.set(sessionId, stopSignal);

    let isStopped = false;
    const stopSub = stopSignal.subscribe(() => {
      isStopped = true;
    });

    return new Observable<{ data: Hopfield.Progress }>((subscriber) => {

      const runAlgorithm = async () => {
        const generator = continuousHopfieldRecall(dimension, memories, inputPattern, beta, alpha);

        try {
          for (const state of generator) {
            if (isStopped) {
              subscriber.next({
                data: { state: null, status: 'stopped' },
              });
              break;
            }

            subscriber.next({
              data: { state, status: 'running' },
            });

            await this.delay(delayMs);
          }

          if (!isStopped) {
            subscriber.next({
              data: { state: null, status: 'completed' },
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

  onModuleDestroy() {
    for (const stopSignal of this.stopSignals.values()) {
      stopSignal.next();
      stopSignal.complete();
    }
    this.stopSignals.clear();
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
