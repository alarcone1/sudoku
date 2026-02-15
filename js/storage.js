const Storage = {
  saveGame: (gameState) => {
    try {
      localStorage.setItem('sudoku_game', JSON.stringify(gameState));
    } catch (e) {
      console.error('Error saving game:', e);
    }
  },

  loadGame: () => {
    try {
      const saved = localStorage.getItem('sudoku_game');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('Error loading game:', e);
      return null;
    }
  },

  clearGame: () => {
    try {
      localStorage.removeItem('sudoku_game');
    } catch (e) {
      console.error('Error clearing game:', e);
    }
  },

  saveTheme: (theme) => {
    try {
      localStorage.setItem('sudoku_theme', theme);
    } catch (e) {
      console.error('Error saving theme:', e);
    }
  },

  loadTheme: () => {
    try {
      return localStorage.getItem('sudoku_theme') || 'light';
    } catch (e) {
      console.error('Error loading theme:', e);
      return 'light';
    }
  },

  saveStats: (stats) => {
    try {
      localStorage.setItem('sudoku_stats', JSON.stringify(stats));
    } catch (e) {
      console.error('Error saving stats:', e);
    }
  },

  loadStats: () => {
    try {
      const saved = localStorage.getItem('sudoku_stats');
      if (saved) {
        const stats = JSON.parse(saved);
        // Asegurar que todos los campos existan
        ['easy', 'medium', 'hard'].forEach(diff => {
          if (!stats[diff]) stats[diff] = {};
          if (typeof stats[diff].won !== 'number') stats[diff].won = 0;
          if (typeof stats[diff].lost !== 'number') stats[diff].lost = 0;
          if (!stats[diff].bestTime) stats[diff].bestTime = null;
        });
        return stats;
      }
      return {
        easy: { won: 0, lost: 0, bestTime: null },
        medium: { won: 0, lost: 0, bestTime: null },
        hard: { won: 0, lost: 0, bestTime: null }
      };
    } catch (e) {
      console.error('Error loading stats:', e);
      return {
        easy: { won: 0, lost: 0, bestTime: null },
        medium: { won: 0, lost: 0, bestTime: null },
        hard: { won: 0, lost: 0, bestTime: null }
      };
    }
  }
};
