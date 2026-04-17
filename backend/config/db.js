const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/doctor-appointment';

const connectDB = async (retries = 5, delayMs = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(MONGO_URI);
      console.log(
        `✅ MongoDB connected: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`
      );
      return;
    } catch (err) {
      console.error(
        `❌ MongoDB connection attempt ${attempt}/${retries} failed: ${err.message}`
      );
      if (attempt < retries) {
        console.log(`⏳ Retrying in ${delayMs / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        console.error(
          '⚠️  Could not reach MongoDB after all retries. ' +
          'Server will continue running — DB-dependent routes will return errors ' +
          'until MongoDB becomes available.'
        );
      }
    }
  }
};

// Re-connect automatically when the connection drops after initial startup
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
  setTimeout(() => connectDB(3, 5000), 2000);
});

module.exports = connectDB;
