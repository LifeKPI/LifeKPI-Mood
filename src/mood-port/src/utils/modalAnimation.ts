/**
 * Константы анимации для всех модальных окон в приложении
 * Используются для единообразного поведения всех модальных окон
 */

// Анимация для десктопных модальных окон (fade-in + scale)
export const MODAL_ANIMATION = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

// Анимация для мобильных модальных окон (только fade-in, без scale)
export const MODAL_ANIMATION_MOBILE = {
  initial: { opacity: 0, scale: 1 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 1 },
};

// Настройки перехода для анимации
export const MODAL_TRANSITION = {
  duration: 0.2,
  ease: 'easeOut' as const,
};

// Настройки перехода для overlay (фон)
export const MODAL_OVERLAY_TRANSITION = {
  duration: 0.2,
};

