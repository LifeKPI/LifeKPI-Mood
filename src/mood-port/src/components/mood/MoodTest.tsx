import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';

interface MoodTestProps {
  onClose: () => void;
  onShowMoodForm: (moodData: { rating: number; factors: string[]; note: string }) => void;
}

interface TestResults {
  physicalState: number;
  emotions: number;
  socialConnections: number;
  workStudy: number;
  sleepNutrition: number;
  overallScore: number;
  recommendations: string[];
}

interface Question {
  id: string;
  question: string;
  options: { value: number; text: string }[];
}

interface Category {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

const categories: Category[] = [
  {
    id: 'physical',
    title: 'Физическое состояние',
    description: 'Как вы себя чувствуете физически?',
    questions: [
      {
        id: 'energy',
        question: 'Как бы вы оценили свой уровень энергии сегодня?',
        options: [
          { value: 1, text: 'Очень низкий, чувствую усталость' },
          { value: 2, text: 'Низкий, не хватает сил' },
          { value: 3, text: 'Средний, нормальное состояние' },
          { value: 4, text: 'Высокий, полон энергии' },
          { value: 5, text: 'Очень высокий, переполнен энергией' }
        ]
      },
      {
        id: 'health',
        question: 'Как вы оцениваете своё физическое самочувствие?',
        options: [
          { value: 1, text: 'Плохо, есть боли или дискомфорт' },
          { value: 2, text: 'Не очень хорошо' },
          { value: 3, text: 'Нормально' },
          { value: 4, text: 'Хорошо' },
          { value: 5, text: 'Отлично, чувствую себя здоровым' }
        ]
      }
    ]
  },
  {
    id: 'emotions',
    title: 'Эмоциональное состояние',
    description: 'Как ваши эмоции и настроение?',
    questions: [
      {
        id: 'mood',
        question: 'Какое у вас настроение прямо сейчас?',
        options: [
          { value: 1, text: 'Очень плохое, грустное' },
          { value: 2, text: 'Плохое, подавленное' },
          { value: 3, text: 'Нейтральное, спокойное' },
          { value: 4, text: 'Хорошее, позитивное' },
          { value: 5, text: 'Отличное, радостное' }
        ]
      },
      {
        id: 'stress',
        question: 'Как бы вы оценили свой уровень стресса?',
        options: [
          { value: 5, text: 'Полностью расслаблен' },
          { value: 4, text: 'Спокоен' },
          { value: 3, text: 'Немного напряжён' },
          { value: 2, text: 'Стрессую' },
          { value: 1, text: 'Очень сильный стресс' }
        ]
      }
    ]
  },
  {
    id: 'social',
    title: 'Социальные связи',
    description: 'Как дела с общением и отношениями?',
    questions: [
      {
        id: 'connections',
        question: 'Как вы оцениваете качество ваших отношений сегодня?',
        options: [
          { value: 1, text: 'Чувствую себя одиноко' },
          { value: 2, text: 'Есть проблемы в отношениях' },
          { value: 3, text: 'Нормальное общение' },
          { value: 4, text: 'Хорошие отношения' },
          { value: 5, text: 'Отличные, поддерживающие отношения' }
        ]
      },
      {
        id: 'support',
        question: 'Чувствуете ли вы поддержку от близких?',
        options: [
          { value: 1, text: 'Совсем не чувствую' },
          { value: 2, text: 'Почти не чувствую' },
          { value: 3, text: 'Иногда чувствую' },
          { value: 4, text: 'Часто чувствую' },
          { value: 5, text: 'Всегда чувствую поддержку' }
        ]
      }
    ]
  },
  {
    id: 'work',
    title: 'Работа и учёба',
    description: 'Как дела с работой или учёбой?',
    questions: [
      {
        id: 'productivity',
        question: 'Как вы оцениваете свою продуктивность сегодня?',
        options: [
          { value: 1, text: 'Очень низкая, ничего не делал' },
          { value: 2, text: 'Низкая, мало что успел' },
          { value: 3, text: 'Средняя, сделал что планировал' },
          { value: 4, text: 'Высокая, сделал больше планов' },
          { value: 5, text: 'Очень высокая, перевыполнил планы' }
        ]
      },
      {
        id: 'satisfaction',
        question: 'Насколько вы удовлетворены своей работой/учёбой?',
        options: [
          { value: 1, text: 'Совсем не удовлетворён' },
          { value: 2, text: 'Скорее не удовлетворён' },
          { value: 3, text: 'Нейтрально' },
          { value: 4, text: 'Скорее удовлетворён' },
          { value: 5, text: 'Полностью удовлетворён' }
        ]
      }
    ]
  },
  {
    id: 'lifestyle',
    title: 'Сон и питание',
    description: 'Как дела с режимом и заботой о себе?',
    questions: [
      {
        id: 'sleep',
        question: 'Как вы оцениваете качество своего сна?',
        options: [
          { value: 1, text: 'Очень плохо спал, не выспался' },
          { value: 2, text: 'Плохо спал' },
          { value: 3, text: 'Нормально спал' },
          { value: 4, text: 'Хорошо спал' },
          { value: 5, text: 'Отлично спал, полностью отдохнул' }
        ]
      },
      {
        id: 'nutrition',
        question: 'Как вы питались сегодня?',
        options: [
          { value: 1, text: 'Плохо, нерегулярно или вредная пища' },
          { value: 2, text: 'Не очень хорошо' },
          { value: 3, text: 'Нормально' },
          { value: 4, text: 'Хорошо, правильно питался' },
          { value: 5, text: 'Отлично, полноценное питание' }
        ]
      }
    ]
  }
];

const MoodTest: React.FC<MoodTestProps> = ({ onClose, onShowMoodForm }) => {
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const modalRef = useRef<HTMLDivElement>(null);

  // Закрытие по Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // Закрытие по клику вне модального окна
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  const currentCategory = categories[currentCategoryIndex];
  const currentQuestion = currentCategory.questions[currentQuestionIndex];
  const totalQuestions = categories.reduce((sum, cat) => sum + cat.questions.length, 0);
  const answeredQuestions = Object.keys(answers).length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  const handleAnswer = (value: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: value
    }));

    // Переход к следующему вопросу
    if (currentQuestionIndex < currentCategory.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else if (currentCategoryIndex < categories.length - 1) {
      setCurrentCategoryIndex(currentCategoryIndex + 1);
      setCurrentQuestionIndex(0);
    } else {
      // Тест завершён
      completeTest();
    }
  };

  const completeTest = () => {
    const safe = (v: number | undefined) => typeof v === 'number' ? v : 3;
    // Вычисляем результаты по категориям
    const physicalState = Math.round(
      (safe(answers.energy) + safe(answers.health)) / 2
    );
    const emotions = Math.round(
      (safe(answers.mood) + safe(answers.stress)) / 2
    );
    const socialConnections = Math.round(
      (safe(answers.connections) + safe(answers.support)) / 2
    );
    const workStudy = Math.round(
      (safe(answers.productivity) + safe(answers.satisfaction)) / 2
    );
    const sleepNutrition = Math.round(
      (safe(answers.sleep) + safe(answers.nutrition)) / 2
    );
    const overallScore = Math.round(
      (physicalState + emotions + socialConnections + workStudy + sleepNutrition) / 5
    );

    // Генерируем рекомендации
    const recommendations: string[] = [];
    if (physicalState <= 2) recommendations.push('Уделите внимание физическому здоровью и отдыху');
    if (emotions <= 2) recommendations.push('Попробуйте техники релаксации или поговорите с близкими');
    if (socialConnections <= 2) recommendations.push('Свяжитесь с друзьями или семьёй');
    if (workStudy <= 2) recommendations.push('Пересмотрите рабочие задачи и приоритеты');
    if (sleepNutrition <= 2) recommendations.push('Улучшите режим сна и питания');
    
    if (recommendations.length === 0) {
      recommendations.push('Отличные результаты! Продолжайте в том же духе!');
    }

    // Генерируем факторы для MoodForm на основе низких оценок
    const moodFactors: string[] = [];
    if (physicalState <= 2) moodFactors.push('Здоровье');
    if (emotions <= 2) moodFactors.push('Стресс');
    if (socialConnections <= 2) moodFactors.push('Отношения');
    if (workStudy <= 2) moodFactors.push('Работа');
    if (sleepNutrition <= 2) moodFactors.push('Сон');

    // Генерируем краткое описание для заметки
    const note = `Результат теста настроения: ${overallScore}/5. ${recommendations[0] || 'Хорошее состояние!'}`;

    // Сразу показываем форму настроения с предзаполненными данными
    onShowMoodForm({ 
      rating: overallScore, 
      factors: moodFactors, 
      note 
    });
  };

  const goBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else if (currentCategoryIndex > 0) {
      setCurrentCategoryIndex(currentCategoryIndex - 1);
      setCurrentQuestionIndex(categories[currentCategoryIndex - 1].questions.length - 1);
    }
  };

  const canGoBack = currentCategoryIndex > 0 || currentQuestionIndex > 0;

  return (
    <div className="fixed inset-0 z-[100] bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div ref={modalRef} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Заголовок */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Ежедневный тест настроения
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {currentCategory.title} • Вопрос {currentQuestionIndex + 1} из {currentCategory.questions.length}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Прогресс */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
            <span>{currentCategory.description}</span>
            <span>{Math.round(progress)}% завершено</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Вопрос */}
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            {currentQuestion.question}
          </h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option.value)}
                className="w-full text-left p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              >
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full border-2 border-gray-300 dark:border-gray-600 mr-3 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-blue-500 opacity-0 hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-gray-900 dark:text-white">{option.text}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Навигация */}
        <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={goBack}
            disabled={!canGoBack}
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
              canGoBack 
                ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700' 
                : 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Назад
          </button>
          
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {answeredQuestions} из {totalQuestions} вопросов
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodTest; 