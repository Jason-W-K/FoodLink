
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function register(req, res, next) {
  try {
    const {
  name,
  email,
  password,
  role,
  organisationName,
  organisationAddress
} = req.body;

// Recipient accounts must provide a delivery address.
if (
  role === 'recipient' &&
  (
    typeof organisationAddress !== 'string' ||
    !organisationAddress.trim() ||
    organisationAddress.length > 300
  )
) {
  return res.status(400).json({
    message: 'Recipient accounts must provide a valid organisation delivery address.'
  });
}

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: 'Name, email, password and role are required'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      });
    }

    if (!['donor', 'recipient', 'volunteer'].includes(role)) {
      return res.status(400).json({
        message: 'Invalid account role'
      });
    }

    const existing = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (existing) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
  name: name.trim(),
  email: email.trim().toLowerCase(),
  passwordHash,
  role,
  organisationName: organisationName?.trim() || '',
  organisationAddress:
    role === 'recipient' ? organisationAddress?.trim() || '' : ''
});


  return res.status(201).json({
  message: 'Account created. Verification may be required before participating.',
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organisationName: user.organisationName,
    organisationAddress: user.organisationAddress || '',
    isVerified: user.isVerified
  }
});

  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.trim().toLowerCase()
    }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organisationName: user.organisationName || '',
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    next(error);
  }
}

// GET LOGGED-IN USER PROFILE
export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id)
      .select(
  'name email role organisationName organisationAddress isVerified verificationStatus verificationReviewedAt verificationReviewedBy verificationNotes createdAt'
)
      .populate('verificationReviewedBy', 'name');

    if (!user) {
      return res.status(404).json({
        message: 'User account not found'
      });
    }

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organisationName: user.organisationName || '',
        organisationAddress: user.organisationAddress || '',
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        verificationReviewedAt: user.verificationReviewedAt,
        verificationReviewedBy: user.verificationReviewedBy,
        verificationNotes: user.verificationNotes || '',
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    next(error);
  }
}


// ======================================
// UPDATE LOGGED-IN USER PROFILE
// ======================================

export async function updateProfile(req, res, next) {
  try {
    const { organisationName, organisationAddress } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: 'User account not found.'
      });
    }

    if (organisationName !== undefined) {
      if (
        typeof organisationName !== 'string' ||
        organisationName.length > 150
      ) {
        return res.status(400).json({
          message: 'Organisation name must be a maximum of 150 characters.'
        });
      }

      user.organisationName = organisationName.trim();
    }

    if (organisationAddress !== undefined) {
      if (
        user.role !== 'recipient' ||
        typeof organisationAddress !== 'string' ||
        organisationAddress.length > 300 ||
        !organisationAddress.trim()
      ) {
        return res.status(400).json({
          message: 'Please provide a valid recipient delivery address.'
        });
      }

      user.organisationAddress = organisationAddress.trim();
    }

    await user.save();

    return res.json({
      message: 'Your profile has been updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organisationName: user.organisationName || '',
        organisationAddress: user.organisationAddress || '',
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus
      }
    });

  } catch (error) {
    next(error);
  }
}