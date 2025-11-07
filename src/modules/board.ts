import { Piece, Position, Color, PieceType } from '../types';

export class Board {
  private _board: (Piece | null)[][];
  private static readonly BOARD_WIDTH = 9;
  private static readonly BOARD_HEIGHT = 10;

  constructor() {
    this._board = this.initializeBoard();
  }

  // 初始化棋盘
  private initializeBoard(): (Piece | null)[][] {
    const board: (Piece | null)[][] = Array(Board.BOARD_HEIGHT).fill(null).map(() => Array(Board.BOARD_WIDTH).fill(null));

    // 红方棋子位置
    const redPieces: { type: PieceType; positions: Position[] }[] = [
      { type: 'chariot', positions: [{ x: 0, y: 0 }, { x: 8, y: 0 }] },
      { type: 'horse', positions: [{ x: 1, y: 0 }, { x: 7, y: 0 }] },
      { type: 'elephant', positions: [{ x: 2, y: 0 }, { x: 6, y: 0 }] },
      { type: 'advisor', positions: [{ x: 3, y: 0 }, { x: 5, y: 0 }] },
      { type: 'king', positions: [{ x: 4, y: 0 }] },
      { type: 'cannon', positions: [{ x: 1, y: 2 }, { x: 7, y: 2 }] },
      { type: 'pawn', positions: [{ x: 0, y: 3 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 6, y: 3 }, { x: 8, y: 3 }] }
    ];

    // 黑方棋子位置
    const blackPieces: { type: PieceType; positions: Position[] }[] = [
      { type: 'chariot', positions: [{ x: 0, y: 9 }, { x: 8, y: 9 }] },
      { type: 'horse', positions: [{ x: 1, y: 9 }, { x: 7, y: 9 }] },
      { type: 'elephant', positions: [{ x: 2, y: 9 }, { x: 6, y: 9 }] },
      { type: 'advisor', positions: [{ x: 3, y: 9 }, { x: 5, y: 9 }] },
      { type: 'king', positions: [{ x: 4, y: 9 }] },
      { type: 'cannon', positions: [{ x: 1, y: 7 }, { x: 7, y: 7 }] },
      { type: 'pawn', positions: [{ x: 0, y: 6 }, { x: 2, y: 6 }, { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 8, y: 6 }] }
    ];

    // 放置红方棋子
    redPieces.forEach(({ type, positions }) => {
      positions.forEach(pos => {
        board[pos.y][pos.x] = this.createPiece(type, 'red', pos);
      });
    });

    // 放置黑方棋子
    blackPieces.forEach(({ type, positions }) => {
      positions.forEach(pos => {
        board[pos.y][pos.x] = this.createPiece(type, 'black', pos);
      });
    });

    return board;
  }

  // 创建棋子
  private createPiece(type: PieceType, color: Color, position: Position): Piece {
    return {
      id: `${color}-${type}-${position.x}-${position.y}`,
      type,
      color,
      position
    };
  }

  // 获取棋盘
  get board(): (Piece | null)[][] {
    return this._board;
  }

  // 获取指定位置的棋子
  getPiece(position: Position): Piece | null {
    if (this.isValidPosition(position)) {
      return this._board[position.y][position.x];
    }
    return null;
  }

  // 设置棋子位置
  setPiece(piece: Piece, position: Position): void {
    if (this.isValidPosition(position)) {
      // 清除原位置
      const oldPos = piece.position;
      this._board[oldPos.y][oldPos.x] = null;
      
      // 设置新位置
      piece.position = { ...position };
      this._board[position.y][position.x] = piece;
    }
  }

  // 移动棋子
  movePiece(from: Position, to: Position): { movedPiece: Piece; capturedPiece?: Piece } | null {
    if (!this.isValidPosition(from) || !this.isValidPosition(to)) {
      return null;
    }

    const piece = this._board[from.y][from.x];
    if (!piece) {
      return null;
    }

    const capturedPiece = this._board[to.y][to.x];
    
    // 移动棋子
    this._board[to.y][to.x] = piece;
    this._board[from.y][from.x] = null;
    piece.position = { ...to };

    return { movedPiece: piece, capturedPiece };
  }

  // 检查位置是否有效
  isValidPosition(position: Position): boolean {
    return position.x >= 0 && position.x < Board.BOARD_WIDTH && position.y >= 0 && position.y < Board.BOARD_HEIGHT;
  }

  // 获取棋盘宽度
  static get width(): number {
    return Board.BOARD_WIDTH;
  }

  // 获取棋盘高度
  static get height(): number {
    return Board.BOARD_HEIGHT;
  }
}
