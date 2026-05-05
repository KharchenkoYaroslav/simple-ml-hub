import React, { useRef } from 'react';
import type { Tsp } from '@simple-ml-hub/shared-types'; // Або шлях до твого lib/types.ts
import styles from '../tsp.module.scss';

interface CityMapProps {
  points: Tsp.Point[];
  routes?: Tsp.Route[];
  bestRoute?: Tsp.Route;
  onAddPoint: (x: number, y: number) => void;
  width?: number;
  height?: number;
}

export const CityMap = ({
  points,
  routes = [],
  bestRoute,
  onAddPoint,
  width = 800,
  height = 600,
}: CityMapProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const CTM = svg.getScreenCTM();
    if (!CTM) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;

    const svgP = pt.matrixTransform(CTM.inverse());

    onAddPoint(Math.round(svgP.x), Math.round(svgP.y));
  };

  const getPathData = (points: Tsp.Point[], path: number[]): string => {
    if (path.length === 0) return '';
    const startPoint = points.find((p) => p.id === path[0]);
    if (!startPoint) return '';

    let d = `M ${startPoint.x} ${startPoint.y}`;
    for (let i = 1; i < path.length; i++) {
      const point = points.find((p) => p.id === path[i]);
      if (point) d += ` L ${point.x} ${point.y}`;
    }
    return d + ` L ${startPoint.x} ${startPoint.y}`;
  };

  return (
    <div className={styles['main-area']}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        onClick={handleClick}
        className={styles['city-map']}
        preserveAspectRatio="xMidYMid meet"
      >
        {routes.map((route, idx) => (
          <path key={`route-${idx}`} d={getPathData(points, route.path)} fill="none" stroke="#ccc" strokeWidth="1" opacity="0.5" />
        ))}
        {bestRoute && (
          <path d={getPathData(points, bestRoute.path)} fill="none" stroke="#ff5722" strokeWidth="2" />
        )}
        {points.map((point) => (
          <circle key={`point-${point.id}`} cx={point.x} cy={point.y} r="6" fill="var(--color-accent)" />
        ))}
      </svg>
      <div className={styles['map-controls']}>
        <div>{points.length} точок додано</div>
      </div>
    </div>
  );
};
