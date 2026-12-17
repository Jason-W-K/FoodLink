
import { Router } from 'express';

import {
  register,
  login,
  getMe,
  updateProfile
} from '../controllers/auth.controller.js';

import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from 'express-rate-limit';

const router = Router();

// Protect login and registration against repeated attempts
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

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

// Authenticated user routes
router.get('/me', requireAuth, getMe);
router.patch('/profile', requireAuth, updateProfile);

export default router;
