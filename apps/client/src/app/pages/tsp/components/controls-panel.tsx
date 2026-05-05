import React, { useState } from 'react';
import type { Tsp } from '@simple-ml-hub/shared-types';
import styles from '../tsp.module.scss';

interface ControlsPanelProps {
  onRun: (params: Tsp.GeneticAlgorithmParams) => void;
  onClear: () => void;
  onStop: () => void;
  disabled: boolean;
  isRunning: boolean;
}

export const ControlsPanel = ({
  onRun,
  onClear,
  onStop,
  disabled,
  isRunning
}: ControlsPanelProps) => {
  const [params, setParams] = useState<Tsp.GeneticAlgorithmParams>({
    populationSize: 500,
    eliteSize: 50,
    mutationRate: 0.2,
    generations: 'untilLastAlive',
    numberOfPopulations: 10,
    dataMode: 'best',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({
      ...prev,
      [name]: name === 'generations' && value === 'untilLastAlive'
        ? value
        : name === 'dataMode'
        ? value
        : Number(value),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRun(params);
  };

  return (
    <div className={styles['side-panel']}>
      <h2>Параметри</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles['settings-section']}>
          <div className={styles['setting-item']}>
            <label>
              Розмір популяції:
              <input type="number" name="populationSize" min="10" max="1000" value={params.populationSize} onChange={handleInputChange} />
            </label>
          </div>

          <div className={styles['setting-item']}>
            <label>
              Розмір еліти:
              <input type="number" name="eliteSize" min="1" max={params.populationSize - 1} value={params.eliteSize} onChange={handleInputChange} />
            </label>
          </div>

          <div className={styles['setting-item']}>
            <label>
              Шанс мутації:
              <input type="number" name="mutationRate" min="0" max="1" step="0.01" value={params.mutationRate} onChange={handleInputChange} />
            </label>
          </div>

          <div className={styles['setting-item']}>
            <label>
              Кількість популяцій:
              <input type="number" name="numberOfPopulations" min="1" max="10" value={params.numberOfPopulations || 1} onChange={handleInputChange} />
            </label>
          </div>

          <div className={styles['setting-item']}>
            <label>
              Покоління:
              <select name="generations" value={params.generations} onChange={handleInputChange}>
                <option value="100">100</option>
                <option value="500">500</option>
                <option value="1000">1000</option>
                <option value="untilLastAlive">До останнього живого</option>
              </select>
            </label>
          </div>

          <div className={styles['setting-item']}>
            <label>
              Режим даних:
              <select name="dataMode" value={params.dataMode} onChange={handleInputChange}>
                <option value="full">Повні дані</option>
                <option value="best">Лише найкращі маршрути</option>
              </select>
            </label>
          </div>
        </div>

        <div className={styles['controls']}>
          {!isRunning ? (
            <>
              <button type="submit" disabled={disabled}>Запустити</button>
              <button type="button" onClick={onClear} disabled={disabled}>Очистити</button>
            </>
          ) : (
            <button type="button" onClick={onStop} className={styles.stopButton}>Зупинити</button>
          )}
        </div>
      </form>
    </div>
  );
};
