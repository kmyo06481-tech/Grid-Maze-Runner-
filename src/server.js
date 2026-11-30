require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const pool = require('./database/db');
const authRoutes = require('./routes/authRoutes');
const gameResultsRoutes = require('./routes/gameResultsRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Security Headers
const helmet = require('helmet');
app.use(helmet({
  contentSecurityPolicy: false
}));
// Request Debugging
app.use((req, res, next) => {
  const logMessage = `INCOMING REQUEST: ${req.method} ${req.originalUrl}`;

    console.log(logMessage);

  require('fs').appendFileSync(
    'server-requests.log',
    logMessage + '\n'
  );

  res.on('finish', () => {
    const responseLog =
      `RESPONSE: ${req.method} ${req.originalUrl} - ${res.statusCode}`;

    console.log(responseLog);

    require('fs').appendFileSync(
      'server-requests.log',
      responseLog + '\n'
    );
  });

  next();
});

// Authentication Routes
app.use('/api/auth', authRoutes);
app.use('/api/game-results', gameResultsRoutes);
// Debug Routes
app.get('/api/debug/routes', (req, res) => {
  res.json({
    serverFile: __filename,
    cwd: process.cwd(),
    authRoutes: authRoutes.stack
      .filter(layer => layer.route)
      .map(layer => ({
        path: layer.route.path,
        methods: Object.keys(layer.route.methods)
      })),
    gameResultsRoutes: gameResultsRoutes.stack
      .filter(layer => layer.route)
      .map(layer => ({
        path: layer.route.path,
        methods: Object.keys(layer.route.methods)
      }))
  });
});
console.log('DEBUG ROUTE REGISTERED');

console.log('AUTH ROUTES MOUNTED:',
  authRoutes.stack.map(layer => layer.route?.path).filter(Boolean)
);

console.log('GAME RESULTS ROUTES MOUNTED:',
  gameResultsRoutes.stack.map(layer => ({
    path: layer.route?.path,
    methods: layer.route ? Object.keys(layer.route.methods) : []
  }))
);


// Serve frontend files
app.use(express.static(path.join(__dirname, '../public')));

// Health Check API
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT current_database() AS database'
    );

    res.json({
      success: true,
      message: 'Grid Maze Runner server is running',
      database: result.rows[0].database,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health check error:', error.message);

    res.status(503).json({
      success: false,
      message: 'Database connection failed'
    });
  }
});

// Start Server
async function startServer() {
  try {
    await pool.query('SELECT 1');

    console.log('Database connection established.');

    app.listen(PORT, () => {
      console.log('=================================');
      console.log('  GRID MAZE RUNNER SERVER');
      console.log('=================================');
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log('Database: Connected');
      console.log('=================================');
    });
  } catch (error) {
  console.error('Failed to connect to database:');
  console.error('Error code:', error.code);
  console.error('Error message:', error.message);
  console.error('Error stack:', error.stack);
  process.exit(1);
}
}

startServer();