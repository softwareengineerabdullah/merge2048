// ============================================
// Merge2048 — Core Game Engine
// ============================================

import { Tile, Direction, Position, ComboState, PuzzleConfig, GameStats } from './types';

let tileIdCounter = 0;
const GRID_SIZE = 4;
const COMBO_TIMEOUT = 1500; // ms

export function createTileId(): string {
  return `tile-${++tileIdCounter}`;
}

export function createEmptyBoard(): (Tile | null)[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => null)
  );
}

export function cloneBoard(board: (Tile | null)[][]): (Tile | null)[][] {
  return board.map(row =>
    row.map(tile =>
      tile ? { ...tile, position: { ...tile.position }, mergedFrom: undefined, isNew: false, isMerged: false } : null
    )
  );
}

export function getEmptyCells(board: (Tile | null)[][]): Position[] {
  const empty: Position[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (!board[row][col]) {
        empty.push({ row, col });
      }
    }
  }
  return empty;
}

export function addRandomTile(board: (Tile | null)[][]): Tile | null {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) return null;

  const pos = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const value = Math.random() < 0.9 ? 2 : 4;
  const tile: Tile = {
    id: createTileId(),
    value,
    position: pos,
    isNew: true,
  };
  board[pos.row][pos.col] = tile;
  return tile;
}

export function initializeBoard(): (Tile | null)[][] {
  const board = createEmptyBoard();
  addRandomTile(board);
  addRandomTile(board);
  return board;
}

export function initializeBoardFromConfig(config: number[][]): (Tile | null)[][] {
  const board = createEmptyBoard();
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (config[row][col] > 0) {
        board[row][col] = {
          id: createTileId(),
          value: config[row][col],
          position: { row, col },
        };
      }
    }
  }
  return board;
}

interface MoveResult {
  board: (Tile | null)[][];
  score: number;
  moved: boolean;
  mergeCount: number;
}

function rotateBoard(board: (Tile | null)[][], times: number): (Tile | null)[][] {
  let result = board.map(row => [...row]);
  for (let t = 0; t < times; t++) {
    const newBoard = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        newBoard[c][GRID_SIZE - 1 - r] = result[r][c];
      }
    }
    result = newBoard;
  }
  return result;
}

function moveLeft(board: (Tile | null)[][]): MoveResult {
  let score = 0;
  let moved = false;
  let mergeCount = 0;
  const newBoard = createEmptyBoard();

  for (let row = 0; row < GRID_SIZE; row++) {
    const tiles: Tile[] = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      if (board[row][col]) {
        tiles.push({ ...board[row][col]!, isNew: false, isMerged: false });
      }
    }

    let writeCol = 0;
    for (let i = 0; i < tiles.length; i++) {
      if (i + 1 < tiles.length && tiles[i].value === tiles[i + 1].value) {
        const mergedValue = tiles[i].value * 2;
        const mergedTile: Tile = {
          id: createTileId(),
          value: mergedValue,
          position: { row, col: writeCol },
          mergedFrom: [tiles[i], tiles[i + 1]],
          isMerged: true,
        };
        newBoard[row][writeCol] = mergedTile;
        score += mergedValue;
        mergeCount++;
        i++; // skip next
        moved = true;
        writeCol++;
      } else {
        const newPos = { row, col: writeCol };
        if (tiles[i].position.row !== row || tiles[i].position.col !== writeCol) {
          moved = true;
        }
        newBoard[row][writeCol] = { ...tiles[i], position: newPos };
        writeCol++;
      }
    }
  }

  return { board: newBoard, score, moved, mergeCount };
}

export function move(board: (Tile | null)[][], direction: Direction): MoveResult {
  const rotations: Record<Direction, number> = {
    left: 0,
    up: 1,
    right: 2,
    down: 3,
  };
  const unRotations: Record<Direction, number> = {
    left: 0,
    up: 3,
    right: 2,
    down: 1,
  };

  const rotated = rotateBoard(board, rotations[direction]);
  const result = moveLeft(rotated);
  const finalBoard = rotateBoard(result.board, unRotations[direction]);

  // Update positions after rotation
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (finalBoard[r][c]) {
        finalBoard[r][c] = { ...finalBoard[r][c]!, position: { row: r, col: c } };
      }
    }
  }

  return { ...result, board: finalBoard };
}

