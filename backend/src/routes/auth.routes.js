
import { Router } from 'express';

import {
  register,
  login,
  getMe,
  updateProfile
} from '../controllers/auth.controller.js';

import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);

// Retrieve the currently authenticated user's profile.
router.get('/me', requireAuth, getMe);
router.patch('/profile', requireAuth, updateProfile);

export default router;
