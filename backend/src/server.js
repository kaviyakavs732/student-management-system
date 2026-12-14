
require('dotenv').config();

const app = require('./app');
const pool = require('./config/database');

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set and contain at least 32 characters');
  }

  // Check database connection
  await pool.query('SELECT 1');
  console.log('Database connected successfully');

  // Start server
  const port = Number(process.env.PORT || 5000);

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`API listening on port ${port}`);
  });

  // Graceful shutdown
  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

// Display complete startup error
start().catch(err => {
  console.error('Startup failed:', err);
  process.exit(1);
});
