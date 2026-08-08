// const { Consultation, Case, Lawyer, Payment,User } = require('../models');
// const apiResponse = require('../utils/apiResponse');
// const AppError = require('../utils/AppError');
// const catchAsync = require('../utils/catchAsync');
// const { createRazorpayOrder,refundPayment  } = require('../utils/razorpay.util');
// const { emitToUser, emitToConsultation } = require('../utils/socket.util');
// const { sendEmail } = require('../utils/email.service');
// const { meetingConfirmedTemplate } = require('../utils/emailTemplates');
// // Book consultation
// const bookConsultation = catchAsync(async (req, res, next) => {
//   const { caseId, lawyerId, type, scheduledAt, duration, userNotes } = req.body;

//   const caseData = await Case.findById(caseId);
//   if (!caseData) {
//     return next(new AppError('Case not found', 404));
//   }

//   if (caseData.userId.toString() !== req.user.id) {
//     return next(new AppError('Not authorized', 403));
//   }

//  const lawyer = await Lawyer.findById(lawyerId);
//   if (!lawyer || lawyer.verificationStatus !== 'verified') {
//     return next(new AppError('Lawyer not found or not verified', 404));
//   }

//   // 🔥 NEW: Lawyer overall available hai ya nahi
//   if (!lawyer.isAvailable) {
//     return next(new AppError('Lawyer is currently not accepting new consultations', 400));
//   }

//   const requestedDate = new Date(scheduledAt);
//   const requestedDuration = duration || 30;

//   // 🔥 NEW: Weekly schedule check — sirf tab jab lawyer ne availability set ki ho
//   const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
//   const dayKey = dayNames[requestedDate.getDay()];

//   const hasAnyAvailabilitySet = lawyer.availability &&
//     Object.values(lawyer.availability).some((slots) => Array.isArray(slots) && slots.length > 0);

//   if (hasAnyAvailabilitySet) {
//     const daySlots = lawyer.availability?.[dayKey] || [];

//     if (daySlots.length === 0) {
//       return next(new AppError(`Lawyer is not available on ${dayKey}s`, 400));
//     }

//     const requestedStartMinutes = requestedDate.getHours() * 60 + requestedDate.getMinutes();
//     const requestedEndMinutes = requestedStartMinutes + requestedDuration;

//     const toMinutes = (timeStr) => {
//       const [h, m] = timeStr.split(':').map(Number);
//       return h * 60 + m;
//     };

//     const fitsInSlot = daySlots.some((slot) => {
//       const slotStart = toMinutes(slot.start);
//       const slotEnd = toMinutes(slot.end);
//       return requestedStartMinutes >= slotStart && requestedEndMinutes <= slotEnd;
//     });

//     if (!fitsInSlot) {
//       return next(new AppError(`Selected time is outside lawyer's available hours on ${dayKey}`, 400));
//     }
//   }
//   // agar availability set hi nahi hai, toh yeh check skip ho jayega — always available maana jayega

//   // 🔥 NEW: Double-booking check — yeh hamesha chalega (availability set ho ya na ho)
//   const requestedStart = requestedDate;
//   const requestedEnd = new Date(requestedDate.getTime() + requestedDuration * 60000);

//   const existingConsultations = await Consultation.find({
//     lawyerId,
//     status: { $in: ['pending', 'confirmed'] },
//   });

//   const hasConflict = existingConsultations.some((existing) => {
//     const existingStart = new Date(existing.scheduledAt);
//     const existingEnd = new Date(existingStart.getTime() + (existing.duration || 30) * 60000);
//     return requestedStart < existingEnd && requestedEnd > existingStart;
//   });

//   if (hasConflict) {
//     return next(new AppError('Lawyer already has a consultation booked at this time. Please choose another slot.', 400));
//   }

//   const platformFee = Math.round(lawyer.consultationFee * 0.15);
//   const totalAmount = lawyer.consultationFee + platformFee;

//   const consultation = await Consultation.create({
//     caseId,
//     userId: req.user.id,
//     lawyerId,
//     type: type || 'video_call',
//     scheduledAt: new Date(scheduledAt),
//     duration: duration || 30,
//     fee: lawyer.consultationFee,
//     platformFee,
//     totalAmount,
//     userNotes,
//     status: 'pending'
//   });

// const order = await createRazorpayOrder(totalAmount, 'INR', `consult_${consultation._id}`);

//   await Payment.create({
//     transactionId: `TXN-${Date.now()}`,
//     consultationId: consultation._id,
//     caseId,
//     fromUser: req.user.id,
//     toUser: lawyer.userId,
//     amount: lawyer.consultationFee,
//     platformFee,
//     totalAmount,
//     type: 'consultation',
//     gateway: 'razorpay',
//     gatewayOrderId: order.id,
//     status: 'pending'
//   });

