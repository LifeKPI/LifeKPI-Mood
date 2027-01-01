import { Line } from 'react-chartjs-2';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMoodData } from '../../hooks/useMoodData';
import { useMoodDisplay } from './MoodDisplayContext';
import { moodEmojis, moodLabels, type MoodRating, moodFactors } from '../../types/mood';
import { useTheme } from '../../contexts/ThemeContext';
import MoodFactorsDisplay from './MoodFactorsDisplay';
import { useApp } from '../../contexts/AppContext';
import { useToasts } from '../../contexts/ToastContext';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type MoodAnalyticsProps = {
  settings?: any;
  onOpenForm?: () => void;
  moods?: any[];
};

function MoodAnalytics({ settings, onOpenForm, moods = [] }: MoodAnalyticsProps) {
  // Все хуки должны быть вызваны до любых условных возвратов
  const { t, language } = useLanguage();
  const { processedData, loading, error, refreshMoodData } = useMoodData();
  const { showEmoji } = useMoodDisplay();
  const { theme } = useTheme();
  const { addMood } = useApp();
  const { addToast } = useToasts();
  const { deviceType } = useDevice();
  const isMobile = deviceType === 'mobile';
  const [selectedRating, setSelectedRating] = useState<MoodRating | null>(null);
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [periodType, setPeriodType] = useState<'week' | 'month' | 'year'>('week');
  // Вспомогательная функция для вычисления начала недели (понедельник)
  const getStartOfWeek = (date: Date): Date => {
    const startOfWeek = new Date(date);
    const dayOfWeek = startOfWeek.getDay(); // 0 = воскресенье, 1 = понедельник, ..., 6 = суббота
    // Вычисляем количество дней до понедельника
    // Если день = 0 (воскресенье), то до понедельника 6 дней назад
    // Если день = 1 (понедельник), то 0 дней назад
    // Если день > 1, то (dayOfWeek - 1) дней назад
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
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Функции для работы с периодами (должны быть до условных возвратов)
  const getPeriodEnd = (start: Date, type: 'week' | 'month' | 'year'): Date => {
    const end = new Date(start);
    if (type === 'week') {
      end.setDate(start.getDate() + 6);
    } else if (type === 'month') {
      end.setMonth(start.getMonth() + 1);
      end.setDate(0); // Последний день месяца
    } else {
      // Год: последний день года
      end.setFullYear(start.getFullYear() + 1);
      end.setMonth(0);
      end.setDate(0); // Последний день декабря
    }
    end.setHours(23, 59, 59, 999);
    return end;
  };

  // Фильтрация данных по периоду (должна быть до условных возвратов)
  const { moodHistory, stats } = useMemo(() => {
    if (!moods || moods.length === 0) {
      return { moodHistory: [], stats: processedData?.stats || { averageMood: 0, currentStreak: 0, commonFactors: [], factorCounts: {} } };
    }

    // Убеждаемся, что для недели начало - понедельник
    const actualPeriodStart = periodType === 'week' ? getStartOfWeek(periodStart) : periodStart;
    const periodEnd = getPeriodEnd(actualPeriodStart, periodType);
    const startDateStr = actualPeriodStart.toISOString().split('T')[0];
    const endDateStr = periodEnd.toISOString().split('T')[0];

    // Фильтруем настроения по периоду
    const periodMoods = moods.filter((mood) => {
      const moodDateStr = typeof mood.date === 'string' ? mood.date.split('T')[0] : mood.date;
      return moodDateStr >= startDateStr && moodDateStr <= endDateStr;
    });

    if (periodMoods.length === 0) {
      return { 
        moodHistory: [], 
        stats: {
          averageMood: 0,
          currentStreak: 0,
          commonFactors: [],
          factorCounts: {}
        }
      };
    }

    // Создаем историю для графика (все дни периода, даже без записей)
    // Используем actualPeriodStart, который уже гарантирует начало недели с понедельника
    const daysInPeriod: Array<{ date: string; rating: number; time?: string }> = [];
    const currentDate = new Date(actualPeriodStart);
    const endDate = new Date(periodEnd);

    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      // Ищем настроение для этой даты
      const moodForDate = periodMoods.find((m) => {
        const moodDateStr = typeof m.date === 'string' ? m.date.split('T')[0] : m.date;
        return moodDateStr === dateStr;
      });
      daysInPeriod.push({
        date: dateStr,
        rating: moodForDate?.rating || 0,
        time: moodForDate?.time // Добавляем время, если оно есть
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Подсчет факторов для отфильтрованного периода
    const periodFactorCounts: Record<string, number> = {};
    periodMoods.forEach((mood) => {
      if (mood.factors && Array.isArray(mood.factors)) {
        mood.factors.forEach((factor) => {
          periodFactorCounts[factor] = (periodFactorCounts[factor] || 0) + 1;
        });
      }
    });

    const periodCommonFactors = Object.entries(periodFactorCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([factor]) => factor);

    const moodsWithRating = periodMoods.filter((m) => m.rating > 0);
    const averageMood = moodsWithRating.length > 0
      ? moodsWithRating.reduce((sum, mood) => sum + mood.rating, 0) / moodsWithRating.length
      : 0;

    return {
      moodHistory: daysInPeriod,
      stats: {
        averageMood,
        currentStreak: processedData?.stats.currentStreak || 0,
        commonFactors: periodCommonFactors,
        factorCounts: periodFactorCounts
      }
    };
  }, [moods, periodStart, periodType, processedData?.stats.currentStreak]);

  // Функция для получения правильной даты
  const getDateForMood = (): string => {
    const today = new Date();
    const hasMoodToday = moods.some((mood) => {
      const moodDate = new Date(mood.date);
      return (
        moodDate.getDate() === today.getDate() &&
        moodDate.getMonth() === today.getMonth() &&
        moodDate.getFullYear() === today.getFullYear()
      );
    });

    if (hasMoodToday) {
      // Если есть запись на сегодня - используем дату на следующий день
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    } else {
      // Если нет записи на сегодня - используем сегодняшнюю дату
      return today.toISOString().split('T')[0];
    }
  };

  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Топ-5 популярных факторов с эмодзи
  const factorEmojis: Record<string, string> = {
    'Хобби': '🎨',
    'Работа': '💼',
    'Семья': '👨‍👩‍👧‍👦',
    'Здоровье': '💚',
    'Спорт': '💪',
  };
  
  const topFactors = moodFactors.slice(0, 5);
  const quickFactorKeys: Record<string, string> = { 'Хобби': 'hobby', 'Работа': 'work', 'Семья': 'family', 'Здоровье': 'health', 'Спорт': 'sport' };
  const moodLabelKeys = ['veryBad', 'bad', 'normal', 'good', 'excellent'];

  // Теперь можно делать условные возвраты после всех хуков
  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-lg text-xs text-red-600 dark:text-red-400">
        Произошла ошибка при загрузке данных о настроении
      </div>
    );
  }

  const handleQuickMood = (rating: MoodRating) => {
    setSelectedRating(rating);
    setSelectedFactors([]);
  };

  const handleFactorToggle = (factor: string) => {
    if (!selectedRating) return;
    
    const newFactors = selectedFactors.includes(factor) 
      ? selectedFactors.filter(f => f !== factor)
      : [...selectedFactors, factor];
    
    setSelectedFactors(newFactors);
    setIsSaving(true);
    setShowSuccess(false);
    
    // Очищаем предыдущий таймер
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Сохраняем через 2 секунды бездействия
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await addMood({
          rating: selectedRating,
          note: "",
          factors: newFactors,
          date: getDateForMood(),
        });
        setIsSaving(false);
        setShowSuccess(true);
        
        // Обновляем данные для графика
        await refreshMoodData();
        
        // Через 1.5 секунды показываем график с плавной анимацией
        setTimeout(() => {
          setShowChart(true);
          setTimeout(() => {
            setSelectedRating(null);
            setSelectedFactors([]);
            setShowSuccess(false);
          }, 500);
        }, 1500);
      } catch (error) {
        setIsSaving(false);
        addToast("error", "Ошибка при сохранении настроения");
      }
    }, 2000);
  };

  const handleSaveMood = async () => {
    if (!selectedRating) return;
    
    try {
      await addMood({
        rating: selectedRating,
        note: "",
        factors: selectedFactors,
        date: getDateForMood(),
      });
      addToast("success", t('widgets.mood.analytics.moodSaved'));
      setSelectedRating(null);
      setSelectedFactors([]);
    } catch (error) {
      addToast("error", "Ошибка при сохранении настроения");
    }
  };

  if (!processedData || !processedData.moodHistory) {
    return (
      <div className="p-2 sm:p-3">
        <div className="flex min-h-[260px] flex-col items-center justify-center py-8 sm:py-12">
          {!selectedRating ? (
            <>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {t('widgets.mood.analytics.readyToTrack')}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 text-center">
                {t('widgets.mood.analytics.selectMoodNow')}
              </p>
              
              {/* Быстрый выбор настроения через эмодзи */}
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                {([1, 2, 3, 4, 5] as MoodRating[]).map((rating) => (
                  <button
                    key={rating}
                    onClick={() => handleQuickMood(rating)}
                    className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-2xl rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110 active:scale-95 border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600"
                    title={t(`widgets.moodStats.moodLabels.${moodLabelKeys[rating - 1]}`)}
                    aria-label={t(`widgets.moodStats.moodLabels.${moodLabelKeys[rating - 1]}`)}
                  >
                    {moodEmojis[rating]}
                  </button>
                ))}
        </div>

              {/* Кнопка для открытия полной формы */}
              {onOpenForm && (
                <button
                  id="tutorial-add-mood-button"
                  onClick={onOpenForm}
                  className="lifekpi-create-action relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white disabled:opacity-50"
                  style={{ zIndex: 1 }}
                >
                  <span className="relative z-[1]">{t('widgets.moodStats.addMood.title')}</span>
                </button>
              )}
            </>
          ) : (
            <>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {t('widgets.mood.analytics.whatInfluenced')}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 text-center">
                {t('widgets.mood.analytics.selectFactors')}
              </p>
              
              {/* Сообщение об успехе */}
              {showSuccess && (
                <div className="mb-2 sm:mb-3 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-600 dark:text-green-400" />
                    <span className="text-[10px] sm:text-xs font-medium text-green-700 dark:text-green-300">
                      {t('widgets.mood.analytics.moodSavedSuccess')}
                    </span>
                  </div>
                </div>
              )}
              
              {/* Выбор факторов */}
              <div className="mb-2 flex w-full max-w-md flex-wrap items-stretch justify-center gap-2 sm:mb-3">
                {topFactors.map((factor) => {
                  const isSelected = selectedFactors.includes(factor);
                  return (
                    <button
                      key={factor}
                      onClick={() => handleFactorToggle(factor)}
                      className={`flex min-h-[64px] w-[100px] max-w-full flex-col items-center justify-center rounded-lg border px-1.5 py-1.5 text-center font-medium transition-colors duration-200 active:scale-95 ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300'
                          : 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600 text-gray-700 dark:text-gray-300'
                      }`}
                      title={t(`widgets.moodStats.factors.${quickFactorKeys[factor]}`)}
                      aria-label={t(`widgets.moodStats.factors.${quickFactorKeys[factor]}`)}
                    >
                      <span className="text-lg sm:text-xl mb-0.5">{factorEmojis[factor] || '•'}</span>
                      <span className="max-w-full break-words text-[15px] leading-tight [overflow-wrap:anywhere]">{t(`widgets.moodStats.factors.${quickFactorKeys[factor]}`)}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const isDark = theme === 'dark';

  // Навигация по периодам
  const handlePreviousPeriod = () => {
    setPeriodStart((prev) => {
      const newStart = new Date(prev);
      if (periodType === 'week') {
        newStart.setDate(prev.getDate() - 7);
        // Убеждаемся, что начало недели - понедельник
        return getStartOfWeek(newStart);
      } else {
        newStart.setMonth(prev.getMonth() - 1);
      }
      return newStart;
    });
  };

  const handleNextPeriod = () => {
    setPeriodStart((prev) => {
      const newStart = new Date(prev);
      if (periodType === 'week') {
        newStart.setDate(prev.getDate() + 7);
        // Убеждаемся, что начало недели - понедельник
        return getStartOfWeek(newStart);
      } else {
        newStart.setMonth(prev.getMonth() + 1);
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

  // Форматирование периода для отображения
  const getPeriodLabel = (): string => {
    // Убеждаемся, что для недели начало - понедельник
    const actualPeriodStart = periodType === 'week' ? getStartOfWeek(periodStart) : periodStart;
    const periodEnd = getPeriodEnd(actualPeriodStart, periodType);
    const locale = language === 'ru' ? 'ru-RU' : 'en-US';
    if (periodType === 'week') {
      return `${actualPeriodStart.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${periodEnd.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`;
    } else {
      return periodStart.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    }
  };

  // Функция для получения цвета рейтинга
  const getRatingColor = (rating: number): string => {
    switch (rating) {
      case 5: return '#22c55e'; // green-500 - Отлично
      case 4: return '#3b82f6'; // blue-500 - Хорошо
      case 3: return '#eab308'; // yellow-500 - Нормально
      case 2: return '#f97316'; // orange-500 - Плохо
      case 1: return '#ef4444'; // red-500 - Очень плохо
      default: return '#3b82f6';
    }
  };

  // Chart data
  const locale = language === 'ru' ? 'ru-RU' : 'en-US';
  
  // Для месячного периода группируем данные по неделям
  const getChartData = () => {
    if (periodType === 'month') {
      // Группируем дни по неделям
      const weeksMap = new Map<number, { weekNumber: number; ratings: number[]; dates: string[] }>();
      
      // Находим первый понедельник месяца или начала периода
      const firstDayOfPeriod = new Date(periodStart);
      const firstDayOfWeek = firstDayOfPeriod.getDay();
      const daysToMonday = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
      const firstMonday = new Date(firstDayOfPeriod);
      firstMonday.setDate(firstDayOfPeriod.getDate() - daysToMonday);
      firstMonday.setHours(0, 0, 0, 0);
      
      moodHistory.forEach((day) => {
        const dayDate = new Date(day.date);
        dayDate.setHours(0, 0, 0, 0);
        
        // Вычисляем номер недели от первого понедельника
        const daysDiff = Math.floor((dayDate.getTime() - firstMonday.getTime()) / (24 * 60 * 60 * 1000));
        const weekNumber = Math.floor(daysDiff / 7) + 1;
        
        if (!weeksMap.has(weekNumber)) {
          weeksMap.set(weekNumber, { weekNumber, ratings: [], dates: [] });
        }
        
        const week = weeksMap.get(weekNumber)!;
        if (day.rating > 0) {
          week.ratings.push(day.rating);
        }
        week.dates.push(day.date);
      });
      
      // Преобразуем Map в отсортированный массив
      const weeks = Array.from(weeksMap.values()).sort((a, b) => a.weekNumber - b.weekNumber);
      
      // Формируем labels и data для графика
      const labels = weeks.map((week, index) => {
        if (language === 'ru') {
          return `${index + 1} неделя`;
        } else {
          return `Week ${index + 1}`;
        }
      });
      
      const data = weeks.map((week) => {
        if (week.ratings.length === 0) return 0;
        const average = week.ratings.reduce((sum, r) => sum + r, 0) / week.ratings.length;
        return Math.round(average * 10) / 10; // Округляем до 1 знака после запятой
      });
      
      return {
        labels,
        data: settings?.privacyMode && settings?.hideMood 
          ? data.map(() => 3)
          : data,
        weekData: weeks, // Сохраняем для tooltip
      };
    } else {
      if (periodType === 'year') {
        // Для года показываем все 12 месяцев и агрегируем по месяцам
        const months = Array.from({ length: 12 }, (_, index) => {
          const date = new Date(periodStart.getFullYear(), index, 1);
          return date.toLocaleDateString(locale, { month: 'short' });
        });

        const monthlyRatings: number[][] = Array.from({ length: 12 }, () => []);
        moodHistory.forEach((day) => {
          const dayDate = new Date(day.date);
          const monthIndex = dayDate.getMonth();
          if (day.rating > 0) {
            monthlyRatings[monthIndex].push(day.rating);
          }
        });

        const data = monthlyRatings.map((ratings) => {
          if (ratings.length === 0) return 0;
          const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
          return Math.round(average * 10) / 10;
        });

        return {
          labels: months,
          data: settings?.privacyMode && settings?.hideMood
            ? data.map(() => 3)
            : data,
          weekData: null,
        };
      }

      // Для недели показываем дни недели
      return {
        labels: moodHistory.map((day) =>
          new Date(day.date).toLocaleDateString(locale, { weekday: 'short' })
        ),
        data: settings?.privacyMode && settings?.hideMood 
          ? moodHistory.map(() => 3)
          : moodHistory.map((day) => day.rating),
        weekData: null,
      };
    }
  };
  
  const chartDataConfig = getChartData();
  
  const chartData = {
    labels: chartDataConfig.labels,
    datasets: [
      {
        label: t('widgets.mood.analytics.moodLabel'),
        data: chartDataConfig.data,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        spanGaps: true,
        pointRadius: 4,
        pointBackgroundColor: '#3B82F6',
        pointBorderColor: '#3B82F6',
      },
    ],
  };
  
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 500, // Быстрая анимация графика
      easing: 'easeOutCubic' as const,
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        titleColor: '#111827',
        bodyColor: '#111827',
        backgroundColor: '#ffffff',
        borderColor: '#d1d5db',
        borderWidth: 1,
        callbacks: {
          title: (items: any[]) => {
            const index = items && items.length > 0 ? items[0].dataIndex : undefined;
            if (index === undefined) return '';
            
            if (periodType === 'month' && chartDataConfig.weekData) {
              const week = chartDataConfig.weekData[index];
              if (!week || week.dates.length === 0) return '';
              
              const firstDate = new Date(week.dates[0]);
              const lastDate = new Date(week.dates[week.dates.length - 1]);
              const locale = language === 'ru' ? 'ru-RU' : 'en-US';
              
              if (language === 'ru') {
                return `${index + 1} неделя (${firstDate.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${lastDate.toLocaleDateString(locale, { day: 'numeric', month: 'short' })})`;
              } else {
                return `Week ${index + 1} (${firstDate.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${lastDate.toLocaleDateString(locale, { day: 'numeric', month: 'short' })})`;
              }
            } else {
              const day = moodHistory[index];
              if (!day) return '';
              const date = new Date(day.date);
              const locale = language === 'ru' ? 'ru-RU' : 'en-US';
              const dateStr = date.toLocaleDateString(locale, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              });
              
              return dateStr;
            }
          },
          afterBody: (items: any[]) => {
            if (periodType === 'month') {
              // Для месячного периода не показываем время
              return '';
            }
            
            const index = items && items.length > 0 ? items[0].dataIndex : undefined;
            if (index === undefined) return '';
            const day = moodHistory[index];
            if (!day || !day.time || day.time.trim() === '') return '';
            
            return `${t('widgets.mood.analytics.timeLabel')} ${day.time}`;
          },
          label: (context: any) => {
            const value = context.raw;
            return showEmoji ? getMoodLabelEmoji(value) : getMoodLabelNumber(value);
          },
        },
      },
    },
    scales: {
      y: {
        min: 1,
        max: 5,
        ticks: {
          stepSize: 1,
          callback: (value: string | number) => {
            const numValue = typeof value === 'string' ? parseFloat(value) : value;
            return showEmoji ? getMoodLabelEmoji(numValue) : getMoodLabelNumber(numValue);
          },
          color: isDark ? '#9ca3af' : '#6B7280',
        },
        grid: {
          color: isDark ? 'rgba(156, 163, 175, 0.1)' : 'rgba(156, 163, 175, 0.1)',
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: isDark ? '#9ca3af' : '#6B7280', // gray-400 в темной теме, gray-500 в светлой
        }
      },
    },
  } as const;

  function getMoodLabelEmoji(value: number): string {
    switch (value) {
      case 1:
        return t('widgets.mood.analytics.moodLabelsEmoji.veryBad');
      case 2:
        return t('widgets.mood.analytics.moodLabelsEmoji.bad');
      case 3:
        return t('widgets.mood.analytics.moodLabelsEmoji.normal');
      case 4:
        return t('widgets.mood.analytics.moodLabelsEmoji.good');
      case 5:
        return t('widgets.mood.analytics.moodLabelsEmoji.excellent');
      default:
        return '';
    }
  }
  function getMoodLabelNumber(value: number): string {
    switch (value) {
      case 1:
        return t('widgets.mood.analytics.moodLabelsNumber.veryBad');
      case 2:
        return t('widgets.mood.analytics.moodLabelsNumber.bad');
      case 3:
        return t('widgets.mood.analytics.moodLabelsNumber.normal');
      case 4:
        return t('widgets.mood.analytics.moodLabelsNumber.good');
      case 5:
        return t('widgets.mood.analytics.moodLabelsNumber.excellent');
      default:
        return '';
    }
  }

  // Если график должен быть показан, используем плавную анимацию
  const shouldShowChart = processedData && processedData.moodHistory && (showChart || !selectedRating);

  return (
    <div className="p-2 sm:p-3">
      <AnimatePresence mode="wait">
        {shouldShowChart ? (
          <motion.div
            key="chart"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="mb-2 sm:mb-3">
              {isMobile ? (
                // Мобильная версия: все на одной линии
                <div className="flex items-center justify-between gap-2">
                  {/* Переключатель даты */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={handlePreviousPeriod}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      aria-label={t('widgets.mood.analytics.previousPeriod')}
                    >
                      <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium whitespace-nowrap">
                      {getPeriodLabel()}
                    </span>
                    <button
                      onClick={handleNextPeriod}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      aria-label={t('widgets.mood.analytics.nextPeriod')}
                      disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
                    >
                      <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
                    </button>
                  </div>
                  
                  {/* Заголовок */}
                  <h3 className="text-xs font-semibold text-gray-900 dark:text-white text-center flex-1 min-w-0">
                    {t('widgets.mood.analytics.title')}
                  </h3>
                  
                  {/* Кнопки переключения периода */}
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                      onClick={() => handlePeriodTypeChange('week')}
                      className={`px-1 py-0.5 text-[9px] font-medium transition-colors ${
                        periodType === 'week'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {language === 'ru' ? '1Н' : '1W'}
                    </button>
                    <button
                      onClick={() => handlePeriodTypeChange('month')}
                      className={`px-1 py-0.5 text-[9px] font-medium transition-colors ${
                        periodType === 'month'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {language === 'ru' ? '1М' : '1M'}
                    </button>
                    <button
                      onClick={() => handlePeriodTypeChange('year')}
                      className={`px-1 py-0.5 text-[9px] font-medium transition-colors ${
                        periodType === 'year'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {language === 'ru' ? '1Г' : '1Y'}
                    </button>
                  </div>
                </div>
              ) : (
                // Десктопная версия: горизонтальное расположение
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 flex-1">
                    <button
                      onClick={handlePreviousPeriod}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      aria-label={t('widgets.mood.analytics.previousPeriod')}
                    >
                      <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                      {getPeriodLabel()}
                    </span>
                    <button
                      onClick={handleNextPeriod}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      aria-label={t('widgets.mood.analytics.nextPeriod')}
                      disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
                    >
                      <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1">
                    {t('widgets.mood.analytics.title')}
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
                      {language === 'ru' ? '1Н' : '1W'}
                    </button>
                    <button
                      onClick={() => handlePeriodTypeChange('month')}
                      className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                        periodType === 'month'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                    >
                      {language === 'ru' ? '1М' : '1M'}
                    </button>
                    <button
                      onClick={() => handlePeriodTypeChange('year')}
                      className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                        periodType === 'year'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                    >
                      {language === 'ru' ? '1Г' : '1Y'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="h-48 sm:h-56 mt-2 sm:mt-3">
        <Line data={chartData} options={options} />
      </div>

      {stats.commonFactors.length > 0 && (
              <div className="mt-2 sm:mt-3">
                <h4 className="text-[10px] font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            {t('widgets.mood.analytics.frequentFactors')}
          </h4>
          {settings?.privacyMode && settings?.hideMood ? (
                  <div className="text-center py-2 sm:py-2.5">
                    <div className="text-gray-500 dark:text-gray-400 text-xs">••••••••••••</div>
            </div>
          ) : (
            <MoodFactorsDisplay
                    factors={stats.commonFactors.slice(0, 5)}
              showRemoveButtons={false}
            />
          )}
        </div>
      )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default MoodAnalytics;
