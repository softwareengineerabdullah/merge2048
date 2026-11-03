import './Settings.css';
import { useGame } from '../store/GameContext';

const themes = [
  { id: 'cosmic', icon: '🌌', name: 'Cosmic' },
  { id: 'neon', icon: '🔮', name: 'Neon' },
  { id: 'ocean', icon: '🌊', name: 'Ocean' },
  { id: 'sunset', icon: '🌅', name: 'Sunset' },
  { id: 'forest', icon: '🌿', name: 'Forest' },
  { id: 'retro', icon: '👾', name: 'Retro' },
];

export function Settings() {
  const { state, dispatch, setScreen } = useGame();

  return (
    <div className="settings-screen">
      <div className="settings-header">
        <button className="mode-back-btn" onClick={() => setScreen('menu')}>
          ←
        </button>
        <h2 className="settings-title">Settings</h2>
      </div>

      {/* Theme */}
      <div className="settings-section">
        <div className="settings-section-title">Theme</div>
        <div className="theme-grid">
          {themes.map(theme => (
            <button
              key={theme.id}
              className={`theme-option ${state.selectedTheme === theme.id ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_THEME', theme: theme.id })}
            >
              <div className="theme-option-icon">{theme.icon}</div>
              <div className="theme-option-name">{theme.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="settings-section">
        <div className="settings-section-title">Statistics</div>
        <div className="stats-card">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{state.stats.gamesPlayed}</div>
              <div className="stat-label">Games Played</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{state.bestScore.toLocaleString()}</div>
              <div className="stat-label">Best Score</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{state.stats.highestTile}</div>
              <div className="stat-label">Highest Tile</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">x{state.stats.bestCombo}</div>
              <div className="stat-label">Best Combo</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{state.stats.totalMerges.toLocaleString()}</div>
              <div className="stat-label">Total Merges</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">💎 {state.coins}</div>
              <div className="stat-label">Coins</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
