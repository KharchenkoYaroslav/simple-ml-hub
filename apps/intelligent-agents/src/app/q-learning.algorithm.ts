import { QLearning } from '@simple-ml-hub/shared-types';

export class QLearningAlgorithm {
  private readonly REWARD_PATH = -1;
  private readonly REWARD_GOAL = 100;

  private qTable: Map<string, QLearning.QValues> = new Map();
  private dirtyStates: Set<string> = new Set();

  *runSimulation(config: QLearning.SimulationConfig): Generator<QLearning.SimulationEvent> {
    const {
      grid,
      spawnPosition,
      currentPosition,
      qTable,
      currentEpisode = 1,
      currentStep = 0,
      mode,
      maxEpisodes,
      learningRate,
      discountFactor,
      explorationRate
    } = config;

    this.hydrateQTable(qTable);

    for (let ep = currentEpisode; ep <= maxEpisodes; ep++) {
      let currentPos: QLearning.Position = (ep === currentEpisode && currentPosition)
        ? { ...currentPosition }
        : { ...spawnPosition };

      let stepCount = (ep === currentEpisode) ? currentStep : 0;
      let isDone = false;

      while (!isDone) {
        stepCount++;
        const action = this.chooseAction(currentPos, explorationRate);
        const { nextPos, reward, isDone: stepIsDone } = this.moveAgent(grid, currentPos, action);
        isDone = stepIsDone;

        const currentQ = this.getQValue(currentPos, action);

        let maxNextQ = 0;
        if (!isDone) {
          const nextActions = this.getPossibleActions();
          maxNextQ = Math.max(...nextActions.map(a => this.getQValue(nextPos, a)));
        }

        const newQ = currentQ + learningRate * (reward + discountFactor * maxNextQ - currentQ);
        this.setQValue(currentPos, action, newQ);

        currentPos = nextPos;

        if (mode === 'STEP') {
          yield {
            agentPosition: currentPos,
            updatedCells: this.extractUpdates(),
            episode: ep,
            step: stepCount,
            isDone
          };
        }
      }

      if (mode === 'EPISODE') {
        yield {
          agentPosition: currentPos,
          updatedCells: this.extractUpdates(),
          episode: ep,
          step: stepCount,
          isDone
        };
      }
    }
  }

  private getStateKey(pos: QLearning.Position): string {
    return `${pos.x},${pos.y}`;
  }

  private hydrateQTable(serializedState?: Record<string, QLearning.QValues>): void {
    this.qTable.clear();
    this.dirtyStates.clear();

    if (!serializedState) return;

    for (const [key, values] of Object.entries(serializedState)) {
      this.qTable.set(key, { ...values });
    }
  }

  private initializeState(pos: QLearning.Position): void {
    const key = this.getStateKey(pos);
    if (!this.qTable.has(key)) {
      this.qTable.set(key, { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 });
    }
  }

  private getQValue(pos: QLearning.Position, action: QLearning.Action): number {
    this.initializeState(pos);
    const key = this.getStateKey(pos);
    const stateQValues = this.qTable.get(key);

    if (stateQValues === undefined) {
      throw new Error(`QValues not found for state ${key}`);
    }

    return stateQValues[action];
  }

  private setQValue(pos: QLearning.Position, action: QLearning.Action, value: number): void {
    const key = this.getStateKey(pos);
    const stateQValues = this.qTable.get(key);

    if (stateQValues !== undefined) {
      stateQValues[action] = value;
      this.dirtyStates.add(key);
    }
  }

  private getPossibleActions(): QLearning.Action[] {
    return ['UP', 'DOWN', 'LEFT', 'RIGHT'];
  }

  private chooseAction(pos: QLearning.Position, explorationRate: number): QLearning.Action {
    const actions = this.getPossibleActions();

    if (Math.random() < explorationRate) {
      return actions[Math.floor(Math.random() * actions.length)];
    }

    let bestAction = actions[0];
    let maxQ = this.getQValue(pos, bestAction);

    for (let i = 1; i < actions.length; i++) {
      const currentAction = actions[i];
      const qValue = this.getQValue(pos, currentAction);
      if (qValue > maxQ) {
        maxQ = qValue;
        bestAction = currentAction;
      }
    }

    return bestAction;
  }

  private moveAgent(
    grid: QLearning.CellType[][],
    currentPos: QLearning.Position,
    action: QLearning.Action
  ): { nextPos: QLearning.Position, reward: number, isDone: boolean } {
    let newX = currentPos.x;
    let newY = currentPos.y;

    switch (action) {
      case 'UP': newY -= 1; break;
      case 'DOWN': newY += 1; break;
      case 'LEFT': newX -= 1; break;
      case 'RIGHT': newX += 1; break;
    }

    const isOutOfBounds = newY < 0 || newY >= grid.length || newX < 0 || newX >= grid[0].length;

    if (isOutOfBounds || grid[newY][newX] === 'WALL') {
      return {
        nextPos: { x: currentPos.x, y: currentPos.y },
        reward: this.REWARD_PATH,
        isDone: false
      };
    }

    const nextPos = { x: newX, y: newY };

    if (grid[newY][newX] === 'GOAL') {
      return { nextPos, reward: this.REWARD_GOAL, isDone: true };
    }

    return { nextPos, reward: this.REWARD_PATH, isDone: false };
  }

  private extractUpdates(): QLearning.UpdatedCell[] {
    const updates: QLearning.UpdatedCell[] = [];

    for (const key of this.dirtyStates) {
      const [xStr, yStr] = key.split(',');
      const qValues = this.qTable.get(key);

      if (qValues !== undefined) {
        updates.push({
          x: parseInt(xStr, 10),
          y: parseInt(yStr, 10),
          qValues: { ...qValues }
        });
      }
    }

    this.dirtyStates.clear();
    return updates;
  }
}
