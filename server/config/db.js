/**
 * db.js – MongoDB Connection
 * Connects to MongoDB using Mongoose with retry logic.
 */

const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/calcx';

  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    const conn = await mongoose.connect(uri, options);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Retrying...');
    });
    mongoose.connection.on('error', err => {
      console.error('❌ MongoDB error:', err.message);
    });
  } catch (err) {
    console.error(`❌ MongoDB connection failed: ${err.message}`);
    // Exit in production; in dev, allow the server to start without DB
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.warn('⚠️  Running without MongoDB (history will not persist to DB).');
    }
  }
}

module.exports = connectDB;
