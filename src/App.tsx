import { useState } from 'react';
import { GameBoard } from './components/GameBoard';
import { Difficulty } from './types';
import { motion } from 'motion/react';
import { ShieldAlert, Zap, Layers, Info } from 'lucide-react';

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [gameKey, setGameKey] = useState(0);

  const handleDifficultyChange = (d: Difficulty) => {
    setDifficulty(d);
    setGameKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] font-sans selection:bg-red-500/30">
      {/* Background Decorative Grid */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.05]" 
           style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 flex flex-col items-center py-12 lg:py-24">
        
        {/* Header Section */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16 px-4"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <span className="text-[10px] uppercase tracking-[0.4em] font-mono font-semibold text-zinc-500">Hazardous State</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-none mb-6">
            Hidden Bomb <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-red-400 to-red-800 animate-gradient-x">Countdown</span>
          </h1>
          <p className="max-w-md mx-auto text-sm text-zinc-500 font-mono leading-relaxed px-6">
            Tactical grid-based defusal. Bombs have hidden timers. Every move counts. 
            Find them or face total sector collapse.
          </p>
        </motion.header>

        {/* Difficulty Controls */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 mb-12 p-1 bg-zinc-900/80 rounded-full border border-white/5 backdrop-blur-md"
        >
          {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => handleDifficultyChange(d)}
              className={`
                px-6 py-2 rounded-full text-[10px] font-mono tracking-widest uppercase transition-all duration-300
                ${difficulty === d 
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}
              `}
            >
              {d}
            </button>
          ))}
        </motion.div>

        {/* Game Engine */}
        <main className="w-full flex justify-center">
          <GameBoard 
            key={gameKey}
            difficulty={difficulty} 
            onGameOver={() => {}} 
          />
        </main>

        {/* Tactical Footer Overlay */}
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl px-8 border-t border-white/5 pt-12 pb-24"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-100 font-mono text-xs uppercase tracking-widest">
              <Zap className="w-4 h-4 text-red-500" /> Kinetic Pulse
            </div>
            <p className="text-[11px] text-zinc-500 font-mono leading-relaxed">
              Every click reduces the internal stability of hidden explosives. SPEED is irrelevant—PRECISION is absolute.
            </p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-100 font-mono text-xs uppercase tracking-widest">
              <Layers className="w-4 h-4 text-orange-500" /> Multi-Layer Grid
            </div>
            <p className="text-[11px] text-zinc-500 font-mono leading-relaxed">
              Tiles contain encrypted proximity data. If a tile shows a number, a bomb is within that numerical radius.
            </p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-100 font-mono text-xs uppercase tracking-widest">
              <Info className="w-4 h-4 text-blue-500" /> Defusal Protocol
            </div>
            <p className="text-[11px] text-zinc-500 font-mono leading-relaxed">
              Right-click to flag suspected killzones. Flagging does not use a move, but it won't stop the ticking.
            </p>
          </div>
        </motion.footer>

        {/* CRT/Scanner Scanline Effect */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] overflow-hidden">
          <div className="w-full h-[2px] bg-red-500 shadow-[0_0_15px_red] animate-scanline" />
        </div>
      </div>
    </div>
  );
}
