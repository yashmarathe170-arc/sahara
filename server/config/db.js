// config/db.js
// Connects to MongoDB. Uses mongodb-memory-server automatically if
// no local MongoDB is reachable — so the app works with zero setup.

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null; // holds the in-memory server instance

const connectDB = async () => {
  try {
    // Try the MONGO_URI from .env first (local or Atlas)
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/sahara';

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000, // fail fast if no local Mongo
    });

    console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
  } catch (primaryError) {
    // Local MongoDB not found — spin up an in-memory instance instead
    console.warn('⚠️  Local MongoDB not found. Starting in-memory MongoDB...');

    try {
      mongod = await MongoMemoryServer.create();
      const memUri = mongod.getUri();

      await mongoose.connect(memUri);
      console.log('✅ In-memory MongoDB started (data resets on restart)');
      console.log('   → Install MongoDB locally for persistent data.');
    } catch (fallbackError) {
      console.error('❌ Could not start any MongoDB:', fallbackError.message);
      process.exit(1);
    }
  }
};

// Gracefully stop the in-memory server on process exit
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  if (mongod) await mongod.stop();
  process.exit(0);
});

module.exports = connectDB;
