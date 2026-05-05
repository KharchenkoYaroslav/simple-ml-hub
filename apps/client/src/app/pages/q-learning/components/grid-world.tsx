import React from 'react';
import type { QLearning } from '@simple-ml-hub/shared-types';
import { FaRobot, FaMapMarkerAlt, FaFlagCheckered, FaEraser, FaUndo } from 'react-icons/fa';
import styles from '../q-learning.module.scss';

interface GridWorldProps {
  grid: QLearning.CellType[][];
  spawnPosition: QLearning.Position;
  agentPosition?: QLearning.Position;
  qTable: Record<string, QLearning.QValues>;
  isRunning: boolean;
  onCellMouseDown: (e: React.MouseEvent, x: number, y: number) => void;
  onCellMouseEnter: (e: React.MouseEvent, x: number, y: number) => void;
  onResetQTable: () => void;
  onClearAll: () => void;
}

const getQColor = (val: number) => {
  if (val === 0) return 'transparent';
  if (val > 0) {
    const intensity = Math.min(val / 100, 1);
    return `rgba(74, 222, 128, ${0.1 + intensity * 0.9})`;
  } else {
    const intensity = Math.min(Math.abs(val) / 50, 1);
    return `rgba(239, 68, 68, ${0.1 + intensity * 0.9})`;
  }
};

export const GridWorld: React.FC<GridWorldProps> = ({
  grid,
  spawnPosition,
  agentPosition,
  qTable,
  isRunning,
  onCellMouseDown,
  onCellMouseEnter,
  onResetQTable,
  onClearAll,
}) => {
  return (
    <div className={styles['main-area']}>
      <div className={styles['top-tools']}>
        <button
          className={styles['icon-btn']}
          onClick={onResetQTable}
          disabled={isRunning}
          title="Скинути Q таблицю"
        >
          <FaUndo />
        </button>
        <button
          className={styles['icon-btn']}
          onClick={onClearAll}
          disabled={isRunning}
          title="Очистити поле"
        >
          <FaEraser />
        </button>
      </div>

      <div
        className={styles['grid']}
        style={{
          gridTemplateColumns: `repeat(${grid[0].length}, 40px)`,
          gridTemplateRows: `repeat(${grid.length}, 40px)`,
        }}
      >
        {grid.map((row, y) =>
          row.map((cell, x) => {
            const isAgentHere = agentPosition?.x === x && agentPosition?.y === y;
            const isSpawn = spawnPosition.x === x && spawnPosition.y === y;
            const cellQValues = qTable[`${x},${y}`];

            return (
              <div
                key={`${x}-${y}`}
                className={`${styles['cell']} ${styles[cell.toLowerCase()]} ${
                  isSpawn ? styles['spawn'] : ''
                }`}
                onMouseDown={(e) => onCellMouseDown(e, x, y)}
                onMouseEnter={(e) => onCellMouseEnter(e, x, y)}
                onDragStart={(e) => e.preventDefault()}
              >
                {cell === 'PATH' && cellQValues && (
                  <>
                    <div className={`${styles['q-triangle']} ${styles['up']}`} style={{ backgroundColor: getQColor(cellQValues.UP) }}>
                      {Math.round(cellQValues.UP)}
                    </div>
                    <div className={`${styles['q-triangle']} ${styles['right']}`} style={{ backgroundColor: getQColor(cellQValues.RIGHT) }}>
                      {Math.round(cellQValues.RIGHT)}
                    </div>
                    <div className={`${styles['q-triangle']} ${styles['down']}`} style={{ backgroundColor: getQColor(cellQValues.DOWN) }}>
                      {Math.round(cellQValues.DOWN)}
                    </div>
                    <div className={`${styles['q-triangle']} ${styles['left']}`} style={{ backgroundColor: getQColor(cellQValues.LEFT) }}>
                      {Math.round(cellQValues.LEFT)}
                    </div>
                  </>
                )}
                {isAgentHere && <FaRobot className={styles['agent-icon']} />}
                {!isAgentHere && cell === 'GOAL' && <FaFlagCheckered className={styles['goal-icon']} />}
                {!isAgentHere && isSpawn && cell !== 'GOAL' && (
                  <FaMapMarkerAlt className={styles['spawn-icon']} />
                )}
              </div>
            );
          })
        )}
      </div>

      <div className={styles['legend']}>
        <span><strong>Клік / Протягування:</strong> Малювати стіни</span>
        <span><strong>Shift + Клік:</strong> Точка старту</span>
        <span><strong>Ctrl + Клік:</strong> Фініш (ціль)</span>
      </div>
    </div>
  );
};
