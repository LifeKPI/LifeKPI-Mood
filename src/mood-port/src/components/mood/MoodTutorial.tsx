'use client';

import { useEffect } from 'react';
import Joyride, { CallBackProps, STATUS, Step, TooltipRenderProps } from '../../joyride.js';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { createConfettiEffect } from '../../utils/confetti';

type MoodTutorialProps = {
  run: boolean;
  onComplete: () => void;
  onStepChange?: (stepIndex: number) => void;
};

const tutorialSteps: Step[] = [
  {
    target: '#tutorial-add-mood-button',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Добавление настроения
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Нажмите сюда, чтобы записать, какое у вас сейчас настроение.
        </p>
      </div>
    ),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '#tutorial-mood-stats',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Статистика
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Здесь видно, как часто вы отмечаете настроение и сколько дней подряд без пропусков.
        </p>
      </div>
    ),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '#tutorial-mood-content-container',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Анализ настроения
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Этот график показывает, как меняется ваше настроение со временем.
        </p>
      </div>
    ),
    placement: 'top',
    disableBeacon: true,
    disableScrolling: false,
  },
  {
    target: '#tutorial-mood-content-container',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Частые факторы
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Здесь показано, что чаще всего влияет на ваше настроение.
        </p>
      </div>
    ),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '#tutorial-mood-content-container',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Распределение эмоций
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Эта схема показывает, сколько раз вы чувствовали себя плохо, нормально или хорошо.
        </p>
      </div>
    ),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: '#tutorial-mood-content-container',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Дневник
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Здесь календарь и список всех ваших записей по дням.
        </p>
      </div>
    ),
    placement: 'bottom',
    disableBeacon: true,
  },
  {
    target: 'body',
    content: (
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>
          Готовы начать!
        </h3>
        <p style={{ fontSize: '12px', lineHeight: '1.4' }}>
          Отмечайте настроение каждый день, чтобы лучше понимать себя.
        </p>
      </div>
    ),
    placement: 'center',
    disableBeacon: true,
    disableScrolling: true,
  },
];

const englishTutorialText = [
  ['Add your mood', 'Select here to record how you feel right now.'],
  ['Statistics', 'See how often you record your mood and your current streak.'],
  ['Mood analysis', 'This chart shows how your mood changes over time.'],
  ['Frequent factors', 'See what most often influences your mood.'],
  ['Mood distribution', 'See how often you have felt bad, neutral or good.'],
  ['Diary', 'Your calendar and all your daily entries are here.'],
  ['Ready to start!', 'Record your mood each day to understand yourself better.'],
];
const englishTutorialSteps: Step[] = tutorialSteps.map((step, index) => ({
  ...step,
  content: <div><h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '6px' }}>{englishTutorialText[index][0]}</h3><p style={{ fontSize: '12px', lineHeight: '1.4' }}>{englishTutorialText[index][1]}</p></div>,
}));

