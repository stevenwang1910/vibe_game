// 棋子颜色
export type Color = 'red' | 'black';

// 棋子类型
export type PieceType = 'king' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'pawn';

// 位置坐标
export interface Position {
  x: number; // 0-8 (列)
  y: number; // 0-9 (行)
}

// 棋子
export interface Piece {
  id: string;
  type: PieceType;
  color: Color;
  position: Position;
}

// 走棋记录
export interface Move {
  piece: Piece;
  from: Position;
  to: Position;
  capturedPiece?: Piece;
}

// 游戏状态
export interface GameState {
  board: (Piece | null)[][];
  currentPlayer: Color;
  moves: Move[];
  selectedPiece: Piece | null;
  validMoves: Position[];
  winner: Color | null;
  gameOver: boolean;
}

// 游戏配置
export interface GameConfig {
  boardSize: number;
  cellSize: number;
}
