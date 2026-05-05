import { Injectable, BadRequestException, OnModuleDestroy } from '@nestjs/common';
import { PerceptronNetwork } from './perceptron-network';
import { SupervisedLearning } from '@simple-ml-hub/shared-types';

interface Session {
  network: PerceptronNetwork;
  lastAccessed: number;
}

@Injectable()
export class SupervisedLearningService implements OnModuleDestroy {
  private networks = new Map<string, Session>();
  private readonly CLEANUP_INTERVAL = 5 * 60 * 1000;
  private readonly SESSION_TTL = 30 * 60 * 1000;
  private cleanupTimer: NodeJS.Timeout;

  constructor() {
    this.cleanupTimer = setInterval(() => this.cleanupSessions(), this.CLEANUP_INTERVAL);
  }

  train(payload: SupervisedLearning.TrainPayload): SupervisedLearning.FitInfo {
    if (!payload.features?.length) {
      throw new BadRequestException('Набір ознак (features) не може бути порожнім.');
    }
    if (!payload.targets?.length) {
      throw new BadRequestException('Набір цільових значень (targets) не може бути порожнім.');
    }
    if (payload.features.length !== payload.targets.length) {
      throw new BadRequestException('Кількість зразків у features та targets повинна бути однаковою.');
    }
    const inputSize = payload.features[0].length;
    if (!payload.features.every((f) => f.length === inputSize)) {
      throw new BadRequestException('Усі вектори ознак повинні мати однакову довжину.');
    }
    const outputSize = payload.targets[0].length;
    if (!payload.targets.every((t) => t.length === outputSize)) {
      throw new BadRequestException('Усі вектори цільових значень повинні мати однакову довжину.');
    }

    const network = new PerceptronNetwork(payload.options);
    const fitInfo = network.fit(payload.features, payload.targets);

    this.networks.set(payload.sessionId, {
      network,
      lastAccessed: Date.now(),
    });

    return fitInfo;
  }

  predict(payload: SupervisedLearning.PredictPayload): number[] {
    const session = this.networks.get(payload.sessionId);
    if (!session) {
      throw new BadRequestException(
        'Мережа не знайдена для цієї сесії. Спочатку проведіть навчання або термін сесії вичерпано.',
      );
    }

    if (payload.inputPattern.length !== session.network.getInputSize()) {
      throw new BadRequestException(
        `Розмір вхідного паттерна (${payload.inputPattern.length}) не відповідає розміру входу мережі (${session.network.getInputSize()}).`,
      );
    }

    session.lastAccessed = Date.now();
    return session.network.predict(payload.inputPattern);
  }

  private cleanupSessions() {
    const now = Date.now();
    for (const [sessionId, session] of this.networks.entries()) {
      if (now - session.lastAccessed > this.SESSION_TTL) {
        this.networks.delete(sessionId);
      }
    }
  }

  onModuleDestroy() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }
  }
}
