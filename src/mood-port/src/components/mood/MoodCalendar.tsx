import React, { useState } from 'react';
import type { Mood } from '../../types/mood';
import { moodEmojis, moodLabels } from '../../types/mood';
import { Smile, ChevronLeft, ChevronRight } from 'lucide-react';

interface MoodCalendarProps {
  moods: Mood[];
  settings?: any;
}

function getMoodByDate(moods: Mood[], date: string) {
  return moods.find((m) => m.date === date);
}

const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const MoodCalendar: React.FC<MoodCalendarProps> = ({ moods, settings }) => {
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const startDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;


  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };
  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };


  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-50 dark:bg-purple-900/50 rounded-lg">
            <Smile className="w-5 h-5 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Календарь эмоций
          </h3>
        </div>
        
        {/* Month Navigation */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrevMonth} 
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center min-w-[140px]">
            <div className="font-semibold text-gray-900 dark:text-white">
              {currentDate.toLocaleString('ru-RU', { month: 'long' })}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {year}
            </div>
          </div>
          <button 
            onClick={handleNextMonth} 
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>


      {/* Circular Calendar */}
      <div className="relative w-full max-w-md mx-auto">
        {/* Calendar Circle */}
        <div className="relative w-80 h-80 mx-auto">
          {/* Center circle for month/year */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 rounded-full w-24 h-24 flex flex-col items-center justify-center shadow-lg border-2 border-gray-200 dark:border-gray-600">
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {currentDate.toLocaleString('ru-RU', { month: 'short' })}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {year}
              </div>
            </div>
          </div>

          {/* Calendar days arranged in 2 concentric circles */}
          <div className="relative w-full h-full">
            {/* Outer circle - days 1-15 */}
            <div className="absolute inset-0">
              {Array.from({ length: Math.min(15, daysInMonth) }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const mood = getMoodByDate(moods, dateStr);
                const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
                
                // Calculate position on outer circle
                const angle = (i * 360 / Math.min(15, daysInMonth)) - 90; // Start from top
                const radius = 120; // Outer circle radius
                const x = Math.cos(angle * Math.PI / 180) * radius;
                const y = Math.sin(angle * Math.PI / 180) * radius;
                
                const getMoodStyles = (rating: number) => {
                  const baseStyles = "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 hover:scale-110 cursor-pointer border-2";
                  
                  switch (rating) {
                    case 1:
                      return `${baseStyles} bg-gradient-to-br from-red-400 to-red-600 text-white border-red-500`;
                    case 2:
                      return `${baseStyles} bg-gradient-to-br from-orange-400 to-orange-600 text-white border-orange-500`;
                    case 3:
                      return `${baseStyles} bg-gradient-to-br from-yellow-400 to-yellow-600 text-white border-yellow-500`;
                    case 4:
                      return `${baseStyles} bg-gradient-to-br from-blue-400 to-blue-600 text-white border-blue-500`;
                    case 5:
                      return `${baseStyles} bg-gradient-to-br from-green-400 to-green-600 text-white border-green-500`;
                    default:
                      return `${baseStyles} bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-500`;
                  }
                };

                return (
                  <div
                    key={day}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                    }}
                    title={mood ? `${day} ${month + 1} - ${moodLabels[mood.rating]}` : `${day} ${month + 1}`}
                  >
                    {mood ? (
                      <div className={`${getMoodStyles(mood.rating)} ${isToday ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}`}>
                        {settings?.privacyMode && settings?.hideMood ? (
                          <span>••</span>
                        ) : (
                          <span>{moodEmojis[mood.rating]}</span>
                        )}
                      </div>
                    ) : (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 border-2 border-gray-300 dark:border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-500 transition-all duration-200 hover:scale-110 cursor-pointer ${isToday ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}`}>
                        {day}
                      </div>
                    )}
                    
                    {/* Today indicator */}
                    {isToday && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full border border-white dark:border-gray-800"></div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Inner circle - days 16-31 */}
            {daysInMonth > 15 && (
              <div className="absolute inset-0">
                {Array.from({ length: daysInMonth - 15 }).map((_, i) => {
                  const day = i + 16;
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const mood = getMoodByDate(moods, dateStr);
                  const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
                  
                  // Calculate position on inner circle
                  const angle = (i * 360 / (daysInMonth - 15)) - 90; // Start from top
                  const radius = 80; // Inner circle radius
                  const x = Math.cos(angle * Math.PI / 180) * radius;
                  const y = Math.sin(angle * Math.PI / 180) * radius;
                  
                  const getMoodStyles = (rating: number) => {
                    const baseStyles = "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 hover:scale-110 cursor-pointer border-2";
                    
                    switch (rating) {
                      case 1:
                        return `${baseStyles} bg-gradient-to-br from-red-400 to-red-600 text-white border-red-500`;
                      case 2:
                        return `${baseStyles} bg-gradient-to-br from-orange-400 to-orange-600 text-white border-orange-500`;
                      case 3:
                        return `${baseStyles} bg-gradient-to-br from-yellow-400 to-yellow-600 text-white border-yellow-500`;
                      case 4:
                        return `${baseStyles} bg-gradient-to-br from-blue-400 to-blue-600 text-white border-blue-500`;
                      case 5:
                        return `${baseStyles} bg-gradient-to-br from-green-400 to-green-600 text-white border-green-500`;
                      default:
                        return `${baseStyles} bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-500`;
                    }
                  };

                  return (
                    <div
                      key={day}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                      }}
                      title={mood ? `${day} ${month + 1} - ${moodLabels[mood.rating]}` : `${day} ${month + 1}`}
                    >
                      {mood ? (
                        <div className={`${getMoodStyles(mood.rating)} ${isToday ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}`}>
                          {settings?.privacyMode && settings?.hideMood ? (
                            <span className="text-xs">••</span>
                          ) : (
                            <span className="text-xs">{moodEmojis[mood.rating]}</span>
                          )}
                        </div>
                      ) : (
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 border-2 border-gray-300 dark:border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-500 transition-all duration-200 hover:scale-110 cursor-pointer ${isToday ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}`}>
                          {day}
                        </div>
                      )}
                      
                      {/* Today indicator */}
                      {isToday && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full border border-white dark:border-gray-800"></div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-xs text-gray-600 dark:text-gray-400">Очень плохо</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-xs text-gray-600 dark:text-gray-400">Плохо</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-xs text-gray-600 dark:text-gray-400">Нормально</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-xs text-gray-600 dark:text-gray-400">Хорошо</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-xs text-gray-600 dark:text-gray-400">Отлично</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default MoodCalendar; 