import './Header.css';
import { useGame } from '../store/GameContext';

export function Header() {
  const { state, setScreen, newGame, undo } = useGame();

  return (
    <div className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <h1 className="header-title">2048</h1>
        <span className={`mode-badge mode-${state.mode}`}>
          {state.mode}
        </span>
      </div>
      <div className="header-actions">
        <button
          className="header-btn"
          onClick={undo}
          title="Undo"
          disabled={state.history.length === 0}
          style={{ opacity: state.history.length === 0 ? 0.3 : 1 }}
        >
          ↩
        </button>
        <button
          className="header-btn"
          onClick={() => newGame(state.mode)}
          title="New Game"
        >
          🔄
        </button>
        <button
          className="header-btn"
          onClick={() => setScreen('menu')}
          title="Menu"
        >
          ☰
        </button>
      </div>
    </div>
  );
}
