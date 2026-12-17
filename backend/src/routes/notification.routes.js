
import express from 'express';

import { requireAuth } from '../middleware/auth.js';

import {
  listMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../controllers/notificationController.js';

const router = express.Router();

// All notification routes require authentication.
router.use(requireAuth);

// GET /api/notifications
router.get('/', listMyNotifications);

// PATCH /api/notifications/read-all
router.patch('/read-all', markAllNotificationsAsRead);

// PATCH /api/notifications/:notificationId/read
router.patch('/:notificationId/read', markNotificationAsRead);

export default router;
