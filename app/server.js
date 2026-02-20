require('dotenv').config();
const fastify = require('fastify')({
  logger: true
});

const pool = require('./db');

// Register Routes
fastify.register(require('./routes/exports'));
fastify.register(require('./routes/health'));

// Graceful shutdown
process.on('SIGINT', async () => {
  await pool.end();
  process.exit(0);
});

// Start server
const start = async () => {
  try {
    await fastify.listen({
      port: process.env.API_PORT || 8080,
      host: '0.0.0.0'
    });

    console.log(`Server running on port ${process.env.API_PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();