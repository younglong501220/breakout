import React, { useEffect, useRef, useCallback } from 'react';
import { Brick, Particle, Paddle, Ball, GameStatus, Difficulty } from '../types';
import { createBricksForLevel } from '../utils/levels';
import {
  playPaddleHitSound,
  playBrickBreakSound,
  playWallBounceSound,
  playLoseLifeSound,
  playGameOverSound,
  playVictoryFanfare,
} from '../utils/audio';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 500;

interface NeonCanvasProps {
  gameStatus: GameStatus;
  difficulty: Difficulty;
  level: number;
  onScoreChange: (score: number, combo: number) => void;
  onLivesChange: (lives: number) => void;
  onGameOver: (isWin: boolean, finalScore: number) => void;
  onBricksRemainingChange: (remaining: number, total: number) => void;
}

export const NeonCanvas: React.FC<NeonCanvasProps> = ({
  gameStatus,
  difficulty,
  level,
  onScoreChange,
  onLivesChange,
  onGameOver,
  onBricksRemainingChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable Game State refs for high-performance 60fps loop
  const gameStateRef = useRef<{
    score: number;
    lives: number;
    combo: number;
    maxCombo: number;
    paddle: Paddle;
    ball: Ball;
    ballTrail: { x: number; y: number; alpha: number }[];
    bricks: Brick[];
    particles: Particle[];
    leftPressed: boolean;
    rightPressed: boolean;
    mouseControlled: boolean;
    targetPaddleX: number;
    animationId: number | null;
    isGameActive: boolean;
  }>({
    score: 0,
    lives: 3,
    combo: 0,
    maxCombo: 0,
    paddle: {
      width: 90,
      height: 12,
      x: CANVAS_WIDTH / 2 - 45,
      y: CANVAS_HEIGHT - 25,
      speed: 7,
      dx: 0,
      color: '#38bdf8',
    },
    ball: {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT - 40,
      radius: 6,
      speed: 4.5,
      baseSpeed: 4.5,
      dx: 3,
      dy: -3.5,
      color: '#ffffff',
    },
    ballTrail: [],
    bricks: [],
    particles: [],
    leftPressed: false,
    rightPressed: false,
    mouseControlled: false,
    targetPaddleX: CANVAS_WIDTH / 2 - 45,
    animationId: null,
    isGameActive: false,
  });

  // Get difficulty settings
  const getDifficultySettings = useCallback((diff: Difficulty) => {
    switch (diff) {
      case 'easy':
        return { paddleWidth: 110, ballSpeed: 4.0, lives: 5 };
      case 'hard':
        return { paddleWidth: 75, ballSpeed: 5.5, lives: 3 };
      case 'normal':
      default:
        return { paddleWidth: 90, ballSpeed: 4.6, lives: 3 };
    }
  }, []);

  // Helper for drawing rounded rectangle with broad browser compatibility
  const drawRoundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h - r);
      ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h);
      ctx.arcTo(x, y + h, x, y + h - r, r);
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
      ctx.closePath();
    }
  };

  // Create explosion particles
  const createParticles = (x: number, y: number, color: string) => {
    const particles = gameStateRef.current.particles;
    const count = 10;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5);
      const speed = Math.random() * 4 + 1.5;
      particles.push({
        x,
        y,
        radius: Math.random() * 2.5 + 1.2,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        alpha: 1,
        color,
        decay: Math.random() * 0.02 + 0.02,
      });
    }
  };

  // Reset ball and paddle position
  const resetBallAndPaddle = useCallback(() => {
    const state = gameStateRef.current;
    const settings = getDifficultySettings(difficulty);

    state.paddle.width = settings.paddleWidth;
    state.paddle.x = CANVAS_WIDTH / 2 - settings.paddleWidth / 2;
    state.targetPaddleX = state.paddle.x;

    state.ball.x = CANVAS_WIDTH / 2;
    state.ball.y = CANVAS_HEIGHT - 40;
    state.ball.speed = settings.ballSpeed;
    state.ball.baseSpeed = settings.ballSpeed;

    const angle = (Math.random() * 0.5 + 0.25) * (Math.random() > 0.5 ? 1 : -1);
    state.ball.dx = settings.ballSpeed * Math.sin(angle);
    state.ball.dy = -Math.abs(settings.ballSpeed * Math.cos(angle));
    state.ballTrail = [];
    state.combo = 0;
  }, [difficulty, getDifficultySettings]);

  // Reset/Initialize the game for current level
  const initGame = useCallback(() => {
    const state = gameStateRef.current;
    const settings = getDifficultySettings(difficulty);

    const initialBricks = createBricksForLevel(level);
    state.bricks = initialBricks;
    state.particles = [];
    state.ballTrail = [];
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.lives = settings.lives;

    onScoreChange(0, 0);
    onLivesChange(settings.lives);
    onBricksRemainingChange(initialBricks.length, initialBricks.length);

    resetBallAndPaddle();
  }, [difficulty, level, getDifficultySettings, onScoreChange, onLivesChange, onBricksRemainingChange, resetBallAndPaddle]);

  // Main render and physics loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Retina display scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    ctx.scale(dpr, dpr);

    let isRunning = gameStatus === 'playing';
    gameStateRef.current.isGameActive = isRunning;

    const render = () => {
      const state = gameStateRef.current;

      // 1. Clear with subtle dark blue neon background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle background grid lines for cyber aesthetic
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 30; x < CANVAS_WIDTH; x += 30) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
      }
      for (let y = 30; y < CANVAS_HEIGHT; y += 30) {
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
      }
      ctx.stroke();

      // 2. Draw Bricks
      let activeCount = 0;
      for (let i = 0; i < state.bricks.length; i++) {
        const b = state.bricks[i];
        if (b.status === 1) {
          activeCount++;
          ctx.save();
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = b.color;
          drawRoundRect(ctx, b.x, b.y, b.width, b.height, 4);
          ctx.fill();

          // Shiny top highlight on each brick
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          drawRoundRect(ctx, b.x + 2, b.y + 2, b.width - 4, 3, 2);
          ctx.fill();

          ctx.restore();
        }
      }

      // 3. Draw Ball Trail
      for (let i = 0; i < state.ballTrail.length; i++) {
        const t = state.ballTrail[i];
        ctx.save();
        ctx.beginPath();
        ctx.arc(t.x, t.y, state.ball.radius * 0.8 * t.alpha, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${t.alpha * 0.5})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.restore();
        t.alpha -= 0.08;
      }
      state.ballTrail = state.ballTrail.filter((t) => t.alpha > 0);

      // 4. Draw Ball
      ctx.save();
      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, state.ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = state.ball.color;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.closePath();

      // Inner core glow
      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, state.ball.radius * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();

      // 5. Draw Paddle
      ctx.save();
      ctx.shadowColor = state.paddle.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = state.paddle.color;
      drawRoundRect(ctx, state.paddle.x, state.paddle.y, state.paddle.width, state.paddle.height, 6);
      ctx.fill();

      // Paddle accent center marker
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, state.paddle.x + state.paddle.width / 2 - 8, state.paddle.y + 2, 16, 3, 2);
      ctx.fill();
      ctx.restore();

      // 6. Draw & update particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.dx;
        p.y += p.dy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          state.particles.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // If game is not active (e.g. paused or idle/game over), stop physics update
      if (!isRunning) {
        return;
      }

      // Add ball position to trail
      if (Math.random() > 0.3) {
        state.ballTrail.push({
          x: state.ball.x,
          y: state.ball.y,
          alpha: 0.7,
        });
      }

      // 7. Paddle movement
      if (state.leftPressed && state.paddle.x > 0) {
        state.paddle.x = Math.max(0, state.paddle.x - state.paddle.speed);
      } else if (state.rightPressed && state.paddle.x < CANVAS_WIDTH - state.paddle.width) {
        state.paddle.x = Math.min(CANVAS_WIDTH - state.paddle.width, state.paddle.x + state.paddle.speed);
      }

      // 8. Ball Wall Collision
      // Left / Right Walls
      if (state.ball.x + state.ball.dx > CANVAS_WIDTH - state.ball.radius) {
        state.ball.dx = -Math.abs(state.ball.dx);
        playWallBounceSound();
      } else if (state.ball.x + state.ball.dx < state.ball.radius) {
        state.ball.dx = Math.abs(state.ball.dx);
        playWallBounceSound();
      }

      // Ceiling Collision
      if (state.ball.y + state.ball.dy < state.ball.radius) {
        state.ball.dy = Math.abs(state.ball.dy);
        playWallBounceSound();
      }
      // Floor Collision (Life lost)
      else if (state.ball.y + state.ball.dy > CANVAS_HEIGHT - state.ball.radius) {
        state.lives -= 1;
        state.combo = 0;
        playLoseLifeSound();
        onLivesChange(state.lives);
        onScoreChange(state.score, 0);

        if (state.lives <= 0) {
          isRunning = false;
          playGameOverSound();
          onGameOver(false, state.score);
          return;
        } else {
          resetBallAndPaddle();
          return;
        }
      }

      // 9. Ball & Paddle Collision with dynamic deflection angle
      // Check if ball is touching paddle top surface
      const ballNextX = state.ball.x + state.ball.dx;
      const ballNextY = state.ball.y + state.ball.dy;

      if (
        ballNextY + state.ball.radius >= state.paddle.y &&
        ballNextY - state.ball.radius <= state.paddle.y + state.paddle.height &&
        ballNextX >= state.paddle.x - state.ball.radius &&
        ballNextX <= state.paddle.x + state.paddle.width + state.ball.radius &&
        state.ball.dy > 0 // Only bounce when moving downwards
      ) {
        playPaddleHitSound();
        state.combo = 0; // Reset combo multiplier on paddle hit

        // Calculate offset from paddle center: -1.0 (leftmost) to +1.0 (rightmost)
        const paddleCenter = state.paddle.x + state.paddle.width / 2;
        let hitOffset = (state.ball.x - paddleCenter) / (state.paddle.width / 2);
        hitOffset = Math.max(-1, Math.min(1, hitOffset));

        // Max deflection angle: 60 degrees (PI / 3)
        const maxAngle = Math.PI / 3;
        const angle = hitOffset * maxAngle;
        const currentSpeed = Math.sqrt(state.ball.dx * state.ball.dx + state.ball.dy * state.ball.dy);

        state.ball.dx = currentSpeed * Math.sin(angle);
        state.ball.dy = -Math.abs(currentSpeed * Math.cos(angle));

        // Ensure ball is placed safely above paddle to prevent multi-frame sticking
        state.ball.y = state.paddle.y - state.ball.radius - 1;
      }

      // 10. Brick Collision Detection
      let collidedThisFrame = false;
      for (let i = 0; i < state.bricks.length; i++) {
        const b = state.bricks[i];
        if (b.status === 1) {
          if (
            ballNextX + state.ball.radius > b.x &&
            ballNextX - state.ball.radius < b.x + b.width &&
            ballNextY + state.ball.radius > b.y &&
            ballNextY - state.ball.radius < b.y + b.height
          ) {
            b.status = 0;
            state.combo += 1;
            if (state.combo > state.maxCombo) {
              state.maxCombo = state.combo;
            }

            // Combo bonus points
            const comboMultiplier = Math.min(state.combo, 5);
            state.score += 10 * comboMultiplier;
            onScoreChange(state.score, state.combo);

            createParticles(b.x + b.width / 2, b.y + b.height / 2, b.color);
            playBrickBreakSound(i, state.combo);

            if (!collidedThisFrame) {
              // Determine collision side (vertical vs horizontal bounce)
              const prevBallX = state.ball.x;
              const prevBallY = state.ball.y;

              if (prevBallX < b.x || prevBallX > b.x + b.width) {
                state.ball.dx = -state.ball.dx;
              } else {
                state.ball.dy = -state.ball.dy;
              }
              collidedThisFrame = true;
            }

            // Update remaining bricks
            const remaining = state.bricks.filter((br) => br.status === 1).length;
            onBricksRemainingChange(remaining, state.bricks.length);

            // Win condition check
            if (remaining === 0) {
              isRunning = false;
              playVictoryFanfare();
              onGameOver(true, state.score);
              return;
            }
          }
        }
      }

      // 11. Move Ball
      state.ball.x += state.ball.dx;
      state.ball.y += state.ball.dy;

      // Loop
      state.animationId = requestAnimationFrame(render);
    };

    // Trigger frame
    gameStateRef.current.animationId = requestAnimationFrame(render);

    return () => {
      if (gameStateRef.current.animationId) {
        cancelAnimationFrame(gameStateRef.current.animationId);
      }
    };
  }, [gameStatus, difficulty, onScoreChange, onLivesChange, onGameOver, onBricksRemainingChange, resetBallAndPaddle]);

  // Listen for difficulty or level resets
  useEffect(() => {
    if (gameStatus === 'idle') {
      initGame();
    }
  }, [gameStatus, difficulty, level, initGame]);

  // Keyboard and Mouse / Touch Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Right' || e.key === 'd' || e.key === 'D') {
        gameStateRef.current.rightPressed = true;
      } else if (e.key === 'ArrowLeft' || e.key === 'Left' || e.key === 'a' || e.key === 'A') {
        gameStateRef.current.leftPressed = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Right' || e.key === 'd' || e.key === 'D') {
        gameStateRef.current.rightPressed = false;
      } else if (e.key === 'ArrowLeft' || e.key === 'Left' || e.key === 'a' || e.key === 'A') {
        gameStateRef.current.leftPressed = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Mouse & Touch tracking relative to canvas
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const clientX = (e.clientX - rect.left) * scaleX;

    const state = gameStateRef.current;
    let newPaddleX = clientX - state.paddle.width / 2;
    newPaddleX = Math.max(0, Math.min(CANVAS_WIDTH - state.paddle.width, newPaddleX));
    state.paddle.x = newPaddleX;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const touchX = (e.touches[0].clientX - rect.left) * scaleX;

      const state = gameStateRef.current;
      let newPaddleX = touchX - state.paddle.width / 2;
      newPaddleX = Math.max(0, Math.min(CANVAS_WIDTH - state.paddle.width, newPaddleX));
      state.paddle.x = newPaddleX;
    }
  };

  return (
    <div
      id="canvas-container"
      className="relative rounded-xl overflow-hidden border border-cyan-500/30 shadow-[0_0_30px_rgba(56,189,248,0.2)] bg-slate-950 w-full max-w-[600px] aspect-[600/500] select-none touch-none"
    >
      <canvas
        id="gameCanvas"
        ref={canvasRef}
        className="w-full h-full block cursor-ew-resize"
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        onTouchStart={handleTouchMove}
      />
    </div>
  );
};
