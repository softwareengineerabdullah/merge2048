import './GameScreen.css';
import { Header, Board, ScoreBoard, PowerUpBar, ComboDisplay, GameOver } from '../components';
import { useGame } from '../store/GameContext';

export function GameScreen() {
  const { state } = useGame();

  return (
    <div className="game-screen">
      <Header />
      <ScoreBoard />

      {/* Game info bar */}
      <div className="game-info-bar">
        <div className="game-info-item">
          🎯 Moves: <span className="game-info-value">{state.moveCount}</span>
        </div>
        {state.mode === 'puzzle' && state.puzzleConfig && (
          <div className="game-info-item">
            🏁 Target: <span className="game-info-value">{state.puzzleConfig.targetTile}</span>
          </div>
        )}
        {state.combo.isActive && (
          <div className="game-info-item">
            🔥 Combo: <span className="game-info-value">x{state.combo.count}</span>
          </div>
        )}
      </div>

      {/* Freeze indicator */}
      {state.freezeTurnsLeft > 0 && (
        <div className="freeze-indicator">
          ❄️ Freeze: {state.freezeTurnsLeft} turns left
        </div>
      )}

      <Board />
      <PowerUpBar />

      {/* Overlays */}
      <ComboDisplay />
      <GameOver />
    </div>
  );
}
