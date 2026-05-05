import React, { useState, useEffect } from 'react';
import { useContinuousHopfield } from '../../hooks/useContinuousHopfield';
import { UKRAINIAN_ALPHABET } from './ukrainian-alphabet';
import { DrawingGrid } from './components/drawing-grid';
import { PatternsPanel } from './components/patterns-panel';
import { ControlsPanel } from './components/controls-panel';
import styles from './continuous-hopfield.module.scss';

const GRID_SIZE = 10;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;

const createEmptyGrid = () => new Array(TOTAL_CELLS).fill(-1);

const ContinuousHopfieldPage: React.FC = () => {
  const [currentPattern, setCurrentPattern] =
    useState<number[]>(createEmptyGrid());
  const [memories, setMemories] = useState<number[][]>(UKRAINIAN_ALPHABET);
  const [page, setPage] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState<number>(1);
  const [delayMs, setDelayMs] = useState<number>(100);
  const [beta, setBeta] = useState<number>(100.0);
  const [alpha, setAlpha] = useState<number>(0.1);

  const { run, stop, isRunning, lastState } = useContinuousHopfield();

  useEffect(() => {
    if (isRunning && lastState) {
      setCurrentPattern([...lastState]);
    }
  }, [lastState, isRunning]);

  useEffect(() => {
    if (!isRunning) {
      setCurrentPattern((prev) => prev.map((val) => (val > 0 ? 1 : -1)));
    }
  }, [isRunning]);

  const startDrawing = (index: number) => {
    if (isRunning) return;
    setIsDrawing(true);
    const newMode = currentPattern[index] === 1 ? -1 : 1;
    setDrawMode(newMode);
    paintCell(index, newMode);
  };

  const paintCell = (index: number, mode: number) => {
    if (isRunning) return;
    setCurrentPattern((prev) => {
      if (prev[index] === mode) return prev;
      const newPattern = [...prev];
      newPattern[index] = mode;
      return newPattern;
    });
  };

  const handleMouseEnter = (index: number) => {
    if (isDrawing) paintCell(index, drawMode);
  };

  const stopDrawing = () => setIsDrawing(false);

  const handleAddMemory = () => {
    setMemories((prev) => [...prev, [...currentPattern]]);
    const newLength = memories.length + 1;
    if (newLength > 6) setPage(Math.floor((newLength - 1) / 6));
  };

  const handleRemoveMemory = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setMemories((prev) => prev.filter((_, i) => i !== index));
    const maxPage = Math.max(0, Math.ceil((memories.length - 1) / 6) - 1);
    if (page > maxPage) setPage(maxPage);
  };

  const handleSelectMemory = (pattern: number[]) => {
    if (!isRunning) setCurrentPattern([...pattern]);
  };

  const handleRun = () => {
    if (memories.length === 0) {
      alert("Додайте хоча б один образ до пам'яті.");
      return;
    }
    run(GRID_SIZE, memories, currentPattern, beta, alpha, delayMs);
  };

  const clearGrid = () => {
    if (!isRunning) setCurrentPattern(createEmptyGrid());
  };

  return (
    <div
      className={styles['page-container']}
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
    >
      <div className={styles['layout-container']}>
        <DrawingGrid
          gridSize={GRID_SIZE}
          pattern={currentPattern}
          isRunning={isRunning}
          onCellDown={startDrawing}
          onCellEnter={handleMouseEnter}
          onClear={clearGrid}
        />

        <ControlsPanel
          beta={beta}
          onBetaChange={setBeta}
          alpha={alpha}
          onAlphaChange={setAlpha}
          delayMs={delayMs}
          onDelayMsChange={setDelayMs}
          isRunning={isRunning}
          onRun={handleRun}
          onStop={stop}
          onAddMemory={handleAddMemory}
          memoriesCount={memories.length}
        >
          <PatternsPanel
            memories={memories}
            page={page}
            gridSize={GRID_SIZE}
            onPageChange={setPage}
            onRemoveMemory={handleRemoveMemory}
            onSelectMemory={handleSelectMemory}
          />
        </ControlsPanel>
      </div>
    </div>
  );
};

export default ContinuousHopfieldPage;
