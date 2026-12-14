require('dotenv').config();
const app = require('./app');
const pool = require('./config/database');

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set and contain at least 32 characters');
  }
  await pool.query('SELECT 1');
  const port = Number(process.env.PORT || 5000);
  const server = app.listen(port, () => console.log(`API listening at http://localhost:${port}`));
  const shutdown = async () => {
    server.close(async () => { await pool.end(); process.exit(0); });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
