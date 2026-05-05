import React, { useState, useEffect } from 'react';
import type { SupervisedLearning } from '@simple-ml-hub/shared-types';
import styles from '../supervised-learning.module.scss';

interface ControlsPanelProps {
  options: SupervisedLearning.NetworkOptions;
  onOptionsChange: (options: SupervisedLearning.NetworkOptions) => void;
  isTraining: boolean;
  isPredicting: boolean;
  hasTrainedModel: boolean;
  memoriesCount: number;
  trainingStats: SupervisedLearning.FitInfo | null;
  onTrain: () => void;
  onPredict: () => void;
  onAddMemory: () => void;
  children?: React.ReactNode;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  options,
  onOptionsChange,
  isTraining,
  isPredicting,
  hasTrainedModel,
  memoriesCount,
  trainingStats,
  onTrain,
  onPredict,
  onAddMemory,
  children,
}) => {
  const [localLayers, setLocalLayers] = useState(options.layerSizes.join(', '));

  useEffect(() => {
    setLocalLayers(options.layerSizes.join(', '));
  }, [options.layerSizes]);

  const handleLayersBlur = () => {
    const layers = localLayers
      .split(',')
      .map((n) => parseInt(n.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0);

    const finalLayers = layers.length > 0 ? layers : [50];
    setLocalLayers(finalLayers.join(', '));
    onOptionsChange({ ...options, layerSizes: finalLayers });
  };

  return (
    <div className={styles['side-panel']}>
      {children}

      <div className={styles['settings-section']}>
        <div className={styles['setting-item']}>
          <label>Приховані шари (через кому):</label>
          <input
            type="text"
            value={localLayers}
            onChange={(e) => setLocalLayers(e.target.value)}
            onBlur={handleLayersBlur}
            disabled={isTraining}
            placeholder="Наприклад: 50, 20"
          />
        </div>

        <div className={styles['buttons-row']}>
          <div className={styles['setting-item']}>
            <label>Швидкість навчання:</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="1.0"
              value={options.lr}
              onChange={(e) => onOptionsChange({ ...options, lr: parseFloat(e.target.value) })}
              disabled={isTraining}
            />
          </div>
          <div className={styles['setting-item']}>
            <label>Інерція:</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="1.0"
              value={options.momentum}
              onChange={(e) => onOptionsChange({ ...options, momentum: parseFloat(e.target.value) })}
              disabled={isTraining}
            />
          </div>
        </div>

        <div className={styles['buttons-row']}>
          <div className={styles['setting-item']}>
            <label>Функція активації:</label>
            <select
              value={options.activation}
              onChange={(e) =>
                onOptionsChange({ ...options, activation: e.target.value as 'sigmoid' | 'tanh' })
              }
              disabled={isTraining}
            >
              <option value="sigmoid">Sigmoid</option>
              <option value="tanh">Tanh</option>
            </select>
          </div>
          <div className={styles['setting-item']}>
            <label>Функція помилки:</label>
            <select
              value={options.loss}
              onChange={(e) =>
                onOptionsChange({ ...options, loss: e.target.value as 'mse' | 'cross-entropy' })
              }
              disabled={isTraining}
            >
              <option value="mse">MSE</option>
              <option value="cross-entropy">Cross-Entropy</option>
            </select>
          </div>
        </div>

        <div className={styles['buttons-row']}>
          <div className={styles['setting-item']}>
            <label>Ліміт епох:</label>
            <input
              type="number"
              min="1"
              max="100000"
              value={options.epochLimit}
              onChange={(e) =>
                onOptionsChange({ ...options, epochLimit: parseInt(e.target.value, 10) || 1 })
              }
              disabled={isTraining}
            />
          </div>
          <div className={styles['setting-item']}>
            <label>Мін. помилка:</label>
            <input
              type="number"
              step="0.001"
              min="0"
              max="1"
              value={options.minError}
              onChange={(e) =>
                onOptionsChange({ ...options, minError: parseFloat(e.target.value) || 0.001 })
              }
              disabled={isTraining}
            />
          </div>
        </div>

        {trainingStats && (
          <div className={styles['training-stats']}>
            <span>Епохи: {trainingStats.epochsCount}</span>
            <span>Помилка: {trainingStats.finalError.toFixed(4)}</span>
          </div>
        )}
      </div>

      <div className={styles['controls']}>
        <button
          className={styles['action-btn']}
          onClick={onAddMemory}
          disabled={isTraining || isPredicting}
        >
          Додати до вибірки
        </button>

        <div className={styles['buttons-row']}>
          <button
            className={`${styles['action-btn']} ${styles['primary']}`}
            onClick={onTrain}
            disabled={memoriesCount < 2 || isTraining}
          >
            {isTraining ? 'Навчання...' : 'Навчити'}
          </button>

          <button
            className={`${styles['action-btn']} ${styles['success']}`}
            onClick={onPredict}
            disabled={!hasTrainedModel || isTraining || isPredicting}
          >
            Вгадати
          </button>
        </div>
      </div>
    </div>
  );
};
