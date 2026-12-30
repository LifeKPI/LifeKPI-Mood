import React, { createContext, useContext, useState } from 'react';

interface MoodDisplayContextType {
  showEmoji: boolean;
  toggleDisplay: () => void;
}

const MoodDisplayContext = createContext<MoodDisplayContextType | undefined>(undefined);

export function MoodDisplayProvider({ children }: { children: React.ReactNode }) {
  const [showEmoji, setShowEmoji] = useState(() => {
    const saved = localStorage.getItem('moodDisplayMode');
    return saved === null ? true : saved === 'emoji';
  });

  const toggleDisplay = () => {
    const newValue = !showEmoji;
    setShowEmoji(newValue);
    localStorage.setItem('moodDisplayMode', newValue ? 'emoji' : 'numbers');
  };

  return (
    <MoodDisplayContext.Provider value={{ showEmoji, toggleDisplay }}>
      {children}
    </MoodDisplayContext.Provider>
  );
}

export function useMoodDisplay() {
  const context = useContext(MoodDisplayContext);
  if (context === undefined) {
    throw new Error('useMoodDisplay must be used within a MoodDisplayProvider');
  }
  return context;
}