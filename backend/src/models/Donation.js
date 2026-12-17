
import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },

  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },

  category: {
    type: String,
    enum: [
      'produce',
      'bakery',
      'dairy',
      'prepared-meals',
      'packaged',
      'other'
    ],
    required: true
  },

  quantity: {
    type: Number,
    required: true,
    min: 0.1
  },

  quantityUnit: {
    type: String,
    enum: ['kg', 'items', 'packs', 'litres'],
    required: true
  },

  allergens: {
    type: [{
      type: String,
      trim: true,
      maxlength: 60
    }],
    default: [],
    validate: {
      validator: (value) => value.length <= 30,
      message: 'A maximum of 30 allergens is allowed.'
    }
  },

  storageConditions: {
    type: String,
    trim: true,
    maxlength: 300,
    default: ''
  },

  pickupAddress: {
    type: String,
    required: true,
    trim: true,
    maxlength: 300
  },

  collectionDeadline: {
    type: Date,
    required: true
  },

  status: {
    type: String,
    enum: [
      'available',
      'requested',
      'reserved',
      'collected',
      'cancelled',
      'expired'
    ],
    default: 'available'
  },

  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  donorConfirmedAt: {
    type: Date,
    default: null
  },

  recipientConfirmedAt: {
    type: Date,
    default: null
  },

  collectedAt: {
    type: Date,
    default: null
  },

  foodSafetyNotes: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  }

}, {
  timestamps: true
});

export default mongoose.model('Donation', donationSchema);
