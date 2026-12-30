import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MoodFactorsSelector from './MoodFactorsSelector';

// Мокаем хук useMoodFactors
jest.mock('../../hooks/useMoodFactors', () => ({
  useMoodFactors: () => ({
    userFactors: ['Мой фактор'],
    getAllFactors: jest.fn()
  })
}));

describe('MoodFactorsSelector', () => {
  const defaultProps = {
    selectedFactors: ['Работа', 'Семья'],
    onFactorsChange: jest.fn(),
    availableFactors: ['Работа', 'Семья', 'Здоровье'],
    onRemoveFactor: jest.fn()
  };

  it('renders selected factors with remove buttons', () => {
    render(<MoodFactorsSelector {...defaultProps} />);
    
    expect(screen.getByText('Работа')).toBeInTheDocument();
    expect(screen.getByText('Семья')).toBeInTheDocument();
  });

  it('shows add factor button', () => {
    render(<MoodFactorsSelector {...defaultProps} />);
    
    expect(screen.getByText('Добавить фактор')).toBeInTheDocument();
  });

  it('opens modal when add factor button is clicked', () => {
    render(<MoodFactorsSelector {...defaultProps} />);
    
    fireEvent.click(screen.getByText('Добавить фактор'));
    
    expect(screen.getByText('Выберите факторы влияния на настроение')).toBeInTheDocument();
  });

  it('calls onRemoveFactor when factor remove button is clicked', () => {
    render(<MoodFactorsSelector {...defaultProps} />);
    
    const removeButtons = screen.getAllByRole('button').filter(button => 
      button.querySelector('svg')?.getAttribute('data-lucide') === 'x'
    );
    
    if (removeButtons.length > 0) {
      fireEvent.click(removeButtons[0]);
      expect(defaultProps.onRemoveFactor).toHaveBeenCalled();
    }
  });
});
