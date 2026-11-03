import { useRef, useEffect, useCallback, useState } from 'react';
import './Board.css';
import { Tile } from './Tile';
import { useGame } from '../store/GameContext';
import { setParticleCanvas, setShakeContainer } from '../effects/Particles';
import type { Direction } from '../game/types';

const BOARD_PADDING = 10;
const GAP = 10;

export function Board() {
  const { state, handleMove, usePowerUp } = useGame();
  const boardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [destroyerMode, setDestroyerMode] = useState(false);
  const [boardSize, setBoardSize] = useState(340);

  // Calculate cell size
  const cellSize = (boardSize - BOARD_PADDING * 2 - GAP * 3) / 4;

  // Resize board
  useEffect(() => {
    const updateSize = () => {
      const maxWidth = Math.min(window.innerWidth - 32, 400);
      const maxHeight = window.innerHeight * 0.45;
      const size = Math.min(maxWidth, maxHeight);
      setBoardSize(size);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Set up particle canvas and shake container
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = boardSize;
      canvasRef.current.height = boardSize;
      setParticleCanvas(canvasRef.current);
    }
    if (boardRef.current) {
      setShakeContainer(boardRef.current);
    }
  }, [boardSize]);

  // Touch handling
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (destroyerMode) return;
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }, [destroyerMode]);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (destroyerMode || !touchStart.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) < 20) return; // too small

    let direction: Direction;
    if (absDx > absDy) {
      direction = dx > 0 ? 'right' : 'left';
    } else {
      direction = dy > 0 ? 'down' : 'up';
    }

    // Build tile positions for particle effects
    const tilePositions = new Map<string, { x: number; y: number }>();
    const boardRect = boardRef.current?.getBoundingClientRect();
    if (boardRect) {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const x = boardRect.left + BOARD_PADDING + c * (cellSize + GAP) + cellSize / 2;
          const y = boardRect.top + BOARD_PADDING + r * (cellSize + GAP) + cellSize / 2;
          tilePositions.set(`${r}-${c}`, { x: x - boardRect.left, y: y - boardRect.top });
        }
      }
      tilePositions.set('center', {
        x: boardSize / 2,
        y: boardSize / 2,
      });
    }

    handleMove(direction, tilePositions);
    touchStart.current = null;
  }, [destroyerMode, handleMove, cellSize, boardSize]);

  // Cell click for destroyer mode
  const onCellClick = useCallback((row: number, col: number) => {
    if (!destroyerMode) return;
    if (state.board[row][col]) {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      usePowerUp('destroyer', { row, col });
      setDestroyerMode(false);
    }
  }, [destroyerMode, state.board, usePowerUp]);

  // Get all tiles
  const tiles = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const tile = state.board[r][c];
      if (tile) tiles.push(tile);
    }
  }

  // Listen for destroyer activation from power-up bar
  useEffect(() => {
    const handler = () => setDestroyerMode(true);
    window.addEventListener('activateDestroyer', handler);
    return () => window.removeEventListener('activateDestroyer', handler);
  }, []);

  return (
    <div
      ref={boardRef}
      className={`board-wrapper ${destroyerMode ? 'board-destroyer-mode' : ''}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="board"
        style={{
          width: boardSize,
          height: boardSize,
          padding: BOARD_PADDING,
        }}
      >
        {/* Background grid */}
        <div
          className="board-grid"
          style={{ gap: GAP }}
        >
          {Array.from({ length: 16 }, (_, i) => {
            const row = Math.floor(i / 4);
            const col = i % 4;
            return (
              <div
                key={i}
                className={`board-cell ${destroyerMode && state.board[row][col] ? 'cell-highlight' : ''}`}
                style={{ width: cellSize, height: cellSize }}
                onClick={() => onCellClick(row, col)}
              />
            );
          })}
        </div>

        {/* Tiles */}
        <div
          className="board-tiles"
          style={{ padding: BOARD_PADDING }}
        >
          {tiles.map(tile => (
            <Tile key={tile.id} tile={tile} cellSize={cellSize} gap={GAP} />
          ))}
        </div>

        {/* Particle canvas */}
        <canvas ref={canvasRef} className="board-particles" />

        {/* Freeze overlay */}
        {state.freezeTurnsLeft > 0 && (
          <div className="board-freeze-overlay" />
        )}
      </div>
    </div>
  );
}
