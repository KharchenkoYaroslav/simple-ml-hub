import React from 'react';
import styles from '../continuous-hopfield.module.scss';

interface PatternsPanelProps {
  memories: number[][];
  page: number;
  gridSize: number;
  onPageChange: (newPage: number) => void;
  onRemoveMemory: (index: number, e: React.MouseEvent) => void;
  onSelectMemory: (pattern: number[]) => void;
}

const ITEMS_PER_PAGE = 6;

export const PatternsPanel: React.FC<PatternsPanelProps> = ({
  memories,
  page,
  gridSize,
  onPageChange,
  onRemoveMemory,
  onSelectMemory,
}) => {
  const totalPages = Math.ceil(memories.length / ITEMS_PER_PAGE);
  const visibleMemories = memories.slice(
    page * ITEMS_PER_PAGE,
    (page + 1) * ITEMS_PER_PAGE
  );

  const prevPage = () => onPageChange(Math.max(0, page - 1));
  const nextPage = () => onPageChange(Math.min(totalPages - 1, page + 1));

  return (
    <div className={styles['patterns-section']}>
      <div className={styles['patterns-header']}>Збережені образи</div>
      <div className={styles['patterns-carousel']}>
        <button
          className={styles['nav-arrow']}
          onClick={prevPage}
          disabled={page === 0}
        >
          {'<'}
        </button>

        <div className={styles['patterns-grid']}>
          {visibleMemories.map((memory, index) => {
            const globalIndex = page * ITEMS_PER_PAGE + index;
            return (
              <div
                key={globalIndex}
                className={styles['thumbnail-wrapper']}
                onClick={() => onSelectMemory(memory)}
              >
                <button
                  className={styles['remove-btn']}
                  onClick={(e) => onRemoveMemory(globalIndex, e)}
                >
                  ✕
                </button>
                <div
                  className={styles['thumbnail']}
                  style={{
                    gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                    gridTemplateRows: `repeat(${gridSize}, 1fr)`,
                  }}
                >
                  {memory.map((cell, i) => (
                    <div
                      key={i}
                      className={`${styles['thumb-cell']} ${
                        cell === 1 ? styles['active'] : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          {Array.from({ length: ITEMS_PER_PAGE - visibleMemories.length }).map(
            (_, idx) => (
              <div key={`empty-${idx}`} className={styles['empty-thumbnail']} />
            )
          )}
        </div>

        <button
          className={styles['nav-arrow']}
          onClick={nextPage}
          disabled={page >= totalPages - 1 || totalPages === 0}
        >
          {'>'}
        </button>
      </div>
    </div>
  );
};
