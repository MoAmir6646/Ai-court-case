const { Consultation, Case, Lawyer, Payment } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { createOrder } = require('../utils/razorpay.util');
const { emitToUser, emitToConsultation } = require('../utils/socket.util');

// Book consultation
const bookConsultation = catchAsync(async (req, res, next) => {
  const { caseId, lawyerId, type, scheduledAt, duration, userNotes } = req.body;

  const caseData = await Case.findById(caseId);
  if (!caseData) {
    return next(new AppError('Case not found', 404));
  }

  if (caseData.userId.toString() !== req.user.id) {
    return next(new AppError('Not authorized', 403));
  }

  const lawyer = await Lawyer.findById(lawyerId);
  if (!lawyer || lawyer.verificationStatus !== 'verified') {
    return next(new AppError('Lawyer not found or not verified', 404));
  }

  const platformFee = Math.round(lawyer.consultationFee * 0.15);
  const totalAmount = lawyer.consultationFee + platformFee;

  const consultation = await Consultation.create({
    caseId,
    userId: req.user.id,
    lawyerId,
    type: type || 'video_call',
    scheduledAt: new Date(scheduledAt),
    duration: duration || 30,
    fee: lawyer.consultationFee,
    platformFee,
    totalAmount,
    userNotes,
    status: 'pending'
  });

  const order = await createOrder(totalAmount, 'INR', `consult_${consultation._id}`);

  await Payment.create({
    transactionId: `TXN-${Date.now()}`,
    consultationId: consultation._id,
    caseId,
    fromUser: req.user.id,
    toUser: lawyer.userId,
    amount: lawyer.consultationFee,
    platformFee,
    totalAmount,
    type: 'consultation',
    gateway: 'razorpay',
    gatewayOrderId: order.id,
    status: 'pending'
  });

  emitToUser(lawyer.userId.toString(), 'new_consultation', {
    consultationId: consultation._id,
    message: 'New consultation request received'
  });

  apiResponse(res, 201, 'Consultation booked', { 
    consultation, 
    paymentOrder: order 
  });
});

// Get my consultations
const getMyConsultations = catchAsync(async (req, res, next) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = req.user.role === 'lawyer' 
    ? { lawyerId: req.user.id } 
    : { userId: req.user.id };
  
  if (status) query.status = status;

  const consultations = await Consultation.find(query)
    .populate('caseId', 'title caseNumber')
    .populate('userId', 'name avatar')
    .populate('lawyerId', 'specializations consultationFee')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ scheduledAt: -1 });

  const total = await Consultation.countDocuments(query);

  apiResponse(res, 200, 'Consultations fetched', { 
    consultations, 
    meta: { page: parseInt(page), limit: parseInt(limit), total } 
  });
});

// Get consultation by ID
const getConsultationById = catchAsync(async (req, res, next) => {
  const consultation = await Consultation.findById(req.params.id)
    .populate('caseId', 'title description')
    .populate('userId', 'name email phone avatar')
    .populate('lawyerId', 'specializations stats.rating');

  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  apiResponse(res, 200, 'Consultation fetched', { consultation });
});

// Accept consultation (Lawyer)
const acceptConsultation = catchAsync(async (req, res, next) => {
  const consultation = await Consultation.findById(req.params.id);
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (consultation.lawyerId.toString() !== lawyer._id.toString()) {
    return next(new AppError('Not authorized', 403));
  }

  consultation.status = 'confirmed';
  consultation.meetingLink = `https://meet.courtcase.com/${consultation._id}`;
  consultation.roomId = `room_${consultation._id}`;
  await consultation.save();

  emitToUser(consultation.userId.toString(), 'consultation_confirmed', {
    consultationId: consultation._id,
    meetingLink: consultation.meetingLink,
    message: 'Your consultation has been confirmed'
  });

  apiResponse(res, 200, 'Consultation accepted', { consultation });
});

// Reject consultation (Lawyer)
const rejectConsultation = catchAsync(async (req, res, next) => {
  const { reason } = req.body;
  const consultation = await Consultation.findById(req.params.id);
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  consultation.status = 'cancelled';
  consultation.lawyerNotes = reason || 'Consultation rejected by lawyer';
  await consultation.save();

  await Payment.findOneAndUpdate(
    { consultationId: consultation._id },
    { status: 'refunded' }
  );

  emitToUser(consultation.userId.toString(), 'consultation_rejected', {
    consultationId: consultation._id,
    message: `Consultation rejected. Reason: ${reason || 'Not specified'}`
  });

  apiResponse(res, 200, 'Consultation rejected. Refund initiated.');
});

// Complete consultation
const completeConsultation = catchAsync(async (req, res, next) => {
  const consultation = await Consultation.findById(req.params.id);
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  consultation.status = 'completed';
  await consultation.save();

  const lawyer = await Lawyer.findById(consultation.lawyerId);
  lawyer.stats.completedCases += 1;
  lawyer.stats.totalEarnings += consultation.fee;
  await lawyer.save();

  await Case.findByIdAndUpdate(consultation.caseId, { status: 'resolved' });

  apiResponse(res, 200, 'Consultation completed', { consultation });
});

// Rate consultation
const rateConsultation = catchAsync(async (req, res, next) => {
  const { score, review } = req.body;
  const consultation = await Consultation.findById(req.params.id);
  
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  if (consultation.userId.toString() !== req.user.id) {
    return next(new AppError('Not authorized', 403));
  }

  consultation.rating = { score, review, createdAt: new Date() };
  await consultation.save();

  const lawyer = await Lawyer.findById(consultation.lawyerId);
  const totalReviews = lawyer.stats.totalReviews + 1;
  const newRating = ((lawyer.stats.rating * lawyer.stats.totalReviews) + score) / totalReviews;
  
  lawyer.stats.rating = Math.round(newRating * 10) / 10;
  lawyer.stats.totalReviews = totalReviews;
  await lawyer.save();

  apiResponse(res, 200, 'Rating submitted', { consultation });
});

module.exports = {
  bookConsultation,
  getMyConsultations,
  getConsultationById,
  acceptConsultation,
  rejectConsultation,
  completeConsultation,
  rateConsultation
};