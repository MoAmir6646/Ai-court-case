const { User } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const cloudinary = require('../config/cloudinary');

// @desc    Get user profile
// @route   GET /api/v1/users/profile
// @access  Private
const getProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }
  apiResponse(res, 200, 'Profile fetched successfully', { user });
});

// @desc    Update user profile
// @route   PUT /api/v1/users/profile
// @access  Private
const updateProfile = catchAsync(async (req, res, next) => {
  const { name, phone, address } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, address },
    { new: true, runValidators: true }
  );

  apiResponse(res, 200, 'Profile updated successfully', { user });
});

// @desc    Upload avatar
// @route   PUT /api/v1/users/avatar
// @access  Private
const uploadAvatar = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload an image', 400));
  }

  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: 'avatars', width: 300, height: 300, crop: 'fill' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    ).end(req.file.buffer);
  });

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar: result.secure_url },
    { new: true }
  );

  apiResponse(res, 200, 'Avatar uploaded successfully', { user });
});

// @desc    Delete account
// @route   DELETE /api/v1/users/account
// @access  Private
const deleteAccount = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, {
    isDeleted: true,
    deletedAt: new Date()
  });

  apiResponse(res, 200, 'Account deleted successfully');
});

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  deleteAccount
};
