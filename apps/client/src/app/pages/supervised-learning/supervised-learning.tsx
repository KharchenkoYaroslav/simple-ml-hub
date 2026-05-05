import React, { useState, useRef } from 'react';
import type { SupervisedLearning } from '@simple-ml-hub/shared-types';
import { useSupervisedLearning } from '../../hooks/useSupervisedLearning';
import { UKRAINIAN_ALPHABET } from './ukrainian-alphabet';
import { DrawingGrid } from './components/drawing-grid';
import { PatternsPanel, type MemoryRecord } from './components/patterns-panel';
import { ControlsPanel } from './components/controls-panel';
import styles from './supervised-learning.module.scss';

const GRID_SIZE = 10;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;
const createEmptyGrid = () => new Array(TOTAL_CELLS).fill(-1);

const SupervisedLearningPage: React.FC = () => {
  const [currentPattern, setCurrentPattern] = useState<number[]>(createEmptyGrid());
  const [memories, setMemories] = useState<MemoryRecord[]>(UKRAINIAN_ALPHABET);
  const [page, setPage] = useState(0);

  const [isDrawing, setIsDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState<number>(1);

  const [trainedLabels, setTrainedLabels] = useState<string[]>([]);
  const [networkOptions, setNetworkOptions] = useState<SupervisedLearning.NetworkOptions>({
    layerSizes: [50, 50],
    lr: 0.1,
    momentum: 0.8,
    activation: 'sigmoid',
    loss: 'cross-entropy',
    epochLimit: 5000,
    minError: 0.01,
  });

  const [showBanner, setShowBanner] = useState(false);
  const bannerTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    train,
    predict,
    trainingResult,
    predictionResult,
    isTraining,
    isPredicting,
    sessionId,
  } = useSupervisedLearning();

  const startDrawing = (index: number) => {
    setIsDrawing(true);
    const newMode = currentPattern[index] === 1 ? -1 : 1;
    setDrawMode(newMode);
    paintCell(index, newMode);

    if (showBanner) {
      setShowBanner(false);
      if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
    }
  };

  const paintCell = (index: number, mode: number) => {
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
  const clearGrid = () => setCurrentPattern(createEmptyGrid());

  const handleAddMemory = () => {
    const defaultLabel = `Клас ${memories.length + 1}`;
    setMemories((prev) => [...prev, { pattern: [...currentPattern], label: defaultLabel }]);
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
    setCurrentPattern([...pattern]);
  };

  const handleUpdateLabel = (index: number, newLabel: string) => {
    setMemories((prev) => {
      const copy = [...prev];
      copy[index].label = newLabel;
      return copy;
    });
  };

  const handleTrain = async () => {
    if (memories.length < 2) return;

    const uniqueLabels = Array.from(new Set(memories.map((m) => m.label.trim()).filter(Boolean)));
    if (uniqueLabels.length < 2) {
      alert('Потрібно щонайменше 2 різні класи для навчання.');
      return;
    }

    const features = memories.map((m) => m.pattern);
    const targets = memories.map((m) => {
      const arr = new Array(uniqueLabels.length).fill(0);
      const idx = uniqueLabels.indexOf(m.label.trim());
      if (idx !== -1) arr[idx] = 1;
      return arr;
    });

    setTrainedLabels(uniqueLabels);

    try {
      await train(features, targets, networkOptions);
    } catch (error: unknown) {
      console.error('Помилка під час навчання:', error);

      let errorMsg = 'Невідома помилка';

      if (error instanceof Error) {
        errorMsg = error.message;
      }

      type AxiosLikeError = { response?: { data?: { message?: string } } };

      const isAxiosError = (err: unknown): err is AxiosLikeError => {
        return typeof err === 'object' && err !== null && 'response' in err;
      };

      if (isAxiosError(error) && error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }

      alert(`Помилка бекенду під час навчання: ${errorMsg}\n\nПеревір Network у DevTools (F12) для деталей.`);
    }
  };

  const handlePredict = async () => {
    if (!sessionId) return;
    try {
      await predict(currentPattern);

      setShowBanner(true);

      if (bannerTimeoutRef.current) {
        clearTimeout(bannerTimeoutRef.current);
      }

      bannerTimeoutRef.current = setTimeout(() => {
        setShowBanner(false);
      }, 2000);
    } catch (error: unknown) {
      console.error('Помилка під час передбачення', error);
    }
  };

  const predictedIndex = Array.isArray(predictionResult) && predictionResult.length > 0
    ? predictionResult.map(Number).indexOf(Math.max(...predictionResult.map(Number)))
    : -1;

  const currentPredictedLabel = predictedIndex !== -1 ? trainedLabels[predictedIndex] : null;

  const currentConfidence = Array.isArray(predictionResult) && predictedIndex !== -1
    ? (Number(predictionResult[predictedIndex]) * 100).toFixed(1)
    : null;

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
          isProcessing={isTraining || isPredicting}
          onCellDown={startDrawing}
          onCellEnter={handleMouseEnter}
          onClear={clearGrid}
          predictedLabel={currentPredictedLabel}
          confidence={currentConfidence}
          showBanner={showBanner}
        />

        <ControlsPanel
          options={networkOptions}
          onOptionsChange={setNetworkOptions}
          isTraining={isTraining}
          isPredicting={isPredicting}
          hasTrainedModel={!!trainingResult}
          memoriesCount={memories.length}
          trainingStats={trainingResult}
          onTrain={handleTrain}
          onPredict={handlePredict}
          onAddMemory={handleAddMemory}
        >
          <PatternsPanel
            memories={memories}
            page={page}
            gridSize={GRID_SIZE}
            onPageChange={setPage}
            onRemoveMemory={handleRemoveMemory}
            onSelectMemory={handleSelectMemory}
            onUpdateLabel={handleUpdateLabel}
          />
        </ControlsPanel>
      </div>
    </div>
  );
};

export default SupervisedLearningPage;
