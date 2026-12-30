'use client';

import 'chart.js/auto';
import '../mood.css';

import { useState, useEffect } from 'react';
import { MoodLocalProvider } from '../contexts/AppContext';
import { TrendingUp, Calendar, BarChart } from 'lucide-react';
import { motion } from 'framer-motion';
import Lottie from 'lottie-react';
import bookmarkAnimation from '../../bookmark.json';
// import { FileText } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useMoodStatus } from '../hooks/useMoodStatus';
import MoodForm from '../components/mood/MoodForm';
import MoodList from '../components/mood/MoodList';
import MoodAnalytics from '../components/mood/MoodAnalytics';
import MoodStats from '../components/mood/MoodStats';
import MoodCalendarPro from '../components/mood/MoodCalendarPro';
import MoodFactorsHybrid from '../components/mood/MoodFactorsHybrid';
import MoodDistributionChart from '../components/mood/MoodDistributionChart';
// import MoodTest from '../components/mood/MoodTest';
import type { Mood, MoodRating } from '../types/mood';
import { MoodDisplayProvider } from '../components/mood/MoodDisplayContext';
import { usePrivacy } from '../contexts/PrivacyContext';
import { useDevice } from '../contexts/DeviceContext';
import { useHeaderButtons } from '../contexts/HeaderButtonsContext';
import MoodTutorial from '../components/mood/MoodTutorial';
import { cn } from '../utils/cn';
import { useLanguage } from '../contexts/LanguageContext';



