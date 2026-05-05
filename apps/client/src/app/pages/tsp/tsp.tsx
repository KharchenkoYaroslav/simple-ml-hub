import React, { useState, useEffect } from 'react';
import type { Tsp } from '@simple-ml-hub/shared-types';
import { useTspAlgorithm } from '../../hooks/useTsp';
import { CityMap } from './components/map';
import { ControlsPanel } from './components/controls-panel';
import { ResultsViewer } from './components/results-viewer';
import styles from './tsp.module.scss';

const TspPage: React.FC = () => {
  const [points, setPoints] = useState<Tsp.Point[]>([]);
  const [currentGeneration, setCurrentGeneration] = useState(0);

  const { generations, isRunning, run, stop, clear } = useTspAlgorithm();

  useEffect(() => {
    if (generations.length > 0) {
      setCurrentGeneration(generations.length - 1);
    }
  }, [generations.length]);

  const handleAddPoint = (x: number, y: number) => {
    setPoints((prev) => [
      ...prev,
      { x, y, id: prev.length > 0 ? Math.max(...prev.map((p) => p.id)) + 1 : 1 },
    ]);
  };

  const handleClearPoints = () => {
    setPoints([]);
    setCurrentGeneration(0);
    clear();
  };

  const handleRunAlgorithm = (params: Tsp.GeneticAlgorithmParams) => {
    setCurrentGeneration(0);
    run(points, params);
  };

  const currentGenData = generations[currentGeneration]?.generation;

  return (
    <div className={styles['page-container']}>
      <div className={styles['layout-container']}>
        <CityMap
          points={points}
          routes={currentGenData ? currentGenData.populations.flatMap((p) => p.routes) : []}
          bestRoute={currentGenData?.overallBestRoute}
          onAddPoint={handleAddPoint}
        />

        <ControlsPanel
          onRun={handleRunAlgorithm}
          onClear={handleClearPoints}
          onStop={stop}
          disabled={isRunning || points.length < 3}
          isRunning={isRunning}
        />
      </div>

      {generations.length > 0 && (
        <ResultsViewer
          generations={generations.map((g) => g.generation).filter((gen): gen is Tsp.Generation => gen !== null)}
          currentGeneration={currentGeneration}
          onGenerationChange={setCurrentGeneration}
          progress={generations[generations.length - 1]?.progress || 0}
        />
      )}
    </div>
  );
};

export default TspPage;
