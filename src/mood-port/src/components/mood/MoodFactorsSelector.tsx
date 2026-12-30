'use client';

import React, { useState } from 'react';
import { X, Plus, Star, Sun, Briefcase, Users, Heart, Smile, ChevronDown, Home, Car, Music, ShoppingBag, MapPin, Clock, Shield, Trophy, Palette, Dumbbell, Utensils, TreePine, GraduationCap, Smartphone, Moon, AlertCircle, AlertTriangle, CheckCircle, Puzzle, MessageSquare, Repeat, User, Film, TrendingUp, TrendingDown, DollarSign, PiggyBank, Eye, UserPlus, UserMinus, Calendar, Presentation, Crown, Percent, Calculator, FileText, Sparkles, Hammer, ChefHat, Shirt, Sofa, Package, Flower, Dog, Bus, ParkingCircle, Train, Bike, Map, Share2, Newspaper, ShoppingCart, Play, Laptop, CloudRain, Snowflake, Thermometer, Wind, Cloud, Leaf } from 'lucide-react';
import { useMoodFactors } from '../../hooks/useMoodFactors';

type MoodFactorsSelectorProps = {
  selectedFactors: string[];
  onFactorsChange: (factors: string[]) => void;
  availableFactors?: string[];
  onRemoveFactor?: (factor: string) => void;
};

// Маппинг иконок для каждого фактора
const factorIconMap: Record<string, string> = {
  // Здоровье и самочувствие
  'Хороший сон': 'moon',
  'Плохой сон': 'moon',
  'Физическая активность': 'dumbbell',
  'Здоровое питание': 'utensils',
  'Стресс': 'alert-circle',
  'Усталость': 'battery',
  'Погода': 'sun',
  
  // Работа и продуктивность
  'Успешное завершение задачи': 'check-circle',
  'Перегрузка': 'alert-triangle',
  'Сложная задача': 'puzzle',
  'Критика': 'message-square',
  'Хорошие отношения с коллегами': 'users',
  'Рутинная работа': 'repeat',
  
  // Отношения и общение
  'Встреча с друзьями': 'users',
  'Семейное время': 'home',
  'Романтические отношения': 'heart',
  'Конфликт с близкими': 'alert-triangle',
  'Поддержка от других': 'shield',
  'Одиночество': 'user',
  
  // Хобби и развлечения
  'Музыка': 'music',
  'Просмотр фильма': 'film',
  'Чтение книги': 'book',
  'Спорт': 'dumbbell',
  'Путешествия': 'plane',
  'Отдых': 'coffee',
  'Прогулка': 'walking',
  'Прогулки': 'walking',
  'Праздничный день': 'calendar',
  
  // Достижения и цели
  'Достижение цели': 'target',
  'Прогресс в проекте': 'trending-up',
  'Мотивация': 'zap',
  'Уверенность': 'shield',
  'Гордость': 'star',
  'Удовлетворение': 'smile',
  
  // Финансы и материальное
  'Финансовая прибыль': 'dollar-sign',
  'Покупка': 'shopping-bag',
  'Экономия денег': 'piggy-bank',
  'Финансовые потери': 'trending-down',
  'Долги': 'credit-card',
  'Подарки': 'gift',
  
  // Духовность и личностный рост
  'Медитация': 'compass',
  'Молитва': 'heart',
  'Благодарность': 'heart',
  'Любовь к себе': 'star',
  'Самопознание': 'eye',
  'Внутренний покой': 'waves',
  'Надежда': 'sun'
};

