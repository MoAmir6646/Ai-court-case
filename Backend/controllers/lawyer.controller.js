const { User, Lawyer, Case } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { emitToUser } = require('../utils/socket.util');
const { sendCaseAcceptedEmail } = require('../utils/email.service');
// @desc    Register as lawyer
// @route   POST /api/v1/lawyers/register
// @access  Private (User must be logged in)
const registerLawyer = catchAsync(async (req, res, next) => {
  const {
    barCouncilId, barCouncilState, enrollmentYear,
    specializations, experienceYears, education, courts,
    practiceCities, consultationFee, bio, languages
  } = req.body;

  const existingLawyer = await Lawyer.findOne({ 
    $or: [{ userId: req.user.id }, { barCouncilId }] 
  });

  if (existingLawyer) {
    return next(new AppError('Lawyer profile already exists', 400));
  }

  const lawyer = await Lawyer.create({
    userId: req.user.id,
    barCouncilId,
    barCouncilState,
    enrollmentYear,
    specializations,
    experienceYears,
    education,
    courts,
    practiceCities,
    consultationFee,
    bio,
    languages
  });

  // Update user role to lawyer
  await User.findByIdAndUpdate(req.user.id, { role: 'lawyer' });

  apiResponse(res, 201, 'Lawyer registration submitted for verification', { lawyer });
});

// @desc    Get lawyer profile
// @route   GET /api/v1/lawyers/profile
// @access  Private (Lawyer only)
const getProfile = catchAsync(async (req, res, next) => {
  const lawyer = await Lawyer.findOne({ userId: req.user.id }).populate('userId', 'name email phone avatar');
  if (!lawyer) {
    return next(new AppError('Lawyer profile not found', 404));
  }
  apiResponse(res, 200, 'Lawyer profile fetched', { lawyer });
});

// @desc    Update lawyer profile
// @route   PUT /api/v1/lawyers/profile
// @access  Private (Lawyer only)
const updateProfile = catchAsync(async (req, res, next) => {
  const updateData = req.body;
  delete updateData.verificationStatus; // Prevent self-verification
  delete updateData.verifiedBy;
  delete updateData.verifiedAt;

  const lawyer = await Lawyer.findOneAndUpdate(
    { userId: req.user.id },
    updateData,
    { new: true, runValidators: true }
  );

  apiResponse(res, 200, 'Lawyer profile updated', { lawyer });
});

// @desc    Get all lawyers (public)
// @route   GET /api/v1/lawyers
// @access  Public
// const getAllLawyers = catchAsync(async (req, res, next) => {
//   const { specialization, city, minRating, maxFee, sort } = req.query;
  
//   const query = { verificationStatus: 'verified', isAvailable: true };
  
//   if (specialization) query.specializations = { $in: [specialization] };
//   if (city) query.practiceCities = { $elemMatch: { $regex: city, $options: 'i' } }; // case-insensitive
//   if (minRating) query['stats.rating'] = { $gte: parseFloat(minRating) };
//   if (maxFee) query.consultationFee = { $lte: parseFloat(maxFee) };

//   const sortOption = sort === 'rating' ? { 'stats.rating': -1 } : 
//                      sort === 'experience' ? { experienceYears: -1 } :
//                      sort === 'fee' ? { consultationFee: 1 } :
//                      { 'stats.rating': -1 };

//   const lawyers = await Lawyer.find(query)
//     .populate('userId', 'name avatar')
//     .sort(sortOption)
//     .limit(50);

//   apiResponse(res, 200, 'Lawyers fetched successfully', { lawyers, count: lawyers.length });
// });


const getAllLawyers = catchAsync(async (req, res, next) => {
  const { specialization, city, minRating, maxFee, sort } = req.query;

  // 🔥 Sirf verified aur available
  const query = { verificationStatus: 'verified', isAvailable: true };

  // 🔥 Agar koi specific filter nahi hai toh sabhi dikhao
  // if (specialization) query.specializations = { $in: [specialization] };
  // if (city) query.practiceCities = { $elemMatch: { $regex: city, $options: 'i' } };
  // if (minRating) query['stats.rating'] = { $gte: parseFloat(minRating) };
  // if (maxFee) query.consultationFee = { $lte: parseFloat(maxFee) };

  const sortOption = sort === 'rating' ? { 'stats.rating': -1 } : 
                     sort === 'experience' ? { experienceYears: -1 } :
                     sort === 'fee' ? { consultationFee: 1 } :
                     { 'stats.rating': -1 };

  const lawyers = await Lawyer.find(query)
    .populate('userId', 'name avatar')
    .sort(sortOption)
    .limit(50);

  apiResponse(res, 200, 'Lawyers fetched successfully', { lawyers, count: lawyers.length });
});
// @desc    Get single lawyer (public)
// @route   GET /api/v1/lawyers/:id
// @access  Public
const getLawyerById = catchAsync(async (req, res, next) => {
  const lawyer = await Lawyer.findById(req.params.id)
    .populate('userId', 'name email phone avatar');

  if (!lawyer || lawyer.verificationStatus !== 'verified') {
    return next(new AppError('Lawyer not found', 404));
  }

  apiResponse(res, 200, 'Lawyer fetched successfully', { lawyer });
});

