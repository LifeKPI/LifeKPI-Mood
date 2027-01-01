"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { AlertTriangle, ChevronDown, ChevronUp, CheckCircle2, Plus } from "lucide-react"
import { DatePicker } from '../ui/date-picker'
import type { Mood, MoodRating } from "../../types/mood"
import { moodEmojis, moodLabels } from "../../types/mood"
import MoodFactorsSelector from './MoodFactorsSelector'
import { useRef } from "react"
import { useMoodDisplay } from './MoodDisplayContext';
import { useLanguage } from '../../contexts/LanguageContext';
import Lottie from 'lottie-react';
import successAnimation from '../../../success.json';
import { motion, AnimatePresence } from 'framer-motion';
import { MODAL_ANIMATION, MODAL_ANIMATION_MOBILE, MODAL_TRANSITION, MODAL_OVERLAY_TRANSITION } from '../../utils/modalAnimation';

type MoodFormProps = {
  mood?: Mood | null
  onSubmit: (data: Omit<Mood, "id" | "userId" | "createdAt" | "updatedAt">) => Promise<void>
  onClose: () => void
  initialData?: {
    rating?: MoodRating
    factors?: string[]
    note?: string
    taskId?: string
    date?: string
  }
}

function MoodForm({ mood, onSubmit, onClose, initialData }: MoodFormProps) {
  const { showEmoji, toggleDisplay } = useMoodDisplay();
  const { t } = useLanguage();
  
  // Поэтапная система: 0 - настроение, 1 - факторы, 2 - заметки, 3 - успех
  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    rating: mood?.rating || initialData?.rating || (undefined as MoodRating | undefined),
    note: mood?.note || initialData?.note || "",
    factors: mood?.factors || initialData?.factors || [],
    date: mood?.date || initialData?.date || new Date().toISOString().split("T")[0],
  })
  // const [showFeelingPopover, setShowFeelingPopover] = useState(false) // УДАЛЕНО
  // const popoverRef = useRef<HTMLDivElement>(null) // УДАЛЕНО
  const [showCloseConfirmation, setShowCloseConfirmation] = useState(false);
  const [dontShowCloseConfirmation, setDontShowCloseConfirmation] = useState(false);
  const [showAllFactors, setShowAllFactors] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [dateError, setDateError] = useState(false);

  // Проверка возможности перехода к следующему шагу
  const canGoNext = () => {
    switch (currentStep) {
      case 0: // Настроение - нужно выбрать значение
        return formData.rating !== undefined;
      case 1: // Факторы - можно перейти всегда (необязательно)
        return true;
      case 2: // Заметки - можно перейти всегда (необязательно)
        return true;
      default:
        return false;
    }
  };

  // Переход к следующему шагу
  const handleNext = () => {
    if (currentStep < totalSteps - 1 && canGoNext()) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Переход к предыдущему шагу
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const adjustNoteHeight = (el?: HTMLTextAreaElement) => {
    const target = el ?? noteRef.current;
    if (!target) return;
    target.style.height = 'auto';
    target.style.height = `${target.scrollHeight}px`;
  };

  const getMoodLabel = (rating: MoodRating) => {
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
    'семья': 'family',
    'family': 'family',
    'отдых': 'rest',
    'rest': 'rest',
    'общение': 'communication',
    'communication': 'communication',
    'работа': 'work',
    'work': 'work',
    'обучение': 'education',
    'education': 'education',
    'сон': 'sleep',
    'sleep': 'sleep',
    'еда': 'food',
    'food': 'food',
    'спорт': 'sport',
    'sport': 'sport',
    'здоровье': 'health',
    'health': 'health',
    'музыка': 'music',
    'music': 'music',
    'фильмы': 'movies',
    'movies': 'movies',
    'книги': 'books',
    'books': 'books',
    'игры': 'games',
    'games': 'games',
    'путешествия': 'travel',
    'travel': 'travel',
    'хобби': 'hobby',
    'hobby': 'hobby',
    'творчество': 'creativity',
    'creativity': 'creativity',
    'финансы': 'finances',
    'finances': 'finances',
    'отношения': 'relationships',
    'relationships': 'relationships',
    'покупки': 'shopping',
    'shopping': 'shopping',
    'друзья': 'friends',
    'friends': 'friends',
    'погода': 'weather',
    'weather': 'weather',
    'события': 'events',
    'events': 'events',
    'лекарства': 'medicines',
    'medicines': 'medicines',
    'соц сети': 'socialMedia',
    'соцсети': 'socialMedia',
    'social media': 'socialMedia',
    'socialmedia': 'socialMedia',
    'прогулка': 'walk',
    'walk': 'walk',
    'праздничный день': 'holiday',
    'holiday': 'holiday',
    'молитва': 'prayer',
    'prayer': 'prayer',
    'другое': 'other',
    'other': 'other',
  };

  const translateFactor = (factor: string) => {
    const key = factorKeyByLabel[factor.trim().toLowerCase()];
    if (!key) return factor;
    return t(`widgets.moodStats.factors.${key}` as const);
  };

  useEffect(() => {
    adjustNoteHeight();
  }, [formData.note]);

  

  // Функция для проверки, были ли внесены изменения
  const hasUserData = () => {
    if (mood) {
      // Редактирование существующей записи
      const originalRating = mood.rating;
      const originalNote = mood.note || "";
      const originalFactors = mood.factors || [];
      const originalDate = mood.date || new Date().toISOString().split("T")[0];

      return (
        formData.rating !== originalRating ||
        formData.note.trim() !== originalNote ||
        JSON.stringify(formData.factors.sort()) !== JSON.stringify(originalFactors.sort()) ||
        formData.date !== originalDate
      );
    } else {
      // Создание новой записи - проверяем, есть ли данные отличные от значений по умолчанию
      const defaultRating = initialData?.rating || (3 as MoodRating);
      const defaultNote = initialData?.note || "";
      const defaultFactors = initialData?.factors || [];
      const defaultDate = new Date().toISOString().split("T")[0];

      return (
        formData.rating !== defaultRating ||
        formData.note.trim() !== defaultNote ||
        formData.factors.length > 0 ||
        formData.date !== defaultDate
      );
    }
  };

  // Функция для плавного закрытия
  const handleClose = () => {
    // Сбрасываем состояние формы только если это не редактирование существующей записи
    if (!mood) {
      setFormData({
        rating: (3 as MoodRating),
        note: "",
        factors: [],
        date: new Date().toISOString().split("T")[0],
      });
      setCurrentStep(0);
    }
    onClose();
  };

  // Функция для обработки попытки закрытия
  const handleCloseAttempt = () => {
    console.log('handleCloseAttempt called, hasUserData:', hasUserData());
    // Проверяем, не отключил ли пользователь подтверждение
    const skipConfirmation = localStorage.getItem('moodFormCloseSkipConfirmation') === 'true';
    // Если пользователь внес изменения и не отключил подтверждение, показываем предупреждение
    if (hasUserData() && !skipConfirmation) {
      setShowCloseConfirmation(true);
    } else {
      handleClose();
    }
  };

  // Функции для подтверждения закрытия
  const handleConfirmCloseWithReset = () => {
    if (dontShowCloseConfirmation) {
      localStorage.setItem('moodFormCloseSkipConfirmation', 'true');
    }
    setShowCloseConfirmation(false);
    setDontShowCloseConfirmation(false);
    // При подтверждении закрытия также сбрасываем состояние
    if (!mood) {
      setFormData({
        rating: (3 as MoodRating),
        note: "",
        factors: [],
        date: new Date().toISOString().split("T")[0],
      });
      setCurrentStep(0);
    }
    handleClose();
  };

  const handleCancelClose = () => {
    setShowCloseConfirmation(false);
    setDontShowCloseConfirmation(false);
  };

  

  // Обновляем форму при изменении mood (для редактирования) и корректно сбрасываем при создании новой записи
  useEffect(() => {
    if (mood) {
      const normalizedDate = (mood.date || new Date().toISOString()).split("T")[0];
      setFormData({
        rating: mood.rating as MoodRating,
        note: mood.note || "",
        factors: mood.factors || [],
        date: normalizedDate,
      });
      setCurrentStep(0);
    } else {
      // reset к дефолтным/initialData при создании новой записи
      setFormData({
        rating: initialData?.rating || undefined,
        note: initialData?.note || "",
        factors: initialData?.factors || [],
        date: initialData?.date || new Date().toISOString().split("T")[0],
      });
      setCurrentStep(0);
    }
  }, [mood, initialData]);

  useEffect(() => {
    // Закрытие по Escape
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCloseConfirmation) handleCancelClose();
        else handleCloseAttempt();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    }
  }, [handleCloseAttempt, showCloseConfirmation])

  // Эффект для конфетти внутри формы
  useEffect(() => {
    if (!showConfetti || !confettiCanvasRef.current) return;

    const canvas = confettiCanvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Устанавливаем размер canvas равным размеру контейнера
    const container = canvas.parentElement;
    if (!container) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();

    interface ConfettiParticle {
      color: string;
      x: number;
      y: number;
      diameter: number;
      tilt: number;
      tiltAngleIncrement: number;
      tiltAngle: number;
      particleSpeed: number;
    }

    const colors = [
      '#1677FF', '#4096FF', '#BAE0FF', '#E6F4FF', '#91CAFF', '#F5F5F5',
    ];

    const particles: ConfettiParticle[] = [];
    const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 20000), 150);

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        color: colors[Math.floor(Math.random() * colors.length)],
        x: Math.random() * canvas.width,
        y: -10,
        diameter: Math.random() * 6 + 4,
        tilt: 0,
        tiltAngleIncrement: Math.random() * 0.1 + 0.05,
        tiltAngle: 0,
        particleSpeed: Math.random() * 2 + 1,
      });
    }

    let animationFrameId: number;

    const drawParticle = (particle: ConfettiParticle) => {
      context.beginPath();
      context.lineWidth = particle.diameter;
      context.strokeStyle = particle.color;
      context.moveTo(particle.x + particle.tilt + (particle.diameter / 2), particle.y);
      context.lineTo(particle.x + particle.tilt, particle.y + particle.tilt + (particle.diameter / 2));
      context.stroke();
    };

    const updateConfetti = () => {
      let remainingParticles = 0;
      context.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i];
        particle.tiltAngle += particle.tiltAngleIncrement;
        particle.y += particle.particleSpeed;
        particle.tilt = Math.sin(particle.tiltAngle) * 15;

        if (particle.y <= canvas.height) {
          remainingParticles++;
          drawParticle(particle);
        }
      }

      if (remainingParticles === 0) {
        cancelAnimationFrame(animationFrameId);
        setShowConfetti(false);
      } else {
        animationFrameId = requestAnimationFrame(updateConfetti);
      }
    };

    animationFrameId = requestAnimationFrame(updateConfetti);

    // Автоматическая очистка через 2.5 секунды
    const timeout = setTimeout(() => {
      cancelAnimationFrame(animationFrameId);
      setShowConfetti(false);
    }, 2500);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(timeout);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [showConfetti]);

  // Закрытие popover при клике вне его (УДАЛЕНО)
  // useEffect(() => {
  //   if (!showFeelingPopover) return
  //   const handleClick = (e: MouseEvent) => {
  //     if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
  //       setShowFeelingPopover(false)
  //     }
  //   }
  //   document.addEventListener("mousedown", handleClick)
  //   return () => document.removeEventListener("mousedown", handleClick)
  // }, [showFeelingPopover])

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    // Если не на последнем шаге формы (шаг 2 - заметки), переходим к следующему
    if (currentStep < 2) {
      handleNext();
      return;
    }
    // На шаге 2 (заметки) - проверяем валидацию и отправляем форму
    if (currentStep === 2) {
      // Валидация: дата обязательна
      if (!formData.date || formData.date.trim() === '') {
        setDateError(true);
        return;
      }
      // Валидация: rating обязателен
      if (!formData.rating) {
        return;
      }
      setDateError(false);
      
      try {
        await onSubmit({
          rating: formData.rating,
          note: formData.note,
          factors: formData.factors,
          date: formData.date,
        });
        // Закрываем форму сразу после успешной отправки
        handleSuccessExit();
      } catch (error) {
        console.error('Error submitting mood:', error);
        // В случае ошибки не закрываем форму
      }
      return;
    }
  }

  // Обработка выхода из шага успеха
  const handleSuccessExit = () => {
    // Сбрасываем форму
    setFormData({
      rating: initialData?.rating || undefined,
      note: initialData?.note || "",
      factors: initialData?.factors || [],
      date: initialData?.date || new Date().toISOString().split("T")[0],
    });
    setCurrentStep(0);
    setShowConfetti(false);
    // Закрываем форму
    if (onClose) {
      onClose();
    }
  }

  // Обработка добавления настроения на другой день
  const handleAddAnotherDay = () => {
    // Сбрасываем форму, но оставляем текущую дату
    setFormData({
      rating: initialData?.rating || undefined,
      note: initialData?.note || "",
      factors: initialData?.factors || [],
      date: new Date().toISOString().split("T")[0],
    });
    setCurrentStep(0);
    setShowConfetti(false);
  }

  const toggleFactor = (factor: string) => {
    setFormData((prev) => ({
      ...prev,
      factors: prev.factors.includes(factor) ? prev.factors.filter((f) => f !== factor) : [...prev.factors, factor],
    }))
  }



  // const toggleFeeling = (feeling: string) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     feelings: prev.feelings.includes(feeling)
  //       ? prev.feelings.filter((f) => f !== feeling)
  //       : [...prev.feelings, feeling],
  //   }));
  // };

  const ratingBg = {
    1: 'bg-red-100 text-red-700',
    2: 'bg-orange-100 text-orange-700',
    3: 'bg-yellow-100 text-yellow-700',
    4: 'bg-blue-100 text-blue-700',
    5: 'bg-green-100 text-green-700',
  };

  const ratingBorder = {
    1: 'border-red-300',
    2: 'border-orange-300',
    3: 'border-yellow-300',
    4: 'border-blue-300',
    5: 'border-green-300',
  };

  const getRatingColor = (rating: 1 | 2 | 3 | 4 | 5): string => {
    switch (rating) {
      case 5: return 'text-green-600 dark:text-green-400'; // Отлично - зеленый
      case 4: return 'text-blue-500 dark:text-blue-400';    // Хорошо - синий
      case 3: return 'text-yellow-600 dark:text-yellow-400'; // Нормально - желтый
      case 2: return 'text-orange-600 dark:text-orange-400'; // Плохо - оранжевый
      case 1: return 'text-red-600 dark:text-red-400';     // Очень плохо - красный
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  // Закрытие по клику вне формы
  const modalRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        console.log('Click outside modal');
        handleCloseAttempt();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [handleCloseAttempt]);

  // Управление body стилями при открытии модального окна
  useEffect(() => {
    // Сохраняем текущие стили body
    const originalBodyStyle = {
      overflow: document.body.style.overflow,
      margin: document.body.style.margin,
      padding: document.body.style.padding,
      position: document.body.style.position,
      width: document.body.style.width,
      height: document.body.style.height
    };
    
    // Применяем стили для предотвращения скролла
    document.body.style.overflow = 'hidden';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.height = '100%';
    
    // Также применяем стили к html элементу
    const htmlElement = document.documentElement;
    htmlElement.style.overflow = 'hidden';
    htmlElement.style.margin = '0';
    htmlElement.style.padding = '0';
    
    // Восстанавливаем стили при закрытии
    return () => {
      document.body.style.overflow = originalBodyStyle.overflow;
      document.body.style.margin = originalBodyStyle.margin;
      document.body.style.padding = originalBodyStyle.padding;
      document.body.style.position = originalBodyStyle.position;
      document.body.style.width = originalBodyStyle.width;
      document.body.style.height = originalBodyStyle.height;
      
      // Восстанавливаем стили html элемента
      htmlElement.style.overflow = '';
      htmlElement.style.margin = '';
      htmlElement.style.padding = '';
    };
  }, []);

  // Определяем, мобильное ли устройство
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const animation = isMobile ? MODAL_ANIMATION_MOBILE : MODAL_ANIMATION;

  return (
    <AnimatePresence mode="wait">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={MODAL_OVERLAY_TRANSITION}
        className="fixed inset-0 top-0 left-0 right-0 bottom-0 z-[99999999] bg-black/70 flex sm:items-center sm:justify-center p-0"
        style={{ 
          isolation: 'isolate', 
          zIndex: 99999999,
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: `${window.visualViewport?.width ?? window.innerWidth}px`,
          height: `${window.visualViewport?.height ?? window.innerHeight}px`,
          margin: 0,
          padding: 0
        }}
        onClick={(e) => {
          // Закрываем форму только при клике на overlay (не на дочерние элементы)
          // И не закрываем, если клик находится внутри DatePicker
          const target = e.target as HTMLElement;
          const isInsideDatePicker = target.closest('[data-date-picker]') || target.closest('[data-date-picker-overlay]');
          if (e.target === e.currentTarget && !isInsideDatePicker) {
            handleCloseAttempt();
          }
        }}
      >
        <motion.div 
          ref={modalRef} 
          initial={animation.initial}
          animate={animation.animate}
          exit={animation.exit}
          transition={MODAL_TRANSITION}
          className="bg-white dark:bg-gray-800 rounded-none sm:rounded-xl shadow-lg w-full h-full sm:w-full sm:max-w-md sm:h-auto sm:max-h-[80vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
          data-mood-form="true"
        >
        <div className="sticky top-0 bg-white dark:bg-gray-800 z-10 p-3 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 rounded-t-none sm:rounded-t-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              {mood ? t('widgets.moodStats.form.editEntry') : t('widgets.moodStats.form.newEntry')}
            </h2>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-700 dark:scrollbar-track-gray-900 relative">
          {/* Canvas для конфетти внутри формы */}
          {showConfetti && (
            <canvas
              ref={confettiCanvasRef}
              className="absolute inset-0 pointer-events-none z-10"
              style={{ top: 0, left: 0, right: 0, bottom: 0 }}
            />
          )}
          <form id="mood-form" onSubmit={handleSubmit} className="space-y-3 p-3 pb-20 sm:pb-3 relative z-0">
            {/* Шаг 0: Выбор настроения */}
            {currentStep === 0 && (
              <div className="flex flex-col justify-center items-center min-h-[60vh] sm:min-h-0 sm:space-y-3 space-y-3">
                <div className="text-center mb-3">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {t('widgets.moodStats.form.howDoYouFeel')}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:flex sm:justify-center sm:items-center sm:gap-2">
                  {[1,2,3].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, rating: rating as MoodRating }))}
                      className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95
                        ${formData.rating === rating
                          ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500 dark:border-blue-400 shadow-md'
                          : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                      {showEmoji ? (
                        <span className="text-2xl mb-1">{moodEmojis[rating as MoodRating]}</span>
                      ) : (
                        <span className={`text-xl font-bold mb-1 ${getRatingColor(rating as 1|2|3|4|5)}`}>
                          {rating}
                        </span>
                      )}
                      <span className={`text-xs font-medium text-center leading-tight ${
                        formData.rating === rating
                          ? 'text-blue-700 dark:text-blue-300'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}>
                        {getMoodLabel(rating as MoodRating)}
                      </span>
                    </button>
                  ))}
                  <div className="col-span-3 flex justify-center items-center gap-2 sm:hidden">
                    {[4,5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, rating: rating as MoodRating }))}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95
                          ${formData.rating === rating
                            ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500 dark:border-blue-400 shadow-md'
                            : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                      >
                        {showEmoji ? (
                          <span className="text-2xl mb-1">{moodEmojis[rating as MoodRating]}</span>
                        ) : (
                          <span className={`text-xl font-bold mb-1 ${getRatingColor(rating as 1|2|3|4|5)}`}>
                            {rating}
                          </span>
                        )}
                        <span className={`text-xs font-medium text-center leading-tight ${
                          formData.rating === rating
                            ? 'text-blue-700 dark:text-blue-300'
                            : 'text-gray-700 dark:text-gray-300'
                        }`}>
                          {getMoodLabel(rating as MoodRating)}
                        </span>
                      </button>
                    ))}
                  </div>
                  {[4,5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, rating: rating as MoodRating }))}
                      className={`hidden sm:flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95
                        ${formData.rating === rating
                          ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500 dark:border-blue-400 shadow-md'
                          : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                      {showEmoji ? (
                        <span className="text-2xl mb-1">{moodEmojis[rating as MoodRating]}</span>
                      ) : (
                        <span className={`text-xl font-bold mb-1 ${getRatingColor(rating as 1|2|3|4|5)}`}>
                          {rating}
                        </span>
                      )}
                      <span className={`text-xs font-medium text-center leading-tight ${
                        formData.rating === rating
                          ? 'text-blue-700 dark:text-blue-300'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}>
                      {getMoodLabel(rating as MoodRating)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Шаг 1: Факторы настроения */}
            {currentStep === 1 && (
              <div className="space-y-3">
                <div className="text-center pt-4 sm:pt-0 mb-3">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {t('widgets.moodStats.form.whatInfluenced')}
                  </h3>
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                      // Отношения
                      { name: 'Семья', emoji: '👨‍👩‍👧‍👦' },
                      { name: 'Отдых', emoji: '😌' },
                      { name: 'Общение', emoji: '💬' },
                      // Работа и учеба
                      { name: 'Работа', emoji: '💼' },
                      { name: 'Обучение', emoji: '📖' },
                      // Здоровье и самочувствие
                      { name: 'Сон', emoji: '😴' },
                      { name: 'Еда', emoji: '🍔' },
                      { name: 'Спорт', emoji: '💪' },
                      { name: 'Здоровье', emoji: '💚' },
                    ].map((factor) => {
                      const isSelected = formData.factors.includes(factor.name);
                      return (
                        <button
                          key={factor.name}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setFormData((prev) => ({
                                ...prev,
                                factors: prev.factors.filter(f => f !== factor.name)
                              }));
                            } else {
                              setFormData((prev) => ({
                                ...prev,
                                factors: [...prev.factors, factor.name]
                              }));
                            }
                          }}
                          className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95
                            ${isSelected
                              ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500 dark:border-blue-400 shadow-md'
                              : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                          <span className="text-xl mb-1">{factor.emoji}</span>
                          <span className={`text-[10px] font-medium text-center leading-tight ${
                            isSelected
                              ? 'text-blue-700 dark:text-blue-300'
                              : 'text-gray-700 dark:text-gray-300'
                          }`}>
                            {translateFactor(factor.name)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  
                  {/* Кнопка разворачивания/сворачивания */}
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllFactors(!showAllFactors)}
                      className="flex items-center gap-2 px-3 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      {showAllFactors ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          {t('widgets.moodStats.form.hideAllFactors')}
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          {t('widgets.moodStats.form.showAllFactors')}
                        </>
                      )}
                    </button>
                  </div>

                  {/* Остальные факторы (свернуты по умолчанию) */}
                  {showAllFactors && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                      {[
                        // Развлечения (продолжение)
                        { name: 'Музыка', emoji: '🎵' },
                        { name: 'Фильмы', emoji: '🎬' },
                        { name: 'Книги', emoji: '📚' },
                        { name: 'Игры', emoji: '🎮' },
                        // Другое
                        { name: 'Путешествия', emoji: '✈️' },
                        { name: 'Хобби', emoji: '🎨' },
                        { name: 'Творчество', emoji: '✨' },
                        { name: 'Финансы', emoji: '💰' },
                        { name: 'Отношения', emoji: '❤️' },
                        { name: 'Покупки', emoji: '🛍️' },
                        { name: 'Друзья', emoji: '🤝' },
                        { name: 'Погода', emoji: '🌤️' },
                        { name: 'События', emoji: '📅' },
                        { name: 'Лекарства', emoji: '💊' },
                        { name: 'Соц сети', emoji: '📱' },
                        { name: 'Прогулка', emoji: '🚶' },
                        { name: 'Праздничный день', emoji: '🎉' },
                        { name: 'Молитва', emoji: '🙏' },
                        { name: 'Другое', emoji: '➕' },
                      ].map((factor) => {
                        const isSelected = formData.factors.includes(factor.name);
                        return (
                          <button
                            key={factor.name}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setFormData((prev) => ({
                                  ...prev,
                                  factors: prev.factors.filter(f => f !== factor.name)
                                }));
                              } else {
                                setFormData((prev) => ({
                                  ...prev,
                                  factors: [...prev.factors, factor.name]
                                }));
                              }
                            }}
                            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95
                              ${isSelected
                                ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500 dark:border-blue-400 shadow-md'
                                : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                          >
                            <span className="text-xl mb-1">{factor.emoji}</span>
                            <span className={`text-[10px] font-medium text-center leading-tight ${
                              isSelected
                                ? 'text-blue-700 dark:text-blue-300'
                                : 'text-gray-700 dark:text-gray-300'
                            }`}>
                              {translateFactor(factor.name)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Шаг 2: Заметки */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    {t('widgets.moodStats.form.notes')}
                  </h3>
                </div>
                
                <div className="space-y-3">
                  {/* Поле для заметок */}
                  <div className="w-full">
                    <textarea
                      ref={noteRef}
                      value={formData.note}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, note: e.target.value }));
                        adjustNoteHeight(e.currentTarget);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-y min-h-[200px] sm:min-h-[100px]"
                      placeholder={t('widgets.moodStats.form.notePlaceholder')}
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                  
                  {/* Дата */}
                  <div className="w-full">
                    <DatePicker
                      value={formData.date ? new Date(formData.date + 'T00:00:00') : undefined}
                      onChange={(date) => {
                        if (date) {
                          // Форматируем дату в YYYY-MM-DD без учета часового пояса
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          const dateStr = `${year}-${month}-${day}`;
                          setFormData((prev) => ({ 
                            ...prev, 
                            date: dateStr
                          }));
                          setDateError(false);
                        } else {
                          setFormData((prev) => ({ 
                            ...prev, 
                            date: ''
                          }));
                          setDateError(true);
                        }
                      }}
                      placeholder={t('widgets.moodStats.form.selectDate')}
                      className={`w-full ${dateError ? 'border-red-500 focus:ring-red-500' : ''}`}
                      dense
                    />
                    {dateError && (
                      <p className="mt-1 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {t('widgets.moodStats.form.dateRequired')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Шаг 3: Успех */}
            {currentStep === 3 && (
              <div className="space-y-3 text-center py-4">
                <div className="flex justify-center mb-3">
                  <Lottie 
                    animationData={successAnimation} 
                    loop={false}
                    autoplay={true}
                    style={{ width: '80px', height: '80px' }}
                  />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {mood ? t('widgets.moodStats.form.savedChanges') : t('widgets.moodStats.form.great')}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                    {mood
                      ? t('widgets.moodStats.form.successUpdated')
                      : t('widgets.moodStats.form.successCreated')
                    }
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 justify-center pt-3">
                  {!mood && (
                    <button
                      type="button"
                      onClick={handleAddAnotherDay}
                      className="relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-semibold disabled:pointer-events-none bg-[#4169FF] text-white transition-opacity disabled:opacity-50 shadow-md min-h-8 p-2 text-sm leading-4 tracking-[0.00813rem] hover:bg-blue-700 h-8 px-[0.625rem]"
                    >
                      <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                      <Plus className="w-3 h-3 relative z-10" />
                    <span className="relative z-10">{t('widgets.moodStats.form.addMoodForAnotherDay')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSuccessExit}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      mood
                        ? 'text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700'
                        : 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {mood ? t('widgets.moodStats.form.done') : t('widgets.moodStats.form.exit')}
                  </button>
                </div>
              </div>
            )}

          </form>
        </div>

        {/* Кнопки навигации - внизу для мобильной версии */}
        {currentStep !== 3 && (
          <div className="sticky bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-3 pb-4 sm:p-3 sm:relative sm:border-t-0 sm:rounded-b-xl z-20" style={{ paddingBottom: `calc(1rem + env(safe-area-inset-bottom))` }}>
            <div className="flex justify-between items-center gap-2">
              {currentStep > 0 ? (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors"
                >
                  {t('widgets.moodStats.form.back')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCloseAttempt}
                  className="group relative overflow-hidden rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-700 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white dark:border-gray-600 dark:text-gray-300 dark:hover:border-red-600 dark:hover:bg-red-600 dark:hover:text-white"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 to-white opacity-0 mix-blend-hard-light transition-opacity group-hover:opacity-30" />
                  <span className="relative">{t('widgets.moodStats.form.cancel')}</span>
                </button>
              )}
              
              <button
                type="submit"
                form="mood-form"
                disabled={!canGoNext()}
                className={`relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg font-semibold disabled:pointer-events-none transition-opacity shadow-md min-h-8 p-2 text-sm leading-4 tracking-[0.00813rem] h-8 px-[0.625rem] flex-1 sm:flex-initial ${
                  canGoNext()
                    ? 'bg-[#4169FF] text-white hover:bg-blue-700'
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed opacity-50'
                }`}
              >
                {canGoNext() && (
                  <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                )}
                <span className="relative z-10">
                  {currentStep === 2
                    ? (mood ? t('widgets.moodStats.form.save') : t('widgets.moodStats.form.add'))
                    : t('widgets.moodStats.form.next')}
                </span>
              </button>
            </div>
          </div>
        )}
        </motion.div>

      {/* Модальное окно подтверждения закрытия */}
      <AnimatePresence>
        {showCloseConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={MODAL_OVERLAY_TRANSITION}
            className="fixed inset-0 bg-black/50 z-[100000000] flex items-center justify-center p-4"
            style={{ top: 0, left: 0, right: 0, bottom: 0, width: '100vw', height: '100vh' }}
            onClick={(e) => {
              e.stopPropagation()
              e.preventDefault()
            }}
            onMouseDown={(e) => {
              e.stopPropagation()
            }}
          >
            <motion.div
              initial={MODAL_ANIMATION.initial}
              animate={MODAL_ANIMATION.animate}
              exit={MODAL_ANIMATION.exit}
              transition={MODAL_TRANSITION}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="mood-close-title"
              aria-describedby="mood-close-description"
              className="z-50 w-full max-w-sm overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800 max-h-[calc(100dvh-2rem)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-3 p-4 sm:p-5">
                <h2 id="mood-close-title" className="text-base font-semibold leading-6 text-gray-900 dark:text-white">
                  {t('widgets.moodStats.form.closeTitle')}
                </h2>
                <p id="mood-close-description" className="text-sm leading-5 text-gray-600 dark:text-gray-400">
                  {mood && mood.id ? t('widgets.moodStats.form.closeEditWarning') : t('widgets.moodStats.form.closeNewWarning')}
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="dontShowCloseConfirmation"
                    checked={dontShowCloseConfirmation}
                    onChange={(e) => setDontShowCloseConfirmation(e.target.checked)}
                    className="h-4 w-4 shrink-0 rounded border-gray-300 bg-gray-100 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:ring-offset-gray-800"
                  />
                  <label htmlFor="dontShowCloseConfirmation" className="cursor-pointer text-sm leading-5 text-gray-600 dark:text-gray-400">
                    {t('widgets.moodStats.list.dontShowAgain')}
                  </label>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-gray-200 p-4 dark:border-gray-700 sm:px-5">
                <button
                  onClick={handleCancelClose}
                  className="group relative inline-flex min-h-10 items-center justify-center overflow-hidden rounded-lg bg-gray-100 px-4 text-sm font-semibold text-gray-700 transition-colors hover:bg-red-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-red-600 dark:hover:text-white"
                  type="button"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 to-white opacity-0 mix-blend-hard-light transition-opacity group-hover:opacity-30" />
                  <span className="relative">{t('widgets.moodStats.form.cancel')}</span>
                </button>
                <button
                  onClick={handleConfirmCloseWithReset}
                  className="relative inline-flex min-h-10 items-center justify-center overflow-hidden rounded-lg bg-[#4169FF] px-4 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                  type="button"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light" />
                  <span className="relative">{t('widgets.moodStats.form.closeConfirm')}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  )
}

export default MoodForm

// Добавляем функцию для определения цвета приоритета
function getPriorityColor(priority: string) {
  switch (priority?.toLowerCase()) {
    case 'high':
      return 'bg-red-500';
    case 'medium':
      return 'bg-yellow-500';
    case 'low':
      return 'bg-green-500';
    default:
      return 'bg-gray-500';
  }
}

