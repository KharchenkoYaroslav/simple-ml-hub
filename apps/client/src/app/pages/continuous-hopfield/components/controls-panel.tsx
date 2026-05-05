import React from 'react';
import styles from '../continuous-hopfield.module.scss';

interface ControlsPanelProps {
  beta: number;
  onBetaChange: (val: number) => void;
  alpha: number;
  onAlphaChange: (val: number) => void;
  delayMs: number;
  onDelayMsChange: (val: number) => void;
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
  onAddMemory: () => void;
  memoriesCount: number;
  children?: React.ReactNode;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  beta,
  onBetaChange,
  alpha,
  onAlphaChange,
  delayMs,
  onDelayMsChange,
  isRunning,
  onRun,
  onStop,
  onAddMemory,
  memoriesCount,
  children,
}) => {
  return (
    <div className={styles['side-panel']}>
      {children}
      
      <div className={styles['settings-section']}>
        <div className={styles['setting-item']}>
          <label htmlFor="alpha-slider">Швидкість збіжності (Alpha): {alpha.toFixed(3)}</label>
          <input
            id="alpha-slider"
            type="range"
            min="0.001"
            max="1.0"
            step="0.001"
            value={alpha}
            onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
            disabled={isRunning}
          />
        </div>
        <div className={styles['setting-item']}>
          <label htmlFor="beta-slider">Коефіцієнт підсилення (Beta): {beta.toFixed(1)}</label>
          <input
            id="beta-slider"
            type="range"
            min="0.1"
            max="200.0"
            step="0.1"
            value={beta}
            onChange={(e) => onBetaChange(parseFloat(e.target.value))}
            disabled={isRunning}
          />
        </div>
        <div className={styles['setting-item']}>
          <label htmlFor="delay-slider">Затримка: {delayMs} мс</label>
          <input
            id="delay-slider"
            type="range"
            min="0"
            max="1000"
            step="50"
            value={delayMs}
            onChange={(e) => onDelayMsChange(parseInt(e.target.value))}
            disabled={isRunning}
          />
        </div>
      </div>

      <div className={styles['controls']}>
        {!isRunning ? (
          <button
            className={`${styles['action-btn']} ${styles['primary']}`}
            onClick={onRun}
            disabled={memoriesCount === 0}
          >
            Відтворити образ
          </button>
        ) : (
          <button
            className={`${styles['action-btn']} ${styles['danger']}`}
            onClick={onStop}
          >
            Зупинити
          </button>
        )}
        <button
          className={styles['action-btn']}
          onClick={onAddMemory}
          disabled={isRunning}
        >
          Додати до пам'яті
        </button>
      </div>
    </div>
  );
};
