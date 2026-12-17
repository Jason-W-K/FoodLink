
import mongoose from 'mongoose';

const donationRequestSchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation',
    required: true,
    index: true
  },

  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  message: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },

  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled', 'expired'],
    default: 'pending',
    index: true
  },

  reviewedAt: {
    type: Date,
    default: null
  },

  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Prevent the same organisation from submitting
// multiple requests for the same donation.
donationRequestSchema.index(
  { donation: 1, recipient: 1 },
  { unique: true }
);

export default mongoose.model(
  'DonationRequest',
  donationRequestSchema
);
