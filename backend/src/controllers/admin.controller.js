
import mongoose from 'mongoose';
import User from '../models/User.js';

// ======================================
// HELPER: CONFIRM ADMINISTRATOR ACCESS
// ======================================

async function getAdmin(req, res) {
  const admin = await User.findById(req.user.id).select('role');

  if (!admin || admin.role !== 'admin') {
    res.status(403).json({
      message: 'Administrator access required'
    });

    return null;
  }

  return admin;
}

// ======================================
// GET: VIEW ACCOUNTS AWAITING VERIFICATION
// ======================================

export async function listPendingVerifications(req, res, next) {
  try {
    const admin = await getAdmin(req, res);
    if (!admin) return;

    const applications = await User.find({
      role: { $in: ['donor', 'recipient', 'volunteer'] },
      $or: [
        { verificationStatus: 'pending' },
        {
          verificationStatus: { $exists: false },
          isVerified: { $ne: true }
        }
      ]
    })
      .select(
        'name email role organisationName organisationAddress isVerified verificationStatus createdAt'
      )
      .sort({ createdAt: 1 })
      .limit(200);

    return res.json({
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
}

// ======================================
// GET: VIEW VERIFICATION HISTORY
// ======================================

export async function listVerificationHistory(req, res, next) {
  try {
    const admin = await getAdmin(req, res);
    if (!admin) return;

    const applications = await User.find({
      role: { $in: ['donor', 'recipient', 'volunteer'] },
      verificationStatus: { $in: ['approved', 'rejected'] }
    })
      .select(
        'name email role organisationName organisationAddress isVerified verificationStatus verificationReviewedAt verificationReviewedBy verificationNotes createdAt'
      )
      .populate('verificationReviewedBy', 'name email')
      .sort({ verificationReviewedAt: -1 })
      .limit(200);

    return res.json({
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
}

// ======================================
// PATCH: APPROVE OR REJECT VERIFICATION
// ======================================

export async function reviewVerification(req, res, next) {
  try {
    const admin = await getAdmin(req, res);
    if (!admin) return;

    const { userId } = req.params;
    const { status, notes } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be approved or rejected'
      });
    }

    if (notes !== undefined && typeof notes !== 'string') {
      return res.status(400).json({
        message: 'Review notes must be text'
      });
    }

    const cleanNotes = notes?.trim() || '';

    if (cleanNotes.length > 1000) {
      return res.status(400).json({
        message: 'Review notes cannot exceed 1000 characters'
      });
    }

    const application = await User.findOneAndUpdate(
      {
        _id: userId,
        role: { $in: ['donor', 'recipient', 'volunteer'] },
        $or: [
          { verificationStatus: 'pending' },
          {
            verificationStatus: { $exists: false },
            isVerified: { $ne: true }
          }
        ]
      },
      {
        $set: {
          verificationStatus: status,
          isVerified: status === 'approved',
          verificationReviewedAt: new Date(),
          verificationReviewedBy: admin._id,
          verificationNotes: cleanNotes
        }
      },
      {
        returnDocument: 'after',
        runValidators: true
      }
    )
      .select(
        'name email role organisationName organisationAddress isVerified verificationStatus verificationReviewedAt verificationReviewedBy verificationNotes'
      )
      .populate('verificationReviewedBy', 'name email');

    if (!application) {
      return res.status(404).json({
        message: 'Application not found or it has already been reviewed'
      });
    }

    return res.json({
      message: `Account verification ${status} successfully`,
      application
    });
  } catch (error) {
    next(error);
  }
}
