import React from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Sparkles, Skull, Pause } from 'lucide-react';
import { GameStatus } from '../types';

interface GameOverlayProps {
  status: GameStatus;
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  combo: number;
  level: number;
  soundEnabled: boolean;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
}

export const GameOverlay: React.FC<GameOverlayProps> = ({
  status,
  score,
  highScore,
  isNewHighScore,
  combo,
  level,
  soundEnabled,
  onStart,
  onResume,
  onRestart,
  onToggleSound,
}) => {
  if (status === 'playing') return null;

  return (
    <div
      id="overlay"
      className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20 text-center animate-fadeIn select-none"
    >
      {/* Sound quick button in top right of overlay */}
      <button
        id="overlay-sound-toggle-btn"
        onClick={onToggleSound}
        className="absolute top-4 right-4 p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/60 transition-colors"
        title={soundEnabled ? '靜音' : '開啟音效'}
      >
        {soundEnabled ? <Volume2 className="w-5 h-5 text-cyan-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
      </button>

      {/* State Specific Headings & Content */}
      {status === 'idle' && (
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-4 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
          <h2 id="overlay-msg" className="text-3xl sm:text-4xl font-black tracking-wider text-cyan-400 mb-2 drop-shadow-[0_0_15px_rgba(34,211,238,0.7)]">
            準備挑戰
          </h2>
          <p className="text-slate-300 text-sm max-w-sm mb-6 leading-relaxed">
            以發光球拍擊碎所有霓虹磚塊！邊緣擊球可打出更大折射角度瞄準角落。
          </p>

          <button
            id="start-btn"
            onClick={onStart}
            className="group flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 shadow-[0_0_20px_rgba(14,165,233,0.5)] hover:shadow-[0_0_25px_rgba(14,165,233,0.8)] transform hover:scale-105 active:scale-95 transition-all text-lg cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>開始遊戲</span>
          </button>
        </div>
      )}

      {status === 'paused' && (
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mb-4">
            <Pause className="w-7 h-7" />
          </div>
          <h2 className="text-3xl font-bold tracking-wide text-indigo-300 mb-2 drop-shadow-[0_0_10px_rgba(129,140,248,0.5)]">
            遊戲暫停
          </h2>
          <p className="text-slate-400 text-sm mb-6">按下按鈕或空白鍵繼續</p>

          <div className="flex gap-3">
            <button
              onClick={onResume}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>繼續遊戲</span>
            </button>
            <button
              onClick={onRestart}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重來</span>
            </button>
          </div>
        </div>
      )}

      {status === 'victory' && (
        <div className="flex flex-col items-center animate-bounce-short">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <Sparkles className="w-8 h-8 text-emerald-400 animate-spin-slow" />
          </div>
          <h2 id="overlay-msg" className="text-3xl sm:text-4xl font-black tracking-wider text-emerald-400 mb-2 drop-shadow-[0_0_15px_rgba(52,211,153,0.8)]">
            恭喜過關！🎉
          </h2>

          <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-4 my-4 w-64 shadow-lg">
            <div className="text-xs text-slate-400 mb-1">本次得分</div>
            <div className="text-3xl font-black font-mono text-emerald-300 mb-2">{score}</div>
            {isNewHighScore && (
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold animate-pulse">
                🏆 創下新紀錄！
              </div>
            )}
            <div className="text-xs text-slate-400 mt-2">最高連擊: <span className="text-cyan-400 font-bold">{combo}x</span></div>
          </div>

          <button
            id="start-btn"
            onClick={onStart}
            className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)] transform hover:scale-105 active:scale-95 transition-all text-base cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>再玩一次</span>
          </button>
        </div>
      )}

      {status === 'game_over' && (
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 mb-3 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
            <Skull className="w-8 h-8" />
          </div>
          <h2 id="overlay-msg" className="text-3xl sm:text-4xl font-black tracking-wider text-rose-500 mb-2 drop-shadow-[0_0_15px_rgba(244,63,94,0.8)]">
            遊戲結束 💀
          </h2>

          <div className="bg-slate-900/90 border border-rose-500/30 rounded-xl p-4 my-4 w-64 shadow-lg">
            <div className="text-xs text-slate-400 mb-1">最終得分</div>
            <div className="text-3xl font-black font-mono text-rose-400 mb-1">{score}</div>
            <div className="text-xs text-slate-400">
              歷史最高: <span className="text-amber-400 font-mono font-semibold">{highScore}</span>
            </div>
            {isNewHighScore && (
              <div className="mt-2 inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold animate-pulse">
                🏆 刷新最高紀錄！
              </div>
            )}
          </div>

          <button
            id="start-btn"
            onClick={onRestart}
            className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.5)] transform hover:scale-105 active:scale-95 transition-all text-base cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>再玩一次</span>
          </button>
        </div>
      )}
    </div>
  );
};
