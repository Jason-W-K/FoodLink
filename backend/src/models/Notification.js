import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    type: {
      type: String,
      enum: [
  'donation_request',
  'request_approved',
  'request_rejected',
  'donation_expired',
  'volunteer_assignment',
  'delivery_update',
  'verification_update',
  'general'
],
      default: 'general'
    },

    link: {
      type: String,
      default: '/dashboard'
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({
  recipient: 1,
  createdAt: -1
});

const Notification = mongoose.model(
  'Notification',
  notificationSchema
);

export default Notification;