
import VolunteerAssignment from '../models/VolunteerAssignment.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';

// ======================================
// HELPER: VERIFY ACCOUNT
// ======================================

async function getVerifiedUser(userId) {
  const user = await User.findById(userId);

  if (!user) {
    return { error: 'Your account could not be found.' };
  }

  if (!user.isVerified) {
    return {
      error: 'Your account must be verified before participating.'
    };
  }

  return { user };
}

// ======================================
// HELPER: POPULATE ASSIGNMENT
// ======================================

function populateAssignment(query) {
  return query
    .populate(
      'donation',
      'title category quantity quantityUnit pickupAddress collectionDeadline foodSafetyNotes'
    )
    .populate('donor', 'name organisationName')
    .populate('recipient', 'name organisationName organisationAddress')
    .populate('volunteer', 'name organisationName')
    .populate('requestedBy', 'name organisationName');
}

// ======================================
// DONOR / RECIPIENT: REQUEST TRANSPORT
// ======================================

export async function createVolunteerAssignment(req, res, next) {
  try {
    if (!['donor', 'recipient'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'Only donors or recipients can request transport.'
      });
    }

    const { user, error } = await getVerifiedUser(req.user.id);

    if (error) {
      return res.status(403).json({ message: error });
    }

    const { donationId, notes } = req.body;

    if (!donationId) {
      return res.status(400).json({
        message: 'A donation ID is required.'
      });
    }

    if (
      notes !== undefined &&
      (typeof notes !== 'string' || notes.length > 1000)
    ) {
      return res.status(400).json({
        message: 'Notes must be a maximum of 1000 characters.'
      });
    }

    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found.'
      });
    }

    if (
      donation.status !== 'reserved' ||
      !donation.recipient ||
      donation.collectionDeadline <= new Date()
    ) {
      return res.status(409).json({
        message: 'Transport can only be requested for an active reserved donation.'
      });
    }

    const isDonor =
      String(donation.donor) === String(user._id);

    const isRecipient =
      String(donation.recipient) === String(user._id);

    if (!isDonor && !isRecipient) {
      return res.status(403).json({
        message: 'You are not involved in this donation.'
      });
    }

    // Ensure the recipient has provided a delivery address.
const recipient = await User.findById(donation.recipient)
  .select('organisationAddress');

if (!recipient || !recipient.organisationAddress?.trim()) {
  return res.status(409).json({
    message: 'The recipient organisation must add a delivery address before transport can be requested.'
  });
}

    const assignment = await VolunteerAssignment.create({
      donation: donation._id,
      donor: donation.donor,
      recipient: donation.recipient,
      requestedBy: user._id,
      notes: notes?.trim() || ''
    });

    const populatedAssignment = await populateAssignment(
      VolunteerAssignment.findById(assignment._id)
    );

    return res.status(201).json({
      message: 'Transport assistance has been requested successfully.',
      assignment: populatedAssignment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A transport assignment already exists for this donation.'
      });
    }

    next(error);
  }
}

// ======================================
// VOLUNTEER: VIEW OPEN ASSIGNMENTS
// ======================================

