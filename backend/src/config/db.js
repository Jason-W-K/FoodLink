
import mongoose from 'mongoose';

export default async function connectDB() {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error(
      'MONGODB_URI is missing. Configure it in your environment variables.'
    );
  }

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000
    });

    console.log('MongoDB connected successfully');
    console.log(`Database: ${mongoose.connection.name}`);

    mongoose.connection.on('disconnected', () => {
      console.error('MongoDB connection lost');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB connection restored');
    });

    mongoose.connection.on('error', (error) => {
      console.error('MongoDB connection error:', error.message);
    });

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
}
