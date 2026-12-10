
import express from 'express';

import {
  createDonationRequest,
  listMyDonationRequests,
  listIncomingDonationRequests,
  reviewDonationRequest,
  cancelDonationRequest
} from '../controllers/donationRequest.controller.js';

import {
  requireAuth,
  allowRoles
} from '../middleware/auth.js';

const router = express.Router();

// Recipient: request a food donation
router.post(
  '/',
  requireAuth,
  allowRoles('recipient'),
  createDonationRequest
);

// Recipient: view their requests
router.get(
  '/mine',
  requireAuth,
  allowRoles('recipient'),
  listMyDonationRequests
);

// Donor: view incoming requests
router.get(
  '/incoming',
  requireAuth,
  allowRoles('donor'),
  listIncomingDonationRequests
);

// Donor: approve or reject a request
router.patch(
  '/:requestId/review',
  requireAuth,
  allowRoles('donor'),
  reviewDonationRequest
);

// Recipient: cancel a pending request
router.patch(
  '/:requestId/cancel',
  requireAuth,
  allowRoles('recipient'),
  cancelDonationRequest
);

export default router;
