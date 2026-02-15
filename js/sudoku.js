class Sudoku {
  constructor() {
    this.board = Array(9).fill(null).map(() => Array(9).fill(0));
    this.solution = Array(9).fill(null).map(() => Array(9).fill(0));
    this.initialBoard = Array(9).fill(null).map(() => Array(9).fill(0));
    this.difficulty = 'medium';
  }

  generate(difficulty = 'medium') {
    this.difficulty = difficulty;
    this.board = Array(9).fill(null).map(() => Array(9).fill(0));
    
    // Fill diagonal 3x3 boxes first (they are independent)
    this.fillDiagonalBoxes();
    
    // Solve the rest using backtracking
    this.solveSudoku(this.board);
    
    // Copy to solution
    this.solution = this.board.map(row => [...row]);
    
    // Remove cells based on difficulty
    this.removeCells(difficulty);
    
    // Copy to initial board
    this.initialBoard = this.board.map(row => [...row]);
    
    return this.board;
  }

  fillDiagonalBoxes() {
    for (let box = 0; box < 9; box += 3) {
      this.fillBox(box, box);
    }
  }

  fillBox(row, col) {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    this.shuffleArray(numbers);
    
    let index = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        this.board[row + i][col + j] = numbers[index++];
      }
    }
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  solveSudoku(board) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] === 0) {
          const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
          this.shuffleArray(numbers);
          
          for (const num of numbers) {
            if (this.isValid(board, row, col, num)) {
              board[row][col] = num;
              
              if (this.solveSudoku(board)) {
                return true;
              }
              
              board[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  isValid(board, row, col, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (board[row][x] === num) return false;
    }
    
    // Check column
    for (let x = 0; x < 9; x++) {
      if (board[x][col] === num) return false;
    }
    
    // Check 3x3 box
    const startRow = row - row % 3;
    const startCol = col - col % 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[i + startRow][j + startCol] === num) return false;
      }
    }
    
    return true;
  }

  removeCells(difficulty) {
    let cellsToRemove;
    switch (difficulty) {
      case 'easy':
        cellsToRemove = 40;
        break;
      case 'medium':
        cellsToRemove = 50;
        break;
      case 'hard':
        cellsToRemove = 60;
        break;
      default:
        cellsToRemove = 50;
    }

    const positions = [];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        positions.push([i, j]);
      }
    }
    
    this.shuffleArray(positions);
    
    let removed = 0;
    for (let i = 0; i < positions.length && removed < cellsToRemove; i++) {
      const [row, col] = positions[i];
      const backup = this.board[row][col];
      
      this.board[row][col] = 0;
      
      // Si al quitar la celda hay más de una solución, la restauramos
      if (this.countSolutions(this.board.map(r => [...r])) !== 1) {
        this.board[row][col] = backup;
      } else {
        removed++;
      }
    }
  }

  countSolutions(board, limit = 2) {
    let solutions = 0;

    const solve = (b) => {
      if (solutions >= limit) return;

      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (b[row][col] === 0) {
            for (let num = 1; num <= 9; num++) {
              if (this.isValid(b, row, col, num)) {
                b[row][col] = num;
                solve(b);
                b[row][col] = 0;
                
                if (solutions >= limit) return;
              }
            }
            return;
          }
        }
      }
      solutions++;
    };

    solve(board);
    return solutions;
  }

  setCell(row, col, value) {
    if (this.initialBoard[row][col] !== 0) {
      return false;
    }
    
    if (value !== 0 && !this.isValidMove(row, col, value)) {
      return 'error';
    }
    
    this.board[row][col] = value;
    return true;
  }

  isValidMove(row, col, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (x !== col && this.board[row][x] === num) return false;
    }
    
    // Check column
    for (let x = 0; x < 9; x++) {
      if (x !== row && this.board[x][col] === num) return false;
    }
    
    // Check 3x3 box
    const startRow = row - row % 3;
    const startCol = col - col % 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const r = i + startRow;
        const c = j + startCol;
        if ((r !== row || c !== col) && this.board[r][c] === num) return false;
      }
    }
    
    return true;
  }

  isComplete() {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (this.board[i][j] === 0 || this.board[i][j] !== this.solution[i][j]) {
          return false;
        }
      }
    }
    return true;
  }

  getHint(row, col) {
    if (this.initialBoard[row][col] !== 0) {
      return null;
    }
    return this.solution[row][col];
  }

  reset() {
    this.board = this.initialBoard.map(row => [...row]);
  }
}
