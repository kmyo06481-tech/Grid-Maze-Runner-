
document.addEventListener('DOMContentLoaded', () => {
  // Display today's date
  const dateElement = document.getElementById('current-date');

  if (dateElement) {
    const today = new Date();

    dateElement.textContent = today.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  const modeButtons = document.querySelectorAll('.mode-option');
  const navLinks = document.querySelectorAll('.nav-link');
  // Current Game Mode
window.currentGameMode = 'daily';
window.dailyChallengeCompleted = false;

  // Synchronize Game Mode and Navigation
  function syncSelection(selectedMode) {
    const isDaily = selectedMode === 'daily';

    modeButtons.forEach((button, index) => {
      button.classList.toggle(
        'selected',
        index === (isDaily ? 0 : 1)
      );
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') ===
        (isDaily ? '#daily' : '#practice');

      link.classList.toggle('active', isActive);
    });
  }
    window.syncGameMode = syncSelection;

  // Game Mode Selection
  modeButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      const selectedMode = index === 0 ? 'daily' : 'practice';

      window.currentGameMode = selectedMode;

syncSelection(selectedMode);

console.log(`Selected game mode: ${selectedMode}`);
    });
  });
    // Prevent access to completed Daily Challenge from Header
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const isDailyLink = link.getAttribute('href') === '#daily';

    if (isDailyLink && window.dailyChallengeCompleted) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return false;
    }
  });
});

  // Load Dashboard Statistics
  window.loadGameStatistics = async function () {
    try {
      const response = await fetch('/api/game-results/statistics', {
        credentials: 'same-origin'
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      if (!data.success) {
        return;
      }

      const stats = data.statistics;
      window.dailyChallengeCompleted = stats.daily_completed_today === true;
      const dailyButton = document.querySelectorAll('.mode-option')[0];

if (dailyButton) {
  const dailyDescription = dailyButton.querySelector('.mode-copy small');

  if (stats.daily_completed_today) {
    dailyButton.disabled = true;
    dailyButton.classList.add('completed');

    if (dailyDescription) {
      dailyDescription.textContent = 'Completed Today';
    }
  } else {
    dailyButton.disabled = false;
    dailyButton.classList.remove('completed');

    if (dailyDescription) {
      dailyDescription.textContent = 'One shared maze for everyone';
    }
  }
}

      const gamesElement = document.getElementById('games-completed-value');
      const movesElement = document.getElementById('best-moves-value');
      const timeElement = document.getElementById('best-time-value');
      const streakElement = document.getElementById('current-streak-value');

      if (gamesElement) {
        gamesElement.textContent = stats.games_completed;
        if (streakElement) {
  streakElement.textContent = `${stats.current_streak} days`;
}
      }

      if (movesElement) {
        movesElement.textContent =
          stats.best_moves === null ? '—' : stats.best_moves;
      }

      if (timeElement) {
        if (stats.best_time === null) {
          timeElement.textContent = '—';
        } else {
          const minutes = Math.floor(stats.best_time / 60);
          const seconds = String(stats.best_time % 60).padStart(2, '0');

          timeElement.textContent = `${minutes}:${seconds}`;
        }
      }

    } catch (error) {
      console.error('Dashboard statistics error:', error);
    }
  };

  window.loadGameStatistics();
    // Load Recent Game History
  window.loadGameHistory = async function () {
    try {
      const response = await fetch('/api/game-results/history', {
        credentials: 'same-origin'
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      if (!data.success) {
        return;
      }

      const historyElement = document.getElementById('game-history-list');

      if (!historyElement) {
        return;
      }

      if (data.history.length === 0) {
        historyElement.textContent = 'No games played yet.';
        return;
      }

      historyElement.replaceChildren();

      data.history.slice(0, 5).forEach((game) => {
        const item = document.createElement('div');
        item.className = `history-item ${game.game_mode}`;

        const details = document.createElement('div');
        details.className = 'history-details';

        const mode = document.createElement('strong');
        mode.textContent = game.game_mode === 'daily'
          ? 'Daily Challenge'
          : 'Practice Mode';

        const date = document.createElement('small');
        date.textContent = new Date(game.played_at).toLocaleString();

        details.append(mode, date);

        const result = document.createElement('div');
        result.className = 'history-result';

        const moves = document.createElement('strong');
        moves.textContent = `${game.moves} moves`;

        const time = document.createElement('small');
        const minutes = Math.floor(game.duration_seconds / 60);
        const seconds = String(game.duration_seconds % 60).padStart(2, '0');

        time.textContent = `${minutes}:${seconds}`;

        result.append(moves, time);
        item.append(details, result);

        historyElement.appendChild(item);
      });

    } catch (error) {
      console.error('Game history error:', error);
    }
  };

  window.loadGameHistory();


  console.log('Grid Maze Runner UI initialized successfully.');
});
