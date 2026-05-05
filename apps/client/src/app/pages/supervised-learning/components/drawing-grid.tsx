import React from 'react';
import { FaEraser } from 'react-icons/fa';
import styles from '../supervised-learning.module.scss';

interface DrawingGridProps {
  gridSize: number;
  pattern: number[];
  isProcessing: boolean;
  onCellDown: (index: number) => void;
  onCellEnter: (index: number) => void;
  onClear: () => void;
  predictedLabel?: string | null;
  confidence?: string | null;
  showBanner: boolean; 
}

export const DrawingGrid: React.FC<DrawingGridProps> = ({
  gridSize,
  pattern,
  isProcessing,
  onCellDown,
  onCellEnter,
  onClear,
  predictedLabel,
  confidence,
  showBanner
}) => {
  return (
    <div className={styles['main-area']}>
      <button
        className={styles['clear-grid-btn']}
        onClick={onClear}
        disabled={isProcessing}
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
        {pattern.map((cell, index) => (
          <div
            key={index}
            className={`${styles['cell']} ${cell === 1 ? styles['active'] : ''}`}
            onMouseDown={() => onCellDown(index)}
            onMouseEnter={() => onCellEnter(index)}
            onDragStart={(e) => e.preventDefault()}
          />
        ))}
      </div>

      <div className={`${styles['prediction-banner']} ${showBanner ? styles['visible'] : ''}`}>
        <span>Результат: {predictedLabel || '...'}</span>
        <span className={styles['confidence']}>Впевненість: {confidence || 0}%</span>
      </div>
    </div>
  );
};
