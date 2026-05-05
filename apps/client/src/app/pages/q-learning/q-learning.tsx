import React, { useState } from 'react';
import type { QLearning } from '@simple-ml-hub/shared-types';
import { useQLearningAlgorithm } from '../../hooks/useQLearning';
import { GridWorld } from './components/grid-world';
import { ControlsPanel } from './components/controls-panel';
import styles from './q-learning.module.scss';

const GRID_WIDTH = 10;
const GRID_HEIGHT = 10;

const createInitialGrid = (): QLearning.CellType[][] => {
  return Array(GRID_HEIGHT)
    .fill(null)
    .map(() => Array(GRID_WIDTH).fill('PATH'));
};

const QLearningPage: React.FC = () => {
  const [grid, setGrid] = useState<QLearning.CellType[][]>(createInitialGrid());
  const [spawnPosition, setSpawnPosition] = useState<QLearning.Position>({ x: 0, y: 0 });
  const [config, setConfig] = useState<Omit<QLearning.SimulationConfig, 'grid' | 'spawnPosition'>>({
    mode: 'STEP',
    delayMs: 100,
    maxEpisodes: 500,
    learningRate: 0.9,
    discountFactor: 0.95,
    explorationRate: 0.1,
  });

  const { latestData, isRunning, run, stop, clear } = useQLearningAlgorithm();
  const [qTable, setQTable] = useState<Record<string, QLearning.QValues>>({});
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState<'WALL' | 'PATH'>('WALL');

  const latestEvent = latestData?.event;

  const updateCell = (x: number, y: number, type: QLearning.CellType) => {
    setGrid((prev) => {
      if (prev[y][x] === type || prev[y][x] === 'GOAL') return prev;
      const newGrid = prev.map((row) => [...row]);
      newGrid[y][x] = type;
      return newGrid;
    });
  };

  const handleCellMouseDown = (e: React.MouseEvent, x: number, y: number) => {
    if (isRunning) return;

    if (e.shiftKey) {
      setSpawnPosition({ x, y });
      setGrid((prev) => {
        if (prev[y][x] !== 'PATH') {
          const newGrid = prev.map((row) => [...row]);
          newGrid[y][x] = 'PATH';
          return newGrid;
        }
        return prev;
      });
      return;
    }

    if (e.ctrlKey) {
      if (x === spawnPosition.x && y === spawnPosition.y) return;

      setGrid((prev) => {
        const newGrid = prev.map((row) => [...row]);
        newGrid[y][x] = newGrid[y][x] === 'GOAL' ? 'PATH' : 'GOAL';
        return newGrid;
      });
      return;
    }

    setIsDrawing(true);
    const current = grid[y][x];
    const newMode = current === 'WALL' ? 'PATH' : 'WALL';

    if (newMode === 'WALL') {
      if (x === spawnPosition.x && y === spawnPosition.y) return;
      if (latestEvent?.agentPosition?.x === x && latestEvent?.agentPosition?.y === y) return;
    }

    setDrawMode(newMode);
    updateCell(x, y, newMode);
  };

  const handleCellMouseEnter = (e: React.MouseEvent, x: number, y: number) => {
    if (!isDrawing || isRunning) return;

    if (drawMode === 'WALL') {
      if (x === spawnPosition.x && y === spawnPosition.y) return;
      if (latestEvent?.agentPosition?.x === x && latestEvent?.agentPosition?.y === y) return;
    }

    updateCell(x, y, drawMode);
  };

  const handleRun = () => {
    const goalsCount = grid.flat().filter(c => c === 'GOAL').length;
    if (goalsCount !== 1) {
      alert('Потрібно додати рівно одну ціль (GOAL).');
      return;
    }
    if (grid[spawnPosition.y][spawnPosition.x] === 'WALL') {
      alert('Агент не може з\'явитися в стіні.');
      return;
    }

    run({
      ...config,
      grid,
      spawnPosition,
      qTable,
      ...(latestEvent ? {
        currentEpisode: latestEvent.isDone ? latestEvent.episode + 1 : latestEvent.episode,
        currentStep: latestEvent.isDone ? 0 : latestEvent.step,
        currentPosition: latestEvent.isDone ? undefined : latestEvent.agentPosition,
      } : {})
    }, (event) => {
      if (event.updatedCells && event.updatedCells.length > 0) {
        setQTable((prev) => {
          const next = { ...prev };
          event.updatedCells.forEach((cell) => {
            next[`${cell.x},${cell.y}`] = cell.qValues;
          });
          return next;
        });
      }
    });
  };

  const handleResetQTable = () => {
    clear();
    setQTable({});
  };

  const handleClearAll = () => {
    clear();
    setGrid(createInitialGrid());
    setSpawnPosition({ x: 0, y: 0 });
    setQTable({});
    setConfig({
      mode: 'STEP',
      delayMs: 100,
      maxEpisodes: 500,
      learningRate: 0.1,
      discountFactor: 0.9,
      explorationRate: 0.2,
    });
  };

  return (
    <div
      className={styles['page-container']}
      onMouseUp={() => setIsDrawing(false)}
      onMouseLeave={() => setIsDrawing(false)}
    >
      <div className={styles['layout-container']}>
        <GridWorld
          grid={grid}
          spawnPosition={spawnPosition}
          agentPosition={latestEvent?.agentPosition}
          qTable={qTable}
          isRunning={isRunning}
          onCellMouseDown={handleCellMouseDown}
          onCellMouseEnter={handleCellMouseEnter}
          onResetQTable={handleResetQTable}
          onClearAll={handleClearAll}
        />
        <ControlsPanel
          config={config}
          onConfigChange={(newConfig) => setConfig({ ...config, ...newConfig })}
          isRunning={isRunning}
          onRun={handleRun}
          onStop={stop}
          stats={latestEvent ?? undefined}
        />
      </div>
    </div>
  );
};

export default QLearningPage;
