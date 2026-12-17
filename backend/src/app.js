
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

import authRoutes from './routes/auth.routes.js';
import donationRoutes from './routes/donation.routes.js';
import donationRequestRoutes from './routes/donationRequest.routes.js';
import volunteerAssignmentRoutes from './routes/volunteerAssignment.routes.js';
import adminRoutes from './routes/admin.routes.js';
import notificationRoutes from './routes/notification.routes.js';

const app = express();

// Security headers
app.use(helmet());

// Allowed frontend origins
const allowedOrigins = new Set([
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174'
].filter(Boolean));

// CORS configuration
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error(`Origin ${origin} is not allowed by CORS`)
    );
  }
}));

// Limit incoming JSON payload size
app.use(express.json({ limit: '1mb' }));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests. Please try again later.'
  }
});

// Stricter authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many authentication attempts. Please try again later.'
  }
});

// Health check
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', service: 'FoodLink API' })
);

// Apply general API protection
app.use('/api', apiLimiter);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/donation-requests', donationRequestRoutes);
app.use('/api/volunteer-assignments', volunteerAssignmentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 handler
app.use((req, res) =>
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  })
);


// Global error handler
app.use((err, req, res, _next) => {
  console.error('FoodLink API Error:', {
    message: err.message,
    method: req.method,
    path: req.originalUrl,
    timestamp: new Date().toISOString()
  });

  if (res.headersSent) {
    return;
  }

  const statusCode = Number.isInteger(err.status) &&
    err.status >= 400 &&
    err.status < 500
      ? err.status
      : 500;

  const isProduction = process.env.NODE_ENV === 'production';

  const message = statusCode === 500 && isProduction
    ? 'An unexpected server error occurred. Please try again later.'
    : err.message || 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message
  });
});

export default app;
