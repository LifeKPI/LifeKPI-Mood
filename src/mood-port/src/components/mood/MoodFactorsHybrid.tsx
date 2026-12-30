import { useMemo, useEffect, useRef, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Mood, MoodRating } from '../../types/mood';
import { useTheme } from '../../contexts/ThemeContext';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/LanguageContext';

ChartJS.register(ArcElement, Tooltip, Legend);

type MoodFactorsHybridProps = {
  moods: Mood[];
  settings?: any;
};

type FactorStats = {
  factor: string;
  count: number;
  percent: number;
  correlationScore: number;
};

export default function MoodFactorsHybrid({ moods, settings }: MoodFactorsHybridProps) {
  const { theme } = useTheme();
  const { deviceType } = useDevice();
  const { t, language } = useLanguage();
  const isMobile = deviceType === 'mobile';
  const isDark = theme === 'dark';
  const chartRef = useRef<any>(null);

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
    const locale = language === 'ru' ? 'ru-RU' : 'en-US';
    if (periodType === 'week') {
      return `${actualPeriodStart.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${periodEnd.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`;
    } else if (periodType === 'month') {
      return periodStart.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    } else {
      return periodStart.toLocaleDateString(locale, { year: 'numeric' });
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

  const factorStats = useMemo<FactorStats[]>(() => {
    if (!filteredMoods?.length) return [];
    const map = new Map<string, { count: number; pos: number; neg: number }>();

    filteredMoods.forEach(m => {
      const rating = m.rating as MoodRating;
      (m.factors || []).forEach(f => {
        const key = f.trim();
        if (!key) return;
        if (!map.has(key)) {
          map.set(key, { count: 0, pos: 0, neg: 0 });
        }
        const s = map.get(key)!;
        s.count += 1;
        if (rating >= 4) s.pos += 1; else if (rating <= 2) s.neg += 1;
      });
    });

    const total = filteredMoods.length;
    return Array.from(map.entries())
      .map(([factor, stats]) => ({
        factor,
        count: stats.count,
        percent: total ? stats.count / total : 0,
        correlationScore: stats.count ? (stats.pos - stats.neg) / stats.count : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }, [filteredMoods]);

  const privacy = !!(settings?.privacyMode && settings?.hideMood);

  // Функция для перевода факторов
  const translateFactor = (factor: string): string => {
    // Маппинг русских названий факторов на ключи переводов
    const factorMap: Record<string, string> = {
      'Хобби': 'hobby',
      'Работа': 'work',
      'Семья': 'family',
      'Здоровье': 'health',
      'Спорт': 'sport',
      'Сон': 'sleep',
      'Питание': 'nutrition',
      'Творчество': 'creativity',
      'Отдых': 'rest',
      'Общение': 'communication',
      'Погода': 'weather',
      'Финансы': 'finances',
      'Еда': 'food',
      'Обучение': 'education',
      'Учеба': 'education',
      'Путешествия': 'travel',
      'Игры': 'games',
      'Книги': 'books',
      'Фильмы': 'movies',
      'Музыка': 'music',
      'Отношения': 'relationships',
      'Покупки': 'shopping',
      'Соц сети': 'socialMedia',
      'Социальные сети': 'socialMedia',
    };

    const translationKey = factorMap[factor];
    if (translationKey) {
      return t(`widgets.moodStats.factors.${translationKey}` as any);
    }
    
    // Если фактор не найден в маппинге, возвращаем оригинальное значение
    return factor;
  };

  // Функция для преобразования hex в rgba
  const hexToRgba = (hex: string, alpha: number = 0.8): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Палитра уникальных цветов на основе психологии цветов
  // Каждый цвет ассоциируется с определенным типом активности/эмоции
  const getColorForFactor = (s: FactorStats, index: number): string => {
    const factorName = s.factor.toLowerCase().trim();
    
    // Психологически ассоциативные цвета для конкретных факторов
    const associativeColors: Record<string, string> = {
      // Сон - темно-синий/индиго (спокойствие, ночь, умиротворение)
      'сон': '#4f46e5',        // indigo-600 - глубокий спокойный синий
      
      // Обучение - синий/голубой (интеллект, знания, ясность)
      'обучение': '#0284c7',   // sky-600 - ясный голубой
      'учеба': '#0284c7',
      'образование': '#0284c7',
      
      // Работа - синий/фиолетовый (профессионализм, продуктивность, фокус)
      'работа': '#2563eb',     // blue-600 - профессиональный синий
      'карьера': '#2563eb',
      'проект': '#2563eb',
      
      // Спорт - зеленый (энергия, здоровье, активность)
      'спорт': '#16a34a',      // green-600 - энергичный зеленый
      'тренировка': '#16a34a',
      'фитнес': '#16a34a',
      'упражнения': '#16a34a',
      
      // Еда - оранжевый/янтарный (аппетит, тепло, удовольствие)
      'еда': '#ea580c',        // orange-600 - теплый оранжевый
      'питание': '#ea580c',
      'обед': '#ea580c',
      'завтрак': '#ea580c',
      'ужин': '#ea580c',
      
      // Здоровье - изумрудный (здоровье, баланс, гармония)
      'здоровье': '#059669',   // emerald-600 - здоровый зеленый
      'самочувствие': '#059669',
      'болезнь': '#dc2626',   // red-600 - для негативных аспектов
      
      // Отношения - розовый/красный (любовь, эмоции, близость)
      'семья': '#db2777',      // pink-600 - теплый розовый
      'друзья': '#c026d3',     // fuchsia-600 - дружелюбный фиолетово-розовый
      'отношения': '#e11d48',  // rose-600 - страстный розовый
      'любовь': '#e11d48',
      
      // Финансы - зеленый/золотой (деньги, богатство, стабильность)
      'финансы': '#15803d',    // green-700 - денежный зеленый
      'деньги': '#15803d',
      'бюджет': '#15803d',
      'зарплата': '#15803d',
      
      // Творчество - фиолетовый/пурпурный (креативность, вдохновение)
      'творчество': '#9333ea', // purple-600 - креативный фиолетовый
      'хобби': '#a855f7',      // purple-500
      'музыка': '#a855f7',
      'рисование': '#9333ea',
      
      // Развлечения - яркие цвета
      'фильмы': '#dc2626',     // red-600 - яркий красный
      'кино': '#dc2626',
      'книги': '#7c3aed',      // violet-600 - интеллектуальный фиолетовый
      'игры': '#f97316',       // orange-500 - игривый оранжевый
      'видеоигры': '#f97316',
      
      // Отдых - бирюзовый/голубой (расслабление, покой)
      'отдых': '#0d9488',      // teal-600 - спокойный бирюзовый
      'отпуск': '#0891b2',     // cyan-600
      'каникулы': '#0891b2',
      
      // Путешествия - небесно-голубой (свобода, приключения)
      'путешествия': '#0284c7', // sky-600
      'поездка': '#0284c7',
      
      // Покупки - желтый/золотой (радость, удовольствие)
      'покупки': '#ca8a04',    // yellow-600 - золотистый
      'шопинг': '#ca8a04',
      
      // Погода
      'погода': '#3b82f6',     // blue-500
      'солнечно': '#eab308',   // yellow-500 - солнечный желтый
      'солнце': '#eab308',
      'дождь': '#0ea5e9',      // sky-500 - дождливый голубой
      'облака': '#94a3b8',     // slate-400 - серый
      'снег': '#e2e8f0',       // slate-200 - белый
      'жара': '#f97316',       // orange-500 - жаркий оранжевый
      'мороз': '#06b6d4',      // cyan-500 - холодный голубой
      'ветер': '#14b8a6',      // teal-500
      'буря': '#6366f1',       // indigo-500 - темный
      'гроза': '#7c3aed',      // violet-600 - темный фиолетовый
    };
    
    // Сначала проверяем точное совпадение
    if (associativeColors[factorName]) {
      return associativeColors[factorName];
    }
    
    // Проверяем частичное совпадение (если фактор содержит ключевое слово)
    for (const [key, color] of Object.entries(associativeColors)) {
      if (factorName.includes(key) || key.includes(factorName)) {
        return color;
      }
    }
    
    // Если не найдено, используем палитру уникальных цветов по индексу
    // Палитра из психологически приятных и различимых цветов
    const colorPalette = [
      '#2563eb', // blue-600 - профессионализм
      '#7c3aed', // violet-600 - креативность
      '#dc2626', // red-600 - энергия
      '#16a34a', // green-600 - рост
      '#ea580c', // orange-600 - тепло
      '#0284c7', // sky-600 - ясность
      '#9333ea', // purple-600 - вдохновение
      '#059669', // emerald-600 - баланс
      '#db2777', // pink-600 - эмоции
      '#0d9488', // teal-600 - спокойствие
      '#ca8a04', // yellow-600 - радость
      '#c026d3', // fuchsia-600 - уникальность
      '#4f46e5', // indigo-600 - глубина
      '#e11d48', // rose-600 - страсть
      '#15803d', // green-700 - стабильность
      '#0891b2', // cyan-600 - свежесть
      '#a855f7', // purple-500 - творчество
      '#f97316', // orange-500 - активность
      '#eab308', // yellow-500 - оптимизм
      '#06b6d4', // cyan-500 - легкость
    ];
    
    // Используем индекс для выбора цвета из палитры
    return colorPalette[index % colorPalette.length];
  };

  const chartData = useMemo(() => {
    if (factorStats.length === 0) return null;

    return {
      labels: factorStats.map(s => privacy ? '•••' : translateFactor(s.factor)),
      datasets: [
        {
          data: factorStats.map(s => s.count),
          backgroundColor: factorStats.map((s, index) =>
            hexToRgba(getColorForFactor(s, index), 0.8)
          ),
          borderColor: factorStats.map((s, index) =>
            hexToRgba(getColorForFactor(s, index), 1)
          ),
          borderWidth: 2,
        },
      ],
    };
  }, [factorStats, privacy]);

  if (!moods?.length || factorStats.length < 1) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border-[0.5px] border-gray-200 dark:border-gray-700 p-2 sm:p-3">
        {/* Заголовок с навигацией по периодам */}
        {isMobile ? (
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={handlePreviousPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.mood.factors.previousPeriod')}
              >
                <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
              </button>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium whitespace-nowrap">
                {getPeriodLabel()}
              </span>
              <button
                onClick={handleNextPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.mood.factors.nextPeriod')}
                disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
              >
                <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
              </button>
            </div>
            
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1 min-w-0">
              {t('widgets.mood.factors.frequentFactors')}
            </h3>
            
            <div className="flex items-center gap-1 flex-shrink-0">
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
        ) : (
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="flex items-center gap-1.5 flex-1">
              <button
                onClick={handlePreviousPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.mood.factors.previousPeriod')}
              >
                <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
              </button>
              <span className="text-xs leading-4 text-gray-600 dark:text-gray-400 font-medium">
                {getPeriodLabel()}
              </span>
              <button
                onClick={handleNextPeriod}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={t('widgets.mood.factors.nextPeriod')}
                disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
              >
                <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
              </button>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1">
              {t('widgets.mood.factors.frequentFactors')}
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
                {t('widgets.mood.factors.periodWeek')}
              </button>
              <button
                onClick={() => handlePeriodTypeChange('month')}
                className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'month'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                {t('widgets.mood.factors.periodMonth')}
              </button>
              <button
                onClick={() => handlePeriodTypeChange('year')}
                className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  periodType === 'year'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                {t('widgets.mood.factors.periodYear')}
              </button>
            </div>
          </div>
        )}
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">
          {t('widgets.mood.factors.insufficientData')}
        </p>
      </div>
    );
  }

  // Размер диаграммы в зависимости от количества факторов
  const factorCount = factorStats.length;
  const chartSize =
    factorCount <= 4 ? 140 :
    factorCount <= 10 ? 160 :
    180;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border-[0.5px] border-gray-200 dark:border-gray-700 p-2 sm:p-3">
      {/* Заголовок с навигацией по периодам */}
      {isMobile ? (
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={handlePreviousPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={t('widgets.mood.factors.previousPeriod')}
            >
              <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
            </button>
            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium whitespace-nowrap">
              {getPeriodLabel()}
            </span>
            <button
              onClick={handleNextPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={t('widgets.mood.factors.nextPeriod')}
              disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
            >
              <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
            </button>
          </div>
          
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1 min-w-0">
            {t('widgets.mood.factors.frequentFactors')}
          </h3>
          
          <div className="flex items-center gap-1 flex-shrink-0">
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
      ) : (
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-1.5 flex-1">
            <button
              onClick={handlePreviousPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={t('widgets.mood.factors.previousPeriod')}
            >
              <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
            </button>
            <span className="text-sm leading-5 text-gray-600 dark:text-gray-400 font-medium">
              {getPeriodLabel()}
            </span>
            <button
              onClick={handleNextPeriod}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={t('widgets.mood.factors.nextPeriod')}
              disabled={getPeriodEnd(periodStart, periodType) >= new Date()}
            >
              <ChevronRight className={`w-3.5 h-3.5 ${getPeriodEnd(periodStart, periodType) >= new Date() ? 'text-gray-300 dark:text-gray-600' : 'text-gray-600 dark:text-gray-400'}`} />
            </button>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center flex-1">
            {t('widgets.mood.factors.frequentFactors')}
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
              {t('widgets.mood.factors.periodWeek')}
            </button>
            <button
              onClick={() => handlePeriodTypeChange('month')}
              className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'month'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {t('widgets.mood.factors.periodMonth')}
            </button>
            <button
              onClick={() => handlePeriodTypeChange('year')}
              className={`px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                periodType === 'year'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {t('widgets.mood.factors.periodYear')}
            </button>
          </div>
        </div>
      )}
      
      {chartData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
          {/* Левая колонка - Диаграмма */}
          <div className="flex justify-center">
            {/* Квадратный контейнер; размер зависит от количества факторов */}
            <div style={{ width: chartSize, height: chartSize }}>
              <Doughnut
                ref={chartRef}
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false, // занимаем весь квадратный контейнер
                  animation: false,           // полностью отключаем анимацию
                  resizeDelay: 0,
                  plugins: {
                    legend: {
                      display: false,
                    },
                    tooltip: {
                      backgroundColor: isDark ? '#1f2937' : '#ffffff',
                      titleColor: isDark ? '#f9fafb' : '#111827',
                      bodyColor: isDark ? '#f9fafb' : '#111827',
                      borderColor: isDark ? '#374151' : '#d1d5db',
                      borderWidth: 1,
                      padding: 8,
                      callbacks: {
                        label: (context: any) => {
                          const label = context.label || '';
                          const value = context.parsed || 0;
                          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                          const percentage = ((value / total) * 100).toFixed(0);
                          return `${label}: ${value} (${percentage}%)`;
                        },
                      },
                    },
                  },
                }}
          />
        </div>
      </div>

          {/* Правая колонка - Легенда с цветными точками */}
          <div className="space-y-1.5">
            {factorStats.map((s, index) => {
              const color = getColorForFactor(s, index);
            return (
                <div key={s.factor} className="flex items-center gap-2">
                  <div 
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-xs text-gray-700 dark:text-gray-300 flex-1">
                    {privacy ? '•••' : translateFactor(s.factor)}
                  </span>
                  <span className="text-xs font-medium text-gray-900 dark:text-white">
                    {privacy ? '••' : `${Math.round(s.percent * 100)}% (${s.count})`}
                  </span>
              </div>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}

