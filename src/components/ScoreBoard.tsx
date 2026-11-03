import { useRef, useEffect } from 'react';
import './ScoreBoard.css';
import { useGame } from '../store/GameContext';

export function ScoreBoard() {
  const { state } = useGame();
  const prevScoreRef = useRef(state.score);
  const scoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.score !== prevScoreRef.current && scoreRef.current) {
      scoreRef.current.classList.remove('score-bump');
      void scoreRef.current.offsetWidth; // reflow
      scoreRef.current.classList.add('score-bump');
      prevScoreRef.current = state.score;
    }
  }, [state.score]);

  return (
    <div className="scoreboard">
      <div className="score-box">
        <div className="score-label">Score</div>
        <div className="score-value" ref={scoreRef}>{state.score.toLocaleString()}</div>
      </div>
      <div className="score-box score-best">
        <div className="score-label">Best</div>
        <div className="score-value">{state.bestScore.toLocaleString()}</div>
      </div>
      <div className="coins-box">
        <span className="coins-icon">💎</span>
        <span>{state.coins}</span>
      </div>
    </div>
  );
}