export function isGameOver(board: (Tile | null)[][]): boolean {
  // Check for empty cells
  if (getEmptyCells(board).length > 0) return false;

  // Check for possible merges
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const tile = board[row][col];
      if (!tile) continue;

      // Check right
      if (col + 1 < GRID_SIZE && board[row][col + 1]?.value === tile.value) return false;
      // Check down
      if (row + 1 < GRID_SIZE && board[row + 1][col]?.value === tile.value) return false;
    }
  }

  return true;
}

export function hasWon(board: (Tile | null)[][]): boolean {
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (board[row][col]?.value === 2048) return true;
    }
  }
  return false;
}

export function getHighestTile(board: (Tile | null)[][]): number {
  let max = 0;
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (board[row][col] && board[row][col]!.value > max) {
        max = board[row][col]!.value;
      }
    }
  }
  return max;
}

// ============================================
// Combo System
// ============================================

export function updateCombo(combo: ComboState, mergeCount: number, now: number): ComboState {
  if (mergeCount === 0) {
    // No merge — reset combo if timed out
    if (now - combo.lastMergeTime > COMBO_TIMEOUT) {
      return { count: 0, multiplier: 1, lastMergeTime: combo.lastMergeTime, isActive: false };
    }
    return combo;
  }

  const newCount = combo.count + mergeCount;
  const newMultiplier = Math.min(1 + Math.floor(newCount / 2) * 0.5, 5);

  return {
    count: newCount,
    multiplier: newMultiplier,
    lastMergeTime: now,
    isActive: newCount >= 2,
  };
}

// ============================================
// Power-Up Logic
// ============================================

export function destroyTile(board: (Tile | null)[][], pos: Position): (Tile | null)[][] {
  const newBoard = cloneBoard(board);
  newBoard[pos.row][pos.col] = null;
  return newBoard;
}

export function shuffleBoard(board: (Tile | null)[][]): (Tile | null)[][] {
  const tiles: Tile[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c]) tiles.push({ ...board[r][c]! });
    }
  }

  // Fisher-Yates shuffle
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  const newBoard = createEmptyBoard();
  const allPositions: Position[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      allPositions.push({ row: r, col: c });
    }
  }

  // Shuffle positions too
  for (let i = allPositions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allPositions[i], allPositions[j]] = [allPositions[j], allPositions[i]];
  }

  tiles.forEach((tile, idx) => {
    const pos = allPositions[idx];
    newBoard[pos.row][pos.col] = {
      ...tile,
      id: createTileId(),
      position: pos,
      isNew: true,
    };
  });

  return newBoard;
}

// ============================================
// Daily Challenge (seeded random)
// ============================================

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

export function getDailySeed(): number {
  const today = new Date();
  return today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
}

export function generateDailyPuzzle(): PuzzleConfig {
  const seed = getDailySeed();
  const rng = seededRandom(seed);

  const values = [2, 4, 8, 16, 32, 64];
  const tileCount = 6 + Math.floor(rng() * 4); // 6-9 tiles

  const board: number[][] = Array.from({ length: 4 }, () => Array(4).fill(0));
  const positions: Position[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) positions.push({ row: r, col: c });

  // Shuffle positions with seeded random
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  for (let i = 0; i < tileCount; i++) {
    const pos = positions[i];
    board[pos.row][pos.col] = values[Math.floor(rng() * values.length)];
  }

  const targetTile = 512;
  const maxMoves = 50 + Math.floor(rng() * 30);

  return { targetTile, maxMoves, initialBoard: board };
}

// ============================================
// Initial Power-Ups
// ============================================

export function getInitialPowerUps() {
  return [
    { type: 'destroyer' as const, count: 1, icon: '💥', name: 'Destroyer', description: 'Remove any tile', cost: 50 },
    { type: 'shuffle' as const, count: 0, icon: '🔀', name: 'Shuffle', description: 'Shuffle all tiles', cost: 100 },
    { type: 'multiplier' as const, count: 0, icon: '⚡', name: 'Multiplier', description: '2x score for next merge', cost: 75 },
    { type: 'freeze' as const, count: 0, icon: '❄️', name: 'Freeze', description: 'No new tiles for 3 turns', cost: 75 },
  ];
}

export function getInitialCombo(): ComboState {
  return { count: 0, multiplier: 1, lastMergeTime: 0, isActive: false };
}

export function getInitialStats(): GameStats {
  return { totalMerges: 0, highestTile: 0, bestCombo: 0, totalScore: 0, gamesPlayed: 0 };
}

export { GRID_SIZE };
