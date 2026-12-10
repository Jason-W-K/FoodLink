import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import donationRoutes from './routes/donation.routes.js';
import donationRequestRoutes from './routes/donationRequest.routes.js';
import volunteerAssignmentRoutes from './routes/volunteerAssignment.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

const allowedOrigins = new Set([
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174'
].filter(Boolean));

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

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', service: 'FoodLink API' })
);

app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/donation-requests', donationRequestRoutes);
app.use('/api/volunteer-assignments', volunteerAssignmentRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) =>
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  })
);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
});

export default app;
