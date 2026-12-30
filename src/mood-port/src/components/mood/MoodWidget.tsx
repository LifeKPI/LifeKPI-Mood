import React from 'react';
import { Mood } from '../../types/mood';
import { moodEmojis, moodLabels } from '../../types/mood';

interface MoodWidgetProps {
  mood: Mood;
  onEdit?: () => void;
}

export const MoodWidget: React.FC<MoodWidgetProps> = ({ mood, onEdit }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 shadow-sm max-w-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Настроение на {formatDate(mood.date)}
        </h3>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
          >
            Редактировать
          </button>
        )}
      </div>
      
      <div className="flex items-center mb-4">
        <span className="text-3xl mr-3">{moodEmojis[mood.rating]}</span>
        <div>
          <div className="text-lg font-medium text-gray-900 dark:text-white">
            {moodLabels[mood.rating]}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Рейтинг: {mood.rating}/5
          </div>
        </div>
      </div>
      
      {mood.factors && mood.factors.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Факторы:
          </h4>
          <div className="flex flex-wrap gap-2">
            {mood.factors.map((factor, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {mood.note && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Заметка:
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 p-2 rounded">
            {mood.note}
          </p>
        </div>
      )}
      
      <div className="text-xs text-gray-500 dark:text-gray-400">
        Обновлено: {new Date(mood.updatedAt || mood.createdAt).toLocaleString('ru-RU')}
      </div>
    </div>
  );
};
