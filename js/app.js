const app = {
  sudoku: new Sudoku(),
  timer: new Timer(),
  selectedCell: null,
  moveHistory: [],
  currentDifficulty: 'medium',
  isDarkTheme: false,
  errorCount: 0,
  maxErrors: 3,
  gameOver: false,
  stats: null,
  statsCountdown: null,
  searchNumber: null,

  init() {
    this.stats = Storage.loadStats();
    this.loadTheme();
    this.setupEventListeners();
    this.setupTimer();
    this.loadGameOrStartNew();
    this.registerServiceWorker();
    this.updateIcons();
  },

  updateIcons() {
    if (window.lucide) {
      lucide.createIcons();
    }
  },

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then(registration => {
          console.log('ServiceWorker registered:', registration);
        })
        .catch(error => {
          console.log('ServiceWorker registration failed:', error);
        });
    }
  },

  setupTimer() {
    this.timer.onTick = (time) => {
      document.getElementById('timer').textContent = time;
    };
  },

  setupEventListeners() {
    // Difficulty buttons
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.setDifficulty(e.target.dataset.difficulty);
      });
    });

    // Control buttons
    document.getElementById('new-game').addEventListener('click', () => this.newGame());
    document.getElementById('undo').addEventListener('click', () => this.undo());
    document.getElementById('hint').addEventListener('click', () => this.getHint());
    document.getElementById('reset').addEventListener('click', () => this.resetGame());
    document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());
    document.getElementById('stats-btn').addEventListener('click', () => this.showStatsModal());

    // Number pad
    document.querySelectorAll('.num-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const value = e.currentTarget.dataset.value;
        this.handleNumberInput(value === '0' ? 0 : parseInt(value));
      });
    });

    // Top number items (for search/highlight)
    document.querySelectorAll('.number-item').forEach(item => {
      item.style.cursor = 'pointer';
      item.addEventListener('click', (e) => {
        const num = parseInt(item.dataset.number);
        this.toggleSearchNumber(num);
      });
    });

    // Keyboard input
    document.addEventListener('keydown', (e) => {
      if (this.gameOver) return;
      if (e.key >= '1' && e.key <= '9') {
        this.handleNumberInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        this.handleNumberInput(0);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        this.moveSelection(e.key);
      }
    });

    // Modal buttons
    const modalNew = document.getElementById('modal-new-game');
    if (modalNew) modalNew.addEventListener('click', () => {
      this.closeModal();
      this.newGame();
    });

    const modalStatsLink = document.getElementById('modal-stats-link');
    if (modalStatsLink) modalStatsLink.addEventListener('click', () => {
      this.closeModal();
      this.showStatsModal();
    });

    const loseNew = document.getElementById('lose-new-game');
    if (loseNew) loseNew.addEventListener('click', () => {
      this.closeLoseModal();
      this.newGame();
    });

    // Cerrar modales al hacer click fuera
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          if (modal.id === 'modal') this.closeModal();
          if (modal.id === 'lose-modal') this.closeLoseModal();
          if (modal.id === 'stats-modal') this.closeStatsModal();
        }
      });
    });
  },

  setDifficulty(difficulty) {
    this.currentDifficulty = difficulty;
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
    });
    const display = document.getElementById('difficulty-display');
    if (display) {
      display.textContent = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    }
  },

  newGame() {
    this.sudoku.generate(this.currentDifficulty);
    this.moveHistory = [];
    this.selectedCell = null;
    this.errorCount = 0;
    this.gameOver = false;
    this.timer.reset();
    this.timer.start();
    this.renderBoard();
    this.updateErrorDisplay();
    this.updateProgressBar();
    this.updateNumberStatus();
    this.saveGame();
  },

  renderBoard() {
    const board = document.getElementById('sudoku-board');
    if (!board) return;
    board.innerHTML = '';

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = row;
        cell.dataset.col = col;

        const value = this.sudoku.board[row][col];
        if (value !== 0) {
          cell.textContent = value;
          if (this.sudoku.initialBoard[row][col] !== 0) {
            cell.classList.add('fixed');
          }
        }

        cell.addEventListener('click', () => this.selectCell(row, col));
        board.appendChild(cell);
      }
    }

    this.updateCellStyles();
    this.updateNumberStatus();
  },

  selectCell(row, col) {
    if (this.gameOver) return;
    this.selectedCell = { row, col };
    this.updateCellStyles();
  },

  updateCellStyles() {
    const selectedValue = this.selectedCell ?
      this.sudoku.board[this.selectedCell.row][this.selectedCell.col] : 0;

    document.querySelectorAll('.cell').forEach(cell => {
      cell.classList.remove('selected', 'same-number', 'row-highlight', 'col-highlight');
      const row = parseInt(cell.dataset.row);
      const col = parseInt(cell.dataset.col);
      const cellValue = this.sudoku.board[row][col];

      if (this.selectedCell) {
        if (row === this.selectedCell.row && col === this.selectedCell.col) {
          cell.classList.add('selected');
        }
        if (selectedValue !== 0 && cellValue === selectedValue) {
          cell.classList.add('same-number');
        }
        if (row === this.selectedCell.row) {
          cell.classList.add('row-highlight');
        }
        if (col === this.selectedCell.col) {
          cell.classList.add('col-highlight');
        }
      }

      if (this.searchNumber !== null && cellValue === this.searchNumber) {
        cell.classList.add('same-number');
      }
    });

    document.querySelectorAll('.number-item').forEach(item => {
      const num = parseInt(item.dataset.number);
      item.classList.toggle('searching', num === this.searchNumber);
    });
  },

  toggleSearchNumber(num) {
    if (this.searchNumber === num) {
      this.searchNumber = null;
    } else {
      this.searchNumber = num;
      this.selectedCell = null;
    }
    this.updateCellStyles();
  },

  updateNumberStatus() {
    const counts = {};
    for (let i = 1; i <= 9; i++) counts[i] = 0;

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const value = this.sudoku.board[row][col];
        if (value !== 0) counts[value]++;
      }
    }

    for (let i = 1; i <= 9; i++) {
      const topItem = document.querySelector(`.number-item[data-number="${i}"]`);
      if (topItem) topItem.classList.toggle('completed', counts[i] === 9);

      const dotsContainer = document.querySelector(`.progress-dots[data-number="${i}"]`);
      if (dotsContainer) {
        dotsContainer.innerHTML = '';
        for (let d = 0; d < 9; d++) {
          const dot = document.createElement('div');
          dot.className = `progress-dot ${d < counts[i] ? 'filled' : ''}`;
          dotsContainer.appendChild(dot);
        }
      }
    }
  },

  handleNumberInput(value) {
    if (!this.selectedCell || this.gameOver) return;
    const { row, col } = this.selectedCell;
    if (this.sudoku.initialBoard[row][col] !== 0) return;

    // Validación: ¿es un movimiento válido según las reglas del Sudoku?
    if (value !== 0 && !this.sudoku.isValidMove(row, col, value)) {
      this.handleError();
      this.showError(row, col);
      return;
    }

    this.moveHistory.push({
      row, col,
      oldValue: this.sudoku.board[row][col],
      newValue: value
    });

    this.sudoku.setCell(row, col, value);
    this.renderBoard();
    this.updateProgressBar();
    this.selectCell(row, col);
    this.saveGame();
    this.checkAndAutocomplete();

    if (this.sudoku.isComplete()) {
      this.timer.stop();
      this.handleWin();
    }
  },

  handleError() {
    this.errorCount++;
    this.updateErrorDisplay();
    if (this.errorCount >= this.maxErrors) {
      this.gameOver = true;
      this.timer.stop();
      this.handleLoss();
    }
  },

  updateErrorDisplay() {
    const countEl = document.getElementById('error-count');
    if (countEl) countEl.textContent = this.errorCount;
    const heartsEl = document.getElementById('hearts');
    if (heartsEl) {
      heartsEl.textContent = '❤️'.repeat(Math.max(0, this.maxErrors - this.errorCount)) +
        '🖤'.repeat(this.errorCount);
    }
  },

  updateProgressBar() {
    let totalEmpty = 0;
    let correctlyFilled = 0;

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const initialValue = this.sudoku.initialBoard[row][col];
        const currentValue = this.sudoku.board[row][col];
        const solutionValue = this.sudoku.solution[row][col];

        if (initialValue === 0) {
          totalEmpty++;
          if (currentValue === solutionValue) correctlyFilled++;
        }
      }
    }

    const percentage = totalEmpty === 0 ? 100 : Math.round((correctlyFilled / totalEmpty) * 100);
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) progressBar.style.height = `${percentage}%`;
  },

  checkAndAutocomplete() {
    let changed = false;
    const s = this.sudoku;

    // Para cada número del 1 al 9, verificar si solo puede ir en una celda vacía
    for (let num = 1; num <= 9; num++) {
      let possibleCells = [];

      // Buscar todas las celdas vacías donde este número podría ir
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (s.board[row][col] === 0 && s.isValidMove(row, col, num)) {
            possibleCells.push({ row, col });
          }
        }
      }

      // Si solo hay una celda posible para este número, colocarlo ahí
      if (possibleCells.length === 1) {
        const { row, col } = possibleCells[0];
        s.setCell(row, col, num);
        this.showAutofillAnimation(row, col);
        changed = true;
      }
    }

    if (changed) {
      this.renderBoard();
      this.updateProgressBar();
      // Pequeño delay para evitar solapamiento de animaciones
      setTimeout(() => this.checkAndAutocomplete(), 300);
    }
  },

  showAutofillAnimation(row, col) {
    setTimeout(() => {
      const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
      if (cell) {
        cell.classList.add('autofill');
        setTimeout(() => cell.classList.remove('autofill'), 1000);
      }
    }, 100);
  },

  showError(row, col) {
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    if (cell) {
      cell.classList.add('error');
      setTimeout(() => cell.classList.remove('error'), 500);
    }
  },

  moveSelection(direction) {
    if (!this.selectedCell || this.gameOver) {
      if (!this.gameOver) this.selectCell(0, 0);
      return;
    }
    let { row, col } = this.selectedCell;
    switch (direction) {
      case 'ArrowUp': row = Math.max(0, row - 1); break;
      case 'ArrowDown': row = Math.min(8, row + 1); break;
      case 'ArrowLeft': col = Math.max(0, col - 1); break;
      case 'ArrowRight': col = Math.min(8, col + 1); break;
    }
    this.selectCell(row, col);
  },

  undo() {
    if (this.moveHistory.length === 0 || this.gameOver) return;
    const lastMove = this.moveHistory.pop();
    this.sudoku.setCell(lastMove.row, lastMove.col, lastMove.oldValue);
    this.renderBoard();
    this.selectCell(lastMove.row, lastMove.col);
    this.saveGame();
  },

  getHint() {
    if (this.gameOver) return;
    if (!this.selectedCell) {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (this.sudoku.board[row][col] === 0) {
            this.selectCell(row, col);
            break;
          }
        }
        if (this.selectedCell) break;
      }
    }
    if (this.selectedCell) {
      const { row, col } = this.selectedCell;
      const hint = this.sudoku.getHint(row, col);
      if (hint !== null) this.handleNumberInput(hint);
    }
  },

  resetGame() {
    this.sudoku.reset();
    this.moveHistory = [];
    this.errorCount = 0;
    this.gameOver = false;
    this.timer.reset();
    this.timer.start();
    this.renderBoard();
    this.updateErrorDisplay();
    this.saveGame();
  },

  handleWin() {
    const s = this.stats[this.currentDifficulty];
    s.won++;

    // Calcular si es el mejor tiempo (convertir ms a s)
    const currentTimeSeconds = Math.floor(this.timer.getElapsedTime() / 1000);
    const bestTimeStr = s.bestTime;

    let isNewBest = false;
    if (!bestTimeStr) {
      isNewBest = true;
    } else {
      const [minutes, seconds] = bestTimeStr.split(':').map(Number);
      const bestTimeTotalSeconds = minutes * 60 + seconds;
      if (currentTimeSeconds < bestTimeTotalSeconds) isNewBest = true;
    }

    if (isNewBest) s.bestTime = this.timer.getFormattedTime();

    Storage.saveStats(this.stats);
    this.showWinModal();

    let countdown = 5;
    const countdownEl = document.getElementById('stats-countdown');
    if (countdownEl) countdownEl.textContent = countdown;

    this.statsCountdown = setInterval(() => {
      countdown--;
      if (countdownEl) countdownEl.textContent = countdown;
      if (countdown <= 0) {
        clearInterval(this.statsCountdown);
        this.closeModal();
        setTimeout(() => this.showStatsModal(), 300);
      }
    }, 1000);
  },

  handleLoss() {
    this.stats[this.currentDifficulty].lost++;
    Storage.saveStats(this.stats);
    this.showLoseModal();
  },

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    Storage.saveTheme(newTheme);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${newTheme === 'dark' ? 'sun' : 'moon'}"></i>`;
      this.updateIcons();
    }
  },

  loadTheme() {
    const savedTheme = Storage.loadTheme() || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${savedTheme === 'dark' ? 'sun' : 'moon'}"></i>`;
      this.updateIcons();
    }
  },

  saveGame() {
    const gameState = {
      board: this.sudoku.board,
      initialBoard: this.sudoku.initialBoard,
      solution: this.sudoku.solution,
      difficulty: this.currentDifficulty,
      elapsedTime: this.timer.getElapsedTime(),
      moveHistory: this.moveHistory,
      errorCount: this.errorCount,
      gameOver: this.gameOver
    };
    Storage.saveGame(gameState);
  },

  loadGameOrStartNew() {
    try {
      const savedGame = Storage.loadGame();
      if (savedGame && savedGame.board && savedGame.solution && savedGame.initialBoard) {
        this.sudoku.board = savedGame.board;
        this.sudoku.initialBoard = savedGame.initialBoard;
        this.sudoku.solution = savedGame.solution;
        this.currentDifficulty = savedGame.difficulty || 'medium';
        this.moveHistory = savedGame.moveHistory || [];
        this.errorCount = savedGame.errorCount || 0;
        this.gameOver = savedGame.gameOver || false;
        this.timer.setElapsedTime(savedGame.elapsedTime || 0);
        if (!this.gameOver) this.timer.start();
        this.renderBoard();
        this.updateErrorDisplay();
        this.updateProgressBar();
      } else {
        this.newGame();
      }
    } catch (e) {
      console.error('Error loading game:', e);
      this.newGame();
    }
  },

  showWinModal() {
    const modal = document.getElementById('modal');
    if (modal) {
      const time = this.timer.getFormattedTime();
      const timeEl = document.getElementById('modal-time');
      if (timeEl) timeEl.textContent = time;

      const errorsEl = document.getElementById('modal-errors');
      if (errorsEl) {
        errorsEl.textContent = `${this.errorCount}/${this.maxErrors}`;
      }

      modal.style.display = 'flex';
      setTimeout(() => modal.classList.add('show'), 10);
    }
    Storage.clearGame();
  },

  closeModal() {
    const modal = document.getElementById('modal');
    if (modal) {
      modal.classList.remove('show');
      if (this.statsCountdown) {
        clearInterval(this.statsCountdown);
        this.statsCountdown = null;
      }
      setTimeout(() => modal.style.display = 'none', 300);
    }
  },

  showLoseModal() {
    const modal = document.getElementById('lose-modal');
    if (modal) {
      modal.style.display = 'flex';
      setTimeout(() => modal.classList.add('show'), 10);
    }
    Storage.clearGame();
  },

  closeLoseModal() {
    const modal = document.getElementById('lose-modal');
    if (modal) {
      modal.classList.remove('show');
      setTimeout(() => modal.style.display = 'none', 300);
    }
  },

  showStatsModal() {
    const s = this.stats;
    const difficulties = ['easy', 'medium', 'hard'];
    let totalWon = 0;
    let totalLost = 0;

    difficulties.forEach(diff => {
      const won = s[diff].won;
      const lost = s[diff].lost;
      const total = won + lost;
      const winRate = total > 0 ? Math.round((won / total) * 100) : 0;
      totalWon += won;
      totalLost += lost;

      const wonEl = document.getElementById(`stats-${diff}-won`);
      if (wonEl) wonEl.textContent = `${won} Victorias`;

      const lostEl = document.getElementById(`stats-${diff}-lost`);
      if (lostEl) lostEl.textContent = `${lost} Derrotas`;

      const rateEl = document.getElementById(`stats-${diff}-rate`);
      if (rateEl) rateEl.textContent = `${winRate}% Win Rate`;

      const barEl = document.getElementById(`stats-${diff}-bar`);
      if (barEl) barEl.style.width = `${winRate}%`;

      const bestTimeStr = s[diff].bestTime || '--:--';
      const bestTimeEl = document.getElementById(`best-${diff}-time`);
      if (bestTimeEl) bestTimeEl.textContent = bestTimeStr;
    });

    const totalWonEl = document.getElementById('stats-total-won');
    if (totalWonEl) totalWonEl.textContent = totalWon;

    const totalLostEl = document.getElementById('stats-total-lost');
    if (totalLostEl) totalLostEl.textContent = totalLost;

    const modal = document.getElementById('stats-modal');
    if (modal) {
      modal.style.display = 'flex';
      setTimeout(() => {
        modal.classList.add('show');
        this.updateIcons();
      }, 10);
    }
  },

  closeStatsModal() {
    const modal = document.getElementById('stats-modal');
    if (modal) {
      modal.classList.remove('show');
      setTimeout(() => modal.style.display = 'none', 300);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
