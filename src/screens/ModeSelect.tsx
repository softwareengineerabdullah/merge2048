import './ModeSelect.css';
import { useGame } from '../store/GameContext';

const modes = [
  {
    id: 'classic' as const,
    icon: '🎮',
    iconClass: 'classic-icon',
    name: 'Classic',
    desc: 'The original 2048 experience with power-ups & combos',
  },
  {
    id: 'speed' as const,
    icon: '⚡',
    iconClass: 'speed-icon',
    name: 'Speed Rush',
    desc: '2 minutes to get the highest score possible!',
  },
  {
    id: 'zen' as const,
    icon: '🧘',
    iconClass: 'zen-icon',
    name: 'Zen Mode',
    desc: 'Unlimited undo. No pressure. Just relax and merge.',
  },
  {
    id: 'puzzle' as const,
    icon: '🧩',
    iconClass: 'puzzle-icon',
    name: 'Puzzle',
    desc: 'Reach the target tile within limited moves!',
  },
];

export function ModeSelect() {
  const { newGame, setScreen } = useGame();

  return (
    <div className="mode-select">
      <div className="mode-header">
        <button className="mode-back-btn" onClick={() => setScreen('menu')}>
          ←
        </button>
        <h2 className="mode-title">Challenge Modes</h2>
      </div>

      <div className="mode-grid">
        {modes.map(mode => (
          <div
            key={mode.id}
            className="mode-card"
            onClick={() => newGame(mode.id)}
          >
            <div className={`mode-card-icon ${mode.iconClass}`}>
              {mode.icon}
            </div>
            <div className="mode-card-info">
              <div className="mode-card-name">{mode.name}</div>
              <div className="mode-card-desc">{mode.desc}</div>
            </div>
            <span className="mode-card-arrow">→</span>
          </div>
        ))}
      </div>
    </div>
  );
}