// Упрощенная база факторов влияния на настроение
const extendedMoodFactors = {
  'Здоровье и самочувствие': [
    'Хороший сон',
    'Плохой сон',
    'Физическая активность',
    'Здоровое питание',
    'Стресс',
    'Усталость',
    'Погода'
  ],
  'Работа и продуктивность': [
    'Успешное завершение задачи',
    'Перегрузка',
    'Сложная задача',
    'Критика',
    'Хорошие отношения с коллегами',
    'Рутинная работа'
  ],
  'Отношения и общение': [
    'Встреча с друзьями',
    'Семейное время',
    'Романтические отношения',
    'Конфликт с близкими',
    'Поддержка от других',
    'Одиночество'
  ],
  'Хобби и развлечения': [
    'Музыка',
    'Просмотр фильма',
    'Чтение книги',
    'Спорт',
    'Путешествия',
    'Отдых'
  ],
  'Достижения и цели': [
    'Достижение цели',
    'Прогресс в проекте',
    'Мотивация',
    'Уверенность',
    'Гордость',
    'Удовлетворение'
  ],
  'Финансы и материальное': [
    'Финансовая прибыль',
    'Покупка',
    'Экономия денег',
    'Финансовые потери',
    'Долги',
    'Подарки'
  ],
  'Духовность и личностный рост': [
    'Медитация',
    'Молитва',
    'Благодарность',
    'Любовь к себе',
    'Самопознание',
    'Внутренний покой',
    'Надежда'
  ]
};

