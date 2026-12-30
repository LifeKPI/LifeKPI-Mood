import React from 'react';
import { Smile } from 'lucide-react';

interface MoodIndicatorProps {
  needsMoodToday: boolean;
  daysWithoutMood?: number;
  className?: string;
}

export function MoodIndicator({ needsMoodToday, daysWithoutMood = 1, className = "" }: MoodIndicatorProps) {
  if (!needsMoodToday) return null;

  return (
    <div className={`relative ${className}`}>
      <Smile className="w-5 h-5" />
      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full min-w-[0.875rem] h-3.5 flex items-center justify-center px-0.5">
        {daysWithoutMood}
      </span>
    </div>
  );
}
