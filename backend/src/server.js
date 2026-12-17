
import 'dotenv/config';

import http from 'http';
import mongoose from 'mongoose';

import app from './app.js';
import connectDB from './config/db.js';
import { initializeSocket, closeSocket } from './socket.js';

import {
  startDonationExpiryJob,
  stopDonationExpiryJob
} from './services/donationExpiry.service.js';


const PORT = process.env.PORT || 5000;
// Validate authentication configuration before starting.
if (
  !process.env.JWT_SECRET ||
  Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32
) {
  console.error(
    'Startup blocked: JWT_SECRET must contain at least 32 bytes.'
  );

  process.exit(1);
}

const httpServer = http.createServer(app);

initializeSocket(httpServer);

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down FoodLink...`);

  const forceExit = setTimeout(() => {
    console.error('Shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10000);

  forceExit.unref();

  try {
  stopDonationExpiryJob();

  await closeSocket();

    if (httpServer.listening) {
      await new Promise((resolve, reject) => {
        httpServer.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await mongoose.disconnect();

    console.log('FoodLink shut down gracefully.');
    process.exitCode = 0;
  } catch (error) {
    console.error('Shutdown error:', error.message);
    process.exitCode = 1;
  } finally {
    clearTimeout(forceExit);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

connectDB()
  .then(() => {
    startDonationExpiryJob();

    httpServer.listen(PORT, () => {
      console.log(`FoodLink API running on port ${PORT}`);
      console.log('FoodLink Real-Time Engine is ready');
    });
  })
  .catch((error) => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });
