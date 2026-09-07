import React from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, MousePointer, Keyboard, Shield } from 'lucide-react';
import { GameStatus, Difficulty } from '../types';

interface GameControlsProps {
  status: GameStatus;
  difficulty: Difficulty;
  soundEnabled: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
  onChangeDifficulty: (diff: Difficulty) => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  status,
  difficulty,
  soundEnabled,
  onTogglePause,
  onRestart,
  onToggleSound,
  onChangeDifficulty,
}) => {
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';

  return (
    <div id="game-controls-container" className="w-full max-w-[600px] mt-3 flex flex-col gap-3">
      {/* Control Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        {/* Difficulty Selection */}
        <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
          <span className="text-[11px] font-medium text-slate-400 px-2 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            難度:
          </span>
          {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => {
            const labels: Record<Difficulty, string> = {
              easy: '輕鬆',
              normal: '標準',
              hard: '挑戰',
            };
            const active = difficulty === d;
            return (
              <button
                key={d}
                id={`diff-btn-${d}`}
                onClick={() => onChangeDifficulty(d)}
                disabled={isPlaying}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  active
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 disabled:opacity-50'
                }`}
              >
                {labels[d]}
              </button>
            );
          })}
        </div>

        {/* Buttons for Pause, Restart, Sound */}
        <div className="flex items-center gap-2">
          {/* Pause / Resume button */}
          {(isPlaying || isPaused) && (
            <button
              id="pause-toggle-btn"
              onClick={onTogglePause}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 transition-colors"
              title={isPlaying ? '暫停 (Space)' : '繼續 (Space)'}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-indigo-400" />
                  <span>暫停</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>繼續</span>
                </>
              )}
            </button>
          )}

          {/* Reset button */}
          <button
            id="restart-game-btn"
            onClick={onRestart}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300 transition-colors"
            title="重新開始 (R)"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>重置</span>
          </button>

          {/* Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={onToggleSound}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 transition-colors"
            title={soundEnabled ? '靜音 (M)' : '開啟音效 (M)'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </div>
      </div>

      {/* Controls Hint matching user prompt */}
      <div
        id="controls-hint-box"
        className="controls-hint flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 bg-slate-900/60 border border-slate-800/80 px-4 py-2.5 rounded-xl gap-2 text-center sm:text-left"
      >
        <div className="flex items-center gap-2">
          <MousePointer className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            滑鼠游標跟隨 / 手機觸控拖曳
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            方向鍵 <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">←</kbd> <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">→</kbd> 或 <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">A</kbd> <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">D</kbd>
          </span>
        </div>
      </div>
    </div>
  );
};
