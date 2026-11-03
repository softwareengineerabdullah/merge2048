// ============================================
// Merge2048 — Game State Management
// ============================================

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import {
  GameState, GameMode, Direction, PowerUpType,
  ScreenType, Position, Tile,
} from '../game/types';
import {
  initializeBoard, initializeBoardFromConfig, move, addRandomTile,
  cloneBoard, isGameOver, hasWon, getHighestTile,
  updateCombo, destroyTile, shuffleBoard,
  getInitialPowerUps, getInitialCombo, getInitialStats,
  generateDailyPuzzle,
} from '../game/GameEngine';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import {
  spawnMergeParticles, spawnConfetti, spawnComboParticles,
  triggerScreenShake,
} from '../effects/Particles';

// ============================================
// Actions
// ============================================

type GameAction =
  | { type: 'MOVE'; direction: Direction; tilePositions?: Map<string, { x: number; y: number }> }
  | { type: 'NEW_GAME'; mode: GameMode; puzzleConfig?: { targetTile: number; maxMoves: number; initialBoard?: number[][] } }
  | { type: 'UNDO' }
  | { type: 'USE_POWER_UP'; powerUp: PowerUpType; position?: Position }
  | { type: 'SET_SCREEN'; screen: ScreenType }
  | { type: 'SET_THEME'; theme: string }
  | { type: 'ADD_COINS'; amount: number }
  | { type: 'BUY_POWER_UP'; powerUp: PowerUpType }
  | { type: 'CONTINUE_AFTER_WIN' };

// ============================================
// Initial State
// ============================================

function createInitialState(): GameState {
  const savedBestScore = loadFromStorage<number>('bestScore', 0);
  const savedStats = loadFromStorage('stats', getInitialStats());
  const savedCoins = loadFromStorage<number>('coins', 100);
  const savedTheme = loadFromStorage<string>('theme', 'cosmic');

  return {
    board: initializeBoard(),
    score: 0,
    bestScore: savedBestScore,
    gameOver: false,
    gameWon: false,
    combo: getInitialCombo(),
    powerUps: getInitialPowerUps(),
    freezeTurnsLeft: 0,
    moveCount: 0,
    mode: 'classic',
    history: [],
    stats: savedStats,
    coins: savedCoins,
    selectedTheme: savedTheme,
  };
}

