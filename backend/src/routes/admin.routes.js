
import { Router } from 'express';

import {
  listPendingVerifications,
  listVerificationHistory,
  reviewVerification
} from '../controllers/admin.controller.js';

import {
  requireAuth,
  allowRoles
} from '../middleware/auth.js';

const router = Router();

// Every admin endpoint requires authentication and an admin role.
router.use(requireAuth, allowRoles('admin'));

// View accounts awaiting verification.
router.get('/verifications/pending', listPendingVerifications);

// View previously reviewed applications.
router.get('/verifications/history', listVerificationHistory);

// Approve or reject an application.
router.patch('/verifications/:userId', reviewVerification);

export default router;
