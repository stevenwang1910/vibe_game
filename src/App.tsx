import React, { useState, useEffect } from 'react';
import Chessboard from './components/Chessboard';
import GameControls from './components/GameControls';
import { GameStateManager } from './modules/gameState';
import { Position } from './types';
import './styles.css';

const App: React.FC = () => {
  const [gameStateManager] = useState(() => new GameStateManager());
  const [gameState, setGameState] = useState(gameStateManager.state);

  // 处理棋盘格子点击
  const handleCellClick = (position: Position) => {
    gameStateManager.selectPiece(position);
    setGameState(gameStateManager.state);
  };

  // 处理悔棋
  const handleUndo = () => {
    gameStateManager.undoMove();
    setGameState(gameStateManager.state);
  };

  // 处理重新开始
  const handleRestart = () => {
    gameStateManager.restart();
    setGameState(gameStateManager.state);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>中国象棋</h1>
      <div style={styles.gameArea}>
        <Chessboard
          gameState={gameState}
          onCellClick={handleCellClick}
          cellSize={70}
        />
        <GameControls
          gameState={gameState}
          onUndo={handleUndo}
          onRestart={handleRestart}
        />
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '30px',
    padding: '20px'
  },
  title: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#fff',
    textShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
    margin: 0
  },
  gameArea: {
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'flex-start'
  }
} as const;

export default App;