export default function MoodFactorsSelector({
  selectedFactors,
  onFactorsChange,
  availableFactors = [],
  onRemoveFactor
}: MoodFactorsSelectorProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { userFactors } = useMoodFactors();

  // Категории для быстрого выбора (включая Погоду первой)
  const factorCategories = [
    {
      name: 'Погода',
      icon: 'sun',
      factors: ['Солнечно', 'Облака', 'Дождь', 'Снег', 'Жара', 'Буря', 'Ветер', 'Туман', 'Гроза', 'Мороз']
    },
    {
      name: 'Отношения',
      icon: 'users', 
      factors: ['Семья', 'Друзья', 'Эмоции', 'Совместные занятия', 'Любовь', 'Конфликт', 'Поддержка', 'Одиночество']
    },
    {
      name: 'Здоровье',
      icon: 'heart',
      factors: ['Сон', 'Здоровье', 'Еда', 'Красота', 'Боль', 'Усталость', 'Энергия', 'Болезнь']
    },
    {
      name: 'Развитие',
      icon: 'smile',
      factors: ['Хобби', 'Самосовершенствование', 'Производительность', 'Работа по дому', 'Обучение', 'Творчество', 'Медитация', 'Молитва']
    },
    {
      name: 'Окружение',
      icon: 'briefcase',
      factors: ['Школа', 'Работа', 'Образование', 'Карьера', 'Проекты', 'Встречи', 'Презентации']
    },
    {
      name: 'Дом и быт',
      icon: 'home',
      factors: ['Уборка', 'Ремонт', 'Покупки', 'Готовка', 'Стирка', 'Уют', 'Комфорт', 'Беспорядок']
    },
    {
      name: 'Транспорт',
      icon: 'car',
      factors: ['Автомобиль', 'Общественный транспорт', 'Пробки', 'Путешествия', 'Авиаперелеты', 'Поездки', 'Дорога']
    },
    {
      name: 'Музыка и развлечения',
      icon: 'music',
      factors: ['Музыка', 'Концерты', 'Фильмы', 'Сериалы', 'Игры', 'Книги', 'Театр', 'Танцы']
    },
    {
      name: 'Спорт и активность',
      icon: 'dumbbell',
      factors: ['Тренировки', 'Бег', 'Йога', 'Плавание', 'Велосипед', 'Футбол', 'Теннис', 'Прогулки', 'Прогулка']
    },
    {
      name: 'Еда и напитки',
      icon: 'utensils',
      factors: ['Завтрак', 'Обед', 'Ужин', 'Кофе', 'Чай', 'Алкоголь', 'Сладости', 'Здоровая еда']
    },
    {
      name: 'Покупки и финансы',
      icon: 'shopping-bag',
      factors: ['Покупки', 'Деньги', 'Бюджет', 'Инвестиции', 'Подарки', 'Скидки', 'Экономия', 'Траты']
    },
    {
      name: 'Природа и путешествия',
      icon: 'tree-pine',
      factors: ['Природа', 'Горы', 'Море', 'Лес', 'Парк', 'Путешествия', 'Отпуск', 'Приключения']
    },
    {
      name: 'Технологии',
      icon: 'smartphone',
      factors: ['Интернет', 'Социальные сети', 'Приложения', 'Компьютер', 'Телефон', 'Гаджеты', 'Программирование']
    },
    {
      name: 'Образование и карьера',
      icon: 'graduation-cap',
      factors: ['Учеба', 'Экзамены', 'Проекты', 'Карьера', 'Повышение', 'Новая работа', 'Курсы', 'Сертификаты']
    },
    {
      name: 'Творчество и искусство',
      icon: 'palette',
      factors: ['Рисование', 'Фотография', 'Писательство', 'Рукоделие', 'Дизайн', 'Архитектура', 'Скульптура']
    },
    {
      name: 'Достижения и цели',
      icon: 'trophy',
      factors: ['Достижения', 'Цели', 'Победы', 'Награды', 'Успех', 'Прогресс', 'Мотивация', 'Амбиции']
    },
    {
      name: 'Безопасность и защита',
      icon: 'shield',
      factors: ['Безопасность', 'Защита', 'Страх', 'Тревога', 'Стресс', 'Покой', 'Уверенность', 'Стабильность']
    },
    {
      name: 'Время и планирование',
      icon: 'clock',
      factors: ['Время', 'Планирование', 'Расписание', 'Дедлайны', 'Свободное время', 'Срочность', 'Организация', 'Праздничный день']
    },
    {
      name: 'Места и локации',
      icon: 'map-pin',
      factors: ['Дом', 'Офис', 'Кафе', 'Ресторан', 'Магазин', 'Больница', 'Школа', 'Парк', 'Город', 'Деревня']
    },
    {
      name: 'Эмоции и чувства',
      icon: 'heart',
      factors: ['Радость', 'Грусть', 'Злость', 'Страх', 'Удивление', 'Отвращение', 'Спокойствие', 'Возбуждение']
    }
  ];

  // Режимы отображения: быстрый выбор и управление категориями
  const [viewMode, setViewMode] = useState<'quick' | 'manage'>(() => 'quick');
  const [enabledGroups, setEnabledGroups] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mood_enabled_groups');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [customFactors, setCustomFactors] = useState<Record<string, string[]>>(() => {
    try {
      const saved = localStorage.getItem('mood_custom_factors');
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showGroupManagementModal, setShowGroupManagementModal] = useState(false);
  const [selectedGroupForManagement, setSelectedGroupForManagement] = useState<string>('');
  const [newFactorName, setNewFactorName] = useState('');
  const [newFactorGroup, setNewFactorGroup] = useState(factorCategories[0].name);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [enabledFactors, setEnabledFactors] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('mood_enabled_factors');
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  const toggleGroupCollapsed = (groupName: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const toggleFactorEnabled = (factor: string) => {
    const newEnabledFactors = { ...enabledFactors };
    newEnabledFactors[factor] = !newEnabledFactors[factor];
    setEnabledFactors(newEnabledFactors);
    localStorage.setItem('mood_enabled_factors', JSON.stringify(newEnabledFactors));
  };
  
  const handleFactorToggle = (factor: string) => {
    if (selectedFactors.includes(factor)) {
      const newFactors = selectedFactors.filter(f => f !== factor);
      onFactorsChange(newFactors);
      if (onRemoveFactor) onRemoveFactor(factor);
    } else {
      const newFactors = [...selectedFactors, factor];
      onFactorsChange(newFactors);
    }
  };

  const handleRemoveFactor = (factor: string) => {
    const newFactors = selectedFactors.filter(f => f !== factor);
    onFactorsChange(newFactors);
    if (onRemoveFactor) onRemoveFactor(factor);
  };

  const handleAddCustomFactor = () => {
    setNewFactorName('');
    setNewFactorGroup(factorCategories[0].name);
    setShowAddGroupModal(true);
  };

  const handleManageGroupFactors = (groupName: string) => {
    setSelectedGroupForManagement(groupName);
    setShowGroupManagementModal(true);
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'sun':
        return <Sun className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'briefcase':
        return <Briefcase className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'users':
        return <Users className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'heart':
        return <Heart className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'smile':
        return <Smile className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'home':
        return <Home className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'car':
        return <Car className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'music':
        return <Music className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'dumbbell':
        return <Dumbbell className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'utensils':
        return <Utensils className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'shopping-bag':
        return <ShoppingBag className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'tree-pine':
        return <TreePine className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'smartphone':
        return <Smartphone className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'graduation-cap':
        return <GraduationCap className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'palette':
        return <Palette className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'trophy':
        return <Trophy className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'shield':
        return <Shield className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'clock':
        return <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'map-pin':
        return <MapPin className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      // Новые иконки для индивидуальных факторов
      case 'moon':
        return <Moon className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'alert-circle':
        return <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'alert-triangle':
        return <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'check-circle':
        return <CheckCircle className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'puzzle':
        return <Puzzle className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'message-square':
        return <MessageSquare className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'repeat':
        return <Repeat className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'user':
        return <User className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'film':
        return <Film className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'trending-up':
        return <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'trending-down':
        return <TrendingDown className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'dollar-sign':
        return <DollarSign className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'piggy-bank':
        return <PiggyBank className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'eye':
        return <Eye className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'user-plus':
        return <UserPlus className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'user-minus':
        return <UserMinus className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'calendar':
        return <Calendar className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'presentation':
        return <Presentation className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'crown':
        return <Crown className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'theater-masks':
        return <Crown className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'percent':
        return <Percent className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'calculator':
        return <Calculator className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'file-text':
        return <FileText className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'broom':
        return <Sparkles className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'hammer':
        return <Hammer className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'chef-hat':
        return <ChefHat className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'shirt':
        return <Shirt className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'sofa':
        return <Sofa className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'package':
        return <Package className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'chair':
        return <Package className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'flower':
        return <Flower className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'dog':
        return <Dog className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'bus':
        return <Bus className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'taxi':
        return <Car className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'traffic-cone':
        return <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'parking-circle':
        return <ParkingCircle className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'train':
        return <Train className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'bike':
        return <Bike className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'walking':
        return <User className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'map':
        return <Map className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'share-2':
        return <Share2 className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'newspaper':
        return <Newspaper className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'shopping-cart':
        return <ShoppingCart className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'play':
        return <Play className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'laptop':
        return <Laptop className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'cloud-rain':
        return <CloudRain className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'snowflake':
        return <Snowflake className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'thermometer':
        return <Thermometer className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'wind':
        return <Wind className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'cloud':
        return <Cloud className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      case 'leaf':
        return <Leaf className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
      default:
        return <Star className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-1" />;
    }
  };

  return (
    <div className="space-y-4">
                          {/* Выбранные факторы */}
        {selectedFactors.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedFactors.map((factor) => (
              <div
                key={factor}
                className="group relative px-3 py-1.5 bg-gradient-to-r from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/50 text-blue-800 dark:text-blue-200 rounded-full text-sm border border-blue-300 dark:border-blue-700 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <span>{factor}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFactor(factor)}
                  className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-all duration-200 text-blue-600 dark:text-blue-400 hover:text-red-500 dark:hover:text-red-400 bg-white dark:bg-gray-800 rounded-full p-0.5 border border-blue-300 dark:border-blue-700 shadow-md hover:shadow-lg hover:scale-110"
                  title="Удалить фактор"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

      {/* Модальное окно выбора факторов */}
      {showAddModal && (
        <>
          <div 
            className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm" 
            onClick={() => setShowAddModal(false)}
            style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
          />
          <div 
            className="fixed inset-0 z-[10000] flex items-center justify-center p-3"
            style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            {/* Заголовок */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <h3 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                  Расскажи, что повлияло?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[70vh] custom-scroll">
            {viewMode === 'quick' ? (
              <div className="p-6 space-y-6">
                {/* Раздел: Погода */}
                <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white">Погода</h4>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={handleAddCustomFactor} className="p-2 rounded-full bg-gray-900 text-white dark:bg-gray-700 hover:opacity-90" title="Добавить фактор">
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleGroupCollapsed('Погода')}
                        title={collapsedGroups['Погода'] ? 'Развернуть' : 'Свернуть'}
                        className="p-2 rounded-full bg-gray-900 text-white dark:bg-gray-700 hover:opacity-90"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${collapsedGroups['Погода'] ? '' : 'rotate-180'}`} />
                      </button>
                    </div>
                  </div>
                  {!collapsedGroups['Погода'] && (
                    <div className="grid grid-cols-4 gap-4">
                      {factorCategories[0].factors.concat(customFactors['Погода'] || []).map((factor) => (
                        <div key={factor} className="flex flex-col items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFactorToggle(factor)}
                            className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-200 shadow-sm hover:shadow-md ${
                              selectedFactors.includes(factor)
                                ? 'border-purple-500 bg-purple-100 dark:bg-purple-900/50 shadow-lg'
                                : 'border-gray-400 dark:border-gray-500 bg-white dark:bg-gray-800 hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20'
                            }`}
                          >
                            {getIconComponent('sun')}
                          </button>
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-200 text-center leading-tight">{factor.toLowerCase()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Разделы выбранных групп */}
                {enabledGroups.map((groupName) => {
                  const group = factorCategories.find(g => g.name === groupName);
                  if (!group) return null;
                  const allItems = (group.factors || []).concat(customFactors[groupName] || []);
                  const items = allItems.filter(factor => enabledFactors[factor] !== false);
                  return (
                    <div key={groupName} className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-base font-semibold text-gray-900 dark:text-white">{groupName}</h4>
                        <button
                          type="button"
                          onClick={() => toggleGroupCollapsed(groupName)}
                          title={collapsedGroups[groupName] ? 'Развернуть' : 'Свернуть'}
                          className="p-2 rounded-full bg-gray-900 text-white dark:bg-gray-700 hover:opacity-90"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${collapsedGroups[groupName] ? '' : 'rotate-180'}`} />
                        </button>
                      </div>
                      {!collapsedGroups[groupName] && (
                        <div className="grid grid-cols-4 gap-4">
                          {items.map((factor) => (
                            <div key={factor} className="flex flex-col items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleFactorToggle(factor)}
                                className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-200 shadow-sm hover:shadow-md ${
                                  selectedFactors.includes(factor)
                                    ? 'border-purple-500 bg-purple-100 dark:bg-purple-900/50 shadow-lg'
                                    : 'border-gray-400 dark:border-gray-500 bg-white dark:bg-gray-800 hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20'
                                }`}
                              >
                                {getIconComponent(factorIconMap[factor] || 'star')}
                              </button>
                              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center leading-tight">{factor}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {factorCategories.slice(1).map((group) => (
                  <div key={group.name} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-purple-600/10 flex items-center justify-center">
                        {getIconComponent(group.icon)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">{group.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[220px]">
                          {(group.factors || []).slice(0, 4).join(', ')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enabledGroups.includes(group.name)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? Array.from(new Set([...enabledGroups, group.name]))
                            : enabledGroups.filter(g => g !== group.name);
                          setEnabledGroups(next);
                          localStorage.setItem('mood_enabled_groups', JSON.stringify(next));
                        }}
                          className="sr-only"
                        />
                        <div className={`relative w-5 h-5 rounded border-2 transition-all duration-200 ${
                          enabledGroups.includes(group.name)
                            ? 'bg-purple-600 border-purple-600'
                            : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-500'
                        }`}>
                          {enabledGroups.includes(group.name) && (
                            <svg
                              className="absolute inset-0 w-3 h-3 text-white m-auto"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleManageGroupFactors(group.name)}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                        title="Управление факторами в группе"
                      >
                        <span className="text-lg">›</span>
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setShowAddGroupModal(true)}
                  className="w-full mt-2 px-4 py-3 rounded-xl bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                >
                  Добавить группу
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('quick')}
                  className="w-full mt-1 px-4 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  ← Назад
                </button>
              </div>
            )}
            </div>
            
            {/* Модалка: управление факторами в группе */}
            {showGroupManagementModal && (
              <div className="fixed inset-0 z-[11000] flex items-center justify-center">
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowGroupManagementModal(false)} />
                <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg p-6 z-[12000] border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Управление факторами: {selectedGroupForManagement}
                      </h4>
                      {(() => {
                        const group = factorCategories.find(g => g.name === selectedGroupForManagement);
                        const customFactorsInGroup = customFactors[selectedGroupForManagement] || [];
                        const allFactors = [...(group?.factors || []), ...customFactorsInGroup];
                        const enabledCount = allFactors.filter(factor => enabledFactors[factor] !== false).length;
                        const totalCount = allFactors.length;
                        return (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Включено: {enabledCount} из {totalCount} факторов
                          </p>
                        );
                      })()}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowGroupManagementModal(false)}
                      className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {/* Существующие факторы */}
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Существующие факторы:
                      </h5>
                      <div className="space-y-2 max-h-40 overflow-y-auto custom-scroll">
                        {(() => {
                          const group = factorCategories.find(g => g.name === selectedGroupForManagement);
                          const customFactorsInGroup = customFactors[selectedGroupForManagement] || [];
                          const allFactors = [...(group?.factors || []), ...customFactorsInGroup];
                          
                          return allFactors.map((factor, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex items-center gap-3">
                                <span className="text-sm text-gray-900 dark:text-white">{factor}</span>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  enabledFactors[factor] !== false 
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                }`}>
                                  {enabledFactors[factor] !== false ? 'Включен' : 'Выключен'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {/* Переключатель включения/выключения */}
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={enabledFactors[factor] !== false}
                                    onChange={() => toggleFactorEnabled(factor)}
                                    className="sr-only peer"
                                  />
                                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                                </label>
                                {/* Кнопка удаления для пользовательских факторов */}
                                {customFactorsInGroup.includes(factor) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newCustomFactors = { ...customFactors };
                                      if (newCustomFactors[selectedGroupForManagement]) {
                                        newCustomFactors[selectedGroupForManagement] = newCustomFactors[selectedGroupForManagement].filter(f => f !== factor);
                                      }
                                      setCustomFactors(newCustomFactors);
                                      localStorage.setItem('mood_custom_factors', JSON.stringify(newCustomFactors));
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                    title="Удалить фактор"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                    
                    {/* Добавить новый фактор */}
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Добавить новый фактор:
                      </h5>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newFactorName}
                          onChange={(e) => setNewFactorName(e.target.value)}
                          placeholder="Название фактора"
                          className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newFactorName.trim()) {
                              const newCustomFactors = { ...customFactors };
                              if (!newCustomFactors[selectedGroupForManagement]) {
                                newCustomFactors[selectedGroupForManagement] = [];
                              }
                              newCustomFactors[selectedGroupForManagement].push(newFactorName.trim());
                              setCustomFactors(newCustomFactors);
                              localStorage.setItem('mood_custom_factors', JSON.stringify(newCustomFactors));
                              setNewFactorName('');
                            }
                          }}
                          disabled={!newFactorName.trim()}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          Добавить
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Модалка: добавить свой фактор в группу */}
            {showAddGroupModal && (
              <div className="fixed inset-0 z-[11000] flex items-center justify-center">
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowAddGroupModal(false)} />
                <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md p-6 z-[12000] border border-gray-200 dark:border-gray-700">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Новый фактор</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Название</label>
                      <input
                        value={newFactorName}
                        onChange={(e) => setNewFactorName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="Например: гроза"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Группа</label>
                      <select
                        value={newFactorGroup}
                        onChange={(e) => setNewFactorGroup(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        {factorCategories.map((g) => (
                          <option key={g.name} value={g.name}>{g.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-5">
                    <button
                      type="button"
                      onClick={() => setShowAddGroupModal(false)}
                      className="px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const name = newFactorName.trim();
                        if (!name) return;
                        const next = { ...customFactors, [newFactorGroup]: Array.from(new Set([...(customFactors[newFactorGroup] || []), name])) };
                        setCustomFactors(next);
                        localStorage.setItem('mood_custom_factors', JSON.stringify(next));
                        setShowAddGroupModal(false);
                        if (newFactorGroup === 'Погода') {
                          handleFactorToggle(name);
                        }
                      }}
                      className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
                    >
                      Сохранить
                    </button>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
