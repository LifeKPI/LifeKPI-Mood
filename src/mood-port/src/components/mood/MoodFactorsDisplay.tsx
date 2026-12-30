'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

type MoodFactorsDisplayProps = {
  factors: string[];
  onRemoveFactor?: (factor: string) => void;
  showRemoveButtons?: boolean;
  className?: string;
};

export default function MoodFactorsDisplay({
  factors,
  onRemoveFactor,
  showRemoveButtons = false,
  className = ''
}: MoodFactorsDisplayProps) {
  const { t } = useLanguage();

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
  if (factors.length === 0) {
    return null;
  }

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {factors.map((factor) => (
        <div
          key={factor}
          className="group relative px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs border border-gray-200 dark:border-gray-600 transition-all duration-200"
        >
          <span>{translateFactor(factor)}</span>
          {showRemoveButtons && onRemoveFactor && (
            <button
              type="button"
              onClick={() => onRemoveFactor(factor)}
              className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-all duration-200 text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 bg-white dark:bg-gray-800 rounded-lg p-0.5 border border-gray-200 dark:border-gray-600 shadow-md hover:shadow-lg hover:scale-110"
              title="Удалить фактор"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
