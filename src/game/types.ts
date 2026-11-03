// ============================================
// Merge2048 — Type Definitions
// ============================================

export type Direction = 'up' | 'down' | 'left' | 'right';

export type GameMode = 'classic' | 'speed' | 'zen' | 'puzzle';

export type PowerUpType = 'destroyer' | 'shuffle' | 'multiplier' | 'freeze';

export interface Position {
  row: number;
  col: number;
}

export interface Tile {
  id: string;
  value: number;
  position: Position;
  mergedFrom?: [Tile, Tile];
  isNew?: boolean;
  isMerged?: boolean;
}

export interface PowerUp {
  type: PowerUpType;
  count: number;
  icon: string;
  name: string;
  description: string;
  cost: number;
}

export interface ComboState {
  count: number;
  multiplier: number;
  lastMergeTime: number;
  isActive: boolean;
}

export interface GameStats {
  totalMerges: number;
  highestTile: number;
  bestCombo: number;
  totalScore: number;
  gamesPlayed: number;
}

export interface PuzzleConfig {
  targetTile: number;
  maxMoves: number;
  initialBoard?: number[][];
}

export interface GameState {
  board: (Tile | null)[][];
  score: number;
  bestScore: number;
  gameOver: boolean;
  gameWon: boolean;
  combo: ComboState;
  powerUps: PowerUp[];
  freezeTurnsLeft: number;
  moveCount: number;
  mode: GameMode;
  puzzleConfig?: PuzzleConfig;
  speedTimeLeft?: number;
  history: { board: (Tile | null)[][]; score: number }[];
  stats: GameStats;
  coins: number;
  selectedTheme: string;
}

export type ScreenType = 'menu' | 'game' | 'modes' | 'settings' | 'daily';
