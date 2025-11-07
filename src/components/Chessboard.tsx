import React from 'react';
import { GameState, Position } from '../types';

interface ChessboardProps {
  gameState: GameState;
  onCellClick: (position: Position) => void;
  cellSize?: number;
}

const Chessboard: React.FC<ChessboardProps> = ({ gameState, onCellClick, cellSize = 70 }) => {
  const BOARD_WIDTH = 9;
  const BOARD_HEIGHT = 10;
  const TOTAL_WIDTH = BOARD_WIDTH * cellSize;
  const TOTAL_HEIGHT = BOARD_HEIGHT * cellSize;

  // 棋子名称映射
  const pieceNames: Record<string, string> = {
    king: '帅',
    advisor: '仕',
    elephant: '相',
    horse: '马',
    chariot: '车',
    cannon: '炮',
    pawn: '兵'
  };

  // 黑方棋子名称
  const blackPieceNames: Record<string, string> = {
    king: '将',
    advisor: '士',
    elephant: '象',
    horse: '马',
    chariot: '车',
    cannon: '炮',
    pawn: '卒'
  };

  // 检查位置是否是合法走棋位置
  const isvalidMove = (pos: Position): boolean => {
    return gameState.validMoves.some(move => move.x === pos.x && move.y === pos.y);
  };

  // 检查位置是否有棋子被选中
  const isPieceSelected = (pos: Position): boolean => {
    return gameState.selectedPiece?.position.x === pos.x && gameState.selectedPiece?.position.y === pos.y;
  };

  // 渲染棋盘格子
  const renderCells = () => {
    const cells = [];

    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const position = { x, y };
        const piece = gameState.board[y][x];
        const isSelected = isPieceSelected(position);
        const isValidMove = isvalidMove(position);

        // 棋盘格子颜色
        const isDark = (x + y) % 2 === 0;

        // 九宫格区域
        const isPalace = ((x >= 3 && x <= 5) && (y >= 0 && y <= 2)) || ((x >= 3 && x <= 5) && (y >= 7 && y <= 9));

        cells.push(
          <g key={`${x}-${y}`}>
            {/* 格子背景 */}
            <rect
              x={x * cellSize}
              y={y * cellSize}
              width={cellSize}
              height={cellSize}
              fill={isDark ? '#B58863' : '#F0D9B5'}
              stroke="#8B4513"
              strokeWidth="1"
            />

            {/* 九宫格斜线 */}
            {isPalace && (
              <g stroke="#8B4513" strokeWidth="2">
                {y <= 2 && (
                  <>
                    <line x1={(3 * cellSize)} y1={(0 * cellSize)} x2={(5 * cellSize)} y2={(2 * cellSize)} />
                    <line x1={(5 * cellSize)} y1={(0 * cellSize)} x2={(3 * cellSize)} y2={(2 * cellSize)} />
                  </>
                )}
                {y >= 7 && (
                  <>
                    <line x1={(3 * cellSize)} y1={(7 * cellSize)} x2={(5 * cellSize)} y2={(9 * cellSize)} />
                    <line x1={(5 * cellSize)} y1={(7 * cellSize)} x2={(3 * cellSize)} y2={(9 * cellSize)} />
                  </>
                )}
              </g>
            )}

            {/* 合法走棋位置标记 */}
            {isValidMove && (
              <circle
                cx={x * cellSize + cellSize / 2}
                cy={y * cellSize + cellSize / 2}
                r={cellSize / 6}
                fill="rgba(0, 255, 0, 0.5)"
                className="valid-move"
              />
            )}

            {/* 选中棋子标记 */}
            {isSelected && (
              <rect
                x={x * cellSize}
                y={y * cellSize}
                width={cellSize}
                height={cellSize}
                fill="rgba(255, 215, 0, 0.5)"
                stroke="#FFD700"
                strokeWidth="3"
                className="piece-selected"
              />
            )}

            {/* 棋子 */}
            {piece && (
              <circle
                cx={x * cellSize + cellSize / 2}
                cy={y * cellSize + cellSize / 2}
                r={cellSize / 2.5}
                fill={piece.color === 'red' ? '#E53935' : '#212121'}
                stroke={piece.color === 'red' ? '#B71C1C' : '#424242'}
                strokeWidth="3"
                style={{ cursor: 'pointer', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)' }}
                onClick={() => onCellClick(position)}
                className="piece-moved"
              >
                <title>{`${piece.color === 'red' ? '红' : '黑'}${pieceNames[piece.type]}`}</title>
              </circle>
            )}

            {/* 棋子文字 */}
            {piece && (
              <text
                x={x * cellSize + cellSize / 2}
                y={y * cellSize + cellSize / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={cellSize * 0.65}
                fontWeight="bold"
                fill={piece.color === 'red' ? '#FFFFFF' : '#FFFFFF'}
                style={{ cursor: 'pointer', userSelect: 'none', fontFamily: 'Microsoft YaHei, SimHei, serif' }}
                onClick={() => onCellClick(position)}
              >
                {piece.color === 'red' ? pieceNames[piece.type] : blackPieceNames[piece.type]}
              </text>
            )}
          </g>
        );
      }
    }

    return cells;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* 棋盘 */}
      <svg
        width={TOTAL_WIDTH}
        height={TOTAL_HEIGHT}
        style={{
          border: '4px solid #8B4513',
          boxShadow: '0 15px 50px rgba(0, 0, 0, 0.4)',
          background: '#F0D9B5',
          borderRadius: '4px'
        }}
      >
        {/* 网格线 */}
        <g stroke="#8B4513" strokeWidth="2">
          {/* 横线 */}
          {Array.from({ length: BOARD_HEIGHT + 1 }, (_, y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y * cellSize}
              x2={TOTAL_WIDTH}
              y2={y * cellSize}
            />
          ))}

          {/* 竖线 */}
          {Array.from({ length: BOARD_WIDTH + 1 }, (_, x) => (
            <g key={`v-${x}`}>
              {/* 上半部分竖线 */}
              <line
                x1={x * cellSize}
                y1="0"
                x2={x * cellSize}
                y2={4 * cellSize}
              />
              {/* 下半部分竖线 */}
              <line
                x1={x * cellSize}
                y1={6 * cellSize}
                x2={x * cellSize}
                y2={TOTAL_HEIGHT}
              />
            </g>
          ))}
        </g>

        {/* 楚河汉界 */}
        <rect
          x="0"
          y={4 * cellSize}
          width={TOTAL_WIDTH}
          height={2 * cellSize}
          fill="#F0D9B5"
          stroke="none"
        />
        <text
          x={TOTAL_WIDTH * 0.3}
          y={5 * cellSize}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={cellSize * 0.6}
          fontWeight="bold"
          fill="#8B4513"
          fontFamily="Microsoft YaHei, SimHei, serif"
        >
          楚河
        </text>
        <text
          x={TOTAL_WIDTH * 0.7}
          y={5 * cellSize}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={cellSize * 0.6}
          fontWeight="bold"
          fill="#8B4513"
          fontFamily="Microsoft YaHei, SimHei, serif"
        >
          汉界
        </text>

        {/* 格子和棋子 */}
        {renderCells()}
      </svg>
    </div>
  );
};

export default Chessboard;
