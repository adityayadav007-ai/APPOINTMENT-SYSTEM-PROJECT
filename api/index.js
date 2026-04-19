const path = require('path');

// Load .env only in local development; Vercel injects env vars directly in production
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: path.resolve(__dirname, '../backend/.env') });
}

// Export the Express app as a Vercel serverless function
module.exports = require('../backend/server');
