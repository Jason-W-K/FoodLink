
import Notification from '../models/Notification.js';

// ======================================
// USER: VIEW OWN NOTIFICATIONS
// ======================================

export async function listMyNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({
      recipient: req.user.id
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      isRead: false
    });

    return res.status(200).json({
      count: notifications.length,
      unreadCount,
      notifications
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// USER: MARK ONE NOTIFICATION AS READ
// ======================================

export async function markNotificationAsRead(req, res, next) {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        recipient: req.user.id
      },
      {
        $set: { isRead: true }
      },
      { returnDocument: 'after', runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found.'
      });
    }

    return res.status(200).json({
      message: 'Notification marked as read.',
      notification
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// USER: MARK ALL NOTIFICATIONS AS READ
// ======================================

export async function markAllNotificationsAsRead(req, res, next) {
  try {
    const result = await Notification.updateMany(
      {
        recipient: req.user.id,
        isRead: false
      },
      {
        $set: { isRead: true }
      }
    );

    return res.status(200).json({
      message: 'All notifications marked as read.',
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    next(error);
  }
}
