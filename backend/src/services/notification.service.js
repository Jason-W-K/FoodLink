import Notification from '../models/Notification.js';
import { getIO } from '../socket.js';

export async function sendNotification({
  recipient,
  title,
  message,
  type = 'general',
  link = '/dashboard'
}) {
  // Save notification permanently.
  const notification = await Notification.create({
    recipient,
    title,
    message,
    type,
    link
  });

  // Deliver notification instantly to the recipient.
  getIO()
    .to(`user:${recipient}`)
    .emit('new-notification', notification);

  return notification;
}