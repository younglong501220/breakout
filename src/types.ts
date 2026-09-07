export interface Brick {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  status: number; // 1 = active, 0 = broken
  color: string;
  points: number;
  durability?: number; // for multi-hit bricks if any
}

export interface Particle {
  x: number;
  y: number;
  radius: number;
  dx: number;
  dy: number;
  alpha: number;
  color: string;
  decay: number;
}

export interface Paddle {
  width: number;
  height: number;
  x: number;
  y: number;
  speed: number;
  dx: number;
  color: string;
}

export interface Ball {
  x: number;
  y: number;
  radius: number;
  speed: number;
  baseSpeed: number;
  dx: number;
  dy: number;
  color: string;
}

export type GameStatus = 'idle' | 'playing' | 'paused' | 'game_over' | 'victory';

export type Difficulty = 'easy' | 'normal' | 'hard';

export interface GameStats {
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  level: number;
  bricksCleared: number;
  totalBricks: number;
  combo: number;
  maxCombo: number;
}
