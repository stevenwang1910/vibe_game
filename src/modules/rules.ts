import { Piece, Position, Color, PieceType } from '../types';
import { Board } from './board';

export class Rules {
  // 检查走棋是否合法
  static isValidMove(board: Board, piece: Piece, to: Position): boolean {
    // 检查目标位置是否在棋盘内
    if (!board.isValidPosition(to)) {
      return false;
    }

    // 检查是否移动到自己棋子的位置
    const targetPiece = board.getPiece(to);
    if (targetPiece && targetPiece.color === piece.color) {
      return false;
    }

    // 根据棋子类型检查走棋规则
    switch (piece.type) {
      case 'king':
        return this.isValidKingMove(piece, to);
      case 'advisor':
        return this.isValidAdvisorMove(piece, to);
      case 'elephant':
        return this.isValidElephantMove(board, piece, to);
      case 'horse':
        return this.isValidHorseMove(board, piece, to);
      case 'chariot':
        return this.isValidChariotMove(board, piece, to);
      case 'cannon':
        return this.isValidCannonMove(board, piece, to);
      case 'pawn':
        return this.isValidPawnMove(piece, to);
      default:
        return false;
    }
  }

  // 帅/将的走棋规则
  private static isValidKingMove(piece: Piece, to: Position): boolean {
    // 只能在九宫格内
    const isInPalace = this.isInPalace(to, piece.color);
    if (!isInPalace) {
      return false;
    }

    // 只能走一步
    const dx = Math.abs(to.x - piece.position.x);
    const dy = Math.abs(to.y - piece.position.y);
    return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
  }

  // 士的走棋规则
  private static isValidAdvisorMove(piece: Piece, to: Position): boolean {
    // 只能在九宫格内
    const isInPalace = this.isInPalace(to, piece.color);
    if (!isInPalace) {
      return false;
    }

    // 只能走斜线
    const dx = Math.abs(to.x - piece.position.x);
    const dy = Math.abs(to.y - piece.position.y);
    return dx === 1 && dy === 1;
  }

  // 象的走棋规则
  private static isValidElephantMove(board: Board, piece: Piece, to: Position): boolean {
    // 只能在己方半场
    if (piece.color === 'red' && to.y > 4) {
      return false;
    }
    if (piece.color === 'black' && to.y < 5) {
      return false;
    }

    // 只能走田字
    const dx = Math.abs(to.x - piece.position.x);
    const dy = Math.abs(to.y - piece.position.y);
    if (dx !== 2 || dy !== 2) {
      return false;
    }

    // 检查象眼是否被塞
    const eyeX = (piece.position.x + to.x) / 2;
    const eyeY = (piece.position.y + to.y) / 2;
    const eyePiece = board.getPiece({ x: eyeX, y: eyeY });
    return !eyePiece;
  }

  // 马的走棋规则
  private static isValidHorseMove(board: Board, piece: Piece, to: Position): boolean {
    // 检查是否走日字
    const dx = Math.abs(to.x - piece.position.x);
    const dy = Math.abs(to.y - piece.position.y);
    const isDayMove = (dx === 1 && dy === 2) || (dx === 2 && dy === 1);
    if (!isDayMove) {
      return false;
    }

    // 检查是否绊马脚
    if (dx === 2) {
      // 横向移动
      const blockX = (piece.position.x + to.x) / 2;
      const blockY = piece.position.y;
      const blockPiece = board.getPiece({ x: blockX, y: blockY });
      return !blockPiece;
    } else {
      // 纵向移动
      const blockX = piece.position.x;
      const blockY = (piece.position.y + to.y) / 2;
      const blockPiece = board.getPiece({ x: blockX, y: blockY });
      return !blockPiece;
    }
  }

  // 车的走棋规则
  private static isValidChariotMove(board: Board, piece: Piece, to: Position): boolean {
    // 只能走直线
    if (piece.position.x !== to.x && piece.position.y !== to.y) {
      return false;
    }

    // 检查路径是否有棋子
    return this.isPathClear(board, piece.position, to);
  }

  // 炮的走棋规则
  private static isValidCannonMove(board: Board, piece: Piece, to: Position): boolean {
    // 只能走直线
    if (piece.position.x !== to.x && piece.position.y !== to.y) {
      return false;
    }

    const targetPiece = board.getPiece(to);
    
    if (targetPiece) {
      // 吃子时需要隔一个棋子
      const piecesBetween = this.countPiecesBetween(board, piece.position, to);
      return piecesBetween === 1;
    } else {
      // 移动时不能有棋子
      return this.isPathClear(board, piece.position, to);
    }
  }

