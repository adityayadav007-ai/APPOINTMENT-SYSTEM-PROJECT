const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState;
  // 0=disconnected 1=connected 2=connecting 3=disconnecting
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState] || 'unknown';
  const { host, port, name } = mongoose.connection;

  res.json({
    status: 'OK',
    message: 'API is healthy',
    database: {
      status: dbStatus,
      uri: `${host}:${port}/${name}`,
    },
    frontend: 'http://localhost:5173',
    backend: 'http://localhost:5000/api',
  });
});

module.exports = router;