export async function listAvailableVolunteerAssignments(req, res, next) {
  try {
    if (req.user.role !== 'volunteer') {
      return res.status(403).json({
        message: 'Only volunteers can view available assignments.'
      });
    }

    const { user, error } = await getVerifiedUser(req.user.id);

    if (error) {
      return res.status(403).json({ message: error });
    }

    const assignments = await VolunteerAssignment.find({
      status: 'open'
    })
      // Do not expose the exact pickup address to every volunteer.
      .populate(
        'donation',
        'title category quantity quantityUnit collectionDeadline'
      )
      .populate('donor', 'name organisationName')
      .populate('recipient', 'name organisationName organisationAddress')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      count: assignments.length,
      assignments
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// USERS: VIEW THEIR ASSIGNMENTS
// ======================================

export async function listMyVolunteerAssignments(req, res, next) {
  try {
    const allowedRoles = ['donor', 'recipient', 'volunteer'];

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Your account cannot view transport assignments.'
      });
    }
const { error } = await getVerifiedUser(req.user.id);

if (error) {
  return res.status(403).json({ message: error });
}
    let filter = {};

    if (req.user.role === 'donor') {
      filter.donor = req.user.id;
    } else if (req.user.role === 'recipient') {
      filter.recipient = req.user.id;
    } else {
      filter.volunteer = req.user.id;
    }

    const assignments = await populateAssignment(
      VolunteerAssignment.find(filter).sort({ createdAt: -1 }).limit(100)
    );

    return res.status(200).json({
      count: assignments.length,
      assignments
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// VOLUNTEER: ACCEPT AN ASSIGNMENT
// ======================================

export async function acceptVolunteerAssignment(req, res, next) {
  try {
    if (req.user.role !== 'volunteer') {
      return res.status(403).json({
        message: 'Only volunteers can accept assignments.'
      });
    }

    const { user, error } = await getVerifiedUser(req.user.id);

    if (error) {
      return res.status(403).json({ message: error });
    }

    const { assignmentId } = req.params;

    const assignment = await VolunteerAssignment.findOneAndUpdate(
      {
        _id: assignmentId,
        status: 'open',
        volunteer: null
      },
      {
        $set: {
          status: 'accepted',
          volunteer: user._id,
          acceptedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!assignment) {
      return res.status(409).json({
        message: 'This assignment is no longer available. Another volunteer may have accepted it.'
      });
    }

    const populatedAssignment = await populateAssignment(
      VolunteerAssignment.findById(assignment._id)
    );

    return res.status(200).json({
      message: 'You have successfully accepted this assignment.',
      assignment: populatedAssignment
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// VOLUNTEER: UPDATE DELIVERY PROGRESS
// ======================================

export async function updateVolunteerAssignmentStatus(req, res, next) {
  try {
    if (req.user.role !== 'volunteer') {
      return res.status(403).json({
        message: 'Only volunteers can update assignment progress.'
      });
    }

    const { user, error } = await getVerifiedUser(req.user.id);

    if (error) {
      return res.status(403).json({ message: error });
    }

    const { assignmentId } = req.params;
    const { status } = req.body;

    const allowedTransitions = {
      accepted: {
        next: 'picked_up',
        timestamp: 'pickedUpAt'
      },
      picked_up: {
        next: 'in_transit',
        timestamp: 'inTransitAt'
      },
      in_transit: {
        next: 'delivered',
        timestamp: 'deliveredAt'
      }
    };

    if (!['picked_up', 'in_transit', 'delivered'].includes(status)) {
  return res.status(400).json({
    message: 'Invalid assignment progress status.'
  });
}

    const assignment = await VolunteerAssignment.findOne({
      _id: assignmentId,
      volunteer: user._id
    });

    if (!assignment) {
      return res.status(404).json({
        message: 'Your assigned transport task could not be found.'
      });
    }

    const transition = allowedTransitions[assignment.status];

    if (!transition || transition.next !== status) {
      return res.status(409).json({
        message: 'This progress update is not allowed at the current stage.'
      });
    }

    const updatedAssignment = await VolunteerAssignment.findOneAndUpdate(
      {
        _id: assignment._id,
        volunteer: user._id,
        status: assignment.status
      },
      {
        $set: {
          status,
          [transition.timestamp]: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!updatedAssignment) {
      return res.status(409).json({
        message: 'The assignment changed before your update could be saved.'
      });
    }

    const populatedAssignment = await populateAssignment(
      VolunteerAssignment.findById(updatedAssignment._id)
    );

    return res.status(200).json({
      message: `Assignment progress updated to ${status.replace('_', ' ')}.`,
      assignment: populatedAssignment
    });

  } catch (error) {
    next(error);
  }
}
