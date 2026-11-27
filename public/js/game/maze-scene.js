
class MazeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MazeScene' });

    this.cols = 15;
    this.rows = 15;
    this.tileSize = 36;
    this.moves = 0;
    this.maze = [];

    this.playerPosition = { x: 1, y: 1 };

    this.isCompleted = false;
    this.startTime = null;
    this.timerEvent = null;
  }

  create() {
    this.moves = 0;
    this.isCompleted = false;
    this.startTime = null;
    this.timerEvent = null;
    this.playerPosition = { x: 1, y: 1 };

    this.generateMaze();
    this.drawMaze();
    this.createPlayer();
    this.createControls();

    this.updateMoveCount();

    const timerElement = document.getElementById('timer');

    if (timerElement) {
      timerElement.textContent = '00:00';
    }
  }

 
generateMaze() {
  this.maze = Array.from(
    { length: this.rows },
    () => Array(this.cols).fill(1)
  );

  // Daily maze uses the same seed for all players
  let random = Math.random;

  if (window.currentGameMode !== 'practice') {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Yangon',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const dateParts = {};

    parts.forEach(part => {
      dateParts[part.type] = part.value;
    });

    const dateKey =
      `${dateParts.year}-${dateParts.month}-${dateParts.day}`;

    let seed = 2166136261;

    for (const char of dateKey) {
      seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
    }

    let state = seed >>> 0;

    random = () => {
      state += 0x6D2B79F5;

      let value = state;

      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(
        value ^ (value >>> 7),
        value | 61
      );

      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  const stack = [{ x: 1, y: 1 }];
  this.maze[1][1] = 0;

  const directions = [
    { x: 0, y: -2 },
    { x: 0, y: 2 },
    { x: -2, y: 0 },
    { x: 2, y: 0 }
  ];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];

    const neighbors = directions.filter(direction => {
      const nx = current.x + direction.x;
      const ny = current.y + direction.y;

      return (
        nx > 0 &&
        nx < this.cols - 1 &&
        ny > 0 &&
        ny < this.rows - 1 &&
        this.maze[ny][nx] === 1
      );
    });

    // Shuffle using the selected random generator
    for (let i = neighbors.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));

      [neighbors[i], neighbors[j]] =
        [neighbors[j], neighbors[i]];
    }

    if (neighbors.length === 0) {
      stack.pop();
      continue;
    }

    const direction = neighbors[0];

    const nx = current.x + direction.x;
    const ny = current.y + direction.y;

    this.maze[
      current.y + direction.y / 2
    ][
      current.x + direction.x / 2
    ] = 0;

    this.maze[ny][nx] = 0;

    stack.push({ x: nx, y: ny });
  }

  this.maze[13][13] = 0;
}


  drawMaze() {
    const graphics = this.add.graphics();

    const boardSize = this.cols * this.tileSize;

    const offsetX = (600 - boardSize) / 2;
    const offsetY = (600 - boardSize) / 2;

    this.offsetX = offsetX;
    this.offsetY = offsetY;

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const isWall = this.maze[y][x] === 1;

        graphics.fillStyle(
          isWall ? 0x263653 : 0x101c30,
          1
        );

        graphics.fillRoundedRect(
          offsetX + x * this.tileSize + 1,
          offsetY + y * this.tileSize + 1,
          this.tileSize - 2,
          this.tileSize - 2,
          5
        );
      }
    }

    // Start marker - Green Flag
const startX = offsetX + this.tileSize * 1.5;
const startY = offsetY + this.tileSize * 1.5;

graphics.fillStyle(0x34d399, 1);
graphics.fillRect(startX - 7, startY - 12, 3, 24);

graphics.fillTriangle(
  startX - 4, startY - 12,
  startX + 11, startY - 7,
  startX - 4, startY - 2
);