// ==========================================
// 🔥 NEW SEARCH FUNCTIONS
// ==========================================

// @desc    Search lawyers with filters
// @route   GET /api/v1/lawyers/search
// @access  Public
// @desc    Search lawyers (SIMPLIFIED - NO $or)
// @route   GET /api/v1/lawyers/search
// @access  Public
const searchLawyers = catchAsync(async (req, res, next) => {
  const { query, category, page = 1, limit = 20 } = req.query;

  let searchQuery = { 
    verificationStatus: 'verified', 
    isAvailable: true 
  };

  // Simple category filter only (no complex $or)
  if (category && category !== 'all' && category !== '') {
    searchQuery.specializations = { $regax: [new RegExp(category, 'i')] };
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const limitNum = parseInt(limit);

  const lawyers = await Lawyer.find(searchQuery)
    .populate('userId', 'name avatar')
    .skip(skip)
    .limit(limitNum)
    .sort({ 'stats.rating': -1, experienceYears: -1 });

  const total = await Lawyer.countDocuments(searchQuery);

  apiResponse(res, 200, 'Lawyers fetched successfully', {
    lawyers,
    count: lawyers.length,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limitNum)
  });
});

// @desc    Get category statistics for lawyers
// @route   GET /api/v1/lawyers/stats/categories
// @access  Public
const getCategoryStats = catchAsync(async (req, res, next) => {
  const stats = await Lawyer.aggregate([
    {
      $match: { 
        verificationStatus: 'verified', 
        isAvailable: true 
      }
    },
    {
      $unwind: '$specializations'
    },
    {
      $group: {
        _id: '$specializations',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  // Get total verified lawyers
  const total = await Lawyer.countDocuments({ 
    verificationStatus: 'verified', 
    isAvailable: true 
  });

  apiResponse(res, 200, 'Category stats fetched', {
    total,
    stats
  });
});

// ==========================================
// EXISTING CASE MANAGEMENT FUNCTIONS
// ==========================================

// @desc    Accept case request
// @route   POST /api/v1/lawyers/accept-case/:caseId
// @access  Private (Lawyer only)
const acceptCase = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.caseId);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (!lawyer || caseData.lawyerId?.toString() !== lawyer._id.toString()) {
    return next(new AppError('Not authorized for this case', 403));
  }

  caseData.status = 'lawyer_assigned';
  await caseData.save();

  emitToUser(caseData.userId.toString(), 'case_accepted', {
    caseId: caseData._id,
    message: 'Lawyer has accepted your case'
  });

  apiResponse(res, 200, 'Case accepted successfully', { case: caseData });
});

// @desc    Reject case request
// @route   POST /api/v1/lawyers/reject-case/:caseId
// @access  Private (Lawyer only)
const rejectCase = catchAsync(async (req, res, next) => {
  const caseData = await Case.findById(req.params.caseId);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (!lawyer || caseData.lawyerId?.toString() !== lawyer._id.toString()) {
    return next(new AppError('Not authorized for this case', 403));
  }

  caseData.lawyerId = null;
  caseData.status = 'ai_analyzed';
  await caseData.save();

  emitToUser(caseData.userId.toString(), 'case_rejected', {
    caseId: caseData._id,
    message: 'Lawyer has rejected your case. Please select another lawyer.'
  });

  apiResponse(res, 200, 'Case rejected. User will be notified to select another lawyer.');
});

// @desc    Get lawyer's cases
// @route   GET /api/v1/lawyers/my-cases
// @access  Private (Lawyer only)
const getMyCases = catchAsync(async (req, res, next) => {
  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (!lawyer) {
    return next(new AppError('Lawyer profile not found', 404));
  }

  const cases = await Case.find({ lawyerId: lawyer._id })
    .populate('userId', 'name email phone')
    .sort({ createdAt: -1 });

  apiResponse(res, 200, 'Cases fetched successfully', { cases });
});

// @desc    Accept case request
// @route   POST /api/v1/lawyers/accept-case/:caseId
// @access  Private (Lawyer only)

// ==========================================
// MODULE EXPORTS
// ==========================================

const getAllVerifiedLawyers = catchAsync(async (req, res, next) => {
  const lawyers = await Lawyer.find({ verificationStatus: 'verified' })
    .populate('userId', 'name email');
  
  apiResponse(res, 200, 'All verified lawyers', { lawyers });
});
// @desc    Check if lawyers exist for a given category
// @route   GET /api/v1/lawyers/availability-check?category=property
// @access  Public
const checkCategoryAvailability = catchAsync(async (req, res, next) => {
  const { category } = req.query;

  if (!category) {
    return next(new AppError('Category is required', 400));
  }

  const count = await Lawyer.countDocuments({
    verificationStatus: 'verified',
    isAvailable: true,
    specializations: { $in: [category] },
  });

  apiResponse(res, 200, 'Availability checked', {
    category,
    lawyersAvailable: count,
    hasLawyers: count > 0,
  });
});
module.exports = {
  registerLawyer,
  getProfile,
  updateProfile,
  getAllLawyers,
  getLawyerById,
  acceptCase,
  rejectCase,
  getMyCases,
  searchLawyers,
  getCategoryStats,
    checkCategoryAvailability 
};