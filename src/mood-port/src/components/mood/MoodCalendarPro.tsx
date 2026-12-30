import React, { useCallback, useMemo, useState } from 'react';
import type { Mood, MoodRating } from '../../types/mood';
import { moodEmojis } from '../../types/mood';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMoodDisplay } from './MoodDisplayContext';
import { useLanguage } from '../../contexts/LanguageContext';

// Цвет для bg-gray-800 в темной теме: rgb(31, 41, 55)

type PeriodKey = '1m' | '3m' | '1y' | 'all';

type Props = {
  moods: Mood[];
  settings?: any;
};

type DayEntry = {
  dateKey: string;
  items: Mood[];
  byRating: Record<MoodRating, number>;
};

const PERIODS: { key: PeriodKey; label: string; months?: number }[] = [
  { key: '1m', label: 'Месяц', months: 1 },
  { key: '3m', label: '3 месяца', months: 3 },
  { key: '1y', label: 'Год', months: 12 },
  { key: 'all', label: 'Всё время' },
];

function ymd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function getMonthMatrix(reference: Date): Date[][] {
  const first = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const last = new Date(reference.getFullYear(), reference.getMonth() + 1, 0);
  const startWeekDay = (first.getDay() + 6) % 7;
  const daysInMonth = last.getDate();
  const weeks: Date[][] = [];
  let current = new Date(first);
  current.setDate(first.getDate() - startWeekDay);
  for (let w = 0; w < 5; w++) {
    const row: Date[] = [];
    for (let d = 0; d < 7; d++) {
      row.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    weeks.push(row);
  }
  return weeks;
}

function useDayIndex(moods: Mood[]) {
  return useMemo(() => {
    const index = new Map<string, DayEntry>();
    for (const m of moods) {
      const d = new Date(m.date);
      const key = ymd(d);
      if (!index.has(key)) {
        index.set(key, { dateKey: key, items: [], byRating: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } });
      }
      const e = index.get(key)!;
      e.items.push(m);
      e.byRating[m.rating] += 1;
    }
    return index;
  }, [moods]);
}

export default function MoodCalendarPro({ moods, settings }: Props) {
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const dayIndex = useDayIndex(moods);
  const weeks = useMemo(() => getMonthMatrix(currentMonth), [currentMonth]);
  const today = new Date();
  const { showEmoji } = useMoodDisplay();
  const { language } = useLanguage();

  const goPrev = () => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const goNext = () => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1));

  const privacy = !!(settings?.privacyMode && settings?.hideMood);

  const renderCell = useCallback(
    (date: Date) => {
      const key = ymd(date);
      const entry = dayIndex.get(key);
      const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
      const isToday = sameDay(date, today);
      const count = entry?.items.length || 0;

      const base = `relative aspect-square rounded-lg border transition-all ${isCurrentMonth ? '' : 'opacity-30'
        } ${isToday ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-gray-800 dark:border-gray-800' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800'}`;

      let content: React.ReactNode;
      if (count === 0) {
        content = null;
      } else {
        const m = entry!.items[0];
        content = (
          <div className="w-full h-full flex items-center justify-center">
            {privacy ? (
              <span className="text-2xl">•</span>
            ) : showEmoji ? (
              <span className="text-2xl">{moodEmojis[m.rating]}</span>
            ) : (
              <span className={`text-base font-bold ${m.rating === 1 ? 'text-red-700 dark:text-red-400' :
                m.rating === 2 ? 'text-orange-700 dark:text-orange-400' :
                  m.rating === 3 ? 'text-yellow-700 dark:text-yellow-400' :
                    m.rating === 4 ? 'text-blue-700 dark:text-blue-400' :
                      m.rating === 5 ? 'text-green-700 dark:text-green-400' :
                        'text-gray-700 dark:text-gray-400'
                }`}>
                {m.rating}
              </span>
            )}
          </div>
        );
      }

      return (
        <div
          key={key}
          className={base}
        >
          <div className="absolute top-0.5 left-0.5 text-[10px] font-medium text-gray-600 dark:text-gray-400">
            {date.getDate()}
          </div>
          {content}
        </div>
      );
    },
    [dayIndex, currentMonth, today, privacy, showEmoji]
  );

  return (
    <section className="p-2 sm:p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
      {/* Simple Header */}
      <div className="flex items-center justify-between mb-2 bg-gray-50 dark:bg-gray-700 rounded-lg p-1.5">
        <button
          onClick={goPrev}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          aria-label={language === 'ru' ? 'Предыдущий месяц' : 'Previous month'}
        >
          <ChevronLeft className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
        </button>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {currentMonth.toLocaleString(language === 'ru' ? 'ru-RU' : 'en-US', {
            month: 'long',
            year: 'numeric',
          })}
        </h3>
        <button
          onClick={goNext}
          className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          aria-label={language === 'ru' ? 'Следующий месяц' : 'Next month'}
        >
          <ChevronRight className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="max-w-3xl mx-auto bg-gray-100 dark:bg-gray-800 rounded-lg p-1.5">
        <div className="grid grid-cols-7 gap-0.5 text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1.5">
          {(language === 'ru'
            ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
            : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          ).map(d => (
            <div key={d} className="text-center py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {weeks.flat().map(renderCell)}
        </div>
      </div>
    </section>
  );
}



