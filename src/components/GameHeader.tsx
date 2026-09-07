import React from 'react';
import { Trophy, Flame, Heart } from 'lucide-react';

interface GameHeaderProps {
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  combo: number;
  bricksRemaining: number;
  totalBricks: number;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  score,
  highScore,
  lives,
  maxLives,
  combo,
  bricksRemaining,
  totalBricks,
}) => {
  return (
    <div id="game-header-section" className="w-full max-w-[600px] mb-3 flex flex-col gap-2">
      {/* Top row: Title and High Score */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]">
            NEON BREAKOUT
          </h1>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-semibold shadow-[0_0_10px_rgba(245,158,11,0.15)]">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>最高分:</span>
          <span className="font-mono text-amber-200">{highScore}</span>
        </div>
      </div>

      {/* Main Game Info Dashboard */}
      <div className="flex items-center justify-between bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 shadow-lg">
        {/* Score & Combo */}
        <div className="flex items-center gap-3">
          <div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">得分</div>
            <div className="text-xl sm:text-2xl font-black font-mono text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
              {score}
            </div>
          </div>

          {combo > 1 && (
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/50 text-rose-400 text-xs font-bold animate-pulse">
              <Flame className="w-3.5 h-3.5" />
              <span>{combo}x 連擊</span>
            </div>
          )}
        </div>

        {/* Bricks remaining progress */}
        <div className="hidden sm:flex flex-col items-center">
          <span className="text-[11px] text-slate-400 tracking-wider">剩餘磚塊</span>
          <span className="text-sm font-mono font-bold text-slate-200">
            {bricksRemaining} / {totalBricks}
          </span>
        </div>

        {/* Lives Hearts */}
        <div className="flex flex-col items-end">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">生命值</div>
          <div className="flex items-center gap-1 mt-0.5" title={`剩餘生命: ${lives}`}>
            {Array.from({ length: maxLives }).map((_, i) => (
              <Heart
                key={i}
                className={`w-5 h-5 transition-all duration-300 ${
                  i < lives
                    ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)] scale-100'
                    : 'text-slate-700 fill-slate-800 scale-90 opacity-40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