function MoodContent() {
  // Заменяю useMood на useApp
  const { moods, addMood, updateMood, deleteMood } = useApp();
  const { needsMoodToday } = useMoodStatus();
  const { settings } = usePrivacy();
  const { deviceType } = useDevice();
  const { t, language } = useLanguage();
  const { registerButtons, clearButtons } = useHeaderButtons();
  const location = { pathname: window.location.pathname };
  const isMobile = deviceType === 'mobile';
  const [showForm, setShowForm] = useState(false);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  useEffect(() => { if (moods.length === 0) setActiveSlide(0); }, [moods.length]);
  const [showMoodForm, setShowMoodForm] = useState(false);
  const [moodFormData, setMoodFormData] = useState<{
    rating?: MoodRating;
    factors?: string[];
    note?: string;
    date?: string;
  } | null>(null);
  const [showAddMoodModal, setShowAddMoodModal] = useState(false);
  const [runTutorial, setRunTutorial] = useState(false);

  // Сбрасываем прокрутку при переходе на страницу настроения
  useEffect(() => {
    const resetScroll = () => {
      // Сбрасываем прокрутку window
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

      // Сбрасываем прокрутку main элемента
      const mainElement = document.querySelector('main');
      if (mainElement) {
        mainElement.scrollTop = 0;
      }

      // Сбрасываем прокрутку body и documentElement
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;

      // Проверяем все возможные прокручиваемые контейнеры
      const scrollableContainers = document.querySelectorAll('[style*="overflow"], .overflow-y-auto, .overflow-auto, [class*="overflow"]');
      scrollableContainers.forEach((container) => {
        const el = container as HTMLElement;
        if (el.scrollTop > 0) {
          el.scrollTop = 0;
        }
      });
    };

    // Сбрасываем сразу
    resetScroll();

    // Используем requestAnimationFrame для более надежного сброса
    requestAnimationFrame(() => {
      resetScroll();
      // Еще раз после небольшой задержки
      setTimeout(() => {
        resetScroll();
      }, 50);
    });

    // Для мобильных устройств дополнительный сброс после загрузки контента
    if (isMobile) {
      setTimeout(() => {
        resetScroll();
      }, 150);
      setTimeout(() => {
        resetScroll();
      }, 300);
    }
  }, [location.pathname, isMobile]);

  // Проверяем, нужно ли показать туториал при первом посещении приложения
  useEffect(() => {
    // Проверяем, первый ли это раз пользователь в приложении
    const isFirstAppVisit = localStorage.getItem('appFirstVisit') === null;
    const hasSeenTutorial = localStorage.getItem('moodTutorialSeen');

    // Запускаем туториал только если это первое посещение приложения и туториал еще не был показан
    if (isFirstAppVisit && !hasSeenTutorial) {
      // Помечаем, что пользователь уже посетил приложение
      localStorage.setItem('appFirstVisit', 'true');

      // Ждем, пока элементы с ID появятся в DOM
      const checkElements = () => {
        // Проверяем наличие первого элемента туториала - кнопки добавления настроения
        const firstButton = document.getElementById('tutorial-add-mood-button');
        if (firstButton) {
          setRunTutorial(true);
        } else {
          // Если элементы еще не появились, проверяем снова через 100ms
          setTimeout(checkElements, 100);
        }
      };

      // Начинаем проверку через небольшую задержку
      setTimeout(checkElements, 300);
    }
  }, []);

  // Обработчик клика на кнопку туториала
  const handleTutorialClick = () => {
    // Ждем, пока элементы с ID появятся в DOM
    const checkElements = () => {
      const firstButton = document.getElementById('tutorial-add-mood-button');
      if (firstButton) {
        setRunTutorial(true);
      } else {
        setTimeout(checkElements, 100);
      }
    };
    setTimeout(checkElements, 100);
  };

  // Слушаем событие запуска туториала из header
  useEffect(() => {
    const handleStartTutorial = (e: CustomEvent) => {
      if (e.detail?.section === '/mood') {
        handleTutorialClick();
      }
    };
    
    window.addEventListener('startTutorial', handleStartTutorial as EventListener);
    return () => {
      window.removeEventListener('startTutorial', handleStartTutorial as EventListener);
    };
  }, [handleTutorialClick]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
    // Горячие клавиши для открытия формы настроения
    const handleShortcut = (e: KeyboardEvent) => {
      // Ctrl+Alt+N или Ctrl+Alt+M или Ctrl+M
      if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'n' || e.key === 'N' || e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        handleAddMood();
      }
      // Ctrl+M (без Alt)
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        handleAddMood();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [notification]);





  const canAddMoodToday = !moods.some((mood) => {
    const moodDate = new Date(mood.date);
    const today = new Date();
    return (
      moodDate.getDate() === today.getDate() &&
      moodDate.getMonth() === today.getMonth() &&
      moodDate.getFullYear() === today.getFullYear()
    );
  });

  const handleAddMood = () => {
    if (canAddMoodToday) {
      setShowMoodForm(true);
    } else {
      setShowAddMoodModal(true);
    }
  };

  const handleAddMoodForAnotherDay = () => {
    setShowAddMoodModal(false);
    // Устанавливаем дату на следующий день
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDateStr = tomorrow.toISOString().split('T')[0];
    setMoodFormData({
      date: tomorrowDateStr,
    });
    setShowMoodForm(true);
  };

  const handleCancelAddMood = () => {
    setShowAddMoodModal(false);
  };

  // Регистрируем кнопки в header
  useEffect(() => {
    const buttons = [
      {
        id: 'add-mood-button',
        component: (
          <button
            key="add-mood-button"
            id="tutorial-add-mood-button"
            onClick={handleAddMood}
            className={cn(
              "relative overflow-hidden rounded-lg shadow-md flex items-center hover:bg-blue-700 transition-opacity bg-[#4169FF] text-white z-0 font-medium",
              isMobile
                ? "px-2.5 py-1 text-xs gap-1.5 h-7"
                : "px-2.5 py-1 text-xs space-x-1.5 h-7"
            )}
            title={t('widgets.moodStats.addMood.title')}
            style={{ zIndex: 0 }}
          >
            <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
            <span className="relative z-10">{isMobile ? t('widgets.moodStats.addMood.label') : t('widgets.moodStats.addMood.title')}</span>
          </button>
        ),
      },
    ];
    
    registerButtons(buttons);

    return () => {
      clearButtons();
    };
  }, [isMobile, handleAddMood, registerButtons, clearButtons, t]);

  const handleEditMood = (mood: Mood) => {
    setSelectedMood(mood);
    setShowMoodForm(true);
  };

  const handleSubmit = async (data: any) => {
    try {
      if (selectedMood) {
        // При редактировании проверяем, не меняется ли дата на дату, на которую уже есть другая запись
        const selectedDate = data.date.split('T')[0];
        const existingMoodForDate = moods.find((mood) => {
          const moodDate = mood.date.split('T')[0];
          return moodDate === selectedDate && mood.id !== selectedMood.id;
        });

        if (existingMoodForDate) {
          throw new Error(
            'На эту дату уже есть запись о настроении. Можно добавить только одну запись за день.'
          );
        }

        await updateMood(selectedMood.id, data);
      } else {
        // Проверяем, есть ли уже запись на выбранную дату
        const selectedDate = data.date.split('T')[0];
        const existingMoodForDate = moods.find((mood) => {
          const moodDate = mood.date.split('T')[0];
          return moodDate === selectedDate;
        });

        if (existingMoodForDate) {
          throw new Error(
            'На эту дату уже есть запись о настроении. Можно добавить только одну запись за день.'
          );
        }

        await addMood(data);
      }
      // Не закрываем форму автоматически - форма сама покажет шаг успеха
      // и закроется только когда пользователь нажмет "Выход" или "Добавить настроение на другой день"
    } catch (error) {
      console.error('Error saving mood:', error);
      setNotification(
        error instanceof Error
          ? error.message
          : 'Произошла ошибка при сохранении настроения.'
      );
    }
  };

  const handleTutorialComplete = () => {
    // После завершения туториала всегда возвращаемся на раздел "Анализ"
    setActiveSlide(0);
    setRunTutorial(false);
    localStorage.setItem('moodTutorialSeen', 'true');
  };

  // Обработчик для переключения слайдов во время туториала
  useEffect(() => {
    if (!runTutorial) return;

    const handleTutorialStep = () => {
      // Проверяем, какой шаг туториала активен, и переключаем слайд
      const observer = new MutationObserver(() => {
        const joyrideTooltip = document.querySelector('[data-testid="tooltip"]') ||
          document.querySelector('.react-joyride__tooltip');
        if (joyrideTooltip) {
          const tooltipText = joyrideTooltip.textContent || '';

          // Определяем, какой слайд нужно показать
          if (tooltipText.includes('Анализ настроения')) {
            setActiveSlide(0);
          } else if (tooltipText.includes('Распределение эмоций')) {
            setActiveSlide(1);
          } else if (tooltipText.includes('История настроения')) {
            setActiveSlide(2);
          }
          // Частые факторы - не переключаем слайд (компонент всегда виден)
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      return () => observer.disconnect();
    };

    const cleanup = handleTutorialStep();
    return cleanup;
  }, [runTutorial]);

  return (
    <MoodDisplayProvider>
      <div className="mood-ui flex-1 bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100" style={{ zoom: 1 / 0.72 }}>
        <div className="flex items-start justify-center py-8 sm:py-14">
          <div className="relative mx-auto w-full max-w-5xl space-y-4 px-4 pb-20 sm:space-y-6 sm:px-6 sm:pb-0">
          <h1 className="sr-only">{language === 'ru' ? 'Настроение' : 'Mood'}</h1>
          {notification && (
            <div className="fixed top-4 right-4 left-4 md:left-auto md:w-80 z-50 transform transition-all duration-300 ease-in-out">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700">
                <div className="p-2 sm:p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-400"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 dark:text-gray-100">
                        {notification}
                      </p>
                    </div>
                    <button
                      className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-0.5"
                      onClick={() => setNotification(null)}
                      aria-label="Закрыть"
                    >
                      <svg
                        className="h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Replace the grid with the new MoodStats component */}
          {(isMobile ? activeSlide === 0 : true) && (
            <div id="tutorial-mood-stats" className={isMobile ? "mt-4" : ""}>
              <MoodStats
                moods={moods}
                settings={settings}
                onAddMood={handleAddMood}
              />
            </div>
          )}


          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            <div id="tutorial-mood-content-container">
              <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800 sm:p-4">
                {/* Навигация слайдера - десктопная версия (показываем только если есть данные) */}
                {moods.length > 0 && (
                  <>
                    <div className="mb-3 flex items-center justify-end gap-3">
                    {/* Десктопная навигация */}
                    <div
                      id="tutorial-mood-navigation"
                      className="hidden min-w-0 flex-1 sm:flex justify-center overflow-x-auto rounded-lg bg-gray-100 p-1 dark:bg-gray-700 hide-scrollbar"
                      style={{
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        WebkitOverflowScrolling: 'touch',
                      }}
                      data-tutorial-ready="true"
                    >
                      <motion.button
                        id="tutorial-button-0"
                        onClick={() => setActiveSlide(0)}
                        className={`flex-shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 text-sm font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-2 rounded-md flex-1 ${activeSlide === 0
                            ? 'text-[#4169FF] dark:text-blue-400 bg-white dark:bg-gray-900 shadow-sm'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        {t('pages.mood.tabs.analytics')}
                      </motion.button>
                      <motion.button
                        id="tutorial-button-1"
                        onClick={() => setActiveSlide(1)}
                        className={`flex-shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 text-sm font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-2 rounded-md flex-1 ${activeSlide === 1
                            ? 'text-[#4169FF] dark:text-blue-400 bg-white dark:bg-gray-900 shadow-sm'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <BarChart className="w-3.5 h-3.5" />
                        {t('pages.mood.tabs.distribution')}
                      </motion.button>
                      <motion.button
                        id="tutorial-button-2"
                        onClick={() => setActiveSlide(2)}
                        className={`flex-shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 text-sm font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-2 rounded-md flex-1 ${activeSlide === 2
                            ? 'text-[#4169FF] dark:text-blue-400 bg-white dark:bg-gray-900 shadow-sm'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {t('pages.mood.tabs.diary')}
                      </motion.button>
                    </div>
                    <button id="tutorial-add-mood-button" type="button" onClick={handleAddMood} className="lifekpi-create-action inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white">{t('widgets.moodStats.addMood.title')}</button>
                    </div>
                  </>
                )}

                {/* Контент слайдов */}
                <div className="relative">
                  {/* Все слайды всегда в DOM для туториала, но скрыты через visibility/opacity */}
                  <div style={{
                    visibility: activeSlide === 0 ? 'visible' : 'hidden',
                    opacity: activeSlide === 0 ? 1 : 0,
                    position: activeSlide === 0 ? 'relative' : 'absolute',
                    width: '100%',
                    pointerEvents: activeSlide === 0 ? 'auto' : 'none'
                  }}>
                    <div id="tutorial-mood-analytics">
                      <MoodAnalytics
                        settings={settings}
                        onOpenForm={handleAddMood}
                        moods={moods}
                      />
                    </div>
                  </div>

                  <div style={{
                    visibility: activeSlide === 1 ? 'visible' : 'hidden',
                    opacity: activeSlide === 1 ? 1 : 0,
                    position: activeSlide === 1 ? 'relative' : 'absolute',
                    width: '100%',
                    pointerEvents: activeSlide === 1 ? 'auto' : 'none'
                  }}>
                    <div id="tutorial-mood-distribution">
                      <MoodDistributionChart
                        moods={moods}
                        settings={settings}
                      />
                    </div>
                  </div>

                  <div style={{
                    visibility: activeSlide === 2 ? 'visible' : 'hidden',
                    opacity: activeSlide === 2 ? 1 : 0,
                    position: activeSlide === 2 ? 'relative' : 'absolute',
                    width: '100%',
                    pointerEvents: activeSlide === 2 ? 'auto' : 'none'
                  }}>
                    <div id="tutorial-mood-calendar-and-history" className="grid grid-cols-1 lg:grid-cols-2 h-full relative">
                      <div id="tutorial-mood-calendar" className="flex flex-col pr-0 lg:pr-6">
                        <MoodCalendarPro
                          moods={moods}
                          settings={settings}
                        />
                      </div>
                      {/* Разделительная линия */}
                      <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-[1px] bg-gray-200 dark:bg-gray-700 -translate-x-1/2" />
                      <div id="tutorial-mood-list" className="flex flex-col min-h-0 h-full sm:h-auto pl-0 lg:pl-6">
                        <MoodList
                          moods={moods}
                          onSelect={handleEditMood}
                          onDelete={deleteMood}
                          onAddMood={handleAddMood}
                          settings={settings}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Компонент Факторы - отдельный блок, показывается только в разделе Распределение */}
          {moods.length > 0 && activeSlide === 1 && (
            <div className="mt-4 sm:mt-6">
              <div id="tutorial-mood-factors">
                <MoodFactorsHybrid
                  moods={moods}
                  settings={settings}
                />
              </div>
            </div>
          )}

          {showForm && (
            <MoodForm
              mood={selectedMood}
              onSubmit={handleSubmit}
              onClose={() => {
                setShowForm(false);
                setSelectedMood(null);
              }}
            />
          )}
          {/* {showMoodTest && (
          <MoodTest
            onClose={() => setShowMoodTest(false)}
            onShowMoodForm={(data) => {
              setShowMoodTest(false);
              setMoodFormData(data);
              setShowMoodForm(true);
            }}
          />
        )} */}
          {showMoodForm && (
            <MoodForm
              mood={selectedMood || undefined}
              initialData={moodFormData || undefined}
              onSubmit={handleSubmit}
              onClose={() => {
                setShowMoodForm(false);
                setMoodFormData(null);
                setSelectedMood(null);
              }}
            />
          )}

          {/* Модальное окно для добавления настроения на другой день */}
          {showAddMoodModal && (
            <>
              <div
                className="fixed inset-0 z-[9999] bg-slate-900/70"
                onClick={handleCancelAddMood}
                style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
              />
              <div
                className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-4"
                style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
              >
                <div
                  role="alertdialog"
                  className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg border-[0.5px] shadow-2xl w-full max-w-sm sm:max-w-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex flex-col space-y-3 p-4 sm:p-4 text-center sm:text-left">
                    <h3 className="text-base sm:text-sm font-medium tracking-[0.01625rem] text-gray-900 dark:text-white">
                      {t('widgets.moodStats.addAnotherDay.title')}
                    </h3>
                    <p className="text-sm sm:text-xs leading-6 sm:leading-5 tracking-[0.00875rem] text-gray-600 dark:text-gray-400">
                      {t('widgets.moodStats.addAnotherDay.description')}
                    </p>
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-700 flex flex-col-reverse gap-3 sm:gap-0 sm:flex-row sm:justify-end sm:space-x-4 p-4 pt-4">
                    <button
                      onClick={handleCancelAddMood}
                      className="relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-semibold transition-colors disabled:pointer-events-none bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 shadow-sm outline-[0.5px] -outline-offset-1 outline-gray-300 dark:outline-gray-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 min-h-10 sm:min-h-8 p-3 sm:p-2 text-base sm:text-sm leading-4 tracking-[0.00813rem] hover:bg-gray-200 dark:hover:bg-gray-600 h-10 sm:h-8 px-4 sm:px-[0.625rem] w-full sm:w-auto"
                      type="button"
                    >
                      {t('widgets.moodStats.addAnotherDay.cancel')}
                    </button>
                    <button
                      onClick={handleAddMoodForAnotherDay}
                      className="relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-semibold transition-colors disabled:pointer-events-none bg-[#4169FF] text-white shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 min-h-10 sm:min-h-8 p-3 sm:p-2 text-base sm:text-sm leading-4 tracking-[0.00813rem] hover:bg-blue-700 h-10 sm:h-8 px-4 sm:px-[0.625rem] w-full sm:w-auto"
                      type="button"
                    >
                      <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                      <span className="relative z-10">{t('widgets.moodStats.addAnotherDay.confirm')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Мобильная нижняя навигационная панель */}
      {moods.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg pointer-events-auto" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="grid grid-cols-3 h-16 pointer-events-auto">
            <button
              onClick={() => setActiveSlide(0)}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${activeSlide === 0
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400'
                }`}
            >
              <TrendingUp className={`w-5 h-5 ${activeSlide === 0 ? 'text-blue-600 dark:text-blue-400' : ''}`} />
              <span className="text-[10px] font-medium">{t('pages.mood.tabs.analytics')}</span>
            </button>
            <button
              onClick={() => setActiveSlide(1)}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${activeSlide === 1
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400'
                }`}
            >
              <BarChart className={`w-5 h-5 ${activeSlide === 1 ? 'text-blue-600 dark:text-blue-400' : ''}`} />
              <span className="text-[10px] font-medium">{t('pages.mood.tabs.distribution')}</span>
            </button>
            <button
              onClick={() => setActiveSlide(2)}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${activeSlide === 2
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400'
                }`}
            >
              <Calendar className={`w-5 h-5 ${activeSlide === 2 ? 'text-blue-600 dark:text-blue-400' : ''}`} />
              <span className="text-[10px] font-medium">{t('pages.mood.tabs.diary')}</span>
            </button>
          </div>
        </div>
      )}
          </div>

          {/* Туториал */}
          <MoodTutorial
            run={runTutorial}
            onComplete={handleTutorialComplete}
            onStepChange={(stepIndex) => {
              // Переключаем слайды при переходе к соответствующим шагам
              // Шаг 1 (индекс 0) - Кнопка добавления -> слайд не меняем
              // Шаг 2 (индекс 1) - Статистика -> слайд не меняем
              // Шаг 3 (индекс 2) - Анализ настроения -> слайд 0
              if (stepIndex === 2) {
                setActiveSlide(0);
              }
              // Шаг 4 (индекс 3) - Факторы -> не переключаем слайд (компонент всегда виден)
              // Шаг 5 (индекс 4) - Распределение -> слайд 1
              else if (stepIndex === 4) {
                setActiveSlide(1);
              }
              // Шаг 6 (индекс 5) - Календарь и История -> слайд 2
              else if (stepIndex === 5) {
                setActiveSlide(2);
              }
              // Шаг 7 (индекс 6) - Финальное сообщение -> слайд не меняем
            }}
          />
        </div>
      </div>
    </MoodDisplayProvider>
  );
}

function Mood() {
  return (
    <MoodLocalProvider><MoodDisplayProvider>
      <MoodContent />
    </MoodDisplayProvider></MoodLocalProvider>
  );
}

export default Mood;
