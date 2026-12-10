
import express from 'express';

import {
  createVolunteerAssignment,
  listAvailableVolunteerAssignments,
  listMyVolunteerAssignments,
  acceptVolunteerAssignment,
  updateVolunteerAssignmentStatus
} from '../controllers/volunteerAssignment.controller.js';

import { requireAuth, allowRoles } from '../middleware/auth.js';

const router = express.Router();

router.post(
  '/',
  requireAuth,
  allowRoles('donor', 'recipient'),
  createVolunteerAssignment
);

router.get(
  '/available',
  requireAuth,
  allowRoles('volunteer'),
  listAvailableVolunteerAssignments
);

router.get(
  '/mine',
  requireAuth,
  allowRoles('donor', 'recipient', 'volunteer'),
  listMyVolunteerAssignments
);

router.patch(
  '/:assignmentId/accept',
  requireAuth,
  allowRoles('volunteer'),
  acceptVolunteerAssignment
);

router.patch(
  '/:assignmentId/status',
  requireAuth,
  allowRoles('volunteer'),
  updateVolunteerAssignmentStatus
);

export default router;
