
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';

async function createAdmin() {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Admin details are missing from environment variables.');
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Admin password must contain at least 12 characters.');
    }

    await connectDB();

    const email = ADMIN_EMAIL.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log('An administrator with this email already exists.');
        return;
      }

      throw new Error(
        'This email already belongs to an ordinary account. Choose another email.'
      );
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    await User.create({
      name: ADMIN_NAME.trim(),
      email,
      passwordHash,
      role: 'admin',
      organisationName: 'FoodLink Administration',
      isVerified: true,
      verificationStatus: 'approved'
    });

    console.log('Administrator account created successfully.');
    console.log(`Admin email: ${email}`);

  } catch (error) {
    console.error('Admin creation failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