// Finish marker - Golden Trophy
this.add.text(
  offsetX + this.tileSize * 13.5,
  offsetY + this.tileSize * 13.5,
  '🏆',
  {
    fontSize: '23px',
    fontFamily: 'Arial'
  }
).setOrigin(0.5);
  }

  createPlayer() {
  this.player = this.add.text(
    this.offsetX + this.tileSize * 1.5,
    this.offsetY + this.tileSize * 1.5,
    '🧍',
    {
      fontSize: '27px',
      fontFamily: 'Arial'
    }
  );

  this.player.setOrigin(0.5);
}

  createControls() {
    if (!this.input.keyboard) {
      return;
    }

    this.input.keyboard.on('keydown', (event) => {
  // Prevent browser scrolling when using arrow keys
  if (event.key.startsWith('Arrow')) {
    event.preventDefault();
  }

  const key = event.key.toLowerCase();

      const directions = {
        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },

        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },

        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },

        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 }
      };

      if (directions[key]) {
        this.movePlayer(
          directions[key].x,
          directions[key].y
        );
      }
    });
  }

  movePlayer(dx, dy) {
    if (this.isCompleted) {
      return;
    }

    const nextX = this.playerPosition.x + dx;
    const nextY = this.playerPosition.y + dy;

    if (
      nextX < 0 ||
      nextX >= this.cols ||
      nextY < 0 ||
      nextY >= this.rows ||
      this.maze[nextY][nextX] === 1
    ) {
      return;
    }

    // Start timer on first successful move
    this.startTimer();

    this.playerPosition.x = nextX;
    this.playerPosition.y = nextY;

    this.moves++;

    this.updateMoveCount();

    this.player.setPosition(
      this.offsetX + (nextX + 0.5) * this.tileSize,
      this.offsetY + (nextY + 0.5) * this.tileSize
    );

    // Check exit
    if (nextX === 13 && nextY === 13) {
      this.completeMaze();
    }
  }

  startTimer() {
    if (this.startTime !== null) {
      return;
    }

    this.startTime = Date.now();

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.isCompleted) {
          return;
        }

        const elapsedSeconds = Math.floor(
          (Date.now() - this.startTime) / 1000
        );

        const minutes = String(
          Math.floor(elapsedSeconds / 60)
        ).padStart(2, '0');

        const seconds = String(
          elapsedSeconds % 60
        ).padStart(2, '0');

        const timerElement = document.getElementById('timer');

        if (timerElement) {
          timerElement.textContent = `${minutes}:${seconds}`;
        }
      }
    });
  }
 
async saveGameResult(durationSeconds) {
  try {
    const response = await fetch('/api/game-results', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        game_mode: window.currentGameMode || 'daily',
        moves: this.moves,
        duration_seconds: durationSeconds
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Game result save failed:', data.message);

      if (response.status === 409) {
        alert(data.message);
      }

      return false;
    }

    console.log('Game result saved successfully:', data);

    if (typeof window.loadGameStatistics === 'function') {
      window.loadGameStatistics();
    }

    if (typeof window.loadGameHistory === 'function') {
      window.loadGameHistory();
    }

    return true;

  } catch (error) {
    console.error('Game result save error:', error);
    return false;
  }
}


  

async completeMaze() {
  if (this.isCompleted) {
    return;
  }

  this.isCompleted = true;

  // Stop timer
  if (this.timerEvent) {
    this.timerEvent.remove(false);
    this.timerEvent = null;
  }

  // Calculate final completion time
  const elapsedSeconds = this.startTime === null
    ? 0
    : Math.floor((Date.now() - this.startTime) / 1000);

  const minutes = String(
    Math.floor(elapsedSeconds / 60)
  ).padStart(2, '0');

  const seconds = String(
    elapsedSeconds % 60
  ).padStart(2, '0');

  const finalTime = `${minutes}:${seconds}`;

  // Save result and wait for server response
  const saved = await this.saveGameResult(elapsedSeconds);

  // Do not show victory if saving failed
  if (!saved) {
    this.isCompleted = false;
    console.error('Maze result was not saved.');
    return;
  }

  // Update result statistics
  const movesElement = document.getElementById('result-moves');
  const timeElement = document.getElementById('result-time');
  const overlay = document.getElementById('result-overlay');

  if (movesElement) {
    movesElement.textContent = this.moves;
  }

  if (timeElement) {
    timeElement.textContent = finalTime;
  }

  // Show victory popup only after successful save
  if (overlay) {
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  console.log('Maze completed and result saved!');
}



  updateMoveCount() {
    const moveElement = document.getElementById('move-count');

    if (moveElement) {
      moveElement.textContent = this.moves;
    }
  }
}
