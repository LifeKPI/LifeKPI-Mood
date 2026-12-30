import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertCircle, Circle } from 'lucide-react';
import type { Mood } from '../../types/mood';

interface MoodFactorsChartProps {
  moods: Mood[];
  settings?: any;
}

const MoodFactorsChart: React.FC<MoodFactorsChartProps> = ({ moods, settings }) => {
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
    .slice(0, 8); // Топ-8, компактный список

  const maxCount = Math.max(...sortedFactors.map(([, count]) => count));
  const totalCount = sortedFactors.reduce((sum, [, count]) => sum + count, 0);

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

  // Цвета для значков
  const chips = ['#A78BFA', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-50 dark:bg-purple-900/50 rounded-lg">
            <TrendingUp className="w-5 h-5 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Частые факторы</h3>
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {settings?.privacyMode && settings?.hideMood ? '••' : `${totalCount} всего`}
        </div>
      </div>

      {/* Chips with mini progress */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {sortedFactors.map(([factor, count], idx) => {
          const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
          const color = chips[idx % chips.length];
          const label = settings?.privacyMode && settings?.hideMood ? '••••••' : factor;
          const valueLabel = settings?.privacyMode && settings?.hideMood ? '••' : `${count}`;
          return (
            <div key={factor} className="rounded-lg border border-gray-200 dark:border-gray-700 p-2.5 bg-gray-50/60 dark:bg-gray-700/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: color }} />
                  <span className="text-sm text-gray-900 dark:text-white truncate max-w-[12rem]">{label}</span>
                </div>
                <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300">
                  {valueLabel}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-white dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${color} 0%, ${color}AA 100%)` }} />
              </div>
              <div className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">{settings?.privacyMode && settings?.hideMood ? '••%' : `${percent}%`}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MoodFactorsChart; 