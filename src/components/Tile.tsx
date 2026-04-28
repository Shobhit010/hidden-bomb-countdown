import { motion } from 'motion/react';
import { TileState } from '../types';
import { Bomb, Flag, Ghost } from 'lucide-react';
import { COLORS } from '../constants';

interface TileProps {
  tile: TileState;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  isGameOver: boolean;
}

export const Tile = ({ tile, onClick, onContextMenu, isGameOver }: TileProps) => {
  const getDisplayContent = () => {
    if (tile.isFlagged && !tile.isRevealed) return <Flag className="w-5 h-5 text-warning" strokeWidth={2.5} />;
    if (!tile.isRevealed) return null;
    if (tile.isBomb) return <Bomb className="w-5 h-5 text-accent" strokeWidth={2.5} />;
    if (tile.neighborBombs === 0) return null;
    return <span className="font-mono text-sm font-bold opacity-80">{tile.neighborBombs}</span>;
  };

  const getBackgroundColor = () => {
    if (tile.isRevealed) {
      if (tile.isBomb) return 'bg-red-500/20';
      return 'bg-zinc-800/40';
    }
    return 'bg-zinc-900 hover:bg-zinc-800 transition-colors duration-200';
  };

  const getBorderColor = () => {
    if (tile.isRevealed) return 'border-zinc-700';
    // If hidden bomb is ticking fast, pulse red
    if (tile.isBomb && tile.timer !== null && tile.timer < 5) return 'border-red-500/50';
    return 'border-white/5';
  };

  // Special pulsing for bombs near explosion
  const isPulsing = tile.isBomb && !tile.isRevealed && tile.timer !== null && tile.timer < 5;

  return (
    <motion.div
      layout
      initial={false}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`
        relative w-full aspect-square flex items-center justify-center 
        cursor-pointer border select-none
        ${getBackgroundColor()}
        ${getBorderColor()}
        rounded-sm
      `}
      animate={isPulsing ? {
        scale: [1, 1.05, 1],
        borderColor: [COLORS.warning, COLORS.accent, COLORS.warning],
        boxShadow: [`0 0 0px ${COLORS.accent}`, `0 0 10px ${COLORS.accent}`, `0 0 0px ${COLORS.accent}`]
      } : {}}
      transition={isPulsing ? {
        duration: 0.5,
        repeat: Infinity,
        ease: "easeInOut"
      } : {}}
      whileTap={{ scale: 0.95 }}
    >
      {getDisplayContent()}
      
      {/* Hidden indicator for "Scanner" feel - very subtle pulse */}
      {!tile.isRevealed && !tile.isFlagged && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
          <Ghost className="w-4 h-4" />
        </div>
      )}

      {/* Timer debug/clue for revealed bombs or if we want to show urgency */}
      {tile.isRevealed && tile.isBomb && (
        <div className="absolute -top-1 -right-1 bg-black border border-red-500 px-1 rounded text-[8px] font-mono text-red-500 leading-none py-0.5">
          {tile.timer}
        </div>
      )}
    </motion.div>
  );
};
