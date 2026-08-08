const mongoose = require('mongoose');
const { User, Lawyer } = require('../models');
const generateToken = require('../utils/generateToken');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendEmail } = require('../utils/email.util');
const crypto = require('crypto');

// 🔥 Helper: Validate Bar Council ID format
const validateBarCouncilId = (barCouncilId) => {
  const barIdRegex = /^[A-Z]{2,3}\/\d{4,6}\/\d{4}$/;
  return barIdRegex.test(barCouncilId);
};

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
const register = catchAsync(async (req, res, next) => {
  const { name, email, phone, password, role, barCouncilId, specializations, experienceYears, practiceCities, consultationFee } = req.body;

  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    return next(new AppError('User already exists with this email or phone', 400));
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  let user, lawyerProfile = null, verificationStatus = 'pending';

  try {
    const createdUsers = await User.create([{
      name,
      email,
      phone,
      password,
      role: role || 'user'
    }], { session });

    user = createdUsers[0];

    // 🔥 If lawyer, create lawyer profile with auto-verify
    if (user.role === 'lawyer') {
      const isValid = validateBarCouncilId(barCouncilId);
      verificationStatus = isValid ? 'verified' : 'pending';

      const createdLawyers = await Lawyer.create([{
        userId: user._id,
        barCouncilId,
        // 🔥 FIX: lowercase specializations so they match schema enum
        specializations: (specializations || []).map(s => String(s).toLowerCase()),
        experienceYears: experienceYears || 0,
        practiceCities: practiceCities || [],
        consultationFee: consultationFee || 0,
        verificationStatus,
        isAvailable: verificationStatus === 'verified'
      }], { session });

      lawyerProfile = createdLawyers[0];
    }

    // 🔥 Everything succeeded — commit the transaction
    await session.commitTransaction();
    session.endSession();

  } catch (err) {
    // 🔥 Anything failed — rollback User + Lawyer together, no orphan records
    await session.abortTransaction();
    session.endSession();
    return next(err);
  }

  // 🔥 Send email notification (outside transaction, after successful commit)
  if (user.role === 'lawyer') {
    if (verificationStatus === 'verified') {
      await sendEmail(
        user.email,
        '✅ Lawyer Account Verified',
        `<h2>Welcome ${user.name}!</h2>
         <p>Your lawyer account has been <strong>auto-verified</strong>. You can now accept cases and appear in client searches.</p>
         <p>Bar Council ID: <strong>${barCouncilId}</strong></p>
         <a href="${process.env.CLIENT_URL}/lawyer/dashboard">Go to Dashboard</a>`
      );
    } else {
      await sendEmail(
        user.email,
        '⏳ Lawyer Account Under Review',
        `<h2>Welcome ${user.name}!</h2>
         <p>Your Bar Council ID format needs verification. We'll review it within <strong>24 hours</strong>.</p>
         <p>You'll receive an email once verified.</p>`
      );
    }
  }

  const token = generateToken(user._id, user.role);

  apiResponse(res, 201, 'User registered successfully', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      verificationStatus: user.role === 'lawyer' ? verificationStatus : undefined
    },
    lawyerProfile,
    token
  });
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password', 401));
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  // 🔥 Get lawyer profile if role is lawyer
  let lawyerProfile = null;
  if (user.role === 'lawyer') {
    lawyerProfile = await Lawyer.findOne({ userId: user._id });
  }

  const token = generateToken(user._id, user.role);

  apiResponse(res, 200, 'Login successful', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      verificationStatus: lawyerProfile?.verificationStatus || 'verified'
    },
    lawyerProfile,
    token
  });
});

// @desc    Get current user
// @route   GET /api/v1/auth/me
// @access  Private
const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  let lawyerProfile = null;
  if (user.role === 'lawyer') {
    lawyerProfile = await Lawyer.findOne({ userId: user._id });
  }

  apiResponse(res, 200, 'User fetched successfully', {
    user,
    lawyerProfile
  });
});

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return next(new AppError('No user found with this email', 404));
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  await sendEmail(
    user.email,
    'Password Reset Request',
    `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 30 minutes.</p>`
  );

  apiResponse(res, 200, 'Password reset email sent');
});

// @desc    Reset password
// @route   POST /api/v1/auth/reset-password
// @access  Public
const resetPassword = catchAsync(async (req, res, next) => {
  const { token, password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('Invalid or expired token', 400));
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  const jwtToken = generateToken(user._id, user.role);

  apiResponse(res, 200, 'Password reset successful', { token: jwtToken });
});

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword
};