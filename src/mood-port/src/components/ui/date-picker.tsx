'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useDevice } from '../../contexts/DeviceContext';

type DatePickerProps = {
  value?: Date;
  onChange: (date?: Date) => void;
  placeholder?: string;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
  dense?: boolean;
};

function formatDate(date: Date | undefined, locale: string): string {
  if (!date) return '';
  try {
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setMilliseconds(0);
  return d;
}

function createLocalDate(year: number, month: number, day: number): Date {
  // Создаем дату в локальном времени, избегая проблем с часовыми поясами
  const date = new Date(year, month, day, 0, 0, 0, 0);
  return date;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function DatePicker({ value, onChange, placeholder, className = '', minDate, maxDate, dense = false }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfDay(value ?? new Date()));
  const [viewMode, setViewMode] = useState<'calendar' | 'months' | 'years'>('calendar');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLButtonElement | null>(null);
  const [panelStyle, setPanelStyle] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: dense ? 220 : 260 });
  const [isPositioned, setIsPositioned] = useState(false);
  const { t, language } = useLanguage();
  const { deviceType } = useDevice();
  const isMobile = deviceType === 'mobile';
  const locale = language === 'ru' ? 'ru-RU' : 'en-US';
  const resolvedPlaceholder = placeholder ?? t('common.datePicker.placeholder');

  useEffect(() => {
    if (!open) {
      setIsPositioned(false);
      return;
    }
    
    // Вычисляем позицию синхронно перед первым рендером
    function calculatePosition() {
      if (!inputRef.current) return null;
      const rect = inputRef.current.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, dense ? 280 : 320), 448, window.innerWidth - 16);
      // Проверяем, помещается ли справа от кнопки
      let left = rect.left;
      if (left + width > window.innerWidth - 8) {
        left = Math.max(8, window.innerWidth - width - 8);
      }
      left = Math.max(8, left);
      let top = rect.bottom + 8;
      
      return { top, left, width };
    }
    
    // Устанавливаем позицию сразу
    const initialPos = calculatePosition();
    if (initialPos) {
      setPanelStyle(initialPos);
      setIsPositioned(true);
    }
    
    function handleClickOutside(e: MouseEvent) {
      if (!containerRef.current) return;
      const target = e.target as HTMLElement;
      // Проверяем, не находится ли клик внутри MoodForm или другого модального окна
      const isInsideModal = target.closest('[data-mood-form]') || target.closest('[data-modal]');
      if (isInsideModal) return;
      
      // Проверяем, не находится ли клик внутри самого DatePicker
      if (containerRef.current.contains(target) || inputRef.current?.contains(target as Node)) {
        return;
      }
      
      setOpen(false);
    }
    
    function updatePosition() {
      if (!inputRef.current) return;
      const rect = inputRef.current.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, dense ? 280 : 320), 448, window.innerWidth - 16);
      // Проверяем, помещается ли справа от кнопки
      let left = rect.left;
      if (left + width > window.innerWidth - 8) {
        left = Math.max(8, window.innerWidth - width - 8);
      }
      left = Math.max(8, left);
      let top = rect.bottom + 8;
      
      // Adjust after render to avoid viewport overflow at bottom
      requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const height = containerRef.current.getBoundingClientRect().height;
        if (top + height > window.innerHeight - 8) {
          top = Math.max(8, rect.top - height - 8);
        }
        setPanelStyle({ top, left, width });
      });
    }
    const initialPositionFrame = requestAnimationFrame(updatePosition);
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      cancelAnimationFrame(initialPositionFrame);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, isMobile, dense]);

  useEffect(() => {
    if (!open || !isPositioned) return;
    const frame = requestAnimationFrame(() => {
      const input = inputRef.current?.getBoundingClientRect();
      const panel = containerRef.current?.getBoundingClientRect();
      if (!input || !panel) return;
      const bottom = window.innerHeight - 8;
      let top = input.bottom + 8;
      if (top + panel.height > bottom) {
        const above = input.top - panel.height - 8;
        top = above >= 8 ? above : Math.max(8, bottom - panel.height);
      }
      setPanelStyle((current) => Math.abs(current.top - top) < 1 ? current : { ...current, top });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, isPositioned, viewMode]);

  useEffect(() => {
    if (value) setCurrentMonth(startOfDay(value));
  }, [value]);

  useEffect(() => {
    if (open) setViewMode('calendar');
  }, [open]);

  const monthNames = Array.from({ length: 12 }, (_, index) =>
    new Date(2000, index, 1).toLocaleDateString(locale, { month: 'long' })
  );

  const getYearRange = () => {
    const currentYear = currentMonth.getFullYear();
    const startYear = Math.floor(currentYear / 10) * 10;
    return Array.from({ length: 12 }, (_, i) => startYear - 1 + i);
  };

  const weeks = useMemo(() => {
    const firstOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const lastOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    // Make week start on Monday; JS getDay(): Sun=0..Sat=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // 0 for Monday
    const daysInMonth = lastOfMonth.getDate();

    const days: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(createLocalDate(currentMonth.getFullYear(), currentMonth.getMonth(), d));
    }
    // pad to full weeks
    while (days.length % 7 !== 0) days.push(null);

    const result: (Date | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      result.push(days.slice(i, i + 7));
    }
    return result;
  }, [currentMonth]);

  const canSelect = (date: Date): boolean => {
    if (minDate && startOfDay(date) < startOfDay(minDate)) return false;
    if (maxDate && startOfDay(date) > startOfDay(maxDate)) return false;
    return true;
  };

  const dayNames = language === 'ru'
    ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className={`relative ${className}`}>
      <div className="relative w-full">
        <button
          ref={inputRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-left text-gray-900 dark:text-white focus:outline-none focus:ring-0 hover:border-blue-400 dark:hover:border-blue-500 transition-colors ${dense ? 'px-2 py-0.5 text-xs pr-7 pl-8' : 'px-3 py-2 pr-9 pl-10'}`}
        >
          {value ? formatDate(value, locale) : (
            <span className="text-gray-500 dark:text-gray-400">{resolvedPlaceholder}</span>
          )}
        </button>
        {/* Calendar icon */}
        <div className={`absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${dense ? 'w-3.5 h-3.5' : 'w-4 h-4'}`}>
          <Calendar className="w-full h-full text-gray-400 dark:text-gray-500" />
        </div>
      </div>

      {open && isPositioned && createPortal(
        <div
          ref={containerRef}
          className="fixed z-[100000001] rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg overflow-hidden"
          style={{ top: panelStyle.top, left: panelStyle.left, width: panelStyle.width, maxHeight: 'calc(100dvh - 16px)', overflowY: 'auto', zoom: 1 / (Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1) }}
          data-date-picker="true"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
            <div className={`flex items-center justify-between border-b border-gray-200 dark:border-gray-700 ${dense ? 'p-2' : 'p-2'}`}>
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (viewMode === 'years') {
                    setCurrentMonth(new Date(currentMonth.getFullYear() - 12, currentMonth.getMonth(), 1));
                  } else if (viewMode === 'months') {
                    setCurrentMonth(new Date(currentMonth.getFullYear() - 1, currentMonth.getMonth(), 1));
                  } else {
                    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
                  }
                }}
                className={`${dense ? 'p-2' : 'p-2'} rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300`}
                aria-label={
                  viewMode === 'years'
                    ? t('common.datePicker.prevYears')
                    : viewMode === 'months'
                    ? t('common.datePicker.prevYear')
                    : t('common.datePicker.prevMonth')
                }
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (viewMode === 'calendar') setViewMode('months');
                  else if (viewMode === 'months') setViewMode('years');
                }}
                className={`${dense ? 'text-sm' : 'text-sm'} font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 px-2 py-1 rounded transition-colors`}
              >
                {viewMode === 'calendar' && currentMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
                {viewMode === 'months' && currentMonth.getFullYear()}
                {viewMode === 'years' && `${Math.floor(currentMonth.getFullYear() / 10) * 10}-${Math.floor(currentMonth.getFullYear() / 10) * 10 + 11}`}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (viewMode === 'years') {
                    setCurrentMonth(new Date(currentMonth.getFullYear() + 12, currentMonth.getMonth(), 1));
                  } else if (viewMode === 'months') {
                    setCurrentMonth(new Date(currentMonth.getFullYear() + 1, currentMonth.getMonth(), 1));
                  } else {
                    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
                  }
                }}
                className={`${dense ? 'p-2' : 'p-2'} rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300`}
                aria-label={
                  viewMode === 'years'
                    ? t('common.datePicker.nextYears')
                    : viewMode === 'months'
                    ? t('common.datePicker.nextYear')
                    : t('common.datePicker.nextMonth')
                }
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {viewMode === 'calendar' && (
              <>
                <div className={`grid grid-cols-7 gap-1 text-center text-gray-500 dark:text-gray-400 ${dense ? 'px-2 py-2 text-sm' : 'px-2 py-2 text-sm'}`}>
                  {dayNames.map((d) => (
                    <div key={d} className="py-1">{d}</div>
                  ))}
                </div>

                <div className={`${dense ? 'px-1.5 pb-1.5' : 'px-2 pb-2'} grid grid-cols-7 gap-1`}>
                  {weeks.map((week, wi) => (
                    <React.Fragment key={wi}>
                      {week.map((day, di) => {
                        if (!day) return <div key={`${wi}-${di}`} className={dense ? 'h-10' : 'h-10'} />;
                        const disabled = !canSelect(day);
                        const isToday = isSameDay(day, startOfDay(new Date()));
                        const isSelected = value ? isSameDay(day, value) : false;
                        return (
                          <button
                            key={`${wi}-${di}`}
                            type="button"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (disabled) return;
                              // Создаем новую дату в локальном времени, чтобы избежать проблем с часовыми поясами
                              const selectedDate = createLocalDate(day.getFullYear(), day.getMonth(), day.getDate());
                              onChange(selectedDate);
                              setOpen(false);
                            }}
                            disabled={disabled}
                            className={
                              `${dense ? 'h-10 text-sm' : 'h-10 text-sm'} rounded-lg transition-all ` +
                              (disabled
                                ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                                : isSelected
                                  ? 'bg-blue-500 text-white shadow'
                                  : 'text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700') +
                              (isToday && !isSelected ? ' ring-1 ring-blue-400/60' : '')
                            }
                          >
                            {day.getDate()}
                          </button>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </>
            )}

            {viewMode === 'months' && (
              <div className={`${dense ? 'px-1.5 pb-1.5' : 'px-2 pb-2'} grid grid-cols-3 gap-1`}>
                {monthNames.map((month, index) => {
                  const monthDate = new Date(currentMonth.getFullYear(), index, 1);
                  const isCurrentMonth = currentMonth.getMonth() === index;
                  const isSelectedMonth = value && value.getFullYear() === currentMonth.getFullYear() && value.getMonth() === index;
                  const disabled = (minDate && monthDate < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) ||
                                   (maxDate && monthDate > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1));
                  return (
                    <button
                      key={index}
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (disabled) return;
                        setCurrentMonth(new Date(currentMonth.getFullYear(), index, 1));
                        setViewMode('calendar');
                      }}
                      disabled={disabled}
                      className={
                        `${dense ? 'h-10 text-sm' : 'h-10 text-sm'} rounded-lg transition-all ` +
                        (disabled
                          ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                          : isSelectedMonth
                            ? 'bg-blue-500 text-white shadow'
                            : isCurrentMonth
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                              : 'text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700')
                      }
                    >
                      {month.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            )}

            {viewMode === 'years' && (
              <div className={`${dense ? 'px-1.5 pb-1.5' : 'px-2 pb-2'} grid grid-cols-3 gap-1`}>
                {getYearRange().map((year) => {
                  const yearDate = new Date(year, 0, 1);
                  const isCurrentYear = currentMonth.getFullYear() === year;
                  const isSelectedYear = value && value.getFullYear() === year;
                  const isThisYear = new Date().getFullYear() === year;
                  const disabled = (minDate && year < minDate.getFullYear()) || (maxDate && year > maxDate.getFullYear());
                  return (
                    <button
                      key={year}
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (disabled) return;
                        setCurrentMonth(new Date(year, currentMonth.getMonth(), 1));
                        setViewMode('months');
                      }}
                      disabled={disabled}
                      className={
                        `${dense ? 'h-10 text-sm' : 'h-10 text-sm'} rounded-lg transition-all ` +
                        (disabled
                          ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                          : isSelectedYear
                            ? 'bg-blue-500 text-white shadow'
                            : isCurrentYear
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                              : 'text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700') +
                        (isThisYear && !isSelectedYear ? ' ring-1 ring-blue-400/60' : '')
                      }
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            )}

            <div className={`flex items-center justify-between border-t border-gray-200 dark:border-gray-700 ${dense ? 'px-2 py-1' : 'px-2.5 py-1.5'}`}>
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  const now = new Date();
                  const today = createLocalDate(now.getFullYear(), now.getMonth(), now.getDate());
                  if (!canSelect(today)) return;
                  onChange(today);
                  setCurrentMonth(today);
                  setOpen(false);
                }}
                className={`${dense ? 'px-3 py-2 text-sm' : 'px-3 py-2 text-sm'} rounded-lg text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20`}
              >
                {t('common.datePicker.today')}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(undefined);
                }}
                className={`${dense ? 'px-3 py-2 text-sm' : 'px-3 py-2 text-sm'} rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700`}
              >
                {t('common.datePicker.clear')}
              </button>
            </div>
          </div>,
        document.body
      )}
    </div>
  );
}

export default DatePicker;