//   emitToUser(lawyer.userId.toString(), 'new_consultation', {
//     consultationId: consultation._id,
//     message: 'New consultation request received'
//   });

//   apiResponse(res, 201, 'Consultation booked', { 
//     consultation, 
//     paymentOrder: order 
//   });
// });

// // Get my consultations
// const getMyConsultations = catchAsync(async (req, res, next) => {
//   const { status, page = 1, limit = 10 } = req.query;

//   let query;
//   if (req.user.role === 'lawyer') {
//     const lawyer = await Lawyer.findOne({ userId: req.user.id });
//     if (!lawyer) return next(new AppError('Lawyer profile not found', 404));
//     query = { lawyerId: lawyer._id };
//   } else {
//     query = { userId: req.user.id };
//   }

//   if (status) query.status = status;

//   const consultations = await Consultation.find(query)
//     .populate('caseId', 'title caseNumber')
//     .populate('userId', 'name avatar')
//     .populate('lawyerId', 'specializations consultationFee')
//     .limit(limit * 1)
//     .skip((page - 1) * limit)
//     .sort({ scheduledAt: -1 });

//   const total = await Consultation.countDocuments(query);

//   apiResponse(res, 200, 'Consultations fetched', { 
//     consultations, 
//     meta: { page: parseInt(page), limit: parseInt(limit), total } 
//   });
// });

// // Get consultation by ID
// const getConsultationById = catchAsync(async (req, res, next) => {
//   const consultation = await Consultation.findById(req.params.id)
//     .populate('caseId', 'title description')
//     .populate('userId', 'name email phone avatar')
//     .populate('lawyerId', 'specializations stats.rating');

//   if (!consultation) {
//     return next(new AppError('Consultation not found', 404));
//   }

//   apiResponse(res, 200, 'Consultation fetched', { consultation });
// });

// // Accept consultation (Lawyer)
// const acceptConsultation = catchAsync(async (req, res, next) => {
//   const consultation = await Consultation.findById(req.params.id)
//     .populate('userId', 'name email')
//     .populate({ path: 'lawyerId', populate: { path: 'userId', select: 'name email' } })
//     .populate('caseId', 'title caseNumber');

//   if (!consultation) {
//     return next(new AppError('Consultation not found', 404));
//   }

//   const lawyer = await Lawyer.findOne({ userId: req.user.id });
//   if (consultation.lawyerId._id.toString() !== lawyer._id.toString()) {
//     return next(new AppError('Not authorized', 403));
//   }

//   // 🔥 Real Jitsi Meet link — free, no API key required
//   const roomName = `NyayaSahayak-${consultation._id}`;
//   const meetingLink = `https://meet.jit.si/${roomName}`;

//   consultation.status = 'confirmed';
//   consultation.meetingLink = meetingLink;
//   consultation.roomId = roomName;
//   await consultation.save();

//   // 🔥 Dono ko email bhejo — client aur lawyer
//   const client = consultation.userId;
//   const lawyerUser = consultation.lawyerId.userId;
//   const caseTitle = consultation.caseId?.title || 'your case';
//   const scheduledTime = new Date(consultation.scheduledAt).toLocaleString('en-IN');

//   if (client?.email) {
//     await sendEmail(
//       client.email,
//       `✅ Consultation Confirmed — ${caseTitle}`,
//       meetingConfirmedTemplate(client.name, lawyerUser?.name, caseTitle, scheduledTime, meetingLink)
//     );
//   }

//   if (lawyerUser?.email) {
//     await sendEmail(
//       lawyerUser.email,
//       `✅ Consultation Confirmed with ${client?.name || 'Client'}`,
//       meetingConfirmedTemplate(lawyerUser.name, client?.name, caseTitle, scheduledTime, meetingLink)
//     );
//   }

//   emitToUser(consultation.userId._id.toString(), 'consultation_confirmed', {
//     consultationId: consultation._id,
//     meetingLink: consultation.meetingLink,
//     message: 'Your consultation has been confirmed'
//   });

//   apiResponse(res, 200, 'Consultation accepted', { consultation });
// });

// // Reject consultation (Lawyer)
// // Reject consultation (Lawyer)
// const rejectConsultation = catchAsync(async (req, res, next) => {
//   const { reason } = req.body;
//   const consultation = await Consultation.findById(req.params.id);
//   if (!consultation) {
//     return next(new AppError('Consultation not found', 404));
//   }

