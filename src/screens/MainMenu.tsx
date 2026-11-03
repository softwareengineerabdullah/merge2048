import './MainMenu.css';
import { useGame } from '../store/GameContext';

export function MainMenu() {
  const { state, setScreen, newGame, startDailyChallenge } = useGame();

  return (
    <div className="main-menu">
      {/* Logo */}
      <div className="menu-logo">
        <div className="menu-logo-number">2048</div>
        <div className="menu-subtitle">Merge · Combo · Win</div>
      </div>

      {/* Floating tile preview */}
      <div className="menu-tiles-preview">
        <div className="preview-tile">8</div>
        <div className="preview-tile">32</div>
        <div className="preview-tile">128</div>
        <div className="preview-tile">512</div>
        <div className="preview-tile">2048</div>
      </div>

      {/* Stats */}
      <div className="menu-stats">
        <div className="menu-stat-item">
          <div className="menu-stat-value">{state.bestScore.toLocaleString()}</div>
          <div className="menu-stat-label">Best Score</div>
        </div>
        <div className="menu-stat-item">
          <div className="menu-stat-value">{state.stats.highestTile}</div>
          <div className="menu-stat-label">Highest Tile</div>
        </div>
        <div className="menu-stat-item">
          <div className="menu-stat-value">{state.stats.gamesPlayed}</div>
          <div className="menu-stat-label">Games</div>
        </div>
      </div>

      {/* Main actions */}
      <div className="menu-actions">
        <button className="btn btn-primary menu-btn-play" onClick={() => newGame('classic')}>
          <span className="play-icon">▶</span> Play Now
        </button>
        <button className="btn btn-secondary" onClick={() => setScreen('modes')}>
          🏆 Challenge Modes
        </button>
        <button className="btn btn-gold" onClick={startDailyChallenge}>
          📅 Daily Challenge
        </button>
      </div>

      {/* Bottom links */}
      <div className="menu-bottom">
        <button className="menu-link" onClick={() => setScreen('settings')}>
          ⚙️ Settings
        </button>
      </div>
    </div>
  );
}