// ============================================
// Reducer
// ============================================

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'MOVE': {
      if (state.gameOver) return state;

      const result = move(state.board, action.direction);
      if (!result.moved) return state;

      const newBoard = result.board;

      // Add new tile unless frozen
      if (state.freezeTurnsLeft <= 0) {
        addRandomTile(newBoard);
      }

      const now = Date.now();
      const newCombo = updateCombo(state.combo, result.mergeCount, now);
      const comboScore = Math.floor(result.score * newCombo.multiplier);
      const newScore = state.score + comboScore;
      const newBestScore = Math.max(newScore, state.bestScore);

      // Spawn particles for merges
      if (result.mergeCount > 0 && action.tilePositions) {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const tile = newBoard[r][c];
            if (tile?.isMerged) {
              const key = `${r}-${c}`;
              const pos = action.tilePositions.get(key);
              if (pos) {
                spawnMergeParticles(pos.x, pos.y, tile.value);
              }
            }
          }
        }

        if (newCombo.isActive && newCombo.count > state.combo.count) {
          triggerScreenShake(Math.min(newCombo.count * 2, 12));
          const centerPos = action.tilePositions.get('center');
          if (centerPos) {
            spawnComboParticles(centerPos.x, centerPos.y, newCombo.count);
          }
        }
      }

      const gameOver = isGameOver(newBoard);
      const won = !state.gameWon && hasWon(newBoard);

      if (won) {
        // Confetti for winning
        spawnConfetti(400, 600);
      }

      // Save history for undo (max 5)
      const newHistory = [...state.history, { board: cloneBoard(state.board), score: state.score }].slice(-5);

      const newFreeze = Math.max(0, state.freezeTurnsLeft - 1);

      const newStats = {
        ...state.stats,
        totalMerges: state.stats.totalMerges + result.mergeCount,
        highestTile: Math.max(state.stats.highestTile, getHighestTile(newBoard)),
        bestCombo: Math.max(state.stats.bestCombo, newCombo.count),
        totalScore: state.stats.totalScore + comboScore,
      };

      // Earn coins
      const earnedCoins = result.mergeCount * 2 + (newCombo.isActive ? newCombo.count : 0);

      // Check puzzle mode
      let puzzleWon = false;
      if (state.mode === 'puzzle' && state.puzzleConfig) {
        if (getHighestTile(newBoard) >= state.puzzleConfig.targetTile) {
          puzzleWon = true;
        }
      }

      const newState: GameState = {
        ...state,
        board: newBoard,
        score: newScore,
        bestScore: newBestScore,
        gameOver,
        gameWon: state.gameWon || won || puzzleWon,
        combo: newCombo,
        freezeTurnsLeft: newFreeze,
        moveCount: state.moveCount + 1,
        history: newHistory,
        stats: newStats,
        coins: state.coins + earnedCoins,
      };

      // Persist
      saveToStorage('bestScore', newBestScore);
      saveToStorage('stats', newStats);
      saveToStorage('coins', newState.coins);

      return newState;
    }

    case 'NEW_GAME': {
      let board: (Tile | null)[][];
      if (action.mode === 'puzzle' && action.puzzleConfig?.initialBoard) {
        board = initializeBoardFromConfig(action.puzzleConfig.initialBoard);
      } else {
        board = initializeBoard();
      }

      return {
        ...state,
        board,
        score: 0,
        gameOver: false,
        gameWon: false,
        combo: getInitialCombo(),
        powerUps: getInitialPowerUps(),
        freezeTurnsLeft: 0,
        moveCount: 0,
        mode: action.mode,
        puzzleConfig: action.puzzleConfig ? {
          targetTile: action.puzzleConfig.targetTile,
          maxMoves: action.puzzleConfig.maxMoves,
          initialBoard: action.puzzleConfig.initialBoard,
        } : undefined,
        history: [],
        stats: { ...state.stats, gamesPlayed: state.stats.gamesPlayed + 1 },
      };
    }

    case 'UNDO': {
      if (state.history.length === 0) return state;
      const prev = state.history[state.history.length - 1];
      return {
        ...state,
        board: prev.board,
        score: prev.score,
        gameOver: false,
        history: state.history.slice(0, -1),
        moveCount: state.moveCount + 1,
      };
    }

    case 'USE_POWER_UP': {
      const puIdx = state.powerUps.findIndex(p => p.type === action.powerUp);
      if (puIdx === -1 || state.powerUps[puIdx].count <= 0) return state;

      const newPowerUps = state.powerUps.map((p, i) =>
        i === puIdx ? { ...p, count: p.count - 1 } : p
      );

      let newBoard = state.board;
      let newFreeze = state.freezeTurnsLeft;

      switch (action.powerUp) {
        case 'destroyer':
          if (action.position) {
            newBoard = destroyTile(state.board, action.position);
          }
          break;
        case 'shuffle':
          newBoard = shuffleBoard(state.board);
          break;
        case 'freeze':
          newFreeze = 3;
          break;
        case 'multiplier':
          // Handled via combo multiplier boost
          break;
      }

      return {
        ...state,
        board: newBoard,
        powerUps: newPowerUps,
        freezeTurnsLeft: newFreeze,
        gameOver: false,
      };
    }

    case 'BUY_POWER_UP': {
      const pu = state.powerUps.find(p => p.type === action.powerUp);
      if (!pu || state.coins < pu.cost) return state;

      const newPowerUps = state.powerUps.map(p =>
        p.type === action.powerUp ? { ...p, count: p.count + 1 } : p
      );
      const newCoins = state.coins - pu.cost;
      saveToStorage('coins', newCoins);

      return { ...state, powerUps: newPowerUps, coins: newCoins };
    }

    case 'SET_THEME': {
      saveToStorage('theme', action.theme);
      return { ...state, selectedTheme: action.theme };
    }

    case 'ADD_COINS': {
      const newCoins = state.coins + action.amount;
      saveToStorage('coins', newCoins);
      return { ...state, coins: newCoins };
    }

    case 'CONTINUE_AFTER_WIN': {
      return { ...state, gameWon: false };
    }

    case 'SET_SCREEN':
      return state;

    default:
      return state;
  }
}

// ============================================
// Context
// ============================================

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  screen: ScreenType;
  setScreen: (s: ScreenType) => void;
  handleMove: (direction: Direction, tilePositions?: Map<string, { x: number; y: number }>) => void;
  newGame: (mode: GameMode) => void;
  undo: () => void;
  usePowerUp: (type: PowerUpType, position?: Position) => void;
  buyPowerUp: (type: PowerUpType) => void;
  startDailyChallenge: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, null, createInitialState);
  const [screen, setScreen] = React.useState<ScreenType>('menu');

  const handleMove = useCallback((direction: Direction, tilePositions?: Map<string, { x: number; y: number }>) => {
    dispatch({ type: 'MOVE', direction, tilePositions });
  }, []);

  const newGame = useCallback((mode: GameMode) => {
    dispatch({ type: 'NEW_GAME', mode });
    setScreen('game');
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const usePowerUp = useCallback((type: PowerUpType, position?: Position) => {
    dispatch({ type: 'USE_POWER_UP', powerUp: type, position });
  }, []);

  const buyPowerUp = useCallback((type: PowerUpType) => {
    dispatch({ type: 'BUY_POWER_UP', powerUp: type });
  }, []);

  const startDailyChallenge = useCallback(() => {
    const puzzle = generateDailyPuzzle();
    dispatch({ type: 'NEW_GAME', mode: 'puzzle', puzzleConfig: puzzle });
    setScreen('game');
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'game') return;

      const keyMap: Record<string, Direction> = {
        ArrowUp: 'up', ArrowDown: 'down',
        ArrowLeft: 'left', ArrowRight: 'right',
        w: 'up', s: 'down', a: 'left', d: 'right',
      };

      const direction = keyMap[e.key];
      if (direction) {
        e.preventDefault();
        handleMove(direction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, handleMove]);

  return (
    <GameContext.Provider value={{
      state, dispatch, screen, setScreen,
      handleMove, newGame, undo, usePowerUp, buyPowerUp,
      startDailyChallenge,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
