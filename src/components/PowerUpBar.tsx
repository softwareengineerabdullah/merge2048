import './PowerUpBar.css';
import { useGame } from '../store/GameContext';
import type { PowerUpType } from '../game/types';

export function PowerUpBar() {
  const { state, usePowerUp, buyPowerUp } = useGame();

  const handlePowerUp = (type: PowerUpType) => {
    const pu = state.powerUps.find(p => p.type === type);
    if (!pu) return;

    if (pu.count <= 0) {
      // Try to buy
      if (state.coins >= pu.cost) {
        buyPowerUp(type);
      }
      return;
    }

    if (type === 'destroyer') {
      // Activate destroyer mode on the board
      window.dispatchEvent(new Event('activateDestroyer'));
    } else {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      usePowerUp(type);
    }
  };

  return (
    <div className="powerup-bar">
      {state.powerUps.map(pu => (
        <button
          key={pu.type}
          className={`powerup-btn ${pu.count <= 0 && state.coins < pu.cost ? 'powerup-disabled' : ''}`}
          onClick={() => handlePowerUp(pu.type)}
          title={pu.description}
        >
          <span className={`powerup-count ${pu.count === 0 ? 'count-zero' : ''}`}>
            {pu.count}
          </span>
          <span className="powerup-icon">{pu.icon}</span>
          <span className="powerup-name">{pu.name}</span>
          {pu.count === 0 && (
            <span className="powerup-buy">💎{pu.cost}</span>
          )}
        </button>
      ))}
    </div>
  );
}
