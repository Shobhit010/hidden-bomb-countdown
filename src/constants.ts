import { Difficulty, DifficultyConfig } from './types';

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  EASY: { size: 6, bombs: 4, initialTimer: 10 },
  MEDIUM: { size: 8, bombs: 10, initialTimer: 15 },
  HARD: { size: 10, bombs: 25, initialTimer: 20 },
};

export const COLORS = {
  bg: '#0A0A0A',
  card: '#161616',
  accent: '#FF4444', 
  warning: '#F59E0B',
  safe: '#10B981',
  text: '#E5E7EB',
};
