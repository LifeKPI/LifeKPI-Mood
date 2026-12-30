import React, { useState, useMemo } from 'react';
import type { Mood } from '../../types/mood';
import { moodEmojis, moodLabels } from '../../types/mood';
import { useMoodDisplay } from './MoodDisplayContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/LanguageContext';

interface MoodDistributionChartProps {
  moods: Mood[];
  settings?: any;
}

const MoodDistributionChart: React.FC<MoodDistributionChartProps> = ({ moods, settings }) => {
  const { showEmoji } = useMoodDisplay();
  const { deviceType } = useDevice();
  const { t, language } = useLanguage();
  const isMobile = deviceType === 'mobile';

  // Состояния для навигации по периодам
  const [periodType, setPeriodType] = useState<'week' | 'month' | 'year'>('week');
  
  const getStartOfWeek = (date: Date): Date => {
    const startOfWeek = new Date(date);
    const dayOfWeek = startOfWeek.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startOfWeek.setDate(startOfWeek.getDate() - daysToMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setMinutes(0, 0, 0);
    return startOfWeek;
  };

  const [periodStart, setPeriodStart] = useState<Date>(() => {
    const today = new Date();
    return getStartOfWeek(today);
  });

  const getPeriodEnd = (start: Date, type: 'week' | 'month' | 'year'): Date => {
    const end = new Date(start);
    if (type === 'week') {
      end.setDate(start.getDate() + 6);
    } else if (type === 'month') {
      end.setMonth(start.getMonth() + 1);
      end.setDate(0);
    } else {
      // Год: последний день года
      end.setFullYear(start.getFullYear() + 1);
      end.setMonth(0);
      end.setDate(0); // Последний день декабря
    }
    end.setHours(23, 59, 59, 999);
    return end;
  };

  const handlePreviousPeriod = () => {
    setPeriodStart((prev) => {
      const newStart = new Date(prev);
      if (periodType === 'week') {
        newStart.setDate(prev.getDate() - 7);
        return getStartOfWeek(newStart);
      } else if (periodType === 'month') {
        newStart.setMonth(prev.getMonth() - 1);
      } else {
        newStart.setFullYear(prev.getFullYear() - 1);
      }
      return newStart;
    });
  };

  const handleNextPeriod = () => {
    setPeriodStart((prev) => {
      const newStart = new Date(prev);
      if (periodType === 'week') {
        newStart.setDate(prev.getDate() + 7);
        return getStartOfWeek(newStart);
      } else if (periodType === 'month') {
        newStart.setMonth(prev.getMonth() + 1);
      } else {
        newStart.setFullYear(prev.getFullYear() + 1);
      }
      return newStart;
    });
  };

  const handlePeriodTypeChange = (type: 'week' | 'month' | 'year') => {
    setPeriodType(type);
    const today = new Date();
    if (type === 'week') {
      setPeriodStart(getStartOfWeek(today));
    } else if (type === 'month') {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      setPeriodStart(startOfMonth);
    } else {
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      setPeriodStart(startOfYear);
    }
  };

  const getPeriodLabel = (): string => {
    const actualPeriodStart = periodType === 'week' ? getStartOfWeek(periodStart) : periodStart;
    const periodEnd = getPeriodEnd(actualPeriodStart, periodType);
    const locale = language === 'en' ? 'en-US' : 'ru-RU';
    if (periodType === 'week') {
      return `${actualPeriodStart.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${periodEnd.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`;
    } else if (periodType === 'month') {
      return periodStart.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    } else {
      return periodStart.toLocaleDateString(locale, { year: 'numeric' });
    }
  };

  const getMoodLabel = (rating: 1 | 2 | 3 | 4 | 5): string => {
    switch (rating) {
      case 1:
        return t('widgets.moodStats.moodLabels.veryBad');
      case 2:
        return t('widgets.moodStats.moodLabels.bad');
      case 3:
        return t('widgets.moodStats.moodLabels.normal');
      case 4:
        return t('widgets.moodStats.moodLabels.good');
      case 5:
        return t('widgets.moodStats.moodLabels.excellent');
      default:
        return t('widgets.moodStats.moodLabels.unknown');
    }
  };

  // Фильтрация настроений по периоду
  const filteredMoods = useMemo(() => {
    if (!moods?.length) return [];
    const actualPeriodStart = periodType === 'week' ? getStartOfWeek(periodStart) : periodStart;
    const periodEnd = getPeriodEnd(actualPeriodStart, periodType);
    const startDateStr = actualPeriodStart.toISOString().split('T')[0];
    const endDateStr = periodEnd.toISOString().split('T')[0];

    return moods.filter((mood) => {
      const moodDateStr = typeof mood.date === 'string' ? mood.date.split('T')[0] : mood.date;
      return moodDateStr >= startDateStr && moodDateStr <= endDateStr;
    });
  }, [moods, periodStart, periodType]);
  
  const getRatingColor = (rating: 1 | 2 | 3 | 4 | 5): string => {
    switch (rating) {
      case 5: return 'text-green-600 dark:text-green-400'; // Отлично - зеленый
      case 4: return 'text-blue-500 dark:text-blue-400';    // Хорошо - синий
      case 3: return 'text-yellow-600 dark:text-yellow-400'; // Нормально - желтый
      case 2: return 'text-orange-600 dark:text-orange-400'; // Плохо - оранжевый
      case 1: return 'text-red-600 dark:text-red-400';     // Очень плохо - красный
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  // Calculate mood distribution
  const ratingCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  
  filteredMoods.forEach((mood) => {
    const rating = Math.round(mood.rating as number);
    if (ratingCounts[rating] !== undefined) {
      ratingCounts[rating] += 1;
    }
  });

  const total = filteredMoods.length || 1;
  // Порядок: Отлично (5), Хорошо (4), Нормально (3), Плохо (2), Очень плохо (1)
  const values = settings?.privacyMode && settings?.hideMood 
    ? [0, 0, total, 0, 0]
    : [ratingCounts[5], ratingCounts[4], ratingCounts[3], ratingCounts[2], ratingCounts[1]];

  if (total === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-2 sm:p-3">
        {/* Заголовок с навигацией по периодам */}
        {isMobile ? (
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={handlePreviousPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.moodStats.distribution.previousPeriod')}
              >
                <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
              </button>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium whitespace-nowrap">
                {getPeriodLabel()}
              </span>
              <button
                onClick={handleNextPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.moodStats.distribution.nextPeriod')}
                disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
              >
                <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
              </button>
            </div>
            
            <h3 className="text-xs font-semibold text-gray-900 dark:text-white text-center flex-1 min-w-0">
              {t('widgets.moodStats.distribution.title')}
            </h3>
            
            <div className="flex items-center gap-0.5 flex-shrink-0">
              <button
                onClick={() => handlePeriodTypeChange('week')}
                className={`px-1 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'week'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {t('widgets.moodStats.distribution.periodWeek')}
              </button>
              <button
                onClick={() => handlePeriodTypeChange('month')}
                className={`px-1 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'month'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {t('widgets.moodStats.distribution.periodMonth')}
              </button>
              <button
                onClick={() => handlePeriodTypeChange('year')}
                className={`px-1 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'year'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {t('widgets.moodStats.distribution.periodYear')}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="flex items-center gap-1.5 flex-1">
              <button
                onClick={handlePreviousPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.moodStats.distribution.previousPeriod')}
              >
                <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
              </button>
              <span className="text-xs leading-4 text-gray-600 dark:text-gray-400 font-medium">
                {getPeriodLabel()}
              </span>
              <button
                onClick={handleNextPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.moodStats.distribution.nextPeriod')}
                disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
              >
                <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
              </button>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1">
              {t('widgets.moodStats.distribution.title')}
            </h3>
            <div className="flex items-center gap-1 flex-1 justify-end">
              <button
                onClick={() => handlePeriodTypeChange('week')}
                className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'week'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                1Н
              </button>
              <button
                onClick={() => handlePeriodTypeChange('month')}
                className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'month'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                1М
              </button>
              <button
                onClick={() => handlePeriodTypeChange('year')}
                className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'year'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                1Г
              </button>
            </div>
          </div>
        )}
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">
          {t('widgets.moodStats.distribution.noRecords')}
        </p>
      </div>
    );
  }

  // Цвета в порядке: Отлично (зеленый), Хорошо (синий), Нормально (желтый), Плохо (оранжевый), Очень плохо (красный)
  const colors = [
    'bg-green-500',  // Отлично
    'bg-blue-500',   // Хорошо
    'bg-blue-400',   // Нормально
    'bg-amber-500',  // Плохо
    'bg-red-500',    // Очень плохо
  ];
  
  // Рейтинги в обратном порядке для отображения
  const ratings: (1 | 2 | 3 | 4 | 5)[] = [5, 4, 3, 2, 1];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-2 sm:p-3">
      {/* Заголовок с навигацией по периодам */}
      {isMobile ? (
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={handlePreviousPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Предыдущий период"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
            </button>
            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium whitespace-nowrap">
              {getPeriodLabel()}
            </span>
            <button
              onClick={handleNextPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Следующий период"
              disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
            >
              <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
            </button>
          </div>
          
          <h3 className="text-xs font-semibold text-gray-900 dark:text-white text-center flex-1 min-w-0">
            Распределение эмоций
          </h3>
          
          <div className="flex items-center gap-0.5 flex-shrink-0">
            <button
              onClick={() => handlePeriodTypeChange('week')}
              className={`px-1 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'week'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              1Н
            </button>
            <button
              onClick={() => handlePeriodTypeChange('month')}
              className={`px-1 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'month'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              1М
            </button>
            <button
              onClick={() => handlePeriodTypeChange('year')}
              className={`px-1 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'year'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              1Г
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-1.5 flex-1">
            <button
              onClick={handlePreviousPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={t('widgets.moodStats.distribution.previousPeriod')}
            >
              <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
            </button>
            <span className="text-sm leading-5 text-gray-600 dark:text-gray-400 font-medium">
              {getPeriodLabel()}
            </span>
            <button
              onClick={handleNextPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={t('widgets.moodStats.distribution.nextPeriod')}
              disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
            >
              <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
            </button>
          </div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1">
              {t('widgets.moodStats.distribution.title')}
            </h3>
          <div className="flex items-center gap-1 flex-1 justify-end">
            <button
              onClick={() => handlePeriodTypeChange('week')}
              className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'week'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {t('widgets.moodStats.distribution.periodWeek')}
            </button>
            <button
              onClick={() => handlePeriodTypeChange('month')}
              className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'month'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {t('widgets.moodStats.distribution.periodMonth')}
            </button>
            <button
              onClick={() => handlePeriodTypeChange('year')}
              className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'year'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {t('widgets.moodStats.distribution.periodYear')}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {values.map((value, index) => {
          const percentage = ((value / total) * 100).toFixed(0);
          const rating = ratings[index];
          
          return (
            <div key={index} className="flex items-center gap-2">
              <span className={`text-base w-5 ${!showEmoji && !settings?.privacyMode ? getRatingColor(rating) : ''}`}>
                {settings?.privacyMode && settings?.hideMood 
                  ? '•' 
                  : showEmoji 
                    ? moodEmojis[rating] 
                    : rating.toString()}
                  </span>
              <span className="text-xs text-gray-700 dark:text-gray-300 flex-1 min-w-0">
                {settings?.privacyMode && settings?.hideMood ? '•••' : getMoodLabel(rating)}
                </span>
              <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                  className={`h-full ${colors[index]}`}
                    style={{ width: `${percentage}%` }}
                  />
              </div>
              <span className="text-xs font-medium text-gray-900 dark:text-white w-8 text-right">
                {settings?.privacyMode && settings?.hideMood ? '•' : `${percentage}%`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MoodDistributionChart;
