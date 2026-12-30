import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertCircle } from 'lucide-react';
import type { Mood } from '../../types/mood';

interface MoodRadarChartProps {
  moods: Mood[];
  settings?: any;
}

const MoodRadarChart: React.FC<MoodRadarChartProps> = ({ moods, settings }) => {
  const [animatedValues, setAnimatedValues] = useState<Record<string, number>>({});
  
  // Подсчитываем частоту факторов
  const factorCounts: Record<string, number> = {};
  
  moods.forEach((mood) => {
    if (mood.factors) {
      mood.factors.forEach((factor) => {
        factorCounts[factor] = (factorCounts[factor] || 0) + 1;
      });
    }
  });

  const sortedFactors = Object.entries(factorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6); // Показываем топ-6 факторов для радарной диаграммы

  const maxCount = Math.max(...sortedFactors.map(([, count]) => count));

  // Анимация значений
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValues(factorCounts);
    }, 300);
    return () => clearTimeout(timer);
  }, [factorCounts]);

  if (sortedFactors.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-purple-50 dark:bg-purple-900/50 rounded-lg">
            <TrendingUp className="w-5 h-5 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Частые факторы
          </h3>
        </div>

        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-center">
            Нет данных о факторах.
            <br />
            Добавьте записи с факторами влияния.
          </p>
        </div>
      </div>
    );
  }

  const getFactorColor = (index: number) => {
    const colors = [
      '#A78BFA', // purple-500
      '#3B82F6', // blue-500
      '#10B981', // emerald-500
      '#F59E0B', // amber-500
      '#EF4444', // red-500
      '#8B5CF6', // violet-500
    ];
    return colors[index % colors.length];
  };


  // Создаем точки для радарной диаграммы
  const createRadarPoints = (factorCount: number, index: number, totalFactors: number) => {
    const angle = (index * 2 * Math.PI) / totalFactors;
    const radius = (factorCount / maxCount) * 110; // Максимальный радиус 110px
    const x = 140 + radius * Math.cos(angle - Math.PI / 2); // Центрируем и поворачиваем
    const y = 140 + radius * Math.sin(angle - Math.PI / 2);
    return { x, y, angle };
  };

  // Создаем полигон для радарной диаграммы
  const createPolygonPath = () => {
    const points = sortedFactors.map(([, count], index) => {
      const { x, y } = createRadarPoints(count, index, sortedFactors.length);
      return `${x},${y}`;
    });
    return points.join(' ');
  };

  // Создаем точки для сетки
  const createGridCircles = () => {
    const circles = [];
    for (let i = 1; i <= 4; i++) {
      const radius = (i * 110) / 4;
      circles.push(
        <circle
          key={i}
          cx="140"
          cy="140"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-gray-200 dark:text-gray-700"
        />
      );
    }
    return circles;
  };

  // Создаем радиальные линии сетки
  const createRadialLines = () => {
    const lines = [];
    for (let i = 0; i < sortedFactors.length; i++) {
      const angle = (i * 2 * Math.PI) / sortedFactors.length;
      const x = 140 + 110 * Math.cos(angle - Math.PI / 2);
      const y = 140 + 110 * Math.sin(angle - Math.PI / 2);
      lines.push(
        <line
          key={i}
          x1="140"
          y1="140"
          x2={x}
          y2={y}
          stroke="currentColor"
          strokeWidth="1"
          className="text-gray-200 dark:text-gray-700"
        />
      );
    }
    return lines;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-purple-50 dark:bg-purple-900/50 rounded-lg">
          <TrendingUp className="w-5 h-5 text-purple-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Частые факторы
        </h3>
      </div>

      {/* Radar Chart */}
      <div className="flex flex-col items-center space-y-6">
        {/* SVG Radar Chart */}
        <div className="relative">
          <svg width="280" height="280" className="overflow-visible">
            {/* Grid Circles */}
            {createGridCircles()}
            
            {/* Radial Lines */}
            {createRadialLines()}
            
            {/* Data Polygon */}
            <polygon
              points={createPolygonPath()}
              fill="url(#radarGradient)"
              fillOpacity="0.3"
              stroke="#A78BFA"
              strokeWidth="2"
              className="transition-all duration-1000 ease-out"
              style={{
                strokeDasharray: '0',
                strokeDashoffset: '0',
                animation: 'radarDraw 1.5s ease-out forwards'
              }}
            />
            
            {/* Data Points */}
            {sortedFactors.map(([factor, count], index) => {
              const { x, y } = createRadarPoints(count, index, sortedFactors.length);
              const animatedCount = animatedValues[factor] || 0;
              const isAnimated = animatedCount > 0;
              
              return (
                <g key={factor}>
                  {/* Point Circle */}
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill={getFactorColor(index)}
                    className="transition-all duration-500 ease-out"
                    style={{
                      opacity: isAnimated ? 1 : 0,
                      transform: isAnimated ? 'scale(1)' : 'scale(0)',
                      transitionDelay: `${index * 100}ms`
                    }}
                  />
                  
                  {/* Point Label */}
                  <text
                    x={x}
                    y={y - 8}
                    textAnchor="middle"
                    className="text-xs font-semibold fill-gray-700 dark:fill-gray-300"
                    style={{
                      opacity: isAnimated ? 1 : 0,
                      transitionDelay: `${index * 100 + 200}ms`
                    }}
                  >
                    {settings?.privacyMode && settings?.hideMood ? '••' : count}
                  </text>
                </g>
              );
            })}
            
            {/* Gradient Definition */}
            <defs>
              <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.3" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-md">
          {sortedFactors.map(([factor, count], index) => {
            const animatedCount = animatedValues[factor] || 0;
            const isAnimated = animatedCount > 0;
            
            return (
              <div
                key={factor}
                className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                style={{
                  opacity: isAnimated ? 1 : 0,
                  transform: isAnimated ? 'translateY(0)' : 'translateY(10px)',
                  transitionDelay: `${index * 100 + 400}ms`
                }}
              >
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: getFactorColor(index) }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {settings?.privacyMode && settings?.hideMood ? '••••••' : factor}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {settings?.privacyMode && settings?.hideMood ? '••' : count} записей
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes radarDraw {
          0% {
            stroke-dasharray: 0 1000;
            stroke-dashoffset: 0;
          }
          100% {
            stroke-dasharray: 1000 0;
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default MoodRadarChart;
