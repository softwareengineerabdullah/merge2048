import { useEffect, useState } from 'react';
import './GameOver.css';
import { useGame } from '../store/GameContext';
import { getHighestTile } from '../game/GameEngine';
import { AdMobService } from '../services/AdMobService';

export function GameOver() {
  const { state, newGame, setScreen, dispatch } = useGame();
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const isVisible = state.gameOver || state.gameWon;
  const isWin = state.gameWon;

  // Show interstitial ad on game over
  useEffect(() => {
    if (isVisible) {
      AdMobService.getInstance().reportGameEnd();
      setRewardClaimed(false);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  const highest = getHighestTile(state.board);

  const handleWatchAd = async () => {
    const adService = AdMobService.getInstance();
    if (!adService.canShowRewarded() || rewardClaimed) return;
    const success = await adService.showRewardedAd();
    if (success) {
      dispatch({ type: 'ADD_COINS', amount: 50 });
      setRewardClaimed(true);
    }
  };

  return (
    <div className="gameover-overlay">
      <div className="gameover-card glass-card-strong">
        <div className="gameover-icon">{isWin ? '🏆' : '💫'}</div>
        <div className={`gameover-title ${isWin ? 'win' : ''}`}>
          {isWin ? 'You Win!' : 'Game Over'}
        </div>

        <div className="gameover-score">{state.score.toLocaleString()}</div>

        <div className="gameover-stats">
          <div className="gameover-stat">
            <div className="gameover-stat-label">Highest Tile</div>
            <div className="gameover-stat-value">{highest}</div>
          </div>
          <div className="gameover-stat">
            <div className="gameover-stat-label">Moves</div>
            <div className="gameover-stat-value">{state.moveCount}</div>
          </div>
          <div className="gameover-stat">
            <div className="gameover-stat-label">Best Combo</div>
            <div className="gameover-stat-value">x{state.stats.bestCombo}</div>
          </div>
          <div className="gameover-stat">
            <div className="gameover-stat-label">Coins Earned</div>
            <div className="gameover-stat-value">💎 {state.coins}</div>
          </div>
        </div>

        <div className="gameover-actions">
          {/* Rewarded ad for bonus coins */}
          {!rewardClaimed && (
            <button
              className="btn btn-reward"
              onClick={handleWatchAd}
            >
              🎬 Watch Ad +50💎
            </button>
          )}
          {isWin && !state.gameOver && (
            <button
              className="btn btn-gold"
              onClick={() => dispatch({ type: 'CONTINUE_AFTER_WIN' })}
            >
              Keep Playing 🚀
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={() => newGame(state.mode)}
          >
            Play Again
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setScreen('menu')}
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
