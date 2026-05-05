import React from 'react';
import type { QLearning } from '@simple-ml-hub/shared-types';
import styles from '../q-learning.module.scss';

interface ControlsPanelProps {
  config: Omit<QLearning.SimulationConfig, 'grid' | 'spawnPosition'>;
  onConfigChange: (config: Partial<QLearning.SimulationConfig>) => void;
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
  stats?: QLearning.SimulationEvent;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  config,
  onConfigChange,
  isRunning,
  onRun,
  onStop,
  stats,
}) => {
  return (
    <div className={styles['side-panel']}>
      <div className={styles['settings-section']}>
        <div className={styles['setting-item']}>
          <label>Режим симуляції:</label>
          <select
            value={config.mode}
            onChange={(e) => onConfigChange({ mode: e.target.value as QLearning.SimulationMode })}
            disabled={isRunning}
          >
            <option value="STEP">Покроковий (STEP)</option>
            <option value="EPISODE">По епізодах (EPISODE)</option>
          </select>
        </div>

        <div className={styles['setting-item']}>
          <label>Швидкість навчання (α): {config.learningRate}</label>
          <input
            type="range"
            min="0.01"
            max="1.0"
            step="0.01"
            value={config.learningRate}
            onChange={(e) => onConfigChange({ learningRate: parseFloat(e.target.value) })}
            disabled={isRunning}
          />
        </div>

        <div className={styles['setting-item']}>
          <label>Дисконтування (γ): {config.discountFactor}</label>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={config.discountFactor}
            onChange={(e) => onConfigChange({ discountFactor: parseFloat(e.target.value) })}
            disabled={isRunning}
          />
        </div>

        <div className={styles['setting-item']}>
          <label>Рівень дослідження (ε): {config.explorationRate}</label>
          <input
            type="range"
            min="0"
            max="1.0"
            step="0.05"
            value={config.explorationRate}
            onChange={(e) => onConfigChange({ explorationRate: parseFloat(e.target.value) })}
            disabled={isRunning}
          />
        </div>

        <div className={styles['setting-item']}>
          <label>Затримка (мс): {config.delayMs}</label>
          <input
            type="range"
            min="10"
            max="1000"
            step="10"
            value={config.delayMs}
            onChange={(e) => onConfigChange({ delayMs: parseInt(e.target.value) })}
            disabled={isRunning}
          />
        </div>

        <div className={styles['setting-item']}>
          <label>Кількість епізодів:</label>
          <input
            type="number"
            min="1"
            max="10000"
            value={config.maxEpisodes}
            onChange={(e) => onConfigChange({ maxEpisodes: parseInt(e.target.value) })}
            disabled={isRunning}
          />
        </div>
      </div>

      {stats && (
        <div className={styles['training-stats']}>
          <span>Епізод: {stats.episode}</span>
          <span>Крок: {stats.step}</span>
        </div>
      )}

      <div className={styles['controls']}>
        {!isRunning ? (
          <button className={`${styles['action-btn']} ${styles['primary']}`} onClick={onRun}>
            Запустити
          </button>
        ) : (
          <button className={`${styles['action-btn']} ${styles['danger']}`} onClick={onStop}>
            Зупинити
          </button>
        )}
      </div>
    </div>
  );
};
