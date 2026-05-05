import React from 'react';
import styles from '../supervised-learning.module.scss';

export interface MemoryRecord {
  pattern: number[];
  label: string;
}

interface PatternsPanelProps {
  memories: MemoryRecord[];
  page: number;
  gridSize: number;
  onPageChange: (newPage: number) => void;
  onRemoveMemory: (index: number, e: React.MouseEvent) => void;
  onSelectMemory: (pattern: number[]) => void;
  onUpdateLabel: (index: number, newLabel: string) => void;
}

const ITEMS_PER_PAGE = 6;

export const PatternsPanel: React.FC<PatternsPanelProps> = ({
  memories,
  page,
  gridSize,
  onPageChange,
  onRemoveMemory,
  onSelectMemory,
  onUpdateLabel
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
      <div className={styles['patterns-header']}>Навчальна вибірка</div>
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
              <div key={globalIndex} className={styles['memory-item']}>
                <div
                  className={styles['thumbnail-wrapper']}
                  onClick={() => onSelectMemory(memory.pattern)}
                >
                  <button
                    className={styles['remove-btn']}
                    onClick={(e) => onRemoveMemory(globalIndex, e)}
                  >
                    ×
                  </button>
                  <div
                    className={styles['thumbnail']}
                    style={{
                      gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                      gridTemplateRows: `repeat(${gridSize}, 1fr)`,
                    }}
                  >
                    {memory.pattern.map((cell, i) => (
                      <div
                        key={i}
                        className={`${styles['thumb-cell']} ${
                          cell === 1 ? styles['active'] : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={memory.label}
                  onChange={(e) => onUpdateLabel(globalIndex, e.target.value)}
                  className={styles['target-input']}
                  placeholder="Назва класу"
                />
              </div>
            );
          })}
          {Array.from({ length: ITEMS_PER_PAGE - visibleMemories.length }).map(
            (_, idx) => (
              <div key={`empty-${idx}`} className={styles['memory-item']}>
                <div className={styles['empty-thumbnail']} />
              </div>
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
