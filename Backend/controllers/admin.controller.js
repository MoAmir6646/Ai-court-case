const { User, Lawyer, Case, Payment, ActivityLog,Consultation  } = require('../models');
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
  lawyer.isAvailable = true;
  await lawyer.save();

  // Notify lawyer
  emitToUser(lawyer.userId.toString(), 'lawyer_verified', {
    message: 'Your lawyer profile has been verified!'
  });

  // 🔥 NEW: Matching pending cases dhundo aur unke users ko notify karo
  const matchingCases = await Case.find({
    category: { $in: lawyer.specializations },
    lawyerId: null,
    status: 'ai_analyzed',
  }).select('userId title category');

  for (const c of matchingCases) {
    emitToUser(c.userId.toString(), 'lawyer_match_found', {
      caseId: c._id,
      message: `A new lawyer matching your "${c.category}" case has just joined!`,
    });
  }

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
// @desc    Get all reviews/ratings (for moderation)
// @route   GET /api/v1/admin/reviews
// @access  Private (Admin only)
const getAllReviews = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 20, hidden } = req.query;

  const query = { 'rating.score': { $exists: true } };
  if (hidden !== undefined) query['rating.isHidden'] = hidden === 'true';

  const consultations = await Consultation.find(query)
    .populate('userId', 'name email')
    .populate('lawyerId', 'specializations')
    .populate('caseId', 'title caseNumber')
    .select('rating userId lawyerId caseId')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ 'rating.createdAt': -1 });

  const total = await Consultation.countDocuments(query);

  apiResponse(res, 200, 'Reviews fetched', {
    reviews: consultations,
    meta: { page: parseInt(page), limit: parseInt(limit), total }
  });
});

// @desc    Hide/Unhide a review
// @route   PUT /api/v1/admin/reviews/:consultationId/moderate
// @access  Private (Admin only)
const moderateReview = catchAsync(async (req, res, next) => {
  const { isHidden } = req.body;

  const consultation = await Consultation.findById(req.params.consultationId);
  if (!consultation || !consultation.rating?.score) {
    return next(new AppError('Review not found', 404));
  }

  consultation.rating.isHidden = !!isHidden;
  await consultation.save();

  // Lawyer ka average rating recalculate karo (hidden reviews exclude karke)
  const lawyer = await Lawyer.findById(consultation.lawyerId);
  const visibleRatings = await Consultation.find({
    lawyerId: consultation.lawyerId,
    'rating.score': { $exists: true },
    'rating.isHidden': { $ne: true }
  }).select('rating.score');

  if (visibleRatings.length > 0) {
    const avg = visibleRatings.reduce((sum, c) => sum + c.rating.score, 0) / visibleRatings.length;
    lawyer.stats.rating = Math.round(avg * 10) / 10;
    lawyer.stats.totalReviews = visibleRatings.length;
  } else {
    lawyer.stats.rating = 0;
    lawyer.stats.totalReviews = 0;
  }
  await lawyer.save();

  apiResponse(res, 200, `Review ${isHidden ? 'hidden' : 'unhidden'} successfully`, { consultation });
});
// @desc    Verify a user's email/phone manually (admin override)
// @route   PUT /api/v1/admin/verify-user/:userId
// @access  Private (Admin only)
const verifyUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.userId);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  user.isEmailVerified = true;
  user.isPhoneVerified = true;
  await user.save();

  emitToUser(user._id.toString(), 'account_verified', {
    message: 'Your account has been verified by admin. You can now submit ratings.'
  });

  apiResponse(res, 200, 'User verified successfully', { user });
});

// @desc    Get all unverified users (for admin verification list)
// @route   GET /api/v1/admin/unverified-users
// @access  Private (Admin only)
const getUnverifiedUsers = catchAsync(async (req, res, next) => {
  const users = await User.find({
    role: 'user',
    isEmailVerified: { $ne: true },
    isPhoneVerified: { $ne: true }
  })
    .select('name email phone createdAt')
    .sort({ createdAt: -1 });

  apiResponse(res, 200, 'Unverified users fetched', { users });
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
  getActivityLogs,
  getAllReviews,      
  moderateReview ,
  verifyUser,           
  getUnverifiedUsers 
};
