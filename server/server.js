// server/server.js
const http = require('http');
const dotenv = require('dotenv');

dotenv.config();

const { validateEnv } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    validateEnv();
    await connectDB();

    const server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (err) {
    console.error('Server startup failed:', err.message);
    process.exit(1);
  }
}

startServer();
