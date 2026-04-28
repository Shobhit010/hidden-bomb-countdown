import { TileState, DifficultyConfig } from '../types';

export const generateGrid = (config: DifficultyConfig): TileState[][] => {
  const { size, bombs, initialTimer } = config;
  const grid: TileState[][] = [];

  // Initialize empty grid
  for (let y = 0; y < size; y++) {
    const row: TileState[] = [];
    for (let x = 0; x < size; x++) {
      row.push({
        id: `${x}-${y}`,
        x,
        y,
        isBomb: false,
        timer: null,
        isRevealed: false,
        isFlagged: false,
        neighborBombs: 0,
      });
    }
    grid.push(row);
  }

  // Place bombs
  let bombsPlaced = 0;
  while (bombsPlaced < bombs) {
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    if (!grid[y][x].isBomb) {
      grid[y][x].isBomb = true;
      grid[y][x].timer = initialTimer;
      bombsPlaced++;
    }
  }

  // Calculate neighbors
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x].isBomb) continue;
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && ny < size && nx >= 0 && nx < size) {
            if (grid[ny][nx].isBomb) count++;
          }
        }
      }
      grid[y][x].neighborBombs = count;
    }
  }

  return grid;
};

export const getNeighbors = (grid: TileState[][], x: number, y: number): TileState[] => {
  const neighbors: TileState[] = [];
  const size = grid.length;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const ny = y + dy;
      const nx = x + dx;
      if (ny >= 0 && ny < size && nx >= 0 && nx < size) {
        neighbors.push(grid[ny][nx]);
      }
    }
  }
  return neighbors;
};
