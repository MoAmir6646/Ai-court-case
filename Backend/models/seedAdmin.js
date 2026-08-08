/**
 * One-time script to create the admin account in the database.
 *
 * Usage:
 *   node seedAdmin.js
 *
 * Run this ONCE during project setup. After the admin account exists,
 * you don't need to run this again — just log in normally via your
 * existing /login API using this email + password.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User'); // adjust path if your model lives elsewhere

// 🔧 CHANGE THESE before running
const ADMIN_DETAILS = {
  name: 'Admin',
  email: 'admin@yourproject.com',
  phone: '9999999999',
  password: 'ChangeThisPassword123', // will be auto-hashed by the model's pre-save hook
  role: 'admin'
};

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to database');

    const existingAdmin = await User.findOne({ email: ADMIN_DETAILS.email });
    if (existingAdmin) {
      console.log(`Admin already exists with email: ${ADMIN_DETAILS.email}`);
      process.exit(0);
    }

    const admin = await User.create(ADMIN_DETAILS);
    console.log('✅ Admin created successfully:');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Role:  ${admin.role}`);
    console.log('   You can now log in using your existing /login API with this email + password.');

    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to create admin:', err.message);
    process.exit(1);
  }
}

seedAdmin();