
document.addEventListener('DOMContentLoaded', () => {
  const gameContainer = document.getElementById('game-container');

  if (!gameContainer || typeof Phaser === 'undefined') {
    console.error('Phaser or game container not found.');
    return;
  }

  if (typeof MazeScene === 'undefined') {
    console.error('MazeScene not found.');
    return;
  }

  gameContainer.innerHTML = '';

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 600,
    height: 600,
    backgroundColor: '#0a1120',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [MazeScene]
  });

  window.mazeGame = game;

  let currentMode = 'daily';

  function restartGame(mode) {
    if (currentMode === mode) {
      return;
    }

    currentMode = mode;

    const overlay = document.getElementById('result-overlay');

    if (overlay) {
      overlay.hidden = true;
    }

    document.body.style.overflow = '';

    game.scene.start('MazeScene');

    console.log(`Game mode changed to: ${mode}`);
  }

  // Game Mode Selection
  const modeButtons = document.querySelectorAll('.mode-option');

  modeButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      const selectedMode = index === 0 ? 'daily' : 'practice';

      restartGame(selectedMode);
    });
  });

  // Play Again
  const playAgainButton = document.getElementById('play-again-button');

  if (playAgainButton) {
    playAgainButton.addEventListener('click', () => {
      const overlay = document.getElementById('result-overlay');

      if (overlay) {
        overlay.hidden = true;
      }

      document.body.style.overflow = '';

      game.scene.start('MazeScene');

      console.log('Maze restarted!');
    });
  }

  console.log('Grid Maze Runner game initialized.');
});
