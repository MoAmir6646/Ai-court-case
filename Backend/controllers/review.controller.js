const { Review, Lawyer, Consultation } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// @desc    Create review
// @route   POST /api/v1/reviews
// @access  Private (User only)
const createReview = catchAsync(async (req, res, next) => {
  const { lawyerId, consultationId, rating, professionalism, communication, knowledge, valueForMoney, title, comment } = req.body;

  const consultation = await Consultation.findById(consultationId);
  if (!consultation || consultation.userId.toString() !== req.user.id) {
    return next(new AppError('Consultation not found or not authorized', 404));
  }

  if (consultation.status !== 'completed') {
    return next(new AppError('Can only review completed consultations', 400));
  }

  const review = await Review.create({
    userId: req.user.id,
    lawyerId,
    caseId: consultation.caseId,
    consultationId,
    rating,
    professionalism,
    communication,
    knowledge,
    valueForMoney,
    title,
    comment
  });

  // Update lawyer rating
  const lawyer = await Lawyer.findById(lawyerId);
  const totalReviews = lawyer.stats.totalReviews + 1;
  const newRating = ((lawyer.stats.rating * lawyer.stats.totalReviews) + rating) / totalReviews;

  lawyer.stats.rating = Math.round(newRating * 10) / 10;
  lawyer.stats.totalReviews = totalReviews;
  await lawyer.save();

  apiResponse(res, 201, 'Review submitted', { review });
});

// @desc    Get lawyer reviews
// @route   GET /api/v1/reviews/lawyer/:lawyerId
// @access  Public
const getLawyerReviews = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;

  const reviews = await Review.find({ lawyerId: req.params.lawyerId, isApproved: true })
    .populate('userId', 'name avatar')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Review.countDocuments({ lawyerId: req.params.lawyerId, isApproved: true });

  apiResponse(res, 200, 'Reviews fetched', { 
    reviews, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// @desc    Respond to review (Lawyer)
// @route   PUT /api/v1/reviews/:id/response
// @access  Private (Lawyer only)
const respondToReview = catchAsync(async (req, res, next) => {
  const { comment } = req.body;

  const review = await Review.findById(req.params.id);
  if (!review) {
    return next(new AppError('Review not found', 404));
  }

  const lawyer = await require('../models').Lawyer.findOne({ userId: req.user.id });
  if (review.lawyerId.toString() !== lawyer._id.toString()) {
    return next(new AppError('Not authorized', 403));
  }

  review.lawyerResponse = { comment, respondedAt: new Date() };
  await review.save();

  apiResponse(res, 200, 'Response added', { review });
});

module.exports = {
  createReview,
  getLawyerReviews,
  respondToReview
};
