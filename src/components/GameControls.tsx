import React from 'react';
import { GameState, Color } from '../types';

interface GameControlsProps {
  gameState: GameState;
  onUndo: () => void;
  onRestart: () => void;
}

const GameControls: React.FC<GameControlsProps> = ({ gameState, onUndo, onRestart }) => {
  // 获取当前玩家显示名称
  const getCurrentPlayerName = (color: Color): string => {
    return color === 'red' ? '红方' : '黑方';
  };

  // 获取当前玩家颜色
  const getCurrentPlayerColor = (color: Color): string => {
    return color === 'red' ? '#FF4444' : '#000000';
  };

  return (
    <div style={styles.container}>
      {/* 当前回合 */}
      <div style={styles.turnIndicator}>
        <div style={styles.turnLabel}>当前回合</div>
        <div
          style={{
            ...styles.playerBadge,
            backgroundColor: getCurrentPlayerColor(gameState.currentPlayer)
          }}
        >
          {getCurrentPlayerName(gameState.currentPlayer)}
        </div>
      </div>

      {/* 游戏状态 */}
      {gameState.gameOver && (
        <div style={styles.gameOver} className="game-over">
          <div style={styles.gameOverTitle}>
            {gameState.winner ? `${getCurrentPlayerName(gameState.winner === 'red' ? 'black' : 'red')}获胜！` : '和棋！'}
          </div>
        </div>
      )}

      {/* 控制按钮 */}
      <div style={styles.buttonGroup}>
        <button
          onClick={onUndo}
          disabled={gameState.moves.length === 0 || gameState.gameOver}
          style={{
            ...styles.button,
            backgroundColor: gameState.moves.length === 0 || gameState.gameOver ? '#cccccc' : '#4CAF50',
            cursor: gameState.moves.length === 0 || gameState.gameOver ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
            }
          }}
          onMouseDown={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 3px 10px rgba(0, 0, 0, 0.25)';
            }
          }}
          onMouseUp={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)';
            }
          }}
        >
          悔棋
        </button>
        <button
          onClick={onRestart}
          style={{
            ...styles.button,
            backgroundColor: '#f44336',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(244, 67, 54, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(244, 67, 54, 0.2)';
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 3px 10px rgba(244, 67, 54, 0.3)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(244, 67, 54, 0.4)';
          }}
        >
          重新开始
        </button>
      </div>

      {/* 走棋历史 */}
      <div style={styles.history}>
        <div style={styles.historyTitle}>走棋历史</div>
        <div style={styles.historyList}>
          {gameState.moves.length === 0 ? (
            <div style={styles.historyItem}>暂无走棋记录</div>
          ) : (
            gameState.moves.map((move, index) => {
              const player = index % 2 === 0 ? '红方' : '黑方';
              const pieceNames: Record<string, string> = {
                king: '帅',
                advisor: '仕',
                elephant: '相',
                horse: '马',
                chariot: '车',
                cannon: '炮',
                pawn: '兵'
              };
              
              return (
                <div key={index} style={styles.historyItem}>
                  <span style={styles.historyNumber}>{Math.floor(index / 2) + 1}.</span>
                  <span style={styles.historyPlayer}>{player}</span>
                  <span style={styles.historyPiece}>{pieceNames[move.piece.type]}</span>
                  <span style={styles.historyMove}>
                    {String.fromCharCode(97 + move.from.x)}{10 - move.from.y} → {String.fromCharCode(97 + move.to.x)}{10 - move.to.y}
                  </span>
                  {move.capturedPiece && (
                    <span style={styles.historyCapture}>(吃{pieceNames[move.capturedPiece.type]})</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    padding: '20px',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
    minWidth: '300px'
  },
  turnIndicator: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px'
  },
  turnLabel: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333'
  },
  playerBadge: {
    padding: '10px 20px',
    borderRadius: '20px',
    color: '#fff',
    fontSize: '24px',
    fontWeight: 'bold',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
  },
  gameOver: {
    textAlign: 'center',
    padding: '20px',
    backgroundColor: '#f0f0f0',
    borderRadius: '8px'
  },
  gameOverTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px'
  },
  button: {
    flex: 1,
    padding: '12px',
    fontSize: '16px',
    fontWeight: 'bold',
    backgroundColor: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
  },
  history: {
    maxHeight: '300px',
    overflowY: 'auto'
  },
  historyTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '10px'
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  historyItem: {
    fontSize: '14px',
    color: '#555',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  historyNumber: {
    fontWeight: 'bold',
    color: '#333'
  },
  historyPlayer: {
    fontWeight: 'bold',
    width: '40px'
  },
  historyPiece: {
    fontWeight: 'bold',
    width: '20px'
  },
  historyMove: {
    flex: 1
  },
  historyCapture: {
    color: '#FF4444',
    fontWeight: 'bold'
  }
} as const;

export default GameControls;
