import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Pen, CheckSquare, User, FileText, MoreVertical, Calendar, Filter, ChevronDown, ChevronUp, X } from 'lucide-react';
import Lottie from 'lottie-react';
import calendarAnimation from '../../../calendar.json';
import type { Mood } from '../../types/mood';
import { moodEmojis, moodLabels } from '../../types/mood';
import { useMoodDisplay } from './MoodDisplayContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTaskContext } from '../todo/TaskContext';
import { useApp } from '../../contexts/AppContext';
import { useNotes } from '../../contexts/NotesContext';
import { createPortal } from 'react-dom';

type MoodListProps = {
  moods: Mood[];
  onSelect: (mood: Mood) => void;
  onDelete: (id: string) => void;
  onAddMood?: () => void;
  settings?: any;
};

function MoodList({ 
  moods, 
  onSelect, 
  onDelete, 
  onAddMood,
  settings
}: MoodListProps) {
  const { showEmoji, toggleDisplay } = useMoodDisplay();
  const { t, language } = useLanguage();
  const { tasks } = useTaskContext();
  const { contacts } = useApp();
  const { notes } = useNotes();
  
  // State for UI controls
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const menuButtonRefs = useRef<Record<string, HTMLButtonElement>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fifthItemRef = useRef<HTMLDivElement>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'rating'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [isRatingDropdownOpen, setIsRatingDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const ratingDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  
  // State for delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  
  // Check if user has disabled delete confirmation
  useEffect(() => {
    const skipConfirmation = localStorage.getItem('moodDeleteSkipConfirmation');
    if (skipConfirmation === 'true') {
      // User has disabled confirmation, but we still need the state
    }
  }, []);
  
  // Filter and sort moods
  const filteredMoods = moods.filter(mood => {
    const matchesRating = selectedRating === null || mood.rating === selectedRating;
    
    return matchesRating;
  });
  
  const sortedMoods = [...filteredMoods].sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    } else {
      return sortOrder === 'desc' ? b.rating - a.rating : a.rating - b.rating;
    }
  });
  
  // Handle menu toggle with position calculation
  const handleMenuToggle = (moodId: string) => {
    if (openMenuId === moodId) {
      setOpenMenuId(null);
      setMenuPosition(null);
    } else {
      const button = menuButtonRefs.current[moodId];
      if (button) {
        const rect = button.getBoundingClientRect();
        const width = Math.min(152, Math.max(0, window.innerWidth - 16));
        const menuHeight = 74;
        const top = rect.bottom + 8 + menuHeight <= window.innerHeight
          ? rect.bottom + 8
          : Math.max(8, rect.top - 8 - menuHeight);
        setMenuPosition({
          top,
          left: Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)),
          width,
        });
        setOpenMenuId(moodId);
      }
    }
  };

  // Close dropdown menu when clicking outside or scrolling
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openMenuId) {
        const target = event.target as Element;
        if (!target.closest('.actions-menu') && !target.closest('.actions-menu-button')) {
          setOpenMenuId(null);
          setMenuPosition(null);
        }
      }
      // Закрываем dropdown'ы фильтров
      if (ratingDropdownRef.current && !ratingDropdownRef.current.contains(event.target as Node)) {
        setIsRatingDropdownOpen(false);
      }
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsSortDropdownOpen(false);
      }
    };

    const handleScroll = () => {
      if (openMenuId) {
        setOpenMenuId(null);
        setMenuPosition(null);
      }
      setIsRatingDropdownOpen(false);
      setIsSortDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [openMenuId]);

  // Автоматическая прокрутка к 5-й записи при загрузке
  useEffect(() => {
    if (fifthItemRef.current && scrollContainerRef.current && sortedMoods.length >= 5) {
      // Небольшая задержка для обеспечения рендеринга
      setTimeout(() => {
        if (fifthItemRef.current && scrollContainerRef.current) {
          const container = scrollContainerRef.current;
          const fifthItem = fifthItemRef.current;
          const containerTop = container.getBoundingClientRect().top;
          const itemTop = fifthItem.getBoundingClientRect().top;
          const scrollPosition = container.scrollTop + (itemTop - containerTop);
          container.scrollTo({
            top: scrollPosition,
            behavior: 'smooth'
          });
        }
      }, 100);
    }
  }, [sortedMoods.length]);
  
  const getMoodColor = (rating: number) => {
    const colors = {
      1: 'from-red-500 to-red-600',
      2: 'from-orange-500 to-orange-600', 
      3: 'from-yellow-500 to-yellow-600',
      4: 'from-blue-500 to-blue-600',
      5: 'from-green-500 to-green-600',
    };
    return colors[rating as keyof typeof colors] || 'from-gray-500 to-gray-600';
  };
  
  const getMoodBgColor = (rating: number) => {
    const colors = {
      1: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
      2: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
      3: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
      4: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
      5: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    };
    return colors[rating as keyof typeof colors] || 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
  };

  const getMoodLabel = (rating: number) => {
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

  const factorKeyByLabel: Record<string, string> = {
    'хобби': 'hobby',
    'hobby': 'hobby',
    'работа': 'work',
    'work': 'work',
    'семья': 'family',
    'family': 'family',
    'здоровье': 'health',
    'health': 'health',
    'спорт': 'sport',
    'sport': 'sport',
    'сон': 'sleep',
    'sleep': 'sleep',
    'питание': 'nutrition',
    'nutrition': 'nutrition',
    'творчество': 'creativity',
    'creativity': 'creativity',
    'отдых': 'rest',
    'rest': 'rest',
    'общение': 'communication',
    'communication': 'communication',
    'погода': 'weather',
    'weather': 'weather',
    'финансы': 'finances',
    'finances': 'finances',
    'еда': 'food',
    'food': 'food',
    'обучение': 'education',
    'education': 'education',
    'путешествия': 'travel',
    'travel': 'travel',
    'игры': 'games',
    'games': 'games',
    'книги': 'books',
    'books': 'books',
    'фильмы': 'movies',
    'movies': 'movies',
    'музыка': 'music',
    'music': 'music',
    'отношения': 'relationships',
    'relationships': 'relationships',
    'покупки': 'shopping',
    'shopping': 'shopping',
    'соц сети': 'socialMedia',
    'соцсети': 'socialMedia',
    'social media': 'socialMedia',
    'socialmedia': 'socialMedia',
  };

  const translateFactor = (factor: string) => {
    const key = factorKeyByLabel[factor.trim().toLowerCase()];
    if (!key) return factor;
    return t(`widgets.moodStats.factors.${key}` as const);
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800 rounded-lg">
      {/* Header with Search and Filters */}
      <div className="p-2 sm:p-3 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {t('widgets.moodStats.list.title')}
          </h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors ${
                showFilters ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
              }`}
              title={t('widgets.moodStats.list.filters')}
            >
              <Filter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={toggleDisplay}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
              title={showEmoji ? t('widgets.moodStats.list.showNumbers') : t('widgets.moodStats.list.showEmojis')}
            >
              <span className="text-sm">{showEmoji ? '📊' : '😊'}</span>
            </button>
          </div>
        </div>
        
        {/* Filters */}
        {showFilters && (
          <div className="relative z-20 space-y-2 p-2 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/60 dark:to-gray-800/40 rounded-xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm backdrop-blur-sm">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap min-w-[80px]">
                  {t('widgets.moodStats.list.moodLabel')}:
                </label>
                <div className="relative flex-1 w-full" ref={ratingDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsRatingDropdownOpen(!isRatingDropdownOpen)}
                    className="w-full flex items-center justify-between px-2 py-1.5 border border-gray-300/80 dark:border-gray-600/80 rounded-lg bg-white/90 dark:bg-gray-800/90 text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                    <span>
                      {selectedRating === null
                        ? t('widgets.moodStats.list.allMoods')
                        : `${moodEmojis[selectedRating]} ${getMoodLabel(selectedRating)}`
                      }
                    </span>
                    <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform duration-200 ${isRatingDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isRatingDropdownOpen && (
                    <div className="absolute z-30 w-full mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200/80 dark:border-gray-700/80 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRating(null);
                          setIsRatingDropdownOpen(false);
                        }}
                        className={`w-full px-2 py-1.5 text-left text-xs transition-colors ${
                          selectedRating === null
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                        }`}
                      >
                        {t('widgets.moodStats.list.allMoods')}
                      </button>
                  {[1, 2, 3, 4, 5].map(rating => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => {
                            setSelectedRating(rating);
                            setIsRatingDropdownOpen(false);
                          }}
                          className={`w-full px-2 py-1.5 text-left text-xs transition-colors ${
                            selectedRating === rating
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                      {moodEmojis[rating]} {getMoodLabel(rating)}
                        </button>
                  ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap min-w-[80px]">
                  {t('widgets.moodStats.list.sortLabel')}:
                </label>
                <div className="flex items-center gap-1.5 flex-1 w-full">
                  <div className="relative flex-1" ref={sortDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                      className="w-full flex items-center justify-between px-2 py-1.5 border border-gray-300/80 dark:border-gray-600/80 rounded-lg bg-white/90 dark:bg-gray-800/90 text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                      <span>
                        {sortBy === 'date'
                          ? t('widgets.moodStats.list.sortByDate')
                          : t('widgets.moodStats.list.sortByMood')}
                      </span>
                      <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform duration-200 ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isSortDropdownOpen && (
                      <div className="absolute z-30 w-full mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200/80 dark:border-gray-700/80 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            setSortBy('date');
                            setIsSortDropdownOpen(false);
                          }}
                          className={`w-full px-2 py-1.5 text-left text-xs transition-colors ${
                            sortBy === 'date'
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          {t('widgets.moodStats.list.sortByDate')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSortBy('rating');
                            setIsSortDropdownOpen(false);
                          }}
                          className={`w-full px-2 py-1.5 text-left text-xs transition-colors ${
                            sortBy === 'rating'
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          {t('widgets.moodStats.list.sortByMood')}
                        </button>
                      </div>
                    )}
                  </div>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg border border-gray-300/80 dark:border-gray-600/80 transition-all duration-200 flex-shrink-0 shadow-sm hover:shadow-md"
                  title={sortOrder === 'asc' ? 'По убыванию' : 'По возрастанию'}
                >
                  {sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-gray-600 dark:text-gray-400" /> : <ChevronDown className="w-3 h-3 text-gray-600 dark:text-gray-400" />}
                </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Mood List */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800"
        style={{ maxHeight: '450px' }}
      >
        {sortedMoods.length === 0 ? (
          <div className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-2">
              <Lottie 
                animationData={calendarAnimation} 
                loop={true}
                autoplay={true}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {selectedRating ? 'Записи не найдены' : 'Нет записей о настроении'}
            </p>
          </div>
        ) : (
          <div>
            {sortedMoods.map((mood, index) => {
              const date = new Date(mood.date);
              const isToday = date.toDateString() === new Date().toDateString();
              const isYesterday = date.toDateString() === new Date(Date.now() - 86400000).toDateString();
              
              return (
          <div
            key={mood.id}
            ref={index === 4 ? fifthItemRef : null}
            className={`p-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
              isToday ? 'bg-gray-50 dark:bg-gray-800/50 border-l-2 border-l-blue-500' : ''
                  }`}
                >
            <div className="flex items-start gap-2">
                    {/* Mood Indicator */}
                    <div className="flex-shrink-0">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getMoodBgColor(mood.rating)} border ${isToday ? 'border-blue-400 dark:border-blue-600' : 'border-transparent'}`}>
                {showEmoji ? (
                          <span className="text-base">
                            {settings?.privacyMode && settings?.hideMood ? '••' : moodEmojis[mood.rating]}
                          </span>
                ) : (
                          <span className={`text-sm font-bold ${
                            mood.rating === 1 ? 'text-red-700 dark:text-red-400' :
                            mood.rating === 2 ? 'text-orange-700 dark:text-orange-400' :
                            mood.rating === 3 ? 'text-yellow-700 dark:text-yellow-400' :
                            mood.rating === 4 ? 'text-blue-700 dark:text-blue-400' :
                            mood.rating === 5 ? 'text-green-700 dark:text-green-400' :
                            'text-gray-700 dark:text-gray-400'
                          }`}>
                    {settings?.privacyMode && settings?.hideMood ? '••' : mood.rating}
                  </span>
                )}
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {/* Date */}
                          <div className="flex items-center gap-1 mb-1">
                            <span className="text-xs font-semibold text-gray-900 dark:text-white">
                              {isToday
                                ? t('widgets.moodStats.list.today')
                                : isYesterday
                                ? t('widgets.moodStats.list.yesterday')
                                : date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
                                weekday: 'short',
                      day: 'numeric',
                                month: 'short'
                              })}
                            </span>
                          </div>
                          
                          {/* Note */}
                  {mood.note && (
                            <p className="text-[10px] text-gray-700 dark:text-gray-300 mb-1 leading-relaxed">
                              {settings?.privacyMode && settings?.hideMood ? '•'.repeat(Math.min(mood.note.length, 50)) : mood.note}
                    </p>
                  )}
                          
                          {/* Factors */}
                          {mood.factors && mood.factors.length > 0 && (
                            <div className="flex flex-wrap gap-0.5 mb-1">
                              {(settings?.privacyMode && settings?.hideMood ? ['••••••'] : mood.factors).map((factor) => (
                                <div
                                  key={factor}
                                  className="group relative z-0 px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-[9px] border border-gray-200 dark:border-gray-600 transition-all duration-200"
                                >
                                  <span>
                                    {settings?.privacyMode && settings?.hideMood
                                      ? factor
                                      : translateFactor(factor)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* Linked Items */}
                          <div className="space-y-0.5">
                            {/* Tasks */}
                            {Array.isArray(mood.taskIds) && mood.taskIds.length > 0 && (
                              <div className="flex flex-wrap gap-0.5">
                                {mood.taskIds.map(taskId => {
                                  const linkedTask = tasks.find(t => t.id === taskId);
                                  return (
                                    <span key={taskId} className="relative z-0 flex items-center space-x-0.5 px-1 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[9px]">
                                      <CheckSquare className="w-2 h-2" />
                                      <span className="truncate max-w-[100px]" title={linkedTask?.title || 'Задача удалена'}>
                                        {linkedTask?.title || 'Задача удалена'}
                                      </span>
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                            
                            {/* Contacts */}
                            {Array.isArray(mood.contactIds) && mood.contactIds.length > 0 && (
                              <div className="flex flex-wrap gap-0.5">
                                {mood.contactIds.map(contactId => {
                                  const linkedContact = contacts.find(c => c.id === contactId);
                                  return (
                                    <span key={contactId} className="relative z-0 flex items-center space-x-0.5 px-1 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-[9px]">
                                      <User className="w-2 h-2" />
                                      <span className="truncate max-w-[100px]" title={linkedContact?.name || 'Контакт удалён'}>
                                        {linkedContact?.name || 'Контакт удалён'}
                                      </span>
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                            
                            {/* Notes */}
                            {Array.isArray(mood.noteIds) && mood.noteIds.length > 0 && (
                              <div className="flex flex-wrap gap-0.5">
                                {mood.noteIds.map(noteId => {
                                  const linkedNote = notes.find(n => n.id === noteId);
                                  return (
                                    <span key={noteId} className="relative z-0 flex items-center space-x-0.5 px-1 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-[9px]">
                                      <FileText className="w-2 h-2" />
                                      <span className="truncate max-w-[100px]" title={linkedNote?.title || 'Заметка удалена'}>
                                        {linkedNote?.title || 'Заметка удалена'}
                                      </span>
                      </span>
                                  );
                                })}
                    </div>
                  )}
                </div>
              </div>
                        
                        {/* Actions Menu */}
              <div className="relative flex-shrink-0 actions-menu">
                <button
                  ref={(el) => {
                    if (el) menuButtonRefs.current[mood.id] = el;
                  }}
                  onClick={() => handleMenuToggle(mood.id)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors actions-menu-button"
                  aria-label={t('widgets.moodStats.list.actions')}
                  aria-haspopup="menu"
                  aria-expanded={openMenuId === mood.id}
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
              </div>
              </div>
              </div>
                  );
                })}
          </div>
        )}
      </div>
      
      {/* Dropdown Menu - rendered outside overflow container */}
      {openMenuId && menuPosition && sortedMoods.find(m => m.id === openMenuId) && createPortal(
        <div
          role="menu"
          className="fixed z-50 max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-800 actions-menu"
          style={{
            zoom: 1 / 0.72,
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            width: `${menuPosition.width}px`,
          }}
        >
                    <div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                const mood = sortedMoods.find(m => m.id === openMenuId);
                if (mood) {
                          onSelect(mood);
                }
                          setOpenMenuId(null);
                setMenuPosition(null);
                        }}
                        className="flex min-h-8 w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        <Pen className="h-3.5 w-3.5" />
                                  {t('widgets.moodStats.list.edit')}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                const skipConfirmation = localStorage.getItem('moodDeleteSkipConfirmation') === 'true';
                if (skipConfirmation) {
                  // Skip confirmation if user has disabled it
                  onDelete(openMenuId);
                  setOpenMenuId(null);
                  setMenuPosition(null);
                } else {
                  // Show confirmation modal
                  setDeleteConfirmId(openMenuId);
                          setOpenMenuId(null);
                  setMenuPosition(null);
                }
                        }}
                        className="flex min-h-8 w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                                  {t('widgets.moodStats.list.delete')}
                      </button>
                    </div>
        </div>,
        document.body
                )}
      
      {/* Delete Confirmation Modal */}
      {deleteConfirmId && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          style={{ zoom: 1 / 0.72 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDeleteConfirmId(null);
              setDontShowAgain(false);
            }
            e.stopPropagation();
          }}
        >
          <div 
            role="alertdialog"
            className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 fixed top-[50%] left-[50%] z-50 grid w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg border-[0.5px] shadow-2xl duration-200 animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col space-y-3 p-4 text-center sm:text-left">
              <h2 className="text-sm font-medium tracking-[0.01625rem] text-gray-900 dark:text-white">
                {t('widgets.moodStats.list.deleteConfirmationTitle')}
              </h2>
              <p className="text-xs leading-5 tracking-[0.00875rem] text-gray-600 dark:text-gray-400 max-w-72">
                {t('widgets.moodStats.list.deleteConfirmationMessage')}
              </p>
              
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="dontShowAgain"
                  checked={dontShowAgain}
                  onChange={(e) => setDontShowAgain(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <label
                  htmlFor="dontShowAgain"
                  className="text-xs text-gray-600 dark:text-gray-400 cursor-pointer"
                >
                  {t('widgets.moodStats.list.dontShowAgain')}
                </label>
              </div>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 flex flex-col-reverse p-4 pt-4 sm:flex-row sm:justify-end sm:space-x-4">
              <button
                onClick={() => {
                  setDeleteConfirmId(null);
                  setDontShowAgain(false);
                }}
                className="relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-semibold transition-colors disabled:pointer-events-none bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 shadow-sm outline-[0.5px] -outline-offset-1 outline-gray-300 dark:outline-gray-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 min-h-8 p-2 text-sm leading-4 tracking-[0.00813rem] hover:bg-gray-200 dark:hover:bg-gray-600 mt-2 h-8 px-[0.625rem] sm:mt-0"
                type="button"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={() => {
                  if (dontShowAgain) {
                    localStorage.setItem('moodDeleteSkipConfirmation', 'true');
                  }
                  onDelete(deleteConfirmId);
                  setDeleteConfirmId(null);
                  setDontShowAgain(false);
                }}
                className="relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-semibold disabled:pointer-events-none bg-red-600 text-white transition-opacity disabled:opacity-50 shadow-md min-h-8 p-2 text-sm leading-4 tracking-[0.00813rem] hover:bg-red-700 h-8 px-[0.625rem]"
                type="button"
              >
                <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                <span className="relative z-10">{t('widgets.moodStats.list.delete')}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default MoodList;

/* Кастомный скроллбар для светлой и тёмной темы */
// Вставить в конец файла:
//
// .custom-scroll::-webkit-scrollbar {
//   width: 8px;
//   background: #f3f4f6;
// }
// .custom-scroll::-webkit-scrollbar-thumb {
//   background: #cbd5e1;
//   border-radius: 6px;
// }
// .dark .custom-scroll::-webkit-scrollbar {
//   background: #1f2937;
// }
// .dark .custom-scroll::-webkit-scrollbar-thumb {
//   background: #374151;
// }