//   consultation.status = 'cancelled';
//   consultation.lawyerNotes = reason || 'Consultation rejected by lawyer';
//   await consultation.save();

//   const payment = await Payment.findOne({ consultationId: consultation._id });

//   // 🔥 NEW: Sirf tabhi refund karo jab payment actually complete ho chuki ho
//   if (payment && payment.status === 'completed' && payment.gatewayPaymentId) {
//     try {
//       const refund = await refundPayment(payment.gatewayPaymentId, payment.totalAmount);
//       payment.status = 'refunded';
//       payment.metadata = { ...payment.metadata, refundId: refund.id, refundedAt: new Date() };
//       await payment.save();
//     } catch (err) {
//       console.error('Refund failed for payment:', payment._id, err.message);
//       // Refund fail hui toh bhi consultation reject rahega, lekin payment status 'processing' rahega
//       payment.status = 'processing';
//       await payment.save();
//       // Admin ko manually check karna padega — future improvement: alert bhejo
//     }
//   }

//   emitToUser(consultation.userId.toString(), 'consultation_rejected', {
//     consultationId: consultation._id,
//     message: `Consultation rejected. Reason: ${reason || 'Not specified'}. Refund initiated.`
//   });

//   apiResponse(res, 200, 'Consultation rejected. Refund initiated.');
// });

// // Complete consultation
// const completeConsultation = catchAsync(async (req, res, next) => {
//   const consultation = await Consultation.findById(req.params.id);
//   if (!consultation) {
//     return next(new AppError('Consultation not found', 404));
//   }

//   consultation.status = 'completed';
//   await consultation.save();

//   const lawyer = await Lawyer.findById(consultation.lawyerId);
//   lawyer.stats.completedCases += 1;
//   lawyer.stats.totalEarnings += consultation.fee;
//   await lawyer.save();

//   await Case.findByIdAndUpdate(consultation.caseId, { status: 'resolved' });

//   apiResponse(res, 200, 'Consultation completed', { consultation });
// });

// // Rate consultation
// // Rate consultation
// const rateConsultation = catchAsync(async (req, res, next) => {
//   const { score, review } = req.body;

//   if (!score || score < 1 || score > 5) {
//     return next(new AppError('Valid rating score (1-5) required', 400));
//   }

//   const consultation = await Consultation.findById(req.params.id);
//   if (!consultation) {
//     return next(new AppError('Consultation not found', 404));
//   }

//   // 🔥 Ownership check
//   if (consultation.userId.toString() !== req.user.id) {
//     return next(new AppError('Not authorized', 403));
//   }

//   // 🔥 Sirf verified users hi rate kar sakein
//  // 🔥 Sirf verified users hi rate kar sakein (email verified)
// // 🔥 Sirf verified users hi rate kar sakein (email ya phone, dono me se koi ek)
// const user = await User.findById(req.user.id).select('isEmailVerified isPhoneVerified');
// if (!user || (!user.isEmailVerified && !user.isPhoneVerified)) {
//   return next(new AppError('Only verified users can submit ratings. Please verify your email or phone first.', 403));
// }

//   // 🔥 Sirf completed consultation hi rate ho sakti hai
//   if (consultation.status !== 'completed') {
//     return next(new AppError('Only completed consultations can be rated', 400));
//   }

//   // 🔥 Ek hi rating allowed — dobara submit nahi ho sakti
//   if (consultation.rating?.score) {
//     return next(new AppError('You have already rated this consultation', 400));
//   }

//   consultation.rating = { score, review, createdAt: new Date(), isHidden: false };
//   await consultation.save();

//   const lawyer = await Lawyer.findById(consultation.lawyerId);
//   const totalReviews = lawyer.stats.totalReviews + 1;
//   const newRating = ((lawyer.stats.rating * lawyer.stats.totalReviews) + score) / totalReviews;

//   lawyer.stats.rating = Math.round(newRating * 10) / 10;
//   lawyer.stats.totalReviews = totalReviews;
//   await lawyer.save();

//   apiResponse(res, 200, 'Rating submitted', { consultation });
// });

// // 🔥 NEW: Lawyer apni saari (non-hidden) reviews dekh sake
// const getLawyerReviews = catchAsync(async (req, res, next) => {
//   const lawyer = await Lawyer.findOne({ userId: req.user.id });
//   if (!lawyer) return next(new AppError('Lawyer profile not found', 404));

//   const consultations = await Consultation.find({
//     lawyerId: lawyer._id,
//     'rating.score': { $exists: true },
//     'rating.isHidden': { $ne: true }
//   })
//     .populate('userId', 'name avatar')
//     .populate('caseId', 'title caseNumber')
//     .select('rating userId caseId scheduledAt')
//     .sort({ 'rating.createdAt': -1 });

