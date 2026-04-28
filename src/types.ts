export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface TileState {
  id: string;
  x: number;
  y: number;
  isBomb: boolean;
  timer: number | null; // Hidden timer, only for bombs
  isRevealed: boolean;
  isFlagged: boolean;
  neighborBombs: number;
}

export interface GameState {
  grid: TileState[][];
  status: GameStatus;
  moves: number;
  bombsCount: number;
  difficulty: Difficulty;
}

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface DifficultyConfig {
  size: number;
  bombs: number;
  initialTimer: number;
}
