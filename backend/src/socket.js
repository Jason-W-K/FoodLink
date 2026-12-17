
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

const allowedOrigins = new Set([
  process.env.CLIENT_URL,
  ...(process.env.NODE_ENV !== 'production'
    ? ['http://localhost:5173', 'http://localhost:5174']
    : [])
].filter(Boolean));

let ioInstance = null;

export function initializeSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }

        return callback(
          new Error(`Origin ${origin} is not allowed by CORS`)
        );
      },
      methods: ['GET', 'POST']
    }
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      if (!decoded.id) {
        return next(new Error('Invalid authentication token'));
      }

      socket.user = {
        id: decoded.id,
        role: decoded.role
      };

      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);

    console.log(`FoodLink user connected: ${socket.user.id}`);

    socket.on('disconnect', () => {
      console.log(`FoodLink user disconnected: ${socket.user.id}`);
    });
  });

  return ioInstance;
}

export function getIO() {
  if (!ioInstance) {
    throw new Error('Socket.IO has not been initialized.');
  }

  return ioInstance;
}

// Gracefully close Socket.IO
export async function closeSocket() {
  if (!ioInstance) return;

  const io = ioInstance;
  ioInstance = null;

  await new Promise((resolve) => {
    io.close(resolve);
  });

  console.log('Socket.IO server closed');
}
