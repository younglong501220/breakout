import React, { useState, useEffect, useCallback } from 'react';
import { NeonCanvas } from './components/NeonCanvas';
import { GameHeader } from './components/GameHeader';
import { GameControls } from './components/GameControls';
import { GameOverlay } from './components/GameOverlay';
import { GameStatus, Difficulty } from './types';
import { setSoundEnabled, isSoundEnabled, getAudioContext } from './utils/audio';

export default function App() {
  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('neon_breakout_highscore');
      return saved ? parseInt(saved, 10) || 0 : 0;
    }
    return 0;
  });
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [lives, setLives] = useState<number>(3);
  const [maxLives, setMaxLives] = useState<number>(3);
  const [combo, setCombo] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [bricksRemaining, setBricksRemaining] = useState<number>(40);
  const [totalBricks, setTotalBricks] = useState<number>(40);
  const [soundOn, setSoundOn] = useState<boolean>(true);

  // Update sound state
  const handleToggleSound = useCallback(() => {
    const newState = !soundOn;
    setSoundOn(newState);
    setSoundEnabled(newState);
    if (newState) {
      getAudioContext();
    }
  }, [soundOn]);

  // Adjust max lives based on difficulty
  const handleChangeDifficulty = (newDiff: Difficulty) => {
    if (status === 'playing') return;
    setDifficulty(newDiff);
    const livesMap: Record<Difficulty, number> = {
      easy: 5,
      normal: 3,
      hard: 3,
    };
    const defaultLives = livesMap[newDiff];
    setMaxLives(defaultLives);
    setLives(defaultLives);
  };

  // Start game handler
  const handleStartGame = () => {
    getAudioContext(); // Unlock audio context on user gesture
    setIsNewHighScore(false);
    setStatus('playing');
  };

  // Pause / Resume handler
  const handleTogglePause = () => {
    if (status === 'playing') {
      setStatus('paused');
    } else if (status === 'paused') {
      setStatus('playing');
    }
  };

  // Resume game handler
  const handleResumeGame = () => {
    setStatus('playing');
  };

  // Restart game handler
  const handleRestartGame = () => {
    setIsNewHighScore(false);
    setStatus('idle');
  };

  // Score update from Canvas
  const handleScoreChange = useCallback(
    (newScore: number, currentCombo: number) => {
      setScore(newScore);
      setCombo(currentCombo);

      if (newScore > highScore) {
        setHighScore(newScore);
        setIsNewHighScore(true);
        try {
          localStorage.setItem('neon_breakout_highscore', newScore.toString());
        } catch {
          // ignore storage error
        }
      }
    },
    [highScore]
  );

  // Lives update from Canvas
  const handleLivesChange = useCallback((newLives: number) => {
    setLives(newLives);
  }, []);

  // Game over or victory callback from Canvas
  const handleGameOver = useCallback(
    (isWin: boolean, finalScore: number) => {
      if (finalScore > highScore) {
        setHighScore(finalScore);
        setIsNewHighScore(true);
        try {
          localStorage.setItem('neon_breakout_highscore', finalScore.toString());
        } catch {
          // ignore storage error
        }
      }

      setStatus(isWin ? 'victory' : 'game_over');
    },
    [highScore]
  );

  const handleBricksRemainingChange = useCallback((remaining: number, total: number) => {
    setBricksRemaining(remaining);
    setTotalBricks(total);
  }, []);

  // Global keyboard shortcuts (Space for start/pause, M for mute, R for restart)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid intercepting if focus is on an input or button
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (status === 'idle') {
          handleStartGame();
        } else if (status === 'playing') {
          setStatus('paused');
        } else if (status === 'paused') {
          setStatus('playing');
        } else if (status === 'game_over' || status === 'victory') {
          handleStartGame();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleSound();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRestartGame();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, handleToggleSound]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-3 sm:p-6 font-sans relative overflow-x-hidden">
      {/* Background neon ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Game Header with Score, Hearts, Title */}
      <GameHeader
        score={score}
        highScore={highScore}
        lives={lives}
        maxLives={maxLives}
        combo={combo}
        bricksRemaining={bricksRemaining}
        totalBricks={totalBricks}
      />

      {/* Canvas container with overlay */}
      <div className="relative w-full max-w-[600px] shadow-[0_15px_40px_rgba(0,0,0,0.8),0_0_25px_rgba(56,189,248,0.25)] rounded-xl">
        <NeonCanvas
          gameStatus={status}
          difficulty={difficulty}
          level={level}
          onScoreChange={handleScoreChange}
          onLivesChange={handleLivesChange}
          onGameOver={handleGameOver}
          onBricksRemainingChange={handleBricksRemainingChange}
        />

        {/* Start / Pause / Game Over / Victory Overlay */}
        <GameOverlay
          status={status}
          score={score}
          highScore={highScore}
          isNewHighScore={isNewHighScore}
          combo={combo}
          level={level}
          soundEnabled={soundOn}
          onStart={handleStartGame}
          onResume={handleResumeGame}
          onRestart={handleRestartGame}
          onToggleSound={handleToggleSound}
        />
      </div>

      {/* Control Buttons and Hints */}
      <GameControls
        status={status}
        difficulty={difficulty}
        soundEnabled={soundOn}
        onTogglePause={handleTogglePause}
        onRestart={handleRestartGame}
        onToggleSound={handleToggleSound}
        onChangeDifficulty={handleChangeDifficulty}
      />
    </main>
  );
}
