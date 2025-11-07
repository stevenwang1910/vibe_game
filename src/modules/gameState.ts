import { GameState, Color, Move, Piece, Position } from '../types';
import { Board } from './board';
import { Rules } from './rules';

export class GameStateManager {
  private _state: GameState;
  private readonly STORAGE_KEY = 'chinese-chess-game-state';

  constructor() {
    // 尝试从本地存储恢复游戏状态
    const savedState = this.loadState();
    if (savedState) {
      this._state = savedState;
    } else {
      // 初始化新游戏
      const board = new Board();
      this._state = {
        board: board.board,
        currentPlayer: 'red',
        moves: [],
        selectedPiece: null,
        validMoves: [],
        winner: null,
        gameOver: false
      };
    }
  }

  // 获取当前游戏状态
  get state(): GameState {
    return { ...this._state };
  }

  // 选择棋子
  selectPiece(position: Position): void {
    if (this._state.gameOver) return;

    const piece = this._state.board[position.y][position.x];
    
    if (piece && piece.color === this._state.currentPlayer) {
      // 选择当前玩家的棋子
      const validMoves = Rules.getValidMoves(new BoardProxy(this._state.board), piece);
      this._state = {
        ...this._state,
        selectedPiece: piece,
        validMoves
      };
    } else if (this._state.selectedPiece) {
      // 尝试移动到目标位置
      this.movePiece(this._state.selectedPiece, position);
    }
  }

  // 移动棋子
  private movePiece(piece: Piece, to: Position): void {
    const board = new BoardProxy(this._state.board);
    
    if (Rules.isValidMove(board, piece, to)) {
      // 模拟走棋检查是否会被将军
      const boardCopy = new BoardProxy(this._state.board);
      const copyPiece = { ...piece };
      boardCopy.movePiece(copyPiece.position, to);
      
      if (!Rules.isInCheck(boardCopy, piece.color)) {
        // 执行实际移动
        const { movedPiece, capturedPiece } = board.movePiece(piece.position, to) as { movedPiece: Piece; capturedPiece?: Piece };
        
        // 记录走棋
        const move: Move = {
          piece: { ...movedPiece },
          from: piece.position,
          to: movedPiece.position,
          capturedPiece
        };

        // 更新游戏状态
        const newMoves = [...this._state.moves, move];
        const newPlayer = this._state.currentPlayer === 'red' ? 'black' : 'red';

        // 检查游戏是否结束
        let winner: Color | null = null;
        let gameOver = false;

        if (Rules.isCheckmate(new BoardProxy(board.board), newPlayer)) {
          winner = piece.color;
          gameOver = true;
        } else if (Rules.isStalemate(new BoardProxy(board.board), newPlayer)) {
          // 困毙，和棋
          gameOver = true;
        }

        this._state = {
          ...this._state,
          board: board.board,
          currentPlayer: newPlayer,
          moves: newMoves,
          selectedPiece: null,
          validMoves: [],
          winner,
          gameOver
        };

        // 保存游戏状态到本地存储
        this.saveState();
      }
    }
  }

  // 悔棋
  undoMove(): void {
    if (this._state.moves.length === 0 || this._state.gameOver) return;

    // 恢复到上一步状态
    const previousMoves = this._state.moves.slice(0, -1);
    
    // 重新初始化棋盘
    const board = new Board();
    
    // 重新执行所有走棋
    previousMoves.forEach(move => {
      const piece = board.getPiece(move.from) as Piece;
      board.movePiece(move.from, move.to);
    });

    this._state = {
      ...this._state,
      board: board.board,
      currentPlayer: previousMoves.length % 2 === 0 ? 'red' : 'black',
      moves: previousMoves,
      selectedPiece: null,
      validMoves: [],
      winner: null,
      gameOver: false
    };

    // 保存游戏状态到本地存储
    this.saveState();
  }

  // 重新开始游戏
  restart(): void {
    const board = new Board();
    this._state = {
      board: board.board,
      currentPlayer: 'red',
      moves: [],
      selectedPiece: null,
      validMoves: [],
      winner: null,
      gameOver: false
    };

    // 清除本地存储
    localStorage.removeItem(this.STORAGE_KEY);
  }

  // 保存游戏状态到本地存储
  private saveState(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._state));
  }

  // 从本地存储加载游戏状态
  private loadState(): GameState | null {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (error) {
        console.error('Failed to load game state:', error);
        return null;
      }
    }
    return null;
  }
}

// 为了使用Board类的方法，创建一个代理类
class BoardProxy {
  constructor(private _board: (Piece | null)[][]) {}

  get board(): (Piece | null)[][] {
    return this._board;
  }

  getPiece(position: Position): Piece | null {
    if (this.isValidPosition(position)) {
      return this._board[position.y][position.x];
    }
    return null;
  }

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
    this._board[to.y][to.x] = { ...piece, position: { ...to } };
    this._board[from.y][from.x] = null;

    return { movedPiece: this._board[to.y][to.x] as Piece, capturedPiece };
  }

  isValidPosition(position: Position): boolean {
    return position.x >= 0 && position.x < 9 && position.y >= 0 && position.y < 10;
  }
}
