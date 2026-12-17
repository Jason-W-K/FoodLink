
import DonationRequest from '../models/DonationRequest.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import { sendNotification } from '../services/notification.service.js';

// ======================================
// HELPER: CHECK CURRENT ACCOUNT STATUS
// ======================================

async function getVerifiedUser(userId) {
  const user = await User.findById(userId);

  if (!user) {
    return { error: 'Your account could not be found.' };
  }

  if (!user.isVerified) {
    return { error: 'Your account must be verified before participating.' };
  }

  return { user };
}

// ======================================
// RECIPIENT: SUBMIT A DONATION REQUEST
// ======================================

export async function createDonationRequest(req, res, next) {
  try {
    if (req.user.role !== 'recipient') {
      return res.status(403).json({
        message: 'Only recipient accounts can request donations.'
      });
    }

    const { user, error } = await getVerifiedUser(req.user.id);

    if (error) {
      return res.status(403).json({ message: error });
    }

    const { donationId, message } = req.body;

    if (!donationId) {
      return res.status(400).json({
        message: 'A donation ID is required.'
      });
    }

    if (
      message !== undefined &&
      (typeof message !== 'string' || message.length > 1000)
    ) {
      return res.status(400).json({
        message: 'The request message must be a maximum of 1000 characters.'
      });
    }

    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({
        message: 'The requested donation could not be found.'
      });
    }

    if (String(donation.donor) === String(user._id)) {
      return res.status(400).json({
        message: 'You cannot request your own donation.'
      });
    }

    if (
      donation.status !== 'available' ||
      donation.collectionDeadline <= new Date()
    ) {
      return res.status(409).json({
        message: 'This donation is no longer available.'
      });
    }

    const request = await DonationRequest.create({
      donation: donation._id,
      recipient: user._id,
      donor: donation.donor,
      message: message?.trim() || ''
    });

    const populatedRequest = await DonationRequest.findById(request._id)
      .populate('donation')
      .populate('recipient', 'name email organisationName')
      .populate('donor', 'name email organisationName');

      // NOTIFY DONOR OF NEW DONATION REQUEST
await sendNotification({
  recipient: donation.donor,
  title: 'New donation request',
  message: `${user.organisationName || user.name} has requested your donation: ${donation.title}.`,
  type: 'donation_request',
  link: '/dashboard'
});

    return res.status(201).json({
      message: 'Your donation request has been submitted successfully.',
      request: populatedRequest
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already submitted a request for this donation.'
      });
    }

    next(error);
  }
}

// ======================================
// RECIPIENT: VIEW OWN REQUESTS
// ======================================

export async function listMyDonationRequests(req, res, next) {
  try {
    if (req.user.role !== 'recipient') {
      return res.status(403).json({
        message: 'Only recipient accounts can view their requests.'
      });
    }

    const requests = await DonationRequest.find({
      recipient: req.user.id
    })
      .populate('donation')
      .populate('donor', 'name email organisationName')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// DONOR: VIEW INCOMING REQUESTS
// ======================================

export async function listIncomingDonationRequests(req, res, next) {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donor accounts can view incoming requests.'
      });
    }

    const requests = await DonationRequest.find({
      donor: req.user.id
    })
      .populate('donation')
      .populate('recipient', 'name email organisationName')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// DONOR: APPROVE OR REJECT A REQUEST
// ======================================

export async function reviewDonationRequest(req, res, next) {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donors can review donation requests.'
      });
    }

    const { user, error } = await getVerifiedUser(req.user.id);

    if (error) {
      return res.status(403).json({ message: error });
    }

    const { requestId } = req.params;
    const { decision } = req.body;

    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({
        message: 'Decision must be approved or rejected.'
      });
    }

    const request = await DonationRequest.findOne({
      _id: requestId,
      donor: user._id
    });

    if (!request) {
      return res.status(404).json({
        message: 'Donation request not found.'
      });
    }

    if (request.status !== 'pending') {
      return res.status(409).json({
        message: 'This request has already been reviewed or cancelled.'
      });
    }

    // Rejection does not reserve the donation.
    if (decision === 'rejected') {
      const rejectedRequest = await DonationRequest.findOneAndUpdate(
        {
          _id: request._id,
          donor: user._id,
          status: 'pending'
        },
        {
          $set: {
            status: 'rejected',
            reviewedAt: new Date(),
            reviewedBy: user._id
          }
        },
        { returnDocument: 'after' }
      )
        .populate('donation')
        .populate('recipient', 'name email organisationName')
        .populate('donor', 'name email organisationName');

      if (!rejectedRequest) {
        return res.status(409).json({
          message: 'This request has already been updated.'
        });
      }

      return res.status(200).json({
        message: 'Donation request rejected.',
        request: rejectedRequest
      });
    }

    // APPROVAL:
    // Atomically reserve the donation so another request
    // cannot be approved for the same listing.
    const donation = await Donation.findOneAndUpdate(
      {
        _id: request.donation,
        donor: user._id,
        status: 'available',
        recipient: null,
        collectionDeadline: { $gt: new Date() }
      },
      {
        $set: {
          status: 'reserved',
          recipient: request.recipient
        }
      },
      { returnDocument: 'after' }
    );

    if (!donation) {
      return res.status(409).json({
        message: 'This donation is no longer available for approval.'
      });
    }

    // Only approve the request if it is still pending.
    const approvedRequest = await DonationRequest.findOneAndUpdate(
      {
        _id: request._id,
        donor: user._id,
        status: 'pending'
      },
      {
        $set: {
          status: 'approved',
          reviewedAt: new Date(),
          reviewedBy: user._id
        }
      },
      { returnDocument: 'after' }
    )
      .populate('donation')
      .populate('recipient', 'name email organisationName')
      .populate('donor', 'name email organisationName');

    if (!approvedRequest) {
      // Restore availability if the request changed unexpectedly.
      await Donation.findOneAndUpdate(
        {
          _id: donation._id,
          status: 'reserved',
          recipient: request.recipient
        },
        {
          $set: {
            status: 'available',
            recipient: null
          }
        }
      );

      return res.status(409).json({
        message: 'The request changed before approval could be completed.'
      });
    }

    // Close all other pending requests for this donation.
// Once one recipient is approved, the remaining requests
// must no longer appear as pending.
await DonationRequest.updateMany(
  {
    donation: donation._id,
    _id: { $ne: request._id },
    status: 'pending'
  },
  {
    $set: {
      status: 'rejected',
      reviewedAt: new Date(),
      reviewedBy: user._id
    }
  }
);

    return res.status(200).json({
      message: 'Request approved. The donation has been reserved for the recipient.',
      request: approvedRequest
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// RECIPIENT: CANCEL A PENDING REQUEST
// ======================================

export async function cancelDonationRequest(req, res, next) {
  try {
    if (req.user.role !== 'recipient') {
      return res.status(403).json({
        message: 'Only recipients can cancel their requests.'
      });
    }

    const { requestId } = req.params;

    const request = await DonationRequest.findOneAndUpdate(
      {
        _id: requestId,
        recipient: req.user.id,
        status: 'pending'
      },
      {
        $set: {
          status: 'cancelled'
        }
      },
      { returnDocument: 'after' }
    )
      .populate('donation')
      .populate('donor', 'name email organisationName');

    if (!request) {
      return res.status(404).json({
        message: 'Pending request not found. It may already have been reviewed or cancelled.'
      });
    }

    return res.status(200).json({
      message: 'Your donation request has been cancelled.',
      request
    });

  } catch (error) {
    next(error);
  }
}
