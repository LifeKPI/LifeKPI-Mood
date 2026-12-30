import { useState, useEffect } from 'react';

const USER_FACTORS_KEY = 'mood_user_factors';
const FAVORITE_FACTORS_KEY = 'mood_favorite_factors';

export function useMoodFactors() {
  const [userFactors, setUserFactors] = useState<string[]>([]);
  const [favoriteFactors, setFavoriteFactors] = useState<string[]>([]);

  // Загружаем пользовательские факторы из localStorage
  useEffect(() => {
    const saved = localStorage.getItem(USER_FACTORS_KEY);
    if (saved) {
      try {
        const factors = JSON.parse(saved);
        if (Array.isArray(factors)) {
          setUserFactors(factors);
        }
      } catch (error) {
        console.error('Error loading user mood factors:', error);
      }
    }
  }, []);

  // Загружаем избранные факторы из localStorage
  useEffect(() => {
    const saved = localStorage.getItem(FAVORITE_FACTORS_KEY);
    if (saved) {
      try {
        const factors = JSON.parse(saved);
        if (Array.isArray(factors)) {
          setFavoriteFactors(factors);
        }
      } catch (error) {
        console.error('Error loading favorite mood factors:', error);
      }
    }
  }, []);

  // Получаем все доступные факторы (встроенные + пользовательские)
  const getAllFactors = () => {
    const builtInFactors = [
      'Хобби', 'Работа', 'Семья', 'Здоровье', 'Спорт', 'Сон', 'Питание',
      'Творчество', 'Отдых', 'Общение', 'Погода', 'Финансы'
    ];
    return [...builtInFactors, ...userFactors];
  };

  // Переключаем избранный статус фактора
  const toggleFavorite = (factor: string) => {
    const newFavorites = favoriteFactors.includes(factor)
      ? favoriteFactors.filter(f => f !== factor)
      : [...favoriteFactors, factor];
    
    setFavoriteFactors(newFavorites);
    localStorage.setItem(FAVORITE_FACTORS_KEY, JSON.stringify(newFavorites));
  };

  // Проверяем, является ли фактор избранным
  const isFavorite = (factor: string) => favoriteFactors.includes(factor);

  // Сортируем факторы: избранные вверху, остальные по алфавиту
  const sortFactors = (factors: string[]) => {
    return factors.sort((a, b) => {
      const aIsFavorite = isFavorite(a);
      const bIsFavorite = isFavorite(b);
      
      if (aIsFavorite && !bIsFavorite) return -1;
      if (!aIsFavorite && bIsFavorite) return 1;
      return a.localeCompare(b);
    });
  };

  return {
    userFactors,
    favoriteFactors,
    getAllFactors,
    toggleFavorite,
    isFavorite,
    sortFactors
  };
}
