import { useEffect, useState } from 'react';
import './ComboDisplay.css';
import { useGame } from '../store/GameContext';

export function ComboDisplay() {
  const { state } = useGame();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (state.combo.isActive && state.combo.count >= 2) {
      setVisible(true);
      setExiting(false);

      const timer = setTimeout(() => {
        setExiting(true);
        setTimeout(() => setVisible(false), 500);
      }, 1200);

      return () => clearTimeout(timer);
    }
  }, [state.combo.count, state.combo.isActive]);

  if (!visible) return null;

  return (
    <div className={`combo-display ${exiting ? 'combo-exit' : 'combo-enter'}`}>
      <div className="combo-text">x{state.combo.count} COMBO</div>
      <div className="combo-multiplier">×{state.combo.multiplier.toFixed(1)} score</div>
    </div>
  );
}
