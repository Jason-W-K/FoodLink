
import { Router } from 'express';

import {
  listDonations,
  listMyDonations,
  createDonation,
  confirmDonationCollection
} from '../controllers/donation.controller.js';

import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Public: browse available food donations.
router.get('/', listDonations);

// Private: retrieve donations belonging to the signed-in donor.
router.get('/mine', requireAuth, listMyDonations);

// Private: create a new food donation.
router.post('/', requireAuth, createDonation);
// Private: confirm food collection or handover.
router.patch('/:donationId/confirm-collection', requireAuth, confirmDonationCollection);

export default router;
