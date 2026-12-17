
import cron from 'node-cron';

import Donation from '../models/Donation.js';
import DonationRequest from '../models/DonationRequest.js';
import { sendNotification } from './notification.service.js';

let expiryJob = null;
let isRunning = false;

async function notifySafely(notificationData) {
  try {
    await sendNotification(notificationData);
  } catch (error) {
    console.error(
      'FoodLink notification delivery failed:',
      error.message
    );
  }
}

async function expireDonations() {
  if (isRunning) {
    console.log('FoodLink expiry job is already running. Skipping this cycle.');
    return;
  }

  isRunning = true;
  const now = new Date();

  try {
    const expiredDonations = await Donation.find({
      status: 'available',
      collectionDeadline: { $lte: now }
    }).select('_id title donor');

    if (expiredDonations.length === 0) {
      return;
    }

    for (const donation of expiredDonations) {
      try {
        // Atomically expire only donations still available.
        const expiredDonation = await Donation.findOneAndUpdate(
          {
            _id: donation._id,
            status: 'available',
            collectionDeadline: { $lte: now }
          },
          {
            $set: { status: 'expired' }
          },
          { returnDocument: 'after' }
        );

        if (!expiredDonation) {
          continue;
        }

        console.log(
          `FoodLink: Donation ${donation._id} expired.`
        );

        // Find recipients with pending requests.
        const pendingRequests = await DonationRequest.find({
          donation: donation._id,
          status: 'pending'
        }).select('recipient');

        // Mark pending requests as expired.
        await DonationRequest.updateMany(
          {
            donation: donation._id,
            status: 'pending'
          },
          {
            $set: {
              status: 'expired',
              reviewedAt: now
            }
          }
        );

        // Notify the donor independently.
        await notifySafely({
          recipient: donation.donor,
          title: 'Donation expired',
          message: `Your donation "${donation.title}" has expired because its collection deadline passed.`,
          type: 'donation_expired',
          link: '/dashboard'
        });

        // Notify each recipient independently.
        for (const request of pendingRequests) {
          await notifySafely({
            recipient: request.recipient,
            title: 'Donation request expired',
            message: `Your request for "${donation.title}" has expired because the collection deadline passed.`,
            type: 'donation_expired',
            link: '/dashboard'
          });
        }

      } catch (error) {
        console.error(
          `FoodLink: Failed to process donation ${donation._id}:`,
          error.message
        );
      }
    }

    } catch (error) {
    console.error(
      'FoodLink donation expiry job failed:',
      error.message
    );
  } finally {
    isRunning = false;
  }
}

export function startDonationExpiryJob() {
  if (expiryJob) {
    console.log('Donation expiry job is already running.');
    return;
  }

  expiryJob = cron.schedule(
    '*/5 * * * *',
    expireDonations
  );

  // Run once immediately at startup.
  expireDonations();

  console.log(
    'FoodLink donation expiry scheduler started.'
  );
}

export function stopDonationExpiryJob() {
  if (!expiryJob) return;

  expiryJob.stop();
  expiryJob = null;

  console.log(
    'FoodLink donation expiry scheduler stopped.'
  );
}