// Кастомный компонент для tooltip с русским текстом
function CustomTooltip({
  index,
  isLastStep,
  size,
  step,
  backProps,
  closeProps,
  primaryProps,
  tooltipProps,
  isDark,
  onComplete,
}: TooltipRenderProps & { isDark: boolean; onComplete?: () => void }) {
  const { language } = useLanguage();
  const currentStep = index + 1;
  const totalSteps = size;
  const isCenterStep = step.placement === 'center';
  
  // Сохраняем оригинальные обработчики
  const originalPrimaryClick = primaryProps?.onClick;
  const originalCloseClick = closeProps?.onClick;
  const { onClick: _, ...restPrimaryProps } = primaryProps || {};
  const { onClick: __, ...restCloseProps } = closeProps || {};

  return (
    <div
      {...tooltipProps}
      style={{
        ...((tooltipProps as any).style || {}),
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        borderRadius: isCenterStep ? '12px' : '8px',
        padding: isCenterStep ? '20px' : '12px',
        color: isDark ? '#f9fafb' : '#111827',
        maxWidth: isCenterStep ? '360px' : '280px',
        pointerEvents: 'auto',
      }}
    >
      <div style={{ position: 'relative' }}>
        {/* Кнопка закрытия (крестик) в правом верхнем углу */}
        <button
          {...restCloseProps}
          onClick={(e) => {
            e.stopPropagation();
            // Сначала вызываем оригинальный обработчик для корректного завершения Joyride
            if (originalCloseClick) {
              originalCloseClick(e);
            }
            // Затем закрываем туториал
            if (onComplete) {
              onComplete();
            }
          }}
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 24,
            height: 24,
            borderRadius: '9999px',
            border: 'none',
            background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
            color: isDark ? '#9ca3af' : '#6b7280',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            fontSize: '16px',
            lineHeight: 1,
            pointerEvents: 'auto',
            zIndex: 10,
            ...(restCloseProps?.style || {}),
          }}
          aria-label={language === 'ru' ? 'Закрыть обучение' : 'Close tutorial'}
        >
          ×
        </button>

        {/* Счетчик шагов в правом верхнем углу */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            right: '28px', // немного левее крестика
            fontSize: '11px',
            color: isDark ? '#9ca3af' : '#6b7280',
          }}
        >
          {language === 'ru' ? `Шаг ${currentStep} из ${totalSteps}` : `Step ${currentStep} of ${totalSteps}`}
        </div>

        {step.title && (
          <div
            style={{
              fontSize: isCenterStep ? '18px' : '14px',
              fontWeight: 'bold',
              marginBottom: isCenterStep ? '12px' : '6px',
              color: isDark ? '#ffffff' : '#111827',
              paddingRight: '70px', // Отступ для счетчика
              textAlign: isCenterStep ? 'center' : 'left',
            }}
          >
            {step.title}
          </div>
        )}
        <div
          style={{
            padding: isCenterStep ? '8px 0' : '4px 0',
            color: isDark ? '#d1d5db' : '#4b5563',
            fontSize: isCenterStep ? '14px' : '12px',
            lineHeight: '1.5',
            textAlign: isCenterStep ? 'center' : 'left',
          }}
        >
          {step.content}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '12px',
            gap: '8px',
          }}
        >
          {index > 0 && (
            <button
              {...backProps}
              onClick={(e) => {
                e.stopPropagation();
                if (backProps?.onClick) {
                  backProps.onClick(e);
                }
              }}
              style={{
                color: '#3b82f6',
                fontSize: '12px',
                padding: '6px 12px',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontWeight: '500',
                pointerEvents: 'auto',
              }}
            >
              {language === 'ru' ? 'Назад' : 'Back'}
            </button>
          )}
          <div style={{ flex: 1 }} /> {/* Spacer */}
          {!isLastStep && (
            <button
              {...primaryProps}
              onClick={(e) => {
                e.stopPropagation();
                if (primaryProps?.onClick) {
                  primaryProps.onClick(e);
                }
              }}
              style={{
                backgroundColor: '#3b82f6',
                fontSize: '12px',
                padding: '6px 12px',
                borderRadius: '6px',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
                pointerEvents: 'auto',
              }}
            >
              {language === 'ru' ? 'Далее' : 'Next'}
            </button>
          )}
          {isLastStep && (
            <button
              {...restPrimaryProps}
              onClick={(e) => {
                e.stopPropagation();
                createConfettiEffect();
                // Вызываем оригинальный обработчик из primaryProps
                if (originalPrimaryClick) {
                  originalPrimaryClick(e);
                }
              }}
              style={{
                backgroundColor: '#3b82f6',
                fontSize: '12px',
                padding: '6px 12px',
                borderRadius: '6px',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
                pointerEvents: 'auto',
                ...(restPrimaryProps.style || {}),
              }}
            >
              {language === 'ru' ? 'Начать' : 'Start'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MoodTutorial({
  run,
  onComplete,
  onStepChange
}: MoodTutorialProps) {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const isDark = theme === 'dark' || document.documentElement.classList.contains('dark');

  // Проверяем наличие первого элемента перед запуском
  useEffect(() => {
    if (run) {
      const firstTarget = document.querySelector('#tutorial-add-mood-button');
      if (!firstTarget) {
        console.warn('First tutorial step target not found: #tutorial-add-mood-button');
      } else {
        console.log('First tutorial step target found, starting tutorial from step 0');
      }
    }
  }, [run]);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type, index, action } = data;

    // Логируем для отладки
    console.log('Joyride callback:', { status, type, index, action });

    // Завершение тура
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      // Если тур завершился на последнем шаге (индекс 6 = шаг 7), показываем конфетти
      if (index === 6 || (index !== undefined && index === tutorialSteps.length - 1)) {
        createConfettiEffect();
      }
      onComplete();
      return;
    }

    // Переключаем слайды ровно в момент, когда Joyride показывает новый шаг
    // Обрабатываем инициализацию и переходы между шагами
    if (index !== undefined && onStepChange) {
      // Для первого шага (index 0) не переключаем слайд, так как это кнопка добавления
      // Для остальных шагов переключаем слайд
      if (index > 0 && (type === 'step:before' || type === 'step:after')) {
        onStepChange(index);
      }
    }
  };

  return (
    <Joyride
      steps={language === 'en' ? englishTutorialSteps : tutorialSteps}
      run={run}
      continuous
      showProgress={false}
      showSkipButton={false}
      callback={handleJoyrideCallback}
      scrollToFirstStep
      disableOverlayClose
      tooltipComponent={(props) => <CustomTooltip {...props} isDark={isDark} onComplete={onComplete} />}
      disableScrolling={false}
      hideCloseButton={false}
      // Allow clicking highlighted UI elements (otherwise the tutorial feels "unclickable")
      spotlightClicks
      floaterProps={{
        styles: {
          floater: {
            pointerEvents: 'auto',
          },
        },
      }}
      styles={{
        options: {
          primaryColor: '#3b82f6',
          // Используем разумный z-index, который всё ещё выше большинства элементов
          zIndex: 100000,
        },
        spotlight: {
          borderRadius: '8px',
        },
        overlay: {
          fill: 'rgba(0, 0, 0, 0.6)',
        },
        beacon: {
          display: 'none',
        },
        tooltip: {
          pointerEvents: 'auto',
        },
        tooltipContainer: {
          pointerEvents: 'auto',
        },
      }}
    />
  );
}
