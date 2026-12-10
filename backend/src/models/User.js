
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  passwordHash: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ['donor', 'recipient', 'volunteer', 'admin'],
    required: true
  },

  organisationName: {
    type: String,
    trim: true,
    maxlength: 150
  },
  organisationAddress: {
  type: String,
  trim: true,
  maxlength: 300,
  default: ''
},

  isVerified: {
    type: Boolean,
    default: false
  },

  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },

  verificationReviewedAt: {
    type: Date,
    default: null
  },

  verificationReviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  verificationNotes: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  }

}, { timestamps: true });

export default mongoose.model('User', userSchema);
