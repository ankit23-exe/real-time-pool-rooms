import mongoose from 'mongoose';

/**
 * Connect to MongoDB
 * @param {string} uri - MongoDB connection string
 * @returns {Promise<void>}
 */
const connectDB = async (uri) => {
  try {
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
};

export default connectDB;