//   apiResponse(res, 200, 'Reviews fetched', {
//     reviews: consultations,
//     averageRating: lawyer.stats.rating,
//     totalReviews: lawyer.stats.totalReviews
//   });
// });

// module.exports = {
//   bookConsultation,
//   getMyConsultations,
//   getConsultationById,
//   acceptConsultation,
//   rejectConsultation,
//   completeConsultation,
//   rateConsultation,
//   getLawyerReviews ,
//   meetingConfirmedTemplate,
//   sendEmail

// };

const { Consultation, Case, Lawyer, Payment,User } = require('../models');
const apiResponse = require('../utils/apiResponse');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { createRazorpayOrder,refundPayment  } = require('../utils/razorpay.util');
const { emitToUser, emitToConsultation } = require('../utils/socket.util');
const { sendEmail } = require('../utils/email.service');
const { meetingConfirmedTemplate } = require('../utils/emailTemplates');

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

  if (!lawyer.isAvailable) {
    return next(new AppError('Lawyer is currently not accepting new consultations', 400));
  }

  const requestedDate = new Date(scheduledAt);
  const requestedDuration = duration || 30;

  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayKey = dayNames[requestedDate.getDay()];

  const hasAnyAvailabilitySet = lawyer.availability &&
    Object.values(lawyer.availability).some((slots) => Array.isArray(slots) && slots.length > 0);

  if (hasAnyAvailabilitySet) {
    const daySlots = lawyer.availability?.[dayKey] || [];

    if (daySlots.length === 0) {
      return next(new AppError(`Lawyer is not available on ${dayKey}s`, 400));
    }

    const requestedStartMinutes = requestedDate.getHours() * 60 + requestedDate.getMinutes();
    const requestedEndMinutes = requestedStartMinutes + requestedDuration;

    const toMinutes = (timeStr) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const fitsInSlot = daySlots.some((slot) => {
      const slotStart = toMinutes(slot.start);
      const slotEnd = toMinutes(slot.end);
      return requestedStartMinutes >= slotStart && requestedEndMinutes <= slotEnd;
    });

    if (!fitsInSlot) {
      return next(new AppError(`Selected time is outside lawyer's available hours on ${dayKey}`, 400));
    }
  }

  // Double-booking check — runs regardless of whether availability is set
  const requestedStart = requestedDate;
  const requestedEnd = new Date(requestedDate.getTime() + requestedDuration * 60000);

  const existingConsultations = await Consultation.find({
    lawyerId,
    status: { $in: ['pending', 'confirmed'] },
  });

  const hasConflict = existingConsultations.some((existing) => {
    const existingStart = new Date(existing.scheduledAt);
    const existingEnd = new Date(existingStart.getTime() + (existing.duration || 30) * 60000);
    return requestedStart < existingEnd && requestedEnd > existingStart;
  });

  if (hasConflict) {
    return next(new AppError('Lawyer already has a consultation booked at this time. Please choose another slot.', 400));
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

  // FIX: If Razorpay order creation fails, roll back the consultation we
  // just created. Previously, a failed order left a "ghost" pending
  // consultation in the DB for that exact time slot, which then permanently
  // blocked every retry with "Lawyer already has a consultation booked at
  // this time", even though no real booking existed.
  let order;
  try {
    order = await createRazorpayOrder(totalAmount, 'INR', `consult_${consultation._id}`);
  } catch (orderErr) {
    await Consultation.findByIdAndDelete(consultation._id);
    console.error('Razorpay order creation failed, rolled back consultation:', orderErr.message);
    return next(new AppError('Unable to initiate payment right now. Please try again.', 500));
  }

  let payment;
  try {
    payment = await Payment.create({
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
  } catch (paymentErr) {
    await Consultation.findByIdAndDelete(consultation._id);
    console.error('Payment record creation failed, rolled back consultation:', paymentErr.message);
    return next(new AppError('Unable to initiate payment right now. Please try again.', 500));
  }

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

  let query;
  if (req.user.role === 'lawyer') {
    const lawyer = await Lawyer.findOne({ userId: req.user.id });
    if (!lawyer) return next(new AppError('Lawyer profile not found', 404));
    query = { lawyerId: lawyer._id };
  } else {
    query = { userId: req.user.id };
  }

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
  const consultation = await Consultation.findById(req.params.id)
    .populate('userId', 'name email')
    .populate({ path: 'lawyerId', populate: { path: 'userId', select: 'name email' } })
    .populate('caseId', 'title caseNumber');

  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (consultation.lawyerId._id.toString() !== lawyer._id.toString()) {
    return next(new AppError('Not authorized', 403));
  }

  const roomName = `NyayaSahayak-${consultation._id}`;
  const meetingLink = `https://meet.jit.si/${roomName}`;

  consultation.status = 'confirmed';
  consultation.meetingLink = meetingLink;
  consultation.roomId = roomName;
  await consultation.save();

  const client = consultation.userId;
  const lawyerUser = consultation.lawyerId.userId;
  const caseTitle = consultation.caseId?.title || 'your case';
  const scheduledTime = new Date(consultation.scheduledAt).toLocaleString('en-IN');

  if (client?.email) {
    await sendEmail(
      client.email,
      `✅ Consultation Confirmed — ${caseTitle}`,
      meetingConfirmedTemplate(client.name, lawyerUser?.name, caseTitle, scheduledTime, meetingLink)
    );
  }

  if (lawyerUser?.email) {
    await sendEmail(
      lawyerUser.email,
      `✅ Consultation Confirmed with ${client?.name || 'Client'}`,
      meetingConfirmedTemplate(lawyerUser.name, client?.name, caseTitle, scheduledTime, meetingLink)
    );
  }

  emitToUser(consultation.userId._id.toString(), 'consultation_confirmed', {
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

  const payment = await Payment.findOne({ consultationId: consultation._id });

  if (payment && payment.status === 'completed' && payment.gatewayPaymentId) {
    try {
      const refund = await refundPayment(payment.gatewayPaymentId, payment.totalAmount);
      payment.status = 'refunded';
      payment.metadata = { ...payment.metadata, refundId: refund.id, refundedAt: new Date() };
      await payment.save();
    } catch (err) {
      console.error('Refund failed for payment:', payment._id, err.message);
      payment.status = 'processing';
      await payment.save();
    }
  }

  emitToUser(consultation.userId.toString(), 'consultation_rejected', {
    consultationId: consultation._id,
    message: `Consultation rejected. Reason: ${reason || 'Not specified'}. Refund initiated.`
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

  if (!score || score < 1 || score > 5) {
    return next(new AppError('Valid rating score (1-5) required', 400));
  }

  const consultation = await Consultation.findById(req.params.id);
  if (!consultation) {
    return next(new AppError('Consultation not found', 404));
  }

  if (consultation.userId.toString() !== req.user.id) {
    return next(new AppError('Not authorized', 403));
  }

  const user = await User.findById(req.user.id).select('isEmailVerified isPhoneVerified');
  if (!user || (!user.isEmailVerified && !user.isPhoneVerified)) {
    return next(new AppError('Only verified users can submit ratings. Please verify your email or phone first.', 403));
  }

  if (consultation.status !== 'completed') {
    return next(new AppError('Only completed consultations can be rated', 400));
  }

  if (consultation.rating?.score) {
    return next(new AppError('You have already rated this consultation', 400));
  }

  consultation.rating = { score, review, createdAt: new Date(), isHidden: false };
  await consultation.save();

  const lawyer = await Lawyer.findById(consultation.lawyerId);
  const totalReviews = lawyer.stats.totalReviews + 1;
  const newRating = ((lawyer.stats.rating * lawyer.stats.totalReviews) + score) / totalReviews;

  lawyer.stats.rating = Math.round(newRating * 10) / 10;
  lawyer.stats.totalReviews = totalReviews;
  await lawyer.save();

  apiResponse(res, 200, 'Rating submitted', { consultation });
});

// Lawyer apni saari (non-hidden) reviews dekh sake
const getLawyerReviews = catchAsync(async (req, res, next) => {
  const lawyer = await Lawyer.findOne({ userId: req.user.id });
  if (!lawyer) return next(new AppError('Lawyer profile not found', 404));

  const consultations = await Consultation.find({
    lawyerId: lawyer._id,
    'rating.score': { $exists: true },
    'rating.isHidden': { $ne: true }
  })
    .populate('userId', 'name avatar')
    .populate('caseId', 'title caseNumber')
    .select('rating userId caseId scheduledAt')
    .sort({ 'rating.createdAt': -1 });

  apiResponse(res, 200, 'Reviews fetched', {
    reviews: consultations,
    averageRating: lawyer.stats.rating,
    totalReviews: lawyer.stats.totalReviews
  });
});

module.exports = {
  bookConsultation,
  getMyConsultations,
  getConsultationById,
  acceptConsultation,
  rejectConsultation,
  completeConsultation,
  rateConsultation,
  getLawyerReviews,
  meetingConfirmedTemplate,
  sendEmail
};