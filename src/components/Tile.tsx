import './Tile.css';
import type { Tile as TileType } from '../game/types';

interface TileProps {
  tile: TileType;
  cellSize: number;
  gap: number;
}

export function Tile({ tile, cellSize, gap }: TileProps) {
  const { value, position, isNew, isMerged } = tile;

  const left = position.col * (cellSize + gap);
  const top = position.row * (cellSize + gap);

  const displayValue = value > 2048 ? 'super' : String(value);

  return (
    <div
      className="tile-container"
      style={{
        width: cellSize,
        height: cellSize,
        top,
        left,
      }}
    >
      <div
        className={`tile ${isNew ? 'tile-new' : ''} ${isMerged ? 'tile-merged' : ''}`}
        data-value={displayValue}
      >
        <span className="tile-ring" />
        {value}
      </div>
    </div>
  );
}