  // 兵/卒的走棋规则
  private static isValidPawnMove(piece: Piece, to: Position): boolean {
    const direction = piece.color === 'red' ? 1 : -1;
    const dy = to.y - piece.position.y;
    const dx = to.x - piece.position.x;

    // 未过河只能向前
    if ((piece.color === 'red' && piece.position.y < 5) || (piece.color === 'black' && piece.position.y > 4)) {
      return dy === direction && dx === 0;
    } else {
      // 过河后可以左右或向前
      return (Math.abs(dx) === 1 && dy === 0) || (dx === 0 && dy === direction);
    }
  }

  // 检查是否在九宫格内
  private static isInPalace(pos: Position, color: Color): boolean {
    if (pos.x < 3 || pos.x > 5) {
      return false;
    }

    if (color === 'red') {
      return pos.y >= 0 && pos.y <= 2;
    } else {
      return pos.y >= 7 && pos.y <= 9;
    }
  }

  // 检查路径是否畅通
  private static isPathClear(board: Board, from: Position, to: Position): boolean {
    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);

    let x = from.x + dx;
    let y = from.y + dy;

    while (x !== to.x || y !== to.y) {
      if (board.getPiece({ x, y })) {
        return false;
      }
      x += dx;
      y += dy;
    }

    return true;
  }

  // 计算两个位置之间的棋子数量
  private static countPiecesBetween(board: Board, from: Position, to: Position): number {
    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);

    let count = 0;
    let x = from.x + dx;
    let y = from.y + dy;

    while (x !== to.x || y !== to.y) {
      if (board.getPiece({ x, y })) {
        count++;
      }
      x += dx;
      y += dy;
    }

    return count;
  }

  // 检查将帅是否见面
  static isKingsFaceToFace(board: Board): boolean {
    // 找到红帅和黑将的位置
    let redKingPos: Position | null = null;
    let blackKingPos: Position | null = null;

    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        const piece = board.getPiece({ x, y });
        if (piece?.type === 'king' && piece.color === 'red') {
          redKingPos = { x, y };
        } else if (piece?.type === 'king' && piece.color === 'black') {
          blackKingPos = { x, y };
        }
      }
    }

    if (!redKingPos || !blackKingPos) {
      return false;
    }

    // 检查是否在同一列
    if (redKingPos.x !== blackKingPos.x) {
      return false;
    }

    // 检查中间是否有棋子
    return this.isPathClear(board, redKingPos, blackKingPos);
  }

  // 检查是否被将军
  static isInCheck(board: Board, color: Color): boolean {
    // 找到当前玩家的帅/将
    let kingPos: Position | null = null;
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        const piece = board.getPiece({ x, y });
        if (piece?.type === 'king' && piece.color === color) {
          kingPos = { x, y };
          break;
        }
      }
      if (kingPos) break;
    }

    if (!kingPos) return false;

    // 检查对方所有棋子是否能攻击到帅/将
    const opponentColor = color === 'red' ? 'black' : 'red';
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        const piece = board.getPiece({ x, y });
        if (piece?.color === opponentColor) {
          if (this.isValidMove(board, piece, kingPos)) {
            return true;
          }
        }
      }
    }

    return false;
  }

  // 获取所有合法走棋
  static getValidMoves(board: Board, piece: Piece): Position[] {
    const validMoves: Position[] = [];

    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        const pos = { x, y };
        if (this.isValidMove(board, piece, pos)) {
          // 模拟走棋检查是否会被将军
          const boardCopy = new Board();
          // 复制棋盘
          for (let cy = 0; cy < 10; cy++) {
            for (let cx = 0; cx < 9; cx++) {
              const p = board.getPiece({ x: cx, y: cy });
              if (p) {
                boardCopy.board[cy][cx] = { ...p };
              }
            }
          }
          
          const copyPiece = boardCopy.getPiece(piece.position) as Piece;
          boardCopy.movePiece(piece.position, pos);
          
          if (!this.isInCheck(boardCopy, piece.color)) {
            validMoves.push(pos);
          }
        }
      }
    }

    return validMoves;
  }

  // 检查是否将死
  static isCheckmate(board: Board, color: Color): boolean {
    if (!this.isInCheck(board, color)) {
      return false;
    }

    // 检查是否有任何合法走棋
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        const piece = board.getPiece({ x, y });
        if (piece?.color === color) {
          const validMoves = this.getValidMoves(board, piece);
          if (validMoves.length > 0) {
            return false;
          }
        }
      }
    }

    return true;
  }

  // 检查是否困毙
  static isStalemate(board: Board, color: Color): boolean {
    if (this.isInCheck(board, color)) {
      return false;
    }

    // 检查是否有任何合法走棋
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 9; x++) {
        const piece = board.getPiece({ x, y });
        if (piece?.color === color) {
          const validMoves = this.getValidMoves(board, piece);
          if (validMoves.length > 0) {
            return false;
          }
        }
      }
    }

    return true;
  }
}
