import { ReactNode } from 'react';

export type Mood = {
  id: string;
  userId: string;
  date: string;
  rating: number;
  activities: string[];
  notes: string;
  createdAt: string;
};

export type NewMood = {
  rating: number;
  activities: string[];
  notes: string;
  date: string;
};

export type MoodIcon = {
  icon: ReactNode;
  label: string;
  value: number;
};