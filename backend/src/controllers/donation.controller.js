
import Donation from '../models/Donation.js';
import User from '../models/User.js';

const VALID_CATEGORIES = [
  'produce',
  'bakery',
  'dairy',
  'prepared-meals',
  'packaged',
  'other'
];

const VALID_UNITS = [
  'kg',
  'items',
  'packs',
  'litres'
];

const VALID_STATUSES = [
  'available',
  'requested',
  'reserved',
  'collected',
  'cancelled',
  'expired'
];

// ======================================
// LIST PUBLICLY AVAILABLE DONATIONS
// ======================================

export async function listDonations(req, res, next) {
  try {
    const { status = 'available', category } = req.query;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Invalid donation status.'
      });
    }

    const filter = { status };

    if (category) {
      if (!VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({
          message: 'Invalid donation category.'
        });
      }

      filter.category = category;
    }

    const donations = await Donation.find(filter)
      .populate('donor', 'name organisationName')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      count: donations.length,
      donations
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// LIST DONATIONS BELONGING TO THE
// AUTHENTICATED DONOR
// ======================================

export async function listMyDonations(req, res, next) {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donor accounts can access their donation listings.'
      });
    }

    const donations = await Donation.find({
      donor: req.user.id
    })
      .populate('donor', 'name organisationName')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      count: donations.length,
      donations
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// CREATE DONATION
// ======================================

export async function createDonation(req, res, next) {
  try {
    if (req.user.role !== 'donor') {
      return res.status(403).json({
        message: 'Only donor accounts can create donations.'
      });
    }

    // Always check verification against MongoDB.
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(401).json({
        message: 'Your account could not be found.'
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Your donor account must be verified before listing food.'
      });
    }

    const {
      title,
      description,
      category,
      quantity,
      quantityUnit,
      allergens,
      storageConditions,
      pickupAddress,
      collectionDeadline,
      foodSafetyNotes
    } = req.body;

    if (
      !title ||
      !category ||
      quantity === undefined ||
      !quantityUnit ||
      !pickupAddress ||
      !collectionDeadline
    ) {
      return res.status(400).json({
        message: 'Please provide all required donation details.'
      });
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: 'Invalid food category.'
      });
    }

    const numericQuantity = Number(quantity);

    if (
      !Number.isFinite(numericQuantity) ||
      numericQuantity < 0.1
    ) {
      return res.status(400).json({
        message: 'Quantity must be a number greater than zero.'
      });
    }

    if (!VALID_UNITS.includes(quantityUnit)) {
      return res.status(400).json({
        message: 'Invalid quantity unit.'
      });
    }
const deadline = new Date(collectionDeadline);

if (Number.isNaN(deadline.getTime())) {
  return res.status(400).json({
    message: 'Please provide a valid collection deadline.'
  });
}

const now = new Date();

const minimumDeadline = new Date(
  now.getTime() + 30 * 60 * 1000
);

const maximumDeadline = new Date(
  now.getTime() + 7 * 24 * 60 * 60 * 1000
);

if (deadline < minimumDeadline) {
  return res.status(400).json({
    message: 'Collection deadline must be at least 30 minutes from now.'
  });
}

if (deadline > maximumDeadline) {
  return res.status(400).json({
    message: 'Collection deadline cannot be more than 7 days from now.'
  });
}


    if (
      allergens !== undefined &&
      !Array.isArray(allergens)
    ) {
      return res.status(400).json({
        message: 'Allergens must be provided as a list.'
      });
    }

    const donation = await Donation.create({
      donor: user._id,
      title: String(title).trim(),
      description,
      category,
      quantity: numericQuantity,
      quantityUnit,
      allergens: allergens || [],
      storageConditions,
      pickupAddress: String(pickupAddress).trim(),
      collectionDeadline: deadline,
      foodSafetyNotes
    });

    const populatedDonation = await Donation.findById(donation._id)
      .populate('donor', 'name organisationName');

    return res.status(201).json({
      message: 'Food donation created successfully.',
      donation: populatedDonation
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// CONFIRM FOOD COLLECTION
// ======================================

export async function confirmDonationCollection(req, res, next) {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isVerified) {
      return res.status(403).json({
        message: 'A verified account is required to confirm collection.'
      });
    }

    if (!['donor', 'recipient'].includes(user.role)) {
      return res.status(403).json({
        message: 'Only donors and recipients can confirm collection.'
      });
    }

    const { donationId } = req.params;

    if (!donationId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        message: 'Invalid donation ID.'
      });
    }

    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({
        message: 'Donation not found.'
      });
    }

    if (donation.status !== 'reserved') {
      return res.status(400).json({
        message: 'Only reserved donations can be confirmed.'
      });
    }

    const isDonor = donation.donor.toString() === user._id.toString();
    const isRecipient = donation.recipient?.toString() === user._id.toString();

    if (!isDonor && !isRecipient) {
      return res.status(403).json({
        message: 'You are not involved in this donation.'
      });
    }

    const confirmationField = isDonor
      ? 'donorConfirmedAt'
      : 'recipientConfirmedAt';

    if (donation[confirmationField]) {
      return res.status(409).json({
        message: 'You have already confirmed this collection.'
      });
    }

    const confirmation = await Donation.updateOne(
      {
        _id: donation._id,
        status: 'reserved',
        [confirmationField]: null
      },
      {
        $set: {
          [confirmationField]: new Date()
        }
      }
    );

    if (confirmation.modifiedCount === 0) {
      return res.status(409).json({
        message: 'Your confirmation could not be recorded. Please refresh and try again.'
      });
    }

    // Complete the donation only after both parties confirm.
    await Donation.updateOne(
      {
        _id: donation._id,
        status: 'reserved',
        donorConfirmedAt: { $ne: null },
        recipientConfirmedAt: { $ne: null }
      },
      {
        $set: {
          status: 'collected',
          collectedAt: new Date()
        }
      }
    );

    const updatedDonation = await Donation.findById(donation._id)
      .populate('donor', 'name organisationName')
      .populate('recipient', 'name organisationName');

    return res.status(200).json({
      message: updatedDonation.status === 'collected'
        ? 'Collection confirmed by both parties. Donation marked as collected.'
        : 'Your collection confirmation has been recorded. Waiting for the other party.',
      donation: updatedDonation
    });

  } catch (error) {
    next(error);
  }
}
