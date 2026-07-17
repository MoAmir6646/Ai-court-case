const { User, Lawyer, Case, Payment, ActivityLog } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { emitToUser } = require('../utils/socket.util');

// @desc    Get admin dashboard
// @route   GET /api/v1/admin/dashboard
// @access  Private (Admin only)
const getDashboard = catchAsync(async (req, res, next) => {
  const totalUsers = await User.countDocuments({ role: 'user', isActive: true });
  const totalLawyers = await Lawyer.countDocuments({ verificationStatus: 'verified' });
  const pendingVerifications = await Lawyer.countDocuments({ verificationStatus: 'pending' });
  const totalCases = await Case.countDocuments();
  const activeCases = await Case.countDocuments({ status: 'in_progress' });
  const totalPayments = await Payment.countDocuments({ status: 'completed' });

  apiResponse(res, 200, 'Dashboard data fetched', {
    stats: {
      totalUsers,
      totalLawyers,
      pendingVerifications,
      totalCases,
      activeCases,
      totalPayments
    }
  });
});

// @desc    Get all users
// @route   GET /api/v1/admin/users
// @access  Private (Admin only)
const getAllUsers = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 20, search, isActive } = req.query;
  const query = { role: 'user' };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  if (isActive !== undefined) query.isActive = isActive === 'true';

  const users = await User.find(query)
    .select('-password')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await User.countDocuments(query);

  apiResponse(res, 200, 'Users fetched', { 
    users, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// @desc    Get all lawyers (for admin)
// @route   GET /api/v1/admin/lawyers
// @access  Private (Admin only)
const getAllLawyers = catchAsync(async (req, res, next) => {
  const { verificationStatus, page = 1, limit = 20 } = req.query;
  const query = {};
  if (verificationStatus) query.verificationStatus = verificationStatus;

  const lawyers = await Lawyer.find(query)
    .populate('userId', 'name email phone')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Lawyer.countDocuments(query);

  apiResponse(res, 200, 'Lawyers fetched', { 
    lawyers, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// @desc    Verify lawyer
// @route   PUT /api/v1/admin/verify-lawyer/:lawyerId
// @access  Private (Admin only)
const verifyLawyer = catchAsync(async (req, res, next) => {
  const lawyer = await Lawyer.findById(req.params.lawyerId);
  if (!lawyer) {
    return next(new AppError('Lawyer not found', 404));
  }

  lawyer.verificationStatus = 'verified';
  lawyer.verifiedBy = req.user.id;
  lawyer.verifiedAt = new Date();
  await lawyer.save();

  // Notify lawyer
  emitToUser(lawyer.userId.toString(), 'lawyer_verified', {
    message: 'Your lawyer profile has been verified!'
  });

  apiResponse(res, 200, 'Lawyer verified successfully', { lawyer });
});

// @desc    Reject lawyer
// @route   PUT /api/v1/admin/reject-lawyer/:lawyerId
// @access  Private (Admin only)
const rejectLawyer = catchAsync(async (req, res, next) => {
  const { reason } = req.body;
  const lawyer = await Lawyer.findById(req.params.lawyerId);
  if (!lawyer) {
    return next(new AppError('Lawyer not found', 404));
  }

  lawyer.verificationStatus = 'rejected';
  await lawyer.save();

  emitToUser(lawyer.userId.toString(), 'lawyer_rejected', {
    message: `Your lawyer profile was rejected. Reason: ${reason || 'Not specified'}`
  });

  apiResponse(res, 200, 'Lawyer rejected', { lawyer });
});

// @desc    Block user
// @route   PUT /api/v1/admin/block-user/:userId
// @access  Private (Admin only)
const blockUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.userId, 
    { isActive: false }, 
    { new: true }
  );
  if (!user) {
    return next(new AppError('User not found', 404));
  }
  apiResponse(res, 200, 'User blocked successfully', { user });
});

// @desc    Unblock user
// @route   PUT /api/v1/admin/unblock-user/:userId
// @access  Private (Admin only)
const unblockUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.userId, 
    { isActive: true }, 
    { new: true }
  );
  if (!user) {
    return next(new AppError('User not found', 404));
  }
  apiResponse(res, 200, 'User unblocked successfully', { user });
});

// @desc    Get platform stats
// @route   GET /api/v1/admin/stats
// @access  Private (Admin only)
const getStats = catchAsync(async (req, res, next) => {
  const monthlyCases = await Case.aggregate([
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  const monthlyRevenue = await Payment.aggregate([
    { $match: { status: 'completed' } },
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        total: { $sum: '$totalAmount' }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  apiResponse(res, 200, 'Stats fetched', { monthlyCases, monthlyRevenue });
});

// @desc    Get activity logs
// @route   GET /api/v1/admin/activity-logs
// @access  Private (Admin only)
const getActivityLogs = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 50 } = req.query;

  const logs = await ActivityLog.find()
    .populate('userId', 'name email')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await ActivityLog.countDocuments();

  apiResponse(res, 200, 'Activity logs fetched', { 
    logs, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

module.exports = {
  getDashboard,
  getAllUsers,
  getAllLawyers,
  verifyLawyer,
  rejectLawyer,
  blockUser,
  unblockUser,
  getStats,
  getActivityLogs
};
