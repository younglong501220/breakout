import { Brick } from '../types';

export const BRICK_COLORS = [
  '#f43f5e', // Rose neon
  '#fb923c', // Orange neon
  '#facc15', // Yellow neon
  '#4ade80', // Green neon
  '#22d3ee', // Cyan neon
  '#a855f7', // Purple neon
];

export interface LevelConfig {
  name: string;
  rows: number;
  cols: number;
  width: number;
  height: number;
  padding: number;
  offsetTop: number;
  offsetLeft: number;
}

export const DEFAULT_LEVEL_CONFIG: LevelConfig = {
  name: '經典霓虹 (Classic)',
  rows: 5,
  cols: 8,
  width: 62,
  height: 18,
  padding: 9,
  offsetTop: 40,
  offsetLeft: 18,
};

export function createBricksForLevel(level = 1): Brick[] {
  const config = DEFAULT_LEVEL_CONFIG;
  const bricks: Brick[] = [];

  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      let active = 1;

      // Pattern variation for higher levels if unlocked
      if (level === 2) {
        // Checkerboard or pyramid diamond pattern
        if ((r + c) % 2 === 1) active = 1;
      } else if (level === 3) {
        // Space invader / fortress pattern
        if (r === 0 || r === 4 || c === 0 || c === 7 || (r === 2 && (c >= 2 && c <= 5))) {
          active = 1;
        }
      }

      if (active) {
        const color = BRICK_COLORS[r % BRICK_COLORS.length];
        bricks.push({
          id: `brick-${level}-${r}-${c}`,
          x: c * (config.width + config.padding) + config.offsetLeft,
          y: r * (config.height + config.padding) + config.offsetTop,
          width: config.width,
          height: config.height,
          status: 1,
          color,
          points: (config.rows - r) * 10, // top rows give more points, default 10-50
        });
      }
    }
  }

  return bricks;
}
