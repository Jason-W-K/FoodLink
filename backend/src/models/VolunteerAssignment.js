
import mongoose from 'mongoose';

const volunteerAssignmentSchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation',
    required: true,
    unique: true
  },

  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  status: {
    type: String,
    enum: [
      'open',
      'accepted',
      'picked_up',
      'in_transit',
      'delivered',
      'cancelled'
    ],
    default: 'open',
    index: true
  },

  acceptedAt: {
    type: Date,
    default: null
  },

  pickedUpAt: {
    type: Date,
    default: null
  },

  inTransitAt: {
    type: Date,
    default: null
  },

  deliveredAt: {
    type: Date,
    default: null
  },

  cancelledAt: {
    type: Date,
    default: null
  },

  notes: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  }
}, { timestamps: true });

export default mongoose.model(
  'VolunteerAssignment',
  volunteerAssignmentSchema
);
