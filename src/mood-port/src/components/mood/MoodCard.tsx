import React from 'react';
import { Clock, Tag, Trash2, CheckSquare } from 'lucide-react';
import type { Mood } from '../../types/mood';
import { useTaskContext } from '../todo/TaskContext';
import MoodFactorsDisplay from './MoodFactorsDisplay';

type MoodCardProps = {
  mood: Mood;
  onDelete: (id: string) => void;
};

function MoodCard({ mood, onDelete }: MoodCardProps) {
  const { tasks } = useTaskContext();
  
  const getMoodLabel = (value: number) => {
    switch (value) {
      case 1: return 'Очень плохо';
      case 2: return 'Плохо';
      case 3: return 'Нормально';
      case 4: return 'Хорошо';
      case 5: return 'Отлично';
      default: return 'Неизвестно';
    }
  };

  const getMoodColor = (value: number) => {
    switch (value) {
      case 1: return 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200';
      case 2: return 'bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200';
      case 3: return 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200';
      case 4: return 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200';
      case 5: return 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200';
      default: return 'bg-gray-100 dark:bg-gray-900/50 text-gray-800 dark:text-gray-200';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <div className="flex justify-between items-start mb-4">
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMoodColor(mood.value)}`}>
          {getMoodLabel(mood.value)}
        </span>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            <Clock className="w-4 h-4 inline mr-1" />
            {new Date(mood.date).toLocaleString('ru-RU', {
              day: 'numeric',
              month: 'long',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
          <button
            onClick={() => onDelete(mood.id)}
            className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {mood.note && (
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          {mood.note}
        </p>
      )}

      {mood.taskId && (
        <div className="mb-4">
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
            <CheckSquare className="w-4 h-4 mr-1" />
            Связанная задача:
          </div>
          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300">
            {tasks.find(t => t.id === mood.taskId)?.title || 'Задача удалена'}
          </span>
        </div>
      )}

      {mood.factors.length > 0 && (
        <div>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
            <Tag className="w-4 h-4 mr-1" />
            Факторы влияния:
          </div>
          <MoodFactorsDisplay
            factors={mood.factors}
            showRemoveButtons={false}
            className="text-xs"
          />
        </div>
      )}
    </div>
  );
}

export default MoodCard;