import { useEffect } from 'react';
import './App.css';
import { useGame } from './store/GameContext';
import { MainMenu, GameScreen, ModeSelect, Settings } from './screens';
import { AdMobService } from './services/AdMobService';

function AppContent() {
  const { screen } = useGame();

  // Initialize AdMob once
  useEffect(() => {
    AdMobService.getInstance().initialize();
  }, []);

  return (
    <div className="app">
      <div className="app-bg" />
      <div className="app-content">
        {screen === 'menu' && <MainMenu />}
        {screen === 'game' && <GameScreen />}
        {screen === 'modes' && <ModeSelect />}
        {screen === 'settings' && <Settings />}
      </div>
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
