import React from 'react';
import { FaEraser } from 'react-icons/fa';
import styles from '../continuous-hopfield.module.scss';

interface DrawingGridProps {
  gridSize: number;
  pattern: number[];
  isRunning: boolean;
  onCellDown: (index: number) => void;
  onCellEnter: (index: number) => void;
  onClear: () => void;
}

export const DrawingGrid: React.FC<DrawingGridProps> = ({
  gridSize,
  pattern,
  isRunning,
  onCellDown,
  onCellEnter,
  onClear,
}) => {
  return (
    <div className={styles['main-area']}>
      <button
        className={styles['clear-grid-btn']}
        onClick={onClear}
        disabled={isRunning}
        title="Очистити поле"
      >
        <FaEraser />
      </button>

      <div
        className={styles['grid']}
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 40px)`,
          gridTemplateRows: `repeat(${gridSize}, 40px)`,
        }}
      >
        {pattern.map((cell, index) => {
          const dynamicStyle = isRunning
            ? {
                backgroundColor: `color-mix(in srgb, var(--color-accent) ${
                  ((cell + 1) / 2) * 100
                }%, white)`,
              }
            : undefined;

          return (
            <div
              key={index}
              className={`${styles['cell']} ${
                !isRunning && cell === 1 ? styles['active'] : ''
              }`}
              style={dynamicStyle}
              onMouseDown={() => onCellDown(index)}
              onMouseEnter={() => onCellEnter(index)}
              onDragStart={(e) => e.preventDefault()}
            />
          );
        })}
      </div>
    </div>
  );
};
