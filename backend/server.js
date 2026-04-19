const path = require('path');
const dotenv = require('dotenv');

// Load .env before any other require so process.env is fully populated
dotenv.config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// ── Global crash guards ──────────────────────────────────────────────────────
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message, err.stack);
});
process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Rejection:', reason);
});

connectDB();

const app = express();

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((o) => o.trim())
  : true; // allow all origins in local dev when FRONTEND_URL is not set

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // handle all preflight requests
app.use(express.json());

// Routes
app.use('/api/auth',         require('./routes/authRoutes'));
app.use('/api/users',        require('./routes/userRoutes'));
app.use('/api/doctors',      require('./routes/doctorRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/admin',        require('./routes/adminRoutes'));
app.use('/api/contact',      require('./routes/contactRoutes'));
app.use('/api/health',       require('./routes/healthRoutes'));

// Serve React frontend in production (Render single-service deployment)
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendDist));
  // Catch-all: let React Router handle client-side routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} else {
  // 404 for API routes only in dev (frontend is served by Vite)
  app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));
}

// Global error handler
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

// Export app for Vercel serverless (api/index.js requires this)
module.exports = app;

// Only start the HTTP server when run directly (local dev / nodemon)
if (require.main === module) {
  const PORT = parseInt(process.env.PORT, 10) || 5000;

  const startServer = (port) => {
    const server = app.listen(port, () =>
      console.log(`✅ Backend running on http://localhost:${port}`)
    );

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        const nextPort = parseInt(port, 10) + 1;
        console.warn(`⚠️  Port ${port} is already in use — trying port ${nextPort}...`);
        startServer(nextPort);
      } else {
        console.error('❌ Server error:', err.message);
        process.exit(1);
      }
    });

    const shutdown = (signal) => {
      console.log(`\n🛑 ${signal} received — closing server...`);
      server.close(() => {
        console.log('✅ Server closed. Exiting.');
        process.exit(0);
      });
      setTimeout(() => process.exit(0), 3000).unref();
    };

    process.once('SIGTERM', () => shutdown('SIGTERM'));
    process.once('SIGINT',  () => shutdown('SIGINT'));
  };

  startServer(PORT);
}
