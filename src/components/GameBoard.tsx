import { useState, useCallback, useEffect } from 'react';
import { Tile } from './Tile';
import { TileState, GameStatus, Difficulty } from '../types';
import { generateGrid, getNeighbors } from '../utils/gameHelpers';
import { DIFFICULTIES } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, RefreshCw, Trophy } from 'lucide-react';

interface GameBoardProps {
  difficulty: Difficulty;
  onGameOver: (status: 'won' | 'lost') => void;
}

export const GameBoard = ({ difficulty, onGameOver }: GameBoardProps) => {
  const [grid, setGrid] = useState<TileState[][]>([]);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [moves, setMoves] = useState(0);
  const [isCaking, setIsCaking] = useState(false); // Screen shake trigger

  // Initialize
  useEffect(() => {
    setGrid(generateGrid(DIFFICULTIES[difficulty]));
    setStatus('playing');
    setMoves(0);
  }, [difficulty]);

  const triggerShake = () => {
    setIsCaking(true);
    setTimeout(() => setIsCaking(false), 500);
  };

  const handleWin = useCallback(() => {
    setStatus('won');
    onGameOver('won');
  }, [onGameOver]);

  const handleLoss = useCallback(() => {
    setStatus('lost');
    onGameOver('lost');
    triggerShake();
    // Reveal all bombs
    setGrid(prev => prev.map(row => row.map(tile => 
      tile.isBomb ? { ...tile, isRevealed: true } : tile
    )));
  }, [onGameOver]);

  const processMove = useCallback((newGrid: TileState[][]) => {
    setMoves(m => m + 1);
    
    // Decrement all bomb timers
    let exploded = false;
    const finalGrid = newGrid.map(row => row.map(tile => {
      if (tile.isBomb && tile.timer !== null) {
        const nextTimer = Math.max(0, tile.timer - 1);
        if (nextTimer === 0 && !tile.isRevealed) {
          exploded = true;
        }
        return { ...tile, timer: nextTimer };
      }
      return tile;
    }));

    setGrid(finalGrid);

    if (exploded) {
      handleLoss();
    } else {
      // Check for win
      const allSafeRevealed = finalGrid.every(row => 
        row.every(tile => tile.isBomb || tile.isRevealed)
      );
      if (allSafeRevealed) {
        handleWin();
      }
    }
  }, [handleLoss, handleWin]);

  const revealTile = useCallback((x: number, y: number) => {
    if (status !== 'playing') return;
    if (grid[y][x].isRevealed || grid[y][x].isFlagged) return;

    const newGrid = [...grid.map(row => [...row])];
    
    if (newGrid[y][x].isBomb) {
      handleLoss();
      return;
    }

    const floodFill = (tx: number, ty: number) => {
      if (tx < 0 || tx >= newGrid[0].length || ty < 0 || ty >= newGrid.length) return;
      if (newGrid[ty][tx].isRevealed || newGrid[ty][tx].isBomb || newGrid[ty][tx].isFlagged) return;

      newGrid[ty][tx].isRevealed = true;

      if (newGrid[ty][tx].neighborBombs === 0) {
        const neighbors = getNeighbors(newGrid, tx, ty);
        neighbors.forEach(n => floodFill(n.x, n.y));
      }
    };

    floodFill(x, y);
    processMove(newGrid);
  }, [grid, status, processMove, handleLoss]);

  const toggleFlag = (e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault();
    if (status !== 'playing' || grid[y][x].isRevealed) return;

    const newGrid = [...grid.map(row => [...row])];
    newGrid[y][x].isFlagged = !newGrid[y][x].isFlagged;
    setGrid(newGrid);
  };

  const resetGame = () => {
    setGrid(generateGrid(DIFFICULTIES[difficulty]));
    setStatus('playing');
    setMoves(0);
  };

  const gridSize = DIFFICULTIES[difficulty].size;

  // Calculate tension based on lowest hidden bomb timer
  const getTension = () => {
    let minTimer = 100;
    grid.forEach(row => row.forEach(tile => {
      if (tile.isBomb && !tile.isRevealed && tile.timer !== null) {
        minTimer = Math.min(minTimer, tile.timer);
      }
    }));
    return minTimer;
  };

  const tension = getTension();
  const isHighTension = tension < 5;

  return (
    <motion.div 
      className="flex flex-col items-center gap-8 w-full max-w-2xl px-4"
      animate={{
        ... (isCaking ? {
          x: [0, -10, 10, -10, 10, 0],
          y: [0, 10, -10, 10, -10, 0]
        } : {}),
        filter: isHighTension ? [`drop-shadow(0 0 20px rgba(255,0,0,0))`, `drop-shadow(0 0 20px rgba(255,0,0,0.3))`, `drop-shadow(0 0 20px rgba(255,0,0,0))`] : 'none'
      }}
      transition={{ 
        duration: isHighTension ? 1 : 0.4,
        repeat: isHighTension ? Infinity : 0
      }}
    >
      <div className="flex justify-between w-full font-mono text-sm">
        <div className="flex items-center gap-2 text-zinc-500 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          Moves: <span className="text-white">{moves.toString().padStart(3, '0')}</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-500 uppercase tracking-widest">
          Danger Level: <span className="text-accent">{difficulty}</span>
          <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
        </div>
      </div>

      <div 
        className="grid gap-1 w-full bg-zinc-950 p-2 rounded-lg border border-white/5 shadow-2xl relative"
        style={{ 
          gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        }}
      >
        <AnimatePresence>
          {grid.map((row, y) => (
            row.map((tile, x) => (
              <Tile 
                key={tile.id}
                tile={tile}
                onClick={() => revealTile(x, y)}
                onContextMenu={(e) => toggleFlag(e, x, y)}
                isGameOver={status !== 'playing'}
              />
            ))
          ))}
        </AnimatePresence>

        {status === 'lost' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 bg-red-950/40 backdrop-blur-sm flex flex-col items-center justify-center p-6 border border-red-500/50 rounded-lg"
          >
            <AlertTriangle className="w-16 h-16 text-red-500 mb-4 animate-bounce" />
            <h2 className="text-4xl font-black text-red-500 uppercase tracking-tighter mb-2 italic">DETONATION</h2>
            <p className="text-zinc-300 text-center mb-8 max-w-[200px] text-xs font-mono uppercase">System failure. Primary containment breached.</p>
            <button 
              onClick={resetGame}
              className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest text-xs flex items-center gap-2 transition-all"
            >
              <RefreshCw className="w-4 h-4" /> Reinitialize
            </button>
          </motion.div>
        )}

        {status === 'won' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 bg-emerald-950/40 backdrop-blur-sm flex flex-col items-center justify-center p-6 border border-emerald-500/50 rounded-lg"
          >
            <Trophy className="w-16 h-16 text-emerald-500 mb-4 animate-bounce" />
            <h2 className="text-4xl font-black text-emerald-500 uppercase tracking-tighter mb-2 italic">NEUTRALIZED</h2>
            <p className="text-zinc-300 text-center mb-8 max-w-[200px] text-xs font-mono uppercase">All threats secured. Sector cleared.</p>
            <button 
              onClick={resetGame}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-xs flex items-center gap-2 transition-all"
            >
              <RefreshCw className="w-4 h-4" /> Next Operation
            </button>
          </motion.div>
        )}
      </div>

      <div className="flex flex-col gap-4 w-full p-6 bg-zinc-900/50 rounded-lg border border-white/5">
        <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
          <RefreshCw className="w-3 h-3" /> Scanner Log
        </h3>
        <div className="bg-black/40 p-4 rounded-md font-mono text-[10px] text-zinc-400 leading-relaxed">
          <p>{`> ENCRYPTED_BOMB_SIGNATURES: ${DIFFICULTIES[difficulty].bombs}`}</p>
          <p>{`> DECAY_PROTOCOL: ACTIVE (1 TICK PER INTERACTION)`}</p>
          <p>{`> SECTOR_SIZE: ${gridSize}x${gridSize}`}</p>
          <p className="text-zinc-600 mt-2 italic animate-pulse">Waiting for tactical input...</p>
        </div>
      </div>
    </motion.div>
  );
};
