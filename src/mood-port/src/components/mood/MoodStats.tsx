import { Smile, TrendingUp, Calendar, Clock } from 'lucide-react';
import type { Mood } from '../../types/mood';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/LanguageContext';

type MoodStatsProps = {
  moods: Mood[];
  settings?: any;
  onAddMood?: () => void;
};

function MoodStats({ moods, settings, onAddMood }: MoodStatsProps) {
  const { deviceType } = useDevice();
  const { t } = useLanguage();
  const isMobile = deviceType === 'mobile';
  
  // If no moods and no onAddMood, return null (don't show anything)
  if (moods.length === 0 && !onAddMood) {
    return null;
  }

  // Calculate statistics
  const stats = {
    averageMood:
      moods.length > 0
        ? moods.reduce((sum, m) => sum + m.rating, 0) / moods.length
        : 0,
    frequentFactor: calculateFrequentFactor(moods),
    streak: calculateStreak(moods),
    totalEntries: moods.length,
  };

  function calculateStreak(moods: Mood[]): number {
    if (moods.length === 0) return 0;

    // Сортируем даты в порядке убывания (от новых к старым)
    const sortedDates = moods
      .map((m) => m.date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    const today = new Date().toISOString().split('T')[0];
    let streak = 0;
    let currentDate = new Date(today);

    // Проверяем, есть ли запись за сегодня
    if (sortedDates[0] === today) {
      streak = 1;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      // Если нет записи за сегодня, начинаем со вчера
      currentDate.setDate(currentDate.getDate() - 1);
    }

    // Подсчитываем последовательные дни
    for (let i = 0; i < sortedDates.length; i++) {
      const expectedDate = currentDate.toISOString().split('T')[0];
      
      if (sortedDates[i] === expectedDate) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (new Date(sortedDates[i]) < currentDate) {
        // Если дата меньше ожидаемой, серия прервана
        break;
      }
    }

    return streak;
  }

  function calculateFrequentFactor(moods: Mood[]): string {
    if (moods.length === 0) return t('widgets.moodStats.moodLabels.unknown');

    const factorCounts: Record<string, number> = {};

    moods.forEach((mood) => {
      if (mood.factors) {
        mood.factors.forEach((factor) => {
          factorCounts[factor] = (factorCounts[factor] || 0) + 1;
        });
      }
    });

    const sortedFactors = Object.entries(factorCounts).sort(
      (a, b) => b[1] - a[1]
    );

    if (sortedFactors.length === 0) {
      return t('widgets.moodStats.moodLabels.unknown');
    }

    // Переводим самый частый фактор
    const mostFrequentFactor = sortedFactors[0][0];
    return translateFactor(mostFrequentFactor);
  }

  function getMoodLabel(value: number): string {
    const roundedValue = Math.round(value);
    switch (roundedValue) {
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
  }

  function translateFactor(factor: string): string {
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
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
              <Smile className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('widgets.moodStats.averageMood')}</span>
              <span className="text-base font-semibold text-gray-900 dark:text-white mt-0.5 truncate">
                {settings?.privacyMode && settings?.hideMood ? '••••••••' : getMoodLabel(stats.averageMood)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-green-100 dark:bg-green-900/30 rounded-lg shrink-0">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('widgets.moodStats.frequentFactor')}</span>
              <span className="text-base font-semibold text-gray-900 dark:text-white mt-0.5 truncate">
                {settings?.privacyMode && settings?.hideMood ? '••••••••' : stats.frequentFactor}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
              <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('widgets.moodStats.recordStreak')}</span>
              <span className="text-base font-semibold text-gray-900 dark:text-white mt-0.5 truncate">
                {settings?.privacyMode && settings?.hideMood ? '•• дней' : `${stats.streak} ${t('common.days')}`}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg shrink-0">
              <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('widgets.moodStats.totalEntries')}</span>
              <span className="text-base font-semibold text-gray-900 dark:text-white mt-0.5 truncate">
                {settings?.privacyMode && settings?.hideMood ? '••' : stats.totalEntries}
              </span>
            </div>
          </div>
        </div>
      </div>
  );
}

export default MoodStats;